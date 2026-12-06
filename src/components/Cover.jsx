import { useState } from 'react'
import { groupLabel } from '../format.js'

const KNOWN = new Set(['book', 'dvd', 'music', 'video'])

/** A product's cover: the copy `npm run covers` saved (public/covers/<ASIN>.jpg) when there is one,
 *  else the remote image `src`, else a tile in the product group's colour. `decorative` covers are
 *  hidden from screen readers. */
export default function Cover({ asin, src, group, title, decorative = false }) {
  const sources = [`${import.meta.env.BASE_URL}covers/${asin}.jpg`, src].filter(Boolean)
  const [tried, setTried] = useState(0)
  if (tried >= sources.length) {
    const key = (group || '').toLowerCase()
    return (
      <div
        className={`cover cover-blank ${KNOWN.has(key) ? `group-${key}` : ''}`}
        {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `${title}: không có ảnh bìa` })}
      >
        {groupLabel(group)}
      </div>
    )
  }
  return (
    <img
      className="cover"
      src={sources[tried]}
      alt={decorative ? '' : `Bìa của ${title}`}
      onError={() => setTried(t => t + 1)}
    />
  )
}
