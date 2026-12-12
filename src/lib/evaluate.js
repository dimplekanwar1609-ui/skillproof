/**
 * SkillProof rubric engine (v1).
 *
 * This is an honest, local, rule-based evaluator. It does NOT call an AI model
 * or any external API. Every point is traceable to a named check, and the UI
 * shows exactly which signals were detected in the submitted text.
 */

export const CRITERIA = [
  {
    key: 'correctness',
    label: 'Correctness',
    max: 25,
    short: 'Does the work do what the brief asked?',
    definition:
      'We look for the required behaviour in the submission, depth behind each requirement, and concrete artefacts (code, output, numbers) rather than claims.',
  },
  {
    key: 'completeness',
    label: 'Completeness',
    max: 25,
    short: 'Is every deliverable actually there?',
    definition:
      'Every challenge lists its submission guide. We check how many of those parts appear, whether there is enough detail to reproduce the work, and whether the submission is a finished answer or a stub.',
  },
  {
    key: 'problemSolving',
    label: 'Problem Solving',
    max: 25,
    short: 'Does it survive reality?',
    definition:
      'We look for edge cases, validation or failure handling, evidence that the work was tested, and reasoning about tradeoffs, limits and next steps.',
  },
  {
    key: 'clarity',
    label: 'Clarity',
    max: 25,
    short: 'Can a reviewer follow it quickly?',
    definition:
      'We look for visible structure (headings, lists, sections), readable sentence length, and paragraphing that lets a reviewer verify claims without a call.',
  },
]

const EDGE_TERMS = [
  'edge case',
  'edge-case',
  'invalid',
  'empty',
  'negative',
  'missing',
  'error',
  'fallback',
  'try',
  'except',
  'catch',
  'validate',
  'validation',
  'boundary',
  'zero',
  'assumption',
  'fail',
]

const TEST_TERMS = [
  'tested',
  'test',
  'assert',
  'expected',
  'output',
  'example run',
  'checked',
  'screenshot',
  'measured',
  'verified',
  'compared',
  'found',
]

const TRADEOFF_TERMS = [
  'tradeoff',
  'trade-off',
  'because',
  'instead',
  'decided',
  'decision',
  'limitation',
  'next step',
  'next',
  'future',
  'alternative',
  'risk',
  'why',
]

const CODE_PATTERN = /```|^\s*(def|class|function|const|let|import|from|return)\s|\/\/|=>|<\/[a-z]+>/m

const BULLET_PATTERN = /^\s*([-*•]|\d+[.)])\s+/m
const HEADING_PATTERN = /^\s*#{1,4}\s+\S/m
const LABEL_PATTERN = /^\s*[A-Z][A-Za-z0-9 &/,'-]{2,60}:\s*$/m

function toWords(text) {
  return text.trim().split(/\s+/).filter(Boolean)
}

function countSentences(text) {
  const matches = text.match(/[^.!?\n]+[.!?]+/g)
  if (matches && matches.length > 0) return matches.length
  const lines = text.split('\n').filter((line) => line.trim().length > 0)
  return Math.max(1, lines.length)
}

function matchedTerms(lowerText, terms) {
  return terms.filter((term) => lowerText.includes(term.toLowerCase()))
}

function round(value) {
  return Math.round(value)
}

function clamp(value, max) {
  return Math.max(0, Math.min(max, value))
}

function cleanSignals(terms, limit) {
  return [...new Set(terms.map((term) => term.trim()))].slice(0, limit)
}

function buildCheck(id, label, max, rawEarned, detail, strength, improvement) {
  const earned = clamp(round(rawEarned), max)
  return {
    id,
    label,
    max,
    earned,
    passed: earned >= max * 0.7,
    detail,
    strength,
    improvement,
  }
}

export function analyzeRequirements(challenge, text) {
  const lower = text.toLowerCase()
  const requirements = challenge.requirements.map((requirement) => {
    const matched = matchedTerms(lower, requirement.keywords)
    return {
      id: requirement.id,
      label: requirement.label,
      matched,
      addressed: matched.length > 0,
      strong: matched.length >= 2,
    }
  })

  return {
    requirements,
    addressed: requirements.filter((item) => item.addressed).length,
    strong: requirements.filter((item) => item.strong).length,
    total: requirements.length,
    wordCount: toWords(text).length,
  }
}

export function scoreBand(total) {
  if (total >= 90) {
    return {
      label: 'Outstanding',
      tone: 'success',
      note: 'This would hold up in a portfolio review with almost no edits.',
    }
  }
  if (total >= 75) {
    return {
      label: 'Strong',
      tone: 'violet',
      note: 'Solid evidence of the skill, with a few specific gaps to close.',
    }
  }
  if (total >= 60) {
    return {
      label: 'Developing',
      tone: 'amber',
      note: 'The core is there. Tighten the missing parts before sharing it.',
    }
  }
  return {
    label: 'Needs work',
    tone: 'rose',
    note: 'The submission is missing required evidence. Revise and resubmit.',
  }
}

export function evaluateSubmission(challenge, rawText) {
  const text = (rawText ?? '').trim()
  const lower = text.toLowerCase()
  const words = toWords(text)
  const wordCount = words.length
  const coverage = analyzeRequirements(challenge, text)
  const total = Math.max(coverage.total, 1)
  const sentences = countSentences(text)
  const avgSentence = wordCount / Math.max(sentences, 1)
  const paragraphs = text.split(/\n\s*\n/).filter((block) => block.trim().length > 0).length
  const lines = text.split('\n').filter((line) => line.trim().length > 0)
  const avgLineLength = lines.length
    ? lines.reduce((sum, line) => sum + line.trim().length, 0) / lines.length
    : 0

  const hasCode = CODE_PATTERN.test(text)
  const numbers = text.match(/\d+(\.\d+)?/g) ?? []
  const domainMatched = matchedTerms(lower, challenge.domainTerms ?? [])
  const guideMatched = (challenge.submissionGuide ?? []).filter((item) =>
    matchedTerms(lower, item.keywords).length > 0,
  )
  const edgeMatched = matchedTerms(lower, EDGE_TERMS)
  const testMatched = matchedTerms(lower, TEST_TERMS)
  const tradeoffMatched = matchedTerms(lower, TRADEOFF_TERMS)
  const structureTypes = [
    HEADING_PATTERN.test(text) || LABEL_PATTERN.test(text) ? 'headings' : null,
    BULLET_PATTERN.test(text) ? 'lists' : null,
    (text.match(/```/g) ?? []).length >= 2 ? 'code blocks' : null,
  ].filter(Boolean)

  const guideTotal = Math.max((challenge.submissionGuide ?? []).length, 1)
  const concrete = hasCode || numbers.length >= 2
  const requirementRatio = coverage.addressed / total
  const strongRatio = coverage.strong / total

  /* ---------------------------------------------------------------- correctness */
  const correctnessChecks = [
    buildCheck(
      'req-coverage',
      'Core requirements addressed',
      12,
      12 * requirementRatio,
      `${coverage.addressed} of ${coverage.total} requirements detected in your submission.`,
      'Every requirement in the brief is visible in the submission.',
      'Some requirements were not detected. Cover each one explicitly, using the words from the brief.',
    ),
    buildCheck(
      'req-depth',
      'Depth behind each requirement',
      8,
      8 * strongRatio,
      `${coverage.strong} of ${coverage.total} requirements backed by more than one signal.`,
      'Requirements are backed by more than a passing mention.',
      'Several requirements appear only once. Show how each one actually works, not just that it exists.',
    ),
    buildCheck(
      'artefact',
      'Concrete artefact or verifiable detail',
      5,
      concrete ? 5 : wordCount >= 60 ? 2 : 0,
      hasCode
        ? 'Code or structured markup detected in the submission.'
        : numbers.length >= 2
          ? `${numbers.length} concrete figures or measurements detected.`
          : 'No code and very few concrete details detected.',
      'The submission contains concrete artefacts a reviewer can inspect.',
      'Add the actual artefact: the script, the markup, the measurements or the output.',
    ),
  ]

  /* --------------------------------------------------------------- completeness */
  const completenessChecks = [
    buildCheck(
      'guide',
      'Submission guide covered',
      12,
      12 * (guideMatched.length / guideTotal),
      `${guideMatched.length} of ${guideTotal} requested parts present.`,
      'All requested parts of the submission are present.',
      'Parts of the submission guide are missing. Add the walkthrough, the evidence, and the limitation.',
    ),
    buildCheck(
      'depth',
      'Enough detail to reproduce the work',
      8,
      wordCount >= 180 ? 8 : wordCount >= 120 ? 6 : wordCount >= 70 ? 4 : wordCount >= 35 ? 2 : 0,
      `${wordCount} words submitted.`,
      'The write-up is detailed enough for someone else to reproduce the work.',
      'The submission is thin. A reviewer needs enough detail to follow and repeat the work.',
    ),
    buildCheck(
      'finished',
      'Finished answer, not a stub',
      5,
      wordCount >= 60 && lines.length >= 5 ? 5 : wordCount >= 30 ? 3 : wordCount >= 12 ? 1 : 0,
      `${lines.length} lines of content submitted.`,
      'The submission reads as a finished answer.',
      'This still reads like a draft. Complete the thought before submitting it.',
    ),
  ]

  /* ------------------------------------------------------------- problem solving */
  const problemChecks = [
    buildCheck(
      'edge-cases',
      'Edge cases and failure handling',
      10,
      10 * Math.min(1, edgeMatched.length / 4),
      `${edgeMatched.length} edge-case or validation signals detected.`,
      'The solution anticipates how it can break and handles it.',
      'Edge cases are not addressed. Name the input or situation that would break this, and what happens instead.',
    ),
    buildCheck(
      'testing',
      'Evidence the work was tested',
      8,
      8 * Math.min(1, testMatched.length / 3),
      `${testMatched.length} testing or verification signals detected.`,
      'There is evidence the work was actually run or checked.',
      'No testing evidence found. Run it once, then include the output or the check you performed.',
    ),
    buildCheck(
      'tradeoffs',
      'Tradeoffs, limits and next steps',
      7,
      7 * Math.min(1, tradeoffMatched.length / 3),
      `${tradeoffMatched.length} reasoning signals detected.`,
      'Decisions are explained rather than left implicit.',
      'Explain one decision and one limitation. Reasoning is what separates a demo from real work.',
    ),
  ]

  /* --------------------------------------------------------------------- clarity */
  const structureScore = Math.min(1, structureTypes.length / 3) * 8
  const sentenceScore =
    wordCount < 20 ? 0 : avgSentence >= 8 && avgSentence <= 22 ? 8 : avgSentence > 22 && avgSentence <= 28 ? 5 : avgSentence >= 5 ? 4 : 2
  const paragraphScore =
    (paragraphs >= 3 ? 5 : paragraphs === 2 ? 3 : 1) + (avgLineLength <= 90 ? 4 : avgLineLength <= 140 ? 2 : 0)

  const clarityChecks = [
    buildCheck(
      'structure',
      'Structured for a reviewer',
      8,
      structureScore,
      structureTypes.length
        ? `Structure detected: ${structureTypes.join(', ')}.`
        : 'No headings, lists or code blocks detected.',
      'The submission is easy to scan.',
      'Break the submission into labelled sections or a short list so a reviewer can scan it.',
    ),
    buildCheck(
      'sentences',
      'Readable sentence length',
      8,
      sentenceScore,
      `Average ${avgSentence.toFixed(1)} words per sentence across ${sentences} sentences.`,
      'Sentences are a comfortable length to read.',
      'Sentences are too long or too short to read smoothly. Split the long ones.',
    ),
    buildCheck(
      'paragraphs',
      'Paragraphing and line length',
      9,
      paragraphScore,
      `${paragraphs} paragraph block${paragraphs === 1 ? '' : 's'}, average line length ${round(avgLineLength)} characters.`,
      'Paragraphs and line lengths are easy to follow.',
      'The text arrives as one dense block. Add paragraph breaks and shorter lines.',
    ),
  ]

  const criteria = [
    { ...CRITERIA[0], checks: correctnessChecks, evidence: cleanSignals(domainMatched, 6) },
    {
      ...CRITERIA[1],
      checks: completenessChecks,
      evidence: guideMatched.map((item) => item.label).slice(0, 4),
    },
    {
      ...CRITERIA[2],
      checks: problemChecks,
      evidence: cleanSignals([...edgeMatched, ...testMatched, ...tradeoffMatched], 8),
    },
    { ...CRITERIA[3], checks: clarityChecks, evidence: structureTypes },
  ].map((criterion) => ({
    ...criterion,
    score: criterion.checks.reduce((sum, item) => sum + item.earned, 0),
  }))

  const totalScore = criteria.reduce((sum, criterion) => sum + criterion.score, 0)
  const band = scoreBand(totalScore)

  const allChecks = criteria.flatMap((criterion) =>
    criterion.checks.map((item) => ({ ...item, criterion: criterion.label })),
  )

  const strengths = allChecks
    .filter((item) => item.earned >= item.max * 0.7)
    .sort((a, b) => b.earned / b.max - a.earned / a.max)
    .slice(0, 3)
    .map((item) => ({ title: item.label, detail: item.strength, criterion: item.criterion }))

  const improvements = allChecks
    .filter((item) => item.earned < item.max * 0.7)
    .sort((a, b) => b.max - b.earned - (a.max - a.earned))
    .slice(0, 3)
    .map((item) => ({
      title: item.label,
      detail: item.improvement,
      criterion: item.criterion,
      pointsAvailable: item.max - item.earned,
    }))

  return {
    engine: 'SkillProof local rubric engine v1',
    engineNote:
      'Scores are produced in your browser by fixed, published checks. No AI model or external API is called.',
    total: totalScore,
    maxTotal: 100,
    band,
    criteria,
    requirements: coverage.requirements,
    coverage: { addressed: coverage.addressed, total: coverage.total },
    strengths,
    improvements,
    wordCount,
    isEmpty: wordCount === 0,
  }
}

export function skillEvidence(submissions) {
  const latestByChallenge = new Map()
  submissions.forEach((submission) => {
    const existing = latestByChallenge.get(submission.challengeId)
    if (!existing || new Date(submission.submittedAt) > new Date(existing.submittedAt)) {
      latestByChallenge.set(submission.challengeId, submission)
    }
  })
  return [...latestByChallenge.values()]
}
