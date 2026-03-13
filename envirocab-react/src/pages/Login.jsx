import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'

const CarSVG = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v5"/>
    <circle cx="15" cy="17" r="2"/><circle cx="5" cy="17" r="2"/>
    <path d="M15 6H4"/>
  </svg>
)

const features = [
  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00A86B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>, label: 'Live Tracking', color: 'rgba(0,208,132,0.12)' },
  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>, label: 'Easy Payments', color: 'rgba(59,130,246,0.12)' },
  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, label: 'Eco-Friendly', color: 'rgba(139,92,246,0.12)' },
]

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isPassenger, setIsPassenger] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password })
      if (authErr) throw authErr
      const userId = data.user.id
      const token = data.session.access_token

      if (!isPassenger) {
        const res = await fetch(`https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1/admin_accounts?id=eq.${userId}&select=id,email,display_name,role`, {
          headers: { apikey: ANON, Authorization: `Bearer ${token}` }
        })
        const rows = await res.json()
        if (rows?.length && rows[0].role === 'admin') {
          onLogin({ ...rows[0], type: 'admin' }); navigate('/dashboard'); return
        }
      }
      const res2 = await fetch(`https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1/core2_customers?auth_user_id=eq.${userId}&select=customer_id,name,email,phone,status`, {
        headers: { apikey: ANON, Authorization: `Bearer ${token}` }
      })
      const passengers = await res2.json()
      if (passengers?.length) {
        onLogin({ ...passengers[0], display_name: passengers[0].name, type: 'passenger' }); navigate('/passenger'); return
      }
      throw new Error('Account not found or not authorized.')
    } catch (err) { setError(err.message || 'Login failed') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#E8F5F1 0%,#F0F9FF 100%)', padding:20 }}>
      <div style={{ width:'100%', maxWidth:420, animation:'fadeSlide .5s ease' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ width:68, height:68, borderRadius:20, margin:'0 auto 14px', background:'linear-gradient(135deg,#00D084,#00A86B)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(0,208,132,.35)' }}>
            <CarSVG/>
          </div>
          <div style={{ fontSize:28, fontWeight:800, background:'linear-gradient(135deg,#00D084,#00A86B)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>EnviroCab</div>
          <div style={{ fontSize:13, color:'var(--text3)', marginTop:4 }}>Eco-friendly transport management</div>
        </div>

        <div className="card" style={{ padding:'36px 32px' }}>
          <div style={{ fontSize:22, fontWeight:800, marginBottom:4 }}>Welcome Back!</div>
          <div style={{ fontSize:14, color:'var(--text3)', marginBottom:28 }}>Sign in to your account</div>

          {/* Toggle */}
          <div style={{ display:'flex', background:'var(--bg)', borderRadius:12, padding:4, marginBottom:24 }}>
            {['Admin','Passenger'].map((t,i) => (
              <button key={t} onClick={() => setIsPassenger(i===1)} style={{
                flex:1, padding:'8px 0', borderRadius:9, fontSize:13, fontWeight:700,
                background:(i===1)===isPassenger?'#fff':'transparent',
                color:(i===1)===isPassenger?'#00A86B':'var(--text3)',
                boxShadow:(i===1)===isPassenger?'0 2px 8px rgba(0,0,0,.08)':'none',
                transition:'all .2s'
              }}>{t}</button>
            ))}
          </div>

          {error && (
            <div style={{ background:'rgba(239,68,68,.08)', border:'1px solid rgba(239,68,68,.2)', borderRadius:12, padding:'12px 16px', marginBottom:20, color:'var(--red)', fontSize:13, fontWeight:500, display:'flex', alignItems:'center', gap:8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={submit}>
            <div style={{ marginBottom:18 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:8 }}>Email Address</label>
              <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="your@email.com"
                style={{ width:'100%', height:50, padding:'0 16px', fontSize:14, border:'2px solid var(--border)', borderRadius:12, outline:'none', transition:'border .2s', background:'#fff' }}
                onFocus={e=>e.target.style.borderColor='#00D084'}
                onBlur={e=>e.target.style.borderColor='var(--border)'}
              />
            </div>
            <div style={{ marginBottom:24, position:'relative' }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:8 }}>Password</label>
              <input value={password} onChange={e=>setPassword(e.target.value)} type={showPass?'text':'password'} required placeholder="••••••••"
                style={{ width:'100%', height:50, padding:'0 48px 0 16px', fontSize:14, border:'2px solid var(--border)', borderRadius:12, outline:'none', transition:'border .2s', background:'#fff' }}
                onFocus={e=>e.target.style.borderColor='#00D084'}
                onBlur={e=>e.target.style.borderColor='var(--border)'}
              />
              <button type="button" onClick={()=>setShowPass(!showPass)} style={{ position:'absolute', right:14, top:38, color:'var(--text3)', background:'none' }}>
                {showPass
                  ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                }
              </button>
            </div>
            <button type="submit" disabled={loading} style={{
              width:'100%', height:52, background:'linear-gradient(135deg,#00D084,#00A86B)',
              color:'#fff', fontSize:15, fontWeight:700, borderRadius:14,
              boxShadow:'0 4px 16px rgba(0,208,132,.35)', transition:'all .2s', opacity:loading?.7:1,
              display:'flex', alignItems:'center', justifyContent:'center', gap:8
            }}>
              {loading ? (
                <><div className="spin" style={{width:18,height:18,border:'2px solid rgba(255,255,255,.4)',borderTopColor:'#fff',borderRadius:'50%'}}/>Signing in...</>
              ) : (
                <>Sign In <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg></>
              )}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--text3)' }}>
            New passenger?{' '}
            <span onClick={()=>navigate('/register')} style={{ color:'#00A86B', fontWeight:700, cursor:'pointer' }}>Create account</span>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginTop:16 }}>
          {features.map(f => (
            <div key={f.label} className="card" style={{ padding:'14px 10px', textAlign:'center' }}>
              <div style={{ width:40, height:40, borderRadius:12, margin:'0 auto 8px', background:f.color, display:'flex', alignItems:'center', justifyContent:'center' }}>{f.icon}</div>
              <div style={{ fontSize:11, fontWeight:600, color:'var(--text3)' }}>{f.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
