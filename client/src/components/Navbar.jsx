import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Soup, ShoppingBag, Truck } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 p-4 mb-8 flex justify-between items-center shadow-sm">
      <Link to="/" className="text-2xl font-bold text-primary flex items-center gap-2">
        <Soup className="text-secondary" />
        Smart FoodBridge
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to="/dashboard" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors">
              <LayoutDashboard size={20} />
              Dashboard
            </Link>

            {user.role === 'donor' && (
              <Link to="/add-food" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors font-semibold">
                + Add Food
              </Link>
            )}

            {user.role === 'ngo' && (
              <Link to="/ngo-feed" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors">
                <ShoppingBag size={20} />
                NGO Feed
              </Link>
            )}

            {user.role === 'volunteer' && (
              <Link to="/volunteer-panel" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors">
                <Truck size={20} />
                Volunteer Hub
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-rose-500 text-white rounded-full flex items-center gap-2 hover:bg-rose-600 transition-all font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="text-slate-600 hover:text-primary px-4 py-2 font-medium">Login</Link>
            <Link to="/signup" className="px-5 py-2 bg-primary text-white rounded-full hover:bg-blue-600 transition-all font-medium">Signup</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
