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

export async function registrarMovimiento(movimiento) {
    const docData = {
        ...movimiento,
        fecha: serverTimestamp()
    };
    const docRef = await addDoc(collectionRef, docData);
    return docRef.id;
}

export async function obtenerMovimientos() {
    const q = query(collectionRef, orderBy("fecha", "desc"));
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
