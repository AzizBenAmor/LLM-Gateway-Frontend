// Every gateway error the UI knows how to display.
export const ERROR_TYPES = {
  RATE_LIMIT: {
    title: 'Too many requests',
    message: 'Your team has reached its request limit per minute. Please wait a moment and try again.',
    icon: '⏱',
  },
  TOKEN_PER_MINUTE: {
    title: 'Token-per-minute limit reached',
    message: 'Your team has used too many tokens in the last minute. Please wait before sending another message.',
    icon: '⚡',
  },
  TIMEOUT: {
    title: 'Time limit exceeded',
    message: 'The model took too long to answer and the request was stopped. Try a shorter prompt or a faster model.',
    icon: '⌛',
  },
  PROVIDER_ERROR: {
    title: 'Provider error',
    message: 'The model provider returned an error. Please try again later or choose another model.',
    icon: '⚠',
  },
  INSUFFICIENT_TOKENS: {
    title: 'Not enough tokens',
    message: 'Your team does not have enough tokens left in its budget for this request.',
    icon: '🪙',
  },
  UNKNOWN: {
    title: 'Something went wrong',
    message: 'An unexpected error occurred. Please try again.',
    icon: '✕',
  },
}

// Maps an HTTP status (and optional backend error code) to an ERROR_TYPES key.
export function errorCodeFromResponse(status, code) {
  if (code && ERROR_TYPES[code]) return code
  if (status === 429) return 'RATE_LIMIT'
  if (status === 402) return 'INSUFFICIENT_TOKENS'
  if (status === 504 || status === 408) return 'TIMEOUT'
  if (status === 502 || status === 503) return 'PROVIDER_ERROR'
  return 'UNKNOWN'
}

// Error thrown by the services so callers can show the right modal.
export class GatewayError extends Error {
  constructor(code) {
    super(ERROR_TYPES[code]?.title ?? 'Error')
    this.code = code
  }
}
