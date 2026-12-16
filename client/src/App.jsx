import {SiteProvider} from './context/Site.jsx'
import {Home,About,Guide,Contact,Footer} from './pages/Public.jsx'
import {useEffect} from 'react'
import {useLocation} from 'react-router-dom'
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Browse from './pages/Browse.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NewListing from './pages/NewListing.jsx';
import EditListing from './pages/EditListing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { useAuth } from './context/AuthContext.jsx';

const Guard = ({ role, children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return !role || user.role === role ? children : <Navigate to="/" />;
};

export default function App() {
  const {pathname}=useLocation()
  useEffect(()=>{window.scrollTo(0,0)},[pathname])
  return (
    <SiteProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/how-it-works" element={<Guide />} />
          <Route path="/market" element={<Browse />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/new" element={<Guard role="producer"><NewListing /></Guard>} />
          <Route path="/edit/:id" element={<Guard role="producer"><EditListing /></Guard>} />
          <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
        </Routes>
      </main>
      <Footer/>
    </SiteProvider>
  );
}
