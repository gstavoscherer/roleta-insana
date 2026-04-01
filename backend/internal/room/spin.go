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

	// === NEW EFFECTS ===

	// 5% chaos mode — forces many effects on at once
	if randInt(100) < 5 {
		effects.Chaos = true
		effects.Lightning = true
		effects.Earthquake = true
		effects.SpeedDemon = true
		effects.MatrixRain = true
		effects.NeonRave = true
		effects.Fireball = true
		return effects
	}

	// Wave 1 effects
	effects.Lightning = randInt(100) < 15
	effects.GoldenSpin = randInt(100) < 8
	effects.Blackout = randInt(100) < 10
	effects.Earthquake = randInt(100) < 12
	effects.SpeedDemon = randInt(100) < 10
	effects.Spotlight = randInt(100) < 20
	effects.MatrixRain = randInt(100) < 8
	effects.ReverseFake = randInt(100) < 12
	effects.DoubleTake = randInt(100) < 7

	// Wave 2 effects — each one rolls independently
	effects.Drunk = randInt(100) < 8
	effects.SlowMo = randInt(100) < 12
	effects.NeonRave = randInt(100) < 7
	effects.Rainbow = randInt(100) < 10
	effects.Tornado = randInt(100) < 10
	effects.Heartbeat = randInt(100) < 12
	effects.Sniper = randInt(100) < 15
	effects.Countdown = randInt(100) < 10
	effects.Fireball = randInt(100) < 8
	effects.Frozen = randInt(100) < 8
	effects.GlitchWorld = randInt(100) < 6
	effects.Jackpot = randInt(100) < 10
	effects.Nuclear = randInt(100) < 7
	effects.ConfettiRain = randInt(100) < 12
	effects.Phantom = randInt(100) < 8
	effects.LaserShow = randInt(100) < 10
	effects.Tsunami = randInt(100) < 8
	effects.Volcanic = randInt(100) < 8
	effects.Disco = randInt(100) < 7
	effects.XRay = randInt(100) < 6

	// Wave 3 effects
	effects.Pixelate = randInt(100) < 6
	effects.Starfield = randInt(100) < 10
	effects.Hologram = randInt(100) < 7
	effects.Acid = randInt(100) < 5
	effects.Snow = randInt(100) < 8
	effects.Rainstorm = randInt(100) < 8
	effects.Aurora = randInt(100) < 9
	effects.PulseRing = randInt(100) < 12
	effects.Vertigo = randInt(100) < 6
	effects.Infrared = randInt(100) < 6
	effects.Negative = randInt(100) < 5
	effects.Fireflies = randInt(100) < 10
	effects.Sandstorm = randInt(100) < 7
	effects.Underwater = randInt(100) < 7
	effects.Portal = randInt(100) < 8
	effects.Electric = randInt(100) < 10
	effects.CRT = randInt(100) < 7
	effects.DemonMode = randInt(100) < 5
	effects.Celebration = randInt(100) < 10
	effects.Glitch3D = randInt(100) < 6
	effects.Eclipse = randInt(100) < 7
	effects.Magnetic = randInt(100) < 8
	effects.Shatter = randInt(100) < 6
	effects.Warp = randInt(100) < 7
	effects.Blindfold = randInt(100) < 5
	effects.Heartbreak = randInt(100) < 8
	effects.Flames = randInt(100) < 8
	effects.TimeBomb = randInt(100) < 7
	effects.Mirror = randInt(100) < 6

	return effects
}

// CalculateChaosSpin is like CalculateSpin but forces ALL effects on
func CalculateChaosSpin(room *models.Room) *models.SpinStart {
	spin := CalculateSpin(room)
	if spin == nil {
		return nil
	}

	// Force everything on
	e := &spin.Effects
	e.Chaos = true
	e.Lightning = true
	e.GoldenSpin = true
	e.Blackout = true
	e.Earthquake = true
	e.SpeedDemon = true
	e.Spotlight = true
	e.MatrixRain = true
	e.ReverseFake = true
	e.DoubleTake = true
	e.Drunk = true
	e.SlowMo = true
	e.NeonRave = true
	e.Rainbow = true
	e.Tornado = true
	e.Heartbeat = true
	e.Sniper = true
	e.Countdown = true
	e.Fireball = true
	e.Frozen = true
	e.GlitchWorld = true
	e.Jackpot = true
	e.Nuclear = true
	e.ConfettiRain = true
	e.Phantom = true
	e.LaserShow = true
	e.Tsunami = true
	e.Volcanic = true
	e.Disco = true
	e.XRay = true
	// Wave 3
	e.Pixelate = true
	e.Starfield = true
	e.Hologram = true
	e.Acid = true
	e.Snow = true
	e.Rainstorm = true
	e.Aurora = true
	e.PulseRing = true
	e.Vertigo = true
	e.Infrared = true
	e.Negative = true
	e.Fireflies = true
	e.Sandstorm = true
	e.Underwater = true
	e.Portal = true
	e.Electric = true
	e.CRT = true
	e.DemonMode = true
	e.Celebration = true
	e.Glitch3D = true
	e.Eclipse = true
	e.Magnetic = true
	e.Shatter = true
	e.Warp = true
	e.Blindfold = true
	e.Heartbreak = true
	e.Flames = true
	e.TimeBomb = true
	e.Mirror = true

	return spin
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
