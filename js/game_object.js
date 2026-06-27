class ObjectPool {
    constructor(ObjectClass) {
        this.ObjectClass = ObjectClass;
        this._pool = [];
    }

    get() {
        if (this._pool.length > 0) {
            return this._pool.pop();
        }
        return new this.ObjectClass();
    }

    release(obj) {
        this._pool.push(obj);
    }

    clear() {
        this._pool = [];
    }
}

class GameObject extends EventEmitter {
    constructor(ctx = null, x = 0, y = 0, width = 0, height = 0) {
        super();
        this.ctx = ctx;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.vx = 0;
        this.vy = 0;
    }

    update(secondsPassed) {
        this.x += this.vx * secondsPassed;
        this.y += this.vy * secondsPassed;
    }

    draw(camera) {
    }
}