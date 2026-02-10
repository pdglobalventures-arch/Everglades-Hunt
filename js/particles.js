// ─── particles.js ── Particle systems: blood, shells, splash, win text ──────
export class Particle {
    constructor(x, y, vx, vy, color, size, life, gravity = 400, rotation = 0, vr = 0) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.gravity = gravity;
        this.rotation = rotation;
        this.vr = vr;
        this.dead = false;
    }

    update(dt) {
        this.vy += this.gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.rotation += this.vr * dt;
        this.life -= dt;
        if (this.life <= 0) this.dead = true;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillRect(
            Math.round(-this.size / 2),
            Math.round(-this.size / 2),
            this.size,
            this.size
        );
        ctx.restore();
        ctx.globalAlpha = 1;
    }
}

export class WinText {
    constructor(x, y, text, color = '#FFFF00') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 1.0;
        this.vy = -50;
        this.flickerTimer = 0;
        this.visible = true;
    }

    update(dt) {
        this.y -= 40 * dt;
        this.life -= dt;
        this.flickerTimer += dt;
        if (this.flickerTimer > 0.06) {
            this.flickerTimer = 0;
            this.visible = !this.visible;
        }
        if (this.life <= 0) this.dead = true;
    }

    draw(ctx) {
        if (!this.visible) return;
        const alpha = Math.max(0, Math.min(1, this.life / (this.maxLife * 0.4)));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.font = 'bold 22px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.strokeText(this.text, Math.round(this.x), Math.round(this.y));
        ctx.fillText(this.text, Math.round(this.x), Math.round(this.y));
        ctx.globalAlpha = 1;
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.winTexts = [];
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(dt);
            if (this.particles[i].dead) this.particles.splice(i, 1);
        }
        for (let i = this.winTexts.length - 1; i >= 0; i--) {
            this.winTexts[i].update(dt);
            if (this.winTexts[i].dead) this.winTexts.splice(i, 1);
        }
    }

    draw(ctx) {
        for (const p of this.particles) p.draw(ctx);
        for (const w of this.winTexts) w.draw(ctx);
    }

    /** Juicy blood splat at hit position */
    spawnBloodSplat(x, y) {
        const count = 18 + Math.floor(Math.random() * 10);
        const colors = ['#e60000', '#cc0000', '#ff3333', '#990000', '#ff6600'];
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 80 + Math.random() * 250;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 80;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = 2 + Math.floor(Math.random() * 5);
            const life = 0.4 + Math.random() * 0.6;
            this.particles.push(new Particle(x, y, vx, vy, color, size, life, 500));
        }
    }

    /** Winning number popup */
    /** Winning number popup */
    spawnWinText(x, y, amount, tier = 'common') {
        let color = '#FFFF00'; // Default yellow
        if (tier === 'silver') color = '#C0C0C0';
        else if (tier === 'gold') color = '#FFD700';
        else if (tier === 'bronze') color = '#CD7F32';

        this.winTexts.push(new WinText(x, y - 20, `+${amount} DB`, color));
    }

    /** OOF text popup for non-prize hits */
    spawnOofText(x, y) {
        this.winTexts.push(new WinText(x, y - 20, 'OOF', '#ff3333'));
    }

    /** Feather Cloud (No Blood) */
    spawnFeathers(x, y) {
        const count = 15;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 50 + Math.random() * 150;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 50;
            // White/Grey/Brown feathers
            const colors = ['#ffffff', '#eeeeee', '#d2b48c'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = 3 + Math.random() * 4;
            // High rotation
            const vr = (Math.random() - 0.5) * 20;
            this.particles.push(
                new Particle(x, y, vx, vy, color, size, 1.0, 200, 0, vr)
            );
        }
    }

    /** Shell eject during reload */
    spawnShellEject(x, y) {
        for (let i = 0; i < 2; i++) {
            const vx = -60 + Math.random() * -120;
            const vy = -150 + Math.random() * -80;
            this.particles.push(
                new Particle(x, y, vx, vy, '#c9a84c', 4, 0.7, 600)
            );
        }
    }

    /** White splash when duck hits water */
    spawnWaterSplash(x, y) {
        const count = 12;
        for (let i = 0; i < count; i++) {
            const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
            const speed = 60 + Math.random() * 140;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 50;
            const size = 2 + Math.floor(Math.random() * 3);
            this.particles.push(
                new Particle(x, y, vx, vy, 'rgba(200,220,255,0.9)', size, 0.4 + Math.random() * 0.3, 400)
            );
        }
    }
    /** Brutal Duck Gibs & Organs */
    spawnDuckGibs(x, y, color, damageType = 'gibbed') {
        const bloodCount = damageType === 'gibbed' ? 2 : 1;

        // 1. Gibbed: Two big body halves
        if (damageType === 'gibbed') {
            for (let i = 0; i < 2; i++) {
                const vx = (i === 0 ? -1 : 1) * (100 + Math.random() * 100);
                const vy = -150 - Math.random() * 100;
                const vr = (Math.random() - 0.5) * 15;
                this.particles.push(
                    new Particle(x, y, vx, vy, color, 18, 1.5, 800, 0, vr)
                );
            }
        }

        // 2. Headless: Spawn severed head
        if (damageType === 'headless') {
            const vx = (Math.random() - 0.5) * 100;
            const vy = -250 - Math.random() * 150; // Pop up high
            const vr = (Math.random() - 0.5) * 20; // Spin fast
            // Green head color
            this.particles.push(
                new Particle(x, y - 10, vx, vy, '#55CC55', 12, 1.5, 800, 0, vr)
            );
            // Blood fountain
            for (let i = 0; i < 10; i++) {
                this.particles.push(new Particle(x, y - 10, (Math.random() - 0.5) * 50, -100 - Math.random() * 200, '#cc0000', 3, 0.5, 600));
            }
        }

        // 3. Ribs: Spawn bone shards
        if (damageType === 'ribs') {
            for (let i = 0; i < 5; i++) {
                const vx = (Math.random() - 0.5) * 150;
                const vy = -100 - Math.random() * 100;
                this.particles.push(new Particle(x, y, vx, vy, '#eeeeee', 3, 1.0, 600, 0, Math.random() * 10));
            }
        }

        // 4. Organs (Intestines/Guts) - Always spawn some
        const organColors = ['#cc0000', '#880000', '#ff6666'];
        const organCount = (damageType === 'gibbed' || damageType === 'ribs') ? 8 : 4;
        for (let i = 0; i < organCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 50 + Math.random() * 200;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 100;
            const size = 3 + Math.random() * 5;
            const c = organColors[Math.floor(Math.random() * organColors.length)];
            const life = 1.0 + Math.random() * 1.0;
            this.particles.push(new Particle(x, y, vx, vy, c, size, life, 600, 0, Math.random() * 10));
        }

        // 5. Blood
        for (let i = 0; i < bloodCount; i++) this.spawnBloodSplat(x, y);
    }
}
