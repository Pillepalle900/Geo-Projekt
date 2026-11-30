# 🚀 GEO-EXPEDITION Live Admin Dashboard Setup

## 🎯 Was wurde gerade erstellt?

Dein System besteht aus:

| Datei | Zweck |
|-------|-------|
| `index.html` | 🎮 Das Lernspiel für Schüler |
| `admin-dashboard.html` | 👨‍💼 Live-Admin Dashboard |
| `data-sync-complete.js` | 🔗 Supabase Verbindung |
| `supabase-config.js` | 🔐 Deine Credentials (lokal!) |
| `.gitignore` | 🛡️ Schützt deine Secrets |

---

## 📋 SCHRITT FÜR SCHRITT Setup

### **1️⃣ Supabase Datenbank erstellen**

**A) SQL Query ausführen:**
- Gehe zu: https://app.supabase.com
- Wähle dein Projekt: `hnaziegavufopjihchxs`
- Gehe zu **SQL Editor** → **New Query**
- Kopiere und führe AUS:

```sql
-- Tabelle für Live-Admin Dashboard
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

-- Tabelle für detaillierte Antworten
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

-- Enable RLS (Row Level Security)
ALTER TABLE team_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE answer_history ENABLE ROW LEVEL SECURITY;

-- Policies: Alle dürfen lesen
CREATE POLICY "allow_read" ON team_performance FOR SELECT USING (true);
CREATE POLICY "allow_read_history" ON answer_history FOR SELECT USING (true);

-- Nur mit korrektem Key ändern (von Frontend)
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

**✅ Klick "Run"** (oder Ctrl+Enter)

---

### **2️⃣ Credentials in `supabase-config.js` eintragen**

Öffne die Datei `supabase-config.js` im Editor und ändere:

```javascript
const SUPABASE_CONFIG = {
    url: 'https://YOUR_PROJECT_ID.supabase.co',  // ← Deine Supabase URL
    key: 'YOUR_SUPABASE_ANON_KEY'                 // ← Dein öffentlicher Anon Key
};
```

**Wo findest du deine Credentials?**
1. Gehe zu: https://app.supabase.com
2. Wähle dein Projekt
3. Klick auf **Settings** (Zahnrad)
4. Gehe zu **API**
5. Kopiere:
   - **Project URL** → Das ist deine `url`
   - **anon public** → Das ist dein `key`

✅ **Diese Datei wird NICHT zu GitHub gepusht** (siehe `.gitignore`)

---

### **3️⃣ GitHub Pages aktivieren**

**A) Gehe zu Repository Settings:**
- https://github.com/Pillepalle900/Geo-Projekt/settings

**B) Navigiere zu: Settings → Pages**

**C) Wähle:**
- Source: `main` Branch
- Folder: `/ (root)`
- Klick **Save**

**D) Warte ~1 Minute** → Deine Seite ist live unter:
```
https://pillepalle900.github.io/Geo-Projekt/
```

---

## 🎮 So funktioniert es im Live-Betrieb

### **Schüler-Seite (Spieler)**
```
https://pillepalle900.github.io/Geo-Projekt/index.html
```

**Was Schüler machen:**
1. Namen + Klassenname eingeben
2. Spielen & Fragen beantworten
3. **Automatisch** werden Punkte an Supabase gesendet

### **Admin-Seite (Lehrer)**
```
https://pillepalle900.github.io/Geo-Projekt/admin-dashboard.html
```

**Admin-Code:** `12345` (testet zum Start)

**Was du sehen kannst:**
- 🏆 **Live Leaderboard** mit allen Teams
- 📊 **Statistiken**: Fragen beantwortet, Genauigkeit, Punkte
- 🗑️ **Daten löschen** Button (z.B. vor neuem Test)

**Funktionen:**
- **Echtzeit Updates** alle 2 Sekunden
- Mehrere Browser können gleichzeitig Admin-Dashboard haben
- Alle sehen den gleichen Stand

---

## 🔧 Integration ins Spielcode (index.html)

Die `index.html` muss folgendes **am Anfang haben**:

```html
<script src="supabase-config.js"></script>
<script src="data-sync-complete.js"></script>
```

**Dann im JavaScript des Spiels:**

```javascript
// Wenn Spiel startet:
await window.DataManager.registerOrUpdateTeam('Klasse 7a - Team 1');

// Wenn Schüler eine Frage beantwortet:
await window.DataManager.recordAnswer(
    zone = 'Tropen',
    question = 'Was ist die Temperatur?',
    answer = '25°C',
    isCorrect = true,
    timeSeconds = 15
);

// Zone wechsel:
await window.DataManager.updateCurrentZone('Savannen');
```

---

## 🚀 Deployment Checklist

- [ ] SQL Tabellen in Supabase erstellt
- [ ] `supabase-config.js` ist in der korrekten Stelle
- [ ] `.gitignore` existiert und schützt secrets
- [ ] GitHub Pages ist aktiviert (Settings → Pages)
- [ ] `index.html` importiert die Scripts
- [ ] Spielcode nutzt `window.DataManager.recordAnswer()` etc.

---

## ⚠️ Wichtig: Credentials schützen

```
❌ FALSCH:  Credentials in GitHub committed
✅ RICHTIG: Nur in `supabase-config.js` lokal

Die Datei supabase-config.js steht in .gitignore
und wird NICHT zu GitHub gepusht!
```

---

## 🆘 Troubleshooting

### **"Verbindung zur Datenbank fehlgeschlagen"**
- Überprüfe in `supabase-config.js`: Sind URL und Key korrekt?
- Teste: Öffne Browser-Console (F12) → `window.DataManager.testConnection()`

### **"Daten werden nicht angezeigt"**
- Öffne Browser-Console (F12)
- Suche nach roten Fehlern
- Stelle sicher, dass `data-sync-complete.js` geladen ist

### **Admin-Code funktioniert nicht**
- Standard-Code: `12345`
- Überprüfe in `admin-dashboard.js`: `const ADMIN_CODE = '12345'`

---

## 📱 Multi-Geräte Setup

**Szenario:** Du willst auf einem Gerät Admin-Dashboard, Schüler spielen auf anderen

```
1. Dein Gerät (Admin):
   https://pillepalle900.github.io/Geo-Projekt/admin-dashboard.html
   Code: 12345

2. Schüler-Geräte (Spieler):
   https://pillepalle900.github.io/Geo-Projekt/index.html
   
3. ALLES wird in ECHTZEIT synchronisiert via Supabase
```

✅ Alles funktioniert über GitHub Pages!

---

## 🎓 Nächste Schritte

1. ✅ Tabellen erstellen (siehe Schritt 1)
2. ✅ Credentials eintragen (siehe Schritt 2)
3. ✅ GitHub Pages aktivieren (siehe Schritt 3)
4. 🔄 Integration der `recordAnswer()` Calls ins Spiel
5. 🧪 Test: Ein Team spielen, Admin-Dashboard öffnen

**Viel Erfolg!** 🚀
