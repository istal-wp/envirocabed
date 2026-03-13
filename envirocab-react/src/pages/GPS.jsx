import { useEffect, useState } from 'react'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}` }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}

const rideStatusColor = { 'In Progress': 'green', 'Accepted': 'blue', 'Completed': 'gray', 'Cancelled': 'red', 'Pending': 'yellow' }

export default function GPS() {
  const [rides, setRides] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('active')

  useEffect(() => { load() }, [filter])

  async function load() {
    setLoading(true)
    const params = { select: 'ride_id,booking_id,driver_id,customer_id,ride_status,start_location,end_location,start_time,end_time,current_lat,current_lng', order: 'start_time.desc', limit: 100 }
    if (filter === 'active') params.ride_status = 'in.(Accepted,In Progress)'
    else if (filter !== 'all') params.ride_status = `eq.${filter}`

    const ridesData = await sb('core2_rides', params)

    // Fetch customer names
    const cids = [...new Set(ridesData.map(r => r.customer_id).filter(Boolean))]
    let customers = {}
    if (cids.length) {
      const cs = await sb('core2_customers', { customer_id: `in.(${cids.join(',')})`, select: 'customer_id,name,phone' })
      cs.forEach(c => customers[c.customer_id] = c)
    }

    setRides(ridesData.map(r => ({ ...r, customer: customers[r.customer_id] || {} })))
    setLoading(false)
  }

  const active = rides.filter(r => ['Accepted', 'In Progress'].includes(r.ride_status))

  return (
    <div className="page-enter" style={{ padding: 28, overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>GPS Tracking</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{active.length} active rides</div>
        </div>
        <button onClick={() => load()} style={{ padding: '8px 18px', borderRadius: 10, background: 'var(--green-light)', color: 'var(--green-dark)', fontSize: 13, fontWeight: 700 }}>
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Active Rides', value: active.length, icon: '', color: '#00D084' },
          { label: 'In Progress', value: rides.filter(r => r.ride_status === 'In Progress').length, icon: '▶️', color: '#3B82F6' },
          { label: 'Accepted', value: rides.filter(r => r.ride_status === 'Accepted').length, icon: '', color: '#8B5CF6' },
          { label: 'Total Today', value: rides.length, icon: '', color: '#F59E0B' },
        ].map(k => (
          <div key={k.label} className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: k.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{k.icon}</div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>{k.label}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: k.color }}>{k.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[['active', '🟢 Active'], ['all', 'All'], ['Completed', 'Completed'], ['Cancelled', 'Cancelled']].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)} style={{
            padding: '7px 16px', borderRadius: 99, fontSize: 12, fontWeight: 700,
            background: filter === v ? 'var(--green)' : 'var(--surface)',
            color: filter === v ? '#fff' : 'var(--text2)',
            border: `1.5px solid ${filter === v ? 'var(--green)' : 'var(--border)'}`,
            transition: 'all .15s'
          }}>{l}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 12, color: 'var(--text3)' }}>
          <div className="spin" style={{ width: 24, height: 24, border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%' }} />
          Loading rides...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 14 }}>
          {rides.map(r => (
            <div key={r.ride_id} className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Ride #{r.ride_id}</div>
                <span className={`badge badge-${rideStatusColor[r.ride_status] || 'gray'}`}>{r.ride_status}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span>👤</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.customer?.name || 'Unknown'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{r.customer?.phone}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--text2)' }}>
                  <span>📍</span>
                  <div style={{ fontSize: 12 }}>
                    <div><strong>From:</strong> {r.start_location || 'N/A'}</div>
                    <div><strong>To:</strong> {r.end_location || 'N/A'}</div>
                  </div>
                </div>
                {(r.current_lat && r.current_lng) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--green-dark)', fontWeight: 600 }}>
                    <span>🛰️</span> GPS: {parseFloat(r.current_lat).toFixed(4)}, {parseFloat(r.current_lng).toFixed(4)}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)', marginTop: 4, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <span>🕐 {r.start_time ? new Date(r.start_time).toLocaleTimeString() : 'Not started'}</span>
                  <span>{r.end_time ? `✅ ${new Date(r.end_time).toLocaleTimeString()}` : 'Ongoing...'}</span>
                </div>
              </div>
            </div>
          ))}
          {rides.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🚗</div>
              <div style={{ fontWeight: 600 }}>No rides found</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
