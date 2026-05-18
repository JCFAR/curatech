
import { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, query, onSnapshot, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

/**
 * Elimina recursivamente todos los campos `null` y `undefined` de un objeto o array.
 * Firestore rechaza silenciosamente los campos null dentro de arrays anidados.
 */
function deepClean<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map(deepClean).filter(item => item !== null && item !== undefined) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (value === null || value === undefined) continue;
      cleaned[key] = deepClean(value);
    }
    return cleaned as T;
  }
  return obj;
}

const useFirestore = <T,>(path: string) => {
  const { currentUser } = useAuth();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser || !path) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const collectionRef = collection(db, path);
    const q = query(collectionRef);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents: T[] = [];
      querySnapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() } as T);
      });
      setData(documents);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError("No se pudieron cargar los datos.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [path, currentUser]);

  const addDocument = async (document: Omit<T, 'id'>) => {
    if (!currentUser || !path) throw new Error("No hay un usuario autenticado o la ruta no es válida.");
    return await addDoc(collection(db, path), document);
  };

  const updateDocument = async (id: string, document: Partial<T>) => {
    if (!path) throw new Error("La ruta no es válida.");
    const docRef = doc(db, path, id);

    // Limpieza profunda: elimina null y undefined en todos los niveles
    // (Firestore rechaza null dentro de arrays anidados)
    const cleanedDocument = deepClean(document) as Record<string, unknown>;

    return await updateDoc(docRef, cleanedDocument);
  };

  const deleteDocument = async (id: string) => {
    if (!path) throw new Error("La ruta no es válida.");
    const docRef = doc(db, path, id);
    return await deleteDoc(docRef);
  };

  return { data, loading, error, addDocument, updateDocument, deleteDocument };
};

export default useFirestore;
