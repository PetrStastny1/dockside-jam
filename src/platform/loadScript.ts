/** Adds a script tag and resolves when it loaded; rejects when it failed (blocker, offline) or after `timeoutMs`. */
export function loadScript(url: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timer = setTimeout(() => reject(new Error(`Script ${url} did not load in ${timeoutMs} ms`)), timeoutMs)
    script.src = url
    script.async = true
    script.addEventListener('load', () => {
      clearTimeout(timer)
      resolve()
    })
    script.addEventListener('error', () => {
      clearTimeout(timer)
      reject(new Error(`Script ${url} failed to load`))
    })
    document.head.append(script)
  })
}
