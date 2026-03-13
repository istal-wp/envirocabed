import { useEffect, useState } from 'react'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}` }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}

export default function CRM() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [bookings, setBookings] = useState([])

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const data = await sb('core2_customers', { select: 'customer_id,name,email,phone,status,created_at,address', order: 'created_at.desc', limit: 200 })
    setCustomers(data)
    setLoading(false)
  }

  async function openCustomer(c) {
    setSelected(c)
    const bk = await sb('core2_bookings', { customer_id: `eq.${c.customer_id}`, select: 'booking_reference,booking_status,total_amount,booking_date', order: 'booking_date.desc', limit: 10 })
    setBookings(bk)
  }

  const filtered = customers.filter(c => !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search))

  return (
    <div className="page-enter" style={{ padding: 28, overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>CRM — Customers</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{filtered.length} customers</div>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search customers..."
          style={{ height: 40, padding: '0 16px', border: '2px solid var(--border)', borderRadius: 12, fontSize: 13, outline: 'none', width: 220 }} />
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Customers', value: customers.length, icon: '', color: '#3B82F6' },
          { label: 'Active', value: customers.filter(c => c.status === 'Active').length, icon: '', color: '#00D084' },
          { label: 'Inactive', value: customers.filter(c => c.status !== 'Active').length, icon: '', color: '#F59E0B' },
        ].map(k => (
          <div key={k.label} className="card" style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: k.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{k.icon}</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>{k.label}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: k.color }}>{k.value}</div>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 12, color: 'var(--text3)' }}>
          <div className="spin" style={{ width: 24, height: 24, border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%' }} />
          Loading customers...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
          {filtered.map(c => (
            <div key={c.customer_id} className="card" onClick={() => openCustomer(c)}
              style={{ padding: '18px 20px', cursor: 'pointer', transition: 'all .15s', ':hover': { transform: 'translateY(-2px)' } }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: '50%',
                  background: `hsl(${(c.name?.charCodeAt(0) || 0) * 10 % 360},60%,70%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 16, flexShrink: 0
                }}>{c.name?.[0]?.toUpperCase() || '?'}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                  <span className={`badge badge-${c.status === 'Active' ? 'green' : 'gray'}`}>{c.status || 'Unknown'}</span>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div>📧 {c.email || 'No email'}</div>
                <div>📱 {c.phone || 'No phone'}</div>
                <div>📅 Joined {new Date(c.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customer modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: 480, maxHeight: '80vh', overflow: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{selected.name}</div>
              <button onClick={() => setSelected(null)} style={{ fontSize: 20, color: 'var(--text3)' }}>✕</button>
            </div>
            <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              {[['Email', selected.email], ['Phone', selected.phone], ['Status', selected.status], ['Address', selected.address], ['Joined', new Date(selected.created_at).toLocaleDateString()]].map(([k, v]) => v && (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: 'var(--text3)', fontWeight: 600 }}>{k}</span>
                  <span style={{ fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>Recent Bookings</div>
            {bookings.length === 0 ? (
              <div style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', padding: 20 }}>No bookings found</div>
            ) : bookings.map(b => (
              <div key={b.booking_reference} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg)', borderRadius: 10, marginBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{b.booking_reference}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{b.booking_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>₱{parseFloat(b.total_amount || 0).toLocaleString()}</div>
                  <span className={`badge badge-${b.booking_status === 'Completed' ? 'green' : b.booking_status === 'Cancelled' ? 'red' : 'yellow'}`}>{b.booking_status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
