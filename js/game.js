"use strict";

class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.context = this.canvas.getContext('2d');
        this.player = null;
        this.lastTime = 0;

        //map config
        this.worldWidth = 2400;
        this.worldHeight = 1800;

        this.camera = {
            x: 0,
            y: 0
        };

        //enemies
        this.enemies = [];
        this.enemySpawnTimer = 0;
        //spawn enemy every 2 seconds
        this.enemySpawnInterval = 2;

        //bullets
        this.bullets = [];

        //bullet pool
        this.bulletPool = new ObjectPool(Bullet);
        //enemy pool
        this.enemyPool = new ObjectPool(Enemy);

        //setup input for shooting
        this.canvas.addEventListener('mousedown', (e) => this.shoot(e));
    }

    init() {
        const playerWidth = 40;
        const playerHeight = 40;

        //player start position
        const startX = (this.worldWidth - playerWidth) / 2;
        const startY = (this.worldHeight - playerHeight) / 2;
        this.player = new Player(this.context, startX, startY, playerWidth, playerHeight, this.worldWidth, this.worldHeight);

        //listen for player events
        this.player.on('attack', (player, targetX, targetY) => {
            const startX = player.x + player.width / 2;
            const startY = player.y + player.height / 2;

            const bullet = this.bulletPool.get();
            bullet.init(this.context, startX, startY, targetX, targetY);
            this.bullets.push(bullet);
        });

        this.player.on('death', (player) => {
            //simple game over reset
            player.hp = player.maxHp;
            this.enemies.forEach(enemy => this.enemyPool.release(enemy));
            this.bullets.forEach(bullet => this.bulletPool.release(bullet));
            this.enemies = [];
            this.bullets = [];
        });

        window.requestAnimationFrame((timeStamp) => this.gameLoop(timeStamp));
    }

    gameLoop(timeStamp) {
        if (!this.lastTime) {
            this.lastTime = timeStamp;
        }
        const secondsPassed = Math.min((timeStamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timeStamp;

        this.update(secondsPassed);
        this.draw();

        window.requestAnimationFrame((timeStamp) => this.gameLoop(timeStamp));
    }

    update(secondsPassed) {
        this.player.update(secondsPassed);

        //spawn enemies
        this.enemySpawnTimer += secondsPassed;
        if (this.enemySpawnTimer >= this.enemySpawnInterval) {
            this.spawnEnemy();
            this.enemySpawnTimer = 0;
        }

        //update bullets
        this.bullets.forEach(bullet => bullet.update(secondsPassed));

        //update enemies
        this.enemies.forEach(enemy => enemy.update(secondsPassed));

        //check collisions
        this.checkCollisions();

        //remove inactive entities
        this.bullets = this.bullets.filter(bullet => {
            if (!bullet.active) {
                this.bulletPool.release(bullet);
                return false;
            }
            return true;
        });
        this.enemies = this.enemies.filter(enemy => {
            if (!enemy.active) {
                this.enemyPool.release(enemy);
                return false;
            }
            return true;
        });

        //center camera on player
        const targetCameraX = this.player.x + this.player.width / 2 - this.canvas.width / 2;
        const targetCameraY = this.player.y + this.player.height / 2 - this.canvas.height / 2;

        //camera boundary
        this.camera.x = Math.max(0, Math.min(targetCameraX, this.worldWidth - this.canvas.width));
        this.camera.y = Math.max(0, Math.min(targetCameraY, this.worldHeight - this.canvas.height));
    }

    draw() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

        //draw background grid
        const gridSize = 100;
        this.context.strokeStyle = '#250c3e';
        this.context.lineWidth = 1;
        const startGridX = Math.floor(this.camera.x / gridSize) * gridSize;
        const endGridX = Math.min(this.worldWidth, this.camera.x + this.canvas.width);
        const startGridY = Math.floor(this.camera.y / gridSize) * gridSize;
        const endGridY = Math.min(this.worldHeight, this.camera.y + this.canvas.height);

        for (let x = startGridX; x <= endGridX; x += gridSize) {
            const screenX = x - this.camera.x;
            this.context.beginPath();
            this.context.moveTo(screenX, 0);
            this.context.lineTo(screenX, this.canvas.height);
            this.context.stroke();
        }
        for (let y = startGridY; y <= endGridY; y += gridSize) {
            const screenY = y - this.camera.y;
            this.context.beginPath();
            this.context.moveTo(0, screenY);
            this.context.lineTo(this.canvas.width, screenY);
            this.context.stroke();
        }

        //draw world boundary border
        const borderScreenX = 0 - this.camera.x;
        const borderScreenY = 0 - this.camera.y;
        this.context.strokeStyle = '#3b82f6';
        this.context.lineWidth = 5;
        this.context.strokeRect(borderScreenX, borderScreenY, this.worldWidth, this.worldHeight);

        //player
        this.player.draw(this.camera);

        //bullets
        this.bullets.forEach(bullet => bullet.draw(this.camera));

        //enemies
        this.enemies.forEach(enemy => enemy.draw(this.camera));
    }

    shoot(e) {
        if (this.player.hp <= 0) return;

        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        //convert screen coordinates to world coordinates
        const targetX = mouseX + this.camera.x;
        const targetY = mouseY + this.camera.y;

        this.player.attack(targetX, targetY);
    }

    checkCollisions() {
        //check bullet vs enemy
        for (let i = 0; i < this.bullets.length; i++) {
            const bullet = this.bullets[i];
            if (!bullet.active) continue;

            for (let j = 0; j < this.enemies.length; j++) {
                const enemy = this.enemies[j];
                if (!enemy.active) continue;

                if (this.isColliding(bullet, enemy)) {
                    bullet.active = false;
                    enemy.takeDamage(bullet.damage);
                    //bullet can only hit one enemy
                    break;
                }
            }
        }

        //check enemy vs player
        for (let j = 0; j < this.enemies.length; j++) {
            const enemy = this.enemies[j];
            if (!enemy.active) continue;

            if (this.isColliding(enemy, this.player)) {
                //player takes damage
                this.player.takeDamage(10);
                //destroy enemy on touch to avoid continuous damage for now
                enemy.active = false;
            }
        }
    }

    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y;
    }

    spawnEnemy() {
        const enemyWidth = 30;
        const enemyHeight = 30;
        let x, y;

        //spawn randomly at camera edge
        const edge = Math.floor(Math.random() * 4);

        //top,right,bottom,left
        if (edge === 0) {
            x = this.camera.x + Math.random() * this.canvas.width;
            y = this.camera.y - enemyHeight;
        } else if (edge === 1) {
            x = this.camera.x + this.canvas.width;
            y = this.camera.y + Math.random() * this.canvas.height;
        } else if (edge === 2) {
            x = this.camera.x + Math.random() * this.canvas.width;
            y = this.camera.y + this.canvas.height;
        } else {
            x = this.camera.x - enemyWidth;
            y = this.camera.y + Math.random() * this.canvas.height;
        }

        //keep enemy inside world 
        x = Math.max(0, Math.min(x, this.worldWidth - enemyWidth));
        y = Math.max(0, Math.min(y, this.worldHeight - enemyHeight));

        const enemy = this.enemyPool.get();
        enemy.init(this.context, x, y, enemyWidth, enemyHeight, this.player);
        
        enemy.events = {};
        
        this.enemies.push(enemy);
    }
}
