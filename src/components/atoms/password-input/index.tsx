import Input, { type InputProps } from '@/components/atoms/input'

import { usePasswordInputAction } from './action'
import styles from './styles.module.css'

export type PasswordInputProps = Omit<InputProps, 'type'>

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  )
}

export default function PasswordInput(props: PasswordInputProps) {
  const { visible, type, toggleLabel, toggleVisibility, hideIconProps, showIconProps } =
    usePasswordInputAction()

  return (
    <div className={styles.root}>
      <Input {...props} type={type} />
      <button
        type="button"
        className={styles.toggle}
        aria-label={toggleLabel}
        aria-pressed={visible}
        onClick={toggleVisibility}
      >
        <span {...hideIconProps}>
          <EyeOffIcon />
        </span>
        <span {...showIconProps}>
          <EyeIcon />
        </span>
      </button>
    </div>
  )
}
