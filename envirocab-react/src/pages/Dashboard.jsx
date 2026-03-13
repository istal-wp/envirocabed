import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG5kd2FiaGJrZHVvYXhldW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzA1OTIsImV4cCI6MjA4NjIwNjU5Mn0.znUK7XAns21A6Pswb-tsMW4FO0q4ACt7B6eZrTvNTnA'
const BASE = 'https://kyhndwabhbkduoaxeunq.supabase.co/rest/v1'
const hdr = { apikey: ANON, Authorization: `Bearer ${ANON}` }
async function sb(table, params={}) {
  const q = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}/${table}${q?'?'+q:''}`, { headers: hdr })
  return r.json()
}

const Ico = {
  Revenue: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  Monthly: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  Users: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Car: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v5"/><circle cx="15" cy="17" r="2"/><circle cx="5" cy="17" r="2"/></svg>,
  Star: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>,
  Book: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>,
}

const statusColor = { Confirmed:'green', Pending:'yellow', Cancelled:'red', Completed:'blue', 'In Progress':'purple' }

export default function Dashboard({ user }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const today = new Date().toISOString().split('T')[0]
  const monthAgo = new Date(Date.now()-30*86400000).toISOString().split('T')[0]
  const hour = new Date().getHours()
  const greeting = hour<12?'Good Morning':hour<18?'Good Afternoon':'Good Evening'

  useEffect(() => {
    async function load() {
      const [bookingsToday, allBookings, paymentsMonth, customers, ridesActive, ratings, recentBookings] = await Promise.all([
        sb('core2_bookings',{booking_date:`eq.${today}`,'booking_status':'neq.Cancelled',select:'booking_id,total_amount,payment_status'}),
        sb('core2_bookings',{select:'booking_id,booking_status,booking_reference,total_amount,payment_status,created_at,booking_date',order:'created_at.desc',limit:200}),
        sb('core2_payment_authorization',{created_at:`gte.${monthAgo}T00:00:00`,payment_status:'in.(Captured,Paid)',select:'amount'}),
        sb('core2_customers',{status:'eq.Active',select:'customer_id'}),
        sb('core2_rides',{ride_status:'in.(Accepted,In Progress)',select:'ride_id'}),
        sb('core2_ratings',{created_at:`gte.${monthAgo}T00:00:00`,select:'rating_value'}),
        sb('core2_bookings',{select:'booking_reference,booking_status,total_amount,created_at',order:'created_at.desc',limit:8}),
      ])
      const todayRevenue = bookingsToday.filter(b=>['Captured','Paid'].includes(b.payment_status)).reduce((s,b)=>s+parseFloat(b.total_amount||0),0)
      const monthRevenue = paymentsMonth.reduce((s,p)=>s+parseFloat(p.amount||0),0)
      const avgRating = ratings.length?(ratings.reduce((s,r)=>s+parseFloat(r.rating_value||0),0)/ratings.length):0
      const byDate={}
      allBookings.forEach(b=>{const d=b.booking_date?.slice(0,10)||b.created_at?.slice(0,10);if(d)byDate[d]=(byDate[d]||0)+1})
      const chart=Object.entries(byDate).sort((a,b)=>a[0]>b[0]?1:-1).slice(-14).map(([date,count])=>({date:date.slice(5),count}))
      setData({todayRevenue,monthRevenue,avgRating,totalCustomers:customers.length,activeTrips:ridesActive.length,todayBookings:bookingsToday.length,totalBookings:allBookings.length,chart,recentBookings})
      setLoading(false)
    }
    load()
  },[])

  if (loading) return (
    <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:12,color:'var(--text3)'}}>
      <div className="spin" style={{width:24,height:24,border:'3px solid var(--border)',borderTopColor:'var(--green)',borderRadius:'50%'}}/>
      Loading dashboard...
    </div>
  )

  const kpis = [
    {label:"Today's Revenue",value:`₱${data.todayRevenue.toLocaleString('en-PH',{minimumFractionDigits:2})}`,sub:`${data.todayBookings} bookings today`,color:'#00D084',Icon:Ico.Revenue},
    {label:'Monthly Revenue',value:`₱${data.monthRevenue.toLocaleString('en-PH',{minimumFractionDigits:0})}`,sub:'Last 30 days',color:'#3B82F6',Icon:Ico.Monthly},
    {label:'Active Customers',value:data.totalCustomers.toLocaleString(),sub:'Registered users',color:'#8B5CF6',Icon:Ico.Users},
    {label:'Active Rides',value:data.activeTrips,sub:'Currently in progress',color:'#F59E0B',Icon:Ico.Car},
    {label:'Avg Rating',value:data.avgRating.toFixed(1)+' ★',sub:'Last 30 days',color:'#EF4444',Icon:Ico.Star},
    {label:'Total Bookings',value:data.totalBookings.toLocaleString(),sub:'All time',color:'#00A86B',Icon:Ico.Book},
  ]

  return (
    <div className="page-enter" style={{padding:28,overflowY:'auto'}}>
      <div style={{marginBottom:24}}>
        <div style={{fontSize:22,fontWeight:800}}>{greeting}, {user?.display_name||'Admin'}!</div>
        <div style={{fontSize:13,color:'var(--text3)',marginTop:2}}>{new Date().toLocaleDateString('en-PH',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:16,marginBottom:28}}>
        {kpis.map(k=>(
          <div key={k.label} className="card" style={{padding:'20px 22px'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
              <div style={{fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5}}>{k.label}</div>
              <div style={{width:36,height:36,borderRadius:10,background:k.color+'18',display:'flex',alignItems:'center',justifyContent:'center',color:k.color}}><k.Icon/></div>
            </div>
            <div style={{fontSize:26,fontWeight:800,color:k.color}}>{k.value}</div>
            <div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 380px',gap:20}}>
        <div className="card" style={{padding:'22px 24px'}}>
          <div style={{fontWeight:700,marginBottom:16}}>Booking Trends (Last 14 Days)</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.chart}>
              <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00D084" stopOpacity={0.3}/><stop offset="95%" stopColor="#00D084" stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="date" tick={{fontSize:11,fill:'#718096'}}/>
              <YAxis tick={{fontSize:11,fill:'#718096'}}/>
              <Tooltip contentStyle={{borderRadius:10,fontSize:12}}/>
              <Area type="monotone" dataKey="count" stroke="#00D084" fill="url(#cg)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{padding:'22px 24px',overflow:'hidden'}}>
          <div style={{fontWeight:700,marginBottom:16}}>Recent Bookings</div>
          {data.recentBookings.map(b=>(
            <div key={b.booking_reference} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 12px',background:'var(--bg)',borderRadius:10,marginBottom:8}}>
              <div>
                <div style={{fontSize:12,fontWeight:700}}>{b.booking_reference}</div>
                <div style={{fontSize:11,color:'var(--text3)'}}>{new Date(b.created_at).toLocaleDateString()}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:12,fontWeight:700}}>₱{parseFloat(b.total_amount||0).toLocaleString()}</div>
                <span className={`badge badge-${statusColor[b.booking_status]||'gray'}`}>{b.booking_status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
