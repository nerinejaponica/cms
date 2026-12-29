export function getAuthCardAction(message: string) {
  return { messageProps: { hidden: message === '' } }
}
