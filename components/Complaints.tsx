import React, { useState, useEffect, useCallback } from 'react';
import { Complaint } from '../types';
import { callGoogleScript } from '../services/apiService';

interface ComplaintsProps {
  isManagementLoggedIn: boolean;
}

export const Complaints: React.FC<ComplaintsProps> = ({ isManagementLoggedIn }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentComplaint, setCurrentComplaint] = useState<Partial<Complaint>>({});
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);
  
  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callGoogleScript('getComplaints');
      setComplaints(Array.isArray(result) ? result.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) : []);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);
  
  const submitComplaint = async () => {
    const action = editingComplaint ? 'updateComplaint' : 'postComplaint';
    let complaintData: Record<string, any>;

    if (editingComplaint) {
        complaintData = {
            id: editingComplaint.id,
            villa: currentComplaint.villa,
            title: currentComplaint.title,
            description: currentComplaint.description,
        };
    } else {
        complaintData = { ...currentComplaint };
    }

    Object.keys(complaintData).forEach(key => {
        if (complaintData[key] === undefined || complaintData[key] === null) {
            delete complaintData[key];
        }
    });

    try {
      setLoading(true);
      await callGoogleScript(action, complaintData);
      setIsFormOpen(false);
      setEditingComplaint(null);
      setCurrentComplaint({});
      fetchComplaints();
    } catch(error) {
      alert(`Failed to submit complaint: ${(error as Error).message}`);
      setLoading(false);
    }
  };

  const deleteComplaint = async (id: string) => {
    if (!id) return;
    try {
      setLoading(true);
      await callGoogleScript('deleteComplaint', { id });
      fetchComplaints();
    } catch(error) {
      alert(`Failed to delete complaint: ${(error as Error).message}`);
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitComplaint();
  };
  
  const openEditForm = (complaint: Complaint) => {
    if (!complaint.villa) {
        if (window.confirm("This is an older complaint without a villa number. To edit it, you must add one. Continue?")) {
            setEditingComplaint(complaint);
            setCurrentComplaint(complaint);
            setIsFormOpen(true);
        }
        return;
    }

    const enteredVilla = window.prompt("To edit this complaint, please enter your villa number (e.g., A-01):");
    if (enteredVilla === null) return; // User cancelled

    const normalizedEnteredVilla = enteredVilla.trim().toUpperCase().replace(/\s/g, '');
    const normalizedComplaintVilla = complaint.villa.trim().toUpperCase().replace(/\s/g, '');

    if (normalizedEnteredVilla === normalizedComplaintVilla) {
        setEditingComplaint(complaint);
        setCurrentComplaint(complaint);
        setIsFormOpen(true);
    } else {
        alert("Incorrect villa number. You cannot edit this complaint.");
    }
  };

  const handleDeleteClick = (complaint: Complaint) => {
    if (!complaint.villa) {
        if (window.confirm('This is an older complaint without a villa number. Are you sure you want to permanently delete it?')) {
            deleteComplaint(complaint.id);
        }
        return;
    }
      
    const enteredVilla = window.prompt("To delete this complaint, please enter your villa number (e.g., A-01):");
    if (enteredVilla === null) return; // User cancelled

    const normalizedEnteredVilla = enteredVilla.trim().toUpperCase().replace(/\s/g, '');
    const normalizedComplaintVilla = complaint.villa.trim().toUpperCase().replace(/\s/g, '');

    if (normalizedEnteredVilla === normalizedComplaintVilla) {
        if (window.confirm('Are you sure you want to permanently delete this complaint? This action cannot be undone.')) {
            deleteComplaint(complaint.id);
        }
    } else {
        alert("Incorrect villa number. You cannot delete this complaint.");
    }
  };
  
  const handleStatusChange = async (id: string, field: 'noted' | 'resolved', value: boolean) => {
    if(!isManagementLoggedIn) {
        alert("Only management can update status.");
        return;
    }
    const updateData: any = { id, [field]: value };
    if(field === 'resolved' && value) {
        updateData.resolvedDate = new Date().toISOString();
    } else if (field === 'resolved' && !value) {
        updateData.resolvedDate = ''; // Clear the resolved date
    }
    
    // Optimistic UI update
    const originalComplaints = [...complaints];
    setComplaints(complaints.map(c => c.id === id ? {...c, [field]: value} : c));

    try {
        await callGoogleScript('updateComplaintStatus', updateData);
        // On success, we don't need to do anything as UI is already updated
        // Optionally re-fetch to get server-confirmed state
        fetchComplaints();
    } catch (error) {
        alert(`Failed to update status: ${error}`);
        setComplaints(originalComplaints); // Revert on failure
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCurrentComplaint({ ...currentComplaint, [e.target.name]: e.target.value });
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-primary">Complaints</h2>
        <button onClick={() => { setEditingComplaint(null); setCurrentComplaint({}); setIsFormOpen(true); }} className="bg-primary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
          Post Complaint
        </button>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md animate-fade-in-up">
            <h3 className="text-xl font-bold mb-4">{editingComplaint ? 'Edit' : 'Submit'} Complaint</h3>
            <form onSubmit={handleFormSubmit}>
              <input type="text" name="villa" placeholder="Your Villa Number (e.g., A-01)" value={currentComplaint.villa || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
              <input type="text" name="title" placeholder="Complaint Title" value={currentComplaint.title || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" maxLength={100} />
              <textarea name="description" placeholder="Complaint Details" value={currentComplaint.description || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-4" rows={4} maxLength={500}></textarea>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsFormOpen(false)} className="bg-gray-300 py-2 px-4 rounded">Cancel</button>
                <button type="submit" className="bg-primary text-white py-2 px-4 rounded">{editingComplaint ? 'Update' : 'Submit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <p>Loading complaints...</p> : (
        <div className="space-y-4">
          {complaints.length > 0 ? complaints.map(complaint => (
            <div key={complaint.id} className="bg-white rounded-lg p-5 shadow-md border-l-4 border-warning relative">
              <div className="absolute top-3 right-3 flex gap-2">
                 <button onClick={() => openEditForm(complaint)} className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center hover:bg-yellow-500" aria-label="Edit Complaint">✏️</button>
                 <button onClick={() => handleDeleteClick(complaint)} className="w-8 h-8 rounded-full bg-danger text-white flex items-center justify-center hover:bg-red-700" aria-label="Delete Complaint">🗑️</button>
              </div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-warning pr-16">{complaint.title}</h3>
                <span className="bg-orange-100 text-warning text-xs font-semibold px-2 py-1 rounded-full">{complaint.villa}</span>
              </div>
              <p className="text-gray-600 mb-4 whitespace-pre-wrap">{complaint.description}</p>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={complaint.noted} onChange={(e) => handleStatusChange(complaint.id, 'noted', e.target.checked)} disabled={!isManagementLoggedIn} className="h-5 w-5 rounded text-primary focus:ring-primary"/>
                    <span>Noted</span>
                </label>
                 <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={complaint.resolved} onChange={(e) => handleStatusChange(complaint.id, 'resolved', e.target.checked)} disabled={!isManagementLoggedIn} className="h-5 w-5 rounded text-primary focus:ring-primary"/>
                    <span>Resolved</span>
                </label>
              </div>
              <p className="text-xs text-gray-400 mt-3">Submitted: {new Date(complaint.timestamp).toLocaleString()}</p>
              {complaint.resolvedDate && <p className="text-xs text-green-600">Resolved: {new Date(complaint.resolvedDate).toLocaleString()}</p>}
            </div>
          )) : (
             <div className="text-center py-10 bg-white rounded-lg shadow">
                 <div className="text-5xl mb-4">📝</div>
                 <p className="text-gray-500">No complaints have been submitted.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};