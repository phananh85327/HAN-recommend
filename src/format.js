// Small text helpers for product details from the API (HAN-improve recommend_api.py: sales_rank,
// avg_rating, reviewers and category on every product; an older API leaves them out). The interface
// is in Vietnamese and writes numbers as the report does: 48.883 and 0,666.

const LOCALE = 'vi-VN'

/** A whole number with dots between the thousands: 48.883. */
const count = n => n.toLocaleString(LOCALE)

/** A number with `digits` decimals after a comma: 0,666. */
export const decimal = (x, digits) =>
  x.toLocaleString(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits })

const GROUP_LABEL = { book: 'Sách', dvd: 'DVD', music: 'Nhạc', video: 'Video' }
const GROUP_NOUN = { book: 'sách', dvd: 'DVD', music: 'đĩa nhạc', video: 'video' }

/** The product group (Book, DVD, Music, Video in the data) as a label: Sách, DVD, Nhạc, Video. */
export const groupLabel = group => GROUP_LABEL[(group || '').toLowerCase()] ?? (group || 'Không rõ')

/** The same in running text, after a number: "9 sách", "2 đĩa nhạc". */
export const groupNoun = group => GROUP_NOUN[(group || '').toLowerCase()] ?? (group || 'sản phẩm')

/** "★ 4,5 · 921 người nhận xét", or "" when the API sent neither. */
export function productDetails(p) {
  return [
    typeof p.avg_rating === 'number' && `★ ${decimal(p.avg_rating, 1)}`,
    typeof p.reviewers === 'number' && `${count(p.reviewers)} người nhận xét`,
  ].filter(Boolean).join(' · ')
}

export const DETAILS_TITLE =
  'Điểm đánh giá trung bình trên Amazon (dữ liệu năm 2006) và số người dùng trong dữ liệu đã nhận xét tích cực sản phẩm'

export const CATEGORY_SEPARATOR = ' › '

/** A category path (a list of names, root first) as text. With `last`, a longer path keeps only
 *  its last `last` names, after "… › ". "" for a missing or empty path. */
export function categoryPath(path, { last } = {}) {
  if (!Array.isArray(path) || path.length === 0) return ''
  const shown = last && path.length > last ? ['…', ...path.slice(-last)] : path
  return shown.join(CATEGORY_SEPARATOR)
}

/** The short form shown in lists: the last 3 levels. */
export const shortCategory = path => categoryPath(path, { last: 3 })

export { count }
