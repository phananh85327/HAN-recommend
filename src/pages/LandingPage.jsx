import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Cover from '../components/Cover.jsx'
import DemoList from '../components/DemoList.jsx'
import GroupBadge from '../components/GroupBadge.jsx'
import { DEMO_PRODUCTS, DEMO_USERS } from '../config.js'
import { count } from '../format.js'
import { useServed } from '../served.jsx'

/** "Sách chuyên sâu: Effective C++" as ['Sách chuyên sâu', 'Effective C++']. */
function splitTitle(title) {
  const at = title.indexOf(': ')
  return at < 0 ? ['', title] : [title.slice(0, at), title.slice(at + 2)]
}

const STEPS = [
  ['Dữ liệu', 'Dữ liệu sản phẩm Amazon-Meta (SNAP, 2006) đã được làm sạch và dựng lại: sách, nhạc, DVD ' +
    'và video, những người dùng đã nhận xét chúng và các danh mục của chúng.'],
  ['Đồ thị', 'Một đồ thị dị thể: sản phẩm nối với các sản phẩm mua kèm, người dùng nối với các sản phẩm ' +
    'họ đã nhận xét, sản phẩm nối với danh mục của nó, cùng cây danh mục.'],
  // the GAT sentence is added only when the app shows GAT (not with `npm run dev_lite`)
  ['Mô hình', 'HAN và metapath2vec học trên các tập meta-path thủ công, còn HAN+LMSPS và ' +
    'metapath2vec+LMSPS học trên các tập do LMSPS chọn.'],
  ['Gợi ý', 'Mỗi mô hình chấm điểm mọi sản phẩm cho một người dùng và tìm các sản phẩm gần nhất với một ' +
    'sản phẩm cho trước. Ứng dụng đặt các danh sách của chúng cạnh nhau.'],
]

/** The landing page: what the app does, what it serves, a way in for a customer or a product, and
 *  the demo customers and products (config.js). Only the counts need the API. */
export default function LandingPage() {
  const { health, models } = useServed()
  const gat = models.some(m => m.model === 'GAT')
  const steps = STEPS.map(([title, text]) =>
    [title, title === 'Mô hình' && gat ? `${text} GAT học trực tiếp trên đồ thị, không dùng meta-path.` : text])
  const navigate = useNavigate()
  const [customer, setCustomer] = useState('')
  const [query, setQuery] = useState('')

  function openCustomer(e) {
    e.preventDefault()
    if (customer.trim()) navigate(`/users/${encodeURIComponent(customer.trim())}`)
  }

  function searchProducts(e) {
    e.preventDefault()
    if (query.trim()) navigate(`/products?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="landing">
      <section className="hero">
        <div>
          <p className="eyebrow">Ứng dụng gợi ý sản phẩm</p>
          <h1>Người dùng sẽ mua gì tiếp theo?</h1>
          <p className="lead">
            Các gợi ý được học từ đồ thị dữ liệu Amazon gồm sản phẩm, người dùng và danh mục. Chọn một
            người dùng để xem mỗi mô hình sẽ gợi ý gì tiếp theo, hoặc chọn một sản phẩm để xem các sản phẩm
            gần nhất với nó.
          </p>
          {health && (
            <ul className="stats" aria-label="Quy mô của dịch vụ">
              <li><strong>{count(health.products)}</strong> sản phẩm</li>
              <li><strong>{count(health.users)}</strong> người dùng</li>
              <li><strong>{health.models}</strong> mô hình đang phục vụ</li>
            </ul>
          )}
        </div>
        <div className="hero-covers" aria-hidden="true">
          {DEMO_PRODUCTS.map(p => (
            <Cover key={p.asin} asin={p.asin} src={p.cover} group={p.group} title={splitTitle(p.title)[1]} decorative />
          ))}
        </div>
      </section>

      <section className="actions">
        <form className="action" onSubmit={openCustomer}>
          <h2>Gợi ý cho một người dùng</h2>
          <p className="muted">Nhập mã khách hàng để xem mỗi mô hình sẽ gợi ý gì tiếp theo.</p>
          <div className="row">
            <input aria-label="Mã khách hàng" value={customer} onChange={e => setCustomer(e.target.value)}
              placeholder="vd. A29SHMCIJG2NSO" />
            <button type="submit">Xem gợi ý</button>
          </div>
        </form>
        <form className="action" onSubmit={searchProducts} role="search">
          <h2>Sản phẩm tương tự</h2>
          <p className="muted">Tìm một sản phẩm theo tiêu đề hoặc mã ASIN rồi xem các sản phẩm gần nhất với nó.</p>
          <div className="row">
            <input aria-label="Tiêu đề hoặc mã ASIN" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="vd. harry potter, B000002UB2" />
            <button type="submit">Tìm sản phẩm</button>
          </div>
        </form>
      </section>

      <h2>Sản phẩm mẫu</h2>
      <ul className="showcase">
        {DEMO_PRODUCTS.map(p => {
          const [label, name] = splitTitle(p.title)
          return (
            <li key={p.asin}>
              <Link to={`/products/${p.asin}`} className="tile">
                <Cover asin={p.asin} src={p.cover} group={p.group} title={name} />
                {label && <span className="tile-label">{label}</span>}
                <span className="tile-title">{name}</span>
                <span className="meta">
                  <GroupBadge group={p.group} /> <span className="asin">{p.asin}</span>
                </span>
                <span className="tile-note">{p.note}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      <h2>Người dùng mẫu</h2>
      <DemoList items={DEMO_USERS.map(u => ({ to: `/users/${u.id}`, title: u.title, note: u.note, code: u.id }))} />

      <h2>Cách ứng dụng hoạt động</h2>
      <ol className="steps">
        {steps.map(([title, text]) => (
          <li key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>

      <p className="hint">
        <Link to="/models">Xem các mô hình</Link> và kết quả thử nghiệm của chúng. Ảnh bìa lấy từ{' '}
        <a href="https://openlibrary.org">Open Library</a> (sách) và{' '}
        <a href="https://coverartarchive.org">Cover Art Archive</a> (album).
      </p>
    </div>
  )
}
