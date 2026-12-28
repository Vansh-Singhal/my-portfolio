import { useEffect, useState } from 'react'

/**
 * Download a video in full, then hand back an address that plays from memory.
 *
 * Safari only plays a video when the server can send it in pieces, and
 * Cloudflare Pages always sends the whole file. Returns undefined while loading.
 */
export function useWholeVideo(url: string, start = true) {
  const [loaded, setLoaded] = useState<{ url: string; src: string }>()

  useEffect(() => {
    if (!start) return
    const request = new AbortController()
    let src = ''
    fetch(url, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${url}: ${response.status}`)
        return response.blob()
      })
      .then((file) => {
        if (request.signal.aborted) return
        src = URL.createObjectURL(file)
        setLoaded({ url, src })
      })
      .catch(() => {
        // let the browser try by itself; most of them can
        if (!request.signal.aborted) setLoaded({ url, src: url })
      })
    return () => {
      request.abort()
      if (src) URL.revokeObjectURL(src)
    }
  }, [url, start])

  return loaded?.url === url ? loaded.src : undefined
}
