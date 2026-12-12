import { getChallenge } from './challenges'
import { evaluateSubmission } from '../lib/evaluate'

const DRAFT_TEXT = `def add_expense(expenses):
    description = input("What did you spend on? ")
    amount = float(input("Amount: "))
    category = input("Category: ")
    expenses.append({"description": description, "amount": amount, "category": category})

def total_spending(expenses):
    return sum(item["amount"] for item in expenses)

expenses = []
add_expense(expenses)
print("Total so far:", total_spending(expenses))
`

const dashboardDraftText = `For the attendance dashboard I built a React page with a table of students and their attendance. It uses state to store students and sessions, calculates percentage with present divided by total times 100, and flags students under 75 with a red badge. I added a search box to filter by name and a section filter.`

function submission(id, challengeId, text, daysAgo) {
  const challenge = getChallenge(challengeId)
  return {
    id,
    challengeId,
    text,
    submittedAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
    evaluation: evaluateSubmission(challenge, text),
  }
}

export function createSeedState() {
  const now = Date.now()
  const draftUpdated = new Date(now - 2 * 60 * 60 * 1000).toISOString()

  return {
    version: 1,
    profile: {
      name: 'Aarav Sharma',
      college: 'Vellore Institute of Technology',
      program: 'B.Tech Computer Science · 3rd year',
      joinedAt: new Date(now - 42 * 24 * 60 * 60 * 1000).toISOString(),
    },
    drafts: {
      'py-expense-tracker': {
        text: DRAFT_TEXT,
        startedAt: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: draftUpdated,
      },
    },
    submissions: [
      submission('sub-portfolio-demo', 'web-portfolio', getChallenge('web-portfolio').sampleSubmission, 4),
      submission('sub-pitch-demo', 'comm-project-pitch', getChallenge('comm-project-pitch').sampleSubmission, 11),
      submission('sub-attendance-demo', 'web-attendance-dashboard', dashboardDraftText, 19),
    ],
  }
}
