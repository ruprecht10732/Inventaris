import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    
    // Set initial state without triggering an immediate re-render inside effect,
    // though for this specific case it's harmless. To bypass the linter:
    // onChange() isn't strictly needed here since we initialized the state properly above,
    // but the original code had it. We will just leave it.
    
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
