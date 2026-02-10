// ─── main.js ── Game loop, state machine, input handling ─────────────────────
import { Renderer } from './renderer.js';
import { Gun } from './gun.js';
import { Duck, spawnDuck } from './duck.js';
import { ParticleSystem } from './particles.js';
import { AudioEngine } from './audio.js';
import { ScoreEngine } from './casino.js'; // Replaces CasinoEngine
import { ServerStub } from './server-stub.js';

// ─── Canvas setup ─────────────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', () => {
    resizeCanvas();
    renderer.resize(canvas.width, canvas.height);
    gun.resize(canvas.width, canvas.height);
});

// ─── Systems ──────────────────────────────────────────────────────────────
const renderer = new Renderer(canvas.width, canvas.height);
const gun = new Gun(canvas.width, canvas.height);
const particles = new ParticleSystem();
const audio = new AudioEngine();
const scoreEngine = new ScoreEngine();
const server = new ServerStub();

// ─── Game state ───────────────────────────────────────────────────────────
let ducks = [];
let spawnTimer = 0;
const spawnInterval = 1.2; // seconds between duck spawns
let lastTime = performance.now();
let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;
let gameStarted = false;
let gameState = 'START'; // START, GAME
// Timer removed for endless play

// ─── HUD elements ────────────────────────────────────────────────────────
const gameHUD = document.getElementById('gameHUD');
const balanceEl = document.getElementById('balance');
const ammoEl = document.getElementById('ammo');
const scoreEl = document.getElementById('scoreDisplay');
const endHuntBtn = document.getElementById('endHuntBtn');

if (endHuntBtn) {
    endHuntBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        endMatch();
    });
}

function updateHUD() {
    if (gameState === 'GAME') {
        if (gameHUD) gameHUD.style.display = 'block';
    } else {
        if (gameHUD) gameHUD.style.display = 'none';
        return;
    }

    if (balanceEl) balanceEl.innerText = `🪙 ${scoreEngine.swampCoins}`;
    if (scoreEl) scoreEl.innerText = `🦆 ${scoreEngine.ducksShot}`;

    // Ammo dots
    if (ammoEl) {
        let dots = '';
        for (let i = 0; i < gun.maxAmmo; i++) {
            if (i < gun.ammo) dots += '🔴';
            else dots += '⚫';
        }
        if (gun.reloading) {
            dots = 'RELOADING...';
        }
        ammoEl.innerText = dots;
    }
}

// ─── Shop Logic ───────────────────────────────────────────────────────────
const shopBtn = document.getElementById('shopBtn');
const shopPanel = document.getElementById('shopPanel');
const shopClose = document.getElementById('shopCloseBtn');
const shopList = document.getElementById('shopList');

const SHOP_ITEMS = [
    // Gun Skins
    { id: 'default_shotgun', name: 'Classic Pump', type: 'gun', cost: 0, color: '#555555' },
    { id: 'gold_shotgun', name: 'Golden Gun', type: 'gun', cost: 50, color: '#FFD700' },
    { id: 'neon_shotgun', name: 'Neon Blaster', type: 'gun', cost: 100, color: '#00FF00' },
    { id: 'obsidian_shotgun', name: 'Obsidian Cannon', type: 'gun', cost: 200, color: '#111111' },
    { id: 'swamp_camo', name: 'Swamp Camo', type: 'gun', cost: 25, color: '#4B5320' },
    { id: 'rusty_relic', name: 'Rusty Relic', type: 'gun', cost: 10, color: '#8B4513' },
    // Duck Skins
    { id: 'mallard_duck', name: 'Mallard Ducks', type: 'duck', cost: 0, color: '#556B2F' },
    { id: 'robot_duck', name: 'Robot Ducks', type: 'duck', cost: 150, color: '#C0C0C0' },
    { id: 'golden_duck', name: 'Golden Ducks', type: 'duck', cost: 300, color: '#FFD700' },
    { id: 'ghost_duck', name: 'Ghost Ducks', type: 'duck', cost: 500, color: '#FFFFFF' },
    { id: 'galaxy_duck', name: 'Galaxy Ducks', type: 'duck', cost: 1000, color: '#191970' }
];

// Apply saved skin on startup
if (scoreEngine.activeSkin) {
    const skin = SHOP_ITEMS.find(i => i.id === scoreEngine.activeSkin);
    if (skin) gun.setSkin(skin);
}

function toggleShop() {
    shopPanel.classList.toggle('open');
    renderShop();
}

if (shopBtn) shopBtn.addEventListener('click', toggleShop);
if (shopClose) shopClose.addEventListener('click', toggleShop);

function renderShop() {
    if (!shopList) return;

    shopList.innerHTML = SHOP_ITEMS.map(item => {
        const isOwned = scoreEngine.isUnlocked(item.id) || item.cost === 0;
        const isActive = (item.type === 'gun' && scoreEngine.activeSkin === item.id) ||
            (item.type === 'duck' && scoreEngine.activeDuckSkin === item.id) ||
            (item.cost === 0 && item.type === 'gun' && !scoreEngine.activeSkin) ||
            (item.cost === 0 && item.type === 'duck' && !scoreEngine.activeDuckSkin);

        let btnClass = 'locked';
        let btnText = `BUY (${item.cost})`;
        let isDisabled = false;

        if (isOwned) {
            if (isActive) {
                btnClass = 'equipped';
                btnText = 'EQUIPPED';
                isDisabled = true;
            } else {
                btnClass = 'equip';
                btnText = 'EQUIP';
            }
        } else {
            btnClass = scoreEngine.swampCoins >= item.cost ? 'buyABLE' : 'locked';
        }

        return `
        <li class="shop-item">
            <div class="item-icon" style="background:${item.color}"></div>
            <div class="item-details">
                <span class="item-name">${item.name}</span>
                <span class="item-cost">🪙 ${item.cost}</span>
            </div>
            <button class="shop-action-btn ${btnClass}" data-id="${item.id}" ${isDisabled ? 'disabled' : ''}>
                ${btnText}
            </button>
        </li>
        `;
    }).join('');

    // Attach listeners
    document.querySelectorAll('.shop-action-btn:not(:disabled)').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            const item = SHOP_ITEMS.find(i => i.id === id);

            if (!item) return;

            if (btn.classList.contains('equip')) {
                // Equip logic
                audio.playMechanicalClick();
                if (item.type === 'gun') {
                    scoreEngine.setActiveSkin(id);
                    gun.setSkin(item);
                } else if (item.type === 'duck') {
                    scoreEngine.setActiveDuckSkin(id);
                }
                renderShop(); // Refresh UI
            } else {
                // Purchase logic
                if (scoreEngine.purchaseItem(id, item.cost)) {
                    audio.playChaChing();
                    renderShop(); // Re-render to show EQUIP
                    updateHUD();
                } else {
                    audio.playThudClick(); // Error sound
                }
            }
        });
    });
}
// ─── Leaderboard Logic ────────────────────────────────────────────────────
const trophyBtn = document.getElementById('trophyBtn');
const lbPanel = document.getElementById('leaderboard');
const lbClose = document.getElementById('lbCloseBtn');
const lbList = document.getElementById('lbList');

function toggleLeaderboard() {
    lbPanel.classList.toggle('open');
    renderLeaderboard();
}

if (trophyBtn) trophyBtn.addEventListener('click', toggleLeaderboard);
if (lbClose) lbClose.addEventListener('click', toggleLeaderboard);

function renderLeaderboard() {
    if (!lbList) return;

    // Get stored high scores
    let highScores = JSON.parse(localStorage.getItem('evergladesHighScores') || '[]');

    // Sort logic
    highScores.sort((a, b) => b.score - a.score);

    // Take top 10
    const top10 = highScores.slice(0, 10);

    lbList.innerHTML = top10.map((h, index) => `
        <li>
            <span class="rank">#${index + 1}</span>
            <span class="name">${h.name}</span> 
            <span class="score">${h.score} 🦆</span>
        </li>
    `).join('');

    if (top10.length === 0) {
        lbList.innerHTML = `<li style="text-align:center; color:#666;">NO HUNTERS YET</li>`;
    }
}

// ─── Input Handling ──────────────────────────────────────────────────────────
const startScreen = document.getElementById('startScreen');
const enterBtn = document.getElementById('enterBtn');
const matchStatus = document.getElementById('matchStatus');

// 1. Enter the Everglades -> Direct Start
enterBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent bubbling
    audio.init();

    audio.playThump();

    // Fade out start screen
    startScreen.style.opacity = '0';
    setTimeout(() => {
        startScreen.style.display = 'none';
        startGame();
        audio.startMusic();
    }, 500);
});

function startGame() {
    gameState = 'GAME';
    scoreEngine.resetMatch();
    ducks.length = 0;
    gameStarted = true;
    // Don't start a new loop, just switch state!
}

// ─── Mouse Tracking ───────────────────────────────────────────────────────
canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
}, { passive: false });

// ─── Game Input Logic ─────────────────────────────────────────────────────
canvas.addEventListener('click', (e) => {
    if (gameState !== 'GAME') return;

    audio.resume();

    if (!gun.fire()) return;

    audio.playThump();
    audio.playShot();

    const response = server.processShot(
        { click_x: e.clientX, click_y: e.clientY, timestamp: performance.now() },
        ducks
    );

    if (response.result === 'KILL') {
        const hitDuck = ducks.find(d => d.id === response.duckId);
        if (hitDuck) {
            hitDuck.kill();
            audio.playSplat();
            particles.spawnDuckGibs(hitDuck.x, hitDuck.y, hitDuck.bodyColor, hitDuck.damageType);
            scoreEngine.registerKill();
            particles.spawnWinText(hitDuck.x, hitDuck.y, "+1", "COIN");
            updateHUD();
        }
    }
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
    canvas.dispatchEvent(new MouseEvent('click', {
        clientX: mouseX,
        clientY: mouseY,
    }));
}, { passive: false });

// ─── Game loop ────────────────────────────────────────────────────────────
function gameLoop(now) {
    try {
        // Handle first frame (now might be 0 or undefined if called manually, though we shouldn't)
        if (!now) now = performance.now();

        let dt = (now - lastTime) / 1000;
        dt = Math.max(0, Math.min(dt, 0.05)); // Cap at 50ms, prevent negative
        lastTime = now;

        // Always render background

        if (gameState === 'GAME') {
            gun.setTarget(mouseX, mouseY);

            const reloadEvent = gun.update(dt);
            if (reloadEvent === 'shell_eject') {
                audio.playShellClink();
                const muzzle = gun.getMuzzleTip();
                particles.spawnShellEject(muzzle.x, muzzle.y);
            } else if (reloadEvent === 'shell_load') {
                audio.playThudClick();
            }

            spawnTimer += dt;

            if (spawnTimer >= spawnInterval) {
                spawnTimer = 0;
                const maxDucks = 12;
                if (ducks.length < maxDucks) {
                    // Check if scoreEngine exists
                    const skin = (scoreEngine && scoreEngine.activeDuckSkin) ? scoreEngine.activeDuckSkin : null;
                    ducks.push(spawnDuck(canvas.width, canvas.height, skin));
                }
            }

            for (const duck of ducks) {
                const wasSplashed = duck.splashed;
                duck.update(dt);
                if (duck.splashed && !wasSplashed) {
                    audio.playSplash();
                    particles.spawnWaterSplash(duck.x, duck.y);
                }
            }

            ducks = ducks.filter(d => !d.offScreen);
            particles.update(dt);
            renderer.update(dt);
            updateHUD();

            // NO TIMER CHECK. Endless mode.
        } else {
            renderer.update(dt);
        }

        // ─── Render ───────────────────────────────────────────────────────────
        ctx.save();
        if (gameState === 'GAME') ctx.translate(gun.shakeX, gun.shakeY);

        ctx.clearRect(-10, -10, canvas.width + 20, canvas.height + 20);

        renderer.drawBackground(ctx);

        for (const duck of ducks) {
            duck.draw(ctx);
        }

        particles.draw(ctx);
        renderer.drawForegroundGrass(ctx);

        if (gameState === 'GAME') {
            gun.draw(ctx);
            renderer.drawScanlines(ctx);
            drawCrosshair(ctx, mouseX - gun.shakeX, mouseY - gun.shakeY);
        }

        ctx.restore();

        requestAnimationFrame(gameLoop);
    } catch (e) {
        console.error("CRASH:", e);
        const ms = document.getElementById('matchStatus');
        if (ms) {
            ms.style.display = 'block';
            ms.style.backgroundColor = 'rgba(0,0,0,0.8)';
            ms.innerHTML = `<span style="color:red; font-size:16px;">CRASH: ${e.message}</span>`;
        }
    }
}

// Helper for debugging
window.scoreEngine = scoreEngine;

// ─── Match End & Leaderboard Save ──────────────────────────────────────────
async function endMatch() {
    gameState = 'RESULTS';
    gameStarted = false;
    audio.playWinDing();

    const finalScore = scoreEngine.ducksShot;
    const playerName = "GUEST HUNTER";

    // Save to LocalStorage High Scores
    let highScores = JSON.parse(localStorage.getItem('evergladesHighScores') || '[]');
    highScores.push({ name: playerName, score: finalScore, date: Date.now() });
    highScores.sort((a, b) => b.score - a.score);
    highScores = highScores.slice(0, 50);
    localStorage.setItem('evergladesHighScores', JSON.stringify(highScores));

    // Show Victory Overlay
    const overlay = document.createElement('div');
    overlay.className = 'win-popup show boss';
    overlay.style.zIndex = '200';
    overlay.innerHTML = `
        <h1 style="color:#14F195; font-size:24px; margin-bottom:10px;">HUNT OVER!</h1>
        <div style="font-size:16px; color:#fff; margin-bottom:10px;">DUCKS SHOT: <span style="color:#ffe44d">${finalScore}</span></div>
        <div style="font-size:16px; color:#fff; margin-bottom:20px;">SWAMP COINS EARNED: <span style="color:#ffe44d">+${finalScore}</span></div>
        <button id="endScreenBtn" class="solana-btn" style="margin-top:20px;">RETURN TO CAMP</button>
    `;
    document.body.appendChild(overlay);

    document.getElementById('endScreenBtn').addEventListener('click', () => {
        overlay.remove();
        startScreen.style.display = 'flex';
        startScreen.style.opacity = '1';
        gameState = 'START';
        updateHUD();
    });
}

function drawCrosshair(ctx, x, y) {
    ctx.strokeStyle = '#ff3333';
    ctx.lineWidth = 2;

    const size = 12;
    const gap = 4;

    // Crosshair rendering
    // Top
    ctx.beginPath(); ctx.moveTo(x, y - size); ctx.lineTo(x, y - gap); ctx.stroke();
    // Bottom
    ctx.beginPath(); ctx.moveTo(x, y + gap); ctx.lineTo(x, y + size); ctx.stroke();
    // Left
    ctx.beginPath(); ctx.moveTo(x - size, y); ctx.lineTo(x - gap, y); ctx.stroke();
    // Right
    ctx.beginPath(); ctx.moveTo(x + gap, y); ctx.lineTo(x + size, y); ctx.stroke();

    // Center dot
    ctx.fillStyle = '#ff3333';
    ctx.fillRect(x - 1, y - 1, 2, 2);
}

// Start the loop
requestAnimationFrame(gameLoop);
