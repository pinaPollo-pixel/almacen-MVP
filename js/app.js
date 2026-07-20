/**
 * app.js
 * Coordinador principal de la aplicación.
 * Conecta los módulos de base de datos (Firestore) y la lógica de interfaz (UI).
 */

import { db } from "./firestore.js";
import { ui, elements } from "./ui.js";

// Evento de inicialización de la aplicación
document.addEventListener("DOMContentLoaded", () => {
    console.log("Almacén MVP: Inicializando aplicación...");
    
    // Aquí se puede incluir la lógica de inicialización general
    // Ej: verificar sesión del usuario con Firebase Auth, etc.
});
