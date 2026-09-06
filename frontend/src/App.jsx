import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import EntityDashboard from './pages/EntityDashboard.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/entity/:id" element={<EntityDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
