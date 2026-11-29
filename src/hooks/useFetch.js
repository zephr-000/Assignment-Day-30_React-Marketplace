import { useEffect, useState } from 'react'
import { request } from '../services/storeApi.js'

export function useFetch(path, token = '') {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchData() {
      setLoading(true)
      setError('')
      setData(null)

      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {}
        const result = await request(path, { signal: controller.signal, headers })
        if (!controller.signal.aborted) setData(result)
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchData()
    return () => controller.abort()
  }, [path, token, reload])

  function retry() {
    setReload(reload + 1)
  }

  return { data, loading, error, retry }
}
