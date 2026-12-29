import { render as renderView } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { ReactElement } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LoginLabel } from '@/common/constants/label/login'
import { PasswordInputLabel } from '@/common/constants/label/password-input'
import LoginCard from '@/components/organisms/login-card'
import {
  mockEmail,
  mockEmailMessage,
  mockFormMessage,
  mockPassword,
  mockPasswordMessage,
} from '@tests/components/organisms/__fixtures__'

function render(view: ReactElement) {
  return renderView(view, { wrapper: MemoryRouter })
}

test('renders the title, both fields and the submit button', () => {
  render(<LoginCard />)

  expect(screen.getByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
  expect(screen.getByLabelText(LoginLabel.EMAIL)).toHaveAttribute('type', 'email')
  expect(screen.getByLabelText(LoginLabel.PASSWORD)).toHaveAttribute('type', 'password')
  expect(screen.getByRole('button', { name: LoginLabel.SUBMIT })).toBeEnabled()
})

test('shows the field messages and marks the fields invalid', () => {
  render(
    <LoginCard
      emailFieldProps={{ message: mockEmailMessage }}
      passwordFieldProps={{ message: mockPasswordMessage }}
    />,
  )

  expect(screen.getByLabelText(LoginLabel.EMAIL)).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText(LoginLabel.EMAIL)).toHaveAccessibleDescription(mockEmailMessage)
  expect(screen.getByLabelText(LoginLabel.PASSWORD)).toHaveAccessibleDescription(
    mockPasswordMessage,
  )
})

test('does not mark fields invalid without a message', () => {
  render(<LoginCard />)

  expect(screen.getByLabelText(LoginLabel.EMAIL)).toHaveAttribute('aria-invalid', 'false')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('disables the button and shows the loading label while loading', () => {
  render(<LoginCard loading />)

  const button = screen.getByRole('button', { name: LoginLabel.SUBMIT_LOADING })

  expect(button).toBeDisabled()
  expect(button).toHaveAttribute('aria-busy', 'true')
})

test('reports typed values and submits the form', async () => {
  const onChange = vi.fn()
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  render(
    <LoginCard
      onSubmit={onSubmit}
      emailFieldProps={{ value: '', onChange }}
      passwordFieldProps={{ value: '', onChange }}
    />,
  )

  await userEvent.type(screen.getByLabelText(LoginLabel.EMAIL), mockEmail)
  await userEvent.type(screen.getByLabelText(LoginLabel.PASSWORD), mockPassword)
  await userEvent.click(screen.getByRole('button', { name: LoginLabel.SUBMIT }))

  expect(onChange).toHaveBeenCalledTimes(mockEmail.length + mockPassword.length)
  expect(onSubmit).toHaveBeenCalledTimes(1)
})

test('shows a form level message as an alert', () => {
  render(<LoginCard message={mockFormMessage} />)

  expect(screen.getByRole('alert')).toHaveTextContent(mockFormMessage)
})

test('shows the description, placeholders and a hidden but accessible label', () => {
  render(<LoginCard />)

  expect(screen.getByText(LoginLabel.DESCRIPTION)).toBeInTheDocument()
  expect(screen.getByPlaceholderText(LoginLabel.EMAIL)).toBe(
    screen.getByLabelText(LoginLabel.EMAIL),
  )
  expect(screen.getByPlaceholderText(LoginLabel.PASSWORD)).toBe(
    screen.getByLabelText(LoginLabel.PASSWORD),
  )
})

test('toggles the password visibility', async () => {
  render(<LoginCard />)
  const password = screen.getByLabelText(LoginLabel.PASSWORD)

  await userEvent.click(screen.getByRole('button', { name: PasswordInputLabel.SHOW }))

  expect(password).toHaveAttribute('type', 'text')
  expect(screen.getByRole('button', { name: PasswordInputLabel.HIDE })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await userEvent.click(screen.getByRole('button', { name: PasswordInputLabel.HIDE }))

  expect(password).toHaveAttribute('type', 'password')
})
