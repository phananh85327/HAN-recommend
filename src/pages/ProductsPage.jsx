import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api.js'
import CategoryLine from '../components/CategoryLine.jsx'
import DemoList from '../components/DemoList.jsx'
import GroupBadge from '../components/GroupBadge.jsx'
import { ErrorBox, Loading } from '../components/Status.jsx'
import { DEMO_PRODUCTS } from '../config.js'
import { DETAILS_TITLE, productDetails } from '../format.js'
import { useAsync } from '../hooks.js'

const SHOWN = 50

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [text, setText] = useState(q)
  useEffect(() => setText(q), [q])
  const results = useAsync(() => (q ? api.searchProducts(q, SHOWN + 1) : Promise.resolve(null)), [q])

  function search(e) {
    e.preventDefault()
    setParams(text.trim() ? { q: text.trim() } : {})
  }

  return (
    <div>
      <h1>Sản phẩm</h1>
      <form className="row" onSubmit={search} role="search">
        <label>
          Tiêu đề hoặc mã ASIN
          <input value={text} onChange={e => setText(e.target.value)} placeholder="vd. harry potter, c++, B000002UB2" />
        </label>
        <button type="submit">Tìm</button>
      </form>
      <p className="hint">Mọi từ tìm kiếm phải có trong tiêu đề hoặc mã ASIN.</p>
      {results.loading && q && <Loading what="Đang tìm" />}
      {results.error && <ErrorBox error={results.error} />}
      {results.data && (
        results.data.products.length === 0 ? (
          <p className="muted">Không có sản phẩm nào khớp với “{q}”.</p>
        ) : (
          <>
            {results.data.products.length > SHOWN && (
              <p className="muted">
                Có hơn {SHOWN} sản phẩm khớp nên trang chỉ hiện {SHOWN} sản phẩm đầu tiên. Hãy thêm từ tìm
                kiếm để thu hẹp kết quả.
              </p>
            )}
            <ul className="plain results">
              {results.data.products.slice(0, SHOWN).map(p => (
                <li key={p.asin}>
                  <GroupBadge group={p.group} />{' '}
                  <Link to={`/products/${encodeURIComponent(p.asin)}`}>{p.title || p.asin}</Link>{' '}
                  <span className="asin">{p.asin}</span>
                  {productDetails(p) && <span className="details" title={DETAILS_TITLE}> · {productDetails(p)}</span>}
                  <CategoryLine path={p.category} as="span" prefix=" · " />
                </li>
              ))}
            </ul>
          </>
        )
      )}
      {!q && (
        <>
          <h2>Sản phẩm mẫu</h2>
          <DemoList items={DEMO_PRODUCTS.map(p => ({ to: `/products/${p.asin}`, title: p.title, note: p.note, code: p.asin }))} />
        </>
      )}
    </div>
  )
}
