import React from 'react';
import { Calendar, Package, MapPin, CheckCircle, Truck, PackageCheck, AlertTriangle, Navigation, ShieldCheck, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
};

const StatusBadge = ({ status }) => {
  const statusColors = {
    LISTED: 'bg-gray-100 text-gray-700 border-gray-200',
    MATCHED: 'bg-blue-100 text-blue-700 border-blue-200',
    ASSIGNED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    PICKED: 'bg-orange-100 text-orange-700 border-orange-200',
    DELIVERED: 'bg-green-100 text-green-700 border-green-200',
  };

  const statusIcons = {
    LISTED: <Package size={14} />,
    MATCHED: <CheckCircle size={14} />,
    ASSIGNED: <AlertTriangle size={14} />,
    PICKED: <Truck size={14} />,
    DELIVERED: <PackageCheck size={14} />,
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 border ${statusColors[status] || statusColors.LISTED}`}>
      {statusIcons[status] || statusIcons.LISTED}
      {status}
    </span>
  );
};

const SafetyStatusBadge = ({ safetyStatus }) => {
  const styles = {
    SAFE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    MODERATE: 'bg-amber-100 text-amber-700 border-amber-200',
    LOW: 'bg-rose-100 text-rose-700 border-rose-200',
    URGENT: 'bg-orange-100 text-orange-700 border-orange-200',
    EXPIRED: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const labels = {
    SAFE: '🟢 SAFE',
    MODERATE: '🟡 MODERATE',
    LOW: '🔴 LOW',
    URGENT: '⏰ URGENT',
    EXPIRED: '❌ EXPIRED',
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter border ${styles[safetyStatus] || styles.SAFE}`}>
      {labels[safetyStatus] || labels.SAFE}
    </span>
  );
};

const FoodCard = ({ food, onPick, onDeliver, role }) => {
  const { user } = useAuth();
  const isVolunteer = role === 'volunteer';

  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';
  const IMAGE_BASE = API_URL.replace('/api', '/api/uploads');

  const distance = user?.location ? getDistance(
    user.location.lat,
    user.location.lng,
    food.location.lat,
    food.location.lng
  ) : null;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 card-hover flex flex-col relative group">
      {/* Food Image Header */}
      {food.image ? (
        <div className="h-40 w-full relative overflow-hidden">
          <img 
            src={`${IMAGE_BASE}/${food.image}`} 
            alt={food.title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute top-3 left-3">
             <SafetyStatusBadge safetyStatus={food.safetyStatus} />
          </div>
        </div>
      ) : (
        <div className="h-40 bg-slate-100 flex items-center justify-center relative">
          <Package className="text-slate-300" size={48} />
          <div className="absolute top-3 left-3">
             <SafetyStatusBadge safetyStatus={food.safetyStatus} />
          </div>
        </div>
      )}

      <div className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-lg text-slate-800 leading-tight truncate max-w-[150px]">{food.title}</h3>
            {food.isVerifiedByDonor && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 w-fit">
                <ShieldCheck size={10} /> Verified
              </span>
            )}
          </div>
          <StatusBadge status={food.status} />
        </div>

        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-[13px] text-slate-500">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-primary/70" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Made</span>
              <span>{new Date(food.manufacturingDate).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-primary" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Expires</span>
              <span className="truncate">{new Date(food.expiryTime).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Package size={16} className="text-secondary" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Quantity</span>
              <span>{food.quantity} units</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500 bg-slate-50 p-2 rounded-xl">
          <div className="flex items-center gap-2 truncate">
            <MapPin size={16} className="text-rose-500" />
            <span className="truncate">Lat: {food.location?.lat}, Lng: {food.location?.lng}</span>
          </div>
          {distance && (
            <div className="flex items-center gap-1 text-primary font-bold bg-white px-2 py-0.5 rounded-lg border border-primary/10">
              <Navigation size={12} fill="currentColor" className="opacity-70" />
              <span>{distance} km</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 mt-2">
          <div className={`flex justify-between items-center px-4 py-3 rounded-2xl border transition-colors ${
            food.safetyStatus === 'LOW' ? 'bg-rose-50 border-rose-100' :
            food.safetyStatus === 'MODERATE' ? 'bg-amber-50 border-amber-100' :
            'bg-blue-50/50 border-blue-100/50'
          }`}>
            <div className="flex flex-col">
              <span className={`text-[10px] uppercase font-bold tracking-wider ${
                food.safetyStatus === 'LOW' ? 'text-rose-500' :
                food.safetyStatus === 'MODERATE' ? 'text-amber-600' :
                'text-blue-500'
              }`}>AI Quality Score</span>
              <span className={`font-black text-2xl leading-tight ${
                food.safetyStatus === 'LOW' ? 'text-rose-800' :
                food.safetyStatus === 'MODERATE' ? 'text-amber-800' :
                'text-blue-800'
              }`}>{food.safetyScore}%</span>
            </div>
            <div className={`h-12 w-12 flex items-center justify-center text-white rounded-full font-black text-base shadow-sm ring-4 ${
              food.safetyStatus === 'LOW' ? 'bg-rose-500 ring-rose-500/10' :
              food.safetyStatus === 'MODERATE' ? 'bg-amber-500 ring-amber-500/10' :
              'bg-blue-500 ring-blue-500/10'
            }`}>
              {food.safetyScore}
            </div>
          </div>

          {food.transactionHash && (
            <div className="mt-2 text-[10px] font-mono whitespace-nowrap overflow-hidden text-ellipsis bg-slate-100 p-2 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-500">Blockchain Hash:</span> {food.transactionHash}
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          {isVolunteer && food.status === 'ASSIGNED' && (
            <button
              onClick={() => onPick(food._id)}
              className="flex-1 py-2.5 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-500/20 hover:bg-orange-600 transition-all font-bold flex items-center justify-center gap-2"
            >
              <Truck size={18} /> Picked
            </button>
          )}
          {isVolunteer && food.status === 'PICKED' && (
            <button
              onClick={() => onDeliver(food._id)}
              className="flex-1 py-2.5 bg-green-500 text-white rounded-xl shadow-lg shadow-green-500/20 hover:bg-green-600 transition-all font-bold flex items-center justify-center gap-2"
            >
              <PackageCheck size={18} /> Delivered
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
