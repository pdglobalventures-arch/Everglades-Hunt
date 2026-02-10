// ─── duck.js ── Duck entity with sine-wave movement & pixel-art rendering ────
let duckIdCounter = 0;

export class Duck {
    /**
     * @param {number} canvasW
     * @param {number} canvasH
     * @param {'common'|'rare'|'boss'} tier
     */
    constructor(canvasW, canvasH, tier = 'common') {
        this.id = duckIdCounter++;
        this.canvasW = canvasW;
        this.canvasH = canvasH;
        this.tier = tier;

        // Size depends on tier
        this.scale = tier === 'boss' ? 2.0 : 1.0;
        this.w = Math.round(40 * this.scale);
        this.h = Math.round(28 * this.scale);

        // Spawn from left or right
        this.direction = Math.random() < 0.5 ? 1 : -1;
        this.x = this.direction === 1 ? -this.w : canvasW + this.w;

        // Y band — keep ducks in the upper 60% of screen
        const minY = canvasH * 0.10;
        const maxY = canvasH * 0.50;
        this.baseY = minY + Math.random() * (maxY - minY);
        this.y = this.baseY;

        // Sine-wave oscillation
        this.amplitude = 20 + Math.random() * 40;
        this.frequency = 1.0 + Math.random() * 2.0;
        this.phase = Math.random() * Math.PI * 2;

        // Variable speed: 0.5x to 3.0x base
        const baseSpeed = 100;
        this.speed = baseSpeed * (0.5 + Math.random() * 2.5) * this.direction;

        // Animation
        this.animTimer = 0;
        this.wingFrame = 0;
        this.time = 0;

        // State
        this.dead = false;
        this.deathTimer = 0;
        this.flipAngle = 0;
        this.fallVelocity = 0;
        this.splashed = false;

        // Uniform Visuals (The Reveal)
        // No more Gold/Silver skins. Just natural duck colors.
        if (tier === 'robot') {
            this.bodyColor = '#C0C0C0'; // Silver
            this.wingColor = '#808080'; // Gray
            this.headColor = '#A9A9A9'; // DarkGray
        } else if (tier === 'golden') {
            this.bodyColor = '#FFD700'; // Gold
            this.wingColor = '#DAA520'; // Goldenrod
            this.headColor = '#F0E68C'; // Khaki
        } else if (tier === 'ghost') {
            this.bodyColor = 'rgba(255, 255, 255, 0.5)'; // Transparent White
            this.wingColor = 'rgba(200, 200, 200, 0.5)';
            this.headColor = 'rgba(240, 240, 240, 0.5)';
        } else if (tier === 'galaxy') {
            this.bodyColor = '#191970'; // Midnight Blue
            this.wingColor = '#4B0082'; // Indigo
            this.headColor = '#483D8B'; // Dark Slate Blue
        } else if (tier === 'brown') {
            this.bodyColor = '#8B4513'; // Saddle Brown
            this.wingColor = '#A0522D';
            this.headColor = '#CD853F';
        } else {
            // Default Green (Mallard-ish)
            this.bodyColor = '#556B2F'; // Dark Olive Green
            this.wingColor = '#334422';
            this.headColor = '#6B8E23';
        }
    }

    /** Check if a point is within the duck's hitbox */
    containsPoint(px, py) {
        // ... (Hitbox logic unchanged)
        const hw = this.w / 2;
        const hh = this.h / 2;
        return (
            px >= this.x - hw &&
            px <= this.x + hw &&
            py >= this.y - hh &&
            py <= this.y + hh
        );
    }

    // ... kill, offScreen, update methods remain mostly same ...
    // Note: Galaxy skin needs update loop for stars, but simple color is fine for now to keep it performant
    // Robot needs antenna in draw

    /** Mark this duck as killed */
    kill() {
        this.dead = true;
        this.deathTimer = 0;
        this.fallVelocity = 0;

        // Robots explode differently? For now keep gore.
        // Randomize brutal damage (50/50 split)
        this.damageType = Math.random() < 0.5 ? 'headless' : 'ribs';
    }

    get offScreen() {
        if (this.dead && this.splashed && this.deathTimer > 1.0) return true;
        if (!this.dead) {
            if (this.direction === 1 && this.x > this.canvasW + this.w * 2) return true;
            if (this.direction === -1 && this.x < -this.w * 2) return true;
        }
        return false;
    }

    update(dt) {
        this.time += dt;

        // Rainbow Mode Visuals (Legacy or special event)
        if (window.rainbowModeActive) {
            const hue = (this.time * 200) % 360;
            this.bodyColor = `hsl(${hue}, 100%, 50%)`;
            this.wingColor = `hsl(${hue}, 100%, 30%)`;
            this.headColor = `hsl(${hue}, 100%, 70%)`;
        }

        if (this.dead) {
            // Death physics: flip 180° then fall
            this.deathTimer += dt;
            if (this.flipAngle < Math.PI) {
                this.flipAngle += dt * 12; // Quick flip
                if (this.flipAngle > Math.PI) this.flipAngle = Math.PI;
            }
            this.fallVelocity += 600 * dt; // gravity
            this.y += this.fallVelocity * dt;

            // Splash when hitting water line (~80% of canvas)
            const waterLine = this.canvasH * 0.78;
            if (this.y >= waterLine && !this.splashed) {
                this.y = waterLine;
                this.splashed = true;
            }
            return;
        }

        // Movement
        this.x += this.speed * dt;

        // Solana Skill-Blitz: Anti-Gravity Erratic Movement
        const erratic = Math.sin(this.time * 8.0) * 150 * dt;
        const baseWave = this.amplitude * Math.sin(this.frequency * this.time + this.phase);
        this.y = this.baseY + baseWave + erratic;

        // Wing animation
        this.animTimer += dt;
        if (this.animTimer > 0.12) {
            this.animTimer = 0;
            this.wingFrame = (this.wingFrame + 1) % 3;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(Math.round(this.x), Math.round(this.y));

        // Flip direction
        const facingLeft = this.direction === -1;
        if (facingLeft) ctx.scale(-1, 1);

        // Death flip
        if (this.dead) {
            ctx.scale(1, -1);
        }

        // If splashed, don't draw duck anymore (it sank)
        if (this.splashed) {
            ctx.restore();
            return;
        }

        const s = this.scale;
        const px = (v) => Math.round(v * s); // pixel scale helper

        // Body
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(px(-16), px(-8), px(32), px(16));

        // Head (Only draw if not headless)
        if (this.damageType !== 'headless') {
            ctx.fillStyle = this.headColor;
            ctx.fillRect(px(12), px(-14), px(12), px(12));

            // Eye
            if (this.tier === 'robot') {
                ctx.fillStyle = '#ff0000'; // Robot Red Eye
            } else if (this.tier === 'ghost') {
                ctx.fillStyle = '#000'; // Hollow Eye
            } else {
                ctx.fillStyle = '#fff';
            }
            ctx.fillRect(px(18), px(-12), px(4), px(4));

            // Pupil
            if (this.tier !== 'robot' && this.tier !== 'ghost') {
                ctx.fillStyle = '#000';
                ctx.fillRect(px(19), px(-11), px(2), px(2));
            }

            // Beak
            ctx.fillStyle = '#FF8800';
            ctx.fillRect(px(24), px(-8), px(8), px(4));

            // Robot Antenna
            if (this.tier === 'robot') {
                ctx.fillStyle = '#888';
                ctx.fillRect(px(16), px(-18), px(2), px(4));
                ctx.fillStyle = '#f00'; // Blinky light
                if (Math.floor(this.time * 5) % 2 === 0) {
                    ctx.fillRect(px(15), px(-20), px(4), px(2));
                }
            }
        } else {
            // Bloody neck stump
            ctx.fillStyle = '#cc0000';
            ctx.fillRect(px(12), px(-6), px(8), px(4)); // Stump base
            ctx.fillRect(px(14), px(-10), px(4), px(4)); // Jagged top
        }

        // Ribs (Only if damageType is ribs)
        if (this.damageType === 'ribs') {
            // White rib pixels
            ctx.fillStyle = '#eeeeee';
            ctx.fillRect(px(-4), px(0), px(2), px(4));
            ctx.fillRect(px(0), px(0), px(2), px(4));
            ctx.fillRect(px(4), px(0), px(2), px(4));
            // Gore around ribs
            ctx.fillStyle = '#cc0000';
            ctx.fillRect(px(-6), px(-2), px(14), px(2));
            ctx.fillRect(px(-2), px(4), px(8), px(2));
        }

        // Wing (animated)
        ctx.fillStyle = this.wingColor;
        const wingOffsets = [0, px(-4), px(-2)];
        const wingY = px(-4) + wingOffsets[this.wingFrame];
        ctx.fillRect(px(-8), wingY, px(20), px(6));

        // Tail
        ctx.fillStyle = this.wingColor;
        ctx.fillRect(px(-18), px(-10), px(6), px(6));

        // Galaxy Stars
        if (this.tier === 'galaxy') {
            ctx.fillStyle = '#fff';
            // Simple animated sparkles
            if (Math.random() < 0.1) ctx.fillRect(px(-10), px(0), 2, 2);
            if (Math.random() < 0.1) ctx.fillRect(px(0), px(-4), 2, 2);
        }

        ctx.restore();
    }
}

/** Spawn a duck with specific skin */
export function spawnDuck(canvasW, canvasH, activeSkin = null) {
    let visualTier = 'green';

    // Parse skin if provided
    if (activeSkin) {
        if (activeSkin === 'robot_duck') visualTier = 'robot';
        else if (activeSkin === 'golden_duck') visualTier = 'golden';
        else if (activeSkin === 'ghost_duck') visualTier = 'ghost';
        else if (activeSkin === 'galaxy_duck') visualTier = 'galaxy';
    }

    // If no specific skin, maybe random variety? 
    // Or if skin is default, keep 50/50 green/brown
    if (visualTier === 'green') {
        visualTier = Math.random() < 0.5 ? 'green' : 'brown';
    }

    return new Duck(canvasW, canvasH, visualTier);
}
