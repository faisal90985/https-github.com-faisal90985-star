
import React, { useState, useEffect } from 'react';
import { callGoogleScript } from '../services/apiService';
import { ADMIN_PASSWORD } from '../constants';

interface AdminProps {
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (isLoggedIn: boolean) => void;
}

export const Admin: React.FC<AdminProps> = ({ isAdminLoggedIn, setIsAdminLoggedIn }) => {
  const [password, setPassword] = useState('');
  const [mgmtPassword, setMgmtPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      setPassword('');
    } else {
      alert('Invalid admin password');
    }
  };

  const handleSetMgmtPassword = async () => {
    if (mgmtPassword) {
      await callGoogleScript('setManagementPassword', { password: mgmtPassword });
      alert('Management password set successfully!');
      setMgmtPassword('');
    } else {
      alert('Please enter a password.');
    }
  };
  
  const handleDataAction = async (action: string, confirmMessage: string) => {
      if(window.confirm(confirmMessage)) {
          // These actions don't exist in the provided script, so we just show an alert.
          // In a real scenario, you would call `callGoogleScript(action)`.
          alert(`Action '${action}' simulated successfully!`);
          // For example: await callGoogleScript(action);
      }
  }

  if (!isAdminLoggedIn) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-md max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-primary mb-4 text-center">Admin Panel</h2>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            className="w-full p-3 border rounded mb-4"
            required
          />
          <button type="submit" className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
            Admin Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-md">
      <h2 className="text-2xl font-bold text-primary mb-6">Admin Control Panel</h2>

      <div className="space-y-6">
        <div className="p-4 border rounded-lg">
            <h3 className="font-bold text-lg mb-2">Management Access</h3>
            <div className="flex gap-2 items-center">
                <input type="password" value={mgmtPassword} onChange={e => setMgmtPassword(e.target.value)} placeholder="Set Management Password" className="flex-grow p-2 border rounded"/>
                <button onClick={handleSetMgmtPassword} className="bg-secondary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700 transition-colors">Set</button>
            </div>
        </div>

        <div className="p-4 border rounded-lg">
            <h3 className="font-bold text-lg mb-2">Data Management</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button onClick={() => handleDataAction('clearExpiredAds', 'Are you sure you want to clear all expired ads?')} className="w-full bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-yellow-600 transition-colors">Clear Expired Ads</button>
                <button onClick={() => handleDataAction('clearResolvedComplaints', 'Are you sure you want to clear all resolved complaints?')} className="w-full bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-yellow-600 transition-colors">Clear Resolved Complaints</button>
            </div>
        </div>
        
         <button onClick={() => setIsAdminLoggedIn(false)} className="w-full mt-6 bg-gray-500 text-white font-bold py-3 px-4 rounded-lg shadow hover:bg-gray-600 transition-colors">
            Logout
          </button>
      </div>
    </div>
  );
};
