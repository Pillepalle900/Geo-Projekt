// Game Analytics & Database Integration
import { database, ref, push, update, onValue } from "./firebase-config.js";

class GameAnalytics {
    static async recordGameStart(playerName, mode) {
        const startTime = new Date().getTime();
        const sessionRef = push(ref(database, 'sessions'));
        
        const sessionData = {
            playerName: playerName || 'Gast',
            mode: mode,
            startTime: startTime,
            status: 'active',
            score: 0,
            stationsCompleted: 0,
            totalStations: 15,
            answers: {}
        };
        
        await update(sessionRef, sessionData);
        return sessionRef.key;
    }

    static async recordAnswer(sessionId, stationId, questionId, answer, correct, timeSpent) {
        const answerRef = ref(database, `sessions/${sessionId}/answers/${stationId}_${questionId}`);
        
        await update(answerRef, {
            answer: answer,
            correct: correct,
            timeSpent: timeSpent,
            timestamp: new Date().getTime()
        });
    }

    static async updateSessionScore(sessionId, newScore, stationsCompleted) {
        const sessionRef = ref(database, `sessions/${sessionId}`);
        
        await update(sessionRef, {
            score: newScore,
            stationsCompleted: stationsCompleted,
            lastActivity: new Date().getTime()
        });
    }

    static async completeSession(sessionId, finalScore, certificateGenerated = false) {
        const sessionRef = ref(database, `sessions/${sessionId}`);
        
        await update(sessionRef, {
            status: 'completed',
            finalScore: finalScore,
            completionTime: new Date().getTime(),
            certificateGenerated: certificateGenerated
        });
    }

    static listenToLiveStats(callback) {
        const sessionsRef = ref(database, 'sessions');
        
        onValue(sessionsRef, (snapshot) => {
            const sessions = snapshot.val() || {};
            const stats = this.calculateStats(sessions);
            callback(stats);
        });
    }

    static calculateStats(sessions) {
        const values = Object.values(sessions);
        const activeSessions = values.filter(s => s.status === 'active');
        const completedSessions = values.filter(s => s.status === 'completed');
        
        const avgScore = completedSessions.length > 0 
            ? completedSessions.reduce((sum, s) => sum + (s.finalScore || 0), 0) / completedSessions.length 
            : 0;
        
        const avgTime = completedSessions.length > 0
            ? completedSessions.reduce((sum, s) => sum + (s.completionTime - s.startTime), 0) / completedSessions.length / 1000 / 60
            : 0;
        
        const correctAnswers = this.countCorrectAnswers(completedSessions);
        const totalAnswers = this.countTotalAnswers(completedSessions);
        const accuracyRate = totalAnswers > 0 ? (correctAnswers / totalAnswers * 100).toFixed(1) : 0;

        return {
            activeSessions: activeSessions.length,
            completedSessions: completedSessions.length,
            totalSessions: values.length,
            avgScore: avgScore.toFixed(0),
            avgTime: avgTime.toFixed(1),
            accuracyRate: accuracyRate,
            topScores: completedSessions
                .sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0))
                .slice(0, 5)
                .map(s => ({ name: s.playerName, score: s.finalScore }))
        };
    }

    static countCorrectAnswers(sessions) {
        let count = 0;
        sessions.forEach(session => {
            if (session.answers) {
                Object.values(session.answers).forEach(answer => {
                    if (answer.correct) count++;
                });
            }
        });
        return count;
    }

    static countTotalAnswers(sessions) {
        let count = 0;
        sessions.forEach(session => {
            if (session.answers) {
                count += Object.keys(session.answers).length;
            }
        });
        return count;
    }
}

export default GameAnalytics;
