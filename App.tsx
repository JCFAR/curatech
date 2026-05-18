import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { uploadImage } from './services/imageUploadService';
import { PDFDownloadLink } from '@react-pdf/renderer';
import WoundReportPDF from './components/WoundReportPDF';

import type { Patient, Wound, CurationRecord, AnalysisResult, FollowUpAnalysisResult, User, ConsultationSummary, Medication } from './types';
import { Screen } from './types';
import useFirestore from './hooks/useFirestore';
import { uploadAudio } from './services/audioUploadService';
import { generateInitialAnalysis, generateFollowUpAnalysis, generateSummaryFromAudio } from './services/geminiService';
import { useAuth, UserProfile } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';

import CameraCapture from './components/CameraCapture';
import Spinner from './components/Spinner';
import { PlusIcon, BackIcon, UserIcon, WoundIcon, LogoutIcon, TeamIcon, LogoIcon, PdfIcon, MicrophoneIcon, StopIcon, EditIcon, ShareIcon, TrashIcon, PillIcon, StarIcon } from './components/icons';
import AnalysisView from './components/AnalysisView';
import LoginScreen from './components/LoginScreen';
import UpgradeModal from './components/UpgradeModal';
import DoseCalculator from './components/DoseCalculator';
import PatientSummary from './components/PatientSummary';
import MaterialSelector from './components/MaterialSelector';
import MedicationDatabase from './components/MedicationDatabase';
import ShiftCalendar from './components/ShiftCalendar';
import SignaturePad from './components/SignaturePad';
import DashboardPanel from './components/DashboardPanel';
import AIStatusBadge from './components/AIStatusBadge';

const getInitials = (name: string) => {
    const words = name.split(' ');
    if (words.length > 1 && words[0] && words[1]) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
};

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const AudioVisualizer: React.FC<{ data: Uint8Array | null }> = ({ data }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!data || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);

        const barWidth = (width / data.length) * 1.5;
        let x = 0;
        ctx.fillStyle = '#4F46E5';

        for (const item of data) {
            const barHeight = (item / 255) * height;
            ctx.fillRect(x, height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }
    }, [data]);

    return <canvas ref={canvasRef} width="200" height="40" className="rounded bg-gray-200"></canvas>;
};


const Header: React.FC<{ title: string; user: User; onBack?: () => void; onLogout: () => void; }> = ({ title, user, onBack, onLogout }) => (
    <header className="bg-header-bg text-white p-4 shadow-md sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center flex-1 min-w-0">
            {onBack ? (
                <button onClick={onBack} className="mr-2 p-2 rounded-full hover:bg-gray-700 transition-colors">
                    <BackIcon />
                </button>
            ) : (
                <LogoIcon className="h-8 w-8 text-white mr-3" />
            )}
            <h1 className="text-xl font-bold truncate">{title}</h1>
        </div>
        <div className="flex items-center space-x-3 flex-shrink-0">
            {/* Badge de estado de Gemma 4 local */}
            <AIStatusBadge />
            <div className="w-10 h-10 bg-primary-blue rounded-full flex items-center justify-center font-bold text-white ring-2 ring-white/50">
                {getInitials(user.name)}
            </div>
            <button onClick={onLogout} className="p-2 rounded-full hover:bg-gray-700 transition-colors" title="Cerrar Sesión">
                <LogoutIcon />
            </button>
        </div>
    </header>
);

const EvolutionChart: React.FC<{ records: CurationRecord[] }> = ({ records }) => {
    if (records.length < 2) {
        return <div className="text-center text-text-secondary py-10">Se necesitan al menos 2 registros para mostrar un gráfico de evolución.</div>;
    }
    const data = records
        .map(r => ({
            date: new Date(r.date),
            value: (r.analysis as AnalysisResult)?.granulation_tissue_percentage ?? null
        }))
        .filter(d => d.value !== null);

    if (data.length < 2) {
        return <div className="text-center text-text-secondary py-10">No hay suficientes datos de tejido de granulación para generar un gráfico.</div>;
    }

    const width = 300;
    const height = 100;
    const padding = 20;

    const maxVal = Math.max(...data.map(d => d.value!));
    const minVal = 0;
    const valRange = maxVal - minVal;

    const points = data.map((d, i) => {
        const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
        const y = height - padding - ((d.value! - minVal) / (valRange || 1)) * (height - 2 * padding);
        return `${x},${y}`;
    }).join(' ');

    const firstDate = data[0].date.toLocaleDateString('es-ES', { month: 'short' });
    const lastDate = data[data.length - 1].date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });

    return (
        <div className="px-4">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                <polyline
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                />
                {data.map((d, i) => {
                    const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
                    const y = height - padding - ((d.value! - minVal) / (valRange || 1)) * (height - 2 * padding);
                    return <circle key={i} cx={x} cy={y} r="3" fill="#4F46E5" />;
                })}
                <text x={padding} y={height - 5} fontSize="10" fill="#6B7280">{firstDate}</text>
                <text x={width - padding} y={height - 5} fontSize="10" fill="#6B7280" textAnchor="end">{lastDate}</text>
            </svg>
        </div>
    );
};

const App: React.FC = () => {
    const { currentUser, userProfile, logout } = useAuth();
    const { t, language } = useLanguage();
    const patientPath = useMemo(() => currentUser ? `users/${currentUser.uid}/patients` : '', [currentUser]);
    const { data: patients, loading: patientsLoading, error: patientsError, addDocument: addPatient, updateDocument: updatePatient } = useFirestore<Patient>(patientPath);

    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    const [screen, setScreen] = useState<Screen>(Screen.PATIENT_LIST);
    const [mainTab, setMainTab] = useState<'patients' | 'dashboard'>('patients');
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [selectedWoundId, setSelectedWoundId] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [loadingText, setLoadingText] = useState("Analizando...");
    const [error, setError] = useState<string | null>(null);

    const [isCapturing, setIsCapturing] = useState(false);
    const [tempPhotoURL, setTempPhotoURL] = useState<string | null>(null);

    const [tempRecord, setTempRecord] = useState<CurationRecord | null>(null);
    const [noteContent, setNoteContent] = useState('');
    const [tempAudioURL, setTempAudioURL] = useState<string | null>(null);

    const [isAddingPatient, setIsAddingPatient] = useState(false);
    const [newPatientName, setNewPatientName] = useState('');
    const [isAddingWound, setIsAddingWound] = useState(false);
    const [newWoundName, setNewWoundName] = useState('');

    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [upgradeFeature, setUpgradeFeature] = useState('');

    // Patient Detail Screen State
    const [activePatientTab, setActivePatientTab] = useState('summary');
    const [isAddingMedication, setIsAddingMedication] = useState(false);
    const [newMedication, setNewMedication] = useState({ name: '', dose: '', frequency: '' });


    // Audio recording state
    const [isRecording, setIsRecording] = useState(false);
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioVisualizerData, setAudioVisualizerData] = useState<Uint8Array | null>(null);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const timerIntervalRef = useRef<number | null>(null);

    const [editingSummary, setEditingSummary] = useState<{ id: string; content: string } | null>(null);

    // Effect to handle screen state after login
    useEffect(() => {
        if (currentUser && screen === Screen.LOGIN) {
            setScreen(Screen.PATIENT_LIST);
        }
    }, [currentUser, screen]);

    const handleLogout = () => {
        logout();
        setScreen(Screen.LOGIN);
        setSelectedPatientId(null);
        setSelectedWoundId(null);
        setError(null);
    };

    const visiblePatients = useMemo(() => {
        if (!currentUser) return [];
        return patients.sort((a, b) => a.name.localeCompare(b.name));
    }, [currentUser, patients]);

    const selectedPatient = useMemo(() => patients.find(p => p.id === selectedPatientId), [patients, selectedPatientId]);
    const selectedWound = useMemo(() => selectedPatient?.wounds.find(w => w.id === selectedWoundId), [selectedPatient, selectedWoundId]);

    const goBack = (targetScreen: Screen, newTab?: string) => {
        setError(null);
        setIsAddingPatient(false); setNewPatientName('');
        setIsAddingWound(false); setNewWoundName('');
        if (newTab) setActivePatientTab(newTab);
        setScreen(targetScreen);
    };

    const handleSavePatient = async (signature?: string) => {
        if (!currentUser) return;
        if (newPatientName.trim()) {
            const newPatient: Omit<Patient, 'id'> = {
                name: newPatientName.trim(),
                wounds: [],
                medications: [],
                userName: currentUser.email || 'Usuario',
                teamId: '', // This will be handled by Firestore logic later
                consultationSummaries: [],
                registrationDate: new Date().toISOString(),
                dateOfBirth: '',
                primaryDiagnosis: '',
                allergies: '',
                consentSignature: signature || undefined,
            };
            await addPatient(newPatient);
            setNewPatientName('');
            setIsAddingPatient(false);
        }
    };

    const handleAddPatientInitiation = () => {
        setIsAddingPatient(true);
    };

    const handleUpdatePatient = async (patientId: string, updatedData: Partial<Patient>) => {
        await updatePatient(patientId, updatedData);
    };

    const handleSaveWound = async () => {
        if (newWoundName.trim() && selectedPatientId && selectedPatient) {
            const newWound: Wound = { id: uuidv4(), name: newWoundName.trim(), startDate: new Date().toISOString(), records: [] };
            const updatedWounds = [...selectedPatient.wounds, newWound];
            await updatePatient(selectedPatientId, { wounds: updatedWounds });

            setNewWoundName('');
            setIsAddingWound(false);

            setSelectedWoundId(newWound.id);
            setScreen(Screen.WOUND_DETAIL);
        }
    };

    const handleSaveMedication = async () => {
        if (!selectedPatientId || !selectedPatient || !newMedication.name.trim() || !newMedication.dose.trim() || !newMedication.frequency.trim()) {
            return;
        }

        const medicationToAdd: Medication = {
            id: uuidv4(),
            name: newMedication.name.trim(),
            dose: newMedication.dose.trim(),
            frequency: newMedication.frequency.trim()
        };

        const updatedMedications = [...selectedPatient.medications, medicationToAdd];
        await updatePatient(selectedPatientId, { medications: updatedMedications });

        setNewMedication({ name: '', dose: '', frequency: '' });
        setIsAddingMedication(false);
    };

    const handleDeleteMedication = async (medicationId: string) => {
        if (!selectedPatientId || !selectedPatient) return;

        if (window.confirm("¿Está seguro de que desea eliminar este medicamento?")) {
            const updatedMedications = selectedPatient.medications.filter(m => m.id !== medicationId);
            await updatePatient(selectedPatientId, { medications: updatedMedications });
        }
    };

    const handlePhotoTaken = async (photoBase64: string) => {
        if (!currentUser) return;
        setIsCapturing(false);
        setIsLoading(true);
        setLoadingText("Subiendo imagen...");
        setError(null);

        try {
            const { downloadURL } = await uploadImage(photoBase64, currentUser.uid);
            setTempPhotoURL(downloadURL);
            setScreen(Screen.SELECT_MATERIALS);
        } catch (error) {
            console.error('Error al subir la imagen a Firebase:', error);
            setError("No se pudo subir la imagen. Por favor, inténtelo de nuevo.");
            setScreen(Screen.WOUND_DETAIL); // Go back if upload fails
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnalysisWithMaterials = useCallback(async (availableMaterials: string[]) => {
        if (!selectedPatientId || !selectedWoundId || !currentUser || !tempPhotoURL || !selectedPatient) return;

        setScreen(Screen.WOUND_DETAIL);
        setIsLoading(true);
        setLoadingText("Analizando herida con IA...");
        setError(null);

        const isFollowUp = !!selectedWound?.records && selectedWound.records.length > 0;

        try {
            let analysis: AnalysisResult | FollowUpAnalysisResult;
            if (isFollowUp && selectedWound.records.length > 0) {
                const prevRecordIndex = selectedWound.records.length - 1; // 0-based
                const lastRecord = selectedWound.records[prevRecordIndex];
                const prevEvalNum = prevRecordIndex + 1;         // Evaluación #N anterior
                const currEvalNum = selectedWound.records.length + 1; // Evaluación #N actual
                analysis = await generateFollowUpAnalysis(
                    tempPhotoURL,
                    lastRecord.photoURL,
                    JSON.stringify(lastRecord.analysis || {}),
                    availableMaterials,
                    prevEvalNum,
                    currEvalNum,
                    lastRecord.date,
                );
            } else {
                analysis = await generateInitialAnalysis(tempPhotoURL, availableMaterials);
            }

            const newRecord: CurationRecord = {
                id: uuidv4(),
                date: new Date().toISOString(),
                photoURL: tempPhotoURL,
                storagePath: tempPhotoURL, // We can reuse the URL here, or remove storagePath if not needed elsewhere
                analysis,
                isFollowUp,
            };

            setTempRecord(newRecord);
            setNoteContent('');
            setScreen(Screen.ADD_NOTE);

        } catch (e) {
            console.error(e);
            setError("No se pudo analizar la imagen. El modelo de IA podría no estar disponible. Por favor, inténtelo de nuevo más tarde.");
            setScreen(Screen.WOUND_DETAIL);
        } finally {
            setIsLoading(false);
            setTempPhotoURL(null);
        }
    }, [selectedPatientId, selectedWoundId, selectedWound, currentUser, tempPhotoURL, selectedPatient]);

    const handleSaveRecordAndNote = async (recordToSave: CurationRecord, note: string) => {
        if (!selectedPatientId || !selectedWoundId || !selectedPatient) return;

        setIsLoading(true);
        setLoadingText('Guardando evaluación...');
        setError(null);

        try {
            // Construir el registro final. Solo incluimos audioURL si existe (evitar null en Firestore)
            const finalRecord: CurationRecord = { ...recordToSave };
            if (note.trim()) {
                finalRecord.clinicalNote = note.trim();
            }
            if (tempAudioURL) {
                finalRecord.audioURL = tempAudioURL;
            }

            const woundRecords = selectedPatient.wounds.find(w => w.id === selectedWoundId)?.records || [];
            const updatedRecords = [...woundRecords, finalRecord];
            const updatedWounds = selectedPatient.wounds.map(w =>
                w.id === selectedWoundId ? { ...w, records: updatedRecords } : w
            );

            await updatePatient(selectedPatientId, { wounds: updatedWounds });

            setTempRecord(null);
            setNoteContent('');
            setTempAudioURL(null);
            setScreen(Screen.WOUND_DETAIL);
        } catch (e) {
            console.error('Error al guardar la evaluación:', e);
            setError('No se pudo guardar la evaluación. Por favor, inténtelo de nuevo.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteRecord = async (recordId: string) => {
        if (!selectedPatientId || !selectedWoundId || !selectedPatient) return;
        if (!window.confirm('¿Está seguro de que desea eliminar este control?')) return;

        setIsLoading(true);
        setLoadingText('Eliminando control...');
        setError(null);

        try {
            const woundRecords = selectedPatient.wounds.find(w => w.id === selectedWoundId)?.records || [];
            const updatedRecords = woundRecords.filter(r => r.id !== recordId);
            const updatedWounds = selectedPatient.wounds.map(w =>
                w.id === selectedWoundId ? { ...w, records: updatedRecords } : w
            );

            await updatePatient(selectedPatientId, { wounds: updatedWounds });
        } catch (e) {
            console.error('Error al eliminar el control:', e);
            setError('No se pudo eliminar el control. Por favor, inténtelo de nuevo.');
        } finally {
            setIsLoading(false);
        }
    };

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                resolve(base64String);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    };

    const visualizeAudio = useCallback(() => {
        if (analyserRef.current) {
            const bufferLength = analyserRef.current.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            analyserRef.current.getByteTimeDomainData(dataArray);
            setAudioVisualizerData(new Uint8Array(dataArray));
            animationFrameRef.current = requestAnimationFrame(visualizeAudio);
        }
    }, []);

    const handleStartRecording = useCallback(async (onStopCallback: (audioBlob: Blob) => Promise<void>) => {
        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
                analyserRef.current = audioContextRef.current.createAnalyser();
                const source = audioContextRef.current.createMediaStreamSource(stream);
                source.connect(analyserRef.current);

                mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
                audioChunksRef.current = [];
                setAudioVisualizerData(null);
                setRecordingTime(0);
                setError(null);

                mediaRecorderRef.current.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };

                mediaRecorderRef.current.onstop = async () => {
                    setIsRecording(false);
                    stream.getTracks().forEach(track => track.stop());
                    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
                    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                    audioContextRef.current?.close();

                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

                    if (audioBlob.size < 2000) {
                        console.warn("Recording stopped with insufficient data. Not generating summary.");
                        setError("No se grabó suficiente audio. La grabación fue demasiado corta para procesar.");
                        return;
                    }

                    try {
                        await onStopCallback(audioBlob);
                    } catch (e) {
                        console.error("Error processing audio", e);
                        setError("No se pudo procesar el audio. Inténtelo de nuevo.");
                    } finally {
                        setAudioVisualizerData(null);
                    }
                };

                mediaRecorderRef.current.start();
                setIsRecording(true);
                visualizeAudio();
                timerIntervalRef.current = window.setInterval(() => {
                    setRecordingTime(prev => prev + 1);
                }, 1000);

            } else {
                setError("La grabación de audio no es compatible con este navegador.");
            }
        } catch (err) {
            console.error("Error starting recording:", err);
            setError("No se pudo acceder al micrófono. Por favor, verifique los permisos.");
        }
    }, [visualizeAudio]);

    const handleStopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
            mediaRecorderRef.current.stop();
        }
    };

    const handleStartWoundNoteRecording = () => {
        if (!currentUser || !selectedPatient) return;

        handleStartRecording(async (audioBlob) => {
            setIsSummarizing(true);
            setError(null);

            try {
                const { downloadURL } = await uploadAudio(audioBlob, currentUser.uid);
                setTempAudioURL(downloadURL);

                const summary = await generateSummaryFromAudio(await blobToBase64(audioBlob), selectedPatient.userName, selectedPatient.name);
                setNoteContent(prev => prev ? `${prev}\n\n--- Resumen de IA ---\n${summary}` : summary);

            } catch (e) {
                console.error("Error generating summary from audio", e);
                setError("No se pudo generar el resumen de la conversación. El audio ha sido guardado.");
            } finally {
                setIsSummarizing(false);
            }
        });
    }

    const handleStartConsultaRecording = async () => {
        if (!selectedPatientId || !selectedPatient || !currentUser) return;

        handleStartRecording(async (audioBlob) => {
            setIsSummarizing(true);
            setError(null);
            let summaryId = uuidv4();
            let audioURL = '';

            try {
                // Primero, subir el audio y guardar un registro inicial
                const { downloadURL } = await uploadAudio(audioBlob, currentUser.uid);
                audioURL = downloadURL;

                const newSummary: ConsultationSummary = {
                    id: summaryId,
                    date: new Date().toISOString(),
                    summary: 'Procesando resumen...',
                    audioURL: audioURL,
                };

                const updatedSummaries = [...(selectedPatient.consultationSummaries || []), newSummary].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                await updatePatient(selectedPatientId, { consultationSummaries: updatedSummaries });

                // Ahora, generar el resumen de forma segura
                const summaryText = await generateSummaryFromAudio(await blobToBase64(audioBlob), selectedPatient.userName, selectedPatient.name);

                // Actualizar el resumen con el texto generado
                const finalSummaries = updatedSummaries.map(s => s.id === summaryId ? { ...s, summary: summaryText } : s);
                await updatePatient(selectedPatientId, { consultationSummaries: finalSummaries });

            } catch (e) {
                console.error("Error en el proceso de resumen de consulta:", e);
                setError("Falló la generación del resumen. La grabación de audio está guardada.");
                // Opcional: Actualizar el estado para indicar el fallo
                if (audioURL) { // Si el audio se subió, podemos marcar el resumen como fallido
                    const failedSummaries = selectedPatient.consultationSummaries?.map(s => s.id === summaryId ? { ...s, summary: 'Error al generar resumen.' } : s) || [];
                    await updatePatient(selectedPatientId, { consultationSummaries: failedSummaries });
                }
            } finally {
                setIsSummarizing(false);
            }
        });
    };

    const handleSaveSummary = async () => {
        if (!editingSummary || !selectedPatientId || !selectedPatient) return;

        const updatedSummaries = selectedPatient.consultationSummaries?.map(s =>
            s.id === editingSummary.id ? { ...s, summary: editingSummary.content } : s
        );

        await updatePatient(selectedPatientId, { consultationSummaries: updatedSummaries });

        setEditingSummary(null);
    };

    const handleShareSummary = (summary: ConsultationSummary) => {
        if (!selectedPatient || !currentUser) return;
        const subject = `Resumen de consulta para ${selectedPatient.name}`;
        const body = `Hola,\n\nAquí tienes un resumen de la consulta del ${new Date(summary.date).toLocaleDateString('es-ES')}:\n\n---\n\n${summary.summary}\n\n---\n\nSaludos cordiales,\n${currentUser.email}`;
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const handleDeleteSummary = async (summaryId: string) => {
        if (!selectedPatientId || !selectedPatient) return;

        if (window.confirm("¿Está seguro de que desea eliminar este resumen? Esta acción no se puede deshacer.")) {
            const updatedSummaries = selectedPatient.consultationSummaries?.filter(s => s.id !== summaryId);
            await updatePatient(selectedPatientId, { consultationSummaries: updatedSummaries });
        }
    };


    if (!currentUser) {
        return <LoginScreen />;
    }

    const renderScreen = () => {
        if (isLoading || patientsLoading) return <div className="flex justify-center items-center h-screen"><Spinner text={patientsLoading ? 'Cargando datos...' : loadingText} /></div>;

        const mainContent = (() => {
            switch (screen) {
                case Screen.PATIENT_LIST:
                    return (
                        <div>
                            <Header title={"CuraTech"} user={{ id: currentUser.uid, name: currentUser.email || 'Usuario', email: currentUser.email || '', role: userProfile?.role || 'nurse', plan: userProfile?.plan || 'free', teamId: userProfile?.teamId || '' }} onLogout={handleLogout} />

                            <div className="flex bg-white border-b border-gray-200">
                                <button
                                    className={`flex-1 py-3 font-semibold text-sm ${mainTab === 'patients' ? 'text-primary-blue border-b-2 border-primary-blue' : 'text-text-secondary'}`}
                                    onClick={() => setMainTab('patients')}
                                >
                                    {t('app.patients')}
                                </button>
                                <button
                                    className={`flex-1 py-3 font-semibold text-sm flex justify-center items-center ${mainTab === 'dashboard' ? 'text-primary-blue border-b-2 border-primary-blue' : 'text-text-secondary'}`}
                                    onClick={() => {
                                        setMainTab('dashboard');
                                    }}
                                >
                                    Dashboard
                                </button>
                            </div>

                            {mainTab === 'dashboard' ? (
                                <DashboardPanel patients={visiblePatients} />
                            ) : (
                                <div className="p-4">
                                    {isAddingPatient ? (
                                        <div className="bg-card-bg p-4 rounded-lg shadow-md mb-4 animate-fade-in">
                                            <h2 className="text-lg font-semibold mb-3 text-text-primary">{t('app.addPatient')}</h2>
                                            <input type="text" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} placeholder={t('app.patientName')} className="w-full p-2 border border-gray-300 rounded-md mb-3" autoFocus />
                                            <SignaturePad
                                                onSave={(signature) => handleSavePatient(signature)}
                                                onCancel={() => setIsAddingPatient(false)}
                                            />
                                        </div>
                                    ) : (
                                        <button onClick={handleAddPatientInitiation} className="flex items-center justify-center w-full bg-primary-blue text-white py-3 px-4 rounded-lg shadow hover:bg-primary-blue-dark transition-colors mb-4">
                                            <PlusIcon /> <span className="ml-2">{t('app.addPatient')}</span>
                                        </button>
                                    )}
                                    <div className="space-y-3">
                                        {visiblePatients.map(p => (
                                            <div key={p.id} onClick={() => { setSelectedPatientId(p.id); setScreen(Screen.PATIENT_DETAIL); setActivePatientTab('summary'); }}
                                                className="bg-card-bg p-4 rounded-lg shadow flex items-center cursor-pointer hover:shadow-lg transition-shadow">
                                                <UserIcon />
                                                <div className="ml-3">
                                                    <span className="font-semibold text-text-primary">{p.name}</span>
                                                    <p className="text-xs text-text-secondary italic">Registrado por: {p.userName}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {visiblePatients.length === 0 && !isAddingPatient && <p className="text-center text-text-secondary mt-8">No hay pacientes que mostrar.</p>}
                                    </div>
                                </div>
                            )}
                        </div>
                    );

                case Screen.PATIENT_DETAIL:
                    if (!selectedPatient) return null;
                    const isAdmin = userProfile?.role === 'admin';
                    // Enfermeros (nurses) no pueden borrar pacientes ni modificar la estructura base si el admin no lo permite,
                    // pero para motivos de demostración, usaremos canEdit para todas las acciones de escritura
                    // y canDelete sólo para acciones destructivas.
                    const canEdit = !!selectedPatient;
                    const canDelete = isAdmin;

                    const TabButton: React.FC<{ tabName: string; label: string }> = ({ tabName, label }) => (
                        <button onClick={() => setActivePatientTab(tabName)} className={`py-2 px-4 text-sm font-medium transition-colors ${activePatientTab === tabName ? 'border-b-2 border-primary-blue text-primary-blue' : 'text-text-secondary hover:text-text-primary'}`}>
                            {label}
                        </button>
                    );

                    return (
                        <div>
                            <Header title={selectedPatient.name} user={{ id: currentUser.uid, name: currentUser.email || 'Usuario', email: currentUser.email || '', role: userProfile?.role || 'nurse', plan: userProfile?.plan || 'free', teamId: userProfile?.teamId || '' }} onBack={() => goBack(Screen.PATIENT_LIST)} onLogout={handleLogout} />
                            <div className="border-b border-gray-200 sticky top-[72px] bg-app-bg z-10">
                                <nav className="flex justify-around -mb-px">
                                    <TabButton tabName="summary" label={t('patient.summary')} />
                                    <TabButton tabName="wounds" label={t('patient.wounds')} />
                                    <TabButton tabName="meds" label={t('patient.meds')} />
                                </nav>
                            </div>

                            <div className="p-4 space-y-6">
                                {activePatientTab === 'summary' && (
                                    <PatientSummary
                                        patient={selectedPatient}
                                        onUpdate={(data) => handleUpdatePatient(selectedPatient.id, data)}
                                        canEdit={canEdit}
                                    />
                                )}

                                {activePatientTab === 'wounds' && (
                                    <div className="animate-fade-in">
                                        {canEdit && (isAddingWound ? (
                                            <div className="bg-card-bg p-4 rounded-lg shadow-md animate-fade-in">
                                                <h2 className="text-lg font-semibold mb-3 text-text-primary">{t('patient.addWound')}</h2>
                                                <input type="text" value={newWoundName} onChange={(e) => setNewWoundName(e.target.value)} placeholder={t('patient.woundName')} className="w-full p-2 border border-gray-300 rounded-md mb-3" autoFocus />
                                                <div className="flex justify-end space-x-3">
                                                    <button onClick={() => setIsAddingWound(false)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">{t('app.cancel')}</button>
                                                    <button onClick={handleSaveWound} className="bg-primary-blue text-white px-4 py-2 rounded-lg" disabled={!newWoundName.trim()}>{t('app.save')}</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button onClick={() => setIsAddingWound(true)} className="flex items-center justify-center w-full bg-primary-blue text-white py-3 px-4 rounded-lg shadow hover:bg-primary-blue-dark transition-colors mb-4">
                                                <PlusIcon /> <span className="ml-2">{t('patient.addWound')}</span>
                                            </button>
                                        ))}

                                        <div>
                                            <h2 className="text-xl font-semibold text-text-primary mb-2">Heridas Registradas</h2>
                                            <div className="space-y-3">
                                                {selectedPatient.wounds.map(w => (
                                                    <div key={w.id} onClick={() => { setSelectedWoundId(w.id); setScreen(Screen.WOUND_DETAIL); }}
                                                        className="bg-card-bg p-4 rounded-lg shadow flex items-center cursor-pointer hover:shadow-lg transition-shadow">
                                                        <WoundIcon /> <span className="ml-3 font-semibold text-text-primary">{w.name}</span>
                                                    </div>
                                                ))}
                                                {selectedPatient.wounds.length === 0 && !isAddingWound && <p className="text-center text-text-secondary mt-8">No hay heridas para este paciente.</p>}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activePatientTab === 'meds' && (
                                    <div className="animate-fade-in">
                                        {canEdit && (isAddingMedication ? (
                                            <div className="bg-card-bg p-4 rounded-lg shadow-md animate-fade-in space-y-3">
                                                <h2 className="text-lg font-semibold text-text-primary">Añadir Medicamento</h2>
                                                <input type="text" value={newMedication.name} onChange={(e) => setNewMedication({ ...newMedication, name: e.target.value })} placeholder="Nombre del medicamento" className="w-full p-2 border border-gray-300 rounded-md" autoFocus />
                                                <input type="text" value={newMedication.dose} onChange={(e) => setNewMedication({ ...newMedication, dose: e.target.value })} placeholder="Dosis (ej. 500 mg)" className="w-full p-2 border border-gray-300 rounded-md" />
                                                <input type="text" value={newMedication.frequency} onChange={(e) => setNewMedication({ ...newMedication, frequency: e.target.value })} placeholder="Frecuencia (ej. cada 8 horas)" className="w-full p-2 border border-gray-300 rounded-md" />
                                                <div className="flex justify-end space-x-3 pt-2">
                                                    <button onClick={() => setIsAddingMedication(false)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">Cancelar</button>
                                                    <button onClick={handleSaveMedication} className="bg-primary-blue text-white px-4 py-2 rounded-lg" disabled={!newMedication.name || !newMedication.dose || !newMedication.frequency}>Guardar</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button onClick={() => setIsAddingMedication(true)} className="flex items-center justify-center w-full bg-primary-blue text-white py-3 px-4 rounded-lg shadow hover:bg-primary-blue-dark transition-colors mb-4">
                                                <PlusIcon /> <span className="ml-2">Añadir Medicamento</span>
                                            </button>
                                        ))}

                                        <div className="space-y-3">
                                            <h2 className="text-xl font-semibold text-text-primary mb-2">Medicamentos Registrados</h2>
                                            {selectedPatient.medications.length === 0 && !isAddingMedication && <p className="text-center text-text-secondary mt-8">No hay medicamentos registrados.</p>}
                                            {selectedPatient.medications.map(med => (
                                                <div key={med.id} className="bg-card-bg p-4 rounded-lg shadow">
                                                    <div className="flex justify-between items-start">
                                                        <div className="flex items-center">
                                                            <PillIcon className="text-primary-blue" />
                                                            <div className="ml-3">
                                                                <p className="font-bold text-text-primary">{med.name}</p>
                                                                <p className="text-sm text-text-secondary">{med.dose} - {med.frequency}</p>
                                                            </div>
                                                        </div>
                                                        {canDelete && <button onClick={() => handleDeleteMedication(med.id)} className="text-red-500 hover:text-red-700 p-1"><TrashIcon className="h-4 w-4" /></button>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );

                case Screen.WOUND_DETAIL:
                    if (!selectedWound || !selectedPatient) return null;
                    const canAddRecord = !!selectedPatient;
                    const lastRecord = selectedWound.records.length > 0 ? selectedWound.records[selectedWound.records.length - 1] : null;
                    const lastAnalysis = lastRecord?.analysis as AnalysisResult | FollowUpAnalysisResult | undefined;

                    const statusInfo = lastRecord && lastAnalysis && 'progress_status' in lastAnalysis ? {
                        text: lastAnalysis.progress_status === 'Improving' ? 'Mejorando' : lastAnalysis.progress_status === 'Stagnant' ? 'Estancada' : 'Empeorando',
                        classes: lastAnalysis.progress_status === 'Improving' ? 'bg-status-improving text-status-improving-text' :
                            lastAnalysis.progress_status === 'Stagnant' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'
                    } : null;

                    return (
                        <div className="pb-24">
                            <Header title="Detalle de Herida" user={{ id: currentUser.uid, name: currentUser.email || 'Usuario', email: currentUser.email || '', role: userProfile?.role || 'nurse', plan: userProfile?.plan || 'free', teamId: userProfile?.teamId || '' }} onBack={() => goBack(Screen.PATIENT_DETAIL, 'wounds')} onLogout={handleLogout} />

                            <div className="p-4 space-y-4">
                                    <PDFDownloadLink
                                        document={selectedPatient && selectedWound ? <WoundReportPDF patient={selectedPatient} wound={selectedWound} /> : <></>}
                                        fileName={`Informe_${selectedPatient?.name}_${selectedWound?.name}.pdf`}
                                        className="flex items-center justify-center w-full bg-white border border-primary-blue text-primary-blue py-2 px-4 rounded-lg shadow-sm hover:bg-accent-light transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                                    >
                                        {({ loading }) =>
                                            loading ? 'Generando PDF...' : <>
                                                <PdfIcon />
                                                <span className="ml-2">Generar Informe PDF</span>
                                            </>
                                        }
                                    </PDFDownloadLink>

                                <div className="bg-card-bg p-4 rounded-lg shadow-md">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center space-x-3 flex-grow min-w-0">
                                            <div className="w-12 h-12 bg-accent-light rounded-md flex items-center justify-center text-primary-blue font-bold text-lg flex-shrink-0">
                                                {getInitials(selectedWound.name)}
                                            </div>
                                            <div className="min-w-0">
                                                <h2 className="text-xl font-bold text-text-primary truncate" title={selectedWound.name}>{selectedWound.name}</h2>
                                                <p className="text-sm text-text-secondary truncate" title={selectedPatient.name}>Paciente: {selectedPatient.name}</p>
                                            </div>
                                        </div>
                                        {canAddRecord && (
                                            <button
                                                onClick={() => { setIsCapturing(true); setScreen(Screen.ADD_EVALUATION); }}
                                                className="flex items-center space-x-2 bg-primary-blue text-white rounded-lg px-3 py-2 shadow-lg hover:bg-primary-blue-dark transition-colors flex-shrink-0 ml-2"
                                                aria-label="Añadir nueva evaluación"
                                            >
                                                <PlusIcon className="h-5 w-5" />
                                                <span className="font-semibold text-sm hidden sm:inline">Evaluar</span>
                                            </button>
                                        )}
                                    </div>
                                    {(lastRecord || statusInfo) && (
                                        <div className="flex justify-between items-center text-xs text-text-secondary mt-3 pt-3 border-t border-gray-200">
                                            {statusInfo ? (
                                                <span className={`px-2 py-1 font-bold rounded-full ${statusInfo.classes}`}>
                                                    {statusInfo.text}
                                                </span>
                                            ) : <div />}
                                            {lastRecord && <span>Última curación: {new Date(lastRecord.date).toLocaleDateString('es-ES')}</span>}
                                        </div>
                                    )}
                                </div>

                                <div className="bg-card-bg p-4 rounded-lg shadow-md">
                                    <h3 className="text-lg font-bold text-text-primary mb-2">Análisis de Evolución</h3>
                                    <EvolutionChart records={selectedWound.records} />
                                    <div className="grid grid-cols-2 gap-4 mt-4">
                                        <div className="bg-accent-light p-3 rounded-lg text-center">
                                            <p className="text-sm text-text-secondary">Tejido Granulación</p>
                                            <p className="text-2xl font-bold text-primary-blue">
                                                {lastAnalysis?.granulation_tissue_percentage ?? 'N/A'}%
                                            </p>
                                        </div>
                                        <div className="bg-accent-light p-3 rounded-lg text-center">
                                            <p className="text-sm text-text-secondary">Área de Herida</p>
                                            <p className="text-2xl font-bold text-primary-blue">
                                                {lastAnalysis?.wound_area_cm2 ?? 'N/A'} <span className="text-lg">cm²</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-text-primary pt-4">Historial de Curaciones</h3>
                                {selectedWound.records.length > 0 ? (
                                    <div className="space-y-4">
                                        {/* Show the last record */}
                                        <div key={selectedWound.records[selectedWound.records.length - 1].id} className="bg-card-bg p-4 rounded-lg shadow-md border-2 border-primary-blue">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="bg-primary-blue text-white text-xs font-bold px-2 py-1 rounded-full inline-block">Último Control</span>
                                                <button onClick={() => handleDeleteRecord(selectedWound.records[selectedWound.records.length - 1].id)} className="text-red-500 hover:text-red-700 p-1" title="Eliminar control">
                                                    <TrashIcon className="h-5 w-5" />
                                                </button>
                                            </div>
                                            <p className="font-bold text-gray-800 mb-4 text-lg border-b pb-2">Fecha: {new Date(selectedWound.records[selectedWound.records.length - 1].date).toLocaleString()}</p>
                                            <AnalysisView record={selectedWound.records[selectedWound.records.length - 1]} />
                                        </div>

                                        {/* Anteriores agrupados por fecha (cada uno expandible) */}
                                        {selectedWound.records.length > 1 && (
                                            <div className="mt-6 space-y-3">
                                                <h4 className="font-semibold text-text-secondary border-b border-gray-200 pb-2 mb-3">Controles Anteriores</h4>
                                                {selectedWound.records.slice(0, -1).reverse().map(record => (
                                                    <details key={record.id} className="bg-card-bg p-4 rounded-lg shadow-sm border border-gray-200 group">
                                                        <summary className="font-bold text-primary-blue cursor-pointer outline-none hover:text-primary-blue-dark flex justify-between items-center">
                                                            <div className="flex items-center space-x-2">
                                                                <span>Control del {new Date(record.date).toLocaleDateString()}</span>
                                                                <span className="text-xs font-normal text-text-secondary">{new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                            </div>
                                                            <button 
                                                                onClick={(e) => { e.preventDefault(); handleDeleteRecord(record.id); }} 
                                                                className="text-red-500 hover:text-red-700 p-1 ml-4"
                                                                title="Eliminar control"
                                                            >
                                                                <TrashIcon className="h-4 w-4" />
                                                            </button>
                                                        </summary>
                                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                                            <AnalysisView record={record} />
                                                        </div>
                                                    </details>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : <p className="text-center text-text-secondary mt-4">No hay evaluaciones. Realice la primera.</p>}
                            </div>
                        </div>
                    );
                case Screen.ADD_EVALUATION:
                    if (isCapturing) return <CameraCapture onCapture={handlePhotoTaken} onCancel={() => { setIsCapturing(false); setScreen(Screen.WOUND_DETAIL); }} />;
                    return null;
                case Screen.SELECT_MATERIALS:
                    return <MaterialSelector
                        onConfirm={handleAnalysisWithMaterials}
                        onCancel={() => { setTempPhotoURL(null); setScreen(Screen.WOUND_DETAIL); }}
                    />;
                case Screen.ADD_NOTE:
                    if (!tempRecord) return null;
                    return (
                        <div>
                            <Header title="Añadir Nota Clínica" user={{ id: currentUser.uid, name: currentUser.email || 'Usuario', email: currentUser.email || '', role: userProfile?.role || 'nurse', plan: userProfile?.plan || 'free', teamId: userProfile?.teamId || '' }} onBack={() => { setTempRecord(null); setScreen(Screen.WOUND_DETAIL); }} onLogout={handleLogout} />
                            <div className="p-4">
                                <div className="bg-card-bg p-4 rounded-lg shadow-md mb-4">
                                    <h2 className="text-xl font-semibold text-text-primary mb-4">Análisis de IA y Nota Clínica</h2>
                                    <div className="mb-6"><AnalysisView record={tempRecord} /></div>
                                    <div className="border-t pt-6">
                                        <label htmlFor="clinicalNote" className="block text-lg font-bold text-text-primary mb-2">Añadir Nota Clínica (Opcional)</label>
                                        <textarea id="clinicalNote" rows={8} value={noteContent} onChange={e => setNoteContent(e.target.value)} placeholder="Documente observaciones subjetivas, procedimientos realizados, respuesta del paciente, etc." className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-primary-blue focus:border-transparent bg-gray-50" />

                                        {userProfile?.plan !== 'free' && (
                                            <div className="mt-6 p-4 bg-accent-light rounded-lg">
                                                <h3 className="text-md font-bold text-text-primary mb-3">Asistente de Notas con IA</h3>
                                                {isSummarizing ? (
                                                    <Spinner text="Resumiendo conversación..." />
                                                ) : isRecording ? (
                                                    <div className="flex flex-col items-center space-y-3">
                                                        <div className="flex items-center space-x-4 w-full justify-center">
                                                            <p className="text-red-600 font-semibold animate-pulse text-lg tabular-nums">{formatTime(recordingTime)}</p>
                                                            <AudioVisualizer data={audioVisualizerData} />
                                                        </div>
                                                        <button onClick={handleStopRecording} className="flex items-center justify-center w-full bg-red-600 text-white px-4 py-2 rounded-lg shadow hover:bg-red-700 transition-colors">
                                                            <StopIcon />
                                                            <span className="ml-2">Detener Grabación</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button onClick={handleStartWoundNoteRecording} className="flex items-center bg-white border border-primary-blue text-primary-blue px-4 py-2 rounded-lg shadow-sm hover:bg-indigo-50 transition-colors">
                                                        <MicrophoneIcon />
                                                        <span className="ml-2">Grabar conversación para resumir</span>
                                                    </button>
                                                )}
                                                <p className="text-xs text-text-secondary mt-2">Grabe la conversación con el paciente para generar automáticamente un borrador de la nota clínica.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <button onClick={() => handleSaveRecordAndNote(tempRecord, noteContent)} className="w-full bg-primary-blue text-white font-bold py-3 px-4 rounded-lg shadow hover:bg-primary-blue-dark transition-colors">Guardar Registro de Curación</button>
                            </div>
                        </div>
                    );
                default: return <div>Pantalla desconocida</div>;
            }
        })();

        return (
            <>
                {error &&
                    <div className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-md p-4 z-50">
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg relative animate-fade-in" role="alert">
                            <span className="block sm:inline">{error}</span>
                            <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setError(null)}>
                                <svg className="fill-current h-6 w-6 text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Cerrar</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" /></svg>
                            </span>
                        </div>
                    </div>
                }
                {patientsError &&
                    <div className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-md p-4 z-50">
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg relative animate-fade-in" role="alert">
                            <span className="block sm:inline">{patientsError}</span>
                            <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setError(null)}>
                                <svg className="fill-current h-6 w-6 text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Cerrar</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" /></svg>
                            </span>
                        </div>
                    </div>
                }
                {mainContent}
            </>
        )
    };

    const PDFModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md animate-fade-in">
                <h2 className="text-2xl font-bold text-text-primary mb-4">Generar Informe PDF</h2>
                <p className="text-text-secondary mb-6">Configure las opciones para su informe.</p>
                <div className="flex items-center mb-6">
                    <input type="checkbox" id="includeNotes" checked={includeNotesInPdf} onChange={(e) => setIncludeNotesInPdf(e.target.checked)} className="h-5 w-5 rounded border-gray-300 text-primary-blue focus:ring-primary-blue" />
                    <label htmlFor="includeNotes" className="ml-3 text-gray-700 font-medium">Incluir Notas Clínicas</label>
                </div>
                <div className="flex justify-end space-x-4">
                    <button onClick={() => setShowPdfModal(false)} className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors">Cancelar</button>
                    <button onClick={handleGeneratePdf} className="bg-primary-blue text-white px-6 py-2 rounded-lg hover:bg-primary-blue-dark transition-colors">Generar</button>
                </div>
            </div>
        </div>
    );

    const PDFReportGenerator = () => (
        <div style={{ position: 'absolute', left: '-5000px', top: '-5000px', width: '800px', backgroundColor: 'white' }} ref={reportRef}>
            <div className="p-8 bg-white">
                <div id="pdf-header" className="mb-8">
                    <h1 className="text-3xl font-bold mb-2 text-text-primary">Informe de Herida</h1>
                    <h2 className="text-xl font-semibold mb-1 text-gray-700">Paciente: {selectedPatient?.name}</h2>
                    <h3 className="text-lg font-medium mb-4 text-gray-600">Herida: {selectedWound?.name}</h3>
                    {<h3 className="text-lg font-medium mb-6 text-gray-600">Profesional a cargo: {selectedPatient?.userName}</h3>}
                </div>

                {selectedWound?.records?.slice().reverse().map(record => {
                    const recordToRender = { ...record };
                    if (!includeNotesInPdf) delete recordToRender.clinicalNote;
                    // Temporarily remove audioURL for PDF generation to avoid html2canvas issues
                    const { audioURL, ...recordWithoutAudio } = recordToRender;
                    return (
                        <div key={record.id} className="bg-white p-4 border border-gray-200 rounded-lg pdf-record-item mb-6">
                            <p className="font-bold text-gray-800 mb-4 text-lg border-b pb-2">Fecha: {new Date(record.date).toLocaleString()}</p>
                            <AnalysisView record={recordWithoutAudio} isPdfMode={true} />
                        </div>
                    )
                })}

                <div id="pdf-footer" className="mt-8">
                    <p className="text-xs text-gray-500 text-center">Informe generado con CuraTech el {new Date().toLocaleDateString()}.</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-app-bg text-text-primary">
            {renderScreen()}
            <div className="fixed bottom-6 right-6 space-y-4 z-30">
                {currentUser && userProfile?.plan !== 'free' && <ShiftCalendar />}
                {currentUser && userProfile?.plan !== 'free' && <MedicationDatabase />}
                {currentUser && userProfile?.plan !== 'free' && <DoseCalculator />}
            </div>
            {showUpgradeModal && <UpgradeModal onClose={() => setShowUpgradeModal(false)} featureName={upgradeFeature} />}
        </div>
    );
};

export default App;

