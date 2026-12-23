import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useParams } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Layout from '../components/Layout.jsx'
import { DEMO_PRODUCTS, DEMO_USERS } from '../config.js'
import { ServedProvider } from '../served.jsx'
import { MODELS, mockApi } from '../test/mockApi.js'
import LandingPage from './LandingPage.jsx'

// stand-ins for the pages the landing page leads to: they show where the app went
function UserStub() {
  return <p>customer page {useParams().id}</p>
}
function ProductsStub() {
  return <p>products page {useLocation().search}</p>
}

function visit() {
  return render(
    <ServedProvider>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<LandingPage />} />
            <Route path="users/:id" element={<UserStub />} />
            <Route path="products" element={<ProductsStub />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ServedProvider>,
  )
}

describe('landing page', () => {
  it('shows what the API serves, the sample products and the sample customers', async () => {
    mockApi()
    visit()
    const stats = await screen.findByRole('list', { name: 'Quy mô của dịch vụ' })
    expect(stats).toHaveTextContent('48.883 sản phẩm')
    expect(stats).toHaveTextContent('53.569 người dùng')
    expect(stats).toHaveTextContent('7 mô hình đang phục vụ')
    const tiles = screen.getAllByRole('link').filter(a => a.classList.contains('tile'))
    expect(tiles.map(a => a.getAttribute('href'))).toEqual(DEMO_PRODUCTS.map(p => `/products/${p.asin}`))
    expect(within(tiles[1]).getByText('Effective C++')).toBeInTheDocument()
    expect(within(tiles[1]).getByText('Sách chuyên sâu')).toBeInTheDocument()
    for (const u of DEMO_USERS) {
      expect(screen.getByRole('link', { name: new RegExp(u.id) })).toHaveAttribute('href', `/users/${u.id}`)
    }
  })

  it('mentions GAT among the models only when the API serves it', async () => {
    mockApi()
    const { unmount } = visit()
    await screen.findByRole('list', { name: 'Quy mô của dịch vụ' })
    expect(screen.getByText(/GAT học trực tiếp trên đồ thị/)).toBeInTheDocument()
    unmount()
    const withoutGat = MODELS.filter(m => m.model !== 'GAT')
    mockApi([
      [/^\/api\/models$/, () => [200, { models: withoutGat }]],
      [/^\/api\/health$/, () => [200, { status: 'ok', models: withoutGat.length, products: 48883, users: 53569 }]],
    ])
    visit()
    const stats = await screen.findByRole('list', { name: 'Quy mô của dịch vụ' })
    expect(stats).toHaveTextContent(`${withoutGat.length} mô hình đang phục vụ`)
    expect(screen.getByText(/HAN\+LMSPS và metapath2vec\+LMSPS học trên các tập do LMSPS chọn/)).toBeInTheDocument()
    expect(screen.queryByText(/GAT/)).not.toBeInTheDocument()
  })

  it('leaves GAT out with npm run dev_lite, even when the API serves it', async () => {
    vi.stubEnv('MODE', 'lite')
    mockApi()
    visit()
    const stats = await screen.findByRole('list', { name: 'Quy mô của dịch vụ' })
    expect(stats).toHaveTextContent(`${MODELS.length - 1} mô hình đang phục vụ`)
    expect(screen.getByText(/HAN\+LMSPS và metapath2vec\+LMSPS học trên các tập do LMSPS chọn/)).toBeInTheDocument()
    expect(screen.queryByText(/GAT/)).not.toBeInTheDocument()
  })

  it('opens a customer page from the customer ID', async () => {
    mockApi()
    visit()
    const user = userEvent.setup()
    await user.type(screen.getByRole('textbox', { name: 'Mã khách hàng' }), ' A29SHMCIJG2NSO ')
    await user.click(screen.getByRole('button', { name: 'Xem gợi ý' }))
    expect(await screen.findByText('customer page A29SHMCIJG2NSO')).toBeInTheDocument()
  })

  it('searches products from the search box', async () => {
    mockApi()
    visit()
    const user = userEvent.setup()
    await user.type(screen.getByRole('textbox', { name: 'Tiêu đề hoặc mã ASIN' }), 'effective c++')
    await user.click(screen.getByRole('button', { name: 'Tìm sản phẩm' }))
    expect(await screen.findByText('products page ?q=effective%20c%2B%2B')).toBeInTheDocument()
  })

  it('tries the saved cover, then the remote one, then shows a tile in the group colour', async () => {
    mockApi()
    visit()
    const first = DEMO_PRODUCTS[0]
    const cover = screen.getByRole('img', { name: `Bìa của Harry Potter and the Sorcerer's Stone` })
    expect(cover).toHaveAttribute('src', `/covers/${first.asin}.jpg`)
    fireEvent.error(cover)
    expect(cover).toHaveAttribute('src', first.cover)
    fireEvent.error(cover)
    const blank = screen.getByRole('img', { name: `Harry Potter and the Sorcerer's Stone: không có ảnh bìa` })
    expect(blank).toHaveClass('cover-blank', 'group-book')
    expect(blank).toHaveTextContent('Sách')
  })

  it('still offers its links and forms when the API is down', async () => {
    mockApi([[/^\/api\/health$/, () => [500, {}]]])
    visit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Dịch vụ gợi ý không phản hồi.')
    expect(screen.queryByRole('list', { name: 'Quy mô của dịch vụ' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Xem gợi ý' })).toBeInTheDocument()
    expect(screen.getAllByRole('link').filter(a => a.classList.contains('tile'))).toHaveLength(DEMO_PRODUCTS.length)
  })
})
