import { adapt } from '../utils'

/**
 * Predefined dimensions that scale to fit device
 * @property {number} XS - 4
 * @property {number} S - 8
 * @property {number} M - 16
 * @property {number} XL - 32
 * @property {number} XXL - 48
 */
export const sizes = {
  XS: adapt(4),
  S: adapt(8),
  M: adapt(16),
  L: adapt(24),
  XL: adapt(32),
  XXL: adapt(48),
}
