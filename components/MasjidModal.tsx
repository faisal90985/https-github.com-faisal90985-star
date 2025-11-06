
import React, { useState, useEffect } from 'react';
import { NamazData } from '../types';

interface MasjidModalProps {
    isAdmin: boolean;
}

const initialNamazData: NamazData = {
    fajr: '06:10', zuhar: '13:30', asar: '16:45', maghrib: '18:00',
    isha: '20:00', jumma: '14:00', imam: 'Janab Zulfiqar Sahab',
    moazin: 'Janab Salman Sahab', khadim: 'Janab Khalil Sahab'
};

export const MasjidModal: React.FC<MasjidModalProps> = ({ isAdmin }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [timings, setTimings] = useState<NamazData>(initialNamazData);

    useEffect(() => {
        const savedTimings = localStorage.getItem('saima_namaz_timings');
        if (savedTimings) {
            setTimings(JSON.parse(savedTimings));
        }
    }, []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem('saima_namaz_timings', JSON.stringify(timings));
        setIsEditing(false);
        alert('Timings saved!');
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTimings({...timings, [e.target.name]: e.target.value });
    }

    const formatTime = (timeStr: string) => {
        if (!timeStr) return '';
        const [hours, minutes] = timeStr.split(':');
        const h = parseInt(hours, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 || 12;
        return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    };

    const TimeRow: React.FC<{label: string, time: string}> = ({label, time}) => (
        <div className="flex justify-between items-center py-2 border-b">
            <span className="font-semibold text-gray-700">{label}:</span>
            <span className="font-mono text-primary font-bold">{formatTime(time)}</span>
        </div>
    );

    const StaffRow: React.FC<{role: string, name: string}> = ({role, name}) => (
        <div className="flex justify-between items-center py-1">
            <span className="text-sm text-gray-600">{role}:</span>
            <span className="text-sm font-medium">{name}</span>
        </div>
    );

    return (
        <>
            <button onClick={() => setIsOpen(true)} className="fixed top-24 right-5 z-40 bg-primary text-white rounded-full w-14 h-14 text-3xl flex items-center justify-center shadow-lg hover:bg-primary-dark transition-transform hover:scale-110">
                🕌
            </button>
            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" onClick={() => setIsOpen(false)}>
                    <div className="bg-white rounded-lg p-6 w-full max-w-sm animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold text-primary text-center mb-4">🕌 Masjid Timings</h2>
                        
                        {!isEditing ? (
                             <>
                                <div className="space-y-2">
                                    <TimeRow label="Fajr" time={timings.fajr} />
                                    <TimeRow label="Zuhar" time={timings.zuhar} />
                                    <TimeRow label="Asar" time={timings.asar} />
                                    <TimeRow label="Maghrib" time={timings.maghrib} />
                                    <TimeRow label="Isha" time={timings.isha} />
                                    <TimeRow label="Jumma" time={timings.jumma} />
                                </div>
                                <div className="mt-6 pt-4 border-t">
                                    <StaffRow role="Imam" name={timings.imam} />
                                    <StaffRow role="Moazin" name={timings.moazin} />
                                    <StaffRow role="Khadim" name={timings.khadim} />
                                </div>
                             </>
                        ) : (
                            <form onSubmit={handleSave}>
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    {Object.keys(initialNamazData).slice(0,6).map(key => (
                                        <div key={key}>
                                            <label className="capitalize text-sm font-medium">{key}</label>
                                            <input type="time" name={key} value={(timings as any)[key]} onChange={handleInputChange} className="w-full p-1 border rounded" />
                                        </div>
                                    ))}
                                </div>
                                 <div className="space-y-2">
                                     <input type="text" name="imam" placeholder="Imam" value={timings.imam} onChange={handleInputChange} className="w-full p-2 border rounded" />
                                     <input type="text" name="moazin" placeholder="Moazin" value={timings.moazin} onChange={handleInputChange} className="w-full p-2 border rounded" />
                                     <input type="text" name="khadim" placeholder="Khadim" value={timings.khadim} onChange={handleInputChange} className="w-full p-2 border rounded" />
                                 </div>
                                 <button type="submit" className="w-full mt-4 bg-primary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-primary-dark">Save Changes</button>
                            </form>
                        )}
                       
                        <div className="flex gap-2 mt-6">
                            {isAdmin && <button onClick={() => setIsEditing(!isEditing)} className="flex-1 bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg shadow">{isEditing ? 'Cancel' : 'Edit'}</button>}
                            <button onClick={() => setIsOpen(false)} className="flex-1 bg-gray-500 text-white font-bold py-2 px-4 rounded-lg shadow">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
