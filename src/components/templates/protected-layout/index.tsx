import { Message } from '@/common/constants/message'

import { useProtectedLayoutAction } from './action'
import styles from './styles.module.css'

export default function ProtectedLayout() {
  const action = useProtectedLayoutAction()

  return (
    <>
      <p role="status" className={styles.checking} {...action.checkingProps}>
        {Message.SESSION_CHECKING}
      </p>
      {action.content}
    </>
  )
}
