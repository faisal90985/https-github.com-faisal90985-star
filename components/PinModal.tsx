import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (pin: string) => void;
  title: string;
  prompt: string;
  buttonText: string;
}

export const PinModal: React.FC<PinModalProps> = ({ isOpen, onClose, onVerify, title, prompt, buttonText }) => {
  const [pin, setPin] = useState<string[]>(['', '', '', '']);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPin(['', '', '', '']);
      setError('');
      // Use a small timeout to ensure the input is focused after the modal transition
      setTimeout(() => inputsRef.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    // Move to next input if a digit is entered
    if (value && index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pastedData) {
      const newPin = pastedData.padEnd(4, '').split('');
      setPin(newPin);
      // Focus on the next empty input after paste
      inputsRef.current[Math.min(pastedData.length, 3)]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullPin = pin.join('');
    if (fullPin.length !== 4) {
      setError('PIN must be 4 digits.');
      return;
    }
    setError('');
    onVerify(fullPin);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4" aria-modal="true" role="dialog" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm m-4 transform transition-all animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <div className="text-center">
          <h3 className="text-xl font-bold text-gray-900">{title}</h3>
          <p className="mt-2 text-sm text-gray-500">{prompt}</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="flex justify-center gap-2 sm:gap-3 my-6">
            {pin.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                type="tel" // Use "tel" to bring up numeric keyboard on mobile devices
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="w-14 h-16 text-3xl text-center border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
                aria-label={`PIN digit ${index + 1}`}
              />
            ))}
          </div>
          
          {error && (
            <div className="my-4 text-center text-sm font-medium text-red-600">
                {error}
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row-reverse gap-3">
            <button
              type="submit"
              disabled={pin.join('').length < 4}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-dark sm:w-auto sm:text-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {buttonText}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 sm:mt-0 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
