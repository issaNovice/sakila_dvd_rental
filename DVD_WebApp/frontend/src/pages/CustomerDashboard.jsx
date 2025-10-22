import { useState, useEffect } from 'react'
import axios from 'axios'
import Skeleton from '../components/Skeleton.jsx'

export default function CustomerDashboard({ customerId }) {
  const [rentals, setRentals] = useState([])
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)

  useEffect(() => {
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

    loadRentals()
  }, [customerId])

  return (
    <div className="space-y-6">
      {/* HEADER */}
      {customer && (
        <div className="text-white text-xl font-semibold">
          Showing rentals for: {customer.first_name} {customer.last_name}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4">
              <Skeleton className="h-6 w-1/3 mb-3" />
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          ))}
        </div>
      )}

      {error && <div className="text-red-600 text-lg">{error}</div>}

      {!loading && (
        <ul className="space-y-4">
          {rentals.map(r => (
            <li key={r.rental_id} className="p-4 border-b-2 border-white">
              <div className="text-[2.125rem] font-bold mb-4 text-gray-400">{r.title}</div>
              <div className="text-lg text-white mb-1">
                Rented: {new Date(r.rental_date).toLocaleString()}
              </div>
              <div className="text-lg text-white mb-1">
                Returned: {r.return_date ? new Date(r.return_date).toLocaleString() : 'Not yet'}
              </div>
              {!r.return_date && (
                <button
                  onClick={() => setDetail({ rental: r })}
                  className="mt-3 px-4 py-2 rounded text-white text-lg transition-colors"
                  style={{ backgroundColor: '#101820' }}
                >
                  Not returned
                </button>
              )}
            </li>
          ))}
          {rentals.length === 0 && !loading && (
            <li className="text-gray-400 text-lg">No rentals found.</li>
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
    <div className="p-4 border-b-2 border-white">
      <div className="font-semibold mb-3 text-2xl text-gray-300">Renter Details</div>
      {loading && <div className="text-lg text-white">Loading…</div>}
      {err && <div className="text-red-400 text-lg">{err}</div>}
      {info && (
        <div className="space-y-2 text-lg text-white">
          <div>Name: {info.first_name} {info.last_name}</div>
          <div>Email: {info.email || '-'}</div>
          <div>Customer ID: {info.customer_id}</div>
        </div>
      )}
      <button
        onClick={onClose}
        className="mt-4 px-4 py-2 rounded border border-white text-white hover:bg-white/10 text-lg transition-colors"
      >
        Close
      </button>
    </div>
  )
}
