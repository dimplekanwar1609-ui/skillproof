import { Compass } from 'lucide-react'
import AppShell from './components/AppShell'
import { Button, Card, EmptyState } from './components/ui'
import { useRouter } from './lib/useRouter'
import AppProvider from './state/AppProvider'
import Dashboard from './pages/Dashboard'
import Library from './pages/Library'
import Workspace from './pages/Workspace'
import Evaluation from './pages/Evaluation'
import ProofCardPage from './pages/ProofCard'
import Profile from './pages/Profile'
import './App.css'

function NotFound({ navigate }) {
  return (
    <Card>
      <EmptyState
        icon={Compass}
        title="That page does not exist"
        description="The link may be out of date. Head back to the dashboard or browse the challenge library."
        action={
          <div className="empty__buttons">
            <Button variant="secondary" onClick={() => navigate('/')}>
              Dashboard
            </Button>
            <Button onClick={() => navigate('/library')}>Challenge library</Button>
          </div>
        }
      />
    </Card>
  )
}

function RoutedApp() {
  const { path, segments, navigate } = useRouter()
  let page = <NotFound navigate={navigate} />

  if (segments.length === 0) {
    page = <Dashboard navigate={navigate} />
  } else if (segments[0] === 'library') {
    page = <Library navigate={navigate} />
  } else if (segments[0] === 'challenge' && segments[1]) {
    page = <Workspace challengeId={segments[1]} navigate={navigate} />
  } else if (segments[0] === 'evaluation' && segments[1]) {
    page = <Evaluation submissionId={segments[1]} navigate={navigate} />
  } else if (segments[0] === 'proof' && segments[1]) {
    page = <ProofCardPage submissionId={segments[1]} navigate={navigate} />
  } else if (segments[0] === 'profile') {
    page = <Profile navigate={navigate} />
  }

  return (
    <AppShell route={{ path, segments }} navigate={navigate}>
      {page}
    </AppShell>
  )
}

export default function App() {
  return (
    <AppProvider>
      <RoutedApp />
    </AppProvider>
  )
}
