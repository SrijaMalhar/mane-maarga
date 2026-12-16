import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Chart } from '../components/FromOrbit'

describe('from orbit chart', () => {
  const row = (from: string, ndvi: number, ndbi: number, valid = 1) => ({ from, to: from, ndvi, ndbi, valid })
  it('draws both indices and marks when the case opened', () => {
    const html = renderToStaticMarkup(createElement(Chart, { series: [row('2026-05-01', 0.55, -0.25), row('2026-07-01', 0.4, -0.15), row('2026-10-01', 0.3, -0.05)], since: '2026-06-15' }))
    expect(html.match(/<path/g)).toHaveLength(2)
    expect(html).toContain('oc-since')
    expect(html).not.toContain('NaN')
  })
  it('skips cloudy passes and draws nothing with fewer than two clear ones', () => {
    expect(renderToStaticMarkup(createElement(Chart, { series: [row('2026-05-01', 0.5, -0.2), row('2026-06-01', 0.4, -0.1, 0.3)] }))).toBe('')
  })
})
