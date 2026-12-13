import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../features/auth/hookes/useAuth'
import './navbar.scss'

const Navbar = () => {
    const { user, handleLogout } = useAuth()
    const navigate = useNavigate()
    const initials = user?.username?.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'P'
    const signOut = async () => { await handleLogout(); navigate('/login') }
    return <aside className="navbar">
        <Link to="/" className="navbar__logo"><span className="navbar__logo-icon">✳</span><span>prepai<small>CAREER STUDIO</small></span><b>V2</b></Link>
        <div className="navbar__caption">WORKSPACE</div>
        <NavLink to="/" end className={({ isActive }) => `navbar__item ${isActive ? 'is-active' : ''}`}><span>▦</span>Overview<i>↗</i></NavLink>
        <NavLink to="/profile" className={({ isActive }) => `navbar__item ${isActive ? 'is-active' : ''}`}><span>◉</span>My profile</NavLink>
        <div className="navbar__spacer" />
        <div className="navbar__side-tip"><span>✦</span><b>One step at a time.</b><small>Small, focused sessions build interview confidence.</small></div>
        <div className="navbar__account"><span className="navbar__avatar">{initials}</span><span className="navbar__identity"><b>{user?.username || 'Your account'}</b><small>{user?.email || 'Career workspace'}</small></span><button aria-label="Sign out" title="Sign out" onClick={signOut}>↗</button></div>
    </aside>
}
export default Navbar
