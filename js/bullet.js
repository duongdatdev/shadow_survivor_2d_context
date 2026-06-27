class Bullet extends GameObject {
    constructor() {
        //bullet width and height: 10
        super(null, 0, 0, 10, 10);
        this.speed = 500;
        this.damage = 10;
        this.active = false;
        
        //bullet lifespan
        this.lifeTimer = 0;
        //3 seconds
        this.maxLife = 3;
    }

    init(ctx, x, y, targetX, targetY) {
        this.ctx = ctx;
        this.x = x;
        this.y = y;
        this.active = true;
        this.lifeTimer = 0;

        //Calculate direction
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        } else {
            this.vx = 0;
            this.vy = 0;
        }
    }

    update(secondsPassed) {
        super.update(secondsPassed);
        
        //destroy bullet after lifespan
        this.lifeTimer += secondsPassed;
        if (this.lifeTimer >= this.maxLife) {
            this.active = false;
        }
    }

    draw(camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;

        //yellow bullet
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.beginPath();
        this.ctx.arc(screenX + this.width / 2, screenY + this.height / 2, this.width / 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
}
