import * as React from 'react'

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  // Start as undefined — server has no concept of viewport width.
  // Returning undefined (not false) until after mount prevents the server
  // from rendering a definitive "is desktop" state that may mismatch the
  // client's first paint on a mobile device.
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    mql.addEventListener('change', onChange)
    // Set immediately so the first render after mount is correct
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  // While undefined (server + first client render), return false so
  // the sidebar assumes desktop — this matches the SSR output and
  // avoids a hydration mismatch. The effect corrects it after mount.
  return isMobile ?? false
}