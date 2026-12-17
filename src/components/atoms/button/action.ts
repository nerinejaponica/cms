export function getButtonAction(loading: boolean, disabled: boolean) {
  return { isDisabled: disabled || loading }
}
