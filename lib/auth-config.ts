export const googleSignInEnabled = Boolean(
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
    (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)
)
