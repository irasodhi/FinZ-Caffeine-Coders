// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Payment from "./pages/Payment";
import Expenses from "./pages/Expenses";
import Layout from "./components/Layout";
import Goals from "./app/App";
import Achievements from "./pages/Achievements";

import Chatbot from "./pages/Chatbot";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* All main pages now use the global Layout for consistency */}
        <Route path="/" element={<Layout><Dashboard /></Layout>} />
        <Route path="/achievements" element={<Layout><Achievements /></Layout>} />
        <Route path="/pay" element={<Layout><Payment /></Layout>} />
        <Route path="/expenses" element={<Layout><Expenses /></Layout>} />
        <Route path="/goals" element={<Layout><Goals /></Layout>} />
        <Route path="/chatbot" element={<Layout><Chatbot /></Layout>} />

        <Route path="*" element={
          <div style={{ color: 'white', padding: '20px', background: '#0f1117', minHeight: '100vh' }}>
            404 - Page Not Found
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;