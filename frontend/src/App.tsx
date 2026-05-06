import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import LandingPage from './pages/LandingPage';
import MobileVote from './pages/MobileVote';
import StandScreen from './pages/StandScreen';
import AdminPanel from './pages/AdminPanel';

function App() {
  return (
    <SocketProvider>
      <Router>
        <div className="min-h-screen">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/vote" element={<MobileVote />} />
            <Route path="/screen" element={<StandScreen />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </div>
      </Router>
    </SocketProvider>
  );
}

export default App;
