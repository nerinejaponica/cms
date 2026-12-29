import { LoginLabel } from '@/common/constants/label/login'

export function getLoginCardAction(loading: boolean) {
  let buttonLabel = LoginLabel.SUBMIT
  if (loading) buttonLabel = LoginLabel.SUBMIT_LOADING

  return { buttonLabel }
}
