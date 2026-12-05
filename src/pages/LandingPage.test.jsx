import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useParams } from 'react-router'
import { describe, expect, it } from 'vitest'
import Layout from '../components/Layout.jsx'
import { DEMO_PRODUCTS, DEMO_USERS } from '../config.js'
import { ServedProvider } from '../served.jsx'
import { mockApi } from '../test/mockApi.js'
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
  it('shows what the API serves, the featured products and the customers to try', async () => {
    mockApi()
    visit()
    const stats = await screen.findByRole('list', { name: 'What the service holds' })
    expect(stats).toHaveTextContent('48,883 products')
    expect(stats).toHaveTextContent('53,569 customers')
    expect(stats).toHaveTextContent('6 models served')
    const tiles = screen.getAllByRole('link').filter(a => a.classList.contains('tile'))
    expect(tiles.map(a => a.getAttribute('href'))).toEqual(DEMO_PRODUCTS.map(p => `/products/${p.asin}`))
    expect(within(tiles[1]).getByText('Effective C++')).toBeInTheDocument()
    expect(within(tiles[1]).getByText('Niche book')).toBeInTheDocument()
    for (const u of DEMO_USERS) {
      expect(screen.getByRole('link', { name: new RegExp(u.id) })).toHaveAttribute('href', `/users/${u.id}`)
    }
  })

  it('opens a customer page from the customer ID', async () => {
    mockApi()
    visit()
    const user = userEvent.setup()
    await user.type(screen.getByRole('textbox', { name: 'Customer ID' }), ' A29SHMCIJG2NSO ')
    await user.click(screen.getByRole('button', { name: 'Show recommendations' }))
    expect(await screen.findByText('customer page A29SHMCIJG2NSO')).toBeInTheDocument()
  })

  it('searches products from the search box', async () => {
    mockApi()
    visit()
    const user = userEvent.setup()
    await user.type(screen.getByRole('textbox', { name: 'Title or ASIN' }), 'effective c++')
    await user.click(screen.getByRole('button', { name: 'Search products' }))
    expect(await screen.findByText('products page ?q=effective%20c%2B%2B')).toBeInTheDocument()
  })

  it('tries the saved cover, then the remote one, then shows a tile in the group colour', async () => {
    mockApi()
    visit()
    const first = DEMO_PRODUCTS[0]
    const cover = screen.getByRole('img', { name: `Cover of Harry Potter and the Sorcerer's Stone` })
    expect(cover).toHaveAttribute('src', `/covers/${first.asin}.jpg`)
    fireEvent.error(cover)
    expect(cover).toHaveAttribute('src', first.cover)
    fireEvent.error(cover)
    const blank = screen.getByRole('img', { name: `Harry Potter and the Sorcerer's Stone: no cover` })
    expect(blank).toHaveClass('cover-blank', 'group-book')
    expect(blank).toHaveTextContent('Book')
  })

  it('still offers its links and forms when the API is down', async () => {
    mockApi([[/^\/api\/health$/, () => [500, {}]]])
    visit()
    expect(await screen.findByRole('alert')).toHaveTextContent('The recommendation API is not answering.')
    expect(screen.queryByRole('list', { name: 'What the service holds' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show recommendations' })).toBeInTheDocument()
    expect(screen.getAllByRole('link').filter(a => a.classList.contains('tile'))).toHaveLength(DEMO_PRODUCTS.length)
  })
})
