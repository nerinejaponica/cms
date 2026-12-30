import { SessionLabel } from '@/common/constants/label/session'
import { Message } from '@/common/constants/message'
import Button from '@/components/atoms/button'

import { useProtectedLayoutAction } from './action'
import styles from './styles.module.css'

export default function ProtectedLayout() {
  const action = useProtectedLayoutAction()

  return (
    <>
      <p role="status" className={styles.checking} {...action.checkingProps}>
        {Message.SESSION_CHECKING}
      </p>
      <div className={styles.unavailable} {...action.unavailableProps}>
        <p role="alert">{Message.FETCH_FAILED}</p>
        <Button type="button" className={styles.retry} onClick={action.onRetry}>
          {SessionLabel.RETRY}
        </Button>
      </div>
      {action.content}
    </>
  )
}
