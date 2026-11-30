# ✅ GEO-EXPEDITION - Quick-Start Checkliste

## 🚀 Phase 1: GitHub Pages (3 Min)

- [ ] Gehe zu: https://github.com/Pillepalle900/Geo-Projekt/settings
- [ ] Linkes Menü → **Pages** anklicken
- [ ] **Source**: Dropdown von "None" zu "main" ändern
- [ ] Folder: "/" (root) bleibt so
- [ ] **Save** klicken
- [ ] ⏳ 1-2 Minuten warten bis grüner Haken erscheint
- [ ] ✅ Deine App ist jetzt LIVE unter:
  - Spiel: `https://Pillepalle900.github.io/Geo-Projekt/index.html`
  - Admin: `https://Pillepalle900.github.io/Geo-Projekt/admin-live-dashboard.html`

## 🗄️ Phase 2: Supabase Setup (5 Min)

- [ ] Gehe zu: https://supabase.com
- [ ] Klick auf **"Start your project"**
- [ ] Erstelle Account (Email/Passwort)
- [ ] Neues Projekt:
  - Name: **geo-expedition**
  - Region: **Europa (Frankfurt)**
  - Passwort: Notieren Sie sich!
- [ ] ⏳ Warte bis Projekt bereit ist (ca. 2 Min)

## 📊 Phase 3: Datenbank erstellen (2 Min)

- [ ] Im Supabase Projekt: **SQL Editor** öffnen
- [ ] Öffne Datei: `SUPABASE_SETUP.md` (in deinem Repo)
- [ ] Kopiere den **SQL Code** daraus
- [ ] Paste in Supabase SQL Editor
- [ ] Klick **Run** um die Tabellen zu erstellen
- [ ] ✅ Tabellen sind erstellt: `game_sessions` + `game_answers`

## 🔑 Phase 4: Credentials kopieren (1 Min)

- [ ] Im Supabase Projekt → **Settings** (oben rechts)
- [ ] Klick auf **API**
- [ ] Kopiere:
  ```
  - Project URL: https://xxxxx.supabase.co
  - Anon Public Key: eyJhbGciOi...
  ```

## 💻 Phase 5: Code einfügen (2 Min)

- [ ] Öffne dein Repo → Datei: **data-sync.js**
- [ ] Finde Zeilen 7-8:
  ```javascript
  this.supabaseUrl = 'https://YOUR_SUPABASE_URL.supabase.co';
  this.supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
  ```
- [ ] Ersetze `YOUR_SUPABASE_URL` mit deiner URL
- [ ] Ersetze `YOUR_SUPABASE_ANON_KEY` mit deinem Key
- [ ] **Speichern & Commit**:
  ```bash
  git add data-sync.js
  git commit -m "Add Supabase credentials"
  git push
  ```
- [ ] ⏳ Warte 1 Min bis GitHub Pages aktualisiert ist

## 🧪 Phase 6: Spieler integrieren (Optional - aber wichtig!)

Die **index.html** muss noch angepasst werden damit Spieler-Daten gespeichert werden!

- [ ] Öffne: **SETUP_GUIDE.md** im Repo
- [ ] Folge den Code-Integration Schritten
- [ ] Integration durchführen (siehe Datei für Details)

## 🎮 Phase 7: TESTEN! 🎉

**Test 1 - Einzelner Spieler:**
- [ ] Öffne: https://Pillepalle900.github.io/Geo-Projekt/index.html
- [ ] Gib ein:
  - Name: "Max Müller"
  - Team: "Test Team"
  - Zone: Wähle eine aus
- [ ] Spiele 1-2 Fragen

**Test 2 - Admin sieht Live Updates:**
- [ ] Neuer Browser Tab
- [ ] Öffne: https://Pillepalle900.github.io/Geo-Projekt/admin-live-dashboard.html
- [ ] Code: **GEO2024**
- [ ] ⚡ Du solltest sehen:
  - [ ] "Max Müller" in Leaderboard
  - [ ] Team: "Test Team"
  - [ ] Score wird aktualisiert
  - [ ] Status: "🔴 Spielend"

**Test 3 - Multi-Device:**
- [ ] Browser 1: Spieler 1 spielen lassen
- [ ] Browser 2: Spieler 2 spielen lassen
- [ ] Browser 3: Admin-Tab
- [ ] Admin sollte BEIDE Spieler sehen und ihre Scores live updaten!

## 🗑️ Bonus: Daten löschen testen

- [ ] Im Admin-Dashboard (Phase 7, Test 2)
- [ ] Klick auf roten Button: **"🗑️ Alle Daten löschen"**
- [ ] Klick **"JA, LÖSCHEN"**
- [ ] ✅ Alle Sessions sollten verschwinden

## ✨ Du bist fertig! 🎊

**Live URLs:**
- 🎮 Spieler: https://Pillepalle900.github.io/Geo-Projekt/index.html
- 🛡️ Admin: https://Pillepalle900.github.io/Geo-Projekt/admin-live-dashboard.html
- 👥 Multi-Device: Öffne beide URLs auf verschiedenen Geräten!

**Admin-Code:** GEO2024

---

## ❌ Troubleshooting

### "CORS Error" beim Spielen
→ Supabase Settings → API → Bei CORS die GitHub Pages URL hinzufügen:
```
https://Pillepalle900.github.io
```

### "Credentials ungültig"
→ Prüfe ob die Werte in data-sync.js exakt kopiert wurden (keine Leerzeichen!)

### "Keine Tabellen"
→ Gehe zu Supabase → SQL Editor → Prüfe ob die Tabellen erstellt wurden

### Admin Dashboard zeigt "Lade Daten..."
→ Supabase Credentials prüfen in data-sync.js

---

**Fragen? Siehe:**
- SUPABASE_SETUP.md - Detaillierte Supabase Anleitung
- SETUP_GUIDE.md - Detaillierte Code Integration
- admin-live-dashboard.html - Admin UI Code
- data-sync.js - Supabase Verbindung Code
