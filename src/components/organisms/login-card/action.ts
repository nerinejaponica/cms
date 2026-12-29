import { LoginLabel } from '@/common/constants/label/login'

export function getLoginCardAction(loading: boolean, passwordReset: boolean) {
  let buttonLabel = LoginLabel.SUBMIT
  if (loading) buttonLabel = LoginLabel.SUBMIT_LOADING

  return { buttonLabel, noticeProps: { hidden: !passwordReset } }
}
