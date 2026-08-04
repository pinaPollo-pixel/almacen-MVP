import { db } from "./firebase.js";
import { 
    collection, 
    addDoc, 
    query, 
    orderBy, 
    serverTimestamp,
    onSnapshot,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const collectionRef = collection(db, "movimientos");

/**
 * Registra un nuevo movimiento en la colección "movimientos" de Firestore.
 * @param {Object} movimiento - Datos del movimiento.
 * @returns {Promise<Object>} Referencia del documento creado.
 */
export async function registrarMovimiento(movimiento) {
    const docData = {
        ...movimiento,
        creadoEn: serverTimestamp()
    };
    return await addDoc(collectionRef, docData);
}

/**
 * Registra la devolución de un movimiento existente actualizando únicamente los campos permitidos.
 * @param {string} idMovimiento - ID del documento en Firestore.
 * @returns {Promise<void>}
 */
export async function registrarDevolucion(idMovimiento) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const fechaDevolucion = `${year}-${month}-${day}`;

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const horaDevolucion = `${hours}:${minutes}`;

    const docRef = doc(db, "movimientos", idMovimiento);

    await updateDoc(docRef, {
        estado: "Devuelto",
        fechaDevolucion,
        horaDevolucion,
        devueltoPor: {
            uid: "temporal",
            nombre: "Administrador"
        }
    });
}

/**
 * Actualiza los campos editables de un movimiento sin modificar su identidad ni sus datos protegidos.
 * @param {string} idMovimiento - ID del documento en Firestore.
 * @param {Object} datos - Campos previamente validados por la interfaz.
 * @returns {Promise<void>}
 */
export async function actualizarMovimiento(idMovimiento, datos) {
    const now = new Date();
    const fecha = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const camposEditables = {
        usoMaterial: datos.usoMaterial,
        observaciones: datos.observaciones
    };

    ["trabajador", "cantidad", "unidad", "destinoTransferencia"].forEach((campo) => {
        if (Object.hasOwn(datos, campo)) {
            camposEditables[campo] = datos[campo];
        }
    });

    await updateDoc(doc(db, "movimientos", idMovimiento), {
        ...camposEditables,
        ultimaEdicion: {
            fecha,
            hora,
            usuario: {
                uid: "temporal",
                nombre: "Administrador"
            }
        }
    });
}

/**
 * Establece una escucha en tiempo real de la colección de movimientos.
 * @param {Function} alRecibirDatos - Callback ejecutado con la lista actualizada de movimientos.
 * @param {Function} alRecibirError - Callback opcional ejecutado al fallar la escucha.
 * @returns {Function} Función para cancelar la suscripción (unsubscribe).
 */
export function suscribirAMovimientos(alRecibirDatos, alRecibirError) {
    const q = query(collectionRef, orderBy("creadoEn", "desc"));
    
    return onSnapshot(q, (querySnapshot) => {
        const movimientos = [];
        querySnapshot.forEach((doc) => {
            // Ignorar documentos que se están escribiendo localmente y aún no tienen fecha de creación en el servidor,
            // o permitir que pasen (los valores de fecha se controlan en el renderizado).
            // Mapeamos los datos del documento incluyendo el ID.
            movimientos.push({
                id: doc.id,
                ...doc.data()
            });
        });
        alRecibirDatos(movimientos);
    }, (error) => {
        if (alRecibirError) {
            alRecibirError(error);
        }
    });
}
