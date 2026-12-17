import { createContext, useContext, useState, useEffect } from 'react';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const login = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
  useEffect(()=>{
    const changed=e=>{if(e.key==='user'||e.key===null)setUser(JSON.parse(localStorage.getItem('user')||'null'))}
    window.addEventListener('storage',changed)
    window.addEventListener('session-expired',logout)
    return ()=>{window.removeEventListener('storage',changed);window.removeEventListener('session-expired',logout)}
  },[])
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
