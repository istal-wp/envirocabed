import { NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

const Icons = {
  Dashboard: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  Bookings: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10,9 9,9 8,9"/></svg>,
  Payments: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  CRM: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  GPS: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Analytics: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  Compliance: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>,
  Logout: (c) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
}

const nav = [
  { to: '/dashboard',  label: 'Dashboard',      icon: 'Dashboard' },
  { to: '/bookings',   label: 'Booking System',  icon: 'Bookings' },
  { to: '/payments',   label: 'Payment & Fares', icon: 'Payments' },
  { to: '/crm',        label: 'CRM',             icon: 'CRM' },
  { to: '/gps',        label: 'GPS Tracking',    icon: 'GPS' },
  { to: '/analytics',  label: 'Analytics & KPIs',icon: 'Analytics' },
  { to: '/compliance', label: 'SOP Compliance',  icon: 'Compliance' },
]

const CarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v5"/>
    <circle cx="15" cy="17" r="2"/><circle cx="5" cy="17" r="2"/>
    <path d="M15 6H4"/>
  </svg>
)

export default function Layout({ children, user }) {
  const navigate = useNavigate()

  const logout = async () => {
    if (confirm('Logout?')) {
      await supabase.auth.signOut()
      sessionStorage.removeItem('envirocab_user')
      navigate('/login')
    }
  }

  const initial = user?.display_name?.[0]?.toUpperCase() || 'A'
  const name = user?.display_name || 'Admin'

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width:'var(--sidebar-w)', background:'#fff',
        borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column', flexShrink:0
      }}>
        {/* Logo */}
        <div style={{ padding:'20px 16px 16px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{
              width:38, height:38, borderRadius:11,
              background:'linear-gradient(135deg,#00D084,#00A86B)',
              display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0
            }}><CarIcon /></div>
            <div>
              <div style={{ fontWeight:800, fontSize:15, color:'#00A86B', lineHeight:1.2 }}>EnviroCab</div>
              <div style={{ fontSize:10, color:'var(--text3)', fontWeight:500 }}>Admin Portal</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, overflowY:'auto', padding:'14px 10px' }}>
          <div style={{ fontSize:10, fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:1, padding:'0 8px 8px' }}>Main</div>
          {nav.slice(0,5).map(n => (
            <NavLink key={n.to} to={n.to} style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
              borderRadius:10, marginBottom:2, fontSize:13, fontWeight:600,
              color: isActive ? '#00A86B' : 'var(--text2)',
              background: isActive ? 'rgba(0,208,132,0.1)' : 'transparent',
              transition:'all 0.15s', textDecoration:'none'
            })}>
              {({ isActive }) => <>
                <span style={{ flexShrink:0 }}>{Icons[n.icon](isActive ? '#00A86B' : '#718096')}</span>
                {n.label}
              </>}
            </NavLink>
          ))}

          <div style={{ fontSize:10, fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:1, padding:'14px 8px 8px' }}>Analytics</div>
          {nav.slice(5).map(n => (
            <NavLink key={n.to} to={n.to} style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
              borderRadius:10, marginBottom:2, fontSize:13, fontWeight:600,
              color: isActive ? '#00A86B' : 'var(--text2)',
              background: isActive ? 'rgba(0,208,132,0.1)' : 'transparent',
              transition:'all 0.15s', textDecoration:'none'
            })}>
              {({ isActive }) => <>
                <span style={{ flexShrink:0 }}>{Icons[n.icon](isActive ? '#00A86B' : '#718096')}</span>
                {n.label}
              </>}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div style={{ padding:'14px 16px', borderTop:'1px solid var(--border)', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{
            width:34, height:34, borderRadius:'50%',
            background:'linear-gradient(135deg,#00D084,#00A86B)',
            display:'flex', alignItems:'center', justifyContent:'center',
            color:'#fff', fontWeight:700, fontSize:14, flexShrink:0
          }}>{initial}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:12, fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{name}</div>
            <div style={{ fontSize:11, color:'var(--text3)' }}>Administrator</div>
          </div>
          <button onClick={logout} title="Logout" style={{
            width:30, height:30, borderRadius:8, display:'flex',
            alignItems:'center', justifyContent:'center',
            color:'var(--text3)', transition:'all .15s',
            background:'transparent'
          }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg)'}
             onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
            {Icons.Logout('#718096')}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, overflow:'auto', display:'flex', flexDirection:'column' }}>
        {children}
      </main>
    </div>
  )
}
