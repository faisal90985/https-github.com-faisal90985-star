
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gradient-to-r from-primary to-primary-dark text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🏡</span>
          <h1 className="text-xl font-semibold">Saima Villas Portal</h1>
        </div>
      </div>
    </header>
  );
};
