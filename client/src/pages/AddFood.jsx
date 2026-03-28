import React, { useState } from 'react';
import { foodService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Soup, Calendar, Package, MapPin, Plus, RefreshCw, Clock, ShieldCheck, Camera, X } from 'lucide-react';

import { toast } from 'react-toastify';


const AddFood = () => {
  const [formData, setFormData] = useState({
    title: '',
    quantity: '',
    manufacturingDate: '',
    expiryTime: '',
    lat: '',
    lng: ''
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const [verification, setVerification] = useState({
    fresh: false,
    packed: false,
    safe: false
  });


  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const navigate = useNavigate();

  const handleDetectLocation = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6)
        }));
        setLocating(false);
      },
      (error) => {
        console.error("Location error:", error);
        alert("Unable to fetch location. Using default location (Chennai).");
        setFormData(prev => ({
          ...prev,
          lat: 13.0827,
          lng: 80.2707
        }));
        setLocating(false);
      }
    );
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        return toast.error("Image size must be less than 2MB");
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side Validation
    const manDate = new Date(formData.manufacturingDate);
    const expDate = new Date(formData.expiryTime);
    const now = new Date();

    if (manDate > now) {
      return toast.error("Manufacturing date cannot be in the future");
    }
    if (manDate >= expDate) {
      return toast.error("Expiry time must be after manufacturing date");
    }
    if (!verification.fresh || !verification.packed || !verification.safe) {
      return toast.error("Please confirm all safety checks before listing");
    }
    if (!image) {
      return toast.error("Please upload a photo for AI safety analysis");
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('image', image);
      data.append('title', formData.title);
      data.append('quantity', formData.quantity);
      data.append('manufacturingDate', formData.manufacturingDate);
      data.append('expiryTime', formData.expiryTime);
      data.append('isVerifiedByDonor', true);
      data.append('location', JSON.stringify({
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng)
      }));

      await foodService.addFood(data);
      toast.success('🍱 Image Analyzed & Food Listed Successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Error: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };




  return (
    <div className="max-w-2xl mx-auto px-4 pb-12">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-slate-800 mb-2">New Food Listing</h1>
        <p className="text-slate-500 font-medium">Add surplus food to the Smart FoodBridge network</p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Food Photograph (for AI Inspection)</label>
            {!preview ? (
              <label className="border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all group">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Camera className="text-slate-400" size={32} />
                </div>
                <p className="font-bold text-slate-500 text-sm">Click to upload photo</p>
                <p className="text-slate-400 text-xs mt-1">PNG, JPG or WEBP (Max 2MB)</p>
                <input type="file" className="hidden" accept="image/*" onChange={handleImage} />
              </label>
            ) : (
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 h-64 bg-slate-50">
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => { setImage(null); setPreview(null); }}
                  className="absolute top-4 right-4 p-2 bg-rose-500 text-white rounded-full shadow-lg hover:bg-rose-600 transition-all"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-2xl border border-white/20 flex items-center gap-2">
                  <RefreshCw className="text-primary animate-spin" size={16} />
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider italic">AI Analyzing Quality...</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Food Title</label>

            <div className="relative">
              <Soup className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder="Delicious Surplus Lunch Packages"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 tracking-tight">Quantity (Units)</label>
              <div className="relative">
                <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="number"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                  placeholder="20"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 tracking-tight">Manufacturing Date</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="date"
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                  value={formData.manufacturingDate}
                  onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 tracking-tight">Expiry Time</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="datetime-local"
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                value={formData.expiryTime}
                onChange={(e) => setFormData({ ...formData, expiryTime: e.target.value })}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400 flex items-center gap-1 italic">
              <ShieldCheck size={12} /> Expiry time helps NGOs prioritize urgent deliveries
            </p>
          </div>


          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-bold text-slate-700">Donation Location</label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="text-xs font-black uppercase tracking-widest px-3 py-1.5 bg-primary text-white rounded-lg flex items-center gap-1.5 hover:bg-blue-600 transition-all disabled:opacity-50"
              >
                {locating ? <RefreshCw className="animate-spin" size={12} /> : <MapPin size={12} />}
                {locating ? 'Detecting...' : 'Detect My Location'}
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase">Latitude</label>
                <input
                  readOnly
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-500 font-mono text-sm cursor-not-allowed"
                  placeholder="0.000000"
                  value={formData.lat}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase">Longitude</label>
                <input
                  readOnly
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-500 font-mono text-sm cursor-not-allowed"
                  placeholder="0.000000"
                  value={formData.lng}
                />
              </div>
            </div>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-2">
              <ShieldCheck size={16} /> Food Safety & Quality Commitment
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 border-emerald-200 flex items-center justify-center transition-all ${verification.fresh ? 'bg-emerald-500 border-emerald-500' : 'bg-white'}`}>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={verification.fresh}
                    onChange={() => setVerification({...verification, fresh: !verification.fresh})}
                  />
                  {verification.fresh && <Plus size={14} className="text-white rotate-45" />}
                </div>
                <span className="text-sm text-slate-600 font-medium group-hover:text-emerald-700 transition-colors">Food is freshly prepared and within safe consumption limits</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 border-emerald-200 flex items-center justify-center transition-all ${verification.packed ? 'bg-emerald-500 border-emerald-500' : 'bg-white'}`}>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={verification.packed}
                    onChange={() => setVerification({...verification, packed: !verification.packed})}
                  />
                  {verification.packed && <Plus size={14} className="text-white rotate-45" />}
                </div>
                <span className="text-sm text-slate-600 font-medium group-hover:text-emerald-700 transition-colors">Properly packed and sealed for safe transportation</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 border-emerald-200 flex items-center justify-center transition-all ${verification.safe ? 'bg-emerald-500 border-emerald-500' : 'bg-white'}`}>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={verification.safe}
                    onChange={() => setVerification({...verification, safe: !verification.safe})}
                  />
                  {verification.safe && <Plus size={14} className="text-white rotate-45" />}
                </div>
                <span className="text-sm text-slate-600 font-medium group-hover:text-emerald-700 transition-colors">I confirm this food is safe for consumption</span>
              </label>
            </div>
          </div>

          <div className="pt-4 flex gap-4">

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[2] py-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  Listing Food...
                </>
              ) : (
                <>
                  <Plus size={20} />
                  List Surplus Food
                </>
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};

export default AddFood;
