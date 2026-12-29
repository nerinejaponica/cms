import { LoginLabel } from '@/common/constants/label/login'

export function getLoginCardAction(loading: boolean, passwordReset: boolean) {
  let buttonLabel = LoginLabel.SUBMIT
  if (loading) buttonLabel = LoginLabel.SUBMIT_LOADING

  let notice = ''
  if (passwordReset) notice = LoginLabel.PASSWORD_RESET

  return { buttonLabel, notice }
}
