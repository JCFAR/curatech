
import React, { useState, useMemo, useCallback } from 'react';
import type { ShiftType, ShiftDay, ShiftCalendarConfig, ExtraShifts } from '../types';
import { CloseIcon, CalendarDaysIcon, SunIcon, MoonIcon, StarIcon, BackIcon, EditIcon , NextIcon  } from './icons';

const toYYYYMMDD = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

const initialConfig: ShiftCalendarConfig = {
    shiftType: null,
    referenceDate: toYYYYMMDD(new Date()),
    extraShifts: {},
};

const getShiftForDate = (date: Date, config: ShiftCalendarConfig): ShiftDay | null => {
    const dateString = toYYYYMMDD(date);
    if (config.extraShifts[dateString]) {
        return { type: 'E' };
    }

    if (!config.shiftType || !config.referenceDate) return null;

    const refDate = new Date(config.referenceDate);
    refDate.setMinutes(refDate.getMinutes() + refDate.getTimezoneOffset());
    
    const checkDate = new Date(date);
    checkDate.setMinutes(checkDate.getMinutes() + checkDate.getTimezoneOffset());

    const diffTime = checkDate.getTime() - refDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    switch (config.shiftType) {
        case 'diurno':
            const dayOfWeek = date.getUTCDay(); // Sunday is 0, Monday is 1...
            if (dayOfWeek === 0 || dayOfWeek === 6) { // Sat, Sun
                return { type: 'F' };
            }
            return { type: 'D' };

        case 'cuarto': // D, N, F, F cycle (4 days)
            const cuartoPattern = ['D', 'N', 'F', 'F'];
            const index = diffDays >= 0 ? diffDays % 4 : (4 - (Math.abs(diffDays) % 4)) % 4;
            return { type: cuartoPattern[index] as 'D' | 'N' | 'F' };

        case 'tercer': // D, D, F, F cycle (4 days)
            const tercerPattern = ['D', 'D', 'F', 'F'];
            const tercerIndex = diffDays >= 0 ? diffDays % 4 : (4 - (Math.abs(diffDays) % 4)) % 4;
            return { type: tercerPattern[tercerIndex] as 'D' | 'F' };
        
        default:
            return null;
    }
};

const shiftInfo: { [key in ShiftDay['type']]: { label: string, icon: React.FC<{className?: string}>, color: string, textColor: string } } = {
    'D': { label: 'Turno Día', icon: SunIcon, color: 'bg-yellow-100', textColor: 'text-yellow-800' },
    'N': { label: 'Turno Noche', icon: MoonIcon, color: 'bg-indigo-200', textColor: 'text-indigo-800' },
    'F': { label: 'Libre', icon: (props) => null, color: 'bg-green-100', textColor: 'text-green-800' },
    'E': { label: 'Turno Extra', icon: StarIcon, color: 'bg-purple-100', textColor: 'text-purple-800' },
};

const ShiftCalendar: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [config, setConfig] = useState<ShiftCalendarConfig>(initialConfig);
    const [isEditingExtras, setIsEditingExtras] = useState(false);
    const [tempExtraShifts, setTempExtraShifts] = useState<ExtraShifts>({});

    const handleOpen = () => setIsOpen(true);
    const handleClose = () => {
        setIsOpen(false);
        setIsEditingExtras(false);
    };

    const handlePrevMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    const handleNextMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));

    const handleShiftTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setConfig(prev => ({ ...prev, shiftType: e.target.value as ShiftType || null }));
    };
    
    const handleReferenceDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            setConfig(prev => ({ ...prev, referenceDate: e.target.value }));
        }
    };

    const handleToggleExtraEdit = () => {
        if(isEditingExtras) { // Is finishing edit
            setConfig(prev => ({...prev, extraShifts: tempExtraShifts}));
        } else { // Is starting edit
            setTempExtraShifts(config.extraShifts);
        }
        setIsEditingExtras(prev => !prev);
    };

    const handleToggleExtraDay = (day: Date) => {
        if(!isEditingExtras) return;
        const dateString = toYYYYMMDD(day);
        setTempExtraShifts(prev => {
            const newExtras = {...prev};
            if(newExtras[dateString]) {
                delete newExtras[dateString];
            } else {
                newExtras[dateString] = true;
            }
            return newExtras;
        });
    };

    const calendarDays = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getUTCDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        // Adjust firstDayOfMonth because getUTCDay() is Sun=0..Sat=6, we want Mon=0..Sun=6
        const startDay = (firstDayOfMonth === 0) ? 6 : firstDayOfMonth - 1;

        const days = [];
        for (let i = 0; i < startDay; i++) {
            days.push(null);
        }
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(Date.UTC(year, month, i)));
        }
        return days;
    }, [currentDate]);

    const Legend: React.FC = () => (
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs border-t">
            {Object.values(shiftInfo).map(info => (
                <div key={info.label} className="flex items-center">
                    <div className={`w-4 h-4 rounded-full ${info.color} mr-2`}></div>
                    <span className="text-gray-600">{info.label}</span>
                </div>
            ))}
        </div>
    );

    return (
        <>
            <button
                onClick={handleOpen}
                className="bg-primary-blue text-white rounded-full p-4 shadow-lg hover:bg-primary-blue-dark transition-transform hover:scale-105"
                aria-label="Abrir calendario de turnos"
            >
                <CalendarDaysIcon className="h-6 w-6" />
            </button>

            {isOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-center justify-center p-2 sm:p-4" onClick={handleClose}>
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col h-[95vh]" onClick={e => e.stopPropagation()}>
                        <header className="p-4 border-b flex items-center justify-between flex-shrink-0">
                             <div className="w-10"></div>
                            <h2 className="text-xl font-bold text-text-primary text-center">Calendario de Turnos</h2>
                            <button onClick={handleClose} className="p-2 rounded-full hover:bg-gray-200">
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </header>

                        <div className="p-4 flex-shrink-0 border-b flex flex-col sm:flex-row items-center justify-between gap-4">
                             <div className="flex items-center justify-center">
                                <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-gray-200"><BackIcon/></button>
                                <span className="w-48 text-center font-bold text-lg text-primary-blue">
                                    {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()}
                                </span>
                                <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-gray-200"><NextIcon className="transform rotate-180" /></button>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                                <div className="flex items-center space-x-2">
                                    <label htmlFor="shiftType" className="text-sm font-medium text-gray-700">Turno:</label>
                                    <select id="shiftType" value={config.shiftType || ''} onChange={handleShiftTypeChange} className="p-2 border border-gray-300 rounded-md text-sm">
                                        <option value="">Sin Turno Fijo</option>
                                        <option value="diurno">Diurno (L-V)</option>
                                        <option value="cuarto">Cuarto Turno (D, N, L, L)</option>
                                        <option value="tercer">Tercer Turno (D, D, L, L)</option>
                                    </select>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <label htmlFor="referenceDate" className="text-sm font-medium text-gray-700">Inicio de ciclo:</label>
                                    <input 
                                        type="date" 
                                        id="referenceDate" 
                                        value={config.referenceDate} 
                                        onChange={handleReferenceDateChange}
                                        disabled={!config.shiftType}
                                        className="p-1.5 border border-gray-300 rounded-md text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                                        title={!config.shiftType ? "Seleccione un tipo de turno para habilitar" : "Seleccione el primer día de su ciclo de turnos (Día 1)"}
                                    />
                                </div>
                                <button onClick={handleToggleExtraEdit} className={`flex items-center px-3 py-2 text-sm rounded-md font-semibold transition-colors ${isEditingExtras ? 'bg-primary-blue text-white' : 'bg-gray-200 text-gray-800'}`}>
                                    <EditIcon className="h-4 w-4 mr-1"/> {isEditingExtras ? 'Guardar Extras' : 'Editar Extras'}
                                </button>
                            </div>
                        </div>

                        <div className="flex-grow overflow-y-auto bg-gray-50">
                            <div className="grid grid-cols-7 text-center font-bold text-xs text-text-secondary border-b">
                                {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map(day => (
                                    <div key={day} className="py-2">{day}</div>
                                ))}
                            </div>
                            <div className="grid grid-cols-7">
                                {calendarDays.map((day, index) => {
                                    if (!day) return <div key={`empty-${index}`} className="border-r border-b"></div>;
                                    
                                    const shift = getShiftForDate(day, { ...config, extraShifts: isEditingExtras ? tempExtraShifts : config.extraShifts });
                                    const today = new Date();
                                    const isToday = day.getUTCFullYear() === today.getFullYear() && day.getUTCMonth() === today.getMonth() && day.getUTCDate() === today.getDate();
                                    
                                    const shiftDetails = shift ? shiftInfo[shift.type] : null;
                                    const Icon = shiftDetails?.icon;

                                    return (
                                        <div 
                                            key={day.toISOString()}
                                            onClick={() => handleToggleExtraDay(day)}
                                            className={`relative aspect-square border-r border-b p-1 flex flex-col justify-between transition-all duration-200
                                                ${shiftDetails ? shiftDetails.color : 'bg-white'} 
                                                ${isEditingExtras ? 'cursor-pointer hover:opacity-70' : ''}`}
                                        >
                                            <span className={`font-semibold text-xs ${isToday ? 'bg-primary-blue text-white rounded-full flex items-center justify-center w-5 h-5' : 'text-gray-700'}`}>
                                                {day.getUTCDate()}
                                            </span>
                                            {shiftDetails && Icon && (
                                                <div className="flex items-center justify-center h-full">
                                                    <Icon className={`h-5 w-5 ${shiftDetails.textColor}`} />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <Legend />
                    </div>
                </div>
            )}
        </>
    );
};

export default ShiftCalendar;
