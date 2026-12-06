import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div>
      <h1>Không tìm thấy trang</h1>
      <p>
        <Link to="/">Về trang chủ</Link>
      </p>
    </div>
  )
}
