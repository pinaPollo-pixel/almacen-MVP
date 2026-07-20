import { db } from "./firebase.js";
import { 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    orderBy, 
    serverTimestamp 
} from "firebase/firestore";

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
 * Obtiene la lista de movimientos desde Firestore ordenados por fecha de creación.
 * @returns {Promise<Array>} Lista de movimientos.
 */
export async function obtenerMovimientos() {
    const q = query(collectionRef, orderBy("creadoEn", "desc"));
    const querySnapshot = await getDocs(q);
    
    const movimientos = [];
    querySnapshot.forEach((doc) => {
        movimientos.push({
            id: doc.id,
            ...doc.data()
        });
    });
    
    return movimientos;
}
