package models

import (
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

// SafeConn wraps a websocket.Conn with a mutex to prevent concurrent writes
type SafeConn struct {
	Conn *websocket.Conn
	mu   sync.Mutex
}

func NewSafeConn(conn *websocket.Conn) *SafeConn {
	return &SafeConn{Conn: conn}
}

func (sc *SafeConn) WriteMessage(messageType int, data []byte) error {
	sc.mu.Lock()
	defer sc.mu.Unlock()
	return sc.Conn.WriteMessage(messageType, data)
}

func (sc *SafeConn) Close() error {
	return sc.Conn.Close()
}

// Room represents a roulette room
type Room struct {
	Code       string
	Hub        *Hub
	Names      []string
	Removed    []string
	SpinCount  int
	LastWinner string
	WinStreak  int // consecutive wins by same name
	Config     RoomConfig
	CreatedAt  time.Time
	LastActive time.Time
}

type RoomConfig struct {
	RemoveOnPick bool `json:"remove_on_pick"`
}

// Hub manages WebSocket connections for a room
type Hub struct {
	Owner      *SafeConn
	Spectators map[*SafeConn]bool
}

func NewHub() *Hub {
	return &Hub{
		Spectators: make(map[*SafeConn]bool),
	}
}

func (h *Hub) SpectatorCount() int {
	return len(h.Spectators)
}

// --- WebSocket Messages ---

// Envelope wraps all messages
type WSMessage struct {
	Type    string      `json:"type"`
	Payload interface{} `json:"payload"`
}

// Server -> Client payloads

type RoomState struct {
	Names          []string   `json:"names"`
	Removed        []string   `json:"removed"`
	Config         RoomConfig `json:"config"`
	SpectatorCount int        `json:"spectator_count"`
	SpinCount      int        `json:"spin_count"`
	IsOwner        bool       `json:"is_owner"`
}

type FakeStop struct {
	Angle    float64 `json:"angle"`    // angle where it fake-stops
	Duration int     `json:"duration"` // ms to pause
	Reverse  bool    `json:"reverse"`  // reverse direction after
}

type SpinEffects struct {
	FakeStops   []FakeStop `json:"fake_stops"`
	WheelBreak  bool       `json:"wheel_break"`  // 5% chance: wheel "crashes"
	Combo       int        `json:"combo"`        // 0=none, 2="AGAIN?!", 3="TRILOGY"
	FinalRound  bool       `json:"final_round"`  // every 10 spins
	AnimeDuel   bool       `json:"anime_duel"`   // 2 names left
	OwnerPicked bool       `json:"owner_picked"` // owner was selected
	ExtraFake   bool       `json:"extra_fake"`   // 10% random extra fake stop
}

type SpinStart struct {
	DurationMs int         `json:"duration_ms"`
	FinalAngle float64     `json:"final_angle"`
	Winner     string      `json:"winner"`
	WinnerIdx  int         `json:"winner_idx"`
	Effects    SpinEffects `json:"effects"`
}

type SpinResult struct {
	Winner    string `json:"winner"`
	SpinCount int    `json:"spin_count"`
}

type SpectatorCountMsg struct {
	Count int `json:"count"`
}

// Client -> Server payloads

type AddName struct {
	Name string `json:"name"`
}

type RemoveName struct {
	Name string `json:"name"`
}

type ToggleConfig struct {
	RemoveOnPick bool `json:"remove_on_pick"`
}

type Reaction struct {
	Emoji string `json:"emoji"`
}
