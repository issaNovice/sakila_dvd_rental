import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import Skeleton from '../components/Skeleton.jsx'
import Modal from '../components/Modal.jsx'
import Toast from '../components/Toast.jsx'

export default function FilmDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [staffId, setStaffId] = useState('1')
  const [renting, setRenting] = useState(false)
  const [rentError, setRentError] = useState('')
  const [rentOk, setRentOk] = useState('')
  const [rentOpen, setRentOpen] = useState(false)
  const [inventoryId, setInventoryId] = useState('')

  useEffect(() => {
    let cancelled = false
    async function fetchFilm() {
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`/api/films/${id}`)
        if (!cancelled) setData(res.data)
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.error || 'Failed to load')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchFilm()
    return () => { cancelled = true }
  }, [id])

  async function rentSelected() {
    if (!data) return
    if (!inventoryId) { setRentError('Choose an inventory item'); return }
    if (!customerId) { setRentError('Enter customer id'); return }
    setRentError('')
    setRentOk('')
    setRenting(true)
    try {
      await axios.post('/api/rentals', {
        customer_id: Number(customerId),
        inventory_id: Number(inventoryId),
        staff_id: Number(staffId || 1)
      })
      setRentOk('Rental created')
      setRentOpen(false)
    } catch (e) {
      setRentError(e?.response?.data?.error || 'Failed to rent')
    } finally {
      setRenting(false)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-6 w-1/3" />
    </div>
  )
  if (error) return <div className="text-red-600">{error}</div>
  if (!data) return null

  const { film, cast, availability } = data

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight">{film.title}</h1>
        <div className="mt-2 text-gray-600 dark:text-gray-300">{film.description}</div>
        <div className="mt-3 text-sm">
          <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-200 border border-indigo-100 dark:border-indigo-800 mr-2">{film.rating}</span>
          <span className="text-gray-700 dark:text-gray-200">Year: {film.release_year}</span>
        </div>
        <div className="text-sm mt-3 flex flex-wrap gap-2">
          {(film.categories || '').split(',').filter(Boolean).map(cat => (
            <span key={cat} className="px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-200 border border-purple-100 dark:border-purple-800">{cat}</span>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-2">Cast</h2>
        <ul className="list-disc pl-5 text-gray-800 dark:text-gray-200">
          {cast.map(a => <li key={a.actor_id}>{a.name}</li>)}
        </ul>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm space-y-3">
        <div className="font-medium">Availability: <span className="text-indigo-700">{availability.available}</span> / {availability.total} copies</div>
        <div className="flex gap-3 items-center">
          <input value={customerId} onChange={(e) => setCustomerId(e.target.value)} placeholder="Customer ID" className="border rounded px-3 py-2 w-44 shadow-sm" />
          <input value={staffId} onChange={(e) => setStaffId(e.target.value)} placeholder="Staff ID" className="border rounded px-3 py-2 w-36 shadow-sm" />
          <button disabled={renting || availability.available === 0} onClick={() => setRentOpen(true)} className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors disabled:opacity-50">Rent</button>
        </div>
        {rentError && <div className="text-red-600 text-sm">{rentError}</div>}
        <Toast open={!!rentOk} message={rentOk} onClose={() => setRentOk('')} />
      </div>

      <Modal open={rentOpen} onClose={() => setRentOpen(false)} title="Select Copy to Rent" footer={(
        <>
          <button onClick={() => setRentOpen(false)} className="px-4 py-2 rounded border border-slate-300 dark:border-slate-700">Cancel</button>
          <button disabled={renting} onClick={rentSelected} className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white">Confirm</button>
        </>
      )}>
        <div className="space-y-3">
          <div className="text-sm text-gray-600 dark:text-gray-300">Choose an available inventory item:</div>
          <select value={inventoryId} onChange={(e) => setInventoryId(e.target.value)} className="border rounded px-3 py-2 w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700">
            <option value="">Select inventory</option>
            {(data.inventory || []).filter(i => i.available).map(i => (
              <option key={i.inventory_id} value={i.inventory_id}>Inventory #{i.inventory_id}</option>
            ))}
          </select>
        </div>
      </Modal>
    </div>
  )
}


