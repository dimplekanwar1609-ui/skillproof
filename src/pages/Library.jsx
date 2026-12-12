import { useMemo, useState } from 'react'
import { CheckCircle2, ClipboardList, Filter, Search, Share2, SlidersHorizontal, Sparkles, Target, X } from 'lucide-react'
import { useApp } from '../state/appContext'
import { categories, challenges, difficulties, getCategory } from '../data/challenges'
import ChallengeCard from '../components/ChallengeCard'
import { Button, Card, EmptyState, PageHeader } from '../components/ui'
import { cx } from '../lib/utils'

const STEPS = [
  { icon: Target, title: 'Choose a skill', copy: 'Pick a challenge that matches what you want to prove.' },
  { icon: ClipboardList, title: 'Do the work', copy: 'Complete the brief and submit your real artefacts.' },
  { icon: Sparkles, title: 'Get scored', copy: 'See a transparent rubric with strengths and gaps.' },
  { icon: Share2, title: 'Share proof', copy: 'Turn the result into a card a recruiter can read.' },
]

export default function Library({ navigate }) {
  const { drafts, submissions } = useApp()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [activeDifficulty, setActiveDifficulty] = useState('all')

  const latestByChallenge = useMemo(() => {
    const map = new Map()
    submissions.forEach((submission) => {
      const existing = map.get(submission.challengeId)
      if (!existing || new Date(submission.submittedAt) > new Date(existing.submittedAt)) {
        map.set(submission.challengeId, submission)
      }
    })
    return map
  }, [submissions])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return challenges.filter((challenge) => {
      const category = getCategory(challenge.category)
      const matchesCategory = activeCategory === 'all' || challenge.category === activeCategory
      const matchesDifficulty = activeDifficulty === 'all' || challenge.difficulty === activeDifficulty
      const haystack = [
        challenge.title,
        challenge.summary,
        challenge.scenario,
        challenge.difficulty,
        category?.label ?? '',
        ...challenge.skills,
      ]
        .join(' ')
        .toLowerCase()
      return matchesCategory && matchesDifficulty && (term === '' || haystack.includes(term))
    })
  }, [query, activeCategory, activeDifficulty])

  const filtersActive = query.trim() !== '' || activeCategory !== 'all' || activeDifficulty !== 'all'

  const clearFilters = () => {
    setQuery('')
    setActiveCategory('all')
    setActiveDifficulty('all')
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Challenge library"
        title="Pick a challenge. Prove the skill."
        description="Each challenge is a realistic task with measurable requirements — the kind of work you would actually be asked to do on a team."
        actions={
          <div className="header-stat">
            <strong>{challenges.length}</strong>
            <span>challenges across {categories.length} categories</span>
          </div>
        }
      />

      <Card className="filter-bar">
        <div className="search-field">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by skill, title or scenario…"
            aria-label="Search challenges"
          />
          {query ? (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="filter-row">
          <div className="filter-chips" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={cx('filter-chip', activeCategory === 'all' && 'is-active')}
              onClick={() => setActiveCategory('all')}
            >
              All
              <span>{challenges.length}</span>
            </button>
            {categories.map((category) => {
              const Icon = category.icon
              const count = challenges.filter((challenge) => challenge.category === category.id).length
              return (
                <button
                  key={category.id}
                  type="button"
                  className={cx('filter-chip', activeCategory === category.id && 'is-active')}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <Icon aria-hidden="true" />
                  {category.label}
                  <span>{count}</span>
                </button>
              )
            })}
          </div>

          <label className="select-field">
            <Filter aria-hidden="true" />
            <span className="sr-only">Filter by difficulty</span>
            <select value={activeDifficulty} onChange={(event) => setActiveDifficulty(event.target.value)}>
              <option value="all">All levels</option>
              {difficulties.map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      <div className="results-row">
        <p>
          <strong>{filtered.length}</strong> of {challenges.length} challenges
          {activeCategory !== 'all' ? ` · ${getCategory(activeCategory)?.label}` : ''}
        </p>
        {filtersActive ? (
          <Button variant="ghost" size="sm" icon={X} onClick={clearFilters}>
            Clear filters
          </Button>
        ) : (
          <span className="results-hint">
            <SlidersHorizontal aria-hidden="true" />
            Filter by category or difficulty
          </span>
        )}
      </div>

      {filtered.length ? (
        <div className="challenge-grid">
          {filtered.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              submission={latestByChallenge.get(challenge.id)}
              hasDraft={Boolean(drafts[challenge.id])}
              onOpen={() => navigate(`/challenge/${challenge.id}`)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={Search}
            title="No challenges match those filters"
            description="Try a broader search term, another category, or clear the filters to see the full library."
            action={
              <Button size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        </Card>
      )}

      <Card className="how-strip">
        <div className="how-strip__head">
          <CheckCircle2 aria-hidden="true" />
          <span>How a challenge becomes proof</span>
        </div>
        <div className="how-strip__steps">
          {STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <div className="how-step" key={step.title}>
                <span className="how-step__index">{String(index + 1).padStart(2, '0')}</span>
                <span className="how-step__icon">
                  <Icon aria-hidden="true" />
                </span>
                <span className="how-step__title">{step.title}</span>
                <span className="how-step__copy">{step.copy}</span>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
