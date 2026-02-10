// ─── server-stub.js ── Simulated server-side hit detection ───────────────────
//
// Simplified: no prize/payout logic. Just confirms whether a duck was hit.
//

export class ServerStub {
    constructor() { }

    /**
     * Process a shot request.
     * @param {{ click_x: number, click_y: number, timestamp: number }} request
     * @param {Array} ducks - current duck array from game state
     * @returns {{ result: string, duckId?: number }}
     */
    processShot(request, ducks) {
        const { click_x, click_y } = request;

        // Check if any live duck's hitbox contains the click
        let hitDuck = null;
        for (const duck of ducks) {
            if (duck.dead) continue;
            if (duck.containsPoint(click_x, click_y)) {
                hitDuck = duck;
                break;
            }
        }

        if (!hitDuck) {
            return { result: 'MISS' };
        }

        return { result: 'KILL', duckId: hitDuck.id };
    }
}
