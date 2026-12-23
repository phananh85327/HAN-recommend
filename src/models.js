// Names and grouping for the models the API serves (GET /api/models), as the report writes them: HAN
// and metapath2vec use a manual path set, HAN+LMSPS and metapath2vec+LMSPS one that LMSPS chose, GAT
// none. The default served list has these four at 4 and at 6 paths (M5 and M6, a1 of each size), plus
// GAT. Random sets and popularity still get their labels when the API is started with them.

const FAMILY_ORDER = { HAN: 0, metapath2vec: 1, GAT: 2, popularity: 3 }
const LMSPS = 'automatic (LMSPS)'
const KIND_ORDER = { manual: 0, [LMSPS]: 1, random: 2, other: 3, none: 4 }
const FAMILY_LABEL = { popularity: 'Độ phổ biến' }

/** The report's order: HAN, metapath2vec, GAT; within a model by the number of paths, and at each size
 *  the manual set before the one of LMSPS. */
export function sortModels(models) {
  return [...models].sort((a, b) =>
    (FAMILY_ORDER[a.model] ?? 9) - (FAMILY_ORDER[b.model] ?? 9) ||
    a.paths.length - b.paths.length ||
    (KIND_ORDER[a.kind] ?? 9) - (KIND_ORDER[b.kind] ?? 9) ||
    a.name.localeCompare(b.name))
}

/** The path-set sizes among the served models, largest first. */
export function sizes(models) {
  return [...new Set(models.map(m => m.paths.length).filter(n => n > 0))].sort((a, b) => b - a)
}

/** The models of one size, plus every model without meta-paths (GAT, popularity). */
export function modelsForSize(models, size) {
  return sortModels(models.filter(m => m.paths.length === size || m.paths.length === 0))
}

/** The choice "the sets of n paths", naming the served models without meta-paths that come with it
 *  (GAT, popularity): "Các tập 6 meta-path và GAT", or just "Các tập 6 meta-path" when there is none
 *  (`npm run dev_lite`, the report's version without GAT). */
export function sizeLabel(models, n) {
  const extras = [...new Set(models.filter(m => m.paths.length === 0).map(m => familyLabel(m.model)))]
  const base = `Các tập ${n} meta-path`
  if (!extras.length) return base
  if (extras.length === 1) return `${base} và ${extras[0]}`
  return `${base}, ${extras.slice(0, -1).join(', ')} và ${extras[extras.length - 1]}`
}

/** A path set's name in the report: "amazon_lp_manual_6" -> "M6", "amazon_lp_v3_f6_a1" -> "a1". */
export function setName(arch) {
  const short = arch.replace(/^amazon_lp_/, '')
  return short.replace(/^manual_(\d+)$/, 'M$1').replace(/^v3_f\d+_(\w+)$/, '$1').replace(/^rand\d+_(\w+)$/, 'ngẫu nhiên $1')
}

/** The path set with its size, "a1, 6 meta-path", or that the model uses none. */
export function setLabel(m) {
  return m.paths.length ? `${setName(m.arch)}, ${m.paths.length} meta-path` : 'không dùng meta-path'
}

/** The name of a model family: HAN, metapath2vec, GAT. */
export function familyLabel(model) {
  return FAMILY_LABEL[model] ?? model
}

/** The model's name in the report: "HAN" on a manual set, "HAN+LMSPS" on a set that LMSPS chose. */
export function modelName(m) {
  return familyLabel(m.model) + (m.kind === LMSPS ? '+LMSPS' : '')
}

/** One line naming a served result, e.g. "HAN+LMSPS (a1, 6 meta-path)". */
export function modelLabel(m) {
  return `${modelName(m)} (${setLabel(m)})`
}

/** Popularity's product embedding is a single number, so the API refuses "similar products" for it. */
export function canFindSimilar(m) {
  return m.model !== 'popularity'
}
