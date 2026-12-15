const ticketScope = {
  rules: {
    'scope-ticket': ({ scope }) => [
      /^NJ-\d{3,}$/.test(scope ?? ''),
      'scope must be a ticket id like NJ-043',
    ],
  },
}

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [ticketScope],
  rules: {
    'type-enum': [2, 'always', ['feat', 'fix', 'build', 'chore']],
    'scope-empty': [2, 'never'],
    'scope-ticket': [2, 'always'],
    'header-max-length': [2, 'always', 100],
  },
}
