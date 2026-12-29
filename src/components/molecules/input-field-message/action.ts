export function getInputFieldMessageAction(id: string, message: string) {
  const messageId = `${id}-message`
  const hasMessage = message !== ''
  let describedBy: string | undefined
  if (hasMessage) describedBy = messageId

  return { hasMessage, describedBy, messageProps: { id: messageId, hidden: !hasMessage } }
}
