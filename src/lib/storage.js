import { createSeedState } from '../data/seed'

export const STORAGE_KEY = 'skillproof.v2'

function isValidState(value) {
  if (!value || typeof value !== 'object') return false
  if (!value.profile || typeof value.profile.name !== 'string') return false
  if (!value.drafts || typeof value.drafts !== 'object') return false
  if (!Array.isArray(value.submissions)) return false

  return value.submissions.every(
    (submission) =>
      submission &&
      typeof submission.id === 'string' &&
      typeof submission.challengeId === 'string' &&
      typeof submission.text === 'string' &&
      submission.evaluation &&
      typeof submission.evaluation.total === 'number' &&
      Array.isArray(submission.evaluation.criteria),
  )
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) return createSeedState()

    const parsed = JSON.parse(raw)

    if (!isValidState(parsed)) return createSeedState()

    const demoIds = [
      'sub-portfolio-demo',
      'sub-pitch-demo',
      'sub-attendance-demo',
    ]

    return {
      ...parsed,
      submissions: parsed.submissions.filter(
        (submission) => !demoIds.includes(submission.id),
      ),
    }
  } catch {
    return createSeedState()
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* storage unavailable — the app still works in memory */
  }
}