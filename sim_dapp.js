
var ADMIN_WALLET = "CGcnrXGA2ZNUkA1yn9h2BQQGMj3M6qnyp1t3EBzESn93";

// 1. Mock Wallets
var players = [
    { id: "Player 1", balance: 1.0 },
    { id: "Player 2", balance: 1.0 }
];
var admin = { id: "Admin Treasury", address: ADMIN_WALLET, balance: 0.0 };
var pda = { id: "Tournament PDA", balance: 0.0 };

WScript.Echo("--- STARTING SIMULATION: POND DUEL (1v1) ---");
logBalances();

// 2. Buy-in (0.1 SOL)
var ENTRY_FEE = 0.1;
WScript.Echo("\n>>> EXECUTE BUY-INS (" + ENTRY_FEE + " SOL each)...");

for (var i = 0; i < players.length; i++) {
    var p = players[i];
    if (p.balance >= ENTRY_FEE) {
        p.balance -= ENTRY_FEE;
        pda.balance += ENTRY_FEE;
        WScript.Echo("- " + p.id + " paid " + ENTRY_FEE + " SOL.");
    } else {
        WScript.Echo("! " + p.id + " insufficient funds.");
    }
}

logBalances();

// 3. Match Logic
WScript.Echo("\n... MATCH IN PROGRESS (60s) ...");
var winnerIndex = Math.floor(Math.random() * 2);
var winner = players[winnerIndex];
WScript.Echo(">>> MATCH ENDED. Winner: " + winner.id);

// 4. Rake & Payout
WScript.Echo("\n>>> EXECUTING SMART CONTRACT LOGIC...");

var totalPot = pda.balance;
var rakeAmount = totalPot * 0.10;
var prizeAmount = totalPot - rakeAmount;

// Transfer Rake
pda.balance -= rakeAmount;
admin.balance += rakeAmount;
WScript.Echo("- Rake Transferred: " + rakeAmount + " SOL to Admin.");

// Transfer Prize
pda.balance -= prizeAmount;
winner.balance += prizeAmount;
WScript.Echo("- Prize Transferred: " + prizeAmount + " SOL to " + winner.id + ".");

// 5. Final Report
WScript.Echo("\n--- FINAL RESULTS ---");
logBalances();

function logBalances() {
    WScript.Echo("------------------------------------------------");
    for (var i = 0; i < players.length; i++) {
        WScript.Echo(players[i].id + ": \t" + players[i].balance + " SOL");
    }
    WScript.Echo(admin.id + ": \t" + admin.balance + " SOL [" + admin.address + "]");
    WScript.Echo(pda.id + ": \t" + pda.balance + " SOL");
    WScript.Echo("------------------------------------------------");
}
