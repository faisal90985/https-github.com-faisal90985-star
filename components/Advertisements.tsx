
import React, { useState, useEffect, useCallback } from 'react';
import { Ad } from '../types';
import { callGoogleScript } from '../services/apiService';
import { PinModal } from './PinModal';
import { AD_EXPIRY_HOURS } from '../constants';

const categories = ["All Ads", "Property", "Food", "Ladies Items", "Tution Center", "Missing Goods", "Health & Medicine", "Car Pooling", "Others"];

export const Advertisements: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [filteredAds, setFilteredAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [currentAd, setCurrentAd] = useState<Partial<Ad>>({});
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [activeCategory, setActiveCategory] = useState("All Ads");
  const [pinAction, setPinAction] = useState<{ type: 'submit' | 'edit' | 'delete', id?: string, callback: (pin: string) => void } | null>(null);

  const fetchAds = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callGoogleScript('getAds');
      const now = Date.now();
      const validAds: Ad[] = Array.isArray(result) ? result.filter(ad => ad.expiry > now) : [];
      setAds(validAds);
    } catch (error) {
      console.error("Error fetching ads:", error);
      setAds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  useEffect(() => {
    if (activeCategory === "All Ads") {
      setFilteredAds(ads);
    } else {
      setFilteredAds(ads.filter(ad => ad.category === activeCategory));
    }
  }, [ads, activeCategory]);

  const handlePinSubmit = (pin: string) => {
    if (pinAction) {
        pinAction.callback(pin);
    }
    setIsPinModalOpen(false);
    setPinAction(null);
  };
  
  const submitAd = async (pin: string) => {
    const expiry = Date.now() + AD_EXPIRY_HOURS * 60 * 60 * 1000;
    const adData = { ...currentAd, expiry, pin };
    const action = editingAd ? 'updateAd' : 'postAd';
    if (editingAd) adData.id = editingAd.id;

    try {
        await callGoogleScript(action, adData);
        setIsFormOpen(false);
        setEditingAd(null);
        setCurrentAd({});
        fetchAds();
    } catch (error) {
        alert(`Failed to submit ad: ${error}`);
    }
  };

  const deleteAd = async (pin: string) => {
    const id = pinAction?.id;
    if (!id) return;
    
    const adToDelete = ads.find(ad => ad.id === id);
    if(adToDelete?.pin && adToDelete.pin.toString() !== pin) {
        alert('Invalid PIN!');
        return;
    }

    try {
        await callGoogleScript('deleteAd', { id });
        fetchAds();
    } catch (error) {
        alert(`Failed to delete ad: ${error}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinAction({
        type: editingAd ? 'edit' : 'submit',
        callback: submitAd
    });
    setIsPinModalOpen(true);
  };

  const openEditForm = (ad: Ad) => {
    setEditingAd(ad);
    setCurrentAd(ad);
    setIsFormOpen(true);
  };
  
  const handleEditClick = (ad: Ad) => {
    setPinAction({
        type: 'edit',
        id: ad.id,
        callback: (pin) => {
            if (ad.pin && ad.pin.toString() === pin) {
                openEditForm(ad);
            } else {
                alert("Invalid PIN!");
            }
        }
    });
    setIsPinModalOpen(true);
  }

  const handleDeleteClick = (ad: Ad) => {
    setPinAction({
        type: 'delete',
        id: ad.id,
        callback: deleteAd
    });
    setIsPinModalOpen(true);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setCurrentAd({ ...currentAd, [e.target.name]: e.target.value });
  };
  
  const AdCard: React.FC<{ad: Ad}> = ({ ad }) => {
    const hoursLeft = Math.ceil((ad.expiry - Date.now()) / (1000 * 60 * 60));
    return (
        <div className="bg-white rounded-lg p-5 shadow-lg border border-gray-200 relative">
            <div className="absolute top-3 right-3 flex gap-2">
                <button onClick={() => handleEditClick(ad)} className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center hover:bg-yellow-500 transition-colors">✏️</button>
                <button onClick={() => handleDeleteClick(ad)} className="w-8 h-8 rounded-full bg-danger text-white flex items-center justify-center hover:bg-red-700 transition-colors">🗑️</button>
            </div>
            <div className="flex justify-between items-start mb-3 pb-3 border-b">
                <h3 className="text-xl font-bold text-primary pr-16">{ad.title}</h3>
                <span className="bg-primary-light text-primary text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap">{ad.category}</span>
            </div>
            {ad.category === 'Car Pooling' && (
                 <div className="text-sm bg-gray-50 p-3 rounded-md mb-3 border text-gray-600">
                    <p><strong>Time:</strong> {ad.poolTime || 'N/A'}</p>
                    <p><strong>Seats:</strong> {ad.poolSeats || 'N/A'}</p>
                    <p><strong>Area:</strong> {ad.poolArea || 'N/A'}</p>
                    <p><strong>Charges:</strong> {ad.poolCharges ? `Rs. ${ad.poolCharges}` : 'N/A'}</p>
                    <p><strong>Car:</strong> {ad.poolCar || 'N/A'}</p>
                </div>
            )}
            <p className="text-gray-600 mb-4">{ad.description}</p>
            <div className="flex justify-between items-center text-sm">
                <a href={`tel:${ad.phone}`} className="font-semibold text-primary hover:underline">{ad.phone}</a>
                <span className="text-red-500 font-medium">Expires in {hoursLeft}h</span>
            </div>
        </div>
    );
  };
  
  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-primary">Community Ads</h2>
            <button onClick={() => { setEditingAd(null); setCurrentAd({}); setIsFormOpen(true); }} className="bg-primary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
                Post Ad
            </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} 
                className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white text-gray-700 border'}`}>
                    {cat}
                </button>
            ))}
        </div>
        
        {isFormOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                <div className="bg-white rounded-lg p-6 w-full max-w-md animate-fade-in-up">
                    <h3 className="text-xl font-bold mb-4">{editingAd ? 'Edit' : 'Post'} Advertisement</h3>
                    <form onSubmit={handleFormSubmit}>
                        {/* Form fields */}
                        <select name="category" value={currentAd.category || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2">
                           {categories.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        {currentAd.category === 'Car Pooling' && (
                            <>
                               <input type="time" name="poolTime" placeholder="Time to Go" value={currentAd.poolTime || ''} onChange={handleInputChange} className="w-full p-2 border rounded mb-2" />
                                <input type="number" name="poolSeats" placeholder="Seats Available" value={currentAd.poolSeats || ''} onChange={handleInputChange} className="w-full p-2 border rounded mb-2" />
                                <input type="text" name="poolArea" placeholder="Area to Go" value={currentAd.poolArea || ''} onChange={handleInputChange} className="w-full p-2 border rounded mb-2" />
                                <input type="number" name="poolCharges" placeholder="Per Seat Charges (Rs)" value={currentAd.poolCharges || ''} onChange={handleInputChange} className="w-full p-2 border rounded mb-2" />
                                <input type="text" name="poolCar" placeholder="Car Make & Model" value={currentAd.poolCar || ''} onChange={handleInputChange} className="w-full p-2 border rounded mb-2" />
                            </>
                        )}
                        <input type="text" name="title" placeholder="Title" value={currentAd.title || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
                        <textarea name="description" placeholder="Description" value={currentAd.description || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2"></textarea>
                        <input type="tel" name="phone" placeholder="Phone Number" value={currentAd.phone || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-4" />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setIsFormOpen(false)} className="bg-gray-300 py-2 px-4 rounded">Cancel</button>
                            <button type="submit" className="bg-primary text-white py-2 px-4 rounded">{editingAd ? 'Update' : 'Submit'}</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
        
        {isPinModalOpen && <PinModal title={pinAction?.type === 'delete' ? 'Confirm Deletion' : 'Set Security PIN'} onClose={() => setIsPinModalOpen(false)} onVerify={handlePinSubmit} />}
        
        {loading ? (
             <p className="text-center text-gray-500">Loading ads...</p>
        ) : filteredAds.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {filteredAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
            </div>
        ) : (
            <div className="text-center py-10 bg-white rounded-lg shadow">
                 <div className="text-5xl mb-4">📢</div>
                 <p className="text-gray-500">No advertisements found in this category.</p>
            </div>
        )}
    </div>
  );
};
