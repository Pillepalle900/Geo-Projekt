// 🎮 SPIEL-TRACKING INTEGRATION
// Diese Funktionen zu index.html hinzufügen

// ==============================================================================
// 1. AFTER startExpedition FUNCTION - Track Session Start
// ==============================================================================
// Fügen Sie diese Zeilen NACH der existierenden startExpedition hinzu:

/*
// 🔴 TRACKING-INTEGRATION
gameState.sessionId = dataManager.recordGameStart(gameState.playerName, gameState.mode);
const zoneMap = { 'ALL': 'all-zones', 'A': 'tropics', 'B': 'savanna', 'C': 'desert' };
dataManager.recordZone(gameState.sessionId, zoneMap[gameState.mode]);
console.log('📊 Session gestartet:', gameState.sessionId);
*/

// ==============================================================================
// 2. MODIFY checkAnswer FUNCTION - Track Each Answer
// ==============================================================================
// In der checkAnswer() Funktion, nach gameState.results[st.id] = ...:

/*
// 🔴 TRACKING - Antwort speichern
const isCorrect = gameState.results[st.id].correct;
await dataManager.recordAnswer(
    gameState.sessionId,
    st.id,
    'answer-' + gameState.currentIndex,
    JSON.stringify(gameState.workState[st.id]),
    isCorrect,
    gameState.results[st.id].timeSpent || 30
);
*/

// ==============================================================================
// 3. MODIFY updateScoreUI FUNCTION - Track Score Updates
// ==============================================================================
// In der updateScoreUI() Funktion:

/*
// 🔴 TRACKING - Score aktualisieren
if (gameState.sessionId) {
    dataManager.updateSessionScore(
        gameState.sessionId,
        gameState.score,
        Object.keys(gameState.results).length
    );
}
document.getElementById("score-display").textContent = `${gameState.score} Pkt.`;
*/

// ==============================================================================
// 4. MODIFY showEvaluation FUNCTION - Track Session Completion
// ==============================================================================
// In der showEvaluation() Funktion, am Anfang:

/*
// 🔴 TRACKING - Session abschließen
if (gameState.sessionId) {
    await dataManager.completeSession(gameState.sessionId, gameState.score, true);
    console.log('✅ Session fertig:', gameState.sessionId, '- Score:', gameState.score);
}
*/

// ==============================================================================
// QUICK-COPY VERSION FÜR index.html
// ==============================================================================
// Ersetzen Sie die minified startExpedition/checkAnswer/updateScoreUI/showEvaluation
// mit diesen deminified Versionen:

function startExpedition(mode) {
    const rawName = document.getElementById("player-name").value.trim();
    gameState.playerName = rawName || "Forscher/in";
    gameState.mode = mode;
    gameState.retryMode = false;
    gameState.score = 0;
    gameState.seconds = 0;
    gameState.results = {};
    gameState.workState = {};

    if (mode === "ALL") {
        gameState.activeStations = [...STATIONS];
        document.getElementById("header-mode-pill").textContent = "Komplette Expedition (15)";
    } else {
        gameState.activeStations = STATIONS.filter(s => s.zone === mode);
        const labels = { A: "Gruppe A: Tropen", B: "Gruppe B: Savannen", C: "Gruppe C: Wüsten" };
        document.getElementById("header-mode-pill").textContent = labels[mode];
    }

    gameState.activeStations.forEach(st => initStationWorkState(st));
    document.getElementById("header-player-name").textContent = `Forscher/in: ${gameState.playerName}`;
    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("result-screen").classList.add("hidden");
    document.getElementById("game-header").classList.remove("hidden");
    document.getElementById("station-stage").classList.remove("hidden");
    gameState.currentIndex = 0;

    // 🔴 TRACKING - Session starten
    gameState.sessionId = dataManager.recordGameStart(gameState.playerName, gameState.mode);
    const zoneMap = { 'ALL': 'all-zones', 'A': 'tropics', 'B': 'savanna', 'C': 'desert' };
    dataManager.recordZone(gameState.sessionId, zoneMap[gameState.mode]);
    console.log('📊 Session gestartet:', gameState.sessionId);

    updateScoreUI();
    startTimer();
    renderStation(0);
}

function updateScoreUI() {
    // 🔴 TRACKING - Score aktualisieren
    if (gameState.sessionId) {
        dataManager.updateSessionScore(
            gameState.sessionId,
            gameState.score,
            Object.keys(gameState.results).length
        );
    }
    document.getElementById("score-display").textContent = `${gameState.score} Pkt.`;
}

async function checkAnswer() {
    const st = gameState.activeStations[gameState.currentIndex];
    const correct = verifyAnswer(st);
    const points = correct ? 10 : 0;
    gameState.results[st.id] = { correct, points, timeSpent: 30 };
    gameState.score += points;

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

    updateScoreUI();
    renderStation(gameState.currentIndex);
}

async function showEvaluation() {
    // 🔴 TRACKING - Session fertig
    if (gameState.sessionId) {
        await dataManager.completeSession(gameState.sessionId, gameState.score, true);
        console.log('✅ Session fertig:', gameState.sessionId, '- Score:', gameState.score);
    }

    clearInterval(gameState.timerId);
    document.getElementById("game-header").classList.add("hidden");
    document.getElementById("station-stage").classList.add("hidden");
    document.getElementById("result-screen").classList.remove("hidden");
    // ... rest der showEvaluation Logik
}

// ==============================================================================
// CONSOLE BEFEHLE ZUM TESTEN
// ==============================================================================

// Aktuelle Statistiken anschauen:
// window.gameDataManager.calculateStats()

// Alle Sessions anschauen:
// JSON.parse(localStorage.getItem('geo-expedition-sessions'))

// Daten löschen (für Tests):
// window.gameDataManager.clearAllData()
