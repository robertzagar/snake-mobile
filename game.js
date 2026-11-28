const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let gameLoopId = null;
let lastTime = performance.now();
const gridSize = 16;

class PwaSnakeGame {
    constructor() {
        this.snake = { body: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], direction: 'RIGHT', nextDirection: 'RIGHT' };
        this.apple = { x: 15, y: 10 };
        this.score = 0;
        this.level = 1;
        this.speed = 200;
        this.highScore = parseInt(localStorage.getItem('highScore')) || 0;
        this.gameState = 'PAUSED';
        this.overlayText = 'PAUSED — Tap Start';
        this.applePulse = 0;
        this.touchStartX = null;
        this.touchStartY = null;
        this.swiped = false;
        this.lastUpdateTime = 0;
    }

    init() {
        const pauseBtn = document.getElementById('pauseBtn');
        const restartBtn = document.getElementById('restartBtn');
        const restartFromGameOver = document.getElementById('restartFromGameOver');

        pauseBtn.addEventListener('click', () => this.handlePause());
        restartBtn.addEventListener('click', () => this.handleRestart());
        if (restartFromGameOver) restartFromGameOver.addEventListener('click', () => this.handleRestart());

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
            this.swiped = false;
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.swiped || this.touchStartX === null) return;
            const dx = e.touches[0].clientX - this.touchStartX;
            const dy = e.touches[0].clientY - this.touchStartY;
            if (Math.abs(dx) > 22 || Math.abs(dy) > 22) {
                const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : (dy > 0 ? 'DOWN' : 'UP');
                this.setDirection(dir);
                this.swiped = true;
            }
        }, { passive: false });

        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.updateDisplay();
        this.draw();
    }

    setDirection(dir) {
        const opp = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
        if (dir !== opp[this.snake.direction]) {
            this.snake.nextDirection = dir;
        }
    }

    handleKeyDown(e) {
        const map = { ArrowUp: 'UP', w: 'UP', W: 'UP', ArrowDown: 'DOWN', s: 'DOWN', S: 'DOWN', ArrowLeft: 'LEFT', a: 'LEFT', A: 'LEFT', ArrowRight: 'RIGHT', d: 'RIGHT', D: 'RIGHT' };
        if (map[e.key]) {
            e.preventDefault();
            this.setDirection(map[e.key]);
        } else if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
            e.preventDefault();
            this.handlePause();
        } else if (e.key === 'r' || e.key === 'R') {
            this.handleRestart();
        }
    }

    handlePause() {
        if (this.gameState === 'GAME_OVER') return;
        const pauseBtn = document.getElementById('pauseBtn');
        if (this.gameState === 'RUNNING') {
            this.gameState = 'PAUSED';
            this.overlayText = 'PAUSED — Tap Start';
            pauseBtn.textContent = 'Start';
            cancelAnimationFrame(gameLoopId);
            gameLoopId = null;
            this.draw();
        } else {
            this.gameState = 'RUNNING';
            this.overlayText = '';
            pauseBtn.textContent = 'Pause';
            lastTime = performance.now();
            this.lastUpdateTime = 0;
            this.gameLoop();
        }
    }

    handleRestart() {
        const gameOverOverlay = document.getElementById('gameOverOverlay');
        if (gameOverOverlay) gameOverOverlay.style.display = 'none';
        if (gameLoopId) { cancelAnimationFrame(gameLoopId); gameLoopId = null; }
        this.resetGame();
        this.draw();
    }

    gameLoop() {
        const now = performance.now();
        const deltaTime = now - lastTime;
        lastTime = now;

        if (this.gameState === 'RUNNING') {
            this.update(deltaTime);
            this.draw();
            gameLoopId = requestAnimationFrame(() => this.gameLoop());
        }
    }

    resetGame() {
        this.snake.body = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
        this.snake.direction = 'RIGHT';
        this.snake.nextDirection = 'RIGHT';
        this.spawnApple();
        this.score = 0;
        this.level = 1;
        this.speed = 200;
        this.gameState = 'PAUSED';
        this.overlayText = 'PAUSED — Tap Start';
        document.getElementById('pauseBtn').textContent = 'Start';
        this.updateDisplay();
    }

    update(deltaTime) {
        const targetInterval = Math.max(70, this.speed - (this.level - 1) * 15);
        this.lastUpdateTime += deltaTime;
        if (this.lastUpdateTime < targetInterval) return;
        this.lastUpdateTime = 0;

        this.snake.direction = this.snake.nextDirection;
        const newHead = { ...this.snake.body[0] };
        if (this.snake.direction === 'UP') newHead.y -= 1;
        if (this.snake.direction === 'DOWN') newHead.y += 1;
        if (this.snake.direction === 'LEFT') newHead.x -= 1;
        if (this.snake.direction === 'RIGHT') newHead.x += 1;

        if (this.checkCollision(newHead)) {
            this.gameOver();
            return;
        }

        if (newHead.x === this.apple.x && newHead.y === this.apple.y) {
            this.score += 10;
            this.level = Math.floor(this.score / 50) + 1;
            this.snake.body.unshift(newHead);
            this.spawnApple();
        } else {
            this.snake.body.unshift(newHead);
            this.snake.body.pop();
        }
        this.updateDisplay();
    }

    draw() {
        ctx.fillStyle = '#0d0f14';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#161a23';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 20; i++) {
            ctx.beginPath(); ctx.moveTo(i * gridSize, 0); ctx.lineTo(i * gridSize, canvas.height); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i * gridSize); ctx.lineTo(canvas.width, i * gridSize); ctx.stroke();
        }

        this.applePulse = (this.applePulse + 0.08) % 1;
        const r = (gridSize / 2 - 2) + Math.sin(this.applePulse * Math.PI) * 1.5;
        ctx.fillStyle = '#ff3b3b';
        ctx.beginPath();
        ctx.arc(this.apple.x * gridSize + gridSize / 2, this.apple.y * gridSize + gridSize / 2, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#00aa44';
        for (let i = 1; i < this.snake.body.length; i++) {
            const seg = this.snake.body[i];
            ctx.fillRect(seg.x * gridSize + 1, seg.y * gridSize + 1, gridSize - 2, gridSize - 2);
        }

        const head = this.snake.body[0];
        ctx.fillStyle = '#00ff66';
        ctx.beginPath();
        ctx.roundRect(head.x * gridSize + 1, head.y * gridSize + 1, gridSize - 2, gridSize - 2, 5);
        ctx.fill();

        ctx.fillStyle = '#0d0f14';
        ctx.fillRect(head.x * gridSize + 4, head.y * gridSize + 4, 3, 3);
        ctx.fillRect(head.x * gridSize + 9, head.y * gridSize + 4, 3, 3);

        if (this.overlayText) {
            ctx.fillStyle = 'rgba(13, 15, 20, 0.72)';
            ctx.fillRect(0, canvas.height / 2 - 24, canvas.width, 48);
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.overlayText, canvas.width / 2, canvas.height / 2 + 6);
            ctx.textAlign = 'start';
        }
    }

    checkCollision(head) {
        if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20) return true;
        return this.snake.body.some((seg, idx) => idx > 0 && seg.x === head.x && seg.y === head.y);
    }

    gameOver() {
        this.gameState = 'GAME_OVER';
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore);
        }
        this.updateDisplay();
        const finalScore = document.getElementById('finalScore');
        if (finalScore) finalScore.textContent = this.score;
        const gameOverOverlay = document.getElementById('gameOverOverlay');
        if (gameOverOverlay) gameOverOverlay.style.display = 'flex';
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('level').textContent = this.level;
    }

    spawnApple() {
        let newApple;
        do {
            newApple = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) };
        } while (this.snake.body.some(seg => seg.x === newApple.x && seg.y === newApple.y));
        this.apple = newApple;
    }
}

const game = new PwaSnakeGame();
game.init();
