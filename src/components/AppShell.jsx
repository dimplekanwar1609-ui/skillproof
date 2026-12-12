import { useState } from 'react'
import {
  ChevronRight,
  LayoutDashboard,
  LibraryBig,
  Menu,
  Play,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { useApp } from '../state/appContext'
import { challenges, getChallenge } from '../data/challenges'
import { Avatar, Button } from './ui'
import { cx } from '../lib/utils'
import Toast from './Toast'

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    isActive: (segments) => segments.length === 0,
    count: null,
  },
  {
    to: '/library',
    label: 'Challenge Library',
    icon: LibraryBig,
    isActive: (segments) => ['library', 'challenge'].includes(segments[0]),
    count: challenges.length,
  },
  {
    to: '/profile',
    label: 'Profile & Evidence',
    icon: UserRound,
    isActive: (segments) => ['profile'].includes(segments[0]),
    count: null,
  },
]

function Brand({ onClick }) {
  return (
    <button type="button" className="brand" onClick={onClick} aria-label="SkillProof home">
      <span className="brand-mark">
        <ShieldCheck size={20} aria-hidden="true" />
      </span>
      <span>
        <span className="brand-name">SkillProof</span>
        <span className="brand-tag">Prove, don’t claim</span>
      </span>
    </button>
  )
}

function NavList({ segments, submissionsCount, draftsCount, onNavigate }) {
  return (
    <nav className="nav-group" aria-label="Main navigation">
      <span className="nav-label">Workspace</span>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const active = item.isActive(segments)
        const count = item.to === '/profile' ? submissionsCount : item.count
        return (
          <button
            key={item.to}
            type="button"
            className={cx('nav-item', active && 'is-active')}
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.to)}
          >
            <Icon aria-hidden="true" />
            <span>{item.label}</span>
            {count ? <span className="nav-count">{count}</span> : null}
          </button>
        )
      })}
      {draftsCount > 0 ? (
        <span className="nav-hint">
          <Sparkles size={13} aria-hidden="true" />
          {draftsCount} draft{draftsCount === 1 ? '' : 's'} saved locally
        </span>
      ) : null}
    </nav>
  )
}

function UserButton({ profile, onNavigate }) {
  return (
    <button type="button" className="sidebar-user" onClick={() => onNavigate('/profile')}>
      <Avatar name={profile.name} size="sm" />
      <span className="sidebar-user-meta">
        <span className="sidebar-user-name">{profile.name}</span>
        <span className="sidebar-user-sub">View profile</span>
      </span>
      <ChevronRight size={15} aria-hidden="true" />
    </button>
  )
}

function Breadcrumbs({ segments }) {
  const crumbs = [{ label: 'Dashboard', to: '/' }]

  if (segments[0] === 'library') {
    crumbs.push({ label: 'Challenge Library', to: '/library' })
  } else if (segments[0] === 'challenge') {
    const challenge = getChallenge(segments[1])
    crumbs.push({ label: 'Challenge Library', to: '/library' })
    crumbs.push({ label: challenge ? challenge.title : 'Challenge', to: null })
  } else if (segments[0] === 'evaluation') {
    crumbs.push({ label: 'Evaluation', to: null })
  } else if (segments[0] === 'proof') {
    crumbs.push({ label: 'Proof Card', to: null })
  } else if (segments[0] === 'profile') {
    crumbs.push({ label: 'Profile', to: null })
  }

  return (
    <div className="topbar-crumbs">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1
        return (
          <span key={`${crumb.label}-${index}`} className="crumb">
            {index > 0 ? <ChevronRight size={13} className="crumb-sep" aria-hidden="true" /> : null}
            {last || !crumb.to ? <strong>{crumb.label}</strong> : <a href={`#${crumb.to}`}>{crumb.label}</a>}
          </span>
        )
      })}
    </div>
  )
}

export default function AppShell({ route, navigate, children }) {
  const { profile, submissions, drafts } = useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const go = (to) => {
    setDrawerOpen(false)
    navigate(to)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar print-hide">
        <Brand onClick={() => go('/')} />
        <NavList
          segments={route.segments}
          submissionsCount={submissions.length}
          draftsCount={Object.keys(drafts).length}
          onNavigate={go}
        />
        <div className="sidebar-spacer" />
        <div className="sidebar-card">
          <span className="sidebar-card-title">
            <ShieldCheck size={14} aria-hidden="true" />
            Transparent by design
          </span>
          <p>Every point comes from a published check. No black-box AI scores, ever.</p>
        </div>
        <UserButton profile={profile} onNavigate={go} />
      </aside>

      <div className="main-column">
        <header className="topbar print-hide">
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <Menu size={18} aria-hidden="true" />
          </button>
          <button type="button" className="topbar-mobile-brand" onClick={() => go('/')} aria-label="SkillProof home">
            <span className="brand-mark brand-mark--sm">
              <ShieldCheck size={16} aria-hidden="true" />
            </span>
            <span className="brand-name">SkillProof</span>
          </button>
          <Breadcrumbs segments={route.segments} />
          <div className="topbar-actions">
            <Button
              size="sm"
              variant="primary"
              icon={Play}
              className="topbar-cta"
              onClick={() => go('/library')}
            >
              Start a challenge
            </Button>
          </div>
        </header>

        <main className="content" id="main-content" key={route.path}>
          {children}
        </main>

        <footer className="app-footer print-hide">
          <strong>SkillProof</strong>
          <span>Practical challenges, transparent rubrics, shareable proof.</span>
          <span>Built for the Student Life &amp; Learning hackathon.</span>
          <span>Your progress is stored in this browser only.</span>
        </footer>
      </div>

      {drawerOpen ? (
        <div className="drawer-layer print-hide">
          <div className="drawer-scrim" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="drawer__head">
              <Brand onClick={() => go('/')} />
              <button type="button" className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <NavList
              segments={route.segments}
              submissionsCount={submissions.length}
              draftsCount={Object.keys(drafts).length}
              onNavigate={go}
            />
            <div className="sidebar-spacer" />
            <Button block variant="secondary" icon={Play} onClick={() => go('/library')}>
              Start a challenge
            </Button>
            <UserButton profile={profile} onNavigate={go} />
          </div>
        </div>
      ) : null}

      <Toast />
    </div>
  )
}
