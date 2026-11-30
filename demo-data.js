// Demo-Daten Funktion - zum Testen des Admin-Dashboards verwenden
// Generiert Fake-Sessions mit realistischen Daten

import { database, ref, push, update } from "./firebase-config.js";

class DemoDataGenerator {
    static async generateDemoSessions(count = 10) {
        const names = [
            'Anna Müller', 'Ben Schmidt', 'Clara Winter', 'David König', 'Emma Hoffmann',
            'Felix Bauer', 'Greta Richter', 'Henrik Schäfer', 'Iris Zimmerman', 'Jonas Meier'
        ];
        
        const zones = ['Tropen', 'Savannen', 'Wüsten'];
        
        for (let i = 0; i < count; i++) {
            const startTime = Date.now() - Math.random() * 86400000; // Letzte 24 Stunden
            const duration = Math.floor(Math.random() * 1800000); // 0-30 Minuten
            const completionTime = startTime + duration;
            const isCompleted = Math.random() > 0.3; // 70% completed
            
            const finalScore = isCompleted ? Math.floor(Math.random() * 70 + 30) : null; // 30-100
            const stationsCompleted = isCompleted ? Math.floor(Math.random() * 15 + 1) : Math.floor(Math.random() * 5);
            
            const sessionRef = push(ref(database, 'sessions'));
            
            const sessionData = {
                playerName: names[Math.floor(Math.random() * names.length)],
                mode: 'all-zones',
                zone: zones[Math.floor(Math.random() * zones.length)],
                startTime: startTime,
                status: isCompleted ? 'completed' : 'active',
                score: Math.floor(finalScore ? finalScore * 0.9 : Math.random() * 50),
                stationsCompleted: stationsCompleted,
                totalStations: 15,
                completionTime: isCompleted ? completionTime : null,
                finalScore: finalScore,
                certificateGenerated: isCompleted && finalScore > 50,
                answers: this.generateAnswers(stationsCompleted)
            };
            
            await update(sessionRef, sessionData);
            console.log(`Demo-Session ${i + 1}/${count} erstellt: ${sessionData.playerName}`);
        }
        
        console.log(`✅ ${count} Demo-Sessions erfolgreich erstellt!`);
        console.log('Öffne admin-dashboard.html um die Live-Updates zu sehen.');
    }
    
    static generateAnswers(count) {
        const answers = {};
        for (let i = 1; i <= count; i++) {
            const questionCount = Math.floor(Math.random() * 3 + 1); // 1-3 Fragen pro Station
            for (let j = 1; j <= questionCount; j++) {
                const isCorrect = Math.random() > 0.2; // 80% correct
                answers[`station-${i}_q-${j}`] = {
                    answer: `option-${Math.floor(Math.random() * 4 + 1)}`,
                    correct: isCorrect,
                    timeSpent: Math.floor(Math.random() * 120 + 10),
                    timestamp: Date.now() - Math.random() * 86400000
                };
            }
        }
        return answers;
    }
    
    static async clearAllSessions() {
        if (confirm('⚠️ WARNUNG: Das löscht ALLE Sessions! Fortfahren?')) {
            const sessionsRef = ref(database, 'sessions');
            await update(sessionsRef, {});
            console.log('✅ Alle Sessions gelöscht!');
        }
    }
}

export default DemoDataGenerator;

// Beispiel-Verwendung in Browser Console:
// import DemoDataGenerator from './demo-data.js';
// await DemoDataGenerator.generateDemoSessions(15);
