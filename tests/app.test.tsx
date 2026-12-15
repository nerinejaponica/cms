import { render, screen } from '@testing-library/react'
import App from '../src/app'

test('renders the CMS heading', () => {
  render(<App />)

  expect(screen.getByRole('heading', { name: 'Nerine Japonica CMS' })).toBeInTheDocument()
})
