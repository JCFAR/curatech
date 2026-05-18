import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CameraIcon, UploadIcon } from './icons';
import Spinner from './Spinner';

interface CameraCaptureProps {
  onCapture: (imageBase64: string) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const cleanupStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startCamera = useCallback(async () => {
    setIsInitializing(true);
    setError(null);
    cleanupStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("La API de la cámara no está disponible en este navegador o dispositivo. Puede subir una foto desde su galería.");
        setIsInitializing(false);
        return;
    }

    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputDevices = devices.filter(device => device.kind === 'videoinput');
        if (videoInputDevices.length === 0) {
            setError("No se encontró ninguna cámara compatible en este dispositivo. Puede subir una foto desde su galería.");
            setIsInitializing(false);
            return;
        }
    } catch (err) {
        console.warn("No se pudieron enumerar los dispositivos, se procederá con getUserMedia de todas formas.", err);
    }

    const tryStream = (constraints: MediaStreamConstraints) => navigator.mediaDevices.getUserMedia(constraints);

    try {
        const mediaStream = await tryStream({ video: { facingMode: { exact: "environment" } } })
            .catch(() => {
                console.warn("Cámara trasera no encontrada, intentando con cámara frontal.");
                return tryStream({ video: { facingMode: "user" } });
            })
            .catch(() => {
                console.warn("Cámara frontal no encontrada, intentando con cualquier cámara disponible.");
                return tryStream({ video: true });
            });
        
        setStream(mediaStream);
        if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
        }
    } catch (err) {
        console.error("Error final al acceder a cualquier cámara:", err);
        let errorMessage = "No se pudo acceder a la cámara. Por favor, revise los permisos e inténtelo de nuevo.";
        if (err instanceof DOMException) {
            if (err.name === 'NotAllowedError') {
                errorMessage = "Permiso para acceder a la cámara denegado. Por favor, habilite los permisos en la configuración de su navegador para usar la cámara.";
            } else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') {
                errorMessage = "No se encontró ninguna cámara compatible en este dispositivo. Puede subir una foto desde su galería.";
            }
        }
        setError(errorMessage);
    } finally {
        setIsInitializing(false);
    }
  }, [cleanupStream]);

  useEffect(() => {
    startCamera();
    return () => {
      cleanupStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current && stream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(dataUrl.split(',')[1]);
      }
      cleanupStream();
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        if (canvasRef.current) {
          const canvas = canvasRef.current;
          const MAX_WIDTH = 1280;
          const MAX_HEIGHT = 1280;
          let { width, height } = img;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round(height * (MAX_WIDTH / width));
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round(width * (MAX_HEIGHT / height));
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            onCapture(dataUrl.split(',')[1]);
          }
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
    cleanupStream();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-2xl bg-gray-900 rounded-lg shadow-2xl overflow-hidden aspect-video flex items-center justify-center">
        {isInitializing && <Spinner text="Iniciando cámara..." />}
        {error && <div className="flex flex-col items-center justify-center text-white p-4">
            <p className="text-red-400 text-center mb-4">{error}</p>
        </div>}
        <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${isInitializing || error ? 'hidden' : ''}`} />
        <canvas ref={canvasRef} className="hidden" />
      </div>
      <div className="flex items-center justify-around w-full max-w-sm mt-6">
        <button onClick={onCancel} className="text-white font-semibold py-2 px-4 rounded-lg">
          Cancelar
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-white p-4 rounded-full hover:bg-gray-700 transition-colors"
          aria-label="Subir foto"
        >
          <UploadIcon />
          <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
        </button>
        <button
          onClick={handleCapture}
          disabled={!stream || isInitializing || !!error}
          className="bg-white text-primary-blue p-5 rounded-full shadow-lg ring-4 ring-white ring-opacity-50 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Tomar foto"
        >
          <CameraIcon />
        </button>
      </div>
      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-3 mt-4 text-xs max-w-lg rounded shadow-sm flex items-start">
        <svg className="h-5 w-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        <p>
          <strong>Importante para cálculo de área:</strong> Para que la IA mida los cm² con precisión real, coloque un objeto de referencia físico <strong>estéril</strong> (como una regla de papel desechable o el empaque de un apósito estándar) cerca de la herida. No use objetos contaminantes. Sin esto, la medida será solo estimativa.
        </p>
      </div>
    </div>
  );
};

export default CameraCapture;