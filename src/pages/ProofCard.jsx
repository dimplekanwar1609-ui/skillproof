import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ClipboardCopy,
  Download,
  FileText,
  Link2,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useApp } from '../state/appContext'
import { getCategory, getChallenge } from '../data/challenges'
import { CRITERIA } from '../lib/evaluate'
import { formatDate, verificationCode } from '../lib/utils'
import { Badge, Button, Card, EmptyState } from '../components/ui'

export default function ProofCardPage({ submissionId, navigate }) {
  const { profile, submissions, notify } = useApp()
  const submission = submissions.find((item) => item.id === submissionId)
  const challenge = submission ? getChallenge(submission.challengeId) : null
  const category = challenge ? getCategory(challenge.category) : null

  const code = submission ? verificationCode(`${submission.id}:${submission.submittedAt}`) : ''

  if (!submission || !challenge) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Proof card not available"
          description="This submission is not in your saved progress, so there is no card to display."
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

  const summaryText = [
    `# SkillProof — Proof of Skill`,
    '',
    `Student: ${profile.name}`,
    `Challenge: ${challenge.title} (${category?.label})`,
    `Difficulty: ${challenge.difficulty} · Estimated time: ${challenge.minutes} minutes`,
    `Submitted: ${formatDate(submission.submittedAt)}`,
    `Overall rubric score: ${evaluation.total}/100 (${evaluation.band.label})`,
    '',
    '## Rubric scores',
    ...evaluation.criteria.map((criterion) => `- ${criterion.label}: ${criterion.score}/${criterion.max}`),
    '',
    '## Skills assessed',
    ...challenge.skills.map((skill) => `- ${skill}`),
    '',
    '## Evidence notes',
    ...evaluation.strengths.map((item) => `- ${item.title}: ${item.detail}`),
    '',
    `Verification code: ${code}`,
    'Scored locally by the SkillProof rubric engine v1. No AI API is called.',
    '',
    'Authored with SkillProof — Prove, don’t claim.',
  ].join('\n')

  const copyText = async (value, message) => {
    try {
      await navigator.clipboard.writeText(value)
      notify(message)
    } catch {
      notify('Clipboard access was blocked. Select the text and copy it manually.', 'error')
    }
  }

  const handleDownload = () => {
    const blob = new Blob([summaryText], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `skillproof-${challenge.id}.md`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Proof summary downloaded.')
  }

  return (
    <div className="page-stack proof-page">
      <div className="workspace-head print-hide">
        <button type="button" className="back-link" onClick={() => navigate(`/evaluation/${submission.id}`)}>
          <ArrowLeft aria-hidden="true" />
          Back to evaluation
        </button>
        <div className="workspace-head__row">
          <div className="workspace-head__text">
            <div className="workspace-head__badges">
              <Badge tone="violet" icon={BadgeCheck}>
                Proof card
              </Badge>
              <Badge tone={evaluation.band.tone}>{evaluation.band.label}</Badge>
            </div>
            <h1>Your proof card is ready</h1>
            <p className="workspace-head__summary">
              Print it, save it as a PDF, or copy the link. It includes the rubric breakdown, not just a number.
            </p>
          </div>
        </div>
      </div>

      <div className="proof-layout">
        <div className="proof-stage">
          <article className="proof-card" aria-label={`Proof card for ${challenge.title}`}>
            <div className="proof-card__hero">
              <div className="proof-card__brandrow">
                <span className="proof-card__brand">
                  <span className="proof-card__mark">
                    <ShieldCheck aria-hidden="true" />
                  </span>
                  SkillProof
                </span>
                <span className="proof-card__kind">Proof of Skill</span>
              </div>

              <div className="proof-card__identity">
                <span className="proof-card__eyebrow">This certifies that</span>
                <h2 className="proof-card__name">{profile.name}</h2>
                <span className="proof-card__eyebrow">completed the practical challenge</span>
                <h3 className="proof-card__challenge">{challenge.title}</h3>
              </div>

              <div className="proof-card__score">
                <span className="proof-card__score-value">{evaluation.total}</span>
                <span className="proof-card__score-max">/100</span>
                <span className="proof-card__score-band">{evaluation.band.label}</span>
              </div>
            </div>

            <div className="proof-card__body">
              <div className="proof-card__meta">
                <div className="proof-meta-item">
                  <span>Category</span>
                  <strong>{category?.label}</strong>
                </div>
                <div className="proof-meta-item">
                  <span>Difficulty</span>
                  <strong>{challenge.difficulty}</strong>
                </div>
                <div className="proof-meta-item">
                  <span>Submitted</span>
                  <strong>
                    <CalendarDays aria-hidden="true" />
                    {formatDate(submission.submittedAt)}
                  </strong>
                </div>
                <div className="proof-meta-item">
                  <span>Verification</span>
                  <strong className="proof-meta-code">{code}</strong>
                </div>
              </div>

              <div className="proof-card__section">
                <span className="proof-card__section-label">Assessed skills</span>
                <div className="proof-card__skills">
                  {challenge.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>

              <div className="proof-card__section">
                <span className="proof-card__section-label">Rubric scores</span>
                <div className="proof-rubric">
                  {evaluation.criteria.map((criterion) => {
                    const percent = (criterion.score / criterion.max) * 100
                    return (
                      <div className="proof-rubric__row" key={criterion.key}>
                        <span className="proof-rubric__label">{criterion.label}</span>
                        <span className="proof-rubric__track">
                          <span style={{ width: `${percent}%` }} />
                        </span>
                        <span className="proof-rubric__value">
                          <strong>{criterion.score}</strong>/{criterion.max}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="proof-card__evidence">
                <span className="proof-card__section-label">Strongest evidence</span>
                <ul>
                  {evaluation.strengths.slice(0, 2).map((item) => (
                    <li key={item.title}>
                      <BadgeCheck aria-hidden="true" />
                      <span>
                        <strong>{item.title}</strong> — {item.detail}
                      </span>
                    </li>
                  ))}
                  {evaluation.strengths.length === 0 ? (
                    <li>
                      <BadgeCheck aria-hidden="true" />
                      <span>Submitted work was evaluated against every requirement in the brief.</span>
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>

            <div className="proof-card__footer">
              <div>
                <span className="proof-card__footer-brand">SkillProof · Prove, don’t claim</span>
                <span className="proof-card__footer-note">
                  {evaluation.coverage.addressed}/{evaluation.coverage.total} requirements met · {CRITERIA.length}{' '}
                  published criteria · local rubric engine v1
                </span>
              </div>
              <span className="proof-card__footer-code">{code}</span>
            </div>
          </article>

          <p className="proof-disclaimer print-hide">
            <ShieldCheck aria-hidden="true" />
            Demo evaluation: scores are computed in your browser from the published rubric. No AI model or paid API is
            involved, and this card is not an accredited credential.
          </p>
        </div>

        <aside className="proof-actions print-hide">
          <Card className="panel">
            <span className="panel__eyebrow">
              <Sparkles aria-hidden="true" />
              Share &amp; export
            </span>
            <div className="proof-action-list">
              <Button block icon={Printer} onClick={() => window.print()}>
                Print or save as PDF
              </Button>
              <Button
                block
                variant="secondary"
                icon={Link2}
                onClick={() => copyText(window.location.href, 'Card link copied.')}
              >
                Copy card link
              </Button>
              <Button
                block
                variant="secondary"
                icon={ClipboardCopy}
                onClick={() => copyText(summaryText, 'Proof summary copied as Markdown.')}
              >
                Copy summary text
              </Button>
              <Button block variant="ghost" icon={Download} onClick={handleDownload}>
                Download .md summary
              </Button>
            </div>
            <p className="panel__note">
              In print, only the card is rendered — choose “Save as PDF” in the print dialog for a one-page file.
            </p>
          </Card>

          <Card className="panel">
            <span className="panel__eyebrow">
              <ShieldCheck aria-hidden="true" />
              What this card proves
            </span>
            <ul className="proof-points">
              <li>The brief and every measurable requirement were published before submission.</li>
              <li>Scores map to named checks, listed on the evaluation page.</li>
              <li>Skills are evidenced by work, not by a certificate list.</li>
            </ul>
            <Button variant="subtle" size="sm" onClick={() => navigate('/profile')}>
              View all evidence
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  )
}
