import { useEffect, useState } from 'react'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}

const payColor = { Captured: 'green', Paid: 'green', Pending: 'yellow', Failed: 'red', Refunded: 'purple', Cancelled: 'red' }

export default function Payments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const data = await sb('core2_payment_authorization', {
      select: 'payment_id,booking_id,amount,payment_method,payment_status,created_at,updated_at',
      order: 'created_at.desc', limit: 200
    })
    // Fetch booking references
    const bids = [...new Set(data.map(p => p.booking_id).filter(Boolean))]
    let bookings = {}
    if (bids.length) {
      const rows = await sb('core2_bookings', { booking_id: `in.(${bids.join(',')})`, select: 'booking_id,booking_reference,customer_id' })
      const cids = [...new Set(rows.map(b => b.customer_id).filter(Boolean))]
      let customers = {}
      if (cids.length) {
        const cs = await sb('core2_customers', { customer_id: `in.(${cids.join(',')})`, select: 'customer_id,name' })
        cs.forEach(c => customers[c.customer_id] = c)
      }
      rows.forEach(b => bookings[b.booking_id] = { ...b, customer: customers[b.customer_id] })
    }
    setPayments(data.map(p => ({ ...p, booking: bookings[p.booking_id] || {} })))
    setLoading(false)
  }

  async function updateStatus(paymentId, status) {
    await fetch(`${BASE}/core2_payment_authorization?payment_id=eq.${paymentId}`, {
      method: 'PATCH', headers: hdr, body: JSON.stringify({ payment_status: status, updated_at: new Date().toISOString() })
    })
    load()
  }

  const filtered = payments.filter(p => !search ||
    p.booking?.booking_reference?.toLowerCase().includes(search.toLowerCase()) ||
    p.booking?.customer?.name?.toLowerCase().includes(search.toLowerCase())
  )

  const totalRevenue = payments.filter(p => ['Captured', 'Paid'].includes(p.payment_status)).reduce((s, p) => s + parseFloat(p.amount || 0), 0)
  const pending = payments.filter(p => p.payment_status === 'Pending').length
  const refunded = payments.filter(p => p.payment_status === 'Refunded').reduce((s, p) => s + parseFloat(p.amount || 0), 0)

  return (
    <div className="page-enter" style={{ padding: 28, overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>Payment & Fares</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{filtered.length} transactions</div>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search payments..."
          style={{ height: 40, padding: '0 16px', border: '2px solid var(--border)', borderRadius: 12, fontSize: 13, outline: 'none', width: 220 }} />
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Revenue', value: `₱${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, icon: '', color: '#00D084' },
          { label: 'Pending Payments', value: pending, icon: '', color: '#F59E0B' },
          { label: 'Total Refunded', value: `₱${refunded.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, icon: '', color: '#8B5CF6' },
        ].map(k => (
          <div key={k.label} className="card" style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: k.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{k.icon}</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>{k.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.value}</div>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 12, color: 'var(--text3)' }}>
          <div className="spin" style={{ width: 24, height: 24, border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%' }} />
          Loading payments...
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                {['Booking Ref', 'Customer', 'Amount', 'Method', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.payment_id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? '#fff' : 'var(--surface2)' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: 'var(--green-dark)' }}>{p.booking?.booking_reference || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{p.booking?.customer?.name || 'Guest'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 800 }}>₱{parseFloat(p.amount || 0).toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text2)' }}>{p.payment_method || 'N/A'}</td>
                  <td style={{ padding: '12px 16px' }}><span className={`badge badge-${payColor[p.payment_status] || 'gray'}`}>{p.payment_status}</span></td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text3)' }}>{new Date(p.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <select defaultValue={p.payment_status} onChange={e => updateStatus(p.payment_id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--border)', fontSize: 12, fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
                      {['Pending', 'Captured', 'Paid', 'Failed', 'Refunded', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>No payments found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
