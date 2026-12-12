import { getCategory, getChallenge } from '../data/challenges'
import { average } from './utils'

export function latestSubmissionMap(submissions) {
  const map = new Map()
  submissions.forEach((submission) => {
    const existing = map.get(submission.challengeId)
    if (!existing || new Date(submission.submittedAt) > new Date(existing.submittedAt)) {
      map.set(submission.challengeId, submission)
    }
  })
  return map
}

export function buildSkillRows(latestSubmissions) {
  const map = new Map()

  latestSubmissions.forEach((submission) => {
    const challenge = getChallenge(submission.challengeId)
    if (!challenge) return
    challenge.skills.forEach((skill) => {
      const entry = map.get(skill) ?? { skill, scores: [], challenges: new Set() }
      entry.scores.push(submission.evaluation.total)
      entry.challenges.add(challenge.title)
      map.set(skill, entry)
    })
  })

  return [...map.values()]
    .map((entry) => ({
      skill: entry.skill,
      score: average(entry.scores),
      count: entry.challenges.size,
    }))
    .sort((a, b) => b.score - a.score)
}

export function buildCategoryRows(latestSubmissions) {
  const map = new Map()

  latestSubmissions.forEach((submission) => {
    const challenge = getChallenge(submission.challengeId)
    if (!challenge) return
    const entry = map.get(challenge.category) ?? { id: challenge.category, scores: [] }
    entry.scores.push(submission.evaluation.total)
    map.set(challenge.category, entry)
  })

  return [...map.values()]
    .map((entry) => ({
      ...entry,
      category: getCategory(entry.id),
      score: average(entry.scores),
      count: entry.scores.length,
    }))
    .sort((a, b) => b.score - a.score)
}
