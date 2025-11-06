import React, { useState, useEffect } from 'react';

type MartStatus = 'Open' | 'Closed' | 'Break';
const MART_OWNER_PASSWORD = 'faisalb108';
const LOCAL_STORAGE_KEY = 'saima_mart_status';

export const MartModal: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [status, setStatus] = useState<MartStatus>('Closed');
    const [isEditing, setIsEditing] = useState(false);
    const [password, setPassword] = useState('');
    const [isPasswordVerified, setIsPasswordVerified] = useState(false);
    const [tempStatus, setTempStatus] = useState<MartStatus>(status);

    useEffect(() => {
        const savedStatus = localStorage.getItem(LOCAL_STORAGE_KEY) as MartStatus | null;
        if (savedStatus && ['Open', 'Closed', 'Break'].includes(savedStatus)) {
            setStatus(savedStatus);
            setTempStatus(savedStatus);
        }
    }, []);

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === MART_OWNER_PASSWORD) {
            setIsPasswordVerified(true);
            setPassword('');
        } else {
            alert('Incorrect password.');
        }
    };

    const handleSaveStatus = () => {
        setStatus(tempStatus);
        localStorage.setItem(LOCAL_STORAGE_KEY, tempStatus);
        setIsEditing(false);
        setIsPasswordVerified(false);
        alert('Status updated successfully!');
    };

    const handleClose = () => {
        setIsOpen(false);
        setIsEditing(false);
        setIsPasswordVerified(false);
        setPassword('');
    };

    const getStatusInfo = (currentStatus: MartStatus) => {
        switch (currentStatus) {
            case 'Open':
                return {
                    text: 'Mart is Open',
                    shortText: 'Open',
                    color: 'text-green-600',
                    bg: 'bg-green-100',
                    buttonBg: 'bg-green-500 hover:bg-green-600',
                    icon: '✅',
                };
            case 'Closed':
                return {
                    text: 'Mart is Closed',
                    shortText: 'Closed',
                    color: 'text-red-600',
                    bg: 'bg-red-100',
                    buttonBg: 'bg-red-500 hover:bg-red-600',
                    icon: '❌',
                };
            case 'Break':
                return {
                    text: 'Namaz / Food Break',
                    shortText: 'Break',
                    color: 'text-amber-600',
                    bg: 'bg-amber-100',
                    buttonBg: 'bg-amber-500 hover:bg-amber-600',
                    icon: '⏱️',
                };
            default:
                return {
                    text: 'Mart is Closed',
                    shortText: 'Closed',
                    color: 'text-red-600',
                    bg: 'bg-red-100',
                    buttonBg: 'bg-red-500 hover:bg-red-600',
                    icon: '❌',
                };
        }
    };

    const statusInfo = getStatusInfo(status);
    const statusOptions: MartStatus[] = ['Open', 'Closed', 'Break'];

    return (
        <>
            <button 
                onClick={() => setIsOpen(true)} 
                className={`fixed top-40 right-5 z-40 text-white rounded-full h-12 px-5 text-base font-bold flex items-center justify-center gap-2 shadow-lg transition-all transform hover:scale-105 ${statusInfo.buttonBg}`}
            >
                <span className="text-2xl">🛒</span>
                <span>{statusInfo.shortText}</span>
            </button>
            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" onClick={handleClose}>
                    <div className="bg-white rounded-lg p-6 w-full max-w-sm animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold text-secondary text-center mb-4">🛒 Mart Status</h2>

                        {!isEditing ? (
                            <div className={`p-4 rounded-lg text-center ${statusInfo.bg}`}>
                                <span className="text-4xl">{statusInfo.icon}</span>
                                <p className={`text-xl font-bold mt-2 ${statusInfo.color}`}>{statusInfo.text}</p>
                            </div>
                        ) : !isPasswordVerified ? (
                            <form onSubmit={handlePasswordSubmit}>
                                <h3 className="text-lg font-semibold mb-2 text-center">Owner Verification</h3>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter owner password"
                                    className="w-full p-2 border rounded mb-2 text-center"
                                    required
                                />
                                <button type="submit" className="w-full bg-secondary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700">Verify</button>
                            </form>
                        ) : (
                            <div>
                                <h3 className="text-lg font-semibold mb-3 text-center">Update Status</h3>
                                <div className="space-y-2">
                                    {statusOptions.map(option => (
                                        <label key={option} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer">
                                            <input
                                                type="radio"
                                                name="status"
                                                value={option}
                                                checked={tempStatus === option}
                                                onChange={() => setTempStatus(option)}
                                                className="h-5 w-5 text-secondary focus:ring-secondary"
                                            />
                                            <span>{getStatusInfo(option).text}</span>
                                        </label>
                                    ))}
                                </div>
                                <button onClick={handleSaveStatus} className="w-full mt-4 bg-primary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-primary-dark">Save Changes</button>
                            </div>
                        )}

                        <div className="flex gap-2 mt-6">
                            {!isEditing && <button onClick={() => setIsEditing(true)} className="flex-1 bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg shadow">Change Status</button>}
                             {isEditing && <button onClick={() => { setIsEditing(false); setIsPasswordVerified(false); }} className="flex-1 bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg shadow">Cancel</button>}
                            <button onClick={handleClose} className="flex-1 bg-gray-500 text-white font-bold py-2 px-4 rounded-lg shadow">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};