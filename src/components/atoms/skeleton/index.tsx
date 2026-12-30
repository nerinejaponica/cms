import styles from './styles.module.css'

export type SkeletonProps = {
  className?: string
}

export default function Skeleton({ className = '' }: SkeletonProps) {
  return <span className={`${styles.skeleton} ${className}`.trim()} />
}
