// ─── renderer.js ── 4-layer parallax Everglades background ──────────────────
export class Renderer {
    constructor(canvasW, canvasH) {
        this.w = canvasW;
        this.h = canvasH;
        this.time = 0;

        // Cloud data (generated once)
        this.clouds = [];
        for (let i = 0; i < 8; i++) {
            this.clouds.push({
                x: Math.random() * canvasW * 1.5,
                y: 20 + Math.random() * canvasH * 0.18,
                w: 50 + Math.random() * 100,
                h: 15 + Math.random() * 25,
                speed: 8 + Math.random() * 15,
            });
        }

        // Cypress trees (generated once)
        this.cypressTrees = [];
        for (let i = 0; i < 12; i++) {
            this.cypressTrees.push({
                x: i * (canvasW / 8) + Math.random() * 80 - 40,
                trunkH: 80 + Math.random() * 60,
                canopyW: 30 + Math.random() * 30,
                mossLen: 20 + Math.random() * 35,
            });
        }

        // Sawgrass blades (generated once)
        this.grassBlades = [];
        for (let i = 0; i < 60; i++) {
            this.grassBlades.push({
                x: i * (canvasW / 40) + Math.random() * 20,
                h: 40 + Math.random() * 50,
                phase: Math.random() * Math.PI * 2,
                speed: 1.5 + Math.random() * 1.5,
            });
        }

        // Crocodiles (generated once)
        this.crocodiles = [];
        for (let i = 0; i < 3; i++) {
            this.crocodiles.push({
                x: Math.random() * canvasW,
                y: canvasH * 0.75 + Math.random() * (canvasH * 0.2),
                speed: 10 + Math.random() * 20,
                direction: Math.random() < 0.5 ? 1 : -1,
                animOffset: Math.random() * Math.PI * 2,
            });
        }
    }

    resize(w, h) {
        this.w = w;
        this.h = h;
    }

    update(dt) {
        this.time += dt;
    }

    /** Draw all 4 layers */
    drawBackground(ctx) {
        this.drawSky(ctx);
        this.drawCypress(ctx);
        this.drawSawgrass(ctx);
        this.drawWater(ctx);
        this.drawCrocodiles(ctx);
    }

    // ─── Layer 4: Early Morning Sky (Sunrise) ────────────────────────────
    drawSky(ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, this.h * 0.65);
        grad.addColorStop(0, '#0a1a33');    // deep blue (zenith)
        grad.addColorStop(0.3, '#2b4d7c');  // softer blue
        grad.addColorStop(0.5, '#6b8cae');  // misty blue-grey
        grad.addColorStop(0.7, '#d6ae7b');  // pale gold
        grad.addColorStop(0.9, '#ffcc99');  // soft peach
        grad.addColorStop(1.0, '#ffe5b4');  // bright horizon
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.w, this.h * 0.65);

        // Sun glow (rising sun)
        const sunX = this.w * 0.75;
        const sunY = this.h * 0.45;
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 140);
        sunGrad.addColorStop(0, 'rgba(255,250,220,0.8)');
        sunGrad.addColorStop(0.4, 'rgba(255,220,180,0.3)');
        sunGrad.addColorStop(1, 'rgba(255,200,150,0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, this.w, this.h * 0.65);

        // Pixel clouds (lighter, fluffier morning clouds)
        for (const c of this.clouds) {
            const cx = ((c.x + this.time * c.speed) % (this.w + c.w * 2)) - c.w;
            ctx.fillStyle = 'rgba(255,245,235,0.4)'; // white-ish
            // Pixelated cloud shape — stacked rectangles
            const pw = 8; // pixel width
            ctx.fillRect(Math.round(cx), Math.round(c.y), Math.round(c.w), pw);
            ctx.fillRect(Math.round(cx + pw), Math.round(c.y - pw), Math.round(c.w - pw * 2), pw);
            ctx.fillRect(Math.round(cx + pw * 2), Math.round(c.y + pw), Math.round(c.w - pw * 3), pw);
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.fillRect(Math.round(cx - pw), Math.round(c.y + pw), Math.round(c.w + pw), pw);
        }
    }

    // ─── Layer 3: Cypress trees with hanging moss ────────────────────────
    drawCypress(ctx) {
        const baseY = this.h * 0.58;

        for (const tree of this.cypressTrees) {
            const tx = tree.x;

            // Trunk
            ctx.fillStyle = '#1a1a0e';
            ctx.fillRect(Math.round(tx - 6), Math.round(baseY - tree.trunkH), 12, tree.trunkH + 20);

            // Canopy (triangle-ish with pixels)
            ctx.fillStyle = '#0d2610';
            const canopyY = baseY - tree.trunkH - 10;
            const cw = tree.canopyW;
            for (let row = 0; row < 6; row++) {
                const rowW = cw - row * 4;
                if (rowW <= 0) break;
                ctx.fillRect(
                    Math.round(tx - rowW / 2),
                    Math.round(canopyY - row * 8),
                    Math.round(rowW),
                    9
                );
            }

            // Wider canopy bottom
            ctx.fillStyle = '#0a1f0d';
            ctx.fillRect(Math.round(tx - cw / 2 - 5), Math.round(canopyY + 2), Math.round(cw + 10), 8);

            // Hanging moss (animated sway)
            ctx.fillStyle = '#2d4a2a';
            const mossCount = 4 + Math.floor(Math.random() * 0.1); // deterministic-ish
            for (let m = 0; m < 4; m++) {
                const mossX = tx - cw / 3 + (m * cw) / 3;
                const sway = Math.sin(this.time * 0.8 + m + tree.x * 0.01) * 3;
                for (let my = 0; my < tree.mossLen; my += 4) {
                    const mSway = sway * (my / tree.mossLen);
                    ctx.fillRect(Math.round(mossX + mSway), Math.round(canopyY + 6 + my), 2, 5);
                }
            }
        }

        // Treeline silhouette
        ctx.fillStyle = '#0a1a0c';
        ctx.fillRect(0, Math.round(baseY), this.w, 8);
    }

    // ─── Layer 2: Swaying tall sawgrass ──────────────────────────────────
    drawSawgrass(ctx) {
        const baseY = this.h * 0.72;

        // Background grass fill
        const grassGrad = ctx.createLinearGradient(0, baseY - 30, 0, baseY + 10);
        grassGrad.addColorStop(0, 'rgba(30,60,20,0.5)');
        grassGrad.addColorStop(1, 'rgba(20,45,15,0.8)');
        ctx.fillStyle = grassGrad;
        ctx.fillRect(0, Math.round(baseY - 20), this.w, 40);

        for (const blade of this.grassBlades) {
            const sway = Math.sin(this.time * blade.speed + blade.phase) * 8;
            const tipX = blade.x + sway;

            ctx.strokeStyle = '#37571f';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(Math.round(blade.x), Math.round(baseY));
            ctx.quadraticCurveTo(
                Math.round(blade.x + sway * 0.5),
                Math.round(baseY - blade.h * 0.6),
                Math.round(tipX),
                Math.round(baseY - blade.h)
            );
            ctx.stroke();

            // Highlight blade
            ctx.strokeStyle = '#4a7a2a';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(Math.round(blade.x + 1), Math.round(baseY));
            ctx.quadraticCurveTo(
                Math.round(blade.x + sway * 0.5 + 1),
                Math.round(baseY - blade.h * 0.6),
                Math.round(tipX + 1),
                Math.round(baseY - blade.h)
            );
            ctx.stroke();
        }
    }

    // ─── Layer 1: Dark water with ripples (Morning) ──────────────────────
    drawWater(ctx) {
        const waterY = this.h * 0.72;
        const waterH = this.h - waterY;

        // Water base gradient (cooler morning tones)
        const waterGrad = ctx.createLinearGradient(0, waterY, 0, this.h);
        waterGrad.addColorStop(0, '#0d1a26');   // dark blue
        waterGrad.addColorStop(0.3, '#142838'); // slightly lighter blue
        waterGrad.addColorStop(0.7, '#0a1824'); // deep blue again
        waterGrad.addColorStop(1, '#050c12');   // almost black
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, Math.round(waterY), this.w, waterH);

        // Morning reflection (soft pink/gold)
        const refGrad = ctx.createLinearGradient(0, waterY, 0, waterY + waterH * 0.4);
        refGrad.addColorStop(0, 'rgba(255,200,150,0.15)');
        refGrad.addColorStop(1, 'rgba(255,180,120,0)');
        ctx.fillStyle = refGrad;
        ctx.fillRect(this.w * 0.5, Math.round(waterY), this.w * 0.4, waterH * 0.5);

        // Animated ripple lines
        ctx.strokeStyle = 'rgba(100,180,180,0.12)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 12; r++) {
            const ry = waterY + 10 + r * (waterH / 13);
            const rippleOffset = Math.sin(this.time * 1.2 + r * 1.5) * 15;
            const rippleWidth = 40 + Math.sin(this.time * 0.8 + r) * 20;
            const rx = (this.w * 0.3 + r * 50 + rippleOffset * 3) % this.w;

            ctx.beginPath();
            ctx.moveTo(Math.round(rx - rippleWidth), Math.round(ry));
            ctx.quadraticCurveTo(
                Math.round(rx),
                Math.round(ry + 2 + Math.sin(this.time + r) * 1.5),
                Math.round(rx + rippleWidth),
                Math.round(ry)
            );
            ctx.stroke();
        }

        // Small bright specular highlights on water
        ctx.fillStyle = 'rgba(200,220,255,0.06)';
        for (let s = 0; s < 8; s++) {
            const sx = (s * 137 + this.time * 10) % this.w;
            const sy = waterY + 15 + (s * 23) % (waterH * 0.7);
            const sw = 3 + Math.sin(this.time * 2 + s) * 2;
            ctx.fillRect(Math.round(sx), Math.round(sy), Math.round(sw), 1);
        }
    }

    /** Draw animated crocodiles */
    drawCrocodiles(ctx) {
        for (const croc of this.crocodiles) {
            // Move
            croc.x += croc.speed * croc.direction * 0.016; // rough delta approximation if dt not passed here
            if (croc.x > this.w + 100) croc.x = -100;
            if (croc.x < -100) croc.x = this.w + 100;

            const y = croc.y + Math.sin(this.time * 2 + croc.animOffset) * 2;
            const openMouth = Math.sin(this.time * 4 + croc.animOffset) > 0;

            ctx.save();
            ctx.translate(Math.round(croc.x), Math.round(y));
            if (croc.direction === -1) ctx.scale(-1, 1);

            // Body
            ctx.fillStyle = '#1a331a';
            ctx.fillRect(-20, -5, 40, 10);

            // Tail
            const tailWag = Math.sin(this.time * 5 + croc.animOffset) * 5;
            ctx.beginPath();
            ctx.moveTo(-20, 0);
            ctx.quadraticCurveTo(-30, tailWag, -45, 0);
            ctx.strokeStyle = '#1a331a';
            ctx.lineWidth = 6;
            ctx.stroke();

            // Head (snout)
            ctx.fillRect(20, -4, 15, 6);

            // Eye ridge
            ctx.fillStyle = '#2d4a2a';
            ctx.fillRect(16, -8, 6, 4);
            ctx.fillStyle = '#fff';
            ctx.fillRect(18, -7, 2, 2);

            // Teeth
            if (openMouth) {
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.moveTo(22, -4);
                ctx.lineTo(24, -7);
                ctx.lineTo(26, -4);
                ctx.fill();
            }

            ctx.restore();
        }
    }

    /** Draw foreground sawgrass (in front of everything) */
    drawForegroundGrass(ctx) {
        const baseY = this.h * 0.85;

        for (let i = 0; i < 25; i++) {
            const x = i * (this.w / 18) + Math.sin(i * 7.7) * 15;
            const h = 30 + Math.sin(i * 3.3) * 15;
            const sway = Math.sin(this.time * 2.0 + i * 1.2) * 6;

            ctx.strokeStyle = '#283a15';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(Math.round(x), Math.round(baseY));
            ctx.quadraticCurveTo(
                Math.round(x + sway * 0.5),
                Math.round(baseY - h * 0.6),
                Math.round(x + sway),
                Math.round(baseY - h)
            );
            ctx.stroke();
        }
    }

    /** CRT scanline overlay */
    drawScanlines(ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        for (let y = 0; y < this.h; y += 3) {
            ctx.fillRect(0, y, this.w, 1);
        }
    }
}
