// Grouping and labels for the models the API serves (GET /api/models). The default served list is
// HAN and metapath2vec on one automatic and one manual path set at 6 and at 4 paths, plus GAT;
// grouping by the number of paths gives the lists of recommend_6path.bat and recommend_4path.bat in
// HAN-improve without their random draws, which the report no longer uses. Random sets and
// popularity still get their labels when the API is started with them.

const FAMILY_ORDER = { HAN: 0, metapath2vec: 1, GAT: 2, popularity: 3 }
const KIND_ORDER = { 'automatic (LMSPS)': 0, manual: 1, random: 2, other: 3, none: 4 }
// Labels in Vietnamese, as in the report; the API's own values (above) stay as they are.
const FAMILY_LABEL = { popularity: 'Độ phổ biến' }
const KIND_LABEL = {
  'automatic (LMSPS)': 'tự động (LMSPS)', manual: 'thủ công', random: 'chọn ngẫu nhiên', other: 'khác',
  none: 'không dùng meta-path',
}

export function sortModels(models) {
  return [...models].sort((a, b) =>
    (FAMILY_ORDER[a.model] ?? 9) - (FAMILY_ORDER[b.model] ?? 9) ||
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
 *  (GAT, popularity): "Các tập 6 meta-path và GAT", or just "Các tập 6 meta-path" when none is
 *  served (the API started with --skip-model GAT, for the report's version without GAT). */
export function sizeLabel(models, n) {
  const extras = [...new Set(models.filter(m => m.paths.length === 0).map(m => familyLabel(m.model)))]
  const base = `Các tập ${n} meta-path`
  if (!extras.length) return base
  if (extras.length === 1) return `${base} và ${extras[0]}`
  return `${base}, ${extras.slice(0, -1).join(', ')} và ${extras[extras.length - 1]}`
}

/** "amazon_lp_v3_f6_a1" -> "v3_f6_a1"; "" for models without a path set. */
export function shortArch(arch) {
  return !arch || arch === '-' ? '' : arch.replace(/^amazon_lp_/, '')
}

/** The model's name as the report writes it: HAN, metapath2vec, GAT. */
export function familyLabel(model) {
  return FAMILY_LABEL[model] ?? model
}

export function kindLabel(kind) {
  return KIND_LABEL[kind] ?? kind
}

/** One line naming a model, e.g. "HAN, thủ công (manual_6)". */
export function modelLabel(m) {
  const arch = shortArch(m.arch)
  return `${familyLabel(m.model)}, ${kindLabel(m.kind)}${arch ? ` (${arch})` : ''}`
}

/** Popularity's product embedding is a single number, so the API refuses "similar products" for it. */
export function canFindSimilar(m) {
  return m.model !== 'popularity'
}
