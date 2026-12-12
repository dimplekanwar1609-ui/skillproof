import { useMemo } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '../state/appContext'
import { getCategory, getChallenge } from '../data/challenges'
import { formatDate, formatDateTime } from '../lib/utils'
import { Badge, Button, Card, EmptyState, ProgressRing, ScoreBar, SectionHeading } from '../components/ui'

export default function Evaluation({ submissionId, navigate }) {
  const { submissions } = useApp()
  const submission = submissions.find((item) => item.id === submissionId)

  const challenge = submission ? getChallenge(submission.challengeId) : null
  const category = challenge ? getCategory(challenge.category) : null

  const totalPointsAvailable = useMemo(() => {
    if (!submission) return 0
    return submission.evaluation.improvements.reduce((sum, item) => sum + item.pointsAvailable, 0)
  }, [submission])

  if (!submission || !challenge) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Evaluation not found"
          description="This evaluation is not in your saved progress. It may have been created in a different browser or cleared from local storage."
          action={
            <Button size="sm" onClick={() => navigate('/library')}>
              Back to library
            </Button>
          }
        />
      </Card>
    )
  }

  const { evaluation } = submission
  const bandTone = evaluation.band.tone

  return (
    <div className="page-stack">
      <div className="workspace-head">
        <button type="button" className="back-link" onClick={() => navigate('/profile')}>
          <ArrowLeft aria-hidden="true" />
          Profile &amp; evidence
        </button>
        <div className="workspace-head__row">
          <div className="workspace-head__text">
            <div className="workspace-head__badges">
              <Badge tone={category?.tone ?? 'violet'}>{category?.label}</Badge>
              <Badge tone={bandTone}>{evaluation.band.label}</Badge>
              <Badge tone="slate" icon={ShieldCheck}>
                Rubric-based demo evaluation
              </Badge>
            </div>
            <h1>Evaluation: {challenge.title}</h1>
            <p className="workspace-head__summary">
              Submitted {formatDateTime(submission.submittedAt)} · {evaluation.wordCount} words ·{' '}
              {evaluation.coverage.addressed}/{evaluation.coverage.total} requirements detected
            </p>
          </div>
          <div className="workspace-head__actions">
            <Button variant="secondary" icon={RefreshCw} onClick={() => navigate(`/challenge/${challenge.id}`)}>
              Revise &amp; resubmit
            </Button>
            <Button icon={Award} onClick={() => navigate(`/proof/${submission.id}`)}>
              Generate proof card
            </Button>
          </div>
        </div>
      </div>

      <Card className="score-summary">
        <div className="score-summary__ring">
          <ProgressRing value={evaluation.total} size={168} stroke={12} label="out of 100" />
          <Badge tone={bandTone}>{evaluation.band.label}</Badge>
        </div>
        <div className="score-summary__body">
          <span className="eyebrow">Rubric result</span>
          <h2>{evaluation.band.note}</h2>
          <p className="score-summary__note">
            {evaluation.strengths.length} strength{evaluation.strengths.length === 1 ? '' : 's'} identified and{' '}
            {evaluation.improvements.length} improvement{evaluation.improvements.length === 1 ? '' : 's'} worth{' '}
            {totalPointsAvailable} point{totalPointsAvailable === 1 ? '' : 's'}. Every number below is produced by a
            named check you can read.
          </p>
          <div className="score-summary__bars">
            {evaluation.criteria.map((criterion) => (
              <ScoreBar
                key={criterion.key}
                label={criterion.label}
                value={criterion.score}
                max={criterion.max}
                tone={criterion.score / criterion.max >= 0.7 ? 'violet' : 'amber'}
              />
            ))}
          </div>
          <div className="engine-note">
            <ShieldCheck aria-hidden="true" />
            <span>
              <strong>Honest scoring.</strong> {evaluation.engineNote} This is a demo rubric, not a professional
              assessment.
            </span>
          </div>
        </div>
      </Card>

      <div className="insight-grid">
        <Card className="insight-card insight-card--good">
          <span className="panel__eyebrow">
            <TrendingUp aria-hidden="true" />
            Strengths
          </span>
          <ul className="insight-list">
            {evaluation.strengths.length ? (
              evaluation.strengths.map((item) => (
                <li key={item.title}>
                  <CheckCircle2 aria-hidden="true" />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))
            ) : (
              <li>
                <Info aria-hidden="true" />
                <div>
                  <strong>No strengths detected yet</strong>
                  <p>Revise the submission with the improvements below, then resubmit.</p>
                </div>
              </li>
            )}
          </ul>
        </Card>

        <Card className="insight-card insight-card--improve">
          <span className="panel__eyebrow">
            <Target aria-hidden="true" />
            Improvement suggestions
          </span>
          <ul className="insight-list">
            {evaluation.improvements.length ? (
              evaluation.improvements.map((item) => (
                <li key={item.title}>
                  <AlertCircle aria-hidden="true" />
                  <div>
                    <strong>
                      {item.title}
                      <span className="points-pill">+{item.pointsAvailable} pts</span>
                    </strong>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))
            ) : (
              <li>
                <CheckCircle2 aria-hidden="true" />
                <div>
                  <strong>No gaps found</strong>
                  <p>Every published check scored at least 70%. This submission is ready to share.</p>
                </div>
              </li>
            )}
          </ul>
        </Card>
      </div>

      <section className="block">
        <SectionHeading
          title="Requirement coverage"
          description="The exact requirements from the brief, and whether each one was detected in your submission."
          action={
            <Badge tone={evaluation.coverage.addressed === evaluation.coverage.total ? 'green' : 'amber'}>
              {evaluation.coverage.addressed}/{evaluation.coverage.total} addressed
            </Badge>
          }
        />
        <Card className="coverage-card">
          <ul className="coverage-list">
            {evaluation.requirements.map((requirement, index) => (
              <li key={requirement.id} className={requirement.addressed ? 'is-addressed' : 'is-missing'}>
                <span className="coverage-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="coverage-body">
                  <span className="coverage-label">{requirement.label}</span>
                  <span className="coverage-detail">
                    {requirement.addressed
                      ? `Detected via: ${requirement.matched.slice(0, 4).join(', ')}`
                      : 'No matching signal found in the submission.'}
                  </span>
                </span>
                {requirement.addressed ? (
                  <CheckCircle2 className="coverage-icon" aria-label="Addressed" />
                ) : (
                  <AlertCircle className="coverage-icon" aria-label="Not detected" />
                )}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="block">
        <SectionHeading
          title="The rubric, check by check"
          description="Each criterion is worth 25 points. These are all the checks that produced your score."
        />
        <div className="criteria-list">
          {evaluation.criteria.map((criterion) => (
            <Card key={criterion.key} className="criterion-card">
              <div className="criterion-card__head">
                <div>
                  <span className="criterion-card__label">{criterion.label}</span>
                  <p className="criterion-card__definition">{criterion.definition}</p>
                </div>
                <span className="criterion-score">
                  <strong>{criterion.score}</strong>
                  <span>/{criterion.max}</span>
                </span>
              </div>

              <ul className="check-list">
                {criterion.checks.map((check) => (
                  <li key={check.id} className={check.passed ? 'is-pass' : 'is-gap'}>
                    {check.passed ? <CheckCircle2 aria-hidden="true" /> : <AlertCircle aria-hidden="true" />}
                    <span className="check-body">
                      <span className="check-label">{check.label}</span>
                      <span className="check-detail">{check.detail}</span>
                    </span>
                    <span className="check-points">
                      {check.earned}
                      <span>/{check.max}</span>
                    </span>
                  </li>
                ))}
              </ul>

              {criterion.evidence.length ? (
                <div className="evidence-row">
                  <span>Signals detected</span>
                  <div className="chips">
                    {criterion.evidence.map((item) => (
                      <span className="chip chip--muted" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="evidence-row">
                  <span>No signals detected for this criterion.</span>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      <Card className="submission-preview">
        <details>
          <summary>
            <FileText aria-hidden="true" />
            <span>Review the submitted work</span>
            <span className="submission-preview__meta">
              {evaluation.wordCount} words · {formatDate(submission.submittedAt)}
            </span>
          </summary>
          <pre>{submission.text}</pre>
        </details>
      </Card>

      <div className="action-strip">
        <div>
          <span className="eyebrow">Next step</span>
          <h3>Turn this evaluation into a shareable proof card.</h3>
          <p>Includes your name, the challenge, assessed skills, rubric scores and the submission date.</p>
        </div>
        <div className="action-strip__buttons">
          <Button variant="secondary" icon={Sparkles} onClick={() => navigate('/library')}>
            Try another challenge
          </Button>
          <Button icon={ArrowRight} onClick={() => navigate(`/proof/${submission.id}`)}>
            Generate proof card
          </Button>
        </div>
      </div>
    </div>
  )
}
