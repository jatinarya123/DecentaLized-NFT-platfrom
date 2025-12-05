import Login from './pages/login';
import CreateVote from './pages/createvote';
import DashBoard from './pages/dashboard';
import Running from './pages/running';

import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default route */}
        <Route path='/' element={<Navigate to="/login" replace />} />

        <Route path='/login' element={<Login />} />
        <Route path='/dashboard' element={<DashBoard />} />
        <Route path='/create' element={<CreateVote />} />
        <Route path='/details' element={<Running />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
