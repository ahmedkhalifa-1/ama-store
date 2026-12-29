import { useCallback, useEffect, useRef, useState } from 'react'

/* A useState that survives a page reload, kept in localStorage.
   If storage is blocked (private mode), it quietly behaves like useState. */
export function useLocalState(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : fallback
    } catch {
      return fallback
    }
  })

  const keyRef = useRef(key)
  keyRef.current = key

  useEffect(() => {
    try {
      localStorage.setItem(keyRef.current, JSON.stringify(value))
    } catch {
      /* storage blocked — nothing to do */
    }
  }, [value])

  const reset = useCallback(() => setValue(fallback), [fallback])
  return [value, setValue, reset]
}
