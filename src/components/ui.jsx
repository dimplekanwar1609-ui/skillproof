import { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import { cx, initials } from '../lib/utils'

const BUTTON_VARIANTS = {
  primary: 'btn--primary',
  secondary: 'btn--secondary',
  ghost: 'btn--ghost',
  subtle: 'btn--subtle',
  danger: 'btn--danger',
  light: 'btn--light',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  trailingIcon: TrailingIcon,
  block = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={cx('btn', BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary, `btn--${size}`, block && 'btn--block', className)}
      {...rest}
    >
      {Icon ? <Icon className="btn__icon" aria-hidden="true" /> : null}
      <span>{children}</span>
      {TrailingIcon ? <TrailingIcon className="btn__icon" aria-hidden="true" /> : null}
    </button>
  )
}

export function ArrowButton(props) {
  return <Button trailingIcon={ArrowRight} {...props} />
}

export function Badge({ tone = 'slate', icon: Icon, className = '', children }) {
  return (
    <span className={cx('badge', `badge--${tone}`, className)}>
      {Icon ? <Icon className="badge__icon" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

export function Card({ as: Tag = 'div', pad = true, hover = false, className = '', children, ...rest }) {
  return (
    <Tag className={cx('card', pad && 'card--pad', hover && 'card--hover', className)} {...rest}>
      {children}
    </Tag>
  )
}

export function IconTile({ icon: Icon, tone = 'violet', size = 'md' }) {
  return (
    <span className={cx('icon-tile', `icon-tile--${tone}`, `icon-tile--${size}`)}>
      <Icon aria-hidden="true" />
    </span>
  )
}

export function Avatar({ name, size = 'md' }) {
  return (
    <span className={cx('avatar', `avatar--${size}`)} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

export function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="page-header__title">{title}</h1>
        {description ? <p className="page-header__desc">{description}</p> : null}
        {children}
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  )
}

export function SectionHeading({ title, description, action, icon: Icon }) {
  return (
    <div className="section-head">
      <div className="section-head__text">
        <h2 className="section-head__title">
          {Icon ? <Icon className="section-head__icon" aria-hidden="true" /> : null}
          {title}
        </h2>
        {description ? <p className="section-head__desc">{description}</p> : null}
      </div>
      {action ? <div className="section-head__action">{action}</div> : null}
    </div>
  )
}

export function ProgressRing({ value = 0, size = 148, stroke = 11, label = 'score', caption, variant = 'default' }) {
  const gradientId = `ring-${useId().replace(/[:]/g, '')}`
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className={cx('ring', variant === 'inverse' && 'ring--inverse')} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${label}: ${clamped} out of 100`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="55%" stopColor="#5b4bdc" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <circle className="ring__track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className="ring__progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="ring__center">
        <span className="ring__value">{clamped}</span>
        <span className="ring__label">{label}</span>
        {caption ? <span className="ring__caption">{caption}</span> : null}
      </div>
    </div>
  )
}

export function ScoreBar({ label, value, max = 25, tone = 'violet', caption }) {
  const percent = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  return (
    <div className="scorebar">
      <div className="scorebar__head">
        <span className="scorebar__label">{label}</span>
        <span className="scorebar__value">
          <strong>{value}</strong>
          <span>/{max}</span>
        </span>
      </div>
      <div
        className="scorebar__track"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <span className={cx('scorebar__fill', `scorebar__fill--${tone}`)} style={{ width: `${percent}%` }} />
      </div>
      {caption ? <p className="scorebar__caption">{caption}</p> : null}
    </div>
  )
}

export function StatCard({ icon: Icon, tone = 'violet', label, value, hint }) {
  return (
    <div className="stat">
      <div className="stat__top">
        <IconTile icon={Icon} tone={tone} size="sm" />
        <span className="stat__label">{label}</span>
      </div>
      <span className="stat__value">{value}</span>
      {hint ? <span className="stat__hint">{hint}</span> : null}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty">
      {Icon ? (
        <span className="empty__icon">
          <Icon aria-hidden="true" />
        </span>
      ) : null}
      <h3 className="empty__title">{title}</h3>
      {description ? <p className="empty__desc">{description}</p> : null}
      {action ? <div className="empty__action">{action}</div> : null}
    </div>
  )
}
