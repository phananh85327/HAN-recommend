import { describe, expect, it } from 'vitest'
import { categoryPath, decimal, groupLabel, groupNoun, productDetails, shortCategory } from './format.js'

describe('numbers and groups', () => {
  it('writes numbers the Vietnamese way, as the report does', () => {
    expect((48883).toLocaleString('vi-VN')).toBe('48.883')
    expect(decimal(0.6662, 3)).toBe('0,666')
    expect(decimal(5, 1)).toBe('5,0')
  })

  it('names the product groups in Vietnamese, keeping an unknown one as it is', () => {
    expect(['Book', 'DVD', 'Music', 'Video'].map(groupLabel)).toEqual(['Sách', 'DVD', 'Nhạc', 'Video'])
    expect(groupNoun('Music')).toBe('đĩa nhạc')
    expect(groupLabel('Toy')).toBe('Toy')
    expect(groupLabel('')).toBe('Không rõ')
  })
})

describe('productDetails', () => {
  it('writes the rating and the number of reviewers', () => {
    expect(productDetails({ avg_rating: 4.5, reviewers: 1103 })).toBe('★ 4,5 · 1.103 người nhận xét')
    expect(productDetails({ avg_rating: 5, reviewers: 5 })).toBe('★ 5,0 · 5 người nhận xét')
  })

  it('leaves out what the API did not send (an older API, or an unknown rating)', () => {
    expect(productDetails({ avg_rating: null, reviewers: 30 })).toBe('30 người nhận xét')
    expect(productDetails({ asin: 'x', title: 'y', group: 'Book' })).toBe('')
  })
})

describe('categoryPath', () => {
  const path = ['Books', 'Subjects', 'Computers & Internet', 'Programming', 'C & C++']

  it('joins a path from the root down', () => {
    expect(categoryPath(path)).toBe('Books › Subjects › Computers & Internet › Programming › C & C++')
    expect(categoryPath(['Music'])).toBe('Music')
  })

  it('keeps the last 3 levels of a longer path for lists', () => {
    expect(shortCategory(path)).toBe('… › Computers & Internet › Programming › C & C++')
    expect(shortCategory(['DVD', 'Genres', 'Drama'])).toBe('DVD › Genres › Drama')
  })

  it('is empty for a missing or empty path (an older API, or a product without one)', () => {
    expect(categoryPath(null)).toBe('')
    expect(categoryPath(undefined)).toBe('')
    expect(shortCategory([])).toBe('')
  })
})
