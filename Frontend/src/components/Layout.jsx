import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar'

const Layout = () => {
    const { pathname } = useLocation()
    const isAuthPage = pathname === '/login' || pathname === '/register'
    return isAuthPage ? <Outlet /> : <div className="app-shell"><Navbar /><div className="app-content"><Outlet /></div></div>
}
export default Layout
