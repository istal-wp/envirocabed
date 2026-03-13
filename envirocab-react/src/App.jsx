import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Bookings from './pages/Bookings'
import Payments from './pages/Payments'
import CRM from './pages/CRM'
import GPS from './pages/GPS'
import Analytics from './pages/Analytics'
import Compliance from './pages/Compliance'
import PassengerDashboard from './pages/PassengerDashboard'
import './index.css'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem('envirocab_user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    setLoading(false)
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    if (userData) sessionStorage.setItem('envirocab_user', JSON.stringify(userData))
    else sessionStorage.removeItem('envirocab_user')
  }

  if (loading) return (
    <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:14 }}>
      <div style={{ width:48, height:48, borderRadius:14, background:'linear-gradient(135deg,#00D084,#00A86B)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>🚗</div>
      <div style={{ fontWeight:700, color:'#718096' }}>Loading EnviroCab...</div>
    </div>
  )

  const isAdmin = user?.type === 'admin'
  const isPassenger = user?.type === 'passenger'

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to={isAdmin ? '/dashboard' : '/passenger'} />} />
        <Route path="/dashboard"  element={isAdmin ? <Layout user={user}><Dashboard user={user} /></Layout> : <Navigate to="/login" />} />
        <Route path="/bookings"   element={isAdmin ? <Layout user={user}><Bookings /></Layout> : <Navigate to="/login" />} />
        <Route path="/payments"   element={isAdmin ? <Layout user={user}><Payments /></Layout> : <Navigate to="/login" />} />
        <Route path="/crm"        element={isAdmin ? <Layout user={user}><CRM /></Layout> : <Navigate to="/login" />} />
        <Route path="/gps"        element={isAdmin ? <Layout user={user}><GPS /></Layout> : <Navigate to="/login" />} />
        <Route path="/analytics"  element={isAdmin ? <Layout user={user}><Analytics /></Layout> : <Navigate to="/login" />} />
        <Route path="/compliance" element={isAdmin ? <Layout user={user}><Compliance /></Layout> : <Navigate to="/login" />} />
        <Route path="/passenger"  element={isPassenger ? <PassengerDashboard user={user} onLogin={handleLogin} /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={isAdmin ? '/dashboard' : isPassenger ? '/passenger' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  )
}
