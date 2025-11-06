
import React, { useState } from 'react';
import { villaData } from '../data/villaData';
import { Villa } from '../types';

interface VillaLocatorProps {
    isAdminLoggedIn: boolean;
}

export const VillaLocator: React.FC<VillaLocatorProps> = ({ isAdminLoggedIn }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [result, setResult] = useState<Villa | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.trim().toUpperCase();
    setSearchTerm(term);

    if (!term) {
      setResult(null);
      setNotFound(false);
      return;
    }

    let formattedTerm = term;
    if (term.includes('-')) {
        const parts = term.split('-');
        if (parts.length === 2 && !isNaN(parseInt(parts[1]))) {
            formattedTerm = `${parts[0]}-${parts[1].padStart(3, '0')}`;
        }
    }
    
    const villa = villaData[formattedTerm as keyof typeof villaData] as Villa | undefined;

    if (villa) {
      setResult(villa);
      setNotFound(false);
    } else {
      setResult(null);
      setNotFound(true);
    }
  };

  const DetailCard: React.FC<{ title: string; value: string }> = ({ title, value }) => (
    <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-primary">
      <h3 className="text-sm font-bold text-primary mb-1">{title}</h3>
      <p className="text-lg font-medium">{value || '-'}</p>
    </div>
  );

  return (
    <div className="bg-white rounded-lg p-6 shadow-md">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-primary mb-4">Find Your Villa</h2>
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearch}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-full text-lg focus:border-primary focus:outline-none transition-colors"
          placeholder="Enter villa number (e.g., A-01, B-252)"
        />
      </div>

      {(result || notFound) && (
        <div className="animate-fade-in">
          <h2 className="text-xl font-bold text-primary mb-4 border-b pb-2">Villa Details</h2>
          {result ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <DetailCard title="Category" value={result.category} />
              <DetailCard title="Street" value={result.street} />
              <DetailCard title="Block" value={result.block} />
              <DetailCard title="Villa Number" value={result.number} />
              <DetailCard title="Owner Name" value={result.ownerName} />
              <div className="sm:col-span-2 lg:col-span-4 bg-gray-50 rounded-lg p-4 border-l-4 border-primary">
                <h3 className="text-sm font-bold text-primary mb-2">Location Map</h3>
                <div className="aspect-w-16 aspect-h-9 rounded-md overflow-hidden">
                   <iframe src={result.mapLink} className="w-full h-64 border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">Villa not found. Please check the number and try again.</p>
          )}
        </div>
      )}
    </div>
  );
};
