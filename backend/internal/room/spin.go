// backend/internal/room/spin.go
package room

import (
	"crypto/rand"
	"math"
	"math/big"

	"github.com/gustavoscherer/roleta-insana/backend/internal/models"
)

// CalculateSpin picks a winner and computes the full animation parameters
func CalculateSpin(room *models.Room) *models.SpinStart {
	names := room.Names
	nameCount := len(names)
	if nameCount == 0 {
		return nil
	}

	// Pick winner with crypto/rand
	n, _ := rand.Int(rand.Reader, big.NewInt(int64(nameCount)))
	winnerIdx := int(n.Int64())
	winner := names[winnerIdx]

	// Calculate final angle — land near edge of segment for drama ("quase foi o outro")
	segmentAngle := 360.0 / float64(nameCount)
	segmentCenter := float64(winnerIdx) * segmentAngle
	// Offset toward edge: 85-95% of the way to the segment boundary
	edgeOffset := segmentAngle * (0.85 + randFloat()*0.10)
	// Randomly pick which edge (left or right of center)
	if randBool() {
		edgeOffset = -edgeOffset + segmentAngle
	}
	finalAngle := math.Mod(segmentCenter+edgeOffset, 360.0)

	// Add full rotations (8-12 extra spins for drama)
	extraRotations := 8 + randInt(5)
	finalAngle += float64(extraRotations) * 360.0

	// Calculate effects
	effects := calculateEffects(room, winner, nameCount)

	// Duration: 6500-8000ms base
	durationMs := 6500 + randInt(1500)

	// Update room state
	room.SpinCount++
	if room.LastWinner == winner {
		room.WinStreak++
	} else {
		room.WinStreak = 1
		room.LastWinner = winner
	}

	return &models.SpinStart{
		DurationMs: durationMs,
		FinalAngle: finalAngle,
		Winner:     winner,
		WinnerIdx:  winnerIdx,
		Effects:    effects,
	}
}

func calculateEffects(room *models.Room, winner string, nameCount int) models.SpinEffects {
	effects := models.SpinEffects{}

	// Fake stops: 1 always, 2nd if <=4 names
	fakeStop1 := models.FakeStop{
		Angle:    randFloat() * 360.0,
		Duration: 250 + randInt(150),
		Reverse:  true,
	}
	effects.FakeStops = append(effects.FakeStops, fakeStop1)

	if nameCount <= 4 {
		fakeStop2 := models.FakeStop{
			Angle:    randFloat() * 360.0,
			Duration: 200 + randInt(100),
			Reverse:  false,
		}
		effects.FakeStops = append(effects.FakeStops, fakeStop2)
	}

	// 10% extra random fake stop
	if randInt(100) < 10 {
		effects.ExtraFake = true
		extra := models.FakeStop{
			Angle:    randFloat() * 360.0,
			Duration: 200 + randInt(100),
			Reverse:  randBool(),
		}
		effects.FakeStops = append(effects.FakeStops, extra)
	}

	// 5% wheel break
	effects.WheelBreak = randInt(100) < 5

	// Combo detection
	if room.LastWinner == winner {
		if room.WinStreak >= 2 {
			effects.Combo = room.WinStreak + 1 // will be 3 after update = TRILOGY
		} else {
			effects.Combo = 2 // AGAIN?!
		}
	}

	// Final round every 10 spins
	if (room.SpinCount+1)%10 == 0 {
		effects.FinalRound = true
	}

	// Anime duel: 2 names remaining
	if nameCount == 2 {
		effects.AnimeDuel = true
	}

	return effects
}

// --- RNG helpers using crypto/rand ---

func randInt(max int) int {
	n, _ := rand.Int(rand.Reader, big.NewInt(int64(max)))
	return int(n.Int64())
}

func randFloat() float64 {
	n, _ := rand.Int(rand.Reader, big.NewInt(1000000))
	return float64(n.Int64()) / 1000000.0
}

func randBool() bool {
	return randInt(2) == 1
}
