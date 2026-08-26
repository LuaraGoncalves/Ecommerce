import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import { getToken } from './api';

function App() {
  const [token, setToken] = useState(getToken());

  useEffect(() => {
    const updateAuth = () => setToken(getToken());
    window.addEventListener('sellnow-auth', updateAuth);
    window.addEventListener('storage', updateAuth);
    return () => {
      window.removeEventListener('sellnow-auth', updateAuth);
      window.removeEventListener('storage', updateAuth);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f3ea] text-[#2f2a22]">
      <Navbar token={token} />
      <Routes>
        <Route path="/" element={<Home token={token} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  );
}

export default App;
