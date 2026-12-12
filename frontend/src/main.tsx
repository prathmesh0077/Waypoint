import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AdminBookingDetail, AdminBookings, AdminDestinations, AdminLayout, AdminPackages, Dashboard, PackageEditor } from './admin'
import { AccountPage, BookingDetail, BookingList, Login, ReviewBooking } from './customer'
import { Home, PackageDetail, Packages } from './discovery'
import { api } from './lib/api'
import { Require, SessionProvider, useSession } from './session'
import { Button, ButtonLink, Icon } from './ui/material'
import { ErrorNotice } from './shared'
import './tokens.css'
import './style.css'

function Shell() {
  const { account,setAccount } = useSession()
  const [error,setError] = useState<string>()
  const [dark,setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const loc = useLocation()
  const navigate = useNavigate()
  const admin = loc.pathname.startsWith('/admin')
  const bookingBar = loc.pathname.startsWith('/packages/') ? ' has-booking-bar' : ''
  useEffect(() => {
    if (loc.hash) requestAnimationFrame(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView())
    else window.scrollTo(0,0)
  }, [loc.pathname,loc.hash])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  async function signOut() {
    try {
      await api('/auth/logout',{method:'POST'})
      setAccount(); navigate(admin ? '/login' : '/')
    } catch (reason) { setError((reason as Error).message) }
  }

  const destinations = [
    {to:'/', label:'Explore', icon:'explore', end:true},
    {to:'/packages', label:'Packages', icon:'luggage', end:false},
    ...(account?.role === 'USER' ? [{to:'/bookings',label:'My bookings',icon:'event_note',end:false}] : []),
  ]
  return <div className={'shell' + (admin ? ' admin-shell' : ' traveller-shell') + bookingBar}>
    <a className="skip" href="#main">Skip to content</a>
    <header className="top-bar"><div className="container top-inner">
      <Link className="wordmark" to={admin && account?.role === 'ADMIN' ? '/admin' : '/'}><Icon name="explore" size={26} />Waypoint</Link>
      {!admin && <nav className="top-nav" aria-label="Main navigation">{destinations.map(({to,label,end}) =>
        <NavLink key={to} to={to} end={end}>{label}</NavLink>)}</nav>}
      <div className="account-actions">
        <Button variant="icon" aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={() => {
          const next = !dark
          try { localStorage.setItem('wp-theme',next ? 'dark' : 'light') } catch { /* Theme remains active for this page. */ }
          setDark(next)
        }}><Icon name={dark ? 'light_mode' : 'dark_mode'} /></Button>
        {account ? <details className="account-menu"><summary aria-label="Account menu"><Icon name="account_circle" size={24} /></summary>
          <div className="account-popover">
            <strong>{account.displayName}</strong>
            <hr aria-hidden="true" />
            {account.role === 'USER' ? <ButtonLink to="/account">Your account</ButtonLink> : <ButtonLink to="/admin">Administration</ButtonLink>}
            <hr aria-hidden="true" />
            <Button variant="text" onClick={signOut}>Sign out</Button>
          </div>
        </details> : !admin && <ButtonLink to="/login">Sign in</ButtonLink>}
      </div>
    </div></header>
    <main id="main" tabIndex={-1}><ErrorNotice message={error} /><Outlet /></main>
    {!admin && <>
      <footer><div className="container footer-inner">
        <Link className="wordmark" to="/"><Icon name="explore" size={24} />Waypoint</Link>
        <nav aria-label="Footer">
          <Link to="/#destinations">Explore destinations</Link><Link to="/packages">Browse packages</Link>
          <Link to="/bookings">My bookings</Link>
          <Link to="/credits">Photo credits</Link>
          {__WAYPOINT_SUPPORT_CONTACT__ && <span>{__WAYPOINT_SUPPORT_CONTACT__}</span>}
        </nav>
        <p className="meta">Sample packages, itineraries and prices are for demonstration.</p>
      </div></footer>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {[...destinations, { to: account ? '/account' : '/login', label: account ? 'Account' : 'Sign in', icon:'account_circle',end:true }]
          .filter((item) => account?.role !== 'ADMIN' || item.to !== '/account')
          .map(({to,label,icon,end}) => <NavLink key={to} to={to} end={end}><span><Icon name={icon} size={24} /></span>{label}</NavLink>)}
      </nav>
    </>}
  </div>
}

function Credits() {
  return <div className="container section page"><h1>Photo credits</h1>
    <ul>
      <li><a href="https://commons.wikimedia.org/wiki/File:Amba_Ghat_Northern_Western_Ghats_IMG001.jpg">Amba Ghat</a> by Phadke09 (CC BY-SA 4.0)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Ganapatipule.JPG">Ganpatipule beach</a> by KalyanKundu (CC BY-SA 3.0)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:New_Palace,_Kolhapur,_Maharashtra,_India.jpg">New Palace</a> by Kumbhar Pranav (CC BY-SA 4.0)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Radhanagari_dam.jpg">Radhanagari dam backwaters</a> by Sajanpatil (CC BY-SA 4.0)</li>
    </ul>
    <p>Images are resized, converted to WebP and cropped to fit. See the <a href="https://creativecommons.org/licenses/by-sa/4.0/">4.0</a> and <a href="https://creativecommons.org/licenses/by-sa/3.0/">3.0</a> license terms.</p>
  </div>
}

function App() {
  return <BrowserRouter><SessionProvider><Routes><Route element={<Shell />}>
    <Route index element={<Home />} />
    <Route path="packages" element={<Packages />} />
    <Route path="packages/:slug" element={<PackageDetail />} />
    <Route path="login" element={<Login key="login" />} />
    <Route path="register" element={<Login key="register" register />} />
    <Route path="account" element={<Require role="USER"><AccountPage /></Require>} />
    <Route path="book" element={<Require role="USER"><ReviewBooking /></Require>} />
    <Route path="bookings" element={<Require role="USER"><BookingList /></Require>} />
    <Route path="bookings/:reference" element={<Require role="USER"><BookingDetail /></Require>} />
    <Route path="credits" element={<Credits />} />
    <Route path="admin/login" element={<Navigate to="/login" replace />} />
    <Route path="admin" element={<Require role="ADMIN"><AdminLayout /></Require>}>
      <Route index element={<Dashboard />} />
      <Route path="packages" element={<AdminPackages />} />
      <Route path="packages/new" element={<PackageEditor />} />
      <Route path="packages/:id/edit" element={<PackageEditor />} />
      <Route path="destinations" element={<AdminDestinations />} />
      <Route path="bookings" element={<AdminBookings />} />
      <Route path="bookings/:reference" element={<AdminBookingDetail />} />
    </Route>
    <Route path="*" element={<div className="container section page"><h1>Page not found</h1><ButtonLink to="/" variant="filled">Go to Explore</ButtonLink></div>} />
  </Route></Routes></SessionProvider></BrowserRouter>
}

createRoot(document.getElementById('root')!).render(<App />)
