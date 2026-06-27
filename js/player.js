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

        //health
        this.maxHp = 100;
        this.hp = this.maxHp;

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
        let moveX = 0;
        let moveY = 0;

        if (this.keys.w) moveY = -1;
        if (this.keys.s) moveY = 1;
        if (this.keys.a) moveX = -1;
        if (this.keys.d) moveX = 1;

        if (moveX !== 0 || moveY !== 0) {
            const length = Math.sqrt(moveX * moveX + moveY * moveY);
            this.vx = (moveX / length) * this.speed;
            this.vy = (moveY / length) * this.speed;
        } else {
            this.vx = 0;
            this.vy = 0;
        }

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

        //draw health bar
        const hpPercentage = this.hp / this.maxHp;
        const barWidth = this.width;
        const barHeight = 5;
        //position above player
        const barY = screenY - 10;

        //background bar
        //gray
        this.ctx.fillStyle = '#4b5563';
        this.ctx.fillRect(screenX, barY, barWidth, barHeight);

        //health bar
        //green
        this.ctx.fillStyle = '#10b981';
        this.ctx.fillRect(screenX, barY, barWidth * hpPercentage, barHeight);
    }

    takeDamage(damage) {
        if (this.hp <= 0) return;
        this.hp = Math.max(0, this.hp - damage);
        this.emit("damaged", this, damage);
        if (this.hp <= 0) {
            this.emit("death", this);
        }
    }

    attack(targetX, targetY) {
        this.emit("attack", this, targetX, targetY);
    }
}
