import { useCallback, useEffect, useState } from 'react'

export function useAsyncResource(loader) {
  const [attempt, setAttempt] = useState(0)
  const [resource, setResource] = useState({ data: null, error: null, loading: true, loader })
  useEffect(() => {
    const controller = new AbortController()
    setResource({ data: null, error: null, loading: true, loader })
    loader({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResource({ data, error: null, loading: false, loader })
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResource({ data: null, error: error.message, loading: false, loader })
      })
    return () => controller.abort()
  }, [loader, attempt])
  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  // Never display the previous product while a new route starts loading.
  const current = resource.loader === loader ? resource : { data: null, error: null, loading: true }
  return { ...current, retry }
}
