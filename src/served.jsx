import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'
import { sortModels } from './models.js'

// What the API serves (health and the model list), loaded once and shared by every page.
//
// `npm run dev_lite` runs the app in Vite's mode "lite", the report's version without GAT: the models
// below are left out here, even when the API serves them, so no page shows or names them. `npm run
// dev` leaves nothing out.
const LEFT_OUT = { lite: ['GAT'] }

/** `health` and `models` without the models that this mode leaves out. */
function forMode(health, models) {
  const leftOut = LEFT_OUT[import.meta.env.MODE] ?? []
  const shown = models.filter(m => !leftOut.includes(m.model))
  return { health: { ...health, models: health.models - (models.length - shown.length) }, models: sortModels(shown) }
}

const ServedContext = createContext(null)

export function ServedProvider({ children }) {
  const [state, setState] = useState({ loading: true, health: null, models: [], error: null })
  const [attempt, setAttempt] = useState(0)
  const load = useCallback(() => {
    setState(s => ({ ...s, loading: true, error: null }))
    Promise.all([api.health(), api.models()]).then(
      ([health, models]) => setState({ loading: false, ...forMode(health, models), error: null }),
      error => setState({ loading: false, health: null, models: [], error }),
    )
  }, [])
  useEffect(load, [load, attempt])
  /** Asks for everything again: the model list here, and through `attempt` what the page loaded (useAsync). */
  const reload = useCallback(() => setAttempt(n => n + 1), [])
  return <ServedContext.Provider value={{ ...state, attempt, reload }}>{children}</ServedContext.Provider>
}

export function useServed() {
  const value = useContext(ServedContext)
  if (!value) throw new Error('useServed() needs a <ServedProvider> around it')
  return value
}
