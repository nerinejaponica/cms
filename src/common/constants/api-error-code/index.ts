export enum ApiErrorCode {
  NETWORK_ERROR = 'network_error',
  INVALID_RESPONSE = 'invalid_response',
  UNKNOWN_ERROR = 'unknown_error',
  VALIDATION_FAILED = 'validation_failed',
  SLUG_TAKEN = 'slug_taken',
  TAXONOMY_IN_USE = 'taxonomy_in_use',
  SLUG_LOCKED = 'slug_locked',
  INVALID_CREDENTIALS = 'invalid_credentials',
  TOO_MANY_ATTEMPTS = 'too_many_attempts',
  UNAUTHORIZED = 'unauthorized',
  MAIL_DISABLED = 'mail_disabled',
  INVALID_RESET_LINK = 'invalid_reset_link',
}
