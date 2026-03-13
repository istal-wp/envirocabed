import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}` }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}

const tabs = ['Dashboard', 'My Trips', 'Book a Ride', 'Payments', 'Profile']
const statusColor = { Confirmed: 'green', Pending: 'yellow', Cancelled: 'red', Completed: 'blue', 'In Progress': 'purple' }

export default function PassengerDashboard({ user, onLogin }) {
  const [tab, setTab] = useState('Dashboard')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (user?.customer_id) loadBookings()
  }, [user])

  async function loadBookings() {
    setLoading(true)
    const data = await sb('core2_bookings', {
      customer_id: `eq.${user.customer_id}`,
      select: 'booking_id,booking_reference,booking_status,booking_date,booking_time,total_amount,payment_status,created_at,special_requirements',
      order: 'created_at.desc', limit: 50
    })
    setBookings(data)
    setLoading(false)
  }

  const logout = async () => {
    if (confirm('Logout?')) {
      await supabase.auth.signOut()
      onLogin(null)
      navigate('/login')
    }
  }

  const recent = bookings.slice(0, 5)
  const totalSpent = bookings.filter(b => b.payment_status === 'Paid' || b.payment_status === 'Captured').reduce((s, b) => s + parseFloat(b.total_amount || 0), 0)
  const completed = bookings.filter(b => b.booking_status === 'Completed').length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#00D084,#00A86B)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🚗</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--green-dark)' }}>EnviroCab</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>👋 {user?.display_name}</div>
            <button onClick={logout} style={{ padding: '6px 14px', borderRadius: 8, background: 'var(--bg)', color: 'var(--text2)', fontSize: 12, fontWeight: 700 }}>Logout</button>
          </div>
        </div>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4 }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '10px 16px', fontSize: 13, fontWeight: 700, borderBottom: `2px solid ${tab === t ? 'var(--green)' : 'transparent'}`,
              color: tab === t ? 'var(--green-dark)' : 'var(--text3)', transition: 'all .15s', borderRadius: 0
            }}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: 24 }} className="page-enter">
        {tab === 'Dashboard' && (
          <>
            {/* Welcome card */}
            <div style={{ background: 'linear-gradient(135deg,#00D084,#00A86B)', borderRadius: 20, padding: '28px 32px', marginBottom: 24, color: '#fff' }}>
              <div style={{ fontSize: 13, opacity: .85, marginBottom: 4 }}>Welcome back!</div>
              <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 16 }}>{user?.display_name} 👋</div>
              <div style={{ display: 'flex', gap: 32 }}>
                <div><div style={{ fontSize: 22, fontWeight: 800 }}>{bookings.length}</div><div style={{ fontSize: 12, opacity: .8 }}>Total Bookings</div></div>
                <div><div style={{ fontSize: 22, fontWeight: 800 }}>{completed}</div><div style={{ fontSize: 12, opacity: .8 }}>Completed</div></div>
                <div><div style={{ fontSize: 22, fontWeight: 800 }}>₱{totalSpent.toLocaleString()}</div><div style={{ fontSize: 12, opacity: .8 }}>Total Spent</div></div>
              </div>
            </div>

            {/* Quick actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
              {[['🚗','Book Ride','Book a Ride'],['📋','My Trips','My Trips'],['💳','Payments','Payments'],['👤','Profile','Profile']].map(([icon,label,t]) => (
                <button key={label} onClick={() => setTab(t)} className="card" style={{ padding: '20px 16px', textAlign: 'center', transition: 'all .15s', cursor: 'pointer' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text2)' }}>{label}</div>
                </button>
              ))}
            </div>

            {/* Recent trips */}
            <div className="card" style={{ padding: '22px 24px' }}>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>Recent Trips</div>
              {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>Loading...</div> :
                recent.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>No trips yet. Book your first ride! 🚗</div> :
                recent.map(b => (
                  <div key={b.booking_reference} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{b.booking_reference}</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)' }}>{b.booking_date} {b.booking_time ? '@ ' + b.booking_time : ''}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>₱{parseFloat(b.total_amount || 0).toLocaleString()}</div>
                      <span className={`badge badge-${statusColor[b.booking_status] || 'gray'}`}>{b.booking_status}</span>
                    </div>
                  </div>
                ))
              }
            </div>
          </>
        )}

        {tab === 'My Trips' && (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 15 }}>My Trips ({bookings.length})</div>
            {loading ? <div style={{ padding: 60, textAlign: 'center', color: 'var(--text3)' }}>Loading...</div> :
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                  {['Reference','Date','Time','Amount','Payment','Status'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <tr key={b.booking_id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? '#fff' : 'var(--surface2)' }}>
                      <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: 'var(--green-dark)' }}>{b.booking_reference}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13 }}>{b.booking_date}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13 }}>{b.booking_time || '—'}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700 }}>₱{parseFloat(b.total_amount || 0).toLocaleString()}</td>
                      <td style={{ padding: '12px 16px' }}><span className={`badge badge-${b.payment_status === 'Paid' || b.payment_status === 'Captured' ? 'green' : 'yellow'}`}>{b.payment_status || 'N/A'}</span></td>
                      <td style={{ padding: '12px 16px' }}><span className={`badge badge-${statusColor[b.booking_status] || 'gray'}`}>{b.booking_status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        )}

        {tab === 'Book a Ride' && (
          <div className="card" style={{ padding: 32, maxWidth: 540 }}>
            <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 6 }}>Book a Ride 🚗</div>
            <div style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 24 }}>Fill in your trip details below</div>
            {[['Pickup Location','text','📍 Enter pickup address'],['Dropoff Location','text','📍 Enter destination'],['Date','date',''],['Time','time',''],['Special Requirements','text','Any special needs?']].map(([label,type,placeholder]) => (
              <div key={label} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{label}</label>
                <input type={type} placeholder={placeholder} style={{ width: '100%', height: 46, padding: '0 14px', border: '2px solid var(--border)', borderRadius: 12, fontSize: 13, outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = 'var(--green)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            ))}
            <button onClick={() => alert('Booking feature available through the full system!')} style={{ width: '100%', height: 50, background: 'linear-gradient(135deg,#00D084,#00A86B)', color: '#fff', fontWeight: 700, fontSize: 15, borderRadius: 14, marginTop: 8 }}>
              Request Ride →
            </button>
          </div>
        )}

        {tab === 'Payments' && (
          <div className="card" style={{ padding: '22px 24px' }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Payment History</div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
              <div style={{ background: 'var(--green-light)', borderRadius: 14, padding: '16px 20px', flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>Total Spent</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--green-dark)' }}>₱{totalSpent.toLocaleString()}</div>
              </div>
              <div style={{ background: 'rgba(59,130,246,.1)', borderRadius: 14, padding: '16px 20px', flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>Paid Trips</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#3B82F6' }}>{bookings.filter(b => b.payment_status === 'Paid' || b.payment_status === 'Captured').length}</div>
              </div>
            </div>
            {bookings.map(b => (
              <div key={b.booking_reference} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg)', borderRadius: 12, marginBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{b.booking_reference}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{b.booking_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>₱{parseFloat(b.total_amount || 0).toLocaleString()}</div>
                  <span className={`badge badge-${b.payment_status === 'Paid' || b.payment_status === 'Captured' ? 'green' : 'yellow'}`}>{b.payment_status || 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'Profile' && (
          <div className="card" style={{ padding: 32, maxWidth: 480 }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#00D084,#00A86B)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: '#fff', fontWeight: 800, fontSize: 28 }}>
                {user?.display_name?.[0]?.toUpperCase()}
              </div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{user?.display_name}</div>
              <span className="badge badge-green" style={{ marginTop: 6 }}>Active Passenger</span>
            </div>
            {[['📧 Email', user?.email],['📱 Phone', user?.phone],['🗓️ Member Since', 'Registered customer']].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                <span style={{ color: 'var(--text3)', fontWeight: 600 }}>{label}</span>
                <span style={{ fontWeight: 700 }}>{value || 'N/A'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
