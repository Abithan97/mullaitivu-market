import {SiteProvider} from './context/Site.jsx'
import {Home,About,Guide,Contact,Footer} from './pages/Public.jsx'
import {useEffect} from 'react'
import {useLocation} from 'react-router-dom'
import { Routes, Route, Navigate } from 'react-router-dom';
import { ShopProvider } from './context/Shop.jsx'
import { Terms } from './pages/Help.jsx'
import Product from './pages/Product.jsx'
import Profile from './pages/Profile.jsx'
import Requests from './pages/Requests.jsx'
import Cart from './pages/Cart.jsx'
import Account from './components/Account.jsx'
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
    <SiteProvider><ShopProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/how-it-works" element={<Guide />} />
          <Route path="/product/:id" element={<Product/>}/>
          <Route path="/profile" element={<Guard><Profile/></Guard>}/>
          <Route path="/requests" element={<Guard><Requests/></Guard>}/>
          <Route path="/market" element={<Browse />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/forgot-password" element={<Account key="reset" reset />} />
          <Route path="/terms" element={<Terms/>} />
          <Route path="/cart" element={<Guard role="buyer"><Cart/></Guard>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/new" element={<Guard role="producer"><NewListing /></Guard>} />
          <Route path="/edit/:id" element={<Guard role="producer"><EditListing /></Guard>} />
          <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
        </Routes>
      </main>
      <Footer/>
    </ShopProvider></SiteProvider>
  );
}
