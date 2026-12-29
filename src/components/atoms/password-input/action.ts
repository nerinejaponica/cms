import { useState } from 'react'

import { PasswordInputLabel } from '@/common/constants/label/password-input'

export function usePasswordInputAction() {
  const [visible, setVisible] = useState(false)

  const toggleVisibility = () => setVisible((current) => !current)

  let type = 'password'
  let toggleLabel = PasswordInputLabel.SHOW
  if (visible) {
    type = 'text'
    toggleLabel = PasswordInputLabel.HIDE
  }

  return {
    visible,
    type,
    toggleLabel,
    toggleVisibility,
    hideIconProps: { hidden: !visible },
    showIconProps: { hidden: visible },
  }
}
