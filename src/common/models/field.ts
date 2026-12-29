import type { InputHTMLAttributes } from 'react'

export type FieldProps = Pick<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  message?: string
}
