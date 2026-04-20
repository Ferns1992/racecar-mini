# 🏎️ NEON OVERDRIVE

> The Ultimate Retro Racing Experience 🏁

Dive into the neon-lit streets in **NEON OVERDRIVE** - a fast-paced arcade racing game that pays homage to classic 80s racing games while bringing modern visuals and gameplay!

---

## 🎮 Game Preview

<img src="preview.svg" alt="Game Preview" width="400"/>

---

## 🚀 Quick Start

```bash
docker compose up -d
# Open http://localhost:3080
```

---

## 🎮 Gameplay Screens

### Start Screen
<img src="screenshots/start.svg" alt="Start Screen" width="300"/>

### Gameplay
<img src="screenshots/gameplay.svg" alt="Gameplay" width="300"/>

### Game Over
<img src="screenshots/gameover.svg" alt="Game Over" width="300"/>

---

## 🚗 Car Types & Power-ups

<img src="screenshots/cars.svg" alt="Car Types and Power-ups" width="400"/>

---

## 🕹️ Controls

<img src="screenshots/controls.svg" alt="Controls" width="400"/>

---

## 🛠️ Tech Stack

<img src="screenshots/tech.svg" alt="Tech Stack" width="400"/>

---

## 🎯 Features

### 🚗 Multiple Car Types
- **Sport** 🏎️ - Balanced and agile
- **Supercar** 🚔 - Sleek and fast  
- **Muscle** 💪 - Tough and powerful
- **F1** ⚡ - Maximum speed

### 🎁 Power-ups
| Emoji | Name | Effect |
|-------|------|--------|
| ⚡ | Boost | Refills boost meter |
| 🛡️ | Shield | Blocks one hit |
| 💰 | Coin | Bonus score +50 |
| 🚀 | Missile | Clears the road |

### 🎮 Gameplay Features
- ✅ 3-lane racing system
- ✅ Boost mechanic with visual meter  
- ✅ Level progression (every 1000m)
- ✅ Distance tracking
- ✅ High score persistence (SQLite)
- ✅ Combo system for passes
- ✅ Mobile touch controls
- ✅ Particle effects
- ✅ Explosion animations

---

## 🕹️ Controls

### Desktop 🖥️
| Key | Action |
|-----|--------|
| `←` / `A` | Steer left |
| `→` / `D` | Steer right |
| `SPACE` / `SHIFT` | Boost |
| `ESC` | Pause |

### Mobile 📱
- Use on-screen buttons at bottom
- Tap boost button for nitro

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, Vanilla JS |
| Backend | Node.js, Express |
| Database | SQLite |
| Deployment | Docker, Portainer |

---

## 🚀 Quick Start

### Using Docker Compose 🐳

```bash
# Build and start
docker compose up --build -d

# Access the game
open http://localhost:3080

# Stop when done
docker compose down
```

### Manual Run 🖥️

```bash
# Install dependencies
npm install

# Start server
npm start

# Play at
http://localhost:3080
```

---

## 📊 Game Stats

| Stat | Description |
|------|------------|
| **SCORE** | Increases with speed + passing enemies |
| **DIST** | Distance traveled in meters |
| **SPEED** | Current km/h (starts at 50) |
| **LVL** | Level multiplier |

---

## 🎨 Color Palette

```
╔════════════════════════════════════╗
║  NEON COLOR PALETTE              ║
╠═════════════════════════════════╣
║  Cyan   #00f3ff  ██████████    ║
║  Pink   #ff00ff  ██████████    ║
║  Purple #9d00ff  ██████████   ║
║  Red    #ff2a6d  ██████████   ║
║  Yellow #f7ff00  ██████████   ║
╚═══════════════���════════════════════╝
```

---

## 📁 Project Structure

```
racecar-game/
├── 📄 index.html
├── 🎨 style.css
├── 📜 script.js
├── 🖥️ server.js
├── 📦 package.json
├── 🐳 Dockerfile
├── 📋 docker-compose.yml
├── 🗄️ README.md
├── 🎬 preview.svg
└── 📁 screenshots/
    ├── start.svg
    ├── gameplay.svg
    ├── gameover.svg
    ├── cars.svg
    ├── controls.svg
    └── tech.svg
```

---

## 📝 API Endpoints

```http
GET    /api/highscores     # Get top 10 scores
POST   /api/highscores  # Save new score
```

---

## 🏆 High Score Example

```json
{
  "highscores": [
    {"id": 1, "score": 15420, "date": "2026-04-20T20:30:00Z"},
    {"id": 2, "score": 12350, "date": "2026-04-20T19:45:00Z"}
  ]
}
```

---

## 🤝 Contributing

Feel free to fork and enhance! 🎉

---

## 📄 License

MIT License

---

**Let's Race! 🏎️💨**

```
🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁
🏁                                      🏁
🏁    N E O N   O V E R D R I V E        🏁
🏁                                      🏁
🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁🏁
       🏆 RACE TO VICTORY! 🏆
```