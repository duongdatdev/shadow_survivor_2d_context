class Player extends GameObject {
    constructor(ctx, x, y, width, height, canvasWidth, canvasHeight) {
        super(ctx, x, y, width, height);

        this.speed = 300;
        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false
        };

        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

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

        if (this.isOutOfScreen()) {
            this.x = this.canvasWidth - this.width;
            this.y = this.canvasHeight - this.height;
        }
    }

    isOutOfScreen() {
        return this.x < 0 || this.x + this.width > this.canvasWidth ||
            this.y < 0 || this.y + this.height > this.canvasHeight;
    }

    draw() {
        this.ctx.fillStyle = '#38bdf8';
        
        //player body
        this.ctx.beginPath();
        this.ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
}
