// src/App.tsx
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Payment from "./pages/Payment";
import Expenses from "./pages/Expenses";
import Layout from "./components/Layout";
import Goals from "./app/App";
import Achievements from "./pages/Achievements";

import Chatbot from "./pages/Chatbot";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import LandingPage from "./pages/LandingPage";
import Investing from "./pages/Investing";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem('finz_user') !== null && localStorage.getItem('finz_token') !== null
  );


  useEffect(() => {
    // Listen for storage changes
    const checkAuth = () => {
      setIsLoggedIn(localStorage.getItem('finz_user') !== null && localStorage.getItem('finz_token') !== null);
    };

    window.addEventListener('storage', checkAuth);
    // Custom event for same-window logout
    window.addEventListener('auth-change', checkAuth);
    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('auth-change', checkAuth);
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* If logged in, show requested page at root; otherwise show landing page */}
        <Route path="/" element={isLoggedIn ? <Layout><Dashboard /></Layout> : <LandingPage />} />
        
        {/* Protect internal routes - redirecting to '/' (landing page) if not logged in */}
        <Route path="/achievements" element={isLoggedIn ? <Layout><Achievements /></Layout> : <LandingPage />} />
        <Route path="/pay" element={isLoggedIn ? <Layout><Payment /></Layout> : <LandingPage />} />
        <Route path="/expenses" element={isLoggedIn ? <Layout><Expenses /></Layout> : <LandingPage />} />
        <Route path="/goals" element={isLoggedIn ? <Layout><Goals /></Layout> : <LandingPage />} />
        <Route path="/chatbot" element={isLoggedIn ? <Layout><Chatbot /></Layout> : <LandingPage />} />
        <Route path="/investing" element={isLoggedIn ? <Layout><Investing /></Layout> : <LandingPage />} />

        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;