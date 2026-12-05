import { describe, expect, it } from 'vitest'
import { fillMarkup } from '../src/lib/fill'

describe('fillMarkup', () => {
  it('marks blanks in prose and inside inline math', () => {
    expect(fillMarkup('Mean is {{m}}.')).toBe('Mean is **(m)**.')
    expect(fillMarkup('so $P(A^c)=1-{{x}}$ and {{y}}')).toBe('so $P(A^c)=1-\\;\\mathbf{(x)}\\;$ and **(y)**')
  })
  it('handles display math and escaped dollars', () => {
    expect(fillMarkup('$$a={{k}}$$ costs \\$5 {{z}}')).toBe('$$a=\\;\\mathbf{(k)}\\;$$ costs \\$5 **(z)**')
  })
})
