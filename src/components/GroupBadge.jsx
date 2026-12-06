import { groupLabel } from '../format.js'

const KNOWN = new Set(['book', 'dvd', 'music', 'video'])

/** The product group (Book, DVD, Music, Video in the data) as a coloured label in Vietnamese. */
export default function GroupBadge({ group }) {
  const key = (group || '').toLowerCase()
  return <span className={`group ${KNOWN.has(key) ? `group-${key}` : ''}`}>{groupLabel(group)}</span>
}
