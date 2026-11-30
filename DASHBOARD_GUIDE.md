# 🌍 GEO-EXPEDITION: Admin Dashboard & Analytics

## 📋 Was wurde hinzugefügt?

Ein vollständiges **Real-time Admin-Dashboard** mit Firebase-Backend zur Live-Überwachung von Schülerleistung!

## 🚀 Quick Start (3 Schritte)

### 1️⃣ Firebase-Projekt erstellen
- Gehen Sie zu: https://console.firebase.google.com
- Neues Projekt: `geo-expedition`
- Realtime Database erstellen (Test-Modus)
- Web-App Credentials kopieren
- In `firebase-config.js` einfügen

### 2️⃣ Admin-Dashboard aufrufen
```
http://localhost:5000/admin-dashboard.html
```
**Admin-Code:** `GEO2024`

### 3️⃣ Spiellogik integrieren
Siehe `INTEGRATION_GUIDE.js` für Code-Snippets zum Einbinden in `index.html`

---

## 📊 Dashboard Features

| Feature | Beschreibung |
|---------|-------------|
| 👥 Aktive Klassen | Wie viele Schüler spielen gerade |
| ✅ Fertiggestellt | Wie viele Spiele abgeschlossen |
| ⭐ Ø Punktzahl | Durchschnittliche Score |
| 🎯 Genauigkeit | % korrekte Antworten |
| 🏆 Top 5 Forscher | Best Performance Ranking |
| 📈 Punktverteilung | Score Distribution Chart |
| 🗺️ Zone Performance | Nach Klima-Zone |
| 🎮 Live Sessions | Tabelle aktiver Spieler |

---

## 📁 Datei-Übersicht

```
index.html              → Hauptspiel (Lerninhalt)
admin-dashboard.html    → 📊 Admin Dashboard
firebase-config.js      → 🔑 Firebase Verbindung
game-analytics.js       → 📈 Analytics & DB
demo-data.js            → 🧪 Test-Daten Generator
ADMIN_SETUP.md          → 📖 Setup-Anleitung
INTEGRATION_GUIDE.js    → 💻 Code-Snippets
```

---

## 🔧 Integration in 30 Sekunden

In `index.html` **am Ende des Scripts** (vor `</script>`):

```javascript
import GameAnalytics from './game-analytics.js';

// 1. Session starten
const sessionId = await GameAnalytics.recordGameStart(playerName, 'all-zones');

// 2. Nach jeder Antwort
await GameAnalytics.recordAnswer(sessionId, stationId, questionId, answer, correct, timeSpent);

// 3. Score aktualisieren
await GameAnalytics.updateSessionScore(sessionId, score, stationsCompleted);

// 4. Am Ende
await GameAnalytics.completeSession(sessionId, finalScore, true);
```

Siehe `INTEGRATION_GUIDE.js` für vollständige Beispiele!

---

## 🧪 Test-Daten generieren

In Browser-Console eingeben:
```javascript
import DemoDataGenerator from './demo-data.js';
await DemoDataGenerator.generateDemoSessions(15);
```

Dann Dashboard aktualisieren - Live-Charts werden gefüllt! 📊

---

## 🔐 Production-Checklist

- [ ] Firebase echte Credentials einsetzen
- [ ] Admin-Code von `GEO2024` ändern
- [ ] Database-Rules verschärfen
- [ ] SSL/HTTPS aktivieren
- [ ] Rate-Limiting setzen
- [ ] Datensicherung konfigurieren

---

## 💡 Typischer Workflow

1. **Schüler öffnet** `index.html` → Spiel starten
2. **System erstellt** automatisch Session in Firebase
3. **Bei jeder Frage** → Antwort wird aufgezeichnet
4. **Admin öffnet** `admin-dashboard.html` (Admin-Code: GEO2024)
5. **Dashboard zeigt Live-Updates** → Aktive Sessions, Scores, Charts

---

## 📞 Support

Fragen zu:
- **Firebase Setup** → Siehe `ADMIN_SETUP.md`
- **Code-Integration** → Siehe `INTEGRATION_GUIDE.js`
- **Dashboard-Features** → Siehe inline-Kommentare in `admin-dashboard.html`

---

## ✨ Ready to go! 🚀

Starten Sie Ihr Lernspiel mit vollständiger Leistungsüberwachung!

**Admin-Zugang:** http://localhost:5000/admin-dashboard.html
**Admin-Code:** GEO2024

Viel Erfolg! 📚🌍
