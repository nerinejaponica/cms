import { toFieldErrors } from '@/utils/field-errors'

test('keeps only string messages from the details object', () => {
  expect(toFieldErrors({ email: 'wajib diisi', password: 1, other: null })).toEqual({
    email: 'wajib diisi',
  })
})

test('returns an empty object for missing or non-object details', () => {
  expect(toFieldErrors(undefined)).toEqual({})
  expect(toFieldErrors(null)).toEqual({})
  expect(toFieldErrors('wajib diisi')).toEqual({})
})
