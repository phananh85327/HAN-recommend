import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Layout from '../components/Layout.jsx'
import { ServedProvider } from '../served.jsx'
import { MODELS, items, mockApi, product, productWithCategory } from '../test/mockApi.js'
import ProductPage from './ProductPage.jsx'
import ProductsPage from './ProductsPage.jsx'
import UserPage from './UserPage.jsx'

function visit(path) {
  return render(
    <ServedProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="users/:id" element={<UserPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:asin" element={<ProductPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ServedProvider>,
  )
}

// answers a recommendations or similar request with one list per model asked for
const perModel = url => [200, {
  results: url.searchParams.get('models').split(',').map(name => ({
    ...MODELS.find(m => m.name === name),
    items: items(product('0201633612', 'Design Patterns'), product('B000002UB2', 'Abbey Road', 'Music')),
  })),
}]

const profile = [200, {
  user: { id: 'A29SHMCIJG2NSO', index: 32855, reviewed: 1 },
  products: [product('0201379260', 'The C++ Standard Library')],
}]

describe('customer page', () => {
  it('shows the profile and one list per 6-path model plus GAT and popularity', async () => {
    const calls = mockApi([
      [/^\/api\/users\/A29SHMCIJG2NSO$/, () => profile],
      [/recommendations$/, perModel],
    ])
    visit('/users/A29SHMCIJG2NSO')
    expect(await screen.findByText(/Đã nhận xét/)).toHaveTextContent('Đã nhận xét 1 sản phẩm (1 sách)')
    const columns = await screen.findAllByRole('region')
    expect(columns.map(c => within(c).getByRole('banner').textContent)).toEqual([
      expect.stringMatching(/^HANtập M6, 6 meta-path/),
      expect.stringMatching(/^HAN\+LMSPStập a1, 6 meta-path/),
      expect.stringMatching(/^metapath2vectập M6, 6 meta-path/),
      expect.stringMatching(/^metapath2vec\+LMSPStập a1, 6 meta-path/),
      expect.stringMatching(/^GATkhông dùng meta-path/),
      expect.stringMatching(/^Độ phổ biếnkhông dùng meta-path/),
    ])
    const request = calls.find(u => u.pathname.endsWith('/recommendations'))
    expect(request.searchParams.get('exclude_seen')).toBe('true')
    expect(request.searchParams.get('k')).toBe('10')
  })

  it('switches to the 4-path sets and to including reviewed products', async () => {
    const calls = mockApi([
      [/^\/api\/users\/A29SHMCIJG2NSO$/, () => profile],
      [/recommendations$/, perModel],
    ])
    visit('/users/A29SHMCIJG2NSO')
    const user = userEvent.setup()
    await user.selectOptions(await screen.findByLabelText('Mô hình'), '4')
    await user.click(screen.getByLabelText(/Gồm cả các sản phẩm người dùng đã nhận xét/))
    await screen.findAllByRole('region')
    const last = calls.filter(u => u.pathname.endsWith('/recommendations')).at(-1)
    expect(last.searchParams.get('models')).toBe('han_amazon_lp_manual_5_s1,gat_union_s1,popularity_s1')
    expect(last.searchParams.get('exclude_seen')).toBe('false')
  })

  it('shows no GAT with npm run dev_lite, not even from an address that asks for it', async () => {
    vi.stubEnv('MODE', 'lite')
    const calls = mockApi([
      [/^\/api\/users\/A29SHMCIJG2NSO$/, () => profile],
      [/recommendations$/, perModel],
    ])
    visit('/users/A29SHMCIJG2NSO?size=custom&models=gat_union_s1,han_amazon_lp_manual_6_s1')
    expect(await screen.findAllByRole('region')).toHaveLength(1)
    await userEvent.setup().selectOptions(screen.getByLabelText('Mô hình'), 'all')
    expect(await screen.findAllByRole('region')).toHaveLength(MODELS.length - 1)
    const asked = calls.filter(u => u.pathname.endsWith('/recommendations')).map(u => u.searchParams.get('models'))
    expect(asked.join()).not.toMatch(/gat/)
    expect(screen.queryByText(/GAT/)).not.toBeInTheDocument()
  })

  it('says so when the customer does not exist', async () => {
    mockApi([[/^\/api\/users\/NOBODY$/, () => [404, { error: "user 'NOBODY' not found" }]]])
    visit('/users/NOBODY')
    expect(await screen.findByRole('alert')).toHaveTextContent('Không tìm thấy người dùng NOBODY.')
    expect(screen.queryByText('Danh sách gợi ý')).not.toBeInTheDocument()
  })
})

describe('product pages', () => {
  it('asks for similar products without popularity, which has none', async () => {
    const effective = { ...product('0201924889', 'Effective C++'), sales_rank: 1309, avg_rating: 4.5, reviewers: 30 }
    const calls = mockApi([
      [/^\/api\/products\/0201924889$/, () => [200, { product: effective, reviewers: 30 }]],
      [/similar$/, perModel],
    ])
    visit('/products/0201924889')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Effective C++')
    expect(screen.getByText('30 người dùng đã nhận xét trong dữ liệu')).toBeInTheDocument()
    expect(screen.getByText('★ 4,5 điểm đánh giá trung bình')).toBeInTheDocument()
    expect(screen.getByText('Thứ hạng bán chạy 1.309')).toBeInTheDocument()
    await screen.findAllByRole('region')
    const request = calls.find(u => u.pathname.endsWith('/similar'))
    expect(request.searchParams.get('models').split(',')).not.toContain('popularity_s1')
  })

  it('lists every category path in full: 10, then all of them on request', async () => {
    const paths = Array.from({ length: 12 }, (_, i) => ['Books', 'Subjects', `Shelf ${i + 1}`])
    const many = { ...productWithCategory('0590353403', 'Harry Potter', 'Book', paths[0]), categories: paths }
    mockApi([
      [/^\/api\/products\/0590353403$/, () => [200, { product: many, reviewers: 921 }]],
      [/similar$/, perModel],
    ])
    visit('/products/0590353403')
    expect(await screen.findByRole('heading', { name: 'Danh mục' })).toBeInTheDocument()
    expect(screen.getByText('Books › Subjects › Shelf 1')).toBeInTheDocument()
    expect(screen.getByText('Books › Subjects › Shelf 10')).toBeInTheDocument()
    expect(screen.queryByText('Books › Subjects › Shelf 11')).not.toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Hiện cả 12 chuỗi' }))
    expect(screen.getByText('Books › Subjects › Shelf 12')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Hiện cả/ })).not.toBeInTheDocument()
  })

  it('shows no category list for an API without categories', async () => {
    mockApi([
      [/^\/api\/products\/0201924889$/, () => [200, { product: product('0201924889', 'Effective C++'), reviewers: 30 }]],
      [/similar$/, perModel],
    ])
    visit('/products/0201924889')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Effective C++')
    expect(screen.queryByRole('heading', { name: 'Danh mục' })).not.toBeInTheDocument()
  })

  it('searches by title and lists the matches', async () => {
    const calls = mockApi([[/^\/api\/products$/, () => [200, { products: [product('0201924889', 'Effective C++')] }]]])
    visit('/products')
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Tiêu đề hoặc mã ASIN'), 'effective c++')
    await user.click(screen.getByRole('button', { name: 'Tìm' }))
    expect(await screen.findByRole('link', { name: 'Effective C++' })).toHaveAttribute('href', '/products/0201924889')
    expect(calls.find(u => u.pathname === '/api/products').searchParams.get('q')).toBe('effective c++')
  })

  it('shows a banner when the API is down', async () => {
    mockApi([
      [/^\/api\/health$/, () => [502, null]],
    ])
    visit('/products')
    expect(await screen.findByRole('alert')).toHaveTextContent(/recommend_api\.bat/)
  })
})
