import { useEffect, useState } from 'react'
import './App.css'

// Mentor tip: keep API endpoints in one constant so changes happen in one place.
const TECH_API_URL = 'https://dummyjson.com/products?limit=200'

// Escapes user/API text before inserting inside inline SVG markup.
const escapeXml = (value = '') =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// Builds a reliable fallback image so the UI still looks complete when image URLs fail.
const makeProductPlaceholderImage = (name, line = 'Apple Product') => {
  const safeName = escapeXml(name)
  const safeLine = escapeXml(line)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='700' viewBox='0 0 1200 700'>
    <defs>
      <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='#0f172a'/>
        <stop offset='100%' stop-color='#1e3a8a'/>
      </linearGradient>
    </defs>
    <rect width='1200' height='700' fill='url(#bg)'/>
    <rect x='220' y='180' width='760' height='340' rx='28' fill='none' stroke='#93c5fd' stroke-width='4' opacity='0.8'/>
    <text x='600' y='300' text-anchor='middle' font-size='46' fill='#e2e8f0' font-family='Arial, sans-serif'>${safeLine}</text>
    <text x='600' y='375' text-anchor='middle' font-size='56' fill='#f8fafc' font-family='Arial, sans-serif' font-weight='700'>${safeName}</text>
    <text x='600' y='445' text-anchor='middle' font-size='24' fill='#cbd5e1' font-family='Arial, sans-serif'>Apple Discovery</text>
  </svg>`

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

// Normalizes product titles into a simpler line label for the fallback image subtitle.
const getProductLineFromTitle = (title = '') => {
  const lower = title.toLowerCase()

  if (lower.includes('iphone')) return 'iPhone'
  if (lower.includes('macbook')) return 'MacBook'
  if (lower.includes('ipad')) return 'iPad'
  if (lower.includes('watch')) return 'Apple Watch'
  if (lower.includes('airpods')) return 'AirPods'
  if (lower.includes('imac') || lower.includes('mac mini') || lower.includes('mac studio') || lower.includes('mac pro')) return 'Mac'
  if (lower.includes('homepod')) return 'HomePod'
  if (lower.includes('apple tv')) return 'Apple TV'
  if (lower.includes('vision')) return 'Vision'

  return 'Other'
}

// Mentor tip: always centralize image-selection logic to avoid repeated null checks in JSX.
const getProductImage = (product) => {
  return product?.images?.[0] || product?.thumbnail || null
}

export default function App() {
  // State is intentionally split by concern (filtering, current result, UI status, history).
  const [banList, setBanList] = useState([])
  const [currentItem, setCurrentItem] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastShownId, setLastShownId] = useState(null)

  // Keeps attribute shape consistent for both current card and history snapshots.
  const getProductAttributes = (product) => {
    const title = product?.title || 'Unknown'
    const brand = product?.brand || 'Unknown'
    const category = product?.category || 'Unknown'

    return {
      title,
      brand,
      category,
    }
  }

  // Case-insensitive matching makes bans more resilient to API capitalization differences.
  const isItemBanned = (product) => {
    const attrs = getProductAttributes(product)
    const values = [attrs.title, attrs.brand, attrs.category]
    return values.some((value) =>
      banList.some((banned) => banned.toLowerCase() === value.toLowerCase())
    )
  }

  // Fetches and pre-filters the API payload so the UI only deals with valid Apple candidates.
  const loadProducts = async () => {
    const response = await fetch(TECH_API_URL)
    if (!response.ok) {
      throw new Error('Failed to fetch products from API')
    }

    const data = await response.json()
    const allProducts = data?.products || []

    const apiAppleProducts = allProducts.filter((product) => {
      const isApple = product.brand?.toLowerCase() === 'apple'
      const hasJsonImage = Boolean(product?.images?.[0] || product?.thumbnail)
      return isApple && hasJsonImage
    })

    if (apiAppleProducts.length === 0) {
      throw new Error('No Apple products returned from API')
    }

    return apiAppleProducts
  }

  // Retries random selection to avoid banned items and immediate duplicates.
  // Mentor tip: bounded retries prevent infinite loops when filters become too strict.
  const getItemWithRetry = async (productPool, retries = 0) => {
    const MAX_RETRIES = 20
    const randomIndex = Math.floor(Math.random() * productPool.length)
    const product = productPool[randomIndex]

    if (!product) {
      throw new Error('No result returned from API')
    }

    const isImmediateRepeat =
      productPool.length > 1 && lastShownId != null && product.id === lastShownId

    if (isItemBanned(product) || isImmediateRepeat) {
      if (retries < MAX_RETRIES) {
        return getItemWithRetry(productPool, retries + 1)
      }
      throw new Error('Could not find a non-banned result. Remove a few bans and try again.')
    }

    return product
  }

  // Orchestrates one full discovery cycle: fetch, filter, display, and append history.
  const handleDiscover = async () => {
    try {
      setLoading(true)
      setError('')

      // Requirement alignment: trigger a fresh API request on every click.
      const productPool = await loadProducts()

      const item = await getItemWithRetry(productPool)
      setCurrentItem(item)
      setLastShownId(item.id)

      const attrs = getProductAttributes(item)
      const snapshot = {
        id: `${attrs.title}-${Date.now()}`,
        title: attrs.title,
        brand: attrs.brand,
        category: attrs.category,
        image: getProductImage(item),
        // Preserve a second URL so history cards can still recover from image load failures.
        backupImage: item?.thumbnail || item?.images?.[0] || null,
      }

      setHistory((prev) => {
        return [snapshot, ...prev]
      })
    } catch (error) {
      console.error('Error fetching item:', error)
      setError(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Initial discovery gives first-time visitors content immediately after load.
  useEffect(() => {
    handleDiscover()
  }, [])

  // Toggle keeps add/remove behavior in one place for both attribute clicks and ban chips.
  const toggleBan = (value) => {
    if (!value) {
      return
    }

    setBanList((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    )
  }

  // Derived values are computed once per render so JSX stays readable.
  const attributes = currentItem ? getProductAttributes(currentItem) : null
  const imageUrl = currentItem
    ? getProductImage(currentItem)
    : makeProductPlaceholderImage('Apple Product', getProductLineFromTitle('Apple Product'))

  return (
    <div className="container">
      <h1>🚀 Apple Launchpad</h1>
      <p className="subtitle">
        Discover the Apple lineup one product at a time, then ban what you do not want to see
      </p>

      {/* Display Area */}
      <div className="display-area">
        <div className="image-container">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Random Apple product"
              onError={(event) => {
                event.currentTarget.onerror = null
                const backup = currentItem?.thumbnail
                if (backup && event.currentTarget.src !== backup) {
                  event.currentTarget.src = backup
                  return
                }

                event.currentTarget.src = makeProductPlaceholderImage(
                  currentItem?.title || 'Apple Product',
                  attributes?.brand || 'Apple'
                )
              }}
            />
          ) : (
            <p>Click "Discover" to find an Apple product!</p>
          )}
        </div>

        <div className="attributes-container">
          <h3>Apple Product Details</h3>
          <div className="attributes-list">
            {/* Render priority: error -> loading -> valid item -> empty fallback. */}
            {error ? (
              <p>{error}</p>
            ) : loading ? (
              <p>Finding an Apple product...</p>
            ) : attributes ? (
              <>
                <div
                  className="attribute"
                  onClick={() => toggleBan(attributes.title)}
                >
                  <label>Title:</label>
                  <span>{attributes.title}</span>
                </div>
                <div
                  className="attribute"
                  onClick={() => toggleBan(attributes.brand)}
                >
                  <label>Brand:</label>
                  <span>{attributes.brand}</span>
                </div>
                <div
                  className="attribute"
                  onClick={() => toggleBan(attributes.category)}
                >
                  <label>Category:</label>
                  <span>{attributes.category}</span>
                </div>
              </>
            ) : currentItem ? (
              <p>No data found for this result. Click Discover again.</p>
            ) : (
              <p>Click "Discover" to find an Apple product!</p>
            )}
          </div>
        </div>
      </div>

      {/* Discover Button */}
      <button
        className="discover-btn"
        onClick={handleDiscover}
        disabled={loading}
      >
        {/* Visible loading text prevents repeated clicks while async request is in-flight. */}
        {loading ? '⏳ Loading...' : '🔀 Discover'}
      </button>

      {/* Ban List Section */}
      <div className="ban-list-section">
        <h3>🚫 Ban List</h3>
        <div className="ban-list">
          {banList.length === 0 ? (
            <p className="empty-message">
              No bans yet. Click attributes to ban them!
            </p>
          ) : (
            banList.map((item) => (
              <div
                key={item}
                className="ban-item"
                onClick={() => toggleBan(item)}
                title="Click to remove"
              >
                <span>{item}</span>
                <span>×</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* History Section */}
      <div className="history-section">
        <h3>🖼️ Discovery History</h3>
        <p className="history-subtitle">
          Recent products you discovered in this session.
        </p>

        {history.length === 0 ? (
          <p className="history-empty">No snapshots yet. Click Discover to start building history!</p>
        ) : (
          <div className="history-grid">
            {history.map((entry) => (
              <article key={entry.id} className="history-card">
                <img
                  src={entry.image}
                  alt={entry.title}
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    if (entry.backupImage && event.currentTarget.src !== entry.backupImage) {
                      event.currentTarget.src = entry.backupImage
                      return
                    }

                    event.currentTarget.src = makeProductPlaceholderImage(
                      entry.title,
                      getProductLineFromTitle(entry.title)
                    )
                  }}
                />
                <div className="history-card-body">
                  <h4>{entry.title}</h4>
                  <p>{entry.brand}</p>
                  <small>{entry.category}</small>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
