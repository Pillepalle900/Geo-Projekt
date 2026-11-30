# 🚀 Supabase Setup für Geo-Expedition

## 1️⃣ Supabase Projekt erstellen (2 Minuten)

1. Gehen Sie zu: https://supabase.com
2. Klicken Sie auf **"Start your project"**
3. Erstellen Sie ein Konto (Email/Password)
4. Neues Projekt: **geo-expedition**
5. Passwort: Notieren Sie sich (wird noch benötigt)
6. Region: **Europa (Frankfurt)** ✅
7. Warten Sie 2 Minuten, bis Projekt bereit ist

## 2️⃣ Datenbank-Tabellen erstellen

Öffnen Sie die **SQL Editor** in Supabase und führen Sie diese Befehle aus:

```sql
-- Spiel-Sessions Tabelle
CREATE TABLE game_sessions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  player_name TEXT NOT NULL,
  team_name TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  score INTEGER DEFAULT 0,
  final_score INTEGER,
  stations_completed INTEGER DEFAULT 0,
  total_stations INTEGER DEFAULT 15,
  zone TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Antworten speichern
CREATE TABLE game_answers (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  session_id BIGINT REFERENCES game_sessions(id) ON DELETE CASCADE,
  station_id TEXT,
  question_id TEXT,
  answer TEXT,
  correct BOOLEAN,
  time_spent INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indizes für Performance
CREATE INDEX idx_sessions_status ON game_sessions(status);
CREATE INDEX idx_sessions_created ON game_sessions(created_at DESC);
CREATE INDEX idx_answers_session ON game_answers(session_id);
```

## 3️⃣ Row Level Security deaktivieren (für Tests)

Supabase → SQL Editor:

```sql
ALTER TABLE game_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE game_answers DISABLE ROW LEVEL SECURITY;
```

⚠️ **WICHTIG für Production**: RLS später wieder aktivieren!

## 4️⃣ API Credentials kopieren

1. Gehen Sie zu **Einstellungen** (Settings)
2. Klicken Sie auf **API**
3. Kopieren Sie:
   - **Project URL** (z.B. `https://xxxxx.supabase.co`)
   - **Anon Public Key** (unter "anon [public]")

## 5️⃣ Credentials in Datei einfügen

Öffnen Sie `data-sync.js` und ersetzen Sie:

```javascript
this.supabaseUrl = 'https://YOUR_SUPABASE_URL.supabase.co';
this.supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
```

Mit Ihren echten Werten. Beispiel:

```javascript
this.supabaseUrl = 'https://abcdef123456.supabase.co';
this.supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

## 6️⃣ Spiel hochladen

```bash
git add .
git commit -m "Add Supabase live sync integration"
git push
```

## 7️⃣ TESTEN! 🎉

**Browser 1 (Spieler):**
```
http://localhost:5000/index.html
Spieler-Name eingeben
Team-Name: "Test Team"
Spiel starten
```

**Browser 2 (Admin Dashboard):**
```
http://localhost:5000/admin-live-dashboard.html
Admin-Code: GEO2024
```

👉 **Sie sehen sofort Live-Updates!** Der Admin-Tab zeigt:
- ✅ Spieler registriert
- 📊 Score Updates in Echtzeit
- 🏆 Leaderboard sorted
- 🎮 Aktive Sessions

## 🔐 Production Security

Wenn Sie die App veröffentlichen:

1. **RLS aktivieren** (Row Level Security):
```sql
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_answers ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "SELECT public" ON game_sessions FOR SELECT USING (true);
CREATE POLICY "INSERT public" ON game_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "UPDATE self" ON game_sessions FOR UPDATE USING (true);
```

2. **Rate Limiting** in Supabase aktivieren

3. **Admin-Code ändern** (nicht GEO2024!)

4. **CORS erlauben** für Ihre Domain

## 📱 Multi-Device Test

Öffnen Sie mehrere Tabs/Browser:
- **Tab 1**: Spieler 1 spielen
- **Tab 2**: Spieler 2 spielen  
- **Tab 3**: Admin Dashboard

Alle sollten sich **live synchronisieren** ⚡

## 🆘 Troubleshooting

**"Credentials nicht valid"**
→ Kopieren Sie die Werte nochmal von der Settings → API Seite

**"CORS Error"**
→ Supabase Settings → API → CORS zulassen

**"403 Forbidden"**
→ RLS ist aktiviert, oben Policies prüfen

---

🎉 **Fertig! Jetzt läuft Ihr Live Admin Dashboard!**
