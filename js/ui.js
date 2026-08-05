/**
 * ui.js
 * Controlador de Interfaz de Usuario (UI).
 * Encargado de manipular el DOM, obtener valores del formulario y gestionar alertas/modales.
 */

// Constante para evitar valores mágicos en la opción "Otro..."
export const OPCION_OTRO = "__otro__";
export const ESTADOS_MODAL = Object.freeze({
    LECTURA: "lectura",
    EDICION: "edicion"
});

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
    btnRegistrar: document.getElementById('btn-registrar'),
    tableBody: document.getElementById('table-body'),
    
    // Elementos del Modal
    modalDetalle: document.getElementById('modal-detalle'),
    modalOverlay: document.getElementById('modal-overlay'),
    btnModalCloseX: document.getElementById('btn-modal-close-x'),
    modalBodyContent: document.getElementById('modal-body-content'),
    modalFooter: document.getElementById('modal-footer-actions'),
    modalDetalleTitulo: document.getElementById('modal-detalle-titulo'),

    // Confirmación de salida con cambios sin guardar
    modalConfirmacionSalidaEdicion: document.getElementById('modal-confirmacion-salida-edicion'),
    modalConfirmacionSalidaEdicionOverlay: document.getElementById('modal-confirmacion-salida-edicion-overlay'),
    btnSeguirEditando: document.getElementById('btn-seguir-editando'),
    btnDescartarCambios: document.getElementById('btn-descartar-cambios'),

    // Modal de confirmación (devolución)
    modalConfirmacionDevolucion: document.getElementById('modal-confirmacion-devolucion'),
    modalConfirmacionOverlay: document.getElementById('modal-confirmacion-overlay'),
    btnConfirmacionCancelar: document.getElementById('btn-confirmacion-cancelar'),
    btnConfirmacionConfirmar: document.getElementById('btn-confirmacion-confirmar')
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
            registradoPor: {
                uid: "temporal",
                nombre: "Administrador"
            },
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
     * Muestra un mensaje al usuario.
     * @param {string} mensaje - Mensaje a mostrar.
     * @param {'success'|'error'|'warning'|'info'} tipo - Categoría del mensaje.
     */
    mostrarMensaje(mensaje, tipo = 'info') {
        alert(`[${tipo.toUpperCase()}] ${mensaje}`);
    },

    /**
     * Muestra el estado cargando en el cuerpo de la tabla.
     */
    mostrarEstadoCargando() {
        if (elements.tableBody) {
            elements.tableBody.innerHTML = `
                <tr class="status-row">
                    <td colspan="9" style="text-align: center; padding: 4rem 2rem; color: var(--text-secondary);">
                        Cargando movimientos...
                    </td>
                </tr>
            `;
        }
    },

    /**
     * Muestra el estado vacío en el cuerpo de la tabla.
     */
    mostrarEstadoVacio() {
        if (elements.tableBody) {
            elements.tableBody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="9">
                        <div class="empty-state">
                            <h3>No hay movimientos registrados</h3>
                            <p>Los movimientos del almacén aparecerán en esta tabla una vez que sean registrados.</p>
                        </div>
                    </td>
                </tr>
            `;
        }
    },

    /**
     * Renderiza la lista de documentos de movimientos en la tabla.
     * @param {Array<Object>} movimientos - Array de objetos de movimientos.
     */
    renderizarTabla(movimientos) {
        if (!elements.tableBody) return;

        let html = "";
        movimientos.forEach(mov => {
            const badgeMovimiento = obtenerBadgeMovimiento(mov.movimiento);
            const badgeEstado = obtenerBadgeEstado(mov.estado);

            html += `
                <tr>
                    <td>${escapeHTML(mov.fecha)}</td>
                    <td>${escapeHTML(mov.hora)}</td>
                    <td>${escapeHTML(mov.trabajador)}</td>
                    <td>${escapeHTML(mov.producto)}</td>
                    <td>${mov.cantidad}</td>
                    <td>${escapeHTML(mov.unidad)}</td>
                    <td><span class="badge ${badgeMovimiento}">${escapeHTML(mov.movimiento)}</span></td>
                    <td><span class="badge ${badgeEstado}">${escapeHTML(mov.estado)}</span></td>
                    <td>
                        <button type="button" class="btn-action-ver" data-id="${mov.id}">
                            👁 Ver
                        </button>
                    </td>
                </tr>
            `;
        });

        elements.tableBody.innerHTML = html;
    },

    /**
     * Abre el modal agregando la clase activa.
     */
    abrirModal() {
        if (elements.modalDetalle) {
            elements.modalDetalle.classList.add('active');
        }
    },

    /**
     * Cierra el modal removiendo la clase activa.
     */
    cerrarModal() {
        this.cerrarConfirmacionDevolucion();
        this.cerrarConfirmacionSalidaEdicion();
        if (elements.modalDetalle) {
            elements.modalDetalle.classList.remove('active');
        }
    },

    /**
     * Abre el modal de confirmación para registrar devolución.
     */
    abrirConfirmacionDevolucion() {
        if (elements.modalConfirmacionDevolucion) {
            elements.modalConfirmacionDevolucion.classList.add('active');
        }
    },

    /**
     * Cierra el modal de confirmación para registrar devolución.
     */
    cerrarConfirmacionDevolucion() {
        if (elements.modalConfirmacionDevolucion) {
            elements.modalConfirmacionDevolucion.classList.remove('active');
        }
    },

    abrirConfirmacionSalidaEdicion() {
        elements.modalConfirmacionSalidaEdicion?.classList.add('active');
    },

    cerrarConfirmacionSalidaEdicion() {
        elements.modalConfirmacionSalidaEdicion?.classList.remove('active');
    },

    /**
     * Solicita cerrar el detalle. Solo pide confirmación cuando existen cambios locales.
     * @returns {boolean} True cuando el modal puede cerrarse inmediatamente.
     */
    solicitarCierreModal() {
        if (this.tieneCambiosSinGuardar()) {
            this.abrirConfirmacionSalidaEdicion();
            return false;
        }
        this.cerrarModal();
        return true;
    },

    establecerEstadoModal(estado) {
        if (!Object.values(ESTADOS_MODAL).includes(estado)) {
            throw new Error(`Estado de modal no vÃ¡lido: ${estado}`);
        }
        this.estadoModal = estado;
    },

    /**
     * Inyecta la información del movimiento seleccionado y abre el modal.
     * @param {Object} mov - Objeto del movimiento.
     */
    mostrarDetalleMovimiento(mov) {
        this.establecerEstadoModal(ESTADOS_MODAL.LECTURA);
        this.datosOriginalesEdicion = null;
        this.movimientoMostrado = mov;
        this.renderizarDetalleMovimiento(mov);
        this.abrirModal();
    },

    /**
     * Cambia el mismo modal a modo edición.
     * @param {Object} mov - Objeto del movimiento.
     */
    iniciarEdicion(mov) {
        this.establecerEstadoModal(ESTADOS_MODAL.EDICION);
        this.datosOriginalesEdicion = this.crearBorradorEdicion(mov);
        this.movimientoMostrado = mov;
        this.renderizarDetalleMovimiento(mov);
    },

    /**
     * Restaura el modo lectura sin persistir cambios.
     * @param {Object} mov - Objeto original del movimiento.
     */
    cancelarEdicion(mov) {
        this.establecerEstadoModal(ESTADOS_MODAL.LECTURA);
        this.datosOriginalesEdicion = null;
        this.movimientoMostrado = mov;
        this.renderizarDetalleMovimiento(mov);
    },

    /**
     * Refresca el detalle abierto con la actualización recibida en tiempo real.
     * @param {Object} mov - Versión actualizada del movimiento.
     */
    sincronizarDetalleMovimiento(mov) {
        this.movimientoMostrado = mov;
        if (this.estadoModal === ESTADOS_MODAL.LECTURA && elements.modalDetalle?.classList.contains("active")) {
            this.renderizarDetalleMovimiento(mov);
        }
    },

    crearBorradorEdicion(mov) {
        const borrador = {
            usoMaterial: mov.usoMaterial || "",
            observaciones: mov.observaciones || ""
        };

        if (mov.estado !== "Devuelto") {
            borrador.trabajador = mov.trabajador || "";
            borrador.cantidad = String(mov.cantidad ?? "");
            borrador.unidad = mov.unidad || "";
            if (mov.movimiento === "Transferencia") {
                borrador.destinoTransferencia = mov.destinoTransferencia || "";
            }
        }
        return borrador;
    },

    tieneCambiosSinGuardar() {
        if (this.estadoModal !== ESTADOS_MODAL.EDICION || !this.datosOriginalesEdicion || !elements.modalBodyContent) return false;

        const valor = (selector) => elements.modalBodyContent.querySelector(selector)?.value.trim() || "";
        const actual = {
            usoMaterial: valor('#edit-uso-material'),
            observaciones: valor('#edit-observaciones')
        };

        if (Object.hasOwn(this.datosOriginalesEdicion, 'trabajador')) {
            actual.trabajador = valor('#edit-trabajador');
            actual.cantidad = valor('#edit-cantidad');
            actual.unidad = elements.modalBodyContent.querySelector('#edit-unidad')?.value || "";
        }
        if (Object.hasOwn(this.datosOriginalesEdicion, 'destinoTransferencia')) {
            actual.destinoTransferencia = valor('#edit-destino-transferencia');
        }
        return Object.keys(this.datosOriginalesEdicion)
            .some((campo) => actual[campo] !== this.datosOriginalesEdicion[campo]);
    },

    /**
     * Obtiene y valida exclusivamente los campos permitidos durante la edición.
     * @param {Object} mov - Objeto del movimiento.
     * @returns {{valido: boolean, datos?: Object}}
     */
    obtenerDatosEdicion(mov) {
        const usoMaterial = elements.modalBodyContent.querySelector('#edit-uso-material')?.value.trim() || "";
        const observaciones = elements.modalBodyContent.querySelector('#edit-observaciones')?.value.trim() || "";

        if (!usoMaterial) return { valido: false };

        const datos = { usoMaterial, observaciones };

        if (mov.estado !== "Devuelto") {
            const trabajador = elements.modalBodyContent.querySelector('#edit-trabajador')?.value.trim() || "";
            const cantidad = parseFloat(elements.modalBodyContent.querySelector('#edit-cantidad')?.value);
            const unidad = elements.modalBodyContent.querySelector('#edit-unidad')?.value || "";

            if (!trabajador || Number.isNaN(cantidad) || cantidad <= 0 || !unidad) {
                return { valido: false };
            }

            datos.trabajador = trabajador;
            datos.cantidad = cantidad;
            datos.unidad = unidad;

            if (mov.movimiento === "Transferencia") {
                datos.destinoTransferencia = elements.modalBodyContent.querySelector('#edit-destino-transferencia')?.value.trim() || "";
            }
        }

        return { valido: true, datos };
    },

    /**
     * Renderiza el detalle en modo lectura o edición, sin cambiar de ventana.
     * @param {Object} mov - Objeto del movimiento.
     */
    renderizarDetalleMovimiento(mov) {
        if (!elements.modalBodyContent) return;

        const posicionScroll = elements.modalBodyContent.scrollTop;
        const fallback = (val) => (val === null || val === undefined || String(val).trim() === "") ? "No registrado" : val;
        const registradoPor = mov.registradoPor?.nombre || "No registrado";
        const estaDevuelto = mov.estado === "Devuelto";
        const enEdicion = this.estadoModal === ESTADOS_MODAL.EDICION;
        const puedeEditarDatosGenerales = enEdicion && !estaDevuelto;
        const devueltoPor = estaDevuelto && mov.devueltoPor?.nombre ? mov.devueltoPor.nombre : "—";
        const estadoDevolucion = estaDevuelto ? "Devuelto" : "Pendiente de devolución";
        const badgeDevolucion = obtenerBadgeEstado(estadoDevolucion);
        const badgeMovimiento = obtenerBadgeMovimiento(mov.movimiento);
        const badgeEstado = obtenerBadgeEstado(mov.estado);
        const trabajador = puedeEditarDatosGenerales
            ? `<input class="detail-input" id="edit-trabajador" type="text" value="${escapeHTML(mov.trabajador || "")}" required>`
            : `<span class="detail-value">${escapeHTML(fallback(mov.trabajador))}</span>`;
        const cantidad = puedeEditarDatosGenerales
            ? `<input class="detail-input" id="edit-cantidad" type="number" min="0.01" step="any" value="${escapeHTML(fallback(mov.cantidad))}" required>`
            : `<span class="detail-value">${escapeHTML(fallback(mov.cantidad))}</span>`;
        const unidad = puedeEditarDatosGenerales
            ? `<select class="detail-input" id="edit-unidad" required>${crearOpcionesUnidad(mov.unidad)}</select>`
            : `<span class="detail-value">${escapeHTML(fallback(mov.unidad))}</span>`;
        const destinoTransferencia = mov.movimiento === "Transferencia"
            ? `<div class="detail-item full-width">
                    <span class="detail-label">Destino de la transferencia</span>
                    ${puedeEditarDatosGenerales
                        ? `<input class="detail-input" id="edit-destino-transferencia" type="text" value="${escapeHTML(mov.destinoTransferencia || "")}">`
                        : `<span class="detail-value">${escapeHTML(fallback(mov.destinoTransferencia))}</span>`}
               </div>`
            : "";
        const usoMaterial = enEdicion
            ? `<textarea class="detail-input detail-textarea" id="edit-uso-material" rows="2" required>${escapeHTML(mov.usoMaterial || "")}</textarea>`
            : `<span class="detail-value">${escapeHTML(fallback(mov.usoMaterial))}</span>`;
        const observaciones = enEdicion
            ? `<textarea class="detail-input detail-textarea" id="edit-observaciones" rows="2">${escapeHTML(mov.observaciones || "")}</textarea>`
            : `<span class="detail-value observaciones">${escapeHTML(fallback(mov.observaciones))}</span>`;

        elements.modalBodyContent.innerHTML = `
            <section class="detail-section" aria-labelledby="detalle-movimiento">
                <h4 class="detail-section-title" id="detalle-movimiento">Movimiento</h4>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Producto</span><span class="detail-value">${escapeHTML(fallback(mov.producto))}</span></div>
                    <div class="detail-item"><span class="detail-label">Trabajador</span>${trabajador}</div>
                    <div class="detail-item"><span class="detail-label">Cantidad</span>${cantidad}</div>
                    <div class="detail-item"><span class="detail-label">Unidad</span>${unidad}</div>
                    <div class="detail-item"><span class="detail-label">Movimiento</span><span class="detail-value"><span class="badge ${badgeMovimiento}">${escapeHTML(fallback(mov.movimiento))}</span></span></div>
                    <div class="detail-item"><span class="detail-label">Estado</span><span class="detail-value"><span class="badge ${badgeEstado}">${escapeHTML(fallback(mov.estado))}</span></span></div>
                    ${destinoTransferencia}
                    <div class="detail-item full-width"><span class="detail-label">Uso del material</span>${usoMaterial}</div>
                    <div class="detail-item full-width"><span class="detail-label">Observaciones</span>${observaciones}</div>
                </div>
            </section>

            <section class="detail-section" aria-labelledby="detalle-registro">
                <h4 class="detail-section-title" id="detalle-registro">Registro</h4>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Fecha</span><span class="detail-value">${escapeHTML(fallback(mov.fecha))}</span></div>
                    <div class="detail-item"><span class="detail-label">Hora</span><span class="detail-value">${escapeHTML(fallback(mov.hora))}</span></div>
                    <div class="detail-item full-width"><span class="detail-label">Registrado por</span><span class="detail-value">${escapeHTML(fallback(registradoPor))}</span></div>
                </div>
            </section>

            <section class="detail-section" aria-labelledby="detalle-devolucion">
                <h4 class="detail-section-title" id="detalle-devolucion">Devolución</h4>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Estado</span><span class="detail-value"><span class="badge ${badgeDevolucion}">${estadoDevolucion}</span></span></div>
                    <div class="detail-item"><span class="detail-label">Fecha devolución</span><span class="detail-value">${estaDevuelto ? escapeHTML(fallback(mov.fechaDevolucion)) : "—"}</span></div>
                    <div class="detail-item"><span class="detail-label">Hora devolución</span><span class="detail-value">${estaDevuelto ? escapeHTML(fallback(mov.horaDevolucion)) : "—"}</span></div>
                    <div class="detail-item"><span class="detail-label">Recibido por</span><span class="detail-value">${escapeHTML(devueltoPor)}</span></div>
                </div>
            </section>

            <!-- Secciones futuras: FIRMAS e HISTORIAL. -->
        `;
        elements.modalBodyContent.scrollTop = posicionScroll;

        if (elements.modalDetalleTitulo) {
            elements.modalDetalleTitulo.textContent = enEdicion ? "Editar movimiento" : "Detalle del movimiento";
        }
        this.renderizarFooter(mov);
    },

    /**
     * Muestra u oculta el botón "Registrar devolución" según el movimiento seleccionado.
     * @param {Object} mov - Objeto del movimiento.
     */
    renderizarFooter(mov) {
        if (!elements.modalFooter) return;

        const puedeEditar = ["Registrado", "Pendiente de devolución", "Devuelto"].includes(mov.estado);
        const esSalidaPendiente = mov.movimiento === "Salida"
            && mov.estado === "Pendiente de devolución";
        const enEdicion = this.estadoModal === ESTADOS_MODAL.EDICION;

        const acciones = enEdicion
            ? `
                <button type="button" class="btn btn-submit" data-modal-action="guardar-cambios">Guardar cambios</button>
                <button type="button" class="btn btn-secondary" data-modal-action="cancelar-edicion">Cancelar edición</button>
            `
            : `
                ${esSalidaPendiente ? '<button type="button" class="btn btn-devolucion" data-modal-action="registrar-devolucion">Registrar devolución</button>' : ''}
                ${puedeEditar ? '<button type="button" class="btn btn-secondary" data-modal-action="editar">✏ Editar</button>' : ''}
            `;

        elements.modalFooter.innerHTML = `${acciones}
            <button type="button" class="btn btn-secondary" data-modal-action="cerrar">Cerrar</button>`;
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

/**
 * Devuelve la clase del badge para el tipo de movimiento.
 * @param {string} movimientoTipo 
 * @returns {string} Clase CSS del badge.
 */
function obtenerBadgeMovimiento(movimientoTipo) {
    switch (movimientoTipo) {
        case "Entrada": return "badge-entrada";
        case "Salida": return "badge-salida";
        case "Devolución": return "badge-devolucion";
        case "Transferencia": return "badge-transferencia";
        case "Ajuste": return "badge-ajuste";
        case "Baja": return "badge-baja";
        default: return "";
    }
}

/**
 * Devuelve la clase del badge para el estado.
 * @param {string} estado 
 * @returns {string} Clase CSS del badge.
 */
function obtenerBadgeEstado(estado) {
    switch (estado) {
        case "Registrado": return "badge-registrado";
        case "Pendiente de devolución": return "badge-pendiente";
        case "Devuelto": return "badge-devuelto";
        case "Cancelado": return "badge-cancelado";
        default: return "";
    }
}

/**
 * Construye las opciones de unidad para el selector del modo edición.
 * @param {string} unidadSeleccionada - Unidad actual del movimiento.
 * @returns {string} Opciones HTML del selector.
 */
function crearOpcionesUnidad(unidadSeleccionada) {
    const unidades = ["Pieza", "Litro", "Mililitro", "Metro", "Kilogramo", "Caja", "Cubeta", "Costal", "Paquete", "Rollo", "Otro"];

    return unidades.map((unidad) => `
        <option value="${unidad}"${unidad === unidadSeleccionada ? " selected" : ""}>${unidad}</option>
    `).join("");
}

/**
 * Escapa HTML para prevenir vulnerabilidades de XSS al renderizar cadenas provistas por usuarios.
 * @param {string} str 
 * @returns {string} Cadena saneada.
 */
function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
