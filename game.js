const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let gameLoopId = null;
let lastTime = performance.now();
const gridSize = 16;

class PwaSnakeGame {
    constructor() {
        this.direction = 'RIGHT';
        this.snake = { body: [{ x: 10, y: 10 }], direction: 'RIGHT', nextDirection: 'RIGHT' };
        this.apple = { x: 15, y: 15 };
        this.score = 0;
        this.level = 1;
        this.speed = 200; // ms per step
        this.highScore = localStorage.getItem('highScore') || 0;
        this.gameState = 'PAUSED';
        this.overlayText = 'PAUSED — Tap Start or Space';
        this.applePulse = 0;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.lastUpdateTime = performance.now();
    }

    init() {
        const pauseBtn = document.getElementById('pauseBtn');
        const restartBtn = document.getElementById('restartBtn');
        const gameOverOverlay = document.getElementById('gameOverOverlay');
        const finalScoreDisplay = document.getElementById('finalScore');
        const restartFromGameOver = document.getElementById('restartFromGameOver');

        this.handlePause = this.handlePause.bind(this);
        this.handleRestart = this.handleRestart.bind(this);
        this.handleTouchStart = this.handleTouchStart.bind(this);
        this.handleTouchMove = this.handleTouchMove.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);

        pauseBtn.addEventListener('click', this.handlePause);
        restartBtn.addEventListener('click', this.handleRestart);
        restartFromGameOver.addEventListener('click', this.handleRestart);
        canvas.addEventListener('touchstart', this.handleTouchStart, { passive: false });
        canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
        document.addEventListener('keydown', this.handleKeyDown);

        this.updateDisplay();
    }

    handleTouchStart(e) {
        e.preventDefault();
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
    }

    handleTouchMove(e) {
        if (!this.touchStartX || !this.touchStartY) return;
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchEndX - this.touchStartX;
        const diffY = touchEndY - this.touchStartY;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            if (Math.abs(diffX) > 24) {
                this.snake.nextDirection = diffX > 0 ? 'RIGHT' : 'LEFT';
            }
        } else {
            if (Math.abs(diffY) > 24) {
                this.snake.nextDirection = diffY > 0 ? 'DOWN' : 'UP';
            }
        }

        this.touchStartX = 0;
        this.touchStartY = 0;
        e.preventDefault();
    }

    handleKeyDown(e) {
        switch (e.key) {
            case 'ArrowUp':
                if (this.snake.direction !== 'DOWN') this.snake.nextDirection = 'UP';
                break;
            case 'ArrowDown':
                if (this.snake.direction !== 'UP') this.snake.nextDirection = 'DOWN';
                break;
            case 'ArrowLeft':
                if (this.snake.direction !== 'RIGHT') this.snake.nextDirection = 'LEFT';
                break;
            case 'ArrowRight':
                if (this.snake.direction !== 'LEFT') this.snake.nextDirection = 'RIGHT';
                break;
            case ' ':
            case 'p':
            case 'P':
                this.handlePause();
                break;
            case 'r':
            case 'R':
                this.handleRestart();
                break;
        }
    }

    handlePause() {
        if (this.gameState === 'RUNNING') {
            this.gameState = 'PAUSED';
            this.overlayText = 'PAUSED — Tap Start or Space';
            cancelAnimationFrame(gameLoopId);
            gameLoopId = null;
            this.lastUpdateTime = 0; // Reset timer on pause
        } else {
            this.gameState = 'RUNNING';
            this.overlayText = '';
            this.gameLoop();
        }
    }

    handleRestart() {
        const gameOverOverlay = document.getElementById('gameOverOverlay');
        gameOverOverlay.style.display = 'none';
        this.resetGame();
        this.gameLoop();
    }

    updateHighScore() {
        if (parseInt(this.score) > parseInt(this.highScore)) {
            localStorage.setItem('highScore', this.score);
            document.getElementById('highScore').textContent = this.score;
        }
    }

    gameLoop() {
        const now = performance.now();
        const deltaTime = now - lastTime;
        lastTime = now;

        if (this.gameState === 'RUNNING') {
            this.update(deltaTime);
        }
        this.draw();

        gameLoopId = requestAnimationFrame(this.gameLoop.bind(this));
    }

    resetGame() {
        this.snake.body = [{ x: 10, y: 10 }];
        this.snake.direction = 'RIGHT';
        this.snake.nextDirection = 'RIGHT';
        this.apple.x = Math.floor(Math.random() * 20);
        this.apple.y = Math.floor(Math.random() * 20);
        this.score = 0;
        this.level = 1;
        this.speed = 200;
        this.gameState = 'PAUSED';
        this.overlayText = 'PAUSED — Tap Start or Space';
        this.updateDisplay();
    }

    update(deltaTime) {
        const targetInterval = this.speed - (this.level - 1) * 20;
        this.lastUpdateTime += deltaTime;

        if (this.lastUpdateTime < targetInterval) return;
        this.lastUpdateTime = 0;

        this.snake.direction = this.snake.nextDirection;

        let newHead = { ...this.snake.body[0] };

        switch (this.snake.direction) {
            case 'UP': newHead.y -= 1; break;
            case 'DOWN': newHead.y += 1; break;
            case 'LEFT': newHead.x -= 1; break;
            case 'RIGHT': newHead.x += 1; break;
        }

        if (this.checkCollision(newHead)) {
            this.gameOver();
            return;
        }

        const headInApple = newHead.x === this.apple.x && newHead.y === this.apple.y;
        if (headInApple) {
            this.score += 10;
            this.level = Math.floor(this.score / 50) + 1;
            this.spawnApple();
            this.snake.body.unshift(newHead);
        } else {
            this.snake.body.unshift(newHead);
            this.snake.body.pop();
        }

        this.updateDisplay();
    }

    draw() {
        ctx.fillStyle = '#0d0f14';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw apple with pulsing effect
        this.applePulse = (this.applePulse + 0.1) % 1;
        const appleAlpha = Math.sin(this.applePulse * Math.PI) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 59, 59, ${appleAlpha})`;
        ctx.beginPath();
        ctx.arc(this.apple.x * gridSize + gridSize/2, this.apple.y * gridSize + gridSize/2, gridSize/2, 0, Math.PI * 2);
        ctx.fill();

        // Draw snake body
        ctx.fillStyle = '#00aa44';
        for (let i = 0; i < this.snake.body.length - 1; i++) {
            ctx.fillRect(this.snake.body[i].x * gridSize, this.snake.body[i].y * gridSize, gridSize, gridSize);
        }

        // Draw snake head
        ctx.fillStyle = '#00ff66';
        const head = this.snake.body[this.snake.body.length - 1];
        ctx.beginPath();
        ctx.arc(head.x * gridSize + gridSize/2, head.y * gridSize + gridSize/2, gridSize/0.8, 0, Math.PI * 2);
        ctx.fill();

        // Draw eyes
        ctx.fillStyle = 'black';
        ctx.fillRect(head.x * gridSize + 4, head.y * gridSize + 4, 4, 4);
        ctx.fillRect(head.x * gridSize + 12, head.y * gridSize + 4, 4, 4);

        // Draw overlay text if exists
        if (this.overlayText) {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 24px Arial';
            const textWidth = ctx.measureText(this.overlayText).width;
            ctx.fillText(this.overlayText, (canvas.width - textWidth) / 2, canvas.height / 2);
        }
    }

    checkCollision(head) {
        if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20) return true;
        for (let i = 1; i < this.snake.body.length; i++) {
            if (head.x === this.snake.body[i].x && head.y === this.snake.body[i].y) return true;
        }
        return false;
    }

    gameOver() {
        this.gameState = 'GAME_OVER';
        const highScore = parseInt(localStorage.getItem('highScore')) || 0;
        if (this.score > highScore) {
            localStorage.setItem('highScore', this.score);
            this.highScore = this.score;
        }
        this.overlayText = `Game Over\nScore: ${this.score}\nHigh Score: ${this.highScore}`;
        const gameOverOverlay = document.getElementById('gameOverOverlay');
        gameOverOverlay.style.display = 'block';
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('level').textContent = this.level;
    }

    spawnApple() {
        let newApple;
        do {
            newApple = {
                x: Math.floor(Math.random() * 20),
                y: Math.floor(Math.random() * 20)
            };
        } while (this.snake.body.some(segment => segment.x === newApple.x && segment.y === newApple.y));
        this.apple = newApple;
    }
}

const game = new PwaSnakeGame();
game.init();
