const gameContainer = document.getElementById('game-container');
const startScreen = document.getElementById('start-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const resumeBtn = document.getElementById('resume-btn');
const quitBtn = document.getElementById('quit-btn');
const leftBtn = document.getElementById('left-btn');
const rightBtn = document.getElementById('right-btn');
const boostBtn = document.getElementById('boost-btn');

const scoreDisplay = document.getElementById('score');
const distanceDisplay = document.getElementById('distance');
const speedDisplay = document.getElementById('speed');
const levelDisplay = document.getElementById('level');
const finalScore = document.getElementById('final-score');
const distanceText = document.getElementById('distance-display');
const bestScoreDisplay = document.getElementById('best-score');
const boostFill = document.getElementById('boost-fill');

const playerCar = document.getElementById('player-car');
const enemyCarsContainer = document.getElementById('enemy-cars');
const obstaclesContainer = document.getElementById('obstacles');
const powerupsContainer = document.getElementById('powerups');
const particlesContainer = document.getElementById('particles');
const effectsContainer = document.getElementById('effects');

const CAR_TYPES = ['sport', 'supercar', 'muscle', 'f1'];
const OBSTACLE_TYPES = ['car', 'truck', 'barrier'];
const POWERUP_TYPES = ['boost', 'shield', 'coin', 'missile'];

let gameState = 'start';
let score = 0;
let distance = 0;
let speed = 0;
let level = 1;
let baseSpeed = 5;
let playerX = 50;
let boost = 100;
let isBoosting = false;
let hasShield = false;
let isInvulnerable = false;
let combo = 0;
let comboTimer = null;
let enemies = [];
let obstacles = [];
let powerups = [];
let particles = [];
let enemySpawnTimer = null;
let obstacleSpawnTimer = null;
let powerupSpawnTimer = null;
let gameLoopId = null;

let keys = { left: false, right: false, boost: false };

function init() {
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
    resumeBtn.addEventListener('click', resumeGame);
    quitBtn.addEventListener('click', quitGame);
    
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.left = true; });
    leftBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.left = false; });
    rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.right = true; });
    rightBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.right = false; });
    boostBtn.addEventListener('touchstart', (e) => { e.preventDefault(); activateBoost(); });
    
    loadHighScore();
}

function handleKeyDown(e) {
    if (e.key === 'Escape' && gameState === 'playing') {
        pauseGame();
        return;
    }
    if (gameState !== 'playing') return;
    
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === ' ' || e.key === 'Shift') activateBoost();
}

function handleKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === ' ' || e.key === 'Shift') isBoosting = false;
}

function activateBoost() {
    if (gameState !== 'playing' || boost <= 0) return;
    isBoosting = true;
    keys.boost = true;
}

function loadHighScore() {
    fetch('/api/highscores')
        .then(res => res.json())
        .then(data => {
            bestScoreDisplay.textContent = data.highscores?.[0]?.score || 0;
        })
        .catch(() => bestScoreDisplay.textContent = '0');
}

function saveScore(finalScore) {
    fetch('/api/highscores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: finalScore })
    })
    .then(res => res.json())
    .then(() => loadHighScore())
    .catch(console.error);
}

function startGame() {
    startScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    gameState = 'playing';
    score = 0;
    distance = 0;
    speed = 0;
    level = 1;
    baseSpeed = 5;
    playerX = 50;
    boost = 100;
    isBoosting = false;
    hasShield = false;
    isInvulnerable = false;
    combo = 0;
    
    playerCar.style.left = playerX + '%';
    playerCar.style.bottom = '12%';
    playerCar.className = 'car sport';
    playerCar.classList.remove('boosting', 'shield-active');
    
    enemies = [];
    obstacles = [];
    powerups = [];
    particles = [];
    enemyCarsContainer.innerHTML = '';
    obstaclesContainer.innerHTML = '';
    powerupsContainer.innerHTML = '';
    particlesContainer.innerHTML = '';
    effectsContainer.innerHTML = '';
    
    updateHUD();
    gameLoop();
    spawnLoop();
}

function pauseGame() {
    gameState = 'paused';
    pauseScreen.classList.remove('hidden');
}

function resumeGame() {
    pauseScreen.classList.add('hidden');
    gameState = 'playing';
    gameLoop();
}

function quitGame() {
    gameState = 'start';
    pauseScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
}

function spawnLoop() {
    if (gameState !== 'playing') return;
    
    spawnEnemy();
    spawnObstacle();
    spawnPowerup();
    
    setTimeout(spawnLoop, Math.max(800, 2000 - level * 150));
}

function gameLoop() {
    if (gameState !== 'playing') return;
    
    const currentSpeed = isBoosting && boost > 0 ? baseSpeed * 1.8 : baseSpeed;
    const speedMultiplier = 1 + level * 0.15;
    
    if (isBoosting && boost > 0) {
        boost = Math.max(0, boost - 0.5);
    } else if (!isBoosting && boost < 100) {
        boost = Math.min(100, boost + 0.2);
    }
    
    speed = Math.min(speed + currentSpeed * 0.02, currentSpeed * 2 * speedMultiplier);
    distance += currentSpeed * 0.1;
    score += speed * 0.05;
    
    if (distance > level * 1000) {
        level++;
        baseSpeed += 0.5;
        createLevelUpEffect();
    }
    
    updatePlayer();
    updateEnemies();
    updateObstacles();
    updatePowerups();
    updateParticles();
    updateEffects();
    updateHUD();
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

function updatePlayer() {
    const moveSpeed = keys.boost && isBoosting ? 4 : 3;
    
    if (keys.left) playerX = Math.max(10, playerX - moveSpeed);
    if (keys.right) playerX = Math.min(90, playerX + moveSpeed);
    
    playerX += (Math.random() - 0.5) * 0.3;
    
    playerCar.style.left = playerX + '%';
    
    if (isBoosting && boost > 0) {
        playerCar.classList.add('boosting');
    } else {
        playerCar.classList.remove('boosting');
    }
    
    if (speed > 10) {
        createSpeedLines();
    }
}

function updateEnemies() {
    const currentSpeed = isBoosting && boost > 0 ? baseSpeed * 1.8 : baseSpeed;
    
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.y += enemy.speed * currentSpeed * 0.3;
        enemy.element.style.top = enemy.y + '%';
        
        if (enemy.y > 110) {
            enemy.element.remove();
            enemies.splice(i, 1);
            score += 15 * level;
            combo++;
            updateCombo();
        }
        
        if (checkCollision(playerCar, enemy.element)) {
            handleCollision(enemy);
        }
    }
}

function updateObstacles() {
    const currentSpeed = isBoosting && boost > 0 ? baseSpeed * 1.8 : baseSpeed;
    
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.y += currentSpeed * 0.5;
        obs.element.style.top = obs.y + '%';
        
        if (obs.y > 110) {
            obs.element.remove();
            obstacles.splice(i, 1);
        }
        
        if (checkCollision(playerCar, obs.element)) {
            handleCollision(obs, true);
        }
    }
}

function updatePowerups() {
    const currentSpeed = isBoosting && boost > 0 ? baseSpeed * 1.8 : baseSpeed;
    
    for (let i = powerups.length - 1; i >= 0; i--) {
        const pu = powerups[i];
        pu.y += currentSpeed * 0.4;
        pu.element.style.top = pu.y + '%';
        
        if (pu.y > 110) {
            pu.element.remove();
            powerups.splice(i, 1);
        }
        
        if (checkCollision(playerCar, pu.element)) {
            collectPowerup(pu);
        }
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx;
        p.life--;
        p.rotation += p.rotationSpeed;
        
        p.element.style.top = p.y + '%';
        p.element.style.left = p.x + '%';
        p.element.style.transform = `rotate(${p.rotation}deg)`;
        p.element.style.opacity = p.life / p.maxLife;
        
        if (p.life <= 0) {
            p.element.remove();
            particles.splice(i, 1);
        }
    }
}

function updateEffects() {
    const effects = effectsContainer.querySelectorAll('.effect');
    effects.forEach(effect => {
        if (effect.animationEnded) {
            effect.remove();
        }
    });
}

function updateHUD() {
    scoreDisplay.textContent = Math.floor(score);
    distanceDisplay.textContent = Math.floor(distance);
    speedDisplay.textContent = Math.floor(speed * 10);
    levelDisplay.textContent = level;
    boostFill.style.width = boost + '%';
}

function updateCombo() {
    if (comboTimer) clearTimeout(comboTimer);
    comboTimer = setTimeout(() => {
        combo = 0;
    }, 2000);
}

function checkCollision(car, obj) {
    const carRect = car.getBoundingClientRect();
    const objRect = obj.getBoundingClientRect();
    
    const padding = 5;
    return !(
        carRect.top + padding > objRect.bottom - padding ||
        carRect.bottom - padding < objRect.top + padding ||
        carRect.right - padding < objRect.left + padding ||
        carRect.left + padding > objRect.right - padding
    );
}

function handleCollision(obj, isObstacle = false) {
    if (isInvulnerable || hasShield) {
        if (hasShield) {
            hasShield = false;
            playerCar.classList.remove('shield-active');
        }
        createShieldBreakEffect();
        createExplosion(obj.x, obj.y);
        obj.element.remove();
        if (obj.type === 'enemy') {
            const idx = enemies.indexOf(obj);
            if (idx > -1) enemies.splice(idx, 1);
        } else {
            const idx = obstacles.indexOf(obj);
            if (idx > -1) obstacles.splice(idx, 1);
        }
        combo = 0;
        return;
    }
    
    createExplosion(playerX, 50);
    createScreenFlash();
    gameOver();
}

function gameOver() {
    gameState = 'gameover';
    cancelAnimationFrame(gameLoopId);
    
    const finalScoreVal = Math.floor(score);
    saveScore(finalScoreVal);
    
    finalScore.textContent = finalScoreVal;
    distanceText.textContent = Math.floor(distance) + 'm';
    
    gameOverScreen.classList.remove('hidden');
}

function spawnEnemy() {
    const type = CAR_TYPES[Math.floor(Math.random() * CAR_TYPES.length)];
    const lane = Math.floor(Math.random() * 3);
    const x = 15 + lane * 28 + Math.random() * 10;
    
    const enemy = document.createElement('div');
    enemy.className = `enemy-car car ${type}`;
    enemy.style.left = x + '%';
    enemy.style.top = '-15%';
    
    enemyCarsContainer.appendChild(enemy);
    
    enemies.push({
        element: enemy,
        x: x,
        y: -15,
        type: type,
        speed: 0.3 + Math.random() * 0.4
    });
}

function spawnObstacle() {
    if (Math.random() > 0.6) return;
    
    const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
    const lane = Math.floor(Math.random() * 3);
    const x = 15 + lane * 28;
    
    const obs = document.createElement('div');
    obs.className = `obstacle ${type}`;
    obs.style.left = x + '%';
    obs.style.top = '-10%';
    
    obstaclesContainer.appendChild(obs);
    
    obstacles.push({
        element: obs,
        x: x,
        y: -10,
        type: type
    });
}

function spawnPowerup() {
    if (Math.random() > 0.4) return;
    
    const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
    const lane = Math.floor(Math.random() * 3);
    const x = 15 + lane * 28;
    
    const pu = document.createElement('div');
    pu.className = `powerup ${type}`;
    pu.style.left = x + '%';
    pu.style.top = '-8%';
    
    const icon = { boost: '⚡', shield: '🛡️', coin: '💰', missile: '🚀' }[type];
    pu.innerHTML = icon;
    
    powerupsContainer.appendChild(pu);
    
    powerups.push({
        element: pu,
        x: x,
        y: -8,
        type: type
    });
}

function collectPowerup(pu) {
    switch(pu.type) {
        case 'boost':
            boost = Math.min(100, boost + 30);
            createBoostCollectEffect();
            break;
        case 'shield':
            hasShield = true;
            playerCar.classList.add('shield-active');
            createShieldEffect();
            break;
        case 'coin':
            score += 50 * level;
            createCoinEffect();
            break;
        case 'missile':
            clearRoad();
            score += 100 * level;
            createMissileEffect();
            break;
    }
    
    pu.element.remove();
    const idx = powerups.indexOf(pu);
    if (idx > -1) powerups.splice(idx, 1);
}

function clearRoad() {
    enemies.forEach(e => {
        createExplosion(e.x, e.y);
        e.element.remove();
    });
    obstacles.forEach(o => {
        createExplosion(o.x, o.y);
        o.element.remove();
    });
    enemies = [];
    obstacles = [];
}

function createSpeedLines() {
    if (Math.random() > 0.4) return;
    
    const line = document.createElement('div');
    line.className = 'speed-line';
    line.style.left = (Math.random() * 100) + '%';
    line.style.top = '0%';
    line.style.opacity = Math.random() * 0.5 + 0.3;
    
    gameContainer.appendChild(line);
    setTimeout(() => line.remove(), 200);
}

function createExplosion(x, y) {
    const exp = document.createElement('div');
    exp.className = 'effect explosion';
    exp.style.left = x + '%';
    exp.style.top = y + '%';
    exp.style.transform = 'translate(-50%, -50%)';
    
    exp.addEventListener('animationend', () => exp.remove());
    effectsContainer.appendChild(exp);
    
    for (let i = 0; i < 10; i++) {
        createParticle(x, y, 'spark');
    }
}

function createShieldBreakEffect() {
    for (let i = 0; i < 15; i++) {
        createParticle(playerX, 50, 'debris', '#00f3ff');
    }
}

function createBoostCollectEffect() {
    for (let i = 0; i < 8; i++) {
        createParticle(playerX, 70, 'spark', '#f7ff00');
    }
}

function createCoinEffect() {
    for (let i = 0; i < 12; i++) {
        createParticle(playerX, 50, 'spark', '#f7ff00');
    }
}

function createMissileEffect() {
    const roadWidth = 70;
    for (let i = 0; i < 20; i++) {
        const x = 15 + Math.random() * roadWidth;
        createParticle(x, Math.random() * 100, 'debris', '#ff2a6d');
    }
}

function createShieldEffect() {
    const shield = document.createElement('div');
    shield.className = 'effect shield-glow';
    shield.style.left = playerX + '%';
    shield.style.top = '50%';
    shield.style.transform = 'translate(-50%, -50%)';
    playerCar.appendChild(shield);
}

function createLevelUpEffect() {
    const text = document.createElement('div');
    text.className = 'level-up';
    text.textContent = `LEVEL ${level}!`;
    gameContainer.appendChild(text);
    setTimeout(() => text.remove(), 1000);
    
    for (let i = 0; i < 30; i++) {
        const colors = ['#00f3ff', '#ff00ff', '#9d00ff', '#f7ff00'];
        createParticle(Math.random() * 80 + 10, Math.random() * 80 + 10, 'spark', colors[Math.floor(Math.random() * colors.length)]);
    }
}

function createScreenFlash() {
    const flash = document.createElement('div');
    flash.className = 'screen-flash';
    gameContainer.appendChild(flash);
    setTimeout(() => flash.remove(), 300);
}

function createParticle(x, y, type, color) {
    const p = document.createElement('div');
    p.className = `particle ${type}`;
    p.style.left = x + '%';
    p.style.top = y + '%';
    if (color) p.style.background = color;
    
    particlesContainer.appendChild(p);
    
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    
    particles.push({
        element: p,
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotation: 0,
        rotationSpeed: Math.random() * 10 - 5,
        life: 30 + Math.random() * 20,
        maxLife: 50
    });
}

document.addEventListener('DOMContentLoaded', init);