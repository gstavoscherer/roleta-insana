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

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

type Handler struct {
	manager  *room.Manager
	mu       sync.RWMutex
	roomHubs map[string]*RoomHub
}

func NewHandler(manager *room.Manager) *Handler {
	return &Handler{
		manager:  manager,
		roomHubs: make(map[string]*RoomHub),
	}
}

func (h *Handler) CreateRoom(w http.ResponseWriter, r *http.Request) {
	rm := h.manager.CreateRoom()
	h.mu.Lock()
	h.roomHubs[rm.Code] = NewRoomHub(rm)
	h.mu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"code": rm.Code})
}

func (h *Handler) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	code := r.PathValue("code")
	rm := h.manager.GetRoom(code)
	if rm == nil {
		http.Error(w, "room not found", http.StatusNotFound)
		return
	}

	rawConn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("upgrade error: %v", err)
		return
	}
	conn := models.NewSafeConn(rawConn)

	h.mu.RLock()
	hub := h.roomHubs[code]
	h.mu.RUnlock()
	if hub == nil {
		conn.Close()
		return
	}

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

	limiter := newReactionLimiter(10, 5*time.Second)

	// Send initial state
	hub.BroadcastState()

	// Broadcast updated spectator count
	hub.Broadcast(models.WSMessage{
		Type:    "spectator_count",
		Payload: models.SpectatorCountMsg{Count: rm.Hub.SpectatorCount()},
	})

	defer func() {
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

		var msg models.WSMessage
		if err := json.Unmarshal(data, &msg); err != nil {
			continue
		}

		// Reactions: anyone can send (rate limited)
		if msg.Type == "reaction" {
			if !limiter.allow() {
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

func (h *Handler) handleOwnerMessage(rm *models.Room, hub *RoomHub, msg models.WSMessage) {
	payloadBytes, _ := json.Marshal(msg.Payload)

	switch msg.Type {
	case "add_name":
		var payload models.AddName
		json.Unmarshal(payloadBytes, &payload)
		if payload.Name != "" {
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

	case "spin":
		if len(rm.Names) == 0 {
			return
		}
		spin := room.CalculateSpin(rm)
		if spin == nil {
			return
		}

		hub.Broadcast(models.WSMessage{Type: "spin_start", Payload: spin})

		// If remove on pick, remove winner after broadcasting
		if rm.Config.RemoveOnPick {
			for i, name := range rm.Names {
				if name == spin.Winner {
					rm.Removed = append(rm.Removed, name)
					rm.Names = append(rm.Names[:i], rm.Names[i+1:]...)
					break
				}
			}
		}

		// Send result immediately for redundancy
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
