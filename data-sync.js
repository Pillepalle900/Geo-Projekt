// Supabase Live-Daten für Spiel (index.html) und Admin-Dashboard
class SupabaseDataManager {
    constructor() {
        const config = window.SUPABASE_CONFIG || {
            url: 'https://hnaziegavufopjihchxs.supabase.co',
            key: 'sb_publishable_-bZO6-pMmsMNxq8GbmKXfg_1bbfJIVd'
        };
        this.baseUrl = config.url.replace(/\/+$/, '') + '/rest/v1';
        this.key = config.key;
        this.teamName = null;
    }

    headers(extra = {}) {
        return { apikey: this.key, 'Content-Type': 'application/json', ...extra };
    }

    async request(path, options = {}) {
        const res = await fetch(`${this.baseUrl}/${path}`, { ...options, headers: this.headers(options.headers) });
        if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
        const text = await res.text();
        return text ? JSON.parse(text) : null;
    }

    // Legt das Team an oder überschreibt seinen Stand (Upsert über team_name)
    async upsertTeam(data) {
        await this.request('team_performance?on_conflict=team_name', {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify({ ...data, last_activity: new Date().toISOString() })
        });
    }

    async registerOrUpdateTeam(teamName, zone = 'Start') {
        try {
            this.teamName = teamName;
            await this.upsertTeam({
                team_name: teamName, current_score: 0, questions_answered: 0, correct_answers: 0,
                accuracy_percent: 0, time_spent_seconds: 0, current_zone: zone
            });
            return true;
        } catch (error) {
            console.error('Team-Fehler:', error);
            return false;
        }
    }

    // Überträgt den kompletten aktuellen Spielstand
    async syncProgress({ score, attempts, correct, seconds, zone }) {
        if (!this.teamName) return false;
        try {
            await this.upsertTeam({
                team_name: this.teamName,
                current_score: score,
                questions_answered: attempts,
                correct_answers: correct,
                accuracy_percent: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
                time_spent_seconds: seconds,
                current_zone: zone
            });
            return true;
        } catch (error) {
            console.error('Fortschritt-Fehler:', error);
            return false;
        }
    }

    async recordAnswer(zone, question, answer, isCorrect, timeSeconds) {
        if (!this.teamName) return false;
        try {
            await this.request('answer_history', {
                method: 'POST',
                headers: { Prefer: 'return=minimal' },
                body: JSON.stringify({
                    team_name: this.teamName, zone, question, answer,
                    correct: isCorrect, time_seconds: timeSeconds
                })
            });
            return true;
        } catch (error) {
            console.error('Antwort-Fehler:', error);
            return false;
        }
    }

    async getAllTeams() {
        try {
            return await this.request('team_performance?select=*&order=current_score.desc,time_spent_seconds.asc');
        } catch (error) {
            console.error('getAllTeams Fehler:', error);
            return [];
        }
    }

    // Supabase verlangt bei DELETE einen Filter -> "id > 0" trifft alle Zeilen
    async deleteAllData() {
        try {
            await this.request('answer_history?id=gt.0', { method: 'DELETE' });
            await this.request('team_performance?id=gt.0', { method: 'DELETE' });
            const rest = await this.getAllTeams();
            if (rest.length > 0) {
                console.error('Löschen blockiert – fehlt die DELETE-Policy in Supabase?');
                return false;
            }
            return true;
        } catch (error) {
            console.error('Löschen fehlgeschlagen:', error);
            return false;
        }
    }

    async validateAdminCode(code) {
        return code === '12345';
    }

    async testConnection() {
        try {
            await this.request('team_performance?limit=1');
            return true;
        } catch (error) {
            console.error('Verbindungstest fehlgeschlagen:', error);
            return false;
        }
    }
}

window.DataManager = new SupabaseDataManager();
