// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Payment from "./pages/Payment";
import Expenses from "./pages/Expenses";
import BlockchainView from "./components/BlockchainView";

// Agar white screen fir bhi aaye, toh console mein error check karna (F12)
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main Dashboard is now at "/" */}
        <Route path="/" element={<Home />} />
        
        {/* Other Routes */}
        <Route path="/pay" element={<Payment />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/chain" element={<BlockchainView />} />
        
        {/* Fallback route */}
        <Route path="*" element={<div style={{color:'white', padding:'20px'}}>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;