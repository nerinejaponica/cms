export enum Message {
  FETCH_FAILED = 'Tidak dapat terhubung ke server',
  INVALID_RESPONSE = 'Response tidak sesuai',
  UNKNOWN_ERROR = 'Terjadi kesalahan, coba lagi',
  SESSION_CHECKING = 'Memeriksa sesi...',
  SESSION_PROVIDER_MISSING = 'useSession must be used inside SessionProvider',
}
