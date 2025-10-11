import { useState, useEffect } from 'react'
import axios from 'axios'
import Skeleton from '../components/Skeleton.jsx'

export default function CustomerDashboard() {
  const [customerId, setCustomerId] = useState('')
  const [rentals, setRentals] = useState([])
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)

  async function loadRentals() {
    if (!customerId) return
    setLoading(true)
    setError('')
    try {
      const [r1, r2] = await Promise.all([
        axios.get(`/api/rentals/customer/${customerId}`),
        axios.get(`/api/customers/${customerId}`)
      ])
      setRentals(r1.data.data || [])
      setCustomer(r2.data.customer || null)
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input value={customerId} onChange={(e) => setCustomerId(e.target.value)} placeholder="Customer ID" className="border rounded px-4 py-2.5 w-56 shadow-sm" />
        <button onClick={loadRentals} className="px-4 py-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors">Load Rentals</button>
      </div>
      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border rounded p-4 bg-white dark:bg-slate-900 shadow-sm">
              <Skeleton className="h-5 w-1/3 mb-2" />
              <Skeleton className="h-4 w-3/4 mb-1" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      )}
      {error && <div className="text-red-600">{error}</div>}
      {!loading && (
        <ul className="space-y-3">
          {rentals.map(r => (
            <li key={r.rental_id} className="border rounded-xl p-4 bg-white dark:bg-slate-900 shadow-sm">
              <div className="font-medium text-indigo-700">{r.title}</div>
              <div className="text-sm text-gray-600">Rented: {new Date(r.rental_date).toLocaleString()}</div>
              <div className="text-sm">Returned: {r.return_date ? new Date(r.return_date).toLocaleString() : 'Not yet'}</div>
              {!r.return_date && (
                <button onClick={() => setDetail({ rental: r })} className="mt-2 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white">Not returned</button>
              )}
            </li>
          ))}
          {rentals.length === 0 && (
            <li className="text-gray-600">No rentals found.</li>
          )}
        </ul>
      )}
      {detail && (
        <RenterDetail rental={detail.rental} onClose={() => setDetail(null)} />
      )}
    </div>
  )
}

function RenterDetail({ rental, onClose }) {
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
    let cancelled = false
    async function fetchInfo() {
      setLoading(true)
      setErr('')
      try {
        const res = await axios.get(`/api/customers/${rental.customer_id}`)
        if (!cancelled) setInfo(res.data.customer)
      } catch (e) {
        if (!cancelled) setErr(e?.response?.data?.error || 'Failed to load renter')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchInfo()
    return () => { cancelled = true }
  }, [rental.customer_id])

  return (
    <div className="border rounded-xl p-4 bg-white dark:bg-slate-900 shadow-sm">
      <div className="font-semibold mb-2">Renter Details</div>
      {loading && <div>Loading…</div>}
      {err && <div className="text-red-600 text-sm">{err}</div>}
      {info && (
        <div className="space-y-1 text-sm">
          <div>Name: {info.first_name} {info.last_name}</div>
          <div>Email: {info.email || '-'}</div>
          <div>Customer ID: {info.customer_id}</div>
        </div>
      )}
      <button onClick={onClose} className="mt-3 px-3 py-1.5 rounded border">Close</button>
    </div>
  )
}


