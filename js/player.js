class Player extends GameObject {
    constructor(ctx, x, y, width, height, worldWidth, worldHeight) {
        super(ctx, x, y, width, height);

        this.speed = 300;
        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false
        };

        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;

        this.initInput();
    }

    initInput() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (key in this.keys) {
                this.keys[key] = true;
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key in this.keys) {
                this.keys[key] = false;
            }
        });
    }

    update(secondsPassed) {
        this.vx = 0;
        this.vy = 0;

        if (this.keys.w) this.vy = -this.speed;
        if (this.keys.s) this.vy = this.speed;
        if (this.keys.a) this.vx = -this.speed;
        if (this.keys.d) this.vx = this.speed;

        this.x += this.vx * secondsPassed;
        this.y += this.vy * secondsPassed;

        //player inside the world bounds
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.worldWidth) this.x = this.worldWidth - this.width;
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > this.worldHeight) this.y = this.worldHeight - this.height;
    }

    draw(camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;

        this.ctx.fillStyle = '#38bdf8';
        
        //player body
        this.ctx.beginPath();
        this.ctx.arc(screenX + this.width / 2, screenY + this.height / 2, this.width / 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
}
