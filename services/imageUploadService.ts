
import { storage } from './firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

/**
 * Sube una imagen en formato base64 a Firebase Storage.
 * @param base64Image La imagen codificada en base64.
 * @param userId El ID del usuario que sube la imagen para organizar el almacenamiento.
 * @returns Un objeto con la URL de descarga y la ruta de almacenamiento.
 */
export const uploadImage = async (base64Image: string, userId: string): Promise<{ downloadURL: string; storagePath: string }> => {
    if (!userId) {
        throw new Error("El ID de usuario es necesario para subir la imagen.");
    }

    const imageId = uuidv4();
    const storagePath = `wounds/${userId}/${imageId}.jpg`;
    const storageRef = ref(storage, storagePath);

    try {
        const snapshot = await uploadString(storageRef, `data:image/jpeg;base64,${base64Image}`, 'data_url');
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        console.log('Imagen subida a Firebase Storage:', downloadURL);
        return { downloadURL, storagePath };

    } catch (error) {
        console.error('Error al subir la imagen a Firebase Storage:', error);
        throw new Error('No se pudo subir la imagen.');
    }
};
