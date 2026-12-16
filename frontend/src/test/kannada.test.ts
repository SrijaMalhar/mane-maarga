import { describe, expect, it } from 'vitest'
import fixture from '../../../backend/tests/fixtures/kannada_names.json'
import { compareNames, romanize } from '../lib/kannada'

// The same cases the backend is tested against, so the demo and the API agree name for name.
describe('Kannada names', () => {
  it.each(fixture.romanize)('reads %s as %s', (kn, latin) => { expect(romanize(kn)).toBe(latin) })
  it.each(fixture.compare)('%s against %s is a %s', (doc, kase, status) => { expect(compareNames(doc, kase).status).toBe(status) })
  it('gives the reading of a Kannada name', () => { expect(compareNames('ಕೆ. ನಾಗರಾಜು', 'Nagaraju K').reading).toBe('K. Nagaraju') })
})
