/**
 * app.js
 * Coordinador principal de la aplicación (Controlador).
 * Coordina el flujo entre la interfaz (ui.js) y la base de datos (firestore.js).
 */

import { registrarMovimiento } from "./firestore.js";
import { ui, elements, OPCION_OTRO } from "./ui.js";

// Inicialización de la aplicación
document.addEventListener("DOMContentLoaded", () => {
    initEventListeners();
});

/**
 * Registra los escuchadores de eventos del sistema.
 */
function initEventListeners() {
    // Escuchar el envío del formulario
    if (elements.movementForm) {
        elements.movementForm.addEventListener("submit", handleMovementSubmit);
    }
    
    // Escuchar cambios en el selector de Trabajador para alternar el campo "Otro..."
    if (elements.selectTrabajador) {
        elements.selectTrabajador.addEventListener("change", handleTrabajadorChange);
    }
}

/**
 * Controlador de evento para detectar cambio en la selección de Trabajador.
 * @param {Event} event 
 */
function handleTrabajadorChange(event) {
    // Compara usando la constante exportada desde ui.js
    ui.toggleTrabajadorOtro(event.target.value === OPCION_OTRO);
}

/**
 * Controlador de evento para procesar el registro de un movimiento.
 * @param {Event} event 
 */
async function handleMovementSubmit(event) {
    event.preventDefault();
    
    // Obtener los datos listos desde la interfaz
    const movimiento = ui.getFormData();
    
    // Validar el objeto movimiento
    if (!ui.validateForm(movimiento)) {
        ui.mostrarMensaje("Por favor, completa todos los campos requeridos correctamente.", "warning");
        return;
    }
    
    ui.showLoader();
    
    try {
        // Enviar a Firestore
        await registrarMovimiento(movimiento);
        
        ui.mostrarMensaje("Movimiento registrado con éxito.", "success");
        
        // Limpiar formulario tras éxito
        ui.resetForm();
    } catch (error) {
        console.error("Excepción al guardar movimiento:", error);
        ui.mostrarMensaje(`Error al guardar en base de datos: ${error.message || error}`, "error");
    } finally {
        ui.hideLoader();
    }
}
