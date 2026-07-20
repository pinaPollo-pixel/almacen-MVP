/**
 * ui.js
 * Controlador de Interfaz de Usuario (UI).
 * Encargado de manipular el DOM, renderizar elementos y gestionar temas.
 */

// Elementos de la interfaz de uso frecuente
export const elements = {
    mainContent: document.getElementById('main-content'),
    authStatus: document.getElementById('auth-status')
};

// Funciones para gestionar el estado visual del MVP (Placeholders sin lógica)
export const ui = {
    /**
     * Muestra un indicador de carga en un elemento contenedor.
     * @param {HTMLElement} parentElement 
     */
    showLoader(parentElement) {
        console.log('Mostrando loader en:', parentElement);
    },

    /**
     * Oculta el indicador de carga del elemento contenedor.
     * @param {HTMLElement} parentElement 
     */
    hideLoader(parentElement) {
        console.log('Ocultando loader de:', parentElement);
    },

    /**
     * Muestra una notificación temporal en la pantalla.
     * @param {string} message 
     * @param {'success'|'error'|'info'} type 
     */
    showNotification(message, type = 'info') {
        console.log(`Notificación [${type}]: ${message}`);
    }
};
