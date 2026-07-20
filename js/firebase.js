import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// Espacio para la configuración de Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyBuGCfYQUIjOYtNhSOpvhCxX9C3rHW76Cg",
    authDomain: "inventario-mvp-b403f.firebaseapp.com",
    projectId: "inventario-mvp-b403f",
    storageBucket: "inventario-mvp-b403f.firebasestorage.app",
    messagingSenderId: "1010319943198",
    appId: "1:1010319943198:web:3803f60d47376e5097300f",
    measurementId: "G-DER4XKMVF0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
