# GEO-EXPEDITION Admin Dashboard Setup

## 🚀 Schnell-Start

### 1. Firebase Setup

Das Admin-Dashboard benötigt Firebase Realtime Database für Live-Performance-Tracking.

#### Schritt 1: Firebase-Projekt erstellen
1. Gehen Sie zu [Firebase Console](https://console.firebase.google.com)
2. Erstellen Sie ein neues Projekt: "geo-expedition"
3. Aktivieren Sie Realtime Database:
   - **Region:** Wählen Sie Ihre Nähe (z.B. europe-west1)
   - **Modus:** Starten Sie im Test-Modus

#### Schritt 2: Credentials kopieren
1. Projekt-Einstellungen öffnen
2. Unter "Ihre Apps" → Web-App registrieren
3. Die Firebase-Config kopieren und in `firebase-config.js` einfügen:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

#### Schritt 3: Datenbank-Regeln setzen
Gehen Sie zu "Realtime Database" → "Regeln" und fügen Sie ein:

```json
{
  "rules": {
    "sessions": {
      ".read": true,
      ".write": true,
      "$sessionId": {
        ".validate": "newData.hasChildren(['playerName', 'mode', 'startTime', 'status'])"
      }
    }
  }
}
```

---

## 🎮 Spiellogik Integration

Die Datei `game-analytics.js` stellt Funktionen bereit:

### Spiel-Start aufzeichnen:
```javascript
import GameAnalytics from './game-analytics.js';

// Wenn Spieler Name eingibt
const sessionId = await GameAnalytics.recordGameStart(playerName, 'all-zones');
localStorage.setItem('currentSessionId', sessionId);
```

### Antwort aufzeichnen:
```javascript
await GameAnalytics.recordAnswer(
    sessionId,
    'station-1',  // stationId
    'q-1',        // questionId
    'answer text',
    true,         // correct
    45            // timeSpent in seconds
);
```

### Score aktualisieren:
```javascript
await GameAnalytics.updateSessionScore(sessionId, newScore, stationsCompleted);
```

### Spiel abschließen:
```javascript
await GameAnalytics.completeSession(sessionId, finalScore, true);
```

---

## 📊 Admin-Dashboard verwenden

### URL: `/admin-dashboard.html`

**Admin-Code:** `GEO2024` (im Production ändern!)

### Verfügbare Metriken:
- 👥 **Aktive Klassen** - Schüler die gerade spielen
- ✅ **Fertiggestellt** - Abgeschlossene Spiele
- ⭐ **Ø Punktzahl** - Durchschnitt aller Schüler
- 🎯 **Genauigkeit** - Prozentsatz korrekter Antworten
- 🏆 **Top 5 Forscher** - Best Performance
- 📈 **Punktverteilung** - Score Distribution Chart
- 🗺️ **Zone Performance** - Nach Klima-Zone
- 🎮 **Aktive Sessions** - Live-Tabelle

---

## 🔐 Production-Checklist

- [ ] Admin-Code in `firebase-config.js` ändern (nicht "GEO2024")
- [ ] Firebase Production-Credentials verwenden
- [ ] Authentifizierung verschärfen (optionales Email + Code)
- [ ] Datenbank-Backups aktivieren
- [ ] Rate Limiting für API setzen
- [ ] Datenschutz-Erklärung aktualisieren

---

## 🛠️ Datei-Struktur

```
index.html                 → Hauptspiel
admin-dashboard.html       → Admin Dashboard
firebase-config.js         → Firebase Konfiguration
game-analytics.js          → Analytics & DB Integration
```

## 📝 Integrations-Tipps

1. **In index.html** - Am Ende des Scripts `game-analytics.js` importieren und recordGameStart aufrufen
2. **Bei jeder Antwort** - `GameAnalytics.recordAnswer()` aufrufen
3. **Score-Updates** - Nach jeder Frage `updateSessionScore()` aufrufen
4. **Nach Completion** - `completeSession()` mit finaler Score aufrufen

Viel Erfolg! 🚀
