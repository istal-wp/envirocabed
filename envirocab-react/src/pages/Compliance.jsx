import { useEffect, useState } from 'react'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}` }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}

export default function Compliance() {
  const [reports, setReports] = useState([])
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
      const [reps, rats] = await Promise.all([
        sb('core2_reports', { select: 'report_id,report_type,description,status,created_at,reporter_id', order: 'created_at.desc', limit: 100 }).catch(() => []),
        sb('core2_ratings', { select: 'rating_id,rating_value,comment,created_at,customer_id,driver_id', order: 'created_at.desc', limit: 50 }),
      ])
      setReports(Array.isArray(reps) ? reps : [])
      setRatings(Array.isArray(rats) ? rats : [])
      setLoading(false)
    }
    load()
  }, [])

  const avgRating = ratings.length ? (ratings.reduce((s,r) => s + parseFloat(r.rating_value||0), 0) / ratings.length) : 0
  const ratingColor = avgRating >= 4 ? '#00D084' : avgRating >= 3 ? '#F59E0B' : '#EF4444'

  const sops = [
    { title: 'Driver Background Check', status: 'Compliant', icon: '👮', desc: 'All drivers verified' },
    { title: 'Vehicle Inspection', status: 'Compliant', icon: '🔧', desc: 'Monthly inspections done' },
    { title: 'Route Compliance', status: 'Review', icon: '🗺️', desc: '2 routes under review' },
    { title: 'Safety Protocol', status: 'Compliant', icon: '🦺', desc: 'All protocols followed' },
    { title: 'Environmental Standards', status: 'Compliant', icon: '🌿', desc: 'Eco standards met' },
    { title: 'Customer Data Privacy', status: 'Compliant', icon: '🔒', desc: 'GDPR compliant' },
  ]

  return (
    <div className="page-enter" style={{ padding: 28, overflowY: 'auto' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 800 }}>SOP Compliance</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Standards & compliance monitoring</div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Avg Driver Rating', value: avgRating.toFixed(1) + ' ★', icon: '', color: ratingColor },
          { label: 'Total Reviews', value: ratings.length, icon: '', color: '#3B82F6' },
          { label: 'Reports Filed', value: reports.length, icon: '', color: '#F59E0B' },
          { label: 'Compliance Rate', value: `${sops.filter(s=>s.status==='Compliant').length}/${sops.length}`, icon: '', color: '#8B5CF6' },
        ].map(k => (
          <div key={k.label} className="card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>{k.label}</div>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: k.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{k.icon}</div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* SOP Checklist */}
        <div className="card" style={{ padding: '22px 24px' }}>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>SOP Checklist</div>
          {sops.map(s => (
            <div key={s.title} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 24 }}>{s.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{s.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.desc}</div>
              </div>
              <span className={`badge badge-${s.status === 'Compliant' ? 'green' : 'yellow'}`}>{s.status}</span>
            </div>
          ))}
        </div>

        {/* Recent Ratings */}
        <div className="card" style={{ padding: '22px 24px', overflow: 'hidden' }}>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Recent Driver Ratings</div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 40, color: 'var(--text3)' }}>Loading...</div>
          ) : ratings.slice(0, 8).map(r => (
            <div key={r.rating_id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>
                  {'★'.repeat(Math.round(parseFloat(r.rating_value || 0)))}{'☆'.repeat(5 - Math.round(parseFloat(r.rating_value || 0)))}
                  <span style={{ marginLeft: 8, color: 'var(--text3)', fontWeight: 400, fontSize: 12 }}>{parseFloat(r.rating_value || 0).toFixed(1)}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(r.created_at).toLocaleDateString()}</div>
              </div>
              {r.comment && <div style={{ fontSize: 12, color: 'var(--text2)', fontStyle: 'italic' }}>"{r.comment}"</div>}
            </div>
          ))}
          {ratings.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 40 }}>No ratings yet</div>}
        </div>
      </div>
    </div>
  )
}
