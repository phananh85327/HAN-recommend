import { ErrorBox, Loading } from '../components/Status.jsx'
import { decimal } from '../format.js'
import { modelName, setLabel } from '../models.js'
import { useServed } from '../served.jsx'

const num = (value, digits) => (typeof value === 'number' ? decimal(value, digits) : '-')

export default function ModelsPage() {
  const { models, loading, error } = useServed()
  return (
    <div>
      <h1>Mô hình</h1>
      <p className="hint">
        Các kết quả mà dịch vụ đang phục vụ. HAN và metapath2vec dùng các tập meta-path thủ công, còn
        HAN+LMSPS và metapath2vec+LMSPS dùng các tập do LMSPS chọn. Hit@10 và NDCG@10 thử nghiệm xếp hạng mỗi cạnh thử nghiệm so
        với 99 mẫu âm. BPR xác thực là hàm mất mát trên tập xác thực, dùng để chọn giữa các lần chạy (càng
        nhỏ càng tốt).
      </p>
      {loading && <Loading />}
      {error && <ErrorBox error={error} />}
      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>Kết quả</th><th>Mô hình</th><th>Tập meta-path</th><th>Các meta-path</th>
              <th className="num">Hit@10 thử nghiệm</th><th className="num">NDCG@10 thử nghiệm</th><th className="num">BPR xác thực</th>
            </tr>
          </thead>
          <tbody>
            {models.map(m => (
              <tr key={m.name}>
                <td className="mono">{m.name}</td>
                <td>{modelName(m)}</td>
                <td>{setLabel(m)}</td>
                <td className="mono">{m.paths.join(' ') || '-'}</td>
                <td className="num">{num(m.test_hit10, 3)}</td>
                <td className="num">{num(m.test_ndcg10, 3)}</td>
                <td className="num">{num(m.val_bpr, 4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
