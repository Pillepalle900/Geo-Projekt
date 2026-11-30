// INTEGRATION GUIDE - Spiellogik mit Analytics verbinden
// Kopieren Sie diese Code-Snippets in die entsprechenden Stellen in index.html

// ============================================================
// 1. AM ANFANG DES SCRIPTS (nach </head> vor </body>)
// ============================================================

// Importieren Sie GameAnalytics
import GameAnalytics from './game-analytics.js';

let gameState = {
    currentSessionId: null,
    playerName: 'Gast',
    score: 0,
    stationsCompleted: 0,
    timerId: null
};

// ============================================================
// 2. WENN SPIELER NAME EINGIBT (vor startGame())
// ============================================================

async function handlePlayerNameSubmit(playerName) {
    gameState.playerName = playerName || 'Gast';
    
    // 🔴 NEUE ZEILE - Session in DB starten
    gameState.currentSessionId = await GameAnalytics.recordGameStart(
        gameState.playerName, 
        'all-zones'  // oder spezifische Zone wie 'tropics'
    );
    
    console.log('Session erstellt:', gameState.currentSessionId);
    
    // Spielstart wie normal fortsetzen...
    startGame();
}

// ============================================================
// 3. WENN ANTWORT ÜBERPRÜFT WIRD (im checkAnswer() oder ähnlich)
// ============================================================

async function handleAnswerCheck(stationId, questionId, selectedAnswer, isCorrect, timeSpent) {
    // 🔴 NEUE ZEILE - Antwort in DB aufzeichnen
    if (gameState.currentSessionId) {
        await GameAnalytics.recordAnswer(
            gameState.currentSessionId,
            stationId,           // z.B. 'station-1-tropics'
            questionId,          // z.B. 'question-1'
            selectedAnswer,      // Die ausgewählte Antwort
            isCorrect,           // true/false
            timeSpent            // Sekunden
        );
    }
    
    // Score aktualisieren wie normal
    if (isCorrect) {
        gameState.score += 10;
    }
}

// ============================================================
// 4. NACH JEDER FRAGE/STATION (Score-Update)
// ============================================================

async function updateScore(newScore, stationsCompleted) {
    gameState.score = newScore;
    gameState.stationsCompleted = stationsCompleted;
    
    // 🔴 NEUE ZEILE - Score in DB aktualisieren
    if (gameState.currentSessionId) {
        await GameAnalytics.updateSessionScore(
            gameState.currentSessionId,
            gameState.score,
            gameState.stationsCompleted
        );
    }
    
    // UI aktualisieren
    document.getElementById('score-display').textContent = gameState.score + ' Pkt.';
}

// ============================================================
// 5. WENN SPIEL FERTIG (vor Zertifikat anzeigen)
// ============================================================

async function completeGame() {
    // 🔴 NEUE ZEILE - Spiel-Session in DB abschließen
    if (gameState.currentSessionId) {
        await GameAnalytics.completeSession(
            gameState.currentSessionId,
            gameState.score,
            true  // certificateGenerated = true
        );
    }
    
    console.log('Session fertig:', gameState.currentSessionId);
    
    // Zertifikat anzeigen wie normal...
    showCertificate();
}

// ============================================================
// OPTIONAL: Fehlerbehandlung
// ============================================================

async function recordAnswerSafely(stationId, questionId, answer, correct, time) {
    try {
        await GameAnalytics.recordAnswer(
            gameState.currentSessionId,
            stationId,
            questionId,
            answer,
            correct,
            time
        );
    } catch (error) {
        console.error('Analytics Fehler:', error);
        // Spiel läuft trotzdem weiter, auch wenn DB nicht erreichbar ist
    }
}

// ============================================================
// CONSOLE-BEFEHLE ZUM TESTEN
// ============================================================

// In der Browser-Console ausführen:

// Demo-Daten generieren (10 Test-Sessions):
// import DemoDataGenerator from './demo-data.js';
// await DemoDataGenerator.generateDemoSessions(10);

// Aktuelle Session-ID abrufen:
// console.log(gameState.currentSessionId);

// Alle Sessions anschauen:
// import { database, ref, onValue } from './firebase-config.js';
// onValue(ref(database, 'sessions'), (snapshot) => {
//   console.log(snapshot.val());
// });

// ============================================================
// FERTIG!
// ============================================================
// Das Admin-Dashboard sollte jetzt Live-Updates zeigen:
// 👉 http://localhost:5000/admin-dashboard.html
// 👉 Admin-Code: GEO2024
