import { ResetPasswordLabel } from '@/common/constants/label/reset-password'

export function getResetPasswordCardAction(loading: boolean, linkInvalid: boolean) {
  let buttonLabel = ResetPasswordLabel.SUBMIT
  if (loading) buttonLabel = ResetPasswordLabel.SUBMIT_LOADING

  let description = ResetPasswordLabel.DESCRIPTION
  if (linkInvalid) description = ResetPasswordLabel.DESCRIPTION_INVALID

  return {
    buttonLabel,
    description,
    fieldsProps: { hidden: linkInvalid },
    requestLinkProps: { hidden: !linkInvalid },
  }
}
