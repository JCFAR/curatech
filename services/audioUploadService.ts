
import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

/**
 * Sube un archivo de audio a Firebase Storage.
 * @param audioBlob El archivo de audio como un Blob.
 * @param userId El ID del usuario que sube el audio para organizar el almacenamiento.
 * @returns Un objeto con la URL de descarga y la ruta de almacenamiento.
 */
export const uploadAudio = async (audioBlob: Blob, userId: string): Promise<{ downloadURL: string; storagePath: string }> => {
    if (!userId) {
        throw new Error("El ID de usuario es necesario para subir el audio.");
    }

    const audioId = uuidv4();
    const storagePath = `audio/${userId}/${audioId}.webm`;
    const storageRef = ref(storage, storagePath);

    try {
        const snapshot = await uploadBytes(storageRef, audioBlob);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        console.log('Audio subido a Firebase Storage:', downloadURL);
        return { downloadURL, storagePath };

    } catch (error) {
        console.error('Error al subir el audio a Firebase Storage:', error);
        throw new Error('No se pudo subir el audio.');
    }
};
