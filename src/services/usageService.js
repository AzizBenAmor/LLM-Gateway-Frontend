import { request } from './api'
import { USAGE } from '@/mock/usage'

export function getUsage() {
  return request(() => USAGE)
}
