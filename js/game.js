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
    }
}
