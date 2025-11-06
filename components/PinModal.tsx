
import React, { useState, useRef, KeyboardEvent } from 'react';

interface PinModalProps {
  title: string;
  onClose: () => void;
  onVerify: (pin: string) => void;
}

export const PinModal: React.FC<PinModalProps> = ({ title, onClose, onVerify }) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    if (value && index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = () => {
    const fullPin = pin.join('');
    if (fullPin.length === 4) {
      onVerify(fullPin);
    } else {
      alert('Please enter a 4-digit PIN.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-[100] p-4">
      <div className="bg-white rounded-lg p-8 w-full max-w-sm text-center animate-fade-in-up">
        <h2 className="text-xl font-bold text-primary mb-2">{title}</h2>
        <p className="text-gray-600 mb-6 text-sm">You'll need this PIN to edit or delete your post later.</p>

        <div className="flex justify-center gap-3 mb-6">
          {pin.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-14 h-16 text-3xl text-center border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
            />
          ))}
        </div>
        
        <p className="text-xs text-red-500 mb-4">⚠️ Important: Remember this PIN!</p>

        <div className="flex flex-col gap-2">
           <button onClick={handleSubmit} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
            Set PIN & Continue
          </button>
          <button onClick={onClose} className="w-full bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
