// backend/internal/ws/handler.go
package ws

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/gorilla/websocket"
	"github.com/gustavoscherer/roleta-insana/backend/internal/models"
	"github.com/gustavoscherer/roleta-insana/backend/internal/room"
)

// reactionLimiter tracks emoji rate limiting per connection
type reactionLimiter struct {
	mu      sync.Mutex
	tokens  int
	max     int
	refill  time.Duration
	lastRef time.Time
}

func newReactionLimiter(max int, refill time.Duration) *reactionLimiter {
	return &reactionLimiter{tokens: max, max: max, refill: refill, lastRef: time.Now()}
}

func (rl *reactionLimiter) allow() bool {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	now := time.Now()
	elapsed := now.Sub(rl.lastRef)
	if elapsed >= rl.refill {
		rl.tokens = rl.max
		rl.lastRef = now
	}

	if rl.tokens <= 0 {
		return false
	}
	rl.tokens--
	return true
}

// msgFloodDetector detects message flooding per connection
type msgFloodDetector struct {
	mu        sync.Mutex
	count     int
	window    time.Time
	violations int
}

func newMsgFloodDetector() *msgFloodDetector {
	return &msgFloodDetector{window: time.Now()}
}

// check returns true if the connection should be kicked (flooding)
func (d *msgFloodDetector) check() bool {
	d.mu.Lock()
	defer d.mu.Unlock()

	now := time.Now()
	if now.Sub(d.window) > time.Second {
		// Reset window
		if d.count > 15 {
			d.violations++
		}
		d.count = 0
		d.window = now
	}
	d.count++

	// Kick: >20 msgs/sec or 2+ violations
	return d.count > 20 || d.violations >= 2
}

// ipTracker limits connections per IP with autoban
type ipTracker struct {
	mu         sync.Mutex
	conns      map[string]int     // current active connections per IP
	hits       map[string][]int64 // connection timestamps for rate limiting
	blocks     map[string]int     // block count per IP
	banned     map[string]int64   // banned IPs with expiry timestamp
	roomCreates map[string][]int64 // room creation timestamps per IP
}

func newIPTracker() *ipTracker {
	return &ipTracker{
		conns:       make(map[string]int),
		hits:        make(map[string][]int64),
		blocks:      make(map[string]int),
		banned:      make(map[string]int64),
		roomCreates: make(map[string][]int64),
	}
}

const maxConnsPerIP        = 3       // max simultaneous connections
const maxHitsPerWindow     = 8       // max connection attempts per window (tightened from 10)
const hitWindowSecs        = 30      // window in seconds
const banThreshold         = 5       // blocks before autoban (tightened from 10)
const banDurationSecs      = 900     // ban for 15 minutes (was 10)
const maxSpectatorsPerRoom = 30      // max spectators in a room (was 50)
const maxRoomsPerIP        = 2       // max rooms created per window (was 3)
const roomCreateWindowSecs = 180     // 3 minute window for room creation (was 2)
const maxTotalRooms        = 30      // global room limit (was 50)
const maxMsgSize           = 512     // message size limit in bytes (was 1024)
const maxNameLen            = 30     // max name length (was 50)
const maxNamesPerRoom      = 50     // max names in a room (was 100)
const wsWriteTimeout       = 10 * time.Second
const wsPongTimeout        = 60 * time.Second
const wsPingInterval       = 50 * time.Second

func (t *ipTracker) allow(ip string) bool {
	t.mu.Lock()
	defer t.mu.Unlock()

	now := time.Now().Unix()

	// Check ban
	if expiry, ok := t.banned[ip]; ok {
		if now < expiry {
			return false
		}
		// Ban expired
		delete(t.banned, ip)
		delete(t.blocks, ip)
	}

	// Check active connection count
	if t.conns[ip] >= maxConnsPerIP {
		t.recordBlock(ip, now)
		return false
	}

	// Check rate limit
	cutoff := now - hitWindowSecs
	recent := []int64{}
	for _, ts := range t.hits[ip] {
		if ts > cutoff {
			recent = append(recent, ts)
		}
	}
	recent = append(recent, now)
	t.hits[ip] = recent

	if len(recent) > maxHitsPerWindow {
		t.recordBlock(ip, now)
		return false
	}

	t.conns[ip]++
	return true
}

func (t *ipTracker) recordBlock(ip string, now int64) {
	t.blocks[ip]++
	if t.blocks[ip] >= banThreshold {
		t.banned[ip] = now + banDurationSecs
		log.Printf("IP %s BANNED for %d seconds (exceeded %d blocks)", ip, banDurationSecs, t.blocks[ip])
		t.blocks[ip] = 0
	}
}

func (t *ipTracker) ban(ip string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.banned[ip] = time.Now().Unix() + banDurationSecs
	log.Printf("IP %s MANUALLY BANNED for %d seconds (spam detected)", ip, banDurationSecs)
}

func (t *ipTracker) allowRoomCreate(ip string) bool {
	t.mu.Lock()
	defer t.mu.Unlock()

	now := time.Now().Unix()

	// Check ban
	if expiry, ok := t.banned[ip]; ok {
		if now < expiry {
			return false
		}
	}

	// Check room creation rate
	cutoff := now - roomCreateWindowSecs
	recent := []int64{}
	for _, ts := range t.roomCreates[ip] {
		if ts > cutoff {
			recent = append(recent, ts)
		}
	}

	if len(recent) >= maxRoomsPerIP {
		t.recordBlock(ip, now)
		log.Printf("IP %s blocked from creating rooms (%d in %ds)", ip, len(recent), roomCreateWindowSecs)
		return false
	}

	recent = append(recent, now)
	t.roomCreates[ip] = recent
	return true
}

func (t *ipTracker) disconnect(ip string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.conns[ip]--
	if t.conns[ip] <= 0 {
		delete(t.conns, ip)
	}
}

var allowedOrigins = map[string]bool{
	"https://gustavoscherer.com":     true,
	"https://www.gustavoscherer.com": true,
	"http://localhost:5173":          true, // dev
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		origin := r.Header.Get("Origin")
		if origin == "" {
			return false // no origin = reject
		}
		return allowedOrigins[origin]
	},
	ReadBufferSize:  512,
	WriteBufferSize: 512,
}

type Handler struct {
	manager  *room.Manager
	mu       sync.RWMutex
	roomHubs map[string]*RoomHub
	ips      *ipTracker
}

func NewHandler(manager *room.Manager) *Handler {
	return &Handler{
		manager:  manager,
		roomHubs: make(map[string]*RoomHub),
		ips:      newIPTracker(),
	}
}

func (h *Handler) CreateRoom(w http.ResponseWriter, r *http.Request) {
	// Origin check
	origin := r.Header.Get("Origin")
	if origin != "" && !allowedOrigins[origin] {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	ip := getIP(r)

	// Rate limit room creation per IP
	if !h.ips.allowRoomCreate(ip) {
		http.Error(w, "too many rooms created", http.StatusTooManyRequests)
		return
	}

	// Global room limit
	h.mu.RLock()
	roomCount := len(h.roomHubs)
	h.mu.RUnlock()
	if roomCount >= maxTotalRooms {
		http.Error(w, "server full", http.StatusTooManyRequests)
		return
	}

	rm := h.manager.CreateRoom()
	h.mu.Lock()
	h.roomHubs[rm.Code] = NewRoomHub(rm)
	h.mu.Unlock()

	log.Printf("Room %s created by IP %s (total: %d)", rm.Code, ip, roomCount+1)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"code": rm.Code})
}

func getIP(r *http.Request) string {
	if ip := r.Header.Get("X-Real-IP"); ip != "" {
		return ip
	}
	if ip := r.Header.Get("X-Forwarded-For"); ip != "" {
		return ip
	}
	addr := r.RemoteAddr
	for i := len(addr) - 1; i >= 0; i-- {
		if addr[i] == ':' {
			return addr[:i]
		}
	}
	return addr
}

func (h *Handler) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	ip := getIP(r)

	if !h.ips.allow(ip) {
		http.Error(w, "too many connections", http.StatusTooManyRequests)
		return
	}

	code := r.PathValue("code")
	rm := h.manager.GetRoom(code)
	if rm == nil {
		h.ips.disconnect(ip)
		http.Error(w, "room not found", http.StatusNotFound)
		return
	}

	// Room full check
	hub := h.getHub(code)
	if hub == nil {
		h.ips.disconnect(ip)
		http.Error(w, "room not found", http.StatusNotFound)
		return
	}

	hub.mu.Lock()
	spectatorCount := len(rm.Hub.Spectators)
	hub.mu.Unlock()
	if spectatorCount >= maxSpectatorsPerRoom {
		h.ips.disconnect(ip)
		http.Error(w, "room full", http.StatusTooManyRequests)
		return
	}

	rawConn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		h.ips.disconnect(ip)
		return
	}

	// Limit message size
	rawConn.SetReadLimit(int64(maxMsgSize))

	// Ping/pong keepalive — detect dead connections fast
	rawConn.SetReadDeadline(time.Now().Add(wsPongTimeout))
	rawConn.SetPongHandler(func(string) error {
		rawConn.SetReadDeadline(time.Now().Add(wsPongTimeout))
		return nil
	})

	conn := models.NewSafeConn(rawConn)

	// Start pinger goroutine
	pingDone := make(chan struct{})
	go func() {
		ticker := time.NewTicker(wsPingInterval)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				conn.WriteControl(websocket.PingMessage, nil, time.Now().Add(wsWriteTimeout))
			case <-pingDone:
				return
			}
		}
	}()

	// First connection is owner, rest are spectators
	hub.mu.Lock()
	isOwner := false
	if rm.Hub.Owner == nil {
		rm.Hub.Owner = conn
		isOwner = true
	} else {
		rm.Hub.Spectators[conn] = true
	}
	hub.mu.Unlock()

	reactionLim := newReactionLimiter(10, 5*time.Second)
	flood := newMsgFloodDetector()

	// Send initial state
	hub.BroadcastState()

	hub.Broadcast(models.WSMessage{
		Type:    "spectator_count",
		Payload: models.SpectatorCountMsg{Count: rm.Hub.SpectatorCount()},
	})

	defer func() {
		close(pingDone)
		h.ips.disconnect(ip)
		hub.mu.Lock()
		if isOwner {
			rm.Hub.Owner = nil
		} else {
			delete(rm.Hub.Spectators, conn)
		}
		hub.mu.Unlock()
		conn.Close()
		hub.Broadcast(models.WSMessage{
			Type:    "spectator_count",
			Payload: models.SpectatorCountMsg{Count: rm.Hub.SpectatorCount()},
		})
	}()

	// Message loop
	for {
		_, data, err := rawConn.ReadMessage()
		if err != nil {
			break
		}

		// Flood detection — kick & ban spammers
		if flood.check() {
			log.Printf("IP %s KICKED for message flooding", ip)
			h.ips.ban(ip)
			break
		}

		var msg models.WSMessage
		if err := json.Unmarshal(data, &msg); err != nil {
			continue
		}

		// Reactions: anyone can send (rate limited)
		if msg.Type == "reaction" {
			if !reactionLim.allow() {
				continue
			}
			hub.Broadcast(models.WSMessage{Type: "reaction", Payload: msg.Payload})
			continue
		}

		// All other commands: owner only
		if !isOwner {
			continue
		}

		h.handleOwnerMessage(rm, hub, msg)
	}
}

func (h *Handler) getHub(code string) *RoomHub {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return h.roomHubs[code]
}

func (h *Handler) handleOwnerMessage(rm *models.Room, hub *RoomHub, msg models.WSMessage) {
	payloadBytes, _ := json.Marshal(msg.Payload)

	switch msg.Type {
	case "add_name":
		var payload models.AddName
		json.Unmarshal(payloadBytes, &payload)
		if payload.Name != "" && len(payload.Name) <= maxNameLen && len(rm.Names) < maxNamesPerRoom {
			rm.Names = append(rm.Names, payload.Name)
			hub.BroadcastState()
		}

	case "remove_name":
		var payload models.RemoveName
		json.Unmarshal(payloadBytes, &payload)
		for i, name := range rm.Names {
			if name == payload.Name {
				rm.Names = append(rm.Names[:i], rm.Names[i+1:]...)
				break
			}
		}
		hub.BroadcastState()

	case "spin", "spin_chaos":
		if len(rm.Names) == 0 {
			return
		}
		var spin *models.SpinStart
		if msg.Type == "spin_chaos" {
			spin = room.CalculateChaosSpin(rm)
		} else {
			spin = room.CalculateSpin(rm)
		}
		if spin == nil {
			return
		}

		hub.Broadcast(models.WSMessage{Type: "spin_start", Payload: spin})

		if rm.Config.RemoveOnPick {
			for i, name := range rm.Names {
				if name == spin.Winner {
					rm.Removed = append(rm.Removed, name)
					rm.Names = append(rm.Names[:i], rm.Names[i+1:]...)
					break
				}
			}
		}

		hub.Broadcast(models.WSMessage{
			Type:    "spin_result",
			Payload: models.SpinResult{Winner: spin.Winner, SpinCount: rm.SpinCount},
		})

	case "toggle_config":
		var payload models.ToggleConfig
		json.Unmarshal(payloadBytes, &payload)
		rm.Config.RemoveOnPick = payload.RemoveOnPick
		hub.BroadcastState()

	case "reset":
		rm.Names = append(rm.Names, rm.Removed...)
		rm.Removed = []string{}
		rm.WinStreak = 0
		rm.LastWinner = ""
		hub.BroadcastState()
	}
}
