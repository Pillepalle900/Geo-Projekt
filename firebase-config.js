// Firebase Configuration
// WICHTIG: Diese Werte vor Production mit echten Credentials ersetzen!

const firebaseConfig = {
    apiKey: "AIzaSyDemoKeyForLocalDevelopment",
    authDomain: "geo-expedition-demo.firebaseapp.com",
    projectId: "geo-expedition-demo",
    storageBucket: "geo-expedition-demo.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
};

// Admin-Code für Dashboard (sollte in Production verschlüsselt sein)
const ADMIN_CODE = "GEO2024";

// Initialize Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getDatabase, ref, push, update, onValue, query, orderByChild, limitToLast } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database, ref, push, update, onValue, query, orderByChild, limitToLast, ADMIN_CODE };
