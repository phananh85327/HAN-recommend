import { useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api.js'
import GroupBadge from '../components/GroupBadge.jsx'
import ModelControls from '../components/ModelControls.jsx'
import RecommendationGrid from '../components/RecommendationGrid.jsx'
import { ErrorBox, Loading } from '../components/Status.jsx'
import { categoryPath, count, decimal } from '../format.js'
import { useAsync } from '../hooks.js'
import { canFindSimilar } from '../models.js'
import { useSelection } from '../selection.js'
import { useServed } from '../served.jsx'

const FIRST_PATHS = 10

/** Every category path of the product, in full; the first 10, then a button for the rest.
 *  Nothing when the API sends none (no paths, or an API older than the categories). */
function Categories({ paths }) {
  const [all, setAll] = useState(false)
  if (!Array.isArray(paths) || paths.length === 0) return null
  const shown = all ? paths : paths.slice(0, FIRST_PATHS)
  return (
    <div className="categories">
      <h3>Danh mục</h3>
      <ul className="plain">
        {shown.map((path, i) => <li key={i}>{categoryPath(path)}</li>)}
      </ul>
      {!all && paths.length > FIRST_PATHS && (
        <button type="button" onClick={() => setAll(true)}>Hiện cả {paths.length} chuỗi danh mục</button>
      )}
    </div>
  )
}

export default function ProductPage() {
  const { asin } = useParams()
  const { models, loading } = useServed()
  const usable = models.filter(canFindSimilar)
  const selection = useSelection(usable)
  const names = selection.selected.map(m => m.name)

  const info = useAsync(() => api.product(asin), [asin])
  const similar = useAsync(
    () => (names.length ? api.similar(asin, { models: names, k: selection.k }) : Promise.resolve(null)),
    [asin, names.join(','), selection.k],
  )

  return (
    <div>
      {info.loading && <Loading />}
      {info.error && (
        <>
          <h1>Sản phẩm <span className="mono">{asin}</span></h1>
          <ErrorBox error={info.error} />
        </>
      )}
      {info.data && (
        <>
          <h1>{info.data.product.title || asin}</h1>
          <section className="panel">
            <p className="meta">
              <GroupBadge group={info.data.product.group} />
              <span className="asin">ASIN {info.data.product.asin}</span>
              <span>{count(info.data.product.reviewers ?? info.data.reviewers)} người dùng đã nhận xét tích cực trong dữ liệu</span>
              {typeof info.data.product.avg_rating === 'number' && (
                <span>★ {decimal(info.data.product.avg_rating, 1)} điểm đánh giá trung bình</span>
              )}
              {typeof info.data.product.sales_rank === 'number' && (
                <span>Thứ hạng bán chạy {count(info.data.product.sales_rank)}</span>
              )}
              <a href={`https://www.amazon.com/dp/${encodeURIComponent(asin)}`} target="_blank" rel="noreferrer">
                Trang Amazon
              </a>
            </p>
            <Categories key={asin} paths={info.data.product.categories} />
            <p className="hint">
              Điểm đánh giá, thứ hạng bán chạy (càng nhỏ càng bán chạy) và danh mục là của Amazon, lấy từ dữ
              liệu năm 2006, nên trang Amazon có thể không còn.
            </p>
          </section>
          <h2>Sản phẩm tương tự</h2>
          <ModelControls selection={selection} models={usable} />
          <p className="hint">Các sản phẩm có vectơ cùng hướng nhất với vectơ của sản phẩm này (độ tương tự cosin).</p>
          {loading ? (
            <Loading what="Đang tải danh sách mô hình" />
          ) : names.length === 0 ? (
            <p className="muted">Chưa chọn mô hình nào.</p>
          ) : similar.loading ? (
            <Loading what="Đang tìm sản phẩm tương tự" />
          ) : similar.error ? (
            <ErrorBox error={similar.error} />
          ) : similar.data && (
            <RecommendationGrid results={similar.data.results} scoreLabel="Độ tương tự cosin với sản phẩm này" />
          )}
        </>
      )}
    </div>
  )
}
