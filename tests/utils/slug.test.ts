import { toSlug } from '@/utils/slug'

test('turns a name into a slug', () => {
  expect(toSlug(' Hanazono  Yuki! ')).toBe('hanazono-yuki')
})

test('drops macrons and reads full width letters', () => {
  expect(toSlug('Tōkyō Ａｉ')).toBe('tokyo-ai')
})

test('leaves nothing for a name without latin letters', () => {
  expect(toSlug('花園 雪')).toBe('')
})
