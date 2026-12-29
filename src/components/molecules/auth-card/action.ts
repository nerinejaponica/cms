export function getAuthCardAction(message: string, hideHeading: boolean) {
  return {
    messageProps: { hidden: message === '' },
    headingProps: { hidden: hideHeading },
  }
}
