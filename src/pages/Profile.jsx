import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  GraduationCap,
  PencilLine,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import { useApp } from '../state/appContext'
import { categories, challenges, getCategory, getChallenge } from '../data/challenges'
import { skillEvidence } from '../lib/evaluate'
import { buildCategoryRows, buildSkillRows } from '../lib/evidence'
import { average, cx, formatDate } from '../lib/utils'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  ScoreBar,
  SectionHeading,
} from '../components/ui'
import Modal from '../components/Modal'

export default function Profile({ navigate }) {
  const { profile, submissions, drafts, updateProfile, resetDemo, notify } = useApp()
  const [editing, setEditing] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [form, setForm] = useState({ name: profile.name, college: profile.college, program: profile.program })

  const latest = useMemo(() => skillEvidence(submissions), [submissions])
  const skillRows = useMemo(() => buildSkillRows(latest), [latest])
  const categoryRows = useMemo(() => buildCategoryRows(latest), [latest])
  const averageScore = average(latest.map((submission) => submission.evaluation.total))
  const completed = useMemo(
    () =>
      [...latest]
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .map((submission) => ({ submission, challenge: getChallenge(submission.challengeId) }))
        .filter((item) => item.challenge),
    [latest],
  )

  const completedIds = useMemo(() => new Set(submissions.map((submission) => submission.challengeId)), [submissions])

  const nextStep = useMemo(() => {
    const missingCategory = categories.find((category) => !categoryRows.some((row) => row.id === category.id))
    if (missingCategory) {
      const challenge = challenges.find((item) => item.category === missingCategory.id)
      return { challenge, reason: `You have no evidence in ${missingCategory.label} yet.` }
    }
    const fresh = challenges.find((challenge) => !completedIds.has(challenge.id))
    if (fresh) {
      return { challenge: fresh, reason: 'Broaden your evidence with another challenge.' }
    }
    return { challenge: null, reason: 'Every challenge in the library has at least one submission.' }
  }, [categoryRows, completedIds])

  const activeDrafts = Object.entries(drafts)
    .map(([challengeId, draft]) => ({ challenge: getChallenge(challengeId), draft }))
    .filter((item) => item.challenge)

  const openEdit = () => {
    setForm({ name: profile.name, college: profile.college, program: profile.program })
    setEditing(true)
  }

  const saveProfile = (event) => {
    event?.preventDefault?.()
    if (!form.name.trim()) {
      notify('A name is required — it appears on every proof card.', 'error')
      return
    }
    updateProfile({
      name: form.name.trim(),
      college: form.college.trim(),
      program: form.program.trim(),
    })
    setEditing(false)
    notify('Profile updated. Proof cards now use this name.')
  }

  const handleReset = () => {
    resetDemo()
    setConfirmReset(false)
    notify('Demo data restored. Your local progress was replaced with the sample workspace.', 'info')
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Profile & evidence"
        title="Your proof portfolio"
        description="Everything here is earned through submitted work and scored against a published rubric."
        actions={
          <Button variant="secondary" icon={PencilLine} onClick={openEdit}>
            Edit profile
          </Button>
        }
      />

      <Card className="profile-hero">
        <Avatar name={profile.name} size="lg" />
        <div className="profile-hero__text">
          <h2>{profile.name}</h2>
          <p>
            <GraduationCap aria-hidden="true" />
            {profile.program || 'Program not set'}
          </p>
          <p>
            <Building2 aria-hidden="true" />
            {profile.college || 'College not set'}
          </p>
          <div className="profile-hero__badges">
            <Badge tone="slate" icon={CalendarDays}>
              Joined {formatDate(profile.joinedAt)}
            </Badge>
            <Badge tone="violet" icon={ShieldCheck}>
              Progress saved in this browser
            </Badge>
          </div>
        </div>
        <div className="profile-hero__stats">
          <div>
            <strong>{latest.length}</strong>
            <span>Challenges</span>
          </div>
          <div>
            <strong>{skillRows.length}</strong>
            <span>Skills</span>
          </div>
          <div>
            <strong>{averageScore}</strong>
            <span>Avg score</span>
          </div>
          <div>
            <strong>{submissions.length}</strong>
            <span>Proof cards</span>
          </div>
        </div>
      </Card>

      <div className="profile-grid">
        <div className="profile-main">
          <section className="block">
            <SectionHeading
              title="Completed challenges"
              description="Each submission is evidence. Open the evaluation to see exactly how it was scored."
              action={
                <Button variant="ghost" size="sm" icon={BookOpen} onClick={() => navigate('/library')}>
                  Add more
                </Button>
              }
            />
            {completed.length ? (
              <div className="completed-list">
                {completed.map(({ submission, challenge }) => {
                  const category = getCategory(challenge.category)
                  return (
                    <Card key={submission.id} className="completed-card">
                      <div className="completed-card__main">
                        <span className={cx('cat-dot', `cat-dot--${category?.tone ?? 'violet'}`)} aria-hidden="true" />
                        <div className="completed-card__text">
                          <h3>{challenge.title}</h3>
                          <p>
                            {category?.label} · {formatDate(submission.submittedAt)} · {submission.evaluation.wordCount}{' '}
                            words
                          </p>
                          <div className="chips">
                            {challenge.skills.slice(0, 3).map((skill) => (
                              <span className="chip" key={skill}>
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                        <span className={cx('score-pill', `score-pill--${submission.evaluation.band.tone}`)}>
                          {submission.evaluation.total}
                          <small>/100</small>
                        </span>
                      </div>
                      <div className="completed-card__actions">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/evaluation/${submission.id}`)}
                        >
                          View evaluation
                        </Button>
                        <Button
                          size="sm"
                          variant="subtle"
                          icon={Award}
                          onClick={() => navigate(`/proof/${submission.id}`)}
                        >
                          Proof card
                        </Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <Card>
                <EmptyState
                  icon={FileText}
                  title="No completed challenges yet"
                  description="Pick a challenge, submit real work, and your first piece of evidence appears here."
                  action={
                    <Button size="sm" onClick={() => navigate('/library')}>
                      Start a challenge
                    </Button>
                  }
                />
              </Card>
            )}
          </section>

          {activeDrafts.length ? (
            <section className="block">
              <SectionHeading title="In progress" description="Drafts are kept in localStorage until you submit." />
              <div className="draft-list">
                {activeDrafts.map(({ challenge, draft }) => (
                  <Card key={challenge.id} className="draft-row">
                    <div className="draft-row__text">
                      <h3>{challenge.title}</h3>
                      <p>
                        {getCategory(challenge.category)?.label} · {draft.text.trim().split(/\s+/).filter(Boolean).length}{' '}
                        words written
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      trailingIcon={ArrowRight}
                      onClick={() => navigate(`/challenge/${challenge.id}`)}
                    >
                      Resume
                    </Button>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}

          <section className="block">
            <SectionHeading
              title="Skill evidence"
              description="Every assessed skill, averaged across the challenges that evidence it."
            />
            <Card className="panel">
              {skillRows.length ? (
                <div className="skill-grid">
                  {skillRows.map((row) => (
                    <ScoreBar
                      key={row.skill}
                      label={row.skill}
                      value={row.score}
                      max={100}
                      caption={`From ${row.count} challenge${row.count === 1 ? '' : 's'}`}
                    />
                  ))}
                </div>
              ) : (
                <p className="muted-note">Skills appear here after your first evaluated submission.</p>
              )}
            </Card>
          </section>
        </div>

        <aside className="profile-side">
          <Card className="panel">
            <span className="panel__eyebrow">
              <CheckCircle2 aria-hidden="true" />
              Progress by category
            </span>
            <div className="category-progress">
              {categories.map((category) => {
                const row = categoryRows.find((item) => item.id === category.id)
                return (
                  <div className="category-row" key={category.id}>
                    <span>{category.short}</span>
                    <span className="category-row__bar">
                      <span style={{ width: `${row?.score ?? 0}%` }} />
                    </span>
                    <strong>{row ? row.score : '—'}</strong>
                  </div>
                )
              })}
            </div>
            <p className="panel__note">
              {categoryRows.length} of {categories.length} categories have evidence. A category only counts when a
              challenge in it has been submitted and scored.
            </p>
          </Card>

          <Card className="panel panel--milestone">
            <span className="panel__eyebrow">
              <Target aria-hidden="true" />
              Next milestone
            </span>
            <p className="panel__note">{nextStep.reason}</p>
            {nextStep.challenge ? (
              <>
                <h3 className="milestone-title">{nextStep.challenge.title}</h3>
                <div className="chips">
                  <span className="chip">{nextStep.challenge.difficulty}</span>
                  <span className="chip">{nextStep.challenge.minutes} min</span>
                  <span className="chip">{getCategory(nextStep.challenge.category)?.short}</span>
                </div>
                <Button
                  block
                  size="sm"
                  icon={Sparkles}
                  onClick={() => navigate(`/challenge/${nextStep.challenge.id}`)}
                >
                  Open this challenge
                </Button>
              </>
            ) : null}
          </Card>

          <Card className="panel">
            <span className="panel__eyebrow">
              <ShieldCheck aria-hidden="true" />
              Your data
            </span>
            <p className="panel__note">
              Profile, drafts and evaluations live in this browser only (localStorage key <code>skillproof.v1</code>).
              Nothing is uploaded, and no paid service is used.
            </p>
            <Button block size="sm" variant="danger" icon={RotateCcw} onClick={() => setConfirmReset(true)}>
              Reset demo data
            </Button>
          </Card>

          <Card className="panel panel--rubric">
            <span className="panel__eyebrow">
              <BadgeCheck aria-hidden="true" />
              Evidence standard
            </span>
            <p className="panel__note">
              A proof card is only generated from an evaluated submission. Scores are produced by the local rubric
              engine against the same four criteria for every challenge.
            </p>
            <Button block size="sm" variant="subtle" trailingIcon={ArrowRight} onClick={() => navigate('/library')}>
              Browse the library
            </Button>
          </Card>
        </aside>
      </div>

      <Modal
        open={editing}
        title="Edit profile"
        description="Your name appears on every proof card you generate."
        onClose={() => setEditing(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button onClick={saveProfile}>Save changes</Button>
          </>
        }
      >
        <form className="form-stack" onSubmit={saveProfile}>
          <label className="form-field" htmlFor="profile-name">
            <span>Full name</span>
            <input
              id="profile-name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Your name"
              autoComplete="name"
            />
          </label>
          <label className="form-field" htmlFor="profile-college">
            <span>College or university</span>
            <input
              id="profile-college"
              value={form.college}
              onChange={(event) => setForm((current) => ({ ...current, college: event.target.value }))}
              placeholder="College name"
              autoComplete="organization"
            />
          </label>
          <label className="form-field" htmlFor="profile-program">
            <span>Program and year</span>
            <input
              id="profile-program"
              value={form.program}
              onChange={(event) => setForm((current) => ({ ...current, program: event.target.value }))}
              placeholder="B.Tech CSE · 3rd year"
            />
          </label>
          <p className="form-hint">Saved instantly to this browser. No account, no server, no cost.</p>
        </form>
      </Modal>

      <Modal
        open={confirmReset}
        title="Reset demo data?"
        description="This replaces your saved progress with the original sample workspace."
        onClose={() => setConfirmReset(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Keep my progress
            </Button>
            <Button variant="danger" icon={RotateCcw} onClick={handleReset}>
              Reset everything
            </Button>
          </>
        }
      >
        <p className="dialog-note">
          All drafts, submissions and evaluations stored in this browser will be deleted and the seeded sample data
          restored. This cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
