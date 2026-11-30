# 🔗 Integration: Wie du `recordAnswer()` ins Spiel einbindest

## 📌 Das Problem

Das Admin-Dashboard und die Datenbank sind bereit.
Jetzt muss das Spiel (`index.html`) aber auch **Daten an die Datenbank senden** wenn Schüler antworten.

---

## ✅ Lösung: `window.DataManager.recordAnswer()` aufrufen

Wenn ein Schüler eine Frage im Spiel beantwortet, musst du folgende Zeile aufrufen:

```javascript
// Wenn Antwort abgesendet wird:
await window.DataManager.recordAnswer(
    zone = 'Tropen',                    // Name der Zone/Station
    question = 'Was ist Regenwald?',    // Die Frage
    answer = 'Ein feuchter Wald',       // Die Antwort des Schülers
    isCorrect = true,                   // Ob die Antwort richtig ist
    timeSeconds = 25                    // Wie lange der Schüler brauchte
);
```

---

## 🎯 Wo in der HTML muss ich das einfügen?

Suche in `index.html` nach den Stellen, wo Antworten überprüft werden.

**Beispiel: Wenn Antwort als richtig/falsch erkannt wird:**

```javascript
// IN index.html - Überall wo "Antwort überprüft" passiert:

function checkAnswer() {
    const userAnswer = document.getElementById('answer-input').value;
    const correctAnswer = gameState.currentQuestion.correctAnswer;
    
    const isCorrect = userAnswer.trim().toLowerCase() === 
                      correctAnswer.trim().toLowerCase();
    
    // 🆕 NEUER CODE - Daten an Datenbank senden:
    if (window.DataManager) {
        const zone = gameState.activeZone?.name || 'Unbekannt';
        const timeSpent = Math.round((Date.now() - gameState.questionStartTime) / 1000);
        
        window.DataManager.recordAnswer(
            zone,
            gameState.currentQuestion.text,
            userAnswer,
            isCorrect,
            timeSpent
        );
    }
    
    // ... rest des Codes (Punkte anzeigen etc)
}
```

---

## 🔄 Am Anfang des Spiels: Team registrieren

Suche wo der Spieler seinen Namen eingibt und Spiel startet:

```javascript
// IRGENDWO IN index.html - Wenn Spiel startet:

function startGame() {
    const teamName = document.getElementById('team-name-input').value || 'Anonymous';
    
    // 🆕 NEUER CODE - Team registrieren:
    if (window.DataManager) {
        window.DataManager.registerOrUpdateTeam(teamName);
    }
    
    // ... rest des Codes (Spiel-Start Logic)
}
```

---

## 🎮 Wenn Zone/Station wechselt

Wenn der Spieler zu einer neuen Zone (Tropen → Savannen) wechselt:

```javascript
function changeZone(newZoneName) {
    // 🆕 NEUER CODE:
    if (window.DataManager) {
        window.DataManager.updateCurrentZone(newZoneName);
    }
    
    // ... rest des Codes
}
```

---

## 📊 Die verfügbaren Funktionen

```javascript
// 1. Team beim Start registrieren
await window.DataManager.registerOrUpdateTeam('Klasse 7a - Team 1');

// 2. Wenn Frage beantwortet wird
await window.DataManager.recordAnswer(
    zone,           // string: 'Tropen', 'Savannen', 'Wüsten'
    question,       // string: Die Frage
    answer,         // string: Was der Schüler antwortete
    isCorrect,      // boolean: true/false
    timeSeconds     // number: Wie lange es dauerte
);

// 3. Wenn Zone wechselt
await window.DataManager.updateCurrentZone('Savannen');

// 4. Alle Teams (für Admin) abrufen
const teams = await window.DataManager.getAllTeams();

// 5. Alle Daten löschen (Admin-Funktion)
await window.DataManager.deleteAllData();

// 6. Verbindung testen
const isConnected = await window.DataManager.testConnection();
```

---

## 🧪 Testen

**Test 1: Team wird registriert**
```
1. Öffne Browser-Console: F12 → Console
2. Öffne Spiel-Seite
3. Gib Teamname ein & starte Spiel
4. In Console sollte nichts Rotes sein
5. Öffne Admin-Dashboard
6. Dein Team sollte im Leaderboard erscheinen! ✅
```

**Test 2: Antwort wird gespeichert**
```
1. Spieler beantwortet eine Frage
2. Console sollte nichts Rotes zeigen
3. Admin-Dashboard aktualisiert sich
4. Punkte / Fragen-Count steigen ✅
```

---

## ⚠️ WICHTIG

Die `await` Befehle sind **asynchron** = sie brauchen kurz.

**Falsch:**
```javascript
window.DataManager.recordAnswer(...);  // ❌ Wartet nicht!
alert('Antwort gesendet');              // Könnte zu früh angezeigt werden
```

**Richtig:**
```javascript
await window.DataManager.recordAnswer(...);  // ✅ Wartet bis fertig
alert('Antwort gesendet');                    // Jetzt sicher
```

---

## 📝 Tipps

1. **Wo ist "checkAnswer" in index.html?**
   - Suche: Ctrl+F → "checkAnswer" oder "isCorrect"
   - Das ist wahrscheinlich deine Stelle

2. **Wie heißt die Zone?**
   - Schau nach: `gameState.activeZone` oder `currentStation.name`
   - Oder hardcode: `'Tropen'`, `'Savannen'`, `'Wüsten'`

3. **Brauche ich await?**
   - Ja! Damit die Funktion wartet bis Daten versendet sind
   - Sonst funktioniert es nicht zuverlässig

---

## 🎓 Nächste Schritte

1. ✅ Finde `checkAnswer()` Funktion in index.html
2. ✅ Füge den Code ein (siehe oben)
3. ✅ Finde `startGame()` Funktion
4. ✅ Registriere Team am Anfang
5. ✅ Test im Browser (Console anschauen)
6. ✅ Admin-Dashboard → Leaderboard sollte Daten zeigen

---

Fragen? Schau in `data-sync.js` - dort sind alle Funktionen dokumentiert!
