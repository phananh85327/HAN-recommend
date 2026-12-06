import { Link } from 'react-router'
import { DETAILS_TITLE, decimal, productDetails } from '../format.js'
import CategoryLine from './CategoryLine.jsx'
import GroupBadge from './GroupBadge.jsx'

/** One ranked product. `overlap` is how many of the lists on the page hold it; `reviewed` marks a
 *  product the customer already reviewed (shown only when those are let into the lists). */
export default function ProductCard({ item, overlap = 1, reviewed = false, scoreLabel }) {
  const details = productDetails(item)
  return (
    <li className="card">
      <span className="rank" aria-label={`hạng ${item.rank}`}>{item.rank}</span>
      <div className="card-body">
        <Link to={`/products/${encodeURIComponent(item.asin)}`} className="card-title" title={item.title}>
          {item.title || item.asin}
        </Link>
        <div className="meta">
          <GroupBadge group={item.group} />
          <span className="asin">{item.asin}</span>
          {details && <span className="details" title={DETAILS_TITLE}>{details}</span>}
          {reviewed && <span className="tag tag-reviewed">đã nhận xét</span>}
          {overlap > 1 && (
            <span className="tag" title={`Sản phẩm này có trong ${overlap} danh sách trên trang`}>
              có trong {overlap} danh sách
            </span>
          )}
        </div>
        <CategoryLine path={item.category} />
      </div>
      <span className="score" title={scoreLabel}>{decimal(item.score, 3)}</span>
    </li>
  )
}
