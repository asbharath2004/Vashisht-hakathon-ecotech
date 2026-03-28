import React, { useState, useEffect } from 'react';
import { dashboardService, foodService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import { Soup, Users, Globe, ExternalLink, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';


const Dashboard = () => {
  const [stats, setStats] = useState({ totalFoodSaved: 0, peopleFed: 0, co2Saved: 0 });
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    console.log("🔄 Dashboard: Starting data fetch...");
    
    // Fetch stats independently
    dashboardService.getStats()
      .then(res => setStats(res.data))
      .catch(err => console.error("❌ Dashboard Stats Error:", err));

    // Fetch food listings independently
    try {
      const foodRes = await foodService.getFood();
      console.log(`✅ Dashboard: Found ${foodRes.data.length} food items`);
      setFoods(foodRes.data);
    } catch (err) {
      console.error("❌ Dashboard Food Fetch Error:", err);
      toast.error("Failed to load your food listings");
    } finally {
      setLoading(false);
    }
  };


  const handlePick = async (id) => {
    try {
      await foodService.pickFood(id);
      toast.success('📦 Food picked up!');
      fetchData(); // Instant refresh after status update
    } catch (err) {
      toast.error('Pick up failed');
    }

  };

  const handleDeliver = async (id) => {
    try {
      await foodService.deliverFood(id);
      toast.success('✅ Food delivered successfully!');
      fetchData(); // Instant refresh after deliver
    } catch (err) {
      toast.error('Delivery failed');
    }

  };


  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold text-slate-800 mb-2">Welcome back, {user.name}!</h1>
        <p className="text-slate-500 font-medium text-lg capitalize">{user.role} Dashboard</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-6 relative overflow-hidden group hover:border-primary/30 transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 group-hover:bg-primary/10 transition-all"></div>
          <div className="p-4 bg-primary/10 text-primary rounded-2xl">
            <Soup size={32} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Food Saved</p>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">{stats.totalFoodSaved} <span className="text-base font-normal text-slate-400">units</span></h2>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-6 relative overflow-hidden group hover:border-secondary/30 transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/5 rounded-full -mr-8 -mt-8 group-hover:bg-secondary/10 transition-all"></div>
          <div className="p-4 bg-secondary/10 text-secondary rounded-2xl">
            <Users size={32} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">People Fed</p>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">{stats.peopleFed} <span className="text-base font-normal text-slate-400">lives</span></h2>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-6 relative overflow-hidden group hover:border-rose-300/30 transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full -mr-8 -mt-8 group-hover:bg-rose-500/10 transition-all"></div>
          <div className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl">
            <Globe size={32} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">CO₂ Saved</p>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">{stats.co2Saved} <span className="text-base font-normal text-slate-400">kg</span></h2>
          </div>
        </div>
      </div>

      {/* Listings Section */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            My Operations
            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-xs font-mono">{foods.length}</span>
          </h2>
          <button 
            onClick={fetchData} 
            disabled={loading}
            className="text-primary hover:text-blue-600 text-sm font-bold flex items-center gap-1 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={16} /> : <RefreshCw size={16} />}
            Refresh Data
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <RefreshCw className="animate-spin mb-4" size={48} />
            <p className="font-bold">Updating food listings...</p>
          </div>
        ) : foods.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <ExternalLink size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No active food entries</h3>
            <p className="text-slate-500 max-w-sm mx-auto">Start by listing food or responding to matches to see your activity here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {foods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onPick={handlePick}
                onDeliver={handleDeliver}
                role={user.role}
              />
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default Dashboard;
