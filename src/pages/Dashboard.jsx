import { useMemo } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Gauge,
  ListChecks,
  PencilLine,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import { useApp } from '../state/appContext'
import { categories, challenges, getCategory, getChallenge } from '../data/challenges'
import { CRITERIA, analyzeRequirements, scoreBand, skillEvidence } from '../lib/evaluate'
import { average, cx, formatDate, relativeTime } from '../lib/utils'
import { buildCategoryRows, buildSkillRows } from '../lib/evidence'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ProgressRing,
  ScoreBar,
  SectionHeading,
  StatCard,
} from '../components/ui'

export default function Dashboard({ navigate }) {
  const { profile, drafts, submissions } = useApp()

  const sortedSubmissions = useMemo(
    () => [...submissions].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    [submissions],
  )
  const latestSubmissions = useMemo(() => skillEvidence(submissions), [submissions])
  const overall = average(latestSubmissions.map((submission) => submission.evaluation.total))
  const overallBand = scoreBand(overall)
  const skillRows = useMemo(() => buildSkillRows(latestSubmissions), [latestSubmissions])
  const categoryRows = useMemo(() => buildCategoryRows(latestSubmissions), [latestSubmissions])
  const recent = sortedSubmissions.slice(0, 3)

  const nextChallenge = useMemo(() => {
    const covered = new Set(categoryRows.map((row) => row.id))
    const missingCategory = categories.find((category) => !covered.has(category.id))
    if (missingCategory) {
      return {
        challenge: challenges.find((challenge) => challenge.category === missingCategory.id),
        reason: `No evidence in ${missingCategory.label} yet — this is the fastest way to broaden your proof.`,
      }
    }
    const completedIds = new Set(latestSubmissions.map((submission) => submission.challengeId))
    const fresh = challenges.find((challenge) => !completedIds.has(challenge.id))
    return fresh
      ? { challenge: fresh, reason: 'Add another challenge to strengthen your evidence.' }
      : null
  }, [categoryRows, latestSubmissions])

  const activeDrafts = useMemo(
    () =>
      Object.entries(drafts)
        .map(([challengeId, draft]) => {
          const challenge = getChallenge(challengeId)
          if (!challenge) return null
          const analysis = analyzeRequirements(challenge, draft.text)
          const requirementProgress = analysis.total ? analysis.addressed / analysis.total : 0
          const wordProgress = Math.min(1, analysis.wordCount / 160)
          return {
            challenge,
            draft,
            analysis,
            progress: Math.round(requirementProgress * 70 + wordProgress * 30),
          }
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b.draft.updatedAt) - new Date(a.draft.updatedAt)),
    [drafts],
  )

  const firstName = profile.name.split(' ')[0]
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return (
    <div className="page-stack">
      <header className="welcome">
        <div className="welcome__text">
          <span className="eyebrow">Student workspace</span>
          <h1>Welcome back, {firstName}</h1>
          <p className="welcome__sub">
            {today} · {latestSubmissions.length} challenge{latestSubmissions.length === 1 ? '' : 's'} completed ·{' '}
            {activeDrafts.length} in progress
          </p>
        </div>
        <div className="welcome__actions">
          <Button variant="secondary" icon={BookOpen} onClick={() => navigate('/library')}>
            Browse library
          </Button>
          <Button icon={Play} onClick={() => navigate('/library')}>
            Start a challenge
          </Button>
        </div>
      </header>

      <section className="evidence-hero" aria-labelledby="evidence-hero-title">
        <div className="evidence-hero__body">
          <span className="evidence-hero__eyebrow">
            <ShieldCheck aria-hidden="true" />
            Overall skill evidence
          </span>
          <h2 id="evidence-hero-title">Proof that holds up, not a list of claims.</h2>
          <p>
            Every completed challenge adds rubric-scored evidence to your profile. Scores come from published checks
            against each brief — never a black-box guess.
          </p>
          <div className="evidence-hero__chips">
            <span>
              <strong>{latestSubmissions.length}</strong> completed
            </span>
            <span>
              <strong>{skillRows.length}</strong> skills evidenced
            </span>
            <span>
              <strong>{submissions.length}</strong> proof cards
            </span>
          </div>
          <div className="evidence-hero__actions">
            <Button variant="light" icon={Play} onClick={() => navigate('/library')}>
              Start a challenge
            </Button>
            <button type="button" className="link-button link-button--light" onClick={() => navigate('/profile')}>
              View evidence
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="evidence-hero__score">
          <ProgressRing value={overall} size={172} stroke={12} label="evidence" variant="inverse" />
          <span className="evidence-hero__band">
            <Sparkles aria-hidden="true" />
            {overallBand.label}
          </span>
        </div>
      </section>

      <div className="stat-grid">
        <StatCard
          icon={CheckCircle2}
          tone="green"
          label="Challenges completed"
          value={latestSubmissions.length}
          hint="Across 4 skill categories"
        />
        <StatCard
          icon={Clock3}
          tone="amber"
          label="Active challenges"
          value={activeDrafts.length}
          hint="Drafts auto-saved locally"
        />
        <StatCard
          icon={Target}
          tone="violet"
          label="Skills evidenced"
          value={skillRows.length}
          hint="Backed by scored submissions"
        />
        <StatCard icon={Gauge} tone="blue" label="Average rubric score" value={`${overall}/100`} hint={overallBand.label} />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="block">
            <SectionHeading
              title="Active challenges"
              description="Pick up exactly where you stopped — your draft is saved in this browser."
              action={
                <Button variant="ghost" size="sm" trailingIcon={ArrowRight} onClick={() => navigate('/library')}>
                  Find another
                </Button>
              }
            />
            {activeDrafts.length ? (
              <div className="active-list">
                {activeDrafts.map(({ challenge, draft, analysis, progress }) => {
                  const category = getCategory(challenge.category)
                  return (
                    <Card key={challenge.id} className="active-card" hover>
                      <div className="active-card__head">
                        <div>
                          <span className="active-card__cat">{category?.label}</span>
                          <h3>{challenge.title}</h3>
                        </div>
                        <Badge tone="amber" icon={PencilLine}>
                          Draft
                        </Badge>
                      </div>
                      <div className="progress-line">
                        <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Challenge readiness">
                          <span style={{ width: `${Math.max(4, progress)}%` }} />
                        </div>
                        <span>{progress}% ready</span>
                      </div>
                      <div className="active-card__meta">
                        <span>
                          <ListChecks aria-hidden="true" />
                          {analysis.addressed}/{analysis.total} requirements detected
                        </span>
                        <span>
                          <Clock3 aria-hidden="true" />
                          saved {relativeTime(draft.updatedAt)}
                        </span>
                        <span>{analysis.wordCount} words</span>
                      </div>
                      <Button
                        size="sm"
                        variant="subtle"
                        trailingIcon={ArrowRight}
                        onClick={() => navigate(`/challenge/${challenge.id}`)}
                      >
                        Resume challenge
                      </Button>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <Card>
                <EmptyState
                  icon={Play}
                  title="No active challenge"
                  description="Start one from the library and it will stay here until you submit."
                  action={
                    <Button size="sm" onClick={() => navigate('/library')}>
                      Browse challenges
                    </Button>
                  }
                />
              </Card>
            )}
          </section>

          <section className="block">
            <SectionHeading
              title="Recent submissions"
              description="Your latest evaluated work and the score it earned."
              action={
                <Button variant="ghost" size="sm" trailingIcon={ArrowRight} onClick={() => navigate('/profile')}>
                  View all
                </Button>
              }
            />
            {recent.length ? (
              <div className="submission-list">
                {recent.map((submission) => {
                  const challenge = getChallenge(submission.challengeId)
                  const category = challenge ? getCategory(challenge.category) : null
                  return (
                    <button
                      key={submission.id}
                      type="button"
                      className="submission-row"
                      onClick={() => navigate(`/evaluation/${submission.id}`)}
                    >
                      <span className="submission-row__icon">
                        <FileText aria-hidden="true" />
                      </span>
                      <span className="submission-row__body">
                        <span className="submission-row__title">{challenge?.title ?? 'Unknown challenge'}</span>
                        <span className="submission-row__meta">
                          {category?.label} · {formatDate(submission.submittedAt)} · {submission.evaluation.wordCount}{' '}
                          words
                        </span>
                      </span>
                      <span className={cx('score-pill', `score-pill--${submission.evaluation.band.tone}`)}>
                        {submission.evaluation.total}
                        <small>/100</small>
                      </span>
                      <ChevronRight className="submission-row__chev" aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            ) : (
              <Card>
                <EmptyState
                  icon={FileText}
                  title="No submissions yet"
                  description="Complete a challenge to get a rubric-scored evaluation and a shareable proof card."
                  action={
                    <Button size="sm" onClick={() => navigate('/library')}>
                      Start your first challenge
                    </Button>
                  }
                />
              </Card>
            )}
          </section>

          {nextChallenge?.challenge ? (
            <Card className="next-up">
              <span className="next-up__icon">
                <Sparkles aria-hidden="true" />
              </span>
              <div className="next-up__text">
                <span className="eyebrow">Suggested next</span>
                <h3>{nextChallenge.challenge.title}</h3>
                <p>{nextChallenge.reason}</p>
              </div>
              <Button
                size="sm"
                variant="subtle"
                trailingIcon={ArrowRight}
                onClick={() => navigate(`/challenge/${nextChallenge.challenge.id}`)}
              >
                Open
              </Button>
            </Card>
          ) : null}
        </div>

        <aside className="dashboard-side">
          <Card className="panel">
            <SectionHeading title="Skill progress" description="Average score per assessed skill." />
            {skillRows.length ? (
              <div className="skill-list">
                {skillRows.slice(0, 5).map((row) => (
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
              <p className="muted-note">Complete a challenge to see skill-level evidence here.</p>
            )}
            {categoryRows.length ? (
              <div className="category-progress">
                <span className="category-progress__label">By category</span>
                {categoryRows.map((row) => (
                  <div className="category-row" key={row.id}>
                    <span>{row.category?.short}</span>
                    <span className="category-row__bar">
                      <span style={{ width: `${row.score}%` }} />
                    </span>
                    <strong>{row.score}</strong>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>

          <Card className="panel panel--rubric">
            <span className="panel__eyebrow">
              <ShieldCheck aria-hidden="true" />
              How scoring works
            </span>
            <p className="panel__note">
              Each submission is scored out of 100 against four published criteria. No AI API is called — the rubric
              engine runs locally and shows every check it applied.
            </p>
            <ul className="rubric-mini">
              {CRITERIA.map((criterion) => (
                <li key={criterion.key}>
                  <span>{criterion.label}</span>
                  <strong>{criterion.max} pts</strong>
                </li>
              ))}
            </ul>
            <Button variant="subtle" size="sm" trailingIcon={ArrowRight} onClick={() => navigate('/library')}>
              See a challenge
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  )
}
