'use client'

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string
            callback: (response: { credential?: string }) => void
          }) => void
          prompt: (cb?: (notification: { isNotDisplayed?: () => boolean; isSkippedMoment?: () => boolean }) => void) => void
        }
      }
    }
  }
}

let scriptLoading: Promise<void> | null = null

function loadGoogleScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser required'))
  if (window.google?.accounts?.id) return Promise.resolve()
  if (scriptLoading) return scriptLoading

  scriptLoading = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-gsi]')
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleGsi = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'))
    document.head.appendChild(script)
  })
  return scriptLoading
}

export async function requestGoogleIdToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  if (!clientId) {
    throw new Error('Google Sign-In client ID (NEXT_PUBLIC_GOOGLE_CLIENT_ID) is not configured.')
  }

  await loadGoogleScript()
  const gsi = window.google?.accounts?.id
  if (!gsi) {
    throw new Error('Google Sign-In is unavailable in this browser.')
  }

  return new Promise((resolve, reject) => {
    let settled = false
    gsi.initialize({
      client_id: clientId,
      callback: response => {
        if (settled) return
        settled = true
        if (response?.credential) {
          resolve(response.credential)
        } else {
          reject(new Error('Google Sign-In did not return an ID token.'))
        }
      },
    })
    gsi.prompt(notification => {
      if (settled) return
      if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
        settled = true
        reject(new Error('Google Sign-In prompt was dismissed or blocked by the browser.'))
      }
    })
  })
}
