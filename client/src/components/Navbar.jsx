import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();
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
        {user?.role === 'producer' && <Link to="/new">{t('addListing')}</Link>}
        {user && <Link to="/dashboard">{user.role === 'producer' ? t('myListings') : t('myRequests')}</Link>}
        {user
          ? <button className="link" onClick={() => { logout(); nav('/'); }}>{t('logout')} ({user.name})</button>
          : <><Link to="/login">{t('login')}</Link><Link className="join" to="/register">{t('register')}</Link></>}
      </nav>
    </header>
  );
}
