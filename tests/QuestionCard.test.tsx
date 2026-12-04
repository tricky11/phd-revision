import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QuestionCard } from '../src/components/quiz/QuestionCard'
import type { Fill, Mcq, Order } from '../src/types'

const base = {
  kind: 'quiz' as const,
  id: 'x-q1',
  prompt: 'Prompt',
  explanation: 'Because.',
  difficulty: 1 as const,
  tags: [] as string[],
}
const noop = () => {}

describe('QuestionCard', () => {
  it('grades an mcq, records confidence, shows explanation', async () => {
    const q: Mcq = {
      ...base,
      type: 'mcq',
      options: [
        { text: 'All of the above', correct: false },
        { text: 'right', correct: true },
        { text: 'wrong', correct: false },
      ],
    }
    const onSubmit = vi.fn()
    render(<QuestionCard q={q} seed="s" confidenceOn onSubmit={onSubmit} onAmend={noop} onNext={noop} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('radio', { name: /Certain/ }))
    await user.click(screen.getByLabelText(/wrong/))
    await user.click(screen.getByRole('button', { name: 'Check' }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ correct: false, confidence: 3, hinted: false }),
    )
    expect(screen.getByText('Not quite')).toBeInTheDocument()
    expect(screen.getByText('Because.')).toBeInTheDocument()
  })

  it('hint marks the attempt hinted', async () => {
    const q: Mcq = {
      ...base,
      hint: 'think',
      type: 'mcq',
      options: [
        { text: 'a', correct: true },
        { text: 'b', correct: false },
        { text: 'c', correct: false },
      ],
    }
    const onSubmit = vi.fn()
    render(
      <QuestionCard q={q} seed="s" confidenceOn={false} onSubmit={onSubmit} onAmend={noop} onNext={noop} />,
    )
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /hint/i }))
    await user.click(screen.getByLabelText('a', { exact: false }))
    await user.click(screen.getByRole('button', { name: 'Check' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ correct: true, hinted: true }))
  })

  it('fill: wrong answer can be overridden', async () => {
    const q: Fill = { ...base, type: 'fill', prompt: 'x = {{a}}', blanks: { a: ['1/λ'] } }
    const onSubmit = vi.fn()
    const onAmend = vi.fn()
    render(
      <QuestionCard
        q={q}
        seed="s"
        confidenceOn={false}
        onSubmit={onSubmit}
        onAmend={onAmend}
        onNext={noop}
      />,
    )
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Blank a'), 'nope')
    await user.click(screen.getByRole('button', { name: 'Check' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ correct: false }))
    await user.click(screen.getByRole('button', { name: /actually right/ }))
    expect(onAmend).toHaveBeenCalledWith({ correct: true, override: true })
    expect(screen.getByText('Correct')).toBeInTheDocument()
  })

  it('order: move buttons reorder', async () => {
    const q: Order = { ...base, type: 'order', items: ['A', 'B', 'C'] }
    const onSubmit = vi.fn()
    render(
      <QuestionCard q={q} seed="s" confidenceOn={false} onSubmit={onSubmit} onAmend={noop} onNext={noop} />,
    )
    const user = userEvent.setup()
    // Arrange into A, B, C using the buttons.
    for (const target of ['A', 'B', 'C']) {
      for (let guard = 0; guard < 5; guard++) {
        const items = screen.getAllByRole('listitem').map((li) => li.textContent?.replace(/[↑↓]/g, '').trim())
        const at = items.indexOf(target)
        const want = ['A', 'B', 'C'].indexOf(target)
        if (at <= want) break
        await user.click(screen.getByRole('button', { name: `Move up: ${target}` }))
      }
    }
    await user.click(screen.getByRole('button', { name: 'Check' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ correct: true }))
  })
})
