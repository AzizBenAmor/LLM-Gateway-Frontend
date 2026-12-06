import { GatewayError, errorCodeFromResponse } from '@/utils/errors'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Shared request helper. Every service goes through it.
 *
 * Today it resolves mock data after a fake delay. When the backend is ready,
 * replace the body with `fetch` and keep the same error mapping, e.g.:
 *
 *   const res = await fetch(`${API_URL}${path}`, { method, headers, body })
 *   if (!res.ok) {
 *     const data = await res.json().catch(() => ({}))
 *     throw new GatewayError(errorCodeFromResponse(res.status, data.code))
 *   }
 *   return res.json()
 */
export async function request(resolver, { delay = 300, failWith = null } = {}) {
  await sleep(delay)
  if (failWith) throw new GatewayError(errorCodeFromResponse(failWith.status, failWith.code))
  // Return a copy so callers can't mutate the mock data by accident.
  return structuredClone(typeof resolver === 'function' ? resolver() : resolver)
}
