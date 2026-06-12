"use strict";

class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.context = this.canvas.getContext('2d');
        this.player = null;
        this.lastTime = 0;
    }

    init() {
        const playerWidth = 40;
        const playerHeight = 40;
        const startX = (this.canvas.width - playerWidth) / 2;
        const startY = (this.canvas.height - playerHeight) / 2;
        this.player = new Player(this.context, startX, startY, playerWidth, playerHeight, this.canvas.width, this.canvas.height);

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
    }

    draw() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.player.draw();
    }
}
