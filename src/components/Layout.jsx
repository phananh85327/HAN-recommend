import { NavLink, Outlet } from 'react-router'
import { OFFLINE_HINT } from '../api.js'
import { useServed } from '../served.jsx'

export default function Layout() {
  const { health, error, loading, reload } = useServed()
  const status = loading ? 'Đang kết nối…' : error ? 'API không phản hồi' : `${health.models} mô hình đang phục vụ`
  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand" end>HAN-recommend</NavLink>
        <nav aria-label="Điều hướng chính">
          <NavLink to="/users">Người dùng</NavLink>
          <NavLink to="/products">Sản phẩm</NavLink>
          <NavLink to="/models">Mô hình</NavLink>
        </nav>
        <span className={`status ${error ? 'status-bad' : loading ? '' : 'status-ok'}`}>{status}</span>
      </header>
      {error && (
        <div className="banner" role="alert">
          <strong>Dịch vụ gợi ý không phản hồi.</strong> {error.message}
          {!error.message.includes(OFFLINE_HINT) && ` ${OFFLINE_HINT}`}{' '}
          <button type="button" onClick={reload}>Thử lại</button>
        </div>
      )}
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        Dữ liệu Amazon-Meta (SNAP) đã được làm sạch và dựng lại, phép chia với seed 1. Ứng dụng chỉ tính các
        nhận xét tích cực (từ 4 sao trở lên). Các mô hình do <code>recommend_api.py</code> của HAN-improve phục vụ.
      </footer>
    </div>
  )
}
