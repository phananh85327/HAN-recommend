import { describe, expect, it } from 'vitest'
import { canFindSimilar, familyLabel, modelLabel, modelsForSize, shortArch, sizeLabel, sizes, sortModels } from './models.js'
import { MODELS } from './test/mockApi.js'

describe('model grouping', () => {
  it('orders HAN, metapath2vec, GAT, popularity, and automatic, manual, random within a model', () => {
    expect(sortModels(MODELS).map(m => m.name)).toEqual([
      'han_amazon_lp_v3_f6_a1_s1', 'han_amazon_lp_manual_5_s1', 'han_amazon_lp_manual_6_s1',
      'm2v_amazon_lp_manual_6_s1', 'gat_union_s1', 'popularity_s1',
    ])
  })

  it('offers each path-set size, largest first', () => {
    expect(sizes(MODELS)).toEqual([6, 4])
  })

  it('puts the models without meta-paths into every size', () => {
    expect(modelsForSize(MODELS, 4).map(m => m.name)).toEqual(['han_amazon_lp_manual_5_s1', 'gat_union_s1', 'popularity_s1'])
    expect(modelsForSize(MODELS, 6)).toHaveLength(5)
  })

  it('labels models', () => {
    expect(shortArch('amazon_lp_v3_f6_a1')).toBe('v3_f6_a1')
    expect(shortArch('-')).toBe('')
    expect(modelLabel(MODELS[0])).toBe('GAT, không dùng meta-path')
    expect(modelLabel(MODELS[3])).toBe('HAN, thủ công (manual_6)')
    expect(modelLabel(MODELS[4])).toBe('HAN, tự động (LMSPS) (v3_f6_a1)')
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
