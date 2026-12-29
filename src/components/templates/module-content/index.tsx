import { ModuleContentLabel } from '@/common/constants/label/module-content'

import styles from './styles.module.css'

export type ModuleContentProps = {
  title: string
}

export default function ModuleContent({ title }: ModuleContentProps) {
  return (
    <main className={styles.content}>
      <h1>{title}</h1>
      <p>{ModuleContentLabel.EMPTY}</p>
    </main>
  )
}
