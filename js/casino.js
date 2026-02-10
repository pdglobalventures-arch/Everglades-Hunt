// ─── score-engine.js ── Ducks-shot tracking & Swamp Coins ───────────────────
//
// Free-to-Play replacement for the old CasinoEngine.
// No RTP, no balance, no shot cost. Just score + cosmetic currency.
//

const SWAMP_COINS_KEY = 'evergladesHunt_swampCoins';
const UNLOCKED_ITEMS_KEY = 'evergladesHunt_unlockedItems';

export class ScoreEngine {
    constructor() {
        this.ducksShot = 0;       // Current match score
        this.swampCoins = parseInt(localStorage.getItem(SWAMP_COINS_KEY) || '0', 10);
        this.unlockedItems = JSON.parse(localStorage.getItem(UNLOCKED_ITEMS_KEY) || '[]');
        this.activeSkin = localStorage.getItem('evergladesHunt_activeSkin') || null;
        this.activeDuckSkin = localStorage.getItem('evergladesHunt_activeDuckSkin') || null;
    }

    /** Called when a duck is killed */
    registerKill() {
        this.ducksShot++;
        this.swampCoins++;
        this.saveCoins();
        return this.ducksShot;
    }

    /** Reset match score (called at match start) */
    resetMatch() {
        this.ducksShot = 0;
    }

    /** Spend coins on a shop item. Returns true if successful. */
    purchaseItem(itemId, cost) {
        if (this.swampCoins < cost) return false;
        if (this.unlockedItems.includes(itemId)) return false; // already owned
        this.swampCoins -= cost;
        this.unlockedItems.push(itemId);
        this.saveCoins();
        this.saveUnlocks();
        return true;
    }

    /** Check if an item is unlocked */
    isUnlocked(itemId) {
        return this.unlockedItems.includes(itemId);
    }

    /** Persist coins to localStorage */
    saveCoins() {
        localStorage.setItem(SWAMP_COINS_KEY, this.swampCoins.toString());
    }

    /** Persist unlocked items to localStorage */
    saveUnlocks() {
        localStorage.setItem(UNLOCKED_ITEMS_KEY, JSON.stringify(this.unlockedItems));
    }

    /** Set active skin */
    setActiveSkin(skinId) {
        this.activeSkin = skinId;
        localStorage.setItem('evergladesHunt_activeSkin', skinId);
    }

    /** Set active duck skin */
    setActiveDuckSkin(skinId) {
        this.activeDuckSkin = skinId;
        localStorage.setItem('evergladesHunt_activeDuckSkin', skinId);
    }

    /**
     * Pre-Spawn Determination (simplified).
     * Every duck is killable — no prize tiers.
     */
    getSpawnPrize() {
        return { isWinner: true };
    }
}
