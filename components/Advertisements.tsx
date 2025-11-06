import React, { useState, useEffect, useCallback } from 'react';
import { Ad } from '../types';
import { callGoogleScript } from '../services/apiService';
import { AD_EXPIRY_HOURS } from '../constants';

const categories = ["All Ads", "Property", "Food", "Ladies Items", "Tution Center", "Missing Goods", "Health & Medicine", "Others"];

export const Advertisements: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [filteredAds, setFilteredAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentAd, setCurrentAd] = useState<Partial<Ad>>({});
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [activeCategory, setActiveCategory] = useState("All Ads");
  
  const fetchAds = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callGoogleScript('getAds');
      const now = Date.now();
      const validAds: Ad[] = Array.isArray(result) ? result.filter(ad => ad.expiry > now).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) : [];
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
    setFilteredAds(
      activeCategory === "All Ads"
        ? ads
        : ads.filter(ad => ad.category === activeCategory)
    );
  }, [ads, activeCategory]);

  const submitAd = async () => {
    const action = editingAd ? 'updateAd' : 'postAd';
    let adData: Record<string, any>;

    if (editingAd) {
      adData = {
        id: editingAd.id,
        villa: currentAd.villa,
        title: currentAd.title,
        description: currentAd.description,
        phone: currentAd.phone,
        category: currentAd.category,
      };
    } else {
      const expiry = Date.now() + AD_EXPIRY_HOURS * 60 * 60 * 1000;
      adData = {
        villa: currentAd.villa,
        title: currentAd.title,
        description: currentAd.description,
        phone: currentAd.phone,
        category: currentAd.category,
        expiry: expiry,
      };
    }
    
    Object.keys(adData).forEach(key => {
        if (adData[key] === undefined || adData[key] === null) {
            delete adData[key];
        }
    });

    try {
      setLoading(true);
      await callGoogleScript(action, adData);
      setIsFormOpen(false);
      setEditingAd(null);
      setCurrentAd({});
      fetchAds();
    } catch (error) {
      alert(`Failed to submit ad: ${(error as Error).message}`);
      setLoading(false);
    }
  };

  const deleteAd = async (id: string) => {
    if (!id) return;
    try {
      setLoading(true);
      await callGoogleScript('deleteAd', { id });
      fetchAds();
    } catch (error) {
      alert(`Failed to delete ad: ${(error as Error).message}`);
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitAd();
  };

  const openEditForm = (ad: Ad) => {
    if (!ad.villa) { // Legacy ad handling
        if (window.confirm("This is an older ad without a villa number. Do you want to edit it? You'll need to add a villa number.")) {
            setEditingAd(ad);
            setCurrentAd(ad);
            setIsFormOpen(true);
        }
        return;
    }
    
    // New ad with villa number verification
    const enteredVilla = window.prompt("To edit this ad, please enter your villa number (e.g., A-01):");
    if (enteredVilla === null) return; // User cancelled
    
    const normalizedEnteredVilla = enteredVilla.trim().toUpperCase().replace(/\s/g, '');
    const normalizedAdVilla = ad.villa.trim().toUpperCase().replace(/\s/g, '');

    if (normalizedEnteredVilla === normalizedAdVilla) {
        setEditingAd(ad);
        setCurrentAd(ad);
        setIsFormOpen(true);
    } else {
        alert("Incorrect villa number. You cannot edit this ad.");
    }
  };
  
  const handleDeleteClick = (ad: Ad) => {
    if (!ad.villa) { // Legacy ad handling
        if (window.confirm('This is an older ad without a villa number. Are you sure you want to permanently delete it?')) {
            deleteAd(ad.id);
        }
        return;
    }

    // New ad with villa number verification
    const enteredVilla = window.prompt("To delete this ad, please enter your villa number (e.g., A-01):");
    if (enteredVilla === null) return; // User cancelled
    
    const normalizedEnteredVilla = enteredVilla.trim().toUpperCase().replace(/\s/g, '');
    const normalizedAdVilla = ad.villa.trim().toUpperCase().replace(/\s/g, '');

    if (normalizedEnteredVilla === normalizedAdVilla) {
        if (window.confirm('Are you sure you want to permanently delete this ad?')) {
            deleteAd(ad.id);
        }
    } else {
        alert("Incorrect villa number. You cannot delete this ad.");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isNumber = type === 'number';
    setCurrentAd({ ...currentAd, [name]: isNumber && value !== '' ? Number(value) : value });
  };
  
  const AdCard: React.FC<{ad: Ad}> = ({ ad }) => {
    const hoursLeft = Math.ceil((ad.expiry - Date.now()) / (1000 * 60 * 60));
    return (
        <div className="bg-white rounded-lg p-5 shadow-lg border border-gray-200 relative">
            <div className="absolute top-3 right-3 flex gap-2">
                <button onClick={() => openEditForm(ad)} className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center hover:bg-yellow-500 transition-colors" aria-label="Edit Ad">✏️</button>
                <button onClick={() => handleDeleteClick(ad)} className="w-8 h-8 rounded-full bg-danger text-white flex items-center justify-center hover:bg-red-700 transition-colors" aria-label="Delete Ad">🗑️</button>
            </div>
            <div className="flex justify-between items-start mb-3 pb-3 border-b">
                <h3 className="text-xl font-bold text-primary pr-16">{ad.title}</h3>
                <span className="bg-primary-light text-primary text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap">{ad.category}</span>
            </div>
            <p className="text-gray-600 mb-4 whitespace-pre-wrap">{ad.description}</p>
            <div className="flex justify-between items-center text-sm">
                <div>
                    <a href={`tel:${ad.phone}`} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                        <span role="img" aria-label="Phone">📞</span>
                        {ad.phone}
                    </a>
                    {ad.villa && <p className="text-xs text-gray-500 mt-1">From Villa: <span className="font-medium">{ad.villa}</span></p>}
                </div>
                <span className="text-red-500 font-medium">Expires in ~{hoursLeft}h</span>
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

        <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
            {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} 
                className={`px-4 py-2 text-sm font-medium rounded-full transition-colors flex-shrink-0 ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white text-gray-700 border'}`}>
                    {cat}
                </button>
            ))}
        </div>
        
        {isFormOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                <div className="bg-white rounded-lg p-6 w-full max-w-md animate-fade-in-up overflow-y-auto max-h-full">
                    <h3 className="text-xl font-bold mb-4">{editingAd ? 'Edit' : 'Post'} Advertisement</h3>
                    <form onSubmit={handleFormSubmit}>
                        <input type="text" name="villa" placeholder="Your Villa Number (e.g., A-01)" value={currentAd.villa || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
                        <select name="category" value={currentAd.category || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2">
                           <option value="">Select Category</option>
                           {categories.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input type="text" name="title" placeholder="Title" value={currentAd.title || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" maxLength={100}/>
                        <textarea name="description" placeholder="Description" value={currentAd.description || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" rows={4} maxLength={500}></textarea>
                        <input type="tel" name="phone" placeholder="Phone Number" value={currentAd.phone || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-4" />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setIsFormOpen(false)} className="bg-gray-300 py-2 px-4 rounded">Cancel</button>
                            <button type="submit" className="bg-primary text-white py-2 px-4 rounded">{editingAd ? 'Update' : 'Submit'}</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
        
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
