import { SongStatus } from '@/common/constants/song-status'

export const mockEmail = 'admin@example.com'
export const mockPassword = 'secret-password'
export const mockEmailMessage = 'wajib diisi'
export const mockPasswordMessage = 'terlalu panjang'
export const mockFormMessage = 'Email atau password salah.'
export const mockDeletingSong = {
  id: 1,
  slug: 'gunjou',
  title_ja: '群青',
  status: SongStatus.DRAFT,
  published_at: null,
}
