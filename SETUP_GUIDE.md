// 🎮 INTEGRATION: Spiel mit Supabase Live Sync & Team-Namen

/*
SCHRITT 1: In index.html <head> am Ende hinzufügen:
==================================================

<script type="module">
    import SupabaseDataManager from './data-sync.js';
    window.dataManager = new SupabaseDataManager();
</script>

SCHRITT 2: In der Spieler-Name-Eingabe auch Team-Name hinzufügen:
=================================================================

ERSETZEN:
    <input id="player-name" type="text" placeholder="Dein Name..." ...>

MIT:
    <input id="player-name" type="text" placeholder="Dein Name..." ...>
    <input id="team-name" type="text" placeholder="Team-Name (Klasse/Gruppe)..." ...>

SCHRITT 3: In startExpedition() NACH gameState.playerName = ...:
===============================================================

// 🔴 TRACKING - Session mit Supabase starten
const teamName = document.getElementById('team-name')?.value.trim() || 'Standard';
gameState.sessionId = await dataManager.registerPlayer(gameState.playerName, teamName);
const zoneMap = { 'ALL': 'all-zones', 'A': 'tropics', 'B': 'savanna', 'C': 'desert' };
await dataManager.recordZone(gameState.sessionId, zoneMap[gameState.mode]);
console.log('📊 Session registriert:', gameState.sessionId);

SCHRITT 4: Bei JEDER Antwort - In checkAnswer() NACH Score-Berechnung:
========================================================================

// 🔴 TRACKING - Antwort speichern
if (gameState.sessionId) {
    await dataManager.recordAnswer(
        gameState.sessionId,
        st.id,
        'question-' + gameState.currentIndex,
        JSON.stringify(gameState.workState[st.id]),
        correct,
        30
    );
}

SCHRITT 5: Score-Updates - In updateScoreUI():
===============================================

// 🔴 TRACKING - Score live aktualisieren
if (gameState.sessionId) {
    await dataManager.updateScore(
        gameState.sessionId,
        gameState.score,
        Object.keys(gameState.results).length
    );
}

SCHRITT 6: Am Ende - In showEvaluation():
==========================================

// 🔴 TRACKING - Spiel fertig
if (gameState.sessionId) {
    await dataManager.completeSession(gameState.sessionId, gameState.score);
    console.log('✅ Session fertig:', gameState.sessionId);
}

*/

// ==============================================================================
// BEISPIEL-IMPLEMENTIERUNG - Diese Funktionen zeigen wie es aussieht
// ==============================================================================

// START-SCREEN HTML UPGRADE
const upgradeStartScreen = `
    <div class="mb-4">
        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
            Dein Name
        </label>
        <input id="player-name" type="text" placeholder="Z.B. Anna Müller" 
            class="w-full px-4 py-2.5 rounded-lg border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-slate-900">
    </div>
    
    <div class="mb-6">
        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
            Team / Klasse / Gruppe
        </label>
        <input id="team-name" type="text" placeholder="Z.B. Klasse 7A oder Team Dschungel" 
            class="w-full px-4 py-2.5 rounded-lg border-2 border-slate-300 focus:border-amber-500 focus:outline-none text-slate-900">
    </div>
`;

// UPGRADED startExpedition FUNKTION
async function startExpedition(mode) {
    const playerName = document.getElementById("player-name").value.trim() || "Forscher/in";
    const teamName = document.getElementById("team-name")?.value.trim() || "Standard";
    
    gameState.playerName = playerName;
    gameState.mode = mode;
    gameState.score = 0;
    gameState.results = {};
    gameState.workState = {};

    // Setup stations...
    if (mode === "ALL") {
        gameState.activeStations = [...STATIONS];
        document.getElementById("header-mode-pill").textContent = "Komplette Expedition";
    } else {
        gameState.activeStations = STATIONS.filter(s => s.zone === mode);
    }

    // 🔴 TRACK SESSION START
    gameState.sessionId = await dataManager.registerPlayer(playerName, teamName);
    const zoneMap = { 'ALL': 'all-zones', 'A': 'tropics', 'B': 'savanna', 'C': 'desert' };
    await dataManager.recordZone(gameState.sessionId, zoneMap[gameState.mode]);
    
    console.log('📊 Session gestartet:', {
        sessionId: gameState.sessionId,
        player: playerName,
        team: teamName,
        mode: gameState.mode
    });

    document.getElementById("header-player-name").textContent = `${playerName} (${teamName})`;
    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("game-header").classList.remove("hidden");
    document.getElementById("station-stage").classList.remove("hidden");
    
    updateScoreUI();
    startTimer();
    renderStation(0);
}

// UPGRADED checkAnswer mit Tracking
async function checkAnswer() {
    const st = gameState.activeStations[gameState.currentIndex];
    const correct = verifyAnswer(st);
    const points = correct ? 10 : 0;
    
    gameState.results[st.id] = { correct, points };
    gameState.score += points;

    // 🔴 TRACK ANSWER
    if (gameState.sessionId) {
        await dataManager.recordAnswer(
            gameState.sessionId,
            st.id,
            'question-' + gameState.currentIndex,
            JSON.stringify(gameState.workState[st.id]),
            correct,
            30
        );
    }

    updateScoreUI();
    renderStation(gameState.currentIndex);
}

// UPGRADED updateScoreUI mit Tracking
async function updateScoreUI() {
    // 🔴 TRACK SCORE UPDATE
    if (gameState.sessionId) {
        await dataManager.updateScore(
            gameState.sessionId,
            gameState.score,
            Object.keys(gameState.results).length
        );
    }
    
    document.getElementById("score-display").textContent = `${gameState.score} Pkt.`;
}

// UPGRADED showEvaluation mit Completion
async function showEvaluation() {
    // 🔴 TRACK SESSION COMPLETE
    if (gameState.sessionId) {
        await dataManager.completeSession(gameState.sessionId, gameState.score);
        console.log('✅ Session fertig:', gameState.sessionId, 'Score:', gameState.score);
    }

    clearInterval(gameState.timerId);
    document.getElementById("game-header").classList.add("hidden");
    document.getElementById("station-stage").classList.add("hidden");
    document.getElementById("result-screen").classList.remove("hidden");
    
    // ... rest of showEvaluation...
}

// ==============================================================================
// ADMIN DASHBOARD
// ==============================================================================
// Neue URL: /admin-live-dashboard.html
// Admin-Code: GEO2024
// Features:
// - 🏆 Leaderboard mit Team-Namen
// - 🎮 Live aktive Sessions
// - 📊 Statistiken in Echtzeit
// - 🗑️ Daten löschen Button (mit Bestätigung)
// - 📱 Cross-Device Sync (alle Browser synchronized)

// ==============================================================================
// CONSOLE BEFEHLE ZUM TESTEN
// ==============================================================================

// Aktuelle Statistiken:
// (await dataManager.calculateStats())

// Alle Sessions:
// (await dataManager.getAllSessions())

// Daten löschen:
// await dataManager.clearAllData()

// Manuell eine Session hinzufügen:
// await dataManager.registerPlayer('Test Spieler', 'Test Team')
