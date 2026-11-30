# 🚀 GITHUB PAGES DEPLOYMENT - SCHRITT FÜR SCHRITT

## ✅ Das hast du jetzt im Repo:

```
Geo-Projekt/
├── index.html                      🎮 Das Lernspiel
├── admin-dashboard.html            👨‍💼 Admin Live-Dashboard
├── data-sync.js                    🔗 Supabase Verbindung
├── supabase-config.js              🔐 Credentials (lokal, nicht gepusht)
├── .gitignore                      🛡️ Schützt Secrets
└── SETUP_ADMIN_DASHBOARD.md        📖 Diese Anleitung
```

---

## 🎯 JETZT MUSST DU:

### **1️⃣ Sag mir: Hast du schon GitHub Pages aktiviert?**

**Wenn NEIN:**
- Gehe zu: https://github.com/Pillepalle900/Geo-Projekt/settings
- Scrolla zu **Pages**
- Wähle: `main` Branch → Save
- Warte 1-2 Minuten

**Wenn JA:** Weiter zu Schritt 2!

---

### **2️⃣ Supabase SQL-Tabellen erstellen**

**Wichtig: Das machst DU in Supabase, nicht ich!**

Gehe zu: https://app.supabase.com
1. Wähle Projekt `hnaziegavufopjihchxs`
2. **SQL Editor** → **New Query**
3. Kopiere dies hier rein und führe es aus:

```sql
CREATE TABLE team_performance (
  id BIGSERIAL PRIMARY KEY,
  team_name TEXT NOT NULL UNIQUE,
  current_score INT DEFAULT 0,
  questions_answered INT DEFAULT 0,
  correct_answers INT DEFAULT 0,
  accuracy_percent FLOAT DEFAULT 0,
  time_spent_seconds INT DEFAULT 0,
  current_zone TEXT DEFAULT 'Start',
  last_activity TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE answer_history (
  id BIGSERIAL PRIMARY KEY,
  team_name TEXT NOT NULL,
  zone TEXT NOT NULL,
  question TEXT,
  answer TEXT,
  correct BOOLEAN,
  time_seconds INT,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (team_name) REFERENCES team_performance(team_name) ON DELETE CASCADE
);

ALTER TABLE team_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE answer_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_read" ON team_performance FOR SELECT USING (true);
CREATE POLICY "allow_read_history" ON answer_history FOR SELECT USING (true);
CREATE POLICY "allow_insert_perf" ON team_performance FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update_perf" ON team_performance FOR UPDATE USING (true);
CREATE POLICY "allow_insert_history" ON answer_history FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_delete_perf" ON team_performance FOR DELETE USING (true);
CREATE POLICY "allow_delete_history" ON answer_history FOR DELETE USING (true);

-- Zugriffsrechte für den Publishable Key (sonst: "permission denied for table")
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON team_performance, answer_history TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
```

**→ Klick "Run"** (oder Ctrl+Enter)

✅ Fertig! Datenbank ist ready!

---

### **3️⃣ Deploy zu GitHub Pages**

Die Dateien sind schon in deinem Repository. Alles, was du tun musst:

```bash
# Terminal (im Projekt-Ordner):
git add .
git commit -m "Add Admin Dashboard with Supabase Integration"
git push origin main
```

Dann:
- Gehe zu https://github.com/Pillepalle900/Geo-Projekt
- Schau nach den **grünen Häkchen** neben deinem Commit
- Warte max. 5 Minuten

---

## 🌐 DEINE LIVE-SEITEN

Nach ca. 1-2 Minuten sind deine Seiten unter diesen URLs erreichbar:

### **Schüler spielen hier:**
```
https://pillepalle900.github.io/Geo-Projekt/index.html
```

### **Du siehst Admin-Dashboard hier:**
```
https://pillepalle900.github.io/Geo-Projekt/admin-dashboard.html
Admin-Code: 12345
```

---

## 🎮 LIVE-TEST DURCHFÜHREN

**Du brauchst 2 Browser-Tabs:**

**Tab 1 (Admin):**
```
https://pillepalle900.github.io/Geo-Projekt/admin-dashboard.html
→ Code: 12345
→ Siehst die Live-Leaderboard
```

**Tab 2 oder anderes Gerät (Schüler):**
```
https://pillepalle900.github.io/Geo-Projekt/index.html
→ Teamname eingeben: "Test-Team"
→ Spielen
→ Fragen beantworten
```

**→ Im Admin-Tab siehst du LIVE:**
- 🏆 Dein Team im Leaderboard
- 📊 Punkte, Fragen, Genauigkeit
- 🔄 Alles wird REAL-TIME aktualisiert!

---

## ⚙️ CREDENTIALS - WICHTIG

Die Datei `supabase-config.js` enthält Platzhalter für deine Supabase-Credentials:

```javascript
const SUPABASE_CONFIG = {
    url: 'YOUR_SUPABASE_URL_HERE',
    key: 'YOUR_SUPABASE_ANON_KEY_HERE'
};
```

**Du musst diese Platzhalter lokal mit deinen echten Credentials ersetzen!**

Wo findest du deine Credentials?
1. https://app.supabase.com
2. Dein Projekt → **Settings** → **API**
3. Kopiere Project URL und anon public Key

✅ Diese Datei wird gepusht (aber nur mit Platzhaltern)
✅ GitHub Pages wird die lokalen Werte von deinem Gerät verwenden

---

## 🧪 Troubleshooting

### **Seiten laden nicht / 404 Error**
- Warte 5 Minuten nach dem Push
- Klick Ctrl+Shift+Delete (Cache löschen)
- Öffne die Seite neu

### **Admin-Dashboard zeigt keine Daten**
- Öffne Browser-Console: F12 → Console
- Suche nach roten Fehlern
- Stelle sicher, dass `supabase-config.js` existiert

### **Teams werden nicht in der Datenbank gespeichert**
- Prüfe: Hast du die SQL Query ausgeführt? (Schritt 2)
- Öffne Supabase → Table Editor
- Siehst du die Tabelle `team_performance`?

---

## ✨ ZUSAMMENFASSUNG

```
✅ Dateien sind im Repo
✅ GitHub Pages ist vorbereitet
⏳ DU MACHST JETZT:
   1. SQL Tabellen in Supabase erstellen (Schritt 2)
   2. `git push` um alles zu deployen (Schritt 3)
   3. Warte 1-2 Minuten
   4. Öffne die Links
   5. FERTIG!
```

---

## 🎓 Nächste Schritte

Nach erfolgreicher Testung:

1. Admin-Code `12345` in `admin-dashboard.html` ändern (Zeile ca. 180)
2. Optional: eigene Branding / Logos hinzufügen
3. Schüler zur Seite einladen
4. Live observen! 👀

**Fragen? Schau in `SETUP_ADMIN_DASHBOARD.md`**

---

**🚀 LOS GEHTS!**
