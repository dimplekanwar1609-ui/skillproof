import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  Lightbulb,
  ListChecks,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { useApp } from '../state/appContext'
import { difficultyTone, getCategory, getChallenge } from '../data/challenges'
import { CRITERIA, analyzeRequirements } from '../lib/evaluate'
import { cx, relativeTime } from '../lib/utils'
import { Badge, Button, Card, EmptyState, SectionHeading } from '../components/ui'
import Modal from '../components/Modal'

const MIN_WORDS = 20

export default function Workspace({ challengeId, navigate }) {
  const { drafts, submissions, saveDraft, submitWork, notify } = useApp()
  const challenge = getChallenge(challengeId)
  const existingDraft = challenge ? drafts[challenge.id] : null
  const previousAttempt = challenge
    ? [...submissions]
        .filter((submission) => submission.challengeId === challenge.id)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0] ?? null
    : null
  const [text, setText] = useState(existingDraft?.text ?? previousAttempt?.text ?? '')
  const [savedAt, setSavedAt] = useState(existingDraft?.updatedAt ?? null)
  const [dialog, setDialog] = useState(null)
  const firstRender = useRef(true)
  const [prefilledFromAttempt] = useState(!existingDraft && Boolean(previousAttempt))

  useEffect(() => {
    if (!challenge) return undefined
    if (firstRender.current) {
      firstRender.current = false
      return undefined
    }
    const timer = setTimeout(() => {
      saveDraft(challenge.id, text)
      setSavedAt(new Date().toISOString())
    }, 700)
    return () => clearTimeout(timer)
  }, [text, challenge, saveDraft])

  const analysis = useMemo(
    () => (challenge ? analyzeRequirements(challenge, text) : null),
    [challenge, text],
  )

  if (!challenge || !analysis) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Challenge not found"
          description="This challenge does not exist in the library. Pick one from the library to get started."
          action={
            <Button size="sm" onClick={() => navigate('/library')}>
              Back to library
            </Button>
          }
        />
      </Card>
    )
  }

  const category = getCategory(challenge.category)
  const CategoryIcon = category?.icon
  const tooShort = analysis.wordCount < MIN_WORDS

  const handleSave = () => {
    saveDraft(challenge.id, text)
    setSavedAt(new Date().toISOString())
    notify('Draft saved in this browser.')
  }

  const handleSubmit = () => {
    if (tooShort) {
      setDialog(null)
      notify(`Add at least ${MIN_WORDS} words before submitting — ${analysis.wordCount} so far.`, 'error')
      return
    }
    const submission = submitWork(challenge, text)
    setDialog(null)
    notify(`Evaluated: ${submission.evaluation.total}/100. Your proof card is ready.`)
    navigate(`/evaluation/${submission.id}`)
  }

  const handleLoadSample = () => {
    setText(challenge.sampleSubmission)
    setDialog(null)
    notify('Sample submission loaded. Edit it, or submit it to see the rubric in action.', 'info')
  }

  return (
    <div className="page-stack">
      <div className="workspace-head">
        <button type="button" className="back-link" onClick={() => navigate('/library')}>
          <ArrowLeft aria-hidden="true" />
          Challenge library
        </button>
        <div className="workspace-head__row">
          <div className="workspace-head__text">
            <div className="workspace-head__badges">
              <Badge tone={category?.tone ?? 'violet'} icon={CategoryIcon}>
                {category?.label}
              </Badge>
              <Badge tone={difficultyTone[challenge.difficulty]}>{challenge.difficulty}</Badge>
              <Badge tone="slate" icon={Clock3}>
                {challenge.minutes} min
              </Badge>
              {challenge.isSample ? (
                <Badge tone="violet" icon={Sparkles}>
                  Sample challenge
                </Badge>
              ) : null}
            </div>
            <h1>{challenge.title}</h1>
            <p className="workspace-head__summary">{challenge.summary}</p>
          </div>
          <div className="workspace-head__status">
            <span className="save-state">
              <Save aria-hidden="true" />
              {savedAt ? `Saved ${relativeTime(savedAt)}` : 'Not saved yet'}
            </span>
            {previousAttempt ? (
              <button
                type="button"
                className="previous-attempt"
                onClick={() => navigate(`/evaluation/${previousAttempt.id}`)}
              >
                Previous attempt · {previousAttempt.evaluation.total}/100
                <ArrowRight aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="workspace-grid">
        <div className="workspace-main">
          <Card className="brief-card">
            <SectionHeading title="The task" icon={FileText} description="Read this before you start writing." />
            <div className="brief-block">
              <span className="brief-label">Real-world scenario</span>
              <p>{challenge.scenario}</p>
            </div>
            <div className="brief-block">
              <span className="brief-label">What to produce</span>
              <p>{challenge.brief}</p>
            </div>

            <div className="requirements-block">
              <span className="brief-label">
                Measurable requirements
                <span className="brief-label__count">
                  {analysis.addressed}/{analysis.total} detected in your draft
                </span>
              </span>
              <ol className="requirement-list">
                {analysis.requirements.map((requirement, index) => (
                  <li key={requirement.id} className={cx('requirement', requirement.addressed && 'is-addressed')}>
                    <span className="requirement__index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="requirement__label">{requirement.label}</span>
                    {requirement.addressed ? (
                      <CheckCircle2 className="requirement__check" aria-label="Detected in your draft" />
                    ) : (
                      <Circle className="requirement__check" aria-label="Not detected yet" />
                    )}
                  </li>
                ))}
              </ol>
            </div>

            <div className="guide-block">
              <span className="brief-label">Submission guide</span>
              <ul className="guide-list">
                {challenge.submissionGuide.map((item) => (
                  <li key={item.id}>
                    <span className="guide-dot" aria-hidden="true" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card className="submit-card">
            <SectionHeading
              title="Your submission"
              icon={UploadCloud}
              description="Paste your work and a short walkthrough. Markdown, code and plain prose are all fine."
              action={<Badge tone="slate">Autosaved</Badge>}
            />
            <label className="sr-only" htmlFor="submission-text">
              Submission for {challenge.title}
            </label>
            <textarea
              id="submission-text"
              className="submission-textarea"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                  event.preventDefault()
                  setDialog('submit')
                }
              }}
              placeholder={`Paste your submission here.\n\nInclude:\n• what you built and how it works\n• the output, code or artefact itself\n• one limitation and what you would do next`}
              spellCheck="true"
            />

            <div className="submit-toolbar">
              <div className="submit-meta">
                <span>{analysis.wordCount} words</span>
                <span className="dot-sep" aria-hidden="true">
                  ·
                </span>
                <span>{analysis.addressed}/{analysis.total} requirements detected</span>
                <span className="dot-sep" aria-hidden="true">
                  ·
                </span>
                <span className={cx('submit-saved', savedAt && 'is-saved')}>
                  {savedAt ? `Saved ${relativeTime(savedAt)}` : 'Draft not saved yet'}
                </span>
              </div>
              <div className="submit-actions">
                {challenge.sampleSubmission ? (
                  <Button variant="ghost" size="sm" icon={Sparkles} onClick={() => setDialog('sample')}>
                    Load sample
                  </Button>
                ) : null}
                <Button variant="secondary" size="sm" icon={Save} onClick={handleSave}>
                  Save draft
                </Button>
                <Button size="sm" icon={Send} onClick={() => setDialog('submit')}>
                  Submit for evaluation
                </Button>
              </div>
            </div>
            {prefilledFromAttempt ? (
              <p className="submit-hint">
                Prefilled from your last submission. Submitting again creates a new evaluation and a new proof card.
              </p>
            ) : null}
            <p className="submit-hint">
              {tooShort
                ? `Write at least ${MIN_WORDS} words before submitting. Ctrl/Cmd + Enter opens the submit dialog.`
                : 'Ctrl/Cmd + Enter opens the submit dialog. You can submit again after revising — each attempt gets its own proof card.'}
            </p>
          </Card>
        </div>

        <aside className="workspace-side">
          <Card className="panel readiness">
            <span className="panel__eyebrow">
              <ListChecks aria-hidden="true" />
              Readiness check
            </span>
            <div className="readiness__score">
              <strong>
                {analysis.addressed}
                <span>/{analysis.total}</span>
              </strong>
              <span>requirements detected</span>
            </div>
            <div className="progress progress--lg" role="progressbar" aria-valuenow={analysis.addressed} aria-valuemin={0} aria-valuemax={analysis.total} aria-label="Requirements detected">
              <span style={{ width: `${(analysis.addressed / analysis.total) * 100}%` }} />
            </div>
            <ul className="readiness__list">
              {analysis.requirements.map((requirement) => (
                <li key={requirement.id} className={cx(requirement.addressed && 'is-addressed')}>
                  {requirement.addressed ? (
                    <CheckCircle2 aria-hidden="true" />
                  ) : (
                    <Circle aria-hidden="true" />
                  )}
                  <span>{requirement.label}</span>
                </li>
              ))}
            </ul>
            <p className="panel__note">
              Detection is keyword-based, so mention each requirement explicitly. The same check feeds the correctness
              score.
            </p>
          </Card>

          <Card className="panel panel--rubric">
            <span className="panel__eyebrow">
              <ShieldCheck aria-hidden="true" />
              Rubric preview
            </span>
            <ul className="rubric-mini">
              {CRITERIA.map((criterion) => (
                <li key={criterion.key}>
                  <span>{criterion.label}</span>
                  <strong>{criterion.max} pts</strong>
                </li>
              ))}
            </ul>
            <p className="panel__note">{CRITERIA[0].definition}</p>
            <p className="panel__note">
              The engine is rule-based and runs locally. No AI API, no hidden scoring.
            </p>
          </Card>

          <Card className="panel tips">
            <span className="panel__eyebrow">
              <Lightbulb aria-hidden="true" />
              Submission tips
            </span>
            <ul className="tips-list">
              {challenge.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <div className="skills-assessed">
              <span>Skills assessed</span>
              <div className="chips">
                {challenge.skills.map((skill) => (
                  <span className="chip" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </aside>
      </div>

      <Modal
        open={dialog === 'submit'}
        title="Submit for evaluation?"
        description={`${challenge.title} · ${analysis.wordCount} words`}
        onClose={() => setDialog(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialog(null)}>
              Keep editing
            </Button>
            <Button icon={Send} onClick={handleSubmit}>
              Evaluate submission
            </Button>
          </>
        }
      >
        <ul className="dialog-list">
          <li>
            <CheckCircle2 aria-hidden="true" />
            <span>
              {analysis.addressed} of {analysis.total} requirements detected in your draft.
            </span>
          </li>
          <li>
            <ShieldCheck aria-hidden="true" />
            <span>
              Scored against four published criteria: correctness, completeness, problem solving and clarity.
            </span>
          </li>
          <li>
            <Sparkles aria-hidden="true" />
            <span>You will get a proof card you can print, save as PDF or share as a link.</span>
          </li>
        </ul>
        {analysis.addressed < analysis.total ? (
          <p className="dialog-note">
            {analysis.total - analysis.addressed} requirement
            {analysis.total - analysis.addressed === 1 ? ' is' : 's are'} not detected yet. You can still submit and
            revise later.
          </p>
        ) : null}
      </Modal>

      <Modal
        open={dialog === 'sample'}
        title="Load the sample submission?"
        description="A worked example for this challenge, written to demonstrate a strong answer."
        onClose={() => setDialog(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button icon={Sparkles} onClick={handleLoadSample}>
              Load sample
            </Button>
          </>
        }
      >
        <p className="dialog-note">
          {text.trim()
            ? 'This replaces the text currently in your submission box. Your previous draft will be overwritten.'
            : 'This fills the submission box with a complete example you can edit before submitting.'}
        </p>
        <p className="dialog-note dialog-note--muted">
          The sample is clearly labelled sample work — submit it to explore the rubric, but do not claim it as your own
          outside this demo.
        </p>
      </Modal>
    </div>
  )
}
