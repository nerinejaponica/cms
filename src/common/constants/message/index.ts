export enum Message {
  FETCH_FAILED = 'Tidak dapat terhubung ke server',
  INVALID_RESPONSE = 'Response tidak sesuai',
  UNKNOWN_ERROR = 'Terjadi kesalahan, coba lagi',
  PASSWORD_MISMATCH = 'Konfirmasi password tidak sama',
  RESET_LINK_INVALID = 'Link reset tidak valid atau sudah kedaluwarsa.',
  SESSION_CHECKING = 'Memeriksa sesi...',
  SESSION_PROVIDER_MISSING = 'useSession must be used inside SessionProvider',
}
