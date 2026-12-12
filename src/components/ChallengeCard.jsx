import { ArrowRight, CheckCircle2, Clock3, ListChecks, PencilLine } from 'lucide-react'
import { difficultyTone, getCategory } from '../data/challenges'
import { Badge, Button } from './ui'

export default function ChallengeCard({ challenge, submission, hasDraft, onOpen }) {
  const category = getCategory(challenge.category)
  const CategoryIcon = category?.icon
  const completed = Boolean(submission)

  return (
    <article className="card card--pad challenge-card">
      <div className="challenge-card__top">
        <span className={`challenge-card__cat challenge-card__cat--${category?.tone ?? 'violet'}`}>
          {CategoryIcon ? <CategoryIcon aria-hidden="true" /> : null}
          {category?.label ?? 'Challenge'}
        </span>
        {completed ? (
          <Badge tone="green" icon={CheckCircle2}>
            Completed · {submission.evaluation.total}
          </Badge>
        ) : hasDraft ? (
          <Badge tone="amber" icon={PencilLine}>
            In progress
          </Badge>
        ) : (
          <Badge tone="slate">{challenge.minutes} min</Badge>
        )}
      </div>

      <button type="button" className="challenge-card__title" onClick={onOpen}>
        {challenge.title}
      </button>
      <p className="challenge-card__summary">{challenge.summary}</p>

      <div className="challenge-card__meta">
        <Badge tone={difficultyTone[challenge.difficulty]}>{challenge.difficulty}</Badge>
        <span className="meta-item">
          <Clock3 aria-hidden="true" />
          {challenge.minutes} min
        </span>
        <span className="meta-item">
          <ListChecks aria-hidden="true" />
          {challenge.requirements.length} requirements
        </span>
      </div>

      <div className="challenge-card__scenario">
        <span className="challenge-card__scenario-label">Real-world scenario</span>
        <p>{challenge.scenario}</p>
      </div>

      <div className="challenge-card__footer">
        <div className="challenge-card__skills">
          {challenge.skills.slice(0, 3).map((skill) => (
            <span className="chip" key={skill}>
              {skill}
            </span>
          ))}
          {challenge.skills.length > 3 ? <span className="chip chip--muted">+{challenge.skills.length - 3}</span> : null}
        </div>
        <Button size="sm" variant={completed ? 'secondary' : 'subtle'} trailingIcon={ArrowRight} onClick={onOpen}>
          {completed ? 'Revisit' : hasDraft ? 'Resume' : 'Open'}
        </Button>
      </div>
    </article>
  )
}
