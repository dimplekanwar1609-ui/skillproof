import { Code2, LayoutDashboard, PenTool, MessagesSquare } from 'lucide-react'

export const categories = [
  {
    id: 'python',
    label: 'Python',
    short: 'Python',
    icon: Code2,
    tone: 'violet',
    blurb: 'Scripts, data handling and small tools that actually run.',
  },
  {
    id: 'web',
    label: 'Web Development',
    short: 'Web',
    icon: LayoutDashboard,
    tone: 'blue',
    blurb: 'Responsive, accessible interfaces built with real markup.',
  },
  {
    id: 'design',
    label: 'UI/UX Design',
    short: 'Design',
    icon: PenTool,
    tone: 'rose',
    blurb: 'Flows, wireframes and audits judged on reasoning, not polish alone.',
  },
  {
    id: 'communication',
    label: 'Communication & Problem Solving',
    short: 'Communication',
    icon: MessagesSquare,
    tone: 'amber',
    blurb: 'Explain a decision, pitch a fix, run a calm post-mortem.',
  },
]

export const difficulties = ['Beginner', 'Intermediate', 'Advanced']

export const difficultyTone = {
  Beginner: 'green',
  Intermediate: 'amber',
  Advanced: 'rose',
}

const expenseTrackerSample = `## How it works

The tracker stores every expense as a dictionary with a description, amount and category inside a single list. A small menu loop calls four functions: add_expense, list_expenses, total_spending and spending_by_category.

\`\`\`python
import json
from collections import defaultdict

DATA_FILE = "expenses.json"

def load_expenses():
    try:
        with open(DATA_FILE, "r") as handle:
            return json.load(handle)
    except (FileNotFoundError, json.JSONDecodeError):
        return []

def save_expenses(expenses):
    with open(DATA_FILE, "w") as handle:
        json.dump(expenses, handle, indent=2)

def add_expense(expenses):
    description = input("What did you spend on? ").strip()
    if not description:
        print("A description is required.")
        return

    raw_amount = input("Amount (in rupees): ").strip()
    try:
        amount = float(raw_amount)
    except ValueError:
        print("That is not a number, please try again.")
        return
    if amount <= 0:
        print("Amount must be greater than zero.")
        return

    category = input("Category (food, travel, books, other): ").strip().lower() or "other"
    expenses.append({"description": description, "amount": amount, "category": category})
    save_expenses(expenses)
    print(f"Added {description} for {amount:.2f}")

def total_spending(expenses):
    return sum(item["amount"] for item in expenses)

def spending_by_category(expenses):
    grouped = defaultdict(float)
    for item in expenses:
        grouped[item["category"]] += item["amount"]
    return dict(grouped)
\`\`\`

## Output

I tested the program with three expenses: mess card 1200 (food), bus pass 450 (travel), and a 0 amount. The zero amount was rejected with "Amount must be greater than zero." rather than crashing, which was the edge case I expected to break first. The final report printed a total of 1650.00 and a food/travel breakdown.

## Decisions and limitations

I validate the amount with try/except because input() always returns a string, so a non-numeric value would otherwise raise ValueError. I chose JSON over CSV because nested dictionaries round-trip without extra parsing.

One limitation: there is no way to delete a mistyped expense yet. Next step would be a delete_expense function keyed by index, plus a monthly filter.`

const portfolioSample = `## What I built

A single-page portfolio for a second-year design student. It has four semantic sections: header with navigation, hero, selected projects and contact. Each of the three project cards carries a real description, the tools used and the outcome.

## Structure

- \`<header>\` with a skip link and the primary navigation
- \`<main>\` with hero, projects and an about section
- Three \`<article>\` project cards using \`<figure>\` for the screenshots
- \`<footer>\` with a contact form and a mailto fallback

## Responsive behaviour

The layout is a CSS grid that goes from one column at 375px to three columns at 1024px. I tested at 375px, 768px and 1440px in the browser device toolbar and there is no horizontal scroll at any of those widths. Project images use width: 100% and aspect-ratio so nothing overflows.

## Accessibility

Navigation links have visible focus states, the mobile menu is a button with aria-expanded, and every image has descriptive alt text. Colour contrast for body copy is 7.4:1 and for the muted captions 4.8:1, both measured with the DevTools contrast checker.

## Limitations

The contact form is not wired to a backend, so submitting shows a message explaining that email is the fastest route. Next step would be a small form endpoint and a success state. I also did not test with a screen reader yet, so that is the first thing I would verify.`

const bookingSample = `## Current flow and where it breaks

Today a student opens the library portal, picks a date from a plain text field, guesses which floor has seats, then calls the front desk. I mapped this as five steps and found three friction points: the date field has no format hint, seat availability is invisible until you submit, and there is no confirmation until the next morning.

## Proposed flow

1. Choose a date from a seven-day strip that defaults to today
2. Pick a floor, with live seat counts shown on each floor tab
3. Tap a seat on a simplified floor map, with taken seats marked and disabled
4. Confirm the time slot, with a two-hour default and a clear change link
5. Confirmation screen with a QR code and an add-to-calendar action

## Mobile-first wireframes

I sketched the five screens at 375px first, then expanded to 1440px. On mobile the seat map becomes a list grouped by zone because a scaled floor plan is unreadable on a small screen. On desktop the map and the summary sit side by side.

## Error and accessibility states

Each step has an empty state, a loading skeleton and a recovery message for a seat that gets taken between selection and confirmation. All targets are at least 44px, the flow is fully keyboard operable, and status messages use aria-live so a screen reader announces a confirmed booking.

## Success metric

The metric I would watch is booking completion rate, with a target of 70% of started bookings completed within seven minutes, measured from event logs. A secondary metric is front desk calls per day, which should fall because availability is visible up front.`

const pitchSample = `## The problem

Second-year students miss scholarship deadlines because announcements are scattered across email, WhatsApp groups and three different notice boards. In a quick survey of 42 classmates, 31 said they had missed at least one deadline in the last year and 24 said they only found out after the window closed. That is not laziness, it is a distribution problem.

## The proposal

One weekly digest, owned by the student council, that collects every open opportunity into a single page and sends a short email every Monday at 8am. Each entry gets three fields only: what it is, who is eligible, and the hard deadline. Anything without a verified deadline does not ship.

## Feasibility

The council already has an email list and two volunteers who compile announcements. I would build the page as a static site so there is no server cost, and use a shared spreadsheet as the editorial queue. The first version can ship in three weeks with two hours of work per week.

## What I need

I am asking the council for a two-month pilot, one 30-minute slot in the weekly meeting, and permission to use the official mailing list. The success measure is simple: by week six, at least 60% of second-year students open the digest and the number of reported missed deadlines drops.

## Why this matters

A missed deadline costs a student a full year of funding. A weekly digest is a small, cheap intervention with a measurable outcome, which is why it is worth trying before building anything more ambitious.`

export const challenges = [
  {
    id: 'py-expense-tracker',
    title: 'Build a Student Expense Tracker',
    category: 'python',
    difficulty: 'Beginner',
    minutes: 75,
    isSample: true,
    summary:
      'Write a small Python tool that records expenses and calculates total spending for a student on a tight budget.',
    skills: ['Python fundamentals', 'Functions & data structures', 'Input validation', 'Data reporting'],
    scenario:
      'A hostel WhatsApp group keeps losing track of who spent what on shared groceries. The mess secretary wants a simple command-line tool any student can run, that records each expense and prints what the group has spent so far.',
    brief:
      'Build a Python program that lets a student add an expense (description, amount, category), list everything recorded, and calculate total spending. It has to survive bad input, because real users type "twelve" when you ask for a number.',
    requirements: [
      {
        id: 'r1',
        label: 'Record an expense with a description, amount and category',
        keywords: ['add_expense', 'add expense', 'description', 'amount', 'category'],
      },
      {
        id: 'r2',
        label: 'List every recorded expense',
        keywords: ['list_expense', 'list expense', 'list_expenses', 'show', 'display', 'print', 'view'],
      },
      {
        id: 'r3',
        label: 'Calculate and display total spending',
        keywords: ['total', 'sum(', 'sum of', 'calculate', 'total_spending'],
      },
      {
        id: 'r4',
        label: 'Handle invalid input without crashing',
        keywords: ['invalid', 'validate', 'validation', 'try', 'except', 'error', 'negative', 'not a number'],
      },
      {
        id: 'r5',
        label: 'Report spending grouped by category',
        keywords: ['by category', 'per category', 'breakdown', 'group', 'defaultdict', 'dict('],
      },
    ],
    domainTerms: ['python', 'def ', 'float', 'input(', 'dict', 'list', 'loop', 'function', 'return'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Walk through how your solution works',
        keywords: ['works', 'function', 'step', 'first', 'then', 'flow', 'loop'],
      },
      {
        id: 'results',
        label: 'Show output or evidence that it runs',
        keywords: ['output', 'printed', 'printed a total', 'result', 'returns', 'example run', 'tested'],
      },
      {
        id: 'limitations',
        label: 'Name one limitation and a next step',
        keywords: ['limitation', 'next step', 'next', 'improve', 'future', 'would add', 'tradeoff'],
      },
    ],
    rubricNotes: {
      correctness: 'Does the program actually record, list and total expenses, and does the code hold together?',
      completeness: 'Are all five requirements addressed, with enough detail to run it yourself?',
      problemSolving: 'Does it defend against bad input, show that it was tested, and explain decisions?',
      clarity: 'Can a reader follow the code and the explanation without asking questions?',
    },
    sampleSubmission: expenseTrackerSample,
    tips: [
      'Paste the full script, not a screenshot of it.',
      'Include one example run so the reader can see real output.',
      'Mention the input you tested that you expected to break.',
    ],
  },
  {
    id: 'py-grade-analyzer',
    title: 'Analyze a Study Group’s Quiz Results',
    category: 'python',
    difficulty: 'Intermediate',
    minutes: 90,
    summary:
      'Turn a messy set of quiz scores into a report that tells a study group exactly which topic to revise next.',
    skills: ['Python data analysis', 'Statistics basics', 'Data cleaning', 'Reporting'],
    scenario:
      'A study group of six students takes a weekly quiz across four topics. The scores live in a spreadsheet that half the group forgets to fill in. The group lead needs a repeatable script instead of a manual count every Sunday night.',
    brief:
      'Write a Python script that reads quiz scores, computes per-student and per-topic averages, flags the weakest topic, and prints a short report a human can act on. Missing scores must not break the analysis.',
    requirements: [
      {
        id: 'r1',
        label: 'Load scores from a data structure or file',
        keywords: ['json', 'csv', 'open(', 'scores', 'data', 'dict'],
      },
      {
        id: 'r2',
        label: 'Compute an average per student and per topic',
        keywords: ['average', 'mean', 'per student', 'per topic', 'sum(', '/ len'],
      },
      {
        id: 'r3',
        label: 'Identify the weakest topic with a recommendation',
        keywords: ['weakest', 'lowest', 'recommend', 'suggest', 'revise', 'focus'],
      },
      {
        id: 'r4',
        label: 'Handle missing or blank scores',
        keywords: ['missing', 'blank', 'none', 'skip', 'empty', 'try', 'except'],
      },
      {
        id: 'r5',
        label: 'Print a readable report',
        keywords: ['print', 'report', 'format', 'f-string', 'table', 'output'],
      },
    ],
    domainTerms: ['python', 'def ', 'for ', 'dict', 'list', 'average', 'float', 'return'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Explain your data flow and functions',
        keywords: ['function', 'works', 'first', 'then', 'step', 'flow'],
      },
      {
        id: 'results',
        label: 'Include the printed report from a real run',
        keywords: ['output', 'printed', 'report', 'result', 'tested'],
      },
      {
        id: 'limitations',
        label: 'Note a limitation or a next improvement',
        keywords: ['limitation', 'next', 'improve', 'future', 'would add'],
      },
    ],
    rubricNotes: {
      correctness: 'Are the averages and the weakest-topic call actually computed correctly?',
      completeness: 'Does the script cover loading, analysis, edge cases and a readable report?',
      problemSolving: 'How does it cope with missing data, and does it justify the recommendation?',
      clarity: 'Is the output something a study group could read once and act on?',
    },
    tips: [
      'Include the small sample dataset you tested with.',
      'Say how a blank cell is treated: skipped, zero, or excluded.',
      'One recommendation is stronger than a list of five.',
    ],
  },
  {
    id: 'web-portfolio',
    title: 'Ship a Responsive Portfolio Page',
    category: 'web',
    difficulty: 'Beginner',
    minutes: 90,
    summary:
      'Build a one-page portfolio that survives a 375px phone, a keyboard-only user and a slow connection.',
    skills: ['Semantic HTML', 'Responsive CSS', 'Accessibility', 'Content structure'],
    scenario:
      'A recruiter gives every applicant the same instruction: send one link. You have one page to prove you can build and structure a real interface, not just talk about one.',
    brief:
      'Create a single-page portfolio with a hero, at least three project cards and a contact route. It must be readable at 375px and 1440px, navigable with a keyboard, and honest about what is not finished.',
    requirements: [
      {
        id: 'r1',
        label: 'Use semantic landmark sections (header, main, footer)',
        keywords: ['header', 'main', 'footer', 'section', 'semantic', 'nav'],
      },
      {
        id: 'r2',
        label: 'Show at least three projects with real descriptions',
        keywords: ['project', 'three', 'card', 'case study', 'built'],
      },
      {
        id: 'r3',
        label: 'Be responsive at 375px and 1440px',
        keywords: ['responsive', '375', '1440', 'media query', 'grid', 'flex', 'mobile'],
      },
      {
        id: 'r4',
        label: 'Meet basic accessibility: focus states, alt text, contrast',
        keywords: ['accessib', 'focus', 'alt text', 'contrast', 'aria', 'keyboard'],
      },
      {
        id: 'r5',
        label: 'Provide a working contact route',
        keywords: ['contact', 'mailto', 'form', 'email', 'link'],
      },
    ],
    domainTerms: ['html', 'css', 'div', 'class', 'grid', 'flexbox', 'media', 'alt'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Describe the structure and layout decisions',
        keywords: ['structure', 'layout', 'section', 'grid', 'first', 'then'],
      },
      {
        id: 'results',
        label: 'Share the URL or the code, plus what you checked',
        keywords: ['url', 'link', 'tested', 'checked', 'screenshot', 'deployed', 'output'],
      },
      {
        id: 'limitations',
        label: 'State a limitation and the next fix',
        keywords: ['limitation', 'next', 'not wired', 'would', 'future', 'improve'],
      },
    ],
    rubricNotes: {
      correctness: 'Is the markup semantic and does the layout actually hold at both widths?',
      completeness: 'Are all five requirements present, including contact and three projects?',
      problemSolving: 'Did you test breakpoints and accessibility, or just assume they work?',
      clarity: 'Is the write-up structured so a reviewer can verify each claim quickly?',
    },
    sampleSubmission: portfolioSample,
    tips: [
      'Describe what you checked, not what you hope is true.',
      'Paste key markup or CSS if there is no live URL.',
      'Naming one real limitation reads as senior, not weak.',
    ],
  },
  {
    id: 'web-attendance-dashboard',
    title: 'Build a Class Attendance Dashboard',
    category: 'web',
    difficulty: 'Intermediate',
    minutes: 120,
    summary:
      'Give a class representative a dashboard that flags students below the 75% attendance rule before it is too late.',
    skills: ['Data modelling', 'Component design', 'State management', 'Data visualisation'],
    scenario:
      'Your department detains students below 75% attendance. The class representative tracks this in a notebook and only notices in the last week of term, when nothing can be fixed.',
    brief:
      'Build an interface that stores students and sessions, computes each student’s attendance percentage, flags anyone below 75%, and lets the rep filter by section. Include an empty state for a class with no sessions yet.',
    requirements: [
      {
        id: 'r1',
        label: 'Model students and attendance sessions in data',
        keywords: ['student', 'session', 'data', 'array', 'object', 'state'],
      },
      {
        id: 'r2',
        label: 'Compute attendance percentage per student',
        keywords: ['percent', 'percentage', 'calculate', 'present', 'total', 'ratio'],
      },
      {
        id: 'r3',
        label: 'Flag students below 75%',
        keywords: ['75', 'below', 'at risk', 'flag', 'threshold', 'warning'],
      },
      {
        id: 'r4',
        label: 'Provide filtering or search',
        keywords: ['filter', 'search', 'section', 'sort', 'input'],
      },
      {
        id: 'r5',
        label: 'Handle the empty state',
        keywords: ['empty', 'no sessions', 'no data', 'placeholder', 'message'],
      },
    ],
    domainTerms: ['component', 'state', 'props', 'array', 'map(', 'filter', 'css', 'javascript'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Explain the data model and the percentage logic',
        keywords: ['model', 'data', 'function', 'calculate', 'then', 'state'],
      },
      {
        id: 'results',
        label: 'Show a run with real or seeded numbers',
        keywords: ['output', 'screenshot', 'tested', 'result', 'example', 'seeded'],
      },
      {
        id: 'limitations',
        label: 'Name a limitation and a next step',
        keywords: ['limitation', 'next', 'improve', 'would add', 'future'],
      },
    ],
    rubricNotes: {
      correctness: 'Does the percentage maths and the 75% flag match the rule exactly?',
      completeness: 'Are data model, computation, flag, filter and empty state all present?',
      problemSolving: 'What happens with zero sessions, a mid-term join, or a missing student?',
      clarity: 'Can the rep understand the dashboard without a walkthrough call?',
    },
    tips: [
      'State the exact formula you used.',
      'Show one student above and one below the threshold.',
      'An empty state is part of the feature, not a nice-to-have.',
    ],
  },
  {
    id: 'design-booking-flow',
    title: 'Redesign the Library Seat Booking Flow',
    category: 'design',
    difficulty: 'Intermediate',
    minutes: 100,
    summary:
      'Cut a five-step, confusing seat booking process down to something a student can finish on a phone in under a minute.',
    skills: ['User flow mapping', 'Wireframing', 'Accessibility thinking', 'Product reasoning'],
    scenario:
      'The campus library still books seats through a dated portal that hides availability until the final step. Students give up and walk over to check in person, then find every seat taken.',
    brief:
      'Map the current flow, identify the friction, and design a mobile-first replacement in four or five steps. Describe the screens, the error states and the metric you would use to prove the redesign worked.',
    requirements: [
      {
        id: 'r1',
        label: 'Map the current flow and name specific friction points',
        keywords: ['current', 'flow', 'friction', 'today', 'existing', 'pain'],
      },
      {
        id: 'r2',
        label: 'Propose a four or five step flow',
        keywords: ['step', 'flow', 'screen', 'propose', 'redesign', '1.', '2.'],
      },
      {
        id: 'r3',
        label: 'Describe mobile-first wireframes screen by screen',
        keywords: ['wireframe', 'mobile', 'screen', '375', 'layout', 'sketch'],
      },
      {
        id: 'r4',
        label: 'Cover error states and accessibility',
        keywords: ['error', 'empty', 'loading', 'accessib', 'keyboard', 'aria', 'contrast'],
      },
      {
        id: 'r5',
        label: 'Define a measurable success metric',
        keywords: ['metric', 'measure', 'success', 'rate', 'target', 'kpi'],
      },
    ],
    domainTerms: ['wireframe', 'flow', 'user', 'screen', 'mobile', 'state', 'metric', 'prototype'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Walk through each step of the new flow',
        keywords: ['step', 'first', 'then', 'screen', 'flow'],
      },
      {
        id: 'results',
        label: 'Reference your wireframes or artefacts',
        keywords: ['wireframe', 'sketch', 'figma', 'image', 'attached', 'screen'],
      },
      {
        id: 'limitations',
        label: 'Note what you would test with real students',
        keywords: ['test', 'limitation', 'next', 'research', 'would', 'assumption'],
      },
    ],
    rubricNotes: {
      correctness: 'Does the proposed flow actually solve the friction you identified?',
      completeness: 'Are the flow, screens, error states, accessibility and metric all covered?',
      problemSolving: 'Do you reason about edge cases like a seat taken mid-booking?',
      clarity: 'Could a developer build from your description without a meeting?',
    },
    sampleSubmission: bookingSample,
    tips: [
      'Name the friction before you propose the fix.',
      'Say what happens when the booking fails.',
      'A metric with a number beats "improve experience".',
    ],
  },
  {
    id: 'design-accessibility-audit',
    title: 'Run an Accessibility Audit on a Campus Portal',
    category: 'design',
    difficulty: 'Advanced',
    minutes: 120,
    summary:
      'Audit a real page you use every week, document what blocks people, and rank the fixes by impact.',
    skills: ['WCAG knowledge', 'Heuristic evaluation', 'Evidence gathering', 'Prioritisation'],
    scenario:
      'Your college results portal fails a keyboard-only student every semester. Nobody has documented it, so the vendor keeps saying the portal is fine.',
    brief:
      'Pick one real campus page and audit it against WCAG 2.2 AA. Document at least six findings with severity, reproduction steps and a recommended fix, then rank them by impact versus effort.',
    requirements: [
      {
        id: 'r1',
        label: 'Reference specific WCAG criteria',
        keywords: ['wcag', 'criterion', 'aa', 'contrast', '1.4.3', '2.1.1', 'guideline'],
      },
      {
        id: 'r2',
        label: 'Document at least six findings with severity',
        keywords: ['finding', 'severity', 'high', 'medium', 'low', 'critical', 'issue'],
      },
      {
        id: 'r3',
        label: 'Give reproduction steps for each finding',
        keywords: ['reproduce', 'step', 'navigate', 'tab', 'screenshot', 'how to'],
      },
      {
        id: 'r4',
        label: 'Recommend a concrete fix per finding',
        keywords: ['fix', 'recommend', 'should', 'change', 'add', 'label'],
      },
      {
        id: 'r5',
        label: 'Prioritise the work by impact and effort',
        keywords: ['priority', 'impact', 'effort', 'first', 'rank', 'matrix'],
      },
    ],
    domainTerms: ['aria', 'keyboard', 'screen reader', 'contrast', 'focus', 'html', 'alt'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'State your method and the pages you tested',
        keywords: ['method', 'tested', 'tool', 'audit', 'page', 'scope'],
      },
      {
        id: 'results',
        label: 'Include evidence for the findings',
        keywords: ['screenshot', 'evidence', 'recorded', 'output', 'found'],
      },
      {
        id: 'limitations',
        label: 'Be explicit about what you could not test',
        keywords: ['could not', 'limitation', 'next', 'not tested', 'assumption'],
      },
    ],
    rubricNotes: {
      correctness: 'Are the findings real and correctly tied to WCAG criteria?',
      completeness: 'Six findings, evidence, fixes and prioritisation all present?',
      problemSolving: 'Does the prioritisation make sense for a small campus team?',
      clarity: 'Could a developer reproduce each issue from your steps alone?',
    },
    tips: [
      'Quote the exact element and text you are flagging.',
      'Separate what you measured from what you assumed.',
      'Six solid findings beat twenty vague ones.',
    ],
  },
  {
    id: 'comm-project-pitch',
    title: 'Pitch a Fix for a Campus Problem',
    category: 'communication',
    difficulty: 'Beginner',
    minutes: 60,
    summary:
      'Turn a complaint everyone shares into a one-page proposal with evidence, a cost and a clear ask.',
    skills: ['Problem framing', 'Evidence gathering', 'Persuasive writing', 'Feasibility judgement'],
    scenario:
      'The student council has forty-five minutes and twelve proposals to hear. Yours is one of them, and the room is already tired of hearing that something is "a big problem".',
    brief:
      'Write a 300–400 word pitch for a campus problem you have actually observed. Define who is affected, show evidence, propose one specific intervention, state the cost, and end with a concrete ask.',
    requirements: [
      {
        id: 'r1',
        label: 'Name the problem and exactly who is affected',
        keywords: ['problem', 'student', 'affected', 'who', 'second-year', 'class'],
      },
      {
        id: 'r2',
        label: 'Support it with evidence or a number',
        keywords: ['survey', 'data', 'percent', '%', 'responded', 'found', 'evidence'],
      },
      {
        id: 'r3',
        label: 'Propose one specific, feasible intervention',
        keywords: ['proposal', 'propose', 'would', 'solution', 'pilot', 'digest', 'build'],
      },
      {
        id: 'r4',
        label: 'State the resources or cost',
        keywords: ['cost', 'budget', 'volunteer', 'resource', 'hours', 'free', 'need'],
      },
      {
        id: 'r5',
        label: 'End with a concrete ask and next step',
        keywords: ['ask', 'request', 'pilot', 'next step', 'approve', 'permission'],
      },
    ],
    domainTerms: ['evidence', 'survey', 'proposal', 'pilot', 'metric', 'impact', 'cost'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Keep one clear line of argument',
        keywords: ['because', 'therefore', 'so that', 'which means', 'reason'],
      },
      {
        id: 'results',
        label: 'Include the evidence you collected',
        keywords: ['survey', 'interview', 'data', 'count', 'responded', 'measured'],
      },
      {
        id: 'limitations',
        label: 'Acknowledge the risk or the alternative',
        keywords: ['risk', 'limitation', 'alternative', 'if', 'might not', 'concern'],
      },
    ],
    rubricNotes: {
      correctness: 'Is the problem real and does the proposal actually address it?',
      completeness: 'Problem, evidence, proposal, cost and ask all present?',
      problemSolving: 'Is the intervention feasible for a student team with no budget?',
      clarity: 'Can a tired reader repeat your ask after one read?',
    },
    sampleSubmission: pitchSample,
    tips: [
      'One problem, one proposal. Not a wishlist.',
      'Use the number you actually measured.',
      'Say what you want in the last line, plainly.',
    ],
  },
  {
    id: 'comm-incident-debrief',
    title: 'Run a Blameless Post-Mortem',
    category: 'communication',
    difficulty: 'Intermediate',
    minutes: 75,
    summary:
      'A group project missed its demo. Write the post-mortem that fixes the process instead of blaming a person.',
    skills: ['Incident analysis', 'Blameless communication', 'Action planning', 'Written clarity'],
    scenario:
      'Your four-person project team missed the submission by nine hours. The demo went badly and the group chat is now a list of accusations. Your tutor asks for a post-mortem before the resubmission.',
    brief:
      'Write a blameless post-mortem: a timeline of what happened, the contributing causes, what went well, and three action items with an owner and a deadline. No individual may be named as the cause.',
    requirements: [
      {
        id: 'r1',
        label: 'Provide a factual timeline',
        keywords: ['timeline', 'monday', 'tuesday', 'hours', 'then', 'at ', 'date'],
      },
      {
        id: 'r2',
        label: 'Identify contributing causes, not culprits',
        keywords: ['cause', 'contributing', 'because', 'process', 'assumption', 'no single'],
      },
      {
        id: 'r3',
        label: 'Name what went well',
        keywords: ['went well', 'strength', 'worked', 'positive', 'good'],
      },
      {
        id: 'r4',
        label: 'Assign action items with owners and dates',
        keywords: ['action', 'owner', 'deadline', 'by ', 'responsible', 'will'],
      },
      {
        id: 'r5',
        label: 'Describe how the team will communicate next time',
        keywords: ['communicat', 'check-in', 'standup', 'channel', 'escalat', 'update'],
      },
    ],
    domainTerms: ['post-mortem', 'timeline', 'root cause', 'action item', 'owner', 'process'],
    submissionGuide: [
      {
        id: 'walkthrough',
        label: 'Keep the tone factual and specific',
        keywords: ['because', 'which', 'then', 'fact', 'specific'],
      },
      {
        id: 'results',
        label: 'Reference the actual deliverable or demo',
        keywords: ['demo', 'submission', 'deliverable', 'build', 'presentation'],
      },
      {
        id: 'limitations',
        label: 'State what remains unknown',
        keywords: ['unknown', 'unclear', 'limitation', 'not sure', 'next'],
      },
    ],
    rubricNotes: {
      correctness: 'Are the causes plausible and supported by the timeline?',
      completeness: 'Timeline, causes, positives, actions and comms plan all present?',
      problemSolving: 'Do the action items prevent a repeat rather than restate the problem?',
      clarity: 'Is it calm, specific and free of blame?',
    },
    tips: [
      'Use times and artefacts, not adjectives.',
      'An action item without an owner is a wish.',
      'Blameless does not mean consequence-free; it means process-focused.',
    ],
  },
]

export const challengeMap = new Map(challenges.map((challenge) => [challenge.id, challenge]))

export function getChallenge(id) {
  return challengeMap.get(id) ?? null
}

export function getCategory(id) {
  return categories.find((category) => category.id === id) ?? null
}

export function challengeCountByCategory(categoryId) {
  return challenges.filter((challenge) => challenge.category === categoryId).length
}
