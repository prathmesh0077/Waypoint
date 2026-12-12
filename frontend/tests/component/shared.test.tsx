// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Load, PhotoImage, StatusLabel } from '../../src/shared'

afterEach(cleanup)

it('announces loading and hides unready content', () => {
  render(<Load resource={{loading:true,refresh:vi.fn()}}><p>Trip content</p></Load>)
  expect(screen.getByRole('status').textContent).toContain('Loading')
  expect(screen.queryByText('Trip content')).toBeNull()
})

it('includes an explicit label for a pending status', () => {
  render(<StatusLabel status="PENDING_PAYMENT" />)
  expect(screen.getByText('Awaiting payment verification')).toBeTruthy()
})

it('serves responsive local destination photos with descriptive alt text', () => {
  render(<PhotoImage src="/images/amba-ghat.webp" alt="Hills above Amba Ghat" />)
  const image = screen.getByRole('img',{name:'Hills above Amba Ghat'})
  expect(image.getAttribute('srcset')).toContain('/images/amba-ghat-640.webp 640w')
})
