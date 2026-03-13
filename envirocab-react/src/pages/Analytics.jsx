import { useEffect, useState } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}` }
async function sb(table, params = {}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q ? '?' + q : ''}`, { headers: hdr })
  return r.json()
}
const COLORS = ['#00D084','#3B82F6','#F59E0B','#EF4444','#8B5CF6','#06B6D4']

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
      const [bookings, payments, ratings, rides] = await Promise.all([
        sb('core2_bookings', { created_at: `gte.${monthAgo}T00:00:00`, select: 'booking_id,booking_status,total_amount,created_at,booking_date', order: 'created_at.asc', limit: 500 }),
        sb('core2_payment_authorization', { created_at: `gte.${monthAgo}T00:00:00`, select: 'amount,payment_status,created_at', limit: 500 }),
        sb('core2_ratings', { select: 'rating_value,created_at', order: 'created_at.desc', limit: 200 }),
        sb('core2_rides', { select: 'ride_id,ride_status,start_time', limit: 200 }),
      ])

      // Daily bookings chart
      const byDay = {}
      bookings.forEach(b => {
        const d = (b.booking_date || b.created_at?.slice(0,10))
        if (d) byDay[d] = (byDay[d] || 0) + 1
      })
      const dailyChart = Object.entries(byDay).sort((a,b) => a[0] > b[0] ? 1 : -1).slice(-14).map(([date,count]) => ({ date: date.slice(5), count }))

      // Revenue chart
      const revByDay = {}
      payments.filter(p => ['Captured','Paid'].includes(p.payment_status)).forEach(p => {
        const d = p.created_at?.slice(0,10)
        if (d) revByDay[d] = (revByDay[d] || 0) + parseFloat(p.amount || 0)
      })
      const revenueChart = Object.entries(revByDay).sort((a,b) => a[0] > b[0] ? 1 : -1).slice(-14).map(([date,amount]) => ({ date: date.slice(5), amount: Math.round(amount) }))

      // Status pie
      const statusCount = {}
      bookings.forEach(b => { statusCount[b.booking_status] = (statusCount[b.booking_status] || 0) + 1 })
      const pieData = Object.entries(statusCount).map(([name,value]) => ({ name, value }))

      // Ratings distribution
      const ratingDist = {1:0,2:0,3:0,4:0,5:0}
      ratings.forEach(r => { const v = Math.round(parseFloat(r.rating_value)); if (v >= 1 && v <= 5) ratingDist[v]++ })
      const ratingChart = Object.entries(ratingDist).map(([rating,count]) => ({ rating: rating+'★', count }))

      const avgRating = ratings.length ? (ratings.reduce((s,r) => s + parseFloat(r.rating_value||0), 0) / ratings.length) : 0
      const totalRevenue = payments.filter(p => ['Captured','Paid'].includes(p.payment_status)).reduce((s,p) => s + parseFloat(p.amount||0), 0)

      setData({ dailyChart, revenueChart, pieData, ratingChart, avgRating, totalRevenue, totalBookings: bookings.length, completionRate: bookings.length ? Math.round(bookings.filter(b => b.booking_status==='Completed').length / bookings.length * 100) : 0 })
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:12, color:'var(--text3)' }}>
      <div className="spin" style={{ width:24, height:24, border:'3px solid var(--border)', borderTopColor:'var(--green)', borderRadius:'50%' }} />
      Loading analytics...
    </div>
  )

  return (
    <div className="page-enter" style={{ padding:28, overflowY:'auto' }}>
      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:22, fontWeight:800 }}>Analytics & KPIs</div>
        <div style={{ fontSize:13, color:'var(--text3)', marginTop:2 }}>Last 30 days performance</div>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
        {[
          { label:'Total Revenue', value:`₱${data.totalRevenue.toLocaleString('en-PH',{minimumFractionDigits:0})}`, icon:'💰', color:'#00D084' },
          { label:'Total Bookings', value:data.totalBookings, icon:'📋', color:'#3B82F6' },
          { label:'Avg Rating', value:data.avgRating.toFixed(1)+' ★', icon:'⭐', color:'#F59E0B' },
          { label:'Completion Rate', value:data.completionRate+'%', icon:'✅', color:'#8B5CF6' },
        ].map(k => (
          <div key={k.label} className="card" style={{ padding:'18px 20px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
              <div style={{ fontSize:11, fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:.5 }}>{k.label}</div>
              <div style={{ width:36, height:36, borderRadius:10, background:k.color+'18', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>{k.icon}</div>
            </div>
            <div style={{ fontSize:26, fontWeight:800, color:k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        <div className="card" style={{ padding:'22px 24px' }}>
          <div style={{ fontWeight:700, marginBottom:16 }}>Daily Bookings (14 days)</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={data.dailyChart}>
              <defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00D084" stopOpacity={0.3}/><stop offset="95%" stopColor="#00D084" stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="date" tick={{fontSize:10,fill:'#718096'}}/>
              <YAxis tick={{fontSize:10,fill:'#718096'}}/>
              <Tooltip contentStyle={{borderRadius:10,fontSize:12}}/>
              <Area type="monotone" dataKey="count" stroke="#00D084" fill="url(#bg1)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding:'22px 24px' }}>
          <div style={{ fontWeight:700, marginBottom:16 }}>Daily Revenue (14 days)</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={data.revenueChart}>
              <defs><linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="date" tick={{fontSize:10,fill:'#718096'}}/>
              <YAxis tick={{fontSize:10,fill:'#718096'}}/>
              <Tooltip contentStyle={{borderRadius:10,fontSize:12}} formatter={v=>`₱${v.toLocaleString()}`}/>
              <Area type="monotone" dataKey="amount" stroke="#3B82F6" fill="url(#bg2)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        <div className="card" style={{ padding:'22px 24px' }}>
          <div style={{ fontWeight:700, marginBottom:16 }}>Booking Status Distribution</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({name,percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {data.pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding:'22px 24px' }}>
          <div style={{ fontWeight:700, marginBottom:16 }}>Rating Distribution</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.ratingChart}>
              <XAxis dataKey="rating" tick={{fontSize:12,fill:'#718096'}}/>
              <YAxis tick={{fontSize:10,fill:'#718096'}}/>
              <Tooltip contentStyle={{borderRadius:10,fontSize:12}}/>
              <Bar dataKey="count" fill="#F59E0B" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
