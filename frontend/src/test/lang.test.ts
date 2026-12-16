import { afterEach, describe, expect, it } from 'vitest'
import { digits, human, num, setLangValue, stage, tr } from '../lib/lang'
import { formatINR } from '../lib/money'

afterEach(() => setLangValue('en'))

describe('one language at a time', () => {
  it('shows English until Kannada is chosen, then Kannada everywhere', () => {
    expect(tr('Plinth', 'ತಳಪಾಯ')).toBe('Plinth')
    setLangValue('kn')
    expect(tr('Plinth', 'ತಳಪಾಯ')).toBe('ತಳಪಾಯ')
  })
  it('writes Kannada numerals in Kannada mode only', () => {
    expect(digits('₹1,20,000')).toBe('₹1,20,000')
    setLangValue('kn')
    expect(digits('₹1,20,000')).toBe('₹೧,೨೦,೦೦೦')
    expect(num(120000)).toBe('೧,೨೦,೦೦೦')
  })
  it('names stages in Kannada', () => {
    setLangValue('kn')
    expect(stage('Plinth')).not.toBe('Plinth')
    expect(stage('Plinth')).toMatch(/[ಀ-೿]/)
  })
  it('turns system words into readable ones', () => {
    expect(human('pending_review')).not.toContain('_')
  })
})

describe('money', () => {
  it('groups rupees the Indian way: lakhs, then crores', () => {
    expect(formatINR(120000)).toBe('₹1,20,000')
    expect(formatINR(12345678)).toBe('₹1,23,45,678')
    expect(formatINR(0)).toBe('₹0')
  })
})
