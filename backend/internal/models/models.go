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

func (sc *SafeConn) WriteControl(messageType int, data []byte, deadline time.Time) error {
	sc.mu.Lock()
	defer sc.mu.Unlock()
	return sc.Conn.WriteControl(messageType, data, deadline)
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
	WheelBreak  bool       `json:"wheel_break"`
	Combo       int        `json:"combo"`
	FinalRound  bool       `json:"final_round"`
	AnimeDuel   bool       `json:"anime_duel"`
	OwnerPicked bool       `json:"owner_picked"`
	ExtraFake   bool       `json:"extra_fake"`
	Lightning   bool       `json:"lightning"`
	GoldenSpin  bool       `json:"golden_spin"`
	Blackout    bool       `json:"blackout"`
	Earthquake  bool       `json:"earthquake"`
	SpeedDemon  bool       `json:"speed_demon"`
	Spotlight   bool       `json:"spotlight"`
	MatrixRain  bool       `json:"matrix_rain"`
	Chaos       bool       `json:"chaos"`
	ReverseFake bool       `json:"reverse_fake"`
	DoubleTake  bool       `json:"double_take"`
	// === WAVE 2 ===
	Drunk        bool `json:"drunk"`          // wheel wobbles drunkenly
	SlowMo       bool `json:"slow_mo"`        // dramatic slow motion ending
	NeonRave     bool `json:"neon_rave"`      // rapid color cycling + strobe
	Rainbow      bool `json:"rainbow"`        // segments cycle rainbow
	Tornado      bool `json:"tornado"`        // spiral particles around wheel
	Heartbeat    bool `json:"heartbeat_mode"` // screen throbs red
	Sniper       bool `json:"sniper"`         // crosshair tracks winner
	Countdown    bool `json:"countdown"`      // 3-2-1 pre-spin
	Fireball     bool `json:"fireball"`       // wheel engulfed in flames
	Frozen       bool `json:"frozen"`         // blue/white ice effect
	GlitchWorld  bool `json:"glitch_world"`   // continuous glitch
	Jackpot      bool `json:"jackpot_mode"`   // 777 slot overlay on win
	Nuclear      bool `json:"nuclear"`        // mushroom cloud on reveal
	ConfettiRain bool `json:"confetti_rain"`  // non-stop confetti from sides
	Phantom      bool `json:"phantom"`        // ghost names float around
	LaserShow    bool `json:"laser_show"`     // laser beams trace segments
	Tsunami      bool `json:"tsunami"`        // wave of blue particles
	Volcanic     bool `json:"volcanic"`       // lava particles from bottom
	Disco        bool `json:"disco"`
	XRay         bool `json:"x_ray"`
	// === WAVE 3 ===
	Pixelate     bool `json:"pixelate"`
	Starfield    bool `json:"starfield"`
	Hologram     bool `json:"hologram"`
	Acid         bool `json:"acid"`
	Snow         bool `json:"snow"`
	Rainstorm    bool `json:"rainstorm"`
	Aurora       bool `json:"aurora"`
	PulseRing    bool `json:"pulse_ring"`
	Vertigo      bool `json:"vertigo"`
	Infrared     bool `json:"infrared"`
	Negative     bool `json:"negative"`
	Fireflies    bool `json:"fireflies"`
	Sandstorm    bool `json:"sandstorm"`
	Underwater   bool `json:"underwater"`
	Portal       bool `json:"portal"`
	Electric     bool `json:"electric"`
	CRT          bool `json:"crt"`
	DemonMode    bool `json:"demon_mode"`
	Celebration  bool `json:"celebration"`
	Glitch3D     bool `json:"glitch_3d"`
	Eclipse      bool `json:"eclipse"`
	Magnetic     bool `json:"magnetic"`
	Shatter      bool `json:"shatter"`
	Warp         bool `json:"warp"`
	Blindfold    bool `json:"blindfold"`
	Heartbreak   bool `json:"heartbreak"`
	Flames       bool `json:"flames"`
	TimeBomb     bool `json:"time_bomb"`
	Mirror       bool `json:"mirror"`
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
