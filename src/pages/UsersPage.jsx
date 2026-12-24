import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { api } from '../api.js'
import DemoList from '../components/DemoList.jsx'
import { ErrorBox, Loading } from '../components/Status.jsx'
import { DEMO_USERS } from '../config.js'
import { count } from '../format.js'
import { useAsync } from '../hooks.js'

const SAMPLE_SIZE = 12

function whole(value, fallback) {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

export default function UsersPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const min = whole(params.get('min'), 6)
  const max = whole(params.get('max'), 20)
  const seed = whole(params.get('seed'), 0)
  const [lookup, setLookup] = useState('')
  const [range, setRange] = useState({ min, max }) // what the two fields hold, as typed
  useEffect(() => setRange({ min, max }), [min, max])
  const sample = useAsync(() => api.sampleUsers({ min, max, limit: SAMPLE_SIZE, seed }), [min, max, seed])

  function open(e) {
    e.preventDefault()
    if (lookup.trim()) navigate(`/users/${encodeURIComponent(lookup.trim())}`)
  }

  function applyRange(e) {
    e.preventDefault()
    setParams({ min: String(whole(range.min, 0)), max: String(whole(range.max, 0)), seed: '0' })
  }

  return (
    <div>
      <h1>Người dùng</h1>
      <form className="row" onSubmit={open}>
        <label>
          Mã khách hàng hoặc chỉ số người dùng
          <input value={lookup} onChange={e => setLookup(e.target.value)} placeholder="vd. A29SHMCIJG2NSO" />
        </label>
        <button type="submit">Xem gợi ý</button>
      </form>

      <h2>Người dùng mẫu</h2>
      <DemoList items={DEMO_USERS.map(u => ({ to: `/users/${u.id}`, title: u.title, note: u.note, code: u.id }))} />

      <h2>Một mẫu ngẫu nhiên</h2>
      <form className="row" onSubmit={applyRange}>
        <label>
          Đã nhận xét ít nhất
          <input type="number" min="0" required value={range.min} onChange={e => setRange({ ...range, min: e.target.value })} />
        </label>
        <label>
          và nhiều nhất
          <input type="number" min="0" required value={range.max} onChange={e => setRange({ ...range, max: e.target.value })} />
        </label>
        <button type="submit">Hiện</button>
        <button type="button" onClick={() => setParams({ min: String(min), max: String(max), seed: String(seed + 1) })}>
          Mẫu khác
        </button>
      </form>
      <p className="hint">Người dùng đã nhận xét khoảng 6–20 sản phẩm cho các danh sách dễ đánh giá nhất.</p>
      {sample.loading && <Loading />}
      {sample.error && <ErrorBox error={sample.error} />}
      {sample.data && (sample.data.users.length === 0 ? (
        <p className="muted">Không có người dùng nào đã nhận xét từ {min} đến {max} sản phẩm.</p>
      ) : (
        <>
          <p className="muted">
            {count(sample.data.matching)} người dùng đã nhận xét từ {min} đến {max} sản phẩm.
          </p>
          <table>
            <thead>
              <tr><th>Mã khách hàng</th><th>Số sản phẩm đã nhận xét</th></tr>
            </thead>
            <tbody>
              {sample.data.users.map(u => (
                <tr key={u.index}>
                  <td><Link to={`/users/${encodeURIComponent(u.id)}`} className="mono">{u.id}</Link></td>
                  <td>{u.reviewed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ))}
    </div>
  )
}
