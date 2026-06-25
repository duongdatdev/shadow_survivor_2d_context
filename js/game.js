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

        this.decorations = [];

        //enemies
        this.enemies = [];
        this.enemySpawnTimer = 0;
        //spawn enemy every 2 seconds
        this.enemySpawnInterval = 2; 

        //bullets
        this.bullets = [];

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

        //generate decoration
        for (let i = 0; i < 60; i++) {
            this.decorations.push({
                x: Math.random() * (this.worldWidth - 100) + 50,
                y: Math.random() * (this.worldHeight - 100) + 50,
                radius: Math.random() * 15 + 10,
                color: ['#f43f5e', '#a855f7', '#10b981', '#fbbf24', '#ec4899'][Math.floor(Math.random() * 5)]
            });
        }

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
        this.bullets = this.bullets.filter(bullet => bullet.active);
        this.enemies = this.enemies.filter(enemy => enemy.active);

        //check game over
        if (this.player.hp <= 0) {
            //simple game over reset for now
            this.player.hp = this.player.maxHp;
            this.enemies = [];
            this.bullets = [];
        }

        //center camera on player
        const targetCameraX = this.player.x + this.player.width / 2 - this.canvas.width / 2;
        const targetCameraY = this.player.y + this.player.height / 2 - this.canvas.height / 2;

        //camera boundary
        this.camera.x = Math.max(0, Math.min(targetCameraX, this.worldWidth - this.canvas.width));
        this.camera.y = Math.max(0, Math.min(targetCameraY, this.worldHeight - this.canvas.height));
    }

    draw() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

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

        //bullet spawns at player center
        const startX = this.player.x + this.player.width / 2;
        const startY = this.player.y + this.player.height / 2;

        this.bullets.push(new Bullet(this.context, startX, startY, targetX, targetY));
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
                    enemy.hp -= bullet.damage;
                    if (enemy.hp <= 0) {
                        enemy.active = false;
                    }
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
                this.player.hp -= 10;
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

        this.enemies.push(new Enemy(this.context, x, y, enemyWidth, enemyHeight, this.player));
    }
}
