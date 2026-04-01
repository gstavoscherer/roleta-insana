// backend/internal/ws/hub.go
package ws

import (
	"encoding/json"
	"log"
	"sync"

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

	h.mu.Lock()
	defer h.mu.Unlock()

	// Send to owner
	if h.room.Hub.Owner != nil {
		h.room.Hub.Owner.WriteMessage(1, data)
	}

	// Send to spectators
	for sc := range h.room.Hub.Spectators {
		if err := sc.WriteMessage(1, data); err != nil {
			sc.Close()
			delete(h.room.Hub.Spectators, sc)
		}
	}
}

func (h *RoomHub) SendTo(sc *models.SafeConn, msg models.WSMessage) {
	data, err := json.Marshal(msg)
	if err != nil {
		return
	}
	sc.WriteMessage(1, data)
}

func (h *RoomHub) BroadcastState() {
	h.mu.Lock()
	defer h.mu.Unlock()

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
	for sc := range h.room.Hub.Spectators {
		specState := base
		specState.IsOwner = false
		data, _ := json.Marshal(models.WSMessage{Type: "room_state", Payload: specState})
		if err := sc.WriteMessage(1, data); err != nil {
			sc.Close()
			delete(h.room.Hub.Spectators, sc)
		}
	}
}
