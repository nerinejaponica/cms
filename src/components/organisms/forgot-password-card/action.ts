import { ForgotPasswordLabel } from '@/common/constants/label/forgot-password'

export function getForgotPasswordCardAction(loading: boolean, sent: boolean) {
  let buttonLabel = ForgotPasswordLabel.SUBMIT
  if (loading) buttonLabel = ForgotPasswordLabel.SUBMIT_LOADING

  let backVariant = 'link'
  if (sent) backVariant = 'button'

  return {
    buttonLabel,
    fieldsProps: { hidden: sent },
    sentProps: { hidden: !sent },
    backProps: { 'data-variant': backVariant },
  }
}
