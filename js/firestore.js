import { db } from "./firebase.js";
import { 
    collection, 
    addDoc, 
    query, 
    orderBy, 
    serverTimestamp,
    onSnapshot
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
