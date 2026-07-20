/**
 * app.js
 * Coordinador principal de la aplicación (Controlador).
 * Coordina el flujo entre la interfaz (ui.js) y la base de datos (firestore.js).
 */

import { registrarMovimiento, suscribirAMovimientos } from "./firestore.js";
import { ui, elements, OPCION_OTRO } from "./ui.js";

// Variable para controlar la única suscripción activa del sistema
let desuscripcionMovimientos = null;

// Memoria local caché de movimientos sincronizados (evita lecturas adicionales a Firestore)
let listadoMovimientos = [];

// Inicialización de la aplicación
document.addEventListener("DOMContentLoaded", () => {
    initEventListeners();
    inicializarSuscripcionMovimientos();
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

    // Escuchar clics en la tabla (delegación de eventos para el botón "Ver")
    if (elements.tableBody) {
        elements.tableBody.addEventListener("click", handleTableClick);
    }

    // Escuchar cierres del modal (botón Cerrar, botón X, clic en fondo overlay)
    if (elements.btnModalClose) {
        elements.btnModalClose.addEventListener("click", () => ui.cerrarModal());
    }
    if (elements.btnModalCloseX) {
        elements.btnModalCloseX.addEventListener("click", () => ui.cerrarModal());
    }
    if (elements.modalOverlay) {
        elements.modalOverlay.addEventListener("click", () => ui.cerrarModal());
    }

    // Escuchar la tecla Escape para cerrar el modal
    document.addEventListener("keydown", handleKeyDown);
}

/**
 * Inicializa la suscripción en tiempo real de Firestore para la bitácora.
 */
function inicializarSuscripcionMovimientos() {
    if (desuscripcionMovimientos) {
        desuscripcionMovimientos();
        desuscripcionMovimientos = null;
    }

    ui.mostrarEstadoCargando();

    // Establecer la suscripción
    desuscripcionMovimientos = suscribirAMovimientos(
        (movimientos) => {
            // Guardar localmente los movimientos para consultas de detalles (sin hits extras a Firebase)
            listadoMovimientos = movimientos;

            if (movimientos.length === 0) {
                ui.mostrarEstadoVacio();
            } else {
                ui.renderizarTabla(movimientos);
            }
        },
        (error) => {
            console.error("Excepción en tiempo real de Firestore:", error);
            ui.mostrarMensaje("Ocurrió un error al sincronizar la bitácora de movimientos.", "error");
        }
    );
}

/**
 * Controlador de evento para detectar cambio en la selección de Trabajador.
 */
function handleTrabajadorChange(event) {
    ui.toggleTrabajadorOtro(event.target.value === OPCION_OTRO);
}

/**
 * Controlador de evento para capturar clics en la tabla y resolver acciones sobre los renglones.
 * @param {Event} event 
 */
function handleTableClick(event) {
    const target = event.target;
    
    // Comprobar si el clic proviene del botón de acción "Ver"
    if (target.classList.contains("btn-action-ver")) {
        const idMovimiento = target.dataset.id;
        const movimiento = listadoMovimientos.find(m => m.id === idMovimiento);
        
        if (movimiento) {
            ui.mostrarDetalleMovimiento(movimiento);
        }
    }
}

/**
 * Escucha pulsaciones de teclado globales para cerrar el modal al presionar ESC.
 * @param {KeyboardEvent} event 
 */
function handleKeyDown(event) {
    if (event.key === "Escape") {
        ui.cerrarModal();
    }
}

/**
 * Controlador de evento para procesar el registro de un movimiento.
 */
async function handleMovementSubmit(event) {
    event.preventDefault();
    
    const movimiento = ui.getFormData();
    
    if (!ui.validateForm(movimiento)) {
        ui.mostrarMensaje("Por favor, completa todos los campos requeridos correctamente.", "warning");
        return;
    }
    
    ui.showLoader();
    
    try {
        await registrarMovimiento(movimiento);
        ui.mostrarMensaje("Movimiento registrado con éxito.", "success");
        ui.resetForm();
    } catch (error) {
        console.error("Excepción al guardar movimiento:", error);
        ui.mostrarMensaje(`Error al guardar en base de datos: ${error.message || error}`, "error");
    } finally {
        ui.hideLoader();
    }
}
