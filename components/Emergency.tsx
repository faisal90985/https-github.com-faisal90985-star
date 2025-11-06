
import React, { useState, useEffect, useCallback } from 'react';
import { EmergencyContact } from '../types';
import { callGoogleScript } from '../services/apiService';

interface EmergencyProps {
  isAdminLoggedIn: boolean;
  isManagementLoggedIn: boolean;
}

export const Emergency: React.FC<EmergencyProps> = ({ isAdminLoggedIn, isManagementLoggedIn }) => {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newContact, setNewContact] = useState<Partial<EmergencyContact>>({});

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callGoogleScript('getEmergencyContacts');
      setContacts(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        await callGoogleScript('postEmergencyContact', newContact);
        setIsFormOpen(false);
        setNewContact({});
        fetchContacts();
    } catch (error) {
        alert(`Failed to add contact: ${error}`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setNewContact({ ...newContact, [e.target.name]: e.target.value });
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-primary">Emergency Contacts</h2>
        {(isAdminLoggedIn || isManagementLoggedIn) && (
          <button onClick={() => setIsFormOpen(true)} className="bg-primary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
            Add Contact
          </button>
        )}
      </div>

      {isFormOpen && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md animate-fade-in-up">
                <h3 className="text-xl font-bold mb-4">Add Emergency Contact</h3>
                <form onSubmit={handleFormSubmit}>
                    <input type="text" name="type" placeholder="Category (e.g., Plumber)" value={newContact.type || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
                    <input type="text" name="name" placeholder="Contact Name" value={newContact.name || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
                    <input type="tel" name="phone" placeholder="Phone Number" value={newContact.phone || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
                    <textarea name="description" placeholder="Description/Notes" value={newContact.description || ''} onChange={handleInputChange} className="w-full p-2 border rounded mb-4"></textarea>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setIsFormOpen(false)} className="bg-gray-300 py-2 px-4 rounded">Cancel</button>
                        <button type="submit" className="bg-primary text-white py-2 px-4 rounded">Add Contact</button>
                    </div>
                </form>
            </div>
         </div>
      )}

      {loading ? <p>Loading contacts...</p> : (
        <div className="space-y-4">
          {contacts.length > 0 ? contacts.map(contact => (
            <div key={contact.id} className="bg-white rounded-lg p-5 shadow-md border-l-4 border-danger">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-danger">{contact.name}</h3>
                <span className="bg-red-100 text-danger text-xs font-semibold px-2 py-1 rounded-full">{contact.type}</span>
              </div>
              <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-2 text-lg font-semibold text-primary hover:underline">
                <span role="img" aria-label="Phone">📞</span>
                {contact.phone}
              </a>
              <p className="text-gray-600 my-2">{contact.description}</p>
            </div>
          )) : (
            <div className="text-center py-10 bg-white rounded-lg shadow">
                <div className="text-5xl mb-4">🚨</div>
                <p className="text-gray-500">No emergency contacts available.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};