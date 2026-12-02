import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import { AuthProvider } from './context/AuthContext';
import { LenisProvider } from './context/LenisProvider';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransitionMotion from './components/motion/PageTransitionMotion';

function App() {
  return (
    <AuthProvider>
      <LenisProvider>
        <Router>
          <Navbar />
          <PageTransitionMotion>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </PageTransitionMotion>
        </Router>
      </LenisProvider>
    </AuthProvider>
  );
}

export default App;
