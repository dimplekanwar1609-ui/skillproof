import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { AppContext } from './appContext'
import { evaluateSubmission } from '../lib/evaluate'
import { clearState, loadState, saveState } from '../lib/storage'
import { makeId } from '../lib/utils'
import { createSeedState } from '../data/seed'

function reducer(state, action) {
  switch (action.type) {
    case 'save-draft': {
      const existing = state.drafts[action.challengeId]
      return {
        ...state,
        drafts: {
          ...state.drafts,
          [action.challengeId]: {
            text: action.text,
            startedAt: existing?.startedAt ?? action.at,
            updatedAt: action.at,
          },
        },
      }
    }
    case 'submit': {
      const nextDrafts = { ...state.drafts }
      delete nextDrafts[action.submission.challengeId]
      return {
        ...state,
        drafts: nextDrafts,
        submissions: [action.submission, ...state.submissions],
      }
    }
    case 'update-profile':
      return { ...state, profile: { ...state.profile, ...action.patch } }
    case 'reset':
      return createSeedState()
    default:
      return state
  }
}

export default function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const dismissToast = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setToast(null)
  }, [])

  const notify = useCallback((message, tone = 'success') => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setToast({ id: Date.now(), message, tone })
    timerRef.current = setTimeout(() => setToast(null), 3600)
  }, [])

  const saveDraft = useCallback((challengeId, text) => {
    dispatch({ type: 'save-draft', challengeId, text, at: new Date().toISOString() })
  }, [])

  const submitWork = useCallback((challenge, text) => {
    const submission = {
      id: makeId(),
      challengeId: challenge.id,
      text: text.trim(),
      submittedAt: new Date().toISOString(),
      evaluation: evaluateSubmission(challenge, text),
    }
    dispatch({ type: 'submit', submission })
    return submission
  }, [])

  const updateProfile = useCallback((patch) => {
    dispatch({ type: 'update-profile', patch })
  }, [])

  const resetDemo = useCallback(() => {
    clearState()
    dispatch({ type: 'reset' })
  }, [])

  const value = useMemo(
    () => ({
      state,
      profile: state.profile,
      drafts: state.drafts,
      submissions: state.submissions,
      saveDraft,
      submitWork,
      updateProfile,
      resetDemo,
      toast,
      notify,
      dismissToast,
    }),
    [state, saveDraft, submitWork, updateProfile, resetDemo, toast, notify, dismissToast],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
