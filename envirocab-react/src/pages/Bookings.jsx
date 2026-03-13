import { useEffect, useState } from 'react'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}

const STATUSES = ['all', 'Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled']
const statusColor = { Confirmed: 'green', Pending: 'yellow', Cancelled: 'red', Completed: 'blue', 'In Progress': 'purple' }

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => { load() }, [filter])

  async function load() {
    setLoading(true)
    const params = { select: 'booking_id,booking_reference,booking_status,booking_date,booking_time,total_amount,payment_status,created_at,customer_id,service_id', order: 'created_at.desc', limit: '200' }
    if (filter !== 'all') params.booking_status = `eq.${filter}`
    const data = await sb('core2_bookings', params)

    // Fetch customers
    const cids = [...new Set(data.map(b => b.customer_id).filter(Boolean))]
    let customers = {}
    if (cids.length) {
      const rows = await sb('core2_customers', { customer_id: `in.(${cids.join(',')})`, select: 'customer_id,name,phone,email' })
      rows.forEach(c => customers[c.customer_id] = c)
    }

    setBookings(data.map(b => ({ ...b, customer: customers[b.customer_id] || {} })))
    setLoading(false)
  }

  async function updateStatus(bookingId, status) {
    await fetch(`${BASE}/core2_bookings?booking_id=eq.${bookingId}`, {
      method: 'PATCH', headers: hdr, body: JSON.stringify({ booking_status: status, updated_at: new Date().toISOString() })
    })
    load()
    setSelected(null)
  }

  const filtered = bookings.filter(b =>
    !search || b.booking_reference?.toLowerCase().includes(search.toLowerCase()) || b.customer?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-enter" style={{ padding: 28, overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>Booking System</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{filtered.length} bookings</div>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search bookings..."
          style={{ height: 40, padding: '0 16px', border: '2px solid var(--border)', borderRadius: 12, fontSize: 13, outline: 'none', width: 220 }} />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '7px 16px', borderRadius: 99, fontSize: 12, fontWeight: 700,
            background: filter === s ? 'var(--green)' : 'var(--surface)',
            color: filter === s ? '#fff' : 'var(--text2)',
            border: `1.5px solid ${filter === s ? 'var(--green)' : 'var(--border)'}`,
            transition: 'all .15s'
          }}>{s === 'all' ? 'All' : s}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 12, color: 'var(--text3)' }}>
          <div className="spin" style={{ width: 24, height: 24, border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%' }} />
          Loading bookings...
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                {['Reference', 'Customer', 'Date', 'Amount', 'Payment', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => (
                <tr key={b.booking_id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? '#fff' : 'var(--surface2)' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: 'var(--green-dark)' }}>{b.booking_reference}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>
                    <div style={{ fontWeight: 600 }}>{b.customer?.name || 'Guest'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{b.customer?.phone}</div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text2)' }}>{b.booking_date}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700 }}>₱{parseFloat(b.total_amount || 0).toLocaleString()}</td>
                  <td style={{ padding: '12px 16px' }}><span className={`badge badge-${b.payment_status === 'Paid' || b.payment_status === 'Captured' ? 'green' : b.payment_status === 'Pending' ? 'yellow' : 'gray'}`}>{b.payment_status || 'N/A'}</span></td>
                  <td style={{ padding: '12px 16px' }}><span className={`badge badge-${statusColor[b.booking_status] || 'gray'}`}>{b.booking_status}</span></td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => setSelected(b)} style={{ padding: '6px 14px', borderRadius: 8, background: 'var(--green-light)', color: 'var(--green-dark)', fontSize: 12, fontWeight: 700 }}>
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>No bookings found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: 440, padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Manage Booking</div>
              <button onClick={() => setSelected(null)} style={{ fontSize: 20, color: 'var(--text3)' }}>✕</button>
            </div>
            <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              {[['Reference', selected.booking_reference], ['Customer', selected.customer?.name], ['Date', selected.booking_date], ['Amount', `₱${parseFloat(selected.total_amount || 0).toLocaleString()}`], ['Status', selected.booking_status]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: 'var(--text3)', fontWeight: 600 }}>{k}</span>
                  <span style={{ fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>Update Status</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].map(s => (
                <button key={s} onClick={() => updateStatus(selected.booking_id, s)} style={{
                  padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700,
                  background: selected.booking_status === s ? 'var(--green)' : 'var(--bg)',
                  color: selected.booking_status === s ? '#fff' : 'var(--text2)',
                  border: `1.5px solid ${selected.booking_status === s ? 'var(--green)' : 'var(--border)'}`,
                  transition: 'all .15s'
                }}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
