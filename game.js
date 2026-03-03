const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

let score = 0;
let gameActive = false;
let animationId;
let player;
let obstacles = [];
let particles = [];
let spawnRate = 60;
let frameCount = 0;

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

class Player {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height - 100;
        this.size = 20;
        this.color = '#00f2ff';
        this.targetX = this.x;
        this.targetY = this.y;
    }

    draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.size);
        ctx.lineTo(this.x - this.size, this.y + this.size);
        ctx.lineTo(this.x + this.size, this.y + this.size);
        ctx.closePath();
        ctx.stroke();
        
        // Inner fill
        ctx.fillStyle = 'rgba(0, 242, 255, 0.2)';
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += (this.targetX - this.x) * 0.15;
        this.y += (this.targetY - this.y) * 0.15;
    }
}

class Obstacle {
    constructor() {
        this.size = Math.random() * 30 + 10;
        this.x = Math.random() * (canvas.width - this.size);
        this.y = -this.size;
        this.speed = Math.random() * 3 + 2 + (score / 1000);
        this.color = '#ff00ea';
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.1;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
        ctx.rotate(this.rotation);
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        
        ctx.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.fillStyle = 'rgba(255, 0, 234, 0.1)';
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        
        ctx.restore();
    }

    update() {
        this.y += this.speed;
        this.rotation += this.rotSpeed;
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 4 + 1;
        this.speedX = (Math.random() - 0.5) * 10;
        this.speedY = (Math.random() - 0.5) * 10;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.01;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
    }
}

function handleInput(e) {
    if (!gameActive) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    player.targetX = clientX;
    player.targetY = clientY;
}

window.addEventListener('mousemove', handleInput);
window.addEventListener('touchmove', handleInput);

function initGame() {
    score = 0;
    scoreEl.innerText = score;
    obstacles = [];
    particles = [];
    player = new Player();
    gameActive = true;
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameLoop();
}

function gameOver() {
    gameActive = false;
    cancelAnimationFrame(animationId);
    finalScoreEl.innerText = score;
    gameOverScreen.classList.remove('hidden');
    
    // Create explosion effect
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle(player.x, player.y, player.color));
    }
}

function gameLoop() {
    if (!gameActive) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background glow
    const grad = ctx.createRadialGradient(player.x, player.y, 0, player.x, player.y, 150);
    grad.addColorStop(0, 'rgba(0, 242, 255, 0.05)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    frameCount++;
    if (frameCount % Math.max(10, Math.floor(spawnRate - score/200)) === 0) {
        obstacles.push(new Obstacle());
    }

    player.update();
    player.draw();

    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.update();
        obs.draw();

        // Collision detection
        const dx = player.x - (obs.x + obs.size / 2);
        const dy = player.y - (obs.y + obs.size / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.size + obs.size / 2) {
            gameOver();
        }

        if (obs.y > canvas.height) {
            obstacles.splice(i, 1);
            score += 10;
            scoreEl.innerText = score;
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(i, 1);
    }

    animationId = requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);

// Initial scene draw
ctx.fillStyle = '#111';
ctx.fillRect(0, 0, canvas.width, canvas.height);
