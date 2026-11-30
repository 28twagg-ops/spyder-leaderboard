import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Is it safe? page', () => {
  it('lists all questions on arrival', async () => {
    render(
      <MemoryRouter initialEntries={['/safety']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: 'Is it safe?' })).toBeInTheDocument()
    expect(screen.getByText('25 of 25 questions')).toBeInTheDocument()
  })

  it('filters by search text', async () => {
    render(
      <MemoryRouter initialEntries={['/safety']}>
        <App />
      </MemoryRouter>,
    )
    fireEvent.change(await screen.findByLabelText('Search safety questions'), { target: { value: 'coffee' } })
    expect(screen.getByText('Coffee, tea and caffeine')).toBeVisible()
  })

  it('opens a sourced acetaminophen answer with an urgent-signs link', async () => {
    render(
      <MemoryRouter initialEntries={['/safety/acetaminophen']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: 'Acetaminophen (Tylenol)' })).toBeInTheDocument()
    const source = screen.getByRole('link', { name: /CDC: Medicine and Pregnancy/ })
    expect(source).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: /See urgent warning signs/ })).toHaveAttribute('href', '/urgent')
  })

  it('shows not found for unknown ids', async () => {
    render(
      <MemoryRouter initialEntries={['/safety/nope']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: 'Topic not found' })).toBeInTheDocument()
  })
})
