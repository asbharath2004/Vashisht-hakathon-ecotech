import React, { useState, useEffect } from 'react';
import { foodService } from '../services/api';
import FoodCard from '../components/FoodCard';
import { useAuth } from '../context/AuthContext';
import { Truck, MapPin, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const VolunteerPage = () => {
  const [tasks, setTasks] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await foodService.getFood();
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePick = async (id) => {
    try {
      await foodService.pickFood(id);
      toast.success('📦 Food picked up!');
      fetchTasks();
    } catch (err) {
      toast.error('Pick up failed');
    }
  };


  const handleDeliver = async (id) => {
    try {
      await foodService.deliverFood(id);
      toast.success('✅ Food delivered successfully!');
      fetchTasks();
    } catch (err) {
      toast.error('Delivery failed');
    }
  };


  const activeTasks = tasks.filter(t => t.status !== 'DELIVERED');
  const finishedTasks = tasks.filter(t => t.status === 'DELIVERED');

  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold text-slate-800 mb-2 flex items-center gap-4">
          <Truck className="text-orange-500" size={40} />
          Volunteer Delivery Hub
        </h1>
        <p className="text-slate-500 font-medium text-lg">Manage your pick-ups and deliveries for various NGOs</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <section>
          <div className="flex items-center gap-3 mb-6 bg-orange-50 p-3 rounded-2xl border border-orange-100">
            <span className="p-2 bg-orange-500 text-white rounded-xl">
              <MapPin size={20} />
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Active Deliveries</h2>
            <span className="ml-auto px-3 py-1 bg-white text-orange-600 rounded-full font-black text-sm border border-orange-100 shadow-sm">{activeTasks.length}</span>
          </div>
          
          <div className="space-y-6">
            {activeTasks.length === 0 ? (
              <p className="text-slate-500 p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">No active deliveries. Ready for next assignment!</p>
            ) : (
              activeTasks.map(task => (
                <FoodCard 
                  key={task._id} 
                  food={task} 
                  onPick={handlePick} 
                  onDeliver={handleDeliver} 
                  role={user.role} 
                />
              ))
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-6 bg-green-50 p-3 rounded-2xl border border-green-100">
            <span className="p-2 bg-green-500 text-white rounded-xl">
              <CheckCircle size={20} />
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Completed Log</h2>
            <span className="ml-auto px-3 py-1 bg-white text-green-600 rounded-full font-black text-sm border border-green-100 shadow-sm">{finishedTasks.length}</span>
          </div>

          <div className="space-y-6 opacity-80">
            {finishedTasks.length === 0 ? (
              <p className="text-slate-500 p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">History will appear here after your first delivery.</p>
            ) : (
              finishedTasks.map(task => (
                <FoodCard 
                  key={task._id} 
                  food={task} 
                  role={user.role} 
                />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default VolunteerPage;
