export function isMockAuthEnabled() {
  return process.env.NODE_ENV === 'development'
    || (process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'preview')
}
