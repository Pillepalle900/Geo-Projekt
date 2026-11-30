// 🌐 Supabase Real-Time Data Manager
// Synchronisiert Daten LIVE zwischen allen Geräten

class SupabaseDataManager {
    constructor() {
        this.supabaseUrl = 'https://YOUR_SUPABASE_URL.supabase.co';
        this.supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
        this.listeners = [];
        this.sessionId = null;
        this.initializeSync();
    }

    initializeSync() {
        // Starte Polling für Live-Updates (wenn WebSocket nicht verfügbar)
        setInterval(() => this.pollUpdates(), 2000);
    }

    // 1. SPIELER REGISTRIEREN
    async registerPlayer(playerName, teamName) {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/game_sessions`,
                {
                    method: 'POST',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        player_name: playerName,
                        team_name: teamName,
                        status: 'active',
                        score: 0,
                        stations_completed: 0,
                        created_at: new Date().toISOString()
                    })
                }
            );

            if (!response.ok) throw new Error('Fehler bei Spieler-Registrierung');
            const data = await response.json();
            this.sessionId = data[0].id;
            return this.sessionId;
        } catch (error) {
            console.error('Registrierungs-Fehler:', error);
            return null;
        }
    }

    // 2. ZONE SETZEN
    async recordZone(sessionId, zone) {
        try {
            await fetch(
                `${this.supabaseUrl}/rest/v1/game_sessions?id=eq.${sessionId}`,
                {
                    method: 'PATCH',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ zone: zone })
                }
            );
            this.notifyListeners();
        } catch (error) {
            console.error('Zone-Fehler:', error);
        }
    }

    // 3. ANTWORT SPEICHERN
    async recordAnswer(sessionId, stationId, questionId, answer, correct, timeSpent) {
        try {
            await fetch(
                `${this.supabaseUrl}/rest/v1/game_answers`,
                {
                    method: 'POST',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        session_id: sessionId,
                        station_id: stationId,
                        question_id: questionId,
                        answer: answer,
                        correct: correct,
                        time_spent: timeSpent,
                        created_at: new Date().toISOString()
                    })
                }
            );
        } catch (error) {
            console.error('Answer-Fehler:', error);
        }
    }

    // 4. SCORE AKTUALISIEREN
    async updateScore(sessionId, score, stationsCompleted) {
        try {
            await fetch(
                `${this.supabaseUrl}/rest/v1/game_sessions?id=eq.${sessionId}`,
                {
                    method: 'PATCH',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        score: score,
                        stations_completed: stationsCompleted,
                        updated_at: new Date().toISOString()
                    })
                }
            );
            this.notifyListeners();
        } catch (error) {
            console.error('Score-Update Fehler:', error);
        }
    }

    // 5. SPIEL FERTIGSTELLEN
    async completeSession(sessionId, finalScore) {
        try {
            await fetch(
                `${this.supabaseUrl}/rest/v1/game_sessions?id=eq.${sessionId}`,
                {
                    method: 'PATCH',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status: 'completed',
                        final_score: finalScore,
                        completed_at: new Date().toISOString()
                    })
                }
            );
            this.notifyListeners();
        } catch (error) {
            console.error('Completion-Fehler:', error);
        }
    }

    // 6. ALLE SESSIONS ABRUFEN
    async getAllSessions() {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/game_sessions?select=*&order=score.desc`,
                {
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );
            if (!response.ok) throw new Error('Fehler beim Abrufen');
            return await response.json();
        } catch (error) {
            console.error('Abruf-Fehler:', error);
            return [];
        }
    }

    // 7. STATISTIKEN BERECHNEN
    async calculateStats() {
        const sessions = await this.getAllSessions();
        
        const activeSessions = sessions.filter(s => s.status === 'active');
        const completedSessions = sessions.filter(s => s.status === 'completed');
        
        const avgScore = completedSessions.length > 0
            ? (completedSessions.reduce((sum, s) => sum + (s.final_score || 0), 0) / completedSessions.length).toFixed(0)
            : 0;

        return {
            activeSessions: activeSessions,
            completedSessions: completedSessions,
            allSessions: sessions,
            avgScore: avgScore,
            totalSessions: sessions.length
        };
    }

    // 8. ALLE DATEN LÖSCHEN
    async clearAllData() {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/game_sessions`,
                {
                    method: 'DELETE',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );
            
            await fetch(
                `${this.supabaseUrl}/rest/v1/game_answers`,
                {
                    method: 'DELETE',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );
            
            this.notifyListeners();
            return true;
        } catch (error) {
            console.error('Delete-Fehler:', error);
            return false;
        }
    }

    // LIVE UPDATES
    onDataChange(callback) {
        this.listeners.push(callback);
    }

    async pollUpdates() {
        const stats = await this.calculateStats();
        this.notifyListeners(stats);
    }

    notifyListeners(stats) {
        this.listeners.forEach(callback => {
            try {
                callback(stats);
            } catch (e) {
                console.error('Listener-Fehler:', e);
            }
        });
    }
}

export default SupabaseDataManager;
