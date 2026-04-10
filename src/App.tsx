// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Payment from "./pages/Payment";
import Expenses from "./pages/Expenses";
import BlockchainView from "./components/BlockchainView";
import Layout from "./components/Layout";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pay" element={<Payment />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/chain" element={<BlockchainView />} />
          <Route path="*" element={<div style={{color:'var(--text-main)', padding:'20px'}}>404 - Page Not Found</div>} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;