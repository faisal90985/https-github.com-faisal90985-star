
import React, { useState, useEffect, useCallback } from 'react';
import { Complaint } from '../types';
import { callGoogleScript } from '../services/apiService';
import { PinModal } from './PinModal';

interface ComplaintsProps {
  isManagementLoggedIn: boolean;
}

export const Complaints: React.FC<ComplaintsProps> = ({ isManagementLoggedIn }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentComplaint, setCurrentComplaint] = useState<Partial<Complaint>>({});
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinAction, setPinAction] = useState<{ type: string, id?: string, callback: (pin: string) => void } | null>(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callGoogleScript('getComplaints');
      setComplaints(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);
  
  const handlePinSubmit = (pin: string) => {
    pinAction?.callback(pin);
    setIsPinModalOpen(false);
    setPinAction(null);
  };
  
  const submitComplaint = async (pin: string) => {
    const action = editingComplaint ? 'updateComplaint' : 'postComplaint';
    const complaintData = { ...currentComplaint, pin };
    if (editingComplaint) complaintData.id = editingComplaint.id;

    try {
        await callGoogleScript(action, complaintData);
        setIsFormOpen(false);
        setEditingComplaint(null);
        setCurrentComplaint({});
        fetchComplaints();
    } catch(error) {
        alert(`Failed to submit complaint: ${error}`);
    }
  };

  const deleteComplaint = async (pin: string) => {
    const id = pinAction?.id;
    if (!id) return;
    
    const complaintToDelete = complaints.find(c => c.id === id);
    if(complaintToDelete?.pin && complaintToDelete.pin.toString() !== pin) {
        alert('Invalid PIN!');
        return;
    }

    try {
        await callGoogleScript('deleteComplaint', { id });
        fetchComplaints();
    } catch(error) {
        alert(`Failed to delete complaint: ${error}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinAction({
      type: editingComplaint ? 'edit' : 'submit',
      callback: submitComplaint
    });
    setIsPinModalOpen(true);
  };
  
  const handleEditClick = (complaint: Complaint) => {
     setPinAction({
        type: 'edit',
        id: complaint.id,
        callback: (pin) => {
            if (complaint.pin && complaint.pin.toString() === pin) {
                setEditingComplaint(complaint);
                setCurrentComplaint(complaint);
                setIsFormOpen(true);
            } else {
                alert("Invalid PIN!");
            }
        }
    });
    setIsPinModalOpen(true);
  }

  const handleDeleteClick = (complaint: Complaint) => {
    setPinAction({
      type: 'delete',
      id: complaint.id,
      callback: deleteComplaint
    });
    setIsPinModalOpen(true);
  };
  
  const handleStatusChange = async (id: string, field: 'noted' | 'resolved', value: boolean) => {
      if(!isManagementLoggedIn) {
          alert("Only management can update status.");
          return;
      }
      const updateData: any = { id, [field]: value };
      if(field === 'resolved' && value) {
          updateData.resolvedDate = new Date().toISOString();
      }
      try {
          await callGoogleScript('updateComplaintStatus', updateData);
          fetchComplaints();
      } catch (error) {
          alert(`Failed to update status: ${error}`);
          // Re-fetch to revert optimistic UI if needed
          fetchComplaints();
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
              <input type="text" name="villa" placeholder="Your Villa Number" value={currentComplaint.villa || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
              <input type="text" name="title" placeholder="Complaint Title" value={currentComplaint.title || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
              <textarea name="description" placeholder="Complaint Details" value={currentComplaint.description || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-4"></textarea>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsFormOpen(false)} className="bg-gray-300 py-2 px-4 rounded">Cancel</button>
                <button type="submit" className="bg-primary text-white py-2 px-4 rounded">{editingComplaint ? 'Update' : 'Submit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isPinModalOpen && <PinModal title={pinAction?.type === 'delete' ? 'Confirm Deletion' : 'Set Security PIN'} onClose={() => setIsPinModalOpen(false)} onVerify={handlePinSubmit} />}

      {loading ? <p>Loading complaints...</p> : (
        <div className="space-y-4">
          {complaints.length > 0 ? complaints.map(complaint => (
            <div key={complaint.id} className="bg-white rounded-lg p-5 shadow-md border-l-4 border-warning relative">
              <div className="absolute top-3 right-3 flex gap-2">
                 <button onClick={() => handleEditClick(complaint)} className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center hover:bg-yellow-500">✏️</button>
                 <button onClick={() => handleDeleteClick(complaint)} className="w-8 h-8 rounded-full bg-danger text-white flex items-center justify-center hover:bg-red-700">🗑️</button>
              </div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-warning pr-16">{complaint.title}</h3>
                <span className="bg-orange-100 text-warning text-xs font-semibold px-2 py-1 rounded-full">{complaint.villa}</span>
              </div>
              <p className="text-gray-600 mb-4">{complaint.description}</p>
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
              <p className="text-xs text-gray-400 mt-3">Submitted: {new Date(complaint.timestamp).toLocaleDateString()}</p>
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
