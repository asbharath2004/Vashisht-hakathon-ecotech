import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AddFood from './pages/AddFood';
import NgoFeed from './pages/NgoFeed';
import VolunteerPage from './pages/VolunteerPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;
  
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 transition-colors">
          <Navbar />
          <ToastContainer position="top-right" autoClose={3000} />
          <div className="container mx-auto px-4 py-8">

            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />

              <Route path="/add-food" element={
                <ProtectedRoute role="donor">
                  <AddFood />
                </ProtectedRoute>
              } />

              <Route path="/ngo-feed" element={
                <ProtectedRoute role="ngo">
                  <NgoFeed />
                </ProtectedRoute>
              } />

              <Route path="/volunteer-panel" element={
                <ProtectedRoute role="volunteer">
                  <VolunteerPage />
                </ProtectedRoute>
              } />

              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </div>
          
          <footer className="mt-20 py-10 bg-white border-t border-slate-200">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-slate-400 font-medium">© 2026 Smart FoodBridge. Hackathon Prototype v1.0</p>
              <div className="flex justify-center gap-4 mt-4 text-xs font-black text-slate-300 uppercase tracking-widest">
                <span>Real-time Matching</span>
                <span className="text-slate-200">•</span>
                <span>Impact Dashboard</span>
                <span className="text-slate-200">•</span>
                <span>Blockchain Verified</span>
              </div>
            </div>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
