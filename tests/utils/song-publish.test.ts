import { SongLabel } from '@/common/constants/label/songs'
import { toPublishWarning } from '@/utils/song-publish'
import {
  mockCompleteLyrics,
  mockEmptyLyrics,
  mockUntranslatedLyrics,
} from '@tests/utils/__fixtures__'

test('toPublishWarning reports empty lyrics', () => {
  expect(toPublishWarning(mockEmptyLyrics)).toBe(SongLabel.LYRICS_EMPTY)
})

test('toPublishWarning reports a blank translation', () => {
  expect(toPublishWarning(mockUntranslatedLyrics)).toBe(SongLabel.TRANSLATION_INCOMPLETE)
})

test('toPublishWarning stays quiet for complete lyrics', () => {
  expect(toPublishWarning(mockCompleteLyrics)).toBe('')
})
