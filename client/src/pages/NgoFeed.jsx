import React, { useState, useEffect } from 'react';
import { foodService } from '../services/api';
import FoodCard from '../components/FoodCard';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Loader } from 'lucide-react';

const NgoFeed = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchFoods();
  }, []);

  const fetchFoods = async () => {
    try {
      const res = await foodService.getFood();
      setFoods(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold text-slate-800 mb-2 flex items-center gap-4">
          <ShoppingBag className="text-primary" size={40} />
          NGO Food Feed
        </h1>
        <p className="text-slate-500 font-medium text-lg">Tracks all donations matched to your organization</p>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader className="animate-spin mb-4" size={48} />
          <p className="font-bold">Gathering available food supplies...</p>
        </div>
      ) : foods.length === 0 ? (
        <div className="bg-white rounded-3xl p-20 text-center shadow-sm border border-slate-100 border-dashed border-2">
           <h3 className="text-2xl font-bold text-slate-400">No Food Matched Yet</h3>
           <p className="text-slate-500 mt-2">New donations will appear here automatically when matched to you.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {foods.map((food) => (
            <FoodCard key={food._id} food={food} role={user.role} />
          ))}
        </div>
      )}
    </div>
  );
};

export default NgoFeed;
