import { Link, NavLink, useNavigate } from 'react-router-dom';
import Alerts from './Alerts.jsx'
import { useShop } from '../context/Shop.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const {cart,count} = useShop();
  const nav = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="brand"><svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#ffbb57"/><path d="M7 27Q15 33 24 27T41 27M11 34Q17 38 24 34T37 34M12 22H36L24 10V22" stroke="#083c39" strokeWidth="2.6" strokeLinecap="round" fill="none"/></svg>Mullaitivu Market</Link>
      <nav className="menu">
        {[['/','home'],['/market','market'],['/about','about'],['/how-it-works','guide'],['/contact','contact']].map(([path,k])=>
          <NavLink key={path} to={path}>{t(k)}</NavLink>)}
      </nav>
      <nav className="tools">
        <select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value)}>
          <option value="en">EN</option><option value="ta">தமிழ்</option><option value="si">සිංහල</option>
        </select>
        {user&&<><Alerts key={user.id}/><Link to="/requests">{t('requirements')}</Link><Link to="/profile">{t('profile')}</Link></>}
        {user?.role === 'producer' && <Link to="/new">{t('addListing')}</Link>}
        {user?.role==='buyer' && <Link to="/cart" className="cart-nav">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 3h3l3 13h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
          {t('cart')} <b>{cart.length}</b></Link>}
        {user && <Link to="/dashboard">{t(user.role==='producer'?'account':'orders')}
          {user.role==='producer' && <b className="counter" aria-label={t('placed')+' '+count}>{count}</b>}</Link>}
        {user
          ? <button className="link" onClick={() => { logout(); nav('/'); }}>{t('logout')}</button>
          : <><Link to="/login">{t('login')}</Link><Link className="join" to="/register">{t('register')}</Link></>}
      </nav>
    </header>
  );
}
