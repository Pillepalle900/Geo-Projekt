// 🌐 Supabase Real-Time Data Manager - VOLLSTÄNDIGE IMPLEMENTATION
// Synchronisiert Daten LIVE zwischen allen Geräten

class SupabaseDataManager {
    constructor() {
        const config = window.SUPABASE_CONFIG || {
            url: 'https://hnaziegavufopjihchxs.supabase.co/',
            key: 'sb_publishable_-bZO6-pMmsMNxq8GbmKXfg_1bbfJIVd'
        };
        this.supabaseUrl = config.url;
        this.supabaseKey = config.key;
        this.teamName = null;
        this.updateInterval = setInterval(() => this.pollUpdates(), 2000);
    }

    // 1. TEAM REGISTRIEREN ODER AKTUALISIEREN
    async registerOrUpdateTeam(teamName) {
        try {
            this.teamName = teamName;
            
            const getResponse = await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance?team_name=eq.${encodeURIComponent(teamName)}`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const existing = await getResponse.json();

            if (!Array.isArray(existing) || existing.length === 0) {
                // Team existiert nicht, erstelle es
                const createResponse = await fetch(
                    `${this.supabaseUrl}/rest/v1/team_performance`,
                    {
                        method: 'POST',
                        headers: {
                            'apikey': this.supabaseKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            team_name: teamName,
                            current_score: 0,
                            questions_answered: 0,
                            correct_answers: 0,
                            accuracy_percent: 0,
                            time_spent_seconds: 0,
                            current_zone: 'Start'
                        })
                    }
                );
                if (!createResponse.ok) throw new Error('Team-Erstellung fehlgeschlagen');
            }
            return true;
        } catch (error) {
            console.error('Team-Fehler:', error);
            return false;
        }
    }

    // 2. ANTWORT SPEICHERN
    async recordAnswer(zone, question, answer, isCorrect, timeSeconds) {
        try {
            await fetch(
                `${this.supabaseUrl}/rest/v1/answer_history`,
                {
                    method: 'POST',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        team_name: this.teamName,
                        zone: zone,
                        question: question,
                        answer: answer,
                        correct: isCorrect,
                        time_seconds: timeSeconds
                    })
                }
            );

            // Punktestand aktualisieren
            if (isCorrect) {
                await this.updateTeamScore(10, 1, timeSeconds);
            } else {
                await this.updateTeamScore(0, 1, timeSeconds);
            }
            return true;
        } catch (error) {
            console.error('Antwort-Fehler:', error);
            return false;
        }
    }

    // 3. TEAM-SCORE AKTUALISIEREN
    async updateTeamScore(pointsToAdd, questionsAnswered, timeSpent) {
        try {
            // Hole aktuelle Daten
            const getResponse = await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance?team_name=eq.${encodeURIComponent(this.teamName)}`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );

            const teams = await getResponse.json();
            if (!teams[0]) return false;

            const team = teams[0];
            const newScore = (team.current_score || 0) + pointsToAdd;
            const newQuestionsAnswered = (team.questions_answered || 0) + questionsAnswered;
            const newTimeSpent = (team.time_spent_seconds || 0) + timeSpent;

            // Aktualisiere Team
            await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance?team_name=eq.${encodeURIComponent(this.teamName)}`,
                {
                    method: 'PATCH',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        current_score: newScore,
                        questions_answered: newQuestionsAnswered,
                        time_spent_seconds: newTimeSpent,
                        accuracy_percent: newQuestionsAnswered > 0 ? Math.round(((team.correct_answers || 0) / newQuestionsAnswered) * 100) : 0,
                        last_activity: new Date().toISOString()
                    })
                }
            );

            return true;
        } catch (error) {
            console.error('Score-Update Fehler:', error);
            return false;
        }
    }

    // 4. ZONE AKTUALISIEREN
    async updateCurrentZone(zoneName) {
        try {
            await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance?team_name=eq.${encodeURIComponent(this.teamName)}`,
                {
                    method: 'PATCH',
                    headers: {
                        'apikey': this.supabaseKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        current_zone: zoneName,
                        last_activity: new Date().toISOString()
                    })
                }
            );
            return true;
        } catch (error) {
            console.error('Zone-Update Fehler:', error);
            return false;
        }
    }

    // 5. ALLE TEAMS ABRUFEN (für Admin-Dashboard)
    async getAllTeams() {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance?order=current_score.desc`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );

            if (!response.ok) throw new Error('Teams abrufen fehlgeschlagen');
            return await response.json();
        } catch (error) {
            console.error('getAllTeams Fehler:', error);
            return [];
        }
    }

    // 6. ALLE DATEN LÖSCHEN (Admin-Funktion)
    async deleteAllData() {
        try {
            // Lösche alle Einträge (nicht die Tabellen selbst)
            await fetch(
                `${this.supabaseUrl}/rest/v1/answer_history`,
                {
                    method: 'DELETE',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );

            await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance`,
                {
                    method: 'DELETE',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );

            return true;
        } catch (error) {
            console.error('Löschen fehlgeschlagen:', error);
            return false;
        }
    }

    // 7. POLLING für Live-Updates
    async pollUpdates() {
        if (!this.teamName) return;
        
        try {
            const teams = await this.getAllTeams();
            // Dispatch Event für UI-Update
            window.dispatchEvent(new CustomEvent('teamsUpdated', { detail: teams }));
        } catch (error) {
            console.error('Poll-Fehler:', error);
        }
    }

    // 8. ADMIN LOGIN VALIDIEREN
    async validateAdminCode(code) {
        // Hardcoded Admin-Code (in Produktion: von Supabase laden)
        const ADMIN_CODE = '12345';
        return code === ADMIN_CODE;
    }

    // 9. VERBINDUNG TESTEN
    async testConnection() {
        try {
            const response = await fetch(
                `${this.supabaseUrl}/rest/v1/team_performance?limit=1`,
                {
                    method: 'GET',
                    headers: {
                        'apikey': this.supabaseKey
                    }
                }
            );
            return response.ok;
        } catch (error) {
            console.error('Verbindungstest fehlgeschlagen:', error);
            return false;
        }
    }

    destroy() {
        clearInterval(this.updateInterval);
    }
}

// Global verfügbar machen
window.DataManager = new SupabaseDataManager();
