/**
 * app.js
 * Coordinador principal de la aplicación (Controlador).
 * Coordina el flujo entre la interfaz (ui.js) y la base de datos (firestore.js).
 */

import { registrarMovimiento, registrarDevolucion, actualizarMovimiento, suscribirAMovimientos } from "./firestore.js";
import { ui, elements, OPCION_OTRO } from "./ui.js";

// Variable para controlar la única suscripción activa del sistema
let desuscripcionMovimientos = null;

// Memoria local caché de movimientos sincronizados (evita lecturas adicionales a Firestore)
let listadoMovimientos = [];

// Movimiento seleccionado en el modal de detalle (referencia para devoluciones)
let movimientoSeleccionado = null;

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
    if (elements.btnModalCloseX) {
        elements.btnModalCloseX.addEventListener("click", solicitarCierreDetalle);
    }
    if (elements.modalOverlay) {
        elements.modalOverlay.addEventListener("click", solicitarCierreDetalle);
    }

    // Escuchar solicitud de devolución y confirmación
    if (elements.modalFooter) {
        elements.modalFooter.addEventListener("click", handleAccionModal);
    }
    if (elements.btnSeguirEditando) {
        elements.btnSeguirEditando.addEventListener("click", () => ui.cerrarConfirmacionSalidaEdicion());
    }
    if (elements.btnDescartarCambios) {
        elements.btnDescartarCambios.addEventListener("click", () => {
            ui.cerrarModal();
            movimientoSeleccionado = null;
        });
    }
    if (elements.modalConfirmacionSalidaEdicionOverlay) {
        elements.modalConfirmacionSalidaEdicionOverlay.addEventListener("click", () => ui.cerrarConfirmacionSalidaEdicion());
    }
    if (elements.btnConfirmacionCancelar) {
        elements.btnConfirmacionCancelar.addEventListener("click", () => ui.cerrarConfirmacionDevolucion());
    }
    if (elements.btnConfirmacionConfirmar) {
        elements.btnConfirmacionConfirmar.addEventListener("click", handleConfirmarDevolucion);
    }
    if (elements.modalConfirmacionOverlay) {
        elements.modalConfirmacionOverlay.addEventListener("click", () => ui.cerrarConfirmacionDevolucion());
    }

    // Escuchar la tecla Escape para cerrar modales
    document.addEventListener("keydown", handleKeyDown);
}

/** Resuelve las acciones del footer que la UI renderiza para cada estado. */
function handleAccionModal(event) {
    const accion = event.target.closest("[data-modal-action]")?.dataset.modalAction;
    if (!accion) return;

    switch (accion) {
        case "registrar-devolucion": handleRegistrarDevolucionClick(); break;
        case "editar": handleEditarMovimiento(); break;
        case "guardar-cambios": handleGuardarCambios(); break;
        case "cancelar-edicion": handleCancelarEdicion(); break;
        case "cerrar": solicitarCierreDetalle(); break;
    }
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

            if (movimientoSeleccionado) {
                const movimientoActualizado = movimientos.find(mov => mov.id === movimientoSeleccionado.id);
                if (movimientoActualizado) {
                    movimientoSeleccionado = movimientoActualizado;
                    ui.sincronizarDetalleMovimiento(movimientoSeleccionado);
                }
            }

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
            movimientoSeleccionado = movimiento;
            ui.mostrarDetalleMovimiento(movimiento);
        }
    }
}

/**
 * Abre la confirmación antes de registrar una devolución.
 */
function handleRegistrarDevolucionClick() {
    ui.abrirConfirmacionDevolucion();
}

/** Solicita confirmación si cerrar el modal descartaría cambios locales. */
function solicitarCierreDetalle() {
    if (ui.solicitarCierreModal()) {
        movimientoSeleccionado = null;
    }
}

/**
 * Cambia el modal de detalle al modo edición.
 */
function handleEditarMovimiento() {
    if (!movimientoSeleccionado) return;
    ui.iniciarEdicion(movimientoSeleccionado);
}

/**
 * Descarta los cambios locales y restaura el detalle original.
 */
function handleCancelarEdicion() {
    if (!movimientoSeleccionado) return;
    ui.cancelarEdicion(movimientoSeleccionado);
}

/**
 * Valida los datos de edición y solicita su actualización a Firestore.
 */
async function handleGuardarCambios() {
    if (!movimientoSeleccionado?.id) {
        ui.mostrarMensaje("No se pudo identificar el movimiento.", "error");
        return;
    }

    const resultado = ui.obtenerDatosEdicion(movimientoSeleccionado);
    if (!resultado.valido) {
        ui.mostrarMensaje("Por favor, completa los campos obligatorios y registra una cantidad mayor que cero.", "warning");
        return;
    }

    try {
        await actualizarMovimiento(movimientoSeleccionado.id, resultado.datos);
        Object.assign(movimientoSeleccionado, resultado.datos);
        ui.cancelarEdicion(movimientoSeleccionado);
        ui.mostrarMensaje("Movimiento actualizado con éxito.", "success");
    } catch (error) {
        console.error("Excepción al actualizar movimiento:", error);
        ui.mostrarMensaje(`Error al actualizar movimiento: ${error.message || error}`, "error");
    }
}

/**
 * Punto de entrada para confirmar el registro de devolución.
 */
async function handleConfirmarDevolucion() {
    if (!movimientoSeleccionado?.id) {
        ui.mostrarMensaje("No se pudo identificar el movimiento.", "error");
        return;
    }

    try {
        await registrarDevolucion(movimientoSeleccionado.id);
        solicitarCierreDetalle();
        movimientoSeleccionado = null;
        ui.mostrarMensaje("Devolución registrada con éxito.", "success");
    } catch (error) {
        console.error("Excepción al registrar devolución:", error);
        ui.mostrarMensaje(`Error al registrar devolución: ${error.message || error}`, "error");
        ui.cerrarConfirmacionDevolucion();
    }
}

/**
 * Escucha pulsaciones de teclado globales para cerrar modales al presionar ESC.
 * @param {KeyboardEvent} event 
 */
function handleKeyDown(event) {
    if (event.key === "Escape") {
        if (elements.modalConfirmacionSalidaEdicion?.classList.contains("active")) {
            ui.cerrarConfirmacionSalidaEdicion();
            return;
        }
        if (elements.modalConfirmacionDevolucion?.classList.contains("active")) {
            ui.cerrarConfirmacionDevolucion();
            return;
        }
        solicitarCierreDetalle();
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
