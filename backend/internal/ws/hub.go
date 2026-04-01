// backend/internal/ws/hub.go
package ws

import (
	"encoding/json"
	"log"
	"sync"

	"github.com/gorilla/websocket"
	"github.com/gustavoscherer/roleta-insana/backend/internal/models"
)

type RoomHub struct {
	mu   sync.RWMutex
	room *models.Room
}

func NewRoomHub(room *models.Room) *RoomHub {
	return &RoomHub{room: room}
}

func (h *RoomHub) Broadcast(msg models.WSMessage) {
	data, err := json.Marshal(msg)
	if err != nil {
		log.Printf("marshal error: %v", err)
		return
	}

	h.mu.RLock()
	defer h.mu.RUnlock()

	// Send to owner
	if h.room.Hub.Owner != nil {
		h.room.Hub.Owner.WriteMessage(websocket.TextMessage, data)
	}

	// Send to spectators
	for conn := range h.room.Hub.Spectators {
		if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
			conn.Close()
			delete(h.room.Hub.Spectators, conn)
		}
	}
}

func (h *RoomHub) SendTo(conn *websocket.Conn, msg models.WSMessage) {
	data, err := json.Marshal(msg)
	if err != nil {
		return
	}
	conn.WriteMessage(websocket.TextMessage, data)
}

func (h *RoomHub) BroadcastState() {
	h.mu.RLock()
	defer h.mu.RUnlock()

	base := models.RoomState{
		Names:          h.room.Names,
		Removed:        h.room.Removed,
		Config:         h.room.Config,
		SpectatorCount: h.room.Hub.SpectatorCount(),
		SpinCount:      h.room.SpinCount,
	}

	// Owner gets IsOwner=true
	if h.room.Hub.Owner != nil {
		ownerState := base
		ownerState.IsOwner = true
		h.SendTo(h.room.Hub.Owner, models.WSMessage{Type: "room_state", Payload: ownerState})
	}

	// Spectators get IsOwner=false
	for conn := range h.room.Hub.Spectators {
		specState := base
		specState.IsOwner = false
		data, _ := json.Marshal(models.WSMessage{Type: "room_state", Payload: specState})
		if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
			conn.Close()
			delete(h.room.Hub.Spectators, conn)
		}
	}
}
