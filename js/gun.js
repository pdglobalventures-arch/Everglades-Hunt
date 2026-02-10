// ─── gun.js ── First-person shotgun with IK aiming, muzzle flash, reload ─────
export class Gun {
    /**
     * @param {number} canvasW
     * @param {number} canvasH
     */
    constructor(canvasW, canvasH) {
        this.canvasW = canvasW;
        this.canvasH = canvasH;

        // Pivot point — center bottom of screen
        this.pivotX = canvasW / 2;
        this.pivotY = canvasH + 20;

        // Current aim
        this.targetX = canvasW / 2;
        this.targetY = canvasH / 2;
        this.angle = -Math.PI / 2; // pointing up

        // Muzzle flash
        this.muzzleFlash = 0; // countdown timer
        this.muzzleFlashDuration = 0.08;

        // Screen shake
        this.shakeX = 0;
        this.shakeY = 0;
        this.shakeTimer = 0;

        // Reload state machine
        this.ammo = 2;
        this.maxAmmo = 2;
        this.reloading = false;
        this.reloadPhase = 0; // 0-3 for 4 phases
        this.reloadTimer = 0;
        this.reloadTiltAngle = 0;
        this.reloadSlideOffset = 0;

        // Recoil
        this.recoilOffset = 0;

        // Gun visual dimensions
        this.gunLength = 180;
        this.gunWidth = 22;
        this.barrelLength = 140;
        this.barrelWidth = 10;

        // Skin / Theme
        this.skin = { name: 'Standard', color: '#3A3A3A' }; // Default metal color
    }

    setSkin(skinData) {
        this.skin = skinData;
    }

    resize(canvasW, canvasH) {
        this.canvasW = canvasW;
        this.canvasH = canvasH;
        this.pivotX = canvasW / 2;
        this.pivotY = canvasH + 20;
    }

    /** Set mouse/touch target for IK */
    setTarget(x, y) {
        this.targetX = x;
        this.targetY = y;
    }

    /** Fire the gun. Returns true if shot was fired. */
    fire() {
        if (this.reloading) return false;
        if (this.ammo <= 0) return false;

        this.ammo--;
        this.muzzleFlash = this.muzzleFlashDuration;
        this.shakeTimer = 0.1;

        // Solana Skill-Blitz: Heavy Recoil
        this.recoilOffset = 40; // Massive kick
        this.shakeX = (Math.random() - 0.5) * 20;
        this.shakeY = 20;

        // Auto-reload if out of ammo
        if (this.ammo <= 0) {
            this.startReload();
        }
        return true;
    }

    startReload() {
        this.reloading = true;
        this.reloadPhase = 0;
        this.reloadTimer = 0;
    }

    /** @returns {'shell_eject'|'shell_load'|'reload_done'|null} */
    update(dt) {
        // IK angle
        const dx = this.targetX - this.pivotX;
        const dy = this.targetY - this.pivotY;
        this.angle = Math.atan2(dy, dx);

        // Clamp angle so gun doesn't go below horizon
        if (this.angle > -0.15) this.angle = -0.15;
        if (this.angle < -Math.PI + 0.15) this.angle = -Math.PI + 0.15;

        // Muzzle flash decay
        if (this.muzzleFlash > 0) this.muzzleFlash -= dt;

        // Screen shake decay
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            this.shakeX = (Math.random() - 0.5) * 8;
            this.shakeY = (Math.random() - 0.5) * 8;
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
        }

        // Recoil recovery
        if (this.recoilOffset > 0) {
            this.recoilOffset -= dt * 120;
            if (this.recoilOffset < 0) this.recoilOffset = 0;
        }

        // Reload state machine
        let reloadEvent = null;
        if (this.reloading) {
            // ... existing reload logic ...
            this.reloadTimer += dt;
            // Phase durations: 1.0s total (Fast Reload)
            const phaseDurations = [0.25, 0.25, 0.25, 0.25];

            if (this.reloadTimer >= phaseDurations[this.reloadPhase]) {
                this.reloadTimer = 0;
                this.reloadPhase++;

                if (this.reloadPhase === 1) {
                    // Tilt complete → eject shells
                    reloadEvent = 'shell_eject';
                } else if (this.reloadPhase === 2) {
                    // Eject complete → load shells
                    reloadEvent = 'shell_load';
                } else if (this.reloadPhase >= 4) {
                    // Reload complete
                    this.reloading = false;
                    this.reloadPhase = 0;
                    this.ammo = this.maxAmmo;
                    this.reloadTiltAngle = 0;
                    this.reloadSlideOffset = 0;
                    reloadEvent = 'reload_done';
                }
            }

            // Animate reload visuals
            const progress = this.reloadTimer / phaseDurations[Math.min(this.reloadPhase, 3)];
            switch (this.reloadPhase) {
                case 0: // Tilting up
                    this.reloadTiltAngle = -0.5 * progress;
                    break;
                case 1: // Shells ejecting
                    this.reloadTiltAngle = -0.5;
                    break;
                case 2: // Shells loading
                    this.reloadSlideOffset = 10 * (1 - progress);
                    break;
                case 3: // Snapping back
                    this.reloadTiltAngle = -0.5 * (1 - progress);
                    this.reloadSlideOffset = 0;
                    break;
            }
        }

        return reloadEvent;
    }

    /** Get muzzle tip position in world space */
    getMuzzleTip() {
        const totalAngle = this.angle + this.reloadTiltAngle;
        const len = this.gunLength - this.recoilOffset;
        return {
            x: this.pivotX + Math.cos(totalAngle) * len,
            y: this.pivotY + Math.sin(totalAngle) * len,
        };
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(Math.round(this.pivotX), Math.round(this.pivotY));

        const totalAngle = this.angle + this.reloadTiltAngle;
        ctx.rotate(totalAngle);

        const recoil = this.recoilOffset;

        // Stock (wooden part)
        ctx.fillStyle = '#5C3A1E';
        ctx.fillRect(-30 - recoil, -this.gunWidth / 2, 60, this.gunWidth);

        // Stock detail
        ctx.fillStyle = '#7A4F2E';
        ctx.fillRect(-25 - recoil, -this.gunWidth / 2 + 2, 50, 4);

        // Body (metal/skin)
        ctx.fillStyle = this.skin.color || '#3A3A3A';
        ctx.fillRect(30 - recoil, -this.barrelWidth / 2 - 3, 60, this.barrelWidth + 6);

        // Barrel (Base black)
        ctx.fillStyle = '#111';
        ctx.fillRect(70 - recoil, -this.barrelWidth / 2, this.barrelLength - 40, this.barrelWidth);

        // Barrel Highlight (Skin color but darker)
        if (this.skin.color) {
            ctx.fillStyle = this.skin.color;
            ctx.globalAlpha = 0.3;
            ctx.fillRect(70 - recoil, -this.barrelWidth / 2, this.barrelLength - 40, this.barrelWidth / 2);
            ctx.globalAlpha = 1.0;
        }

        // Barrel tip
        ctx.fillStyle = '#000';
        ctx.fillRect(this.gunLength - 25 - recoil, -this.barrelWidth / 2 - 2, 25, this.barrelWidth + 4);

        // Pump grip (Darker version of skin)
        ctx.fillStyle = this.skin.color ? adjustColor(this.skin.color, -40) : '#654321';
        const pumpOffset = this.reloadSlideOffset;
        ctx.fillRect(55 - recoil + pumpOffset, this.barrelWidth / 2 + 1, 30, 8);

        // Trigger guard
        ctx.strokeStyle = '#3A3A3A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(40 - recoil, this.gunWidth / 2 + 6, 8, 0, Math.PI);
        ctx.stroke();

        // Muzzle flash
        if (this.muzzleFlash > 0) {
            const flashSize = 30 + Math.random() * 20;
            const flashX = this.gunLength - recoil;

            // Outer glow
            ctx.fillStyle = '#FF8800';
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.ellipse(flashX + flashSize / 2, 0, flashSize, flashSize * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();

            // Inner bright
            ctx.fillStyle = '#FFEE00';
            ctx.globalAlpha = 1.0;
            ctx.beginPath();
            ctx.ellipse(flashX + flashSize / 4, 0, flashSize * 0.5, flashSize * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();

            // Core white
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.ellipse(flashX + 5, 0, flashSize * 0.2, flashSize * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 1.0;
        }

        ctx.restore();
    }
}

// Helper to darken hex color
function adjustColor(color, percent) {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = parseInt(R * (100 + percent) / 100);
    G = parseInt(G * (100 + percent) / 100);
    B = parseInt(B * (100 + percent) / 100);

    R = (R < 255) ? R : 255;
    G = (G < 255) ? G : 255;
    B = (B < 255) ? B : 255;

    R = Math.round(R);
    G = Math.round(G);
    B = Math.round(B);

    const RR = ((R.toString(16).length == 1) ? "0" + R.toString(16) : R.toString(16));
    const GG = ((G.toString(16).length == 1) ? "0" + G.toString(16) : G.toString(16));
    const BB = ((B.toString(16).length == 1) ? "0" + B.toString(16) : B.toString(16));

    return "#" + RR + GG + BB;
}
