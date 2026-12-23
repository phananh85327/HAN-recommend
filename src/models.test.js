import { describe, expect, it } from 'vitest'
import {
  canFindSimilar, familyLabel, modelLabel, modelName, modelsForSize, setLabel, setName, sizeLabel, sizes, sortModels,
} from './models.js'
import { MODELS } from './test/mockApi.js'

describe('model grouping', () => {
  it('orders HAN, metapath2vec, GAT, popularity, then by size, and manual before LMSPS at each size', () => {
    expect(sortModels(MODELS).map(m => m.name)).toEqual([
      'han_amazon_lp_manual_5_s1', 'han_amazon_lp_manual_6_s1', 'han_amazon_lp_v3_f6_a1_s1',
      'm2v_amazon_lp_manual_6_s1', 'm2v_amazon_lp_v3_f6_a1_s1', 'gat_union_s1', 'popularity_s1',
    ])
  })

  it('offers each path-set size, largest first', () => {
    expect(sizes(MODELS)).toEqual([6, 4])
  })

  it('puts the models without meta-paths into every size', () => {
    expect(modelsForSize(MODELS, 4).map(m => m.name)).toEqual(['han_amazon_lp_manual_5_s1', 'gat_union_s1', 'popularity_s1'])
    expect(modelsForSize(MODELS, 6)).toHaveLength(6)
  })

  it('labels models', () => {
    expect(['amazon_lp_manual_6', 'amazon_lp_v3_f4_c', 'amazon_lp_v3_f6_a1', 'amazon_lp_rand6_d3'].map(setName))
      .toEqual(['M6', 'c', 'a1', 'ngẫu nhiên d3'])
    const [gat, , m2v, han, hanLmsps, m2vLmsps] = MODELS
    expect([han, hanLmsps, m2v, m2vLmsps, gat].map(modelName))
      .toEqual(['HAN', 'HAN+LMSPS', 'metapath2vec', 'metapath2vec+LMSPS', 'GAT'])
    expect(modelLabel(han)).toBe('HAN (M6, 6 meta-path)')
    expect(modelLabel(hanLmsps)).toBe('HAN+LMSPS (a1, 6 meta-path)')
    expect(setLabel(gat)).toBe('không dùng meta-path')
    expect(['HAN', 'metapath2vec', 'GAT', 'popularity'].map(familyLabel))
      .toEqual(['HAN', 'metapath2vec', 'GAT', 'Độ phổ biến'])
  })

  it('names the served models without meta-paths in the size choice, and none when none is served', () => {
    expect(sizeLabel(MODELS, 6)).toBe('Các tập 6 meta-path, GAT và Độ phổ biến')
    expect(sizeLabel(MODELS.filter(m => m.model !== 'popularity'), 6)).toBe('Các tập 6 meta-path và GAT')
    expect(sizeLabel(MODELS.filter(m => m.paths.length > 0), 4)).toBe('Các tập 4 meta-path')
  })

  it('leaves popularity out of "similar products"', () => {
    expect(MODELS.filter(canFindSimilar).map(m => m.model)).not.toContain('popularity')
  })
})
