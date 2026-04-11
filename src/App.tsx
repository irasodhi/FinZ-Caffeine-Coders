// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Payment from "./pages/Payment";
import Expenses from "./pages/Expenses";
import Layout from "./components/Layout";
import Goals from "./app/App";
import Achievements from "./pages/Achievements";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Dashboard and Achievements use their own internal layouts */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/achievements" element={<Achievements />} />

        {/* These use the sidebar Layout */}
        <Route path="/pay" element={<Layout><Payment /></Layout>} />
        <Route path="/expenses" element={<Layout><Expenses /></Layout>} />
        <Route path="/goals" element={<Layout><Goals /></Layout>} />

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