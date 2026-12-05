import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Cover from '../components/Cover.jsx'
import DemoList from '../components/DemoList.jsx'
import GroupBadge from '../components/GroupBadge.jsx'
import { DEMO_PRODUCTS, DEMO_USERS } from '../config.js'
import { count } from '../format.js'
import { useServed } from '../served.jsx'

/** "Niche book: Effective C++" as ['Niche book', 'Effective C++']. */
function splitTitle(title) {
  const at = title.indexOf(': ')
  return at < 0 ? ['', title] : [title.slice(0, at), title.slice(at + 2)]
}

const STEPS = [
  ['Data', "Amazon's product co-purchasing metadata (SNAP, 2006), cleaned and rebuilt: books, music, " +
    'DVDs and videos, the customers who reviewed them, and their categories.'],
  ['Graph', 'One heterogeneous graph: products bought together, customers linked to the products they ' +
    'reviewed, products linked to their categories, and the category tree.'],
  ['Models', 'HAN and metapath2vec learn from meta-paths chosen three ways: found by the LMSPS search, ' +
    'designed by hand, and drawn at random. GAT learns from the graph without meta-paths.'],
  ['Recommendations', 'Each model scores every product for a customer and finds the products closest to ' +
    'a given one. This app shows their lists side by side.'],
]

/** The landing page: what the app does, what it serves, a way in for a customer or a product, and
 *  the demo customers and products (config.js). Only the counts need the API. */
export default function LandingPage() {
  const { health } = useServed()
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
          <p className="eyebrow">Product recommendation demo</p>
          <h1>What will a customer buy next?</h1>
          <p className="lead">
            Recommendations learned from the Amazon co-purchasing graph of products, customers and
            categories. Pick a customer to see what each model would recommend next, or a product to see
            the products closest to it.
          </p>
          {health && (
            <ul className="stats" aria-label="What the service holds">
              <li><strong>{count(health.products)}</strong> products</li>
              <li><strong>{count(health.users)}</strong> customers</li>
              <li><strong>{health.models}</strong> models served</li>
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
          <h2>Recommendations for a customer</h2>
          <p className="muted">Enter a customer ID to see what each model would recommend next.</p>
          <div className="row">
            <input aria-label="Customer ID" value={customer} onChange={e => setCustomer(e.target.value)}
              placeholder="e.g. A29SHMCIJG2NSO" />
            <button type="submit">Show recommendations</button>
          </div>
        </form>
        <form className="action" onSubmit={searchProducts} role="search">
          <h2>Similar products</h2>
          <p className="muted">Find a product by title or ASIN, then see the products closest to it.</p>
          <div className="row">
            <input aria-label="Title or ASIN" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="e.g. harry potter, B000002UB2" />
            <button type="submit">Search products</button>
          </div>
        </form>
      </section>

      <h2>Featured products</h2>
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

      <h2>Customers to try</h2>
      <DemoList items={DEMO_USERS.map(u => ({ to: `/users/${u.id}`, title: u.title, note: u.note, code: u.id }))} />

      <h2>How it works</h2>
      <ol className="steps">
        {STEPS.map(([title, text]) => (
          <li key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>

      <p className="hint">
        <Link to="/models">See the models</Link> and their test results. Covers from{' '}
        <a href="https://openlibrary.org">Open Library</a> (books) and the{' '}
        <a href="https://coverartarchive.org">Cover Art Archive</a> (album).
      </p>
    </div>
  )
}
