import { Link, useParams } from 'react-router'
import { api } from '../api.js'
import CategoryLine from '../components/CategoryLine.jsx'
import GroupBadge from '../components/GroupBadge.jsx'
import ModelControls from '../components/ModelControls.jsx'
import RecommendationGrid from '../components/RecommendationGrid.jsx'
import { ErrorBox, Loading } from '../components/Status.jsx'
import { groupNoun } from '../format.js'
import { useAsync } from '../hooks.js'
import { useSelection } from '../selection.js'
import { useServed } from '../served.jsx'

function Profile({ data }) {
  const counts = {}
  for (const p of data.products) counts[p.group] = (counts[p.group] || 0) + 1
  const mix = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${n} ${groupNoun(g)}`).join(', ')
  return (
    <section className="panel">
      <p>
        Đã nhận xét tích cực <strong>{data.user.reviewed}</strong> sản phẩm ({mix}). Chỉ số người dùng {data.user.index}.
      </p>
      <details>
        <summary>Các sản phẩm đã nhận xét</summary>
        <ul className="plain">
          {data.products.map(p => (
            <li key={p.asin}>
              <GroupBadge group={p.group} /> <Link to={`/products/${encodeURIComponent(p.asin)}`}>{p.title || p.asin}</Link>
              <CategoryLine path={p.category} as="span" prefix=" · " />
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}

export default function UserPage() {
  const { id } = useParams()
  const { models, loading } = useServed()
  const selection = useSelection(models)
  const showSeen = selection.param('seen') === 'show'
  const names = selection.selected.map(m => m.name)

  const profile = useAsync(() => api.user(id), [id])
  const recs = useAsync(
    () => (names.length
      ? api.recommendations(id, { models: names, k: selection.k, excludeSeen: !showSeen })
      : Promise.resolve(null)),
    [id, names.join(','), selection.k, showSeen],
  )
  const reviewed = new Set((profile.data?.products || []).map(p => p.asin))

  return (
    <div>
      <h1>Người dùng <span className="mono">{id}</span></h1>
      {profile.loading && <Loading />}
      {profile.error && <ErrorBox error={profile.error} />}
      {profile.data && <Profile data={profile.data} />}
      {!profile.error && (
        <section>
          <h2>Danh sách gợi ý</h2>
          <ModelControls selection={selection} models={models}>
            <label className="check">
              <input
                type="checkbox"
                checked={showSeen}
                onChange={e => selection.update({ seen: e.target.checked ? 'show' : null })}
              />
              Gồm cả các sản phẩm người dùng đã nhận xét
            </label>
          </ModelControls>
          <p className="hint">
            {showSeen
              ? 'Các sản phẩm người dùng đã nhận xét được đánh dấu "đã nhận xét". Chúng gồm cả các sản phẩm được giữ lại để thử nghiệm, nên một mô hình hiểu người dùng sẽ xếp vài sản phẩm trong số đó gần đầu danh sách.'
              : 'Mọi sản phẩm người dùng đã nhận xét đều bị loại khỏi danh sách, kể cả các sản phẩm được giữ lại để thử nghiệm. Nhờ vậy danh sách cho thấy mỗi mô hình sẽ gợi ý gì tiếp theo.'}
          </p>
          {loading ? (
            <Loading what="Đang tải danh sách mô hình" />
          ) : names.length === 0 ? (
            <p className="muted">Chưa chọn mô hình nào.</p>
          ) : recs.loading ? (
            <Loading what="Đang xếp hạng sản phẩm" />
          ) : recs.error ? (
            <ErrorBox error={recs.error} />
          ) : recs.data && (
            <RecommendationGrid
              results={recs.data.results}
              reviewed={reviewed}
              scoreLabel="Điểm: tích vô hướng giữa vectơ của người dùng và vectơ của sản phẩm"
            />
          )}
        </section>
      )}
    </div>
  )
}
