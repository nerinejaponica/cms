import type { TextareaHTMLAttributes } from 'react'

import styles from './styles.module.css'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export default function Textarea(props: TextareaProps) {
  return <textarea className={styles.textarea} {...props} />
}
