// backend/internal/room/manager.go
package room

import (
	"crypto/rand"
	"math/big"
	"sync"
	"time"

	"github.com/gustavoscherer/roleta-insana/backend/internal/models"
)

const (
	codeLength      = 6
	codeChars       = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // no ambiguous chars
	roomTTL         = 30 * time.Minute
	cleanupInterval = 1 * time.Minute
)

type Manager struct {
	mu    sync.RWMutex
	rooms map[string]*models.Room
}

func NewManager() *Manager {
	m := &Manager{
		rooms: make(map[string]*models.Room),
	}
	go m.cleanupLoop()
	return m
}

func (m *Manager) CreateRoom() *models.Room {
	code := generateCode()
	room := &models.Room{
		Code:       code,
		Hub:        models.NewHub(),
		Names:      []string{},
		Removed:    []string{},
		Config:     models.RoomConfig{RemoveOnPick: false},
		CreatedAt:  time.Now(),
		LastActive: time.Now(),
	}

	m.mu.Lock()
	m.rooms[code] = room
	m.mu.Unlock()

	return room
}

func (m *Manager) GetRoom(code string) *models.Room {
	m.mu.RLock()
	defer m.mu.RUnlock()
	r := m.rooms[code]
	if r != nil {
		r.LastActive = time.Now()
	}
	return r
}

func (m *Manager) DeleteRoom(code string) {
	m.mu.Lock()
	delete(m.rooms, code)
	m.mu.Unlock()
}

func (m *Manager) cleanupLoop() {
	ticker := time.NewTicker(cleanupInterval)
	defer ticker.Stop()
	for range ticker.C {
		m.mu.Lock()
		now := time.Now()
		for code, room := range m.rooms {
			if now.Sub(room.LastActive) > roomTTL {
				if room.Hub.Owner != nil {
					room.Hub.Owner.Close()
				}
				for conn := range room.Hub.Spectators {
					conn.Close()
				}
				delete(m.rooms, code)
			}
		}
		m.mu.Unlock()
	}
}

func generateCode() string {
	code := make([]byte, codeLength)
	for i := range code {
		n, _ := rand.Int(rand.Reader, big.NewInt(int64(len(codeChars))))
		code[i] = codeChars[n.Int64()]
	}
	return string(code)
}
