class Enemy extends GameObject {
    constructor(ctx, x, y, width, height, player) {
        super(ctx, x, y, width, height);
        this.player = player;
        //enemy speed
        this.speed = 150;
        
        //health
        this.maxHp = 20;
        this.hp = this.maxHp;
        this.active = true;
    }

    update(secondsPassed) {
        //calculate direction towards player
        const dx = this.player.x - this.x;
        const dy = this.player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        } else {
            this.vx = 0;
            this.vy = 0;
        }

        super.update(secondsPassed);
    }

    draw(camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;

        this.ctx.fillStyle = '#ef4444';
        
        //enemy body
        this.ctx.fillRect(screenX, screenY, this.width, this.height);

        //draw health bar
        const hpPercentage = this.hp / this.maxHp;
        const barWidth = this.width;
        const barHeight = 5;
        //position above enemy
        const barY = screenY - 10;

        //background bar
        this.ctx.fillStyle = '#4b5563';
        this.ctx.fillRect(screenX, barY, barWidth, barHeight);

        //health bar
        this.ctx.fillStyle = '#ef4444';
        this.ctx.fillRect(screenX, barY, barWidth * hpPercentage, barHeight);
    }
}
