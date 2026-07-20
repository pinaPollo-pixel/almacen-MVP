/**
 * ui.js
 * Controlador de Interfaz de Usuario (UI).
 * Encargado de manipular el DOM, obtener valores del formulario y gestionar alertas.
 */

// Constante para evitar valores mágicos en la opción "Otro..."
export const OPCION_OTRO = "__otro__";

// Elementos de la interfaz de uso frecuente
export const elements = {
    mainContent: document.getElementById('main-content'),
    authStatus: document.getElementById('auth-status'),
    movementForm: document.getElementById('movement-form'),
    selectTrabajador: document.getElementById('select-trabajador'),
    inputTrabajadorOtro: document.getElementById('input-trabajador-otro'),
    groupTrabajadorOtro: document.getElementById('group-trabajador-otro'),
    inputProducto: document.getElementById('input-producto'),
    inputCantidad: document.getElementById('input-cantidad'),
    selectUnidad: document.getElementById('select-unidad'),
    selectMovimiento: document.getElementById('select-movimiento'),
    textareaUsoMaterial: document.getElementById('textarea-uso-material'),
    textareaObservaciones: document.getElementById('textarea-observaciones'),
    btnRegistrar: document.getElementById('btn-registrar')
};

// Funciones para gestionar el estado visual del MVP
export const ui = {
    /**
     * Obtiene y estructura todos los datos del formulario junto con metadatos de tiempo y estado.
     * @returns {Object} Datos del movimiento listos para ser guardados.
     */
    getFormData() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const fecha = `${year}-${month}-${day}`;
        
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const hora = `${hours}:${minutes}`;

        // Obtener el valor del trabajador usando la constante
        const selectTrabajadorVal = elements.selectTrabajador ? elements.selectTrabajador.value : "";
        const trabajador = selectTrabajadorVal === OPCION_OTRO 
            ? (elements.inputTrabajadorOtro ? elements.inputTrabajadorOtro.value.trim() : "") 
            : selectTrabajadorVal;

        const movimientoTipo = elements.selectMovimiento ? elements.selectMovimiento.value : "";

        return {
            fecha,
            hora,
            registradoPor: "Usuario Local", // Se obtendrá mediante login en versiones futuras
            trabajador,
            producto: elements.inputProducto ? elements.inputProducto.value.trim() : "",
            cantidad: elements.inputCantidad ? parseFloat(elements.inputCantidad.value) : NaN,
            unidad: elements.selectUnidad ? elements.selectUnidad.value : "",
            movimiento: movimientoTipo,
            estado: determinarEstado(movimientoTipo),
            usoMaterial: elements.textareaUsoMaterial ? elements.textareaUsoMaterial.value.trim() : "",
            observaciones: elements.textareaObservaciones ? elements.textareaObservaciones.value.trim() : "",
            fechaDevolucion: null,
            horaDevolucion: null,
            firmaTrabajador: null
        };
    },

    /**
     * Valida que los campos obligatorios del formulario no estén vacíos o inválidos.
     * @param {Object} data - Datos a validar.
     * @returns {boolean} True si es válido, de lo contrario False.
     */
    validateForm(data) {
        // Validar campos obligatorios del flujo del negocio
        if (!data.trabajador || 
            !data.producto || 
            isNaN(data.cantidad) || 
            data.cantidad <= 0 || 
            !data.unidad || 
            !data.movimiento || 
            !data.usoMaterial) {
            return false;
        }
        return true;
    },

    /**
     * Limpia los campos del formulario.
     */
    resetForm() {
        if (elements.movementForm) {
            elements.movementForm.reset();
            this.toggleTrabajadorOtro(false); // Ocultar el campo manual al resetear
        }
    },

    /**
     * Muestra u oculta el campo de texto para capturar un trabajador manual (Otro...).
     * @param {boolean} mostrar - Indica si se debe mostrar.
     */
    toggleTrabajadorOtro(mostrar) {
        if (elements.groupTrabajadorOtro) {
            elements.groupTrabajadorOtro.style.display = mostrar ? 'block' : 'none';
        }
        if (elements.inputTrabajadorOtro) {
            // Nota: Se elimina la modificación dinámica del atributo 'required'.
            // Toda la lógica de validación ahora recae en validateForm(data).
            if (!mostrar) {
                elements.inputTrabajadorOtro.value = '';
            }
        }
    },

    /**
     * Deshabilita el botón de registro e indica visualmente el estado de carga.
     */
    showLoader() {
        if (elements.btnRegistrar) {
            elements.btnRegistrar.disabled = true;
            elements.btnRegistrar.style.opacity = '0.7';
            const spanText = elements.btnRegistrar.querySelector('span');
            if (spanText) {
                spanText.textContent = 'Registrando...';
            }
        }
    },

    /**
     * Habilita de nuevo el botón de registro y restaura su texto original.
     */
    hideLoader() {
        if (elements.btnRegistrar) {
            elements.btnRegistrar.disabled = false;
            elements.btnRegistrar.style.opacity = '1';
            const spanText = elements.btnRegistrar.querySelector('span');
            if (spanText) {
                spanText.textContent = 'Registrar movimiento';
            }
        }
    },

    /**
     * Muestra un mensaje al usuario (abstracción para evitar sobreingeniería).
     * @param {string} mensaje - Mensaje a mostrar.
     * @param {'success'|'error'|'warning'|'info'} tipo - Categoría del mensaje.
     */
    mostrarMensaje(mensaje, tipo = 'info') {
        // Implementación sencilla mediante alert() para fácil personalización futura
        alert(`[${tipo.toUpperCase()}] ${mensaje}`);
    }
};

/**
 * Determina el estado del movimiento según su tipo.
 * @param {string} movimientoTipo - Tipo de movimiento.
 * @returns {string} Estado de negocio correspondiente.
 */
function determinarEstado(movimientoTipo) {
    if (movimientoTipo === "Salida") {
        return "Pendiente de devolución";
    }
    if (movimientoTipo === "Devolución") {
        return "Devuelto";
    }
    return "Registrado"; // Entrada, Transferencia, Ajuste, Baja
}
