import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import {
  Activity, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp,
  Clock3, Command, Download, FileText, Filter, LayoutDashboard, Lightbulb,
  ListChecks, LoaderCircle, LockKeyhole, Menu, MessageSquareText, Moon,
  MoreHorizontal, Plus, Search, Send, Settings2, ShieldCheck, Sparkles,
  Sun, Target, Upload, Users, X, Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { format, formatDistanceToNow, subMonths } from 'date-fns'
import { openDB } from 'idb'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  deleteRecord, exportDatabase, getRecords, importDatabase, saveRecord, seedDatabase,
} from './lib/database'
import { calculateCareerMetrics } from './lib/metrics'
import type { Application, Interview, JournalEntry, Recruiter, Resume, Theme } from './types'
import { APPLICATION_STAGES, CAREER_SKILLS } from './data'
import './App.css'

const ActivityChart = lazy(() => import('./components/activity-chart'))
const FunnelChart = lazy(() => import('./components/funnel-chart'))

type PageId = 'overview' | 'opportunities' | 'copilot' | 'resumes' | 'interviews' | 'recruiters' | 'analytics' | 'journal' | 'settings'
type NavItem = { id: PageId; label: string; icon: LucideIcon }

const navigation: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'opportunities', label: 'Opportunity board', icon: BriefcaseBusiness },
  { id: 'copilot', label: 'Career copilot', icon: Sparkles },
  { id: 'resumes', label: 'Resume library', icon: FileText },
  { id: 'interviews', label: 'Interview studio', icon: MessageSquareText },
  { id: 'recruiters', label: 'Recruiter network', icon: Users },
  { id: 'analytics', label: 'Career analytics', icon: Activity },
  { id: 'journal', label: 'Career journal', icon: ListChecks },
  { id: 'settings', label: 'Settings & privacy', icon: Settings2 },
]

const formSchema = z.object({
  title: z.string().trim().min(2, 'Enter a role title'),
  company: z.string().trim().min(2, 'Enter a company'),
  location: z.string().trim().min(2, 'Enter a location'),
  status: z.enum(APPLICATION_STAGES),
  fit: z.coerce.number().int().min(0).max(100),
})
type ApplicationForm = z.infer<typeof formSchema>
type ApplicationFormInput = z.input<typeof formSchema>

const interviewQuestions = [
  'Walk me through how you would design a reliable end-to-end test strategy for a critical user journey.',
  'How do you decide what belongs in an API test versus a UI test?',
  'Tell me about a flaky test you investigated. How did you find the root cause?',
  'How would you make a Playwright suite faster without reducing confidence?',
  'Describe a time you helped a team improve its approach to quality.',
]

const titleFor: Record<PageId, string> = {
  overview: 'Your career, in focus',
  opportunities: 'Opportunity board',
  copilot: 'Career copilot',
  resumes: 'Resume library',
  interviews: 'Interview studio',
  recruiters: 'Recruiter network',
  analytics: 'Career analytics',
  journal: 'Career journal',
  settings: 'Settings & privacy',
}

function makeId() {
  return crypto.randomUUID()
}

function relativeDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

function isApplicationStage(value: string): value is Application['status'] {
  return APPLICATION_STAGES.some((stage) => stage === value)
}

function App() {
  const [page, setPage] = useState<PageId>('overview')
  const [applications, setApplications] = useState<Application[]>([])
  const [resumes, setResumes] = useState<Resume[]>([])
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [recruiters, setRecruiters] = useState<Recruiter[]>([])
  const [journal, setJournal] = useState<JournalEntry[]>([])
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('nexus-theme') as Theme) || 'light')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [assistantQuery, setAssistantQuery] = useState('')
  const [assistantAnswer, setAssistantAnswer] = useState<{ text: string; sources: Application[] } | null>(null)
  const [activeInterview, setActiveInterview] = useState<Interview | null>(null)
  const [journalDraft, setJournalDraft] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ApplicationFormInput, unknown, ApplicationForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: '', company: '', location: 'Remote', status: 'Saved', fit: 70 },
  })

  useEffect(() => {
    let active = true
    async function load() {
      try {
        await seedDatabase()
        const [jobs, savedResumes, savedInterviews, savedRecruiters, savedJournal] = await Promise.all([
          getRecords('applications'), getRecords('resumes'), getRecords('interviews'),
          getRecords('recruiters'), getRecords('journal'),
        ])
        if (!active) return
        setApplications(jobs)
        setResumes(savedResumes)
        setInterviews(savedInterviews)
        setRecruiters(savedRecruiters)
        setJournal(savedJournal)
        setReady(true)
      } catch {
        if (active) {
          setLoadError('Your local career database could not be opened. Check browser storage permissions and reload.')
          setReady(true)
        }
      }
    }
    void load()
    return () => { active = false }
  }, [])

  useEffect(() => {
    localStorage.setItem('nexus-theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
      if (event.key === 'Escape') {
        setPaletteOpen(false)
        setAddOpen(false)
        setSelectedApp(null)
      }
      if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)) {
        event.preventDefault()
        document.getElementById('global-search')?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filteredApplications = useMemo(() => {
    const value = query.trim().toLowerCase()
    if (!value) return applications
    return applications.filter((app) => `${app.title} ${app.company} ${app.location} ${app.status} ${app.skills.join(' ')}`.toLowerCase().includes(value))
  }, [applications, query])

  const stats = useMemo(() => calculateCareerMetrics(applications), [applications])

  async function refresh() {
    const [jobs, savedResumes, savedInterviews, savedRecruiters, savedJournal] = await Promise.all([
      getRecords('applications'), getRecords('resumes'), getRecords('interviews'),
      getRecords('recruiters'), getRecords('journal'),
    ])
    setApplications(jobs)
    setResumes(savedResumes)
    setInterviews(savedInterviews)
    setRecruiters(savedRecruiters)
    setJournal(savedJournal)
  }

  async function createApplication(values: ApplicationForm) {
    const job: Application = {
      id: makeId(), title: values.title, company: values.company, location: values.location,
      status: values.status, fit: values.fit, skills: [], updatedAt: new Date().toISOString(),
      followUpAt: values.status === 'Applied' ? relativeDate(7) : undefined,
      remote: /\bremote\b/i.test(values.location),
    }
    try {
      await saveRecord('applications', job)
      setApplications((current) => [job, ...current])
      setAddOpen(false)
      reset()
      setToast(`Added ${job.title} at ${job.company}`)
    } catch {
      setToast('Could not save this opportunity. Please try again.')
    }
  }

  async function moveApplication(id: string, status: Application['status']) {
    const existing = applications.find((item) => item.id === id)
    if (!existing || existing.status === status) return
    const updated = { ...existing, status, updatedAt: new Date().toISOString() }
    try {
      await saveRecord('applications', updated)
      setApplications((items) => items.map((item) => item.id === id ? updated : item))
      setSelectedApp(updated)
      setToast(`${updated.company} moved to ${status}`)
    } catch {
      setToast('The status could not be updated.')
    }
  }

  async function removeApplication(app: Application) {
    if (!window.confirm(`Remove ${app.title} at ${app.company} from your local board?`)) return
    try {
      await deleteRecord('applications', app.id)
      setApplications((items) => items.filter((item) => item.id !== app.id))
      setSelectedApp(null)
      setToast('Opportunity removed from this device')
    } catch {
      setToast('This opportunity could not be removed.')
    }
  }

  async function addResume(file: File) {
    if (!file.name.toLowerCase().endsWith('.txt') || file.size > 2_000_000) {
      setToast('For this local-first demo, upload a TXT file under 2 MB.')
      return
    }
    try {
      const resume: Resume = {
        id: makeId(), name: file.name, role: 'General', content: await file.text(),
        createdAt: new Date().toISOString(),
      }
      await saveRecord('resumes', resume)
      setResumes((items) => [resume, ...items])
      setToast('Resume saved locally on this device')
    } catch {
      setToast('The resume could not be read or saved.')
    }
  }

  async function startInterview() {
    const session: Interview = {
      id: makeId(), role: 'QA Automation Engineer', company: 'Practice session',
      createdAt: new Date().toISOString(), questions: interviewQuestions, answers: [],
    }
    try {
      await saveRecord('interviews', session)
      setInterviews((items) => [session, ...items])
      setActiveInterview(session)
      setToast('Practice session started · your answers stay on this device')
    } catch {
      setToast('The practice session could not be started.')
    }
  }

  async function saveInterviewAnswers(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeInterview) return
    const data = new FormData(event.currentTarget)
    const updated = { ...activeInterview, answers: interviewQuestions.map((_, index) => String(data.get(`answer-${index}`) || '')) }
    try {
      await saveRecord('interviews', updated)
      setInterviews((items) => items.map((item) => item.id === updated.id ? updated : item))
      setActiveInterview(updated)
      setToast('Your reflection is saved locally')
    } catch {
      setToast('Your answers could not be saved.')
    }
  }

  async function addJournalEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!journalDraft.trim()) return
    const entry: JournalEntry = { id: makeId(), body: journalDraft.trim(), createdAt: new Date().toISOString() }
    try {
      await saveRecord('journal', entry)
      setJournal((items) => [entry, ...items])
      setJournalDraft('')
      setToast('Journal entry saved')
    } catch {
      setToast('Your journal entry could not be saved.')
    }
  }

  function answerCopilot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = assistantQuery.toLowerCase()
    let matches: Application[]
    let text: string
    if (/follow|due|response|today|priorit/.test(prompt)) {
      const followUps = [...applications].filter((app) => app.followUpAt && !['Rejected', 'Withdrawn', 'Offer'].includes(app.status))
        .sort((a, b) => new Date(a.followUpAt || 0).getTime() - new Date(b.followUpAt || 0).getTime())
      matches = followUps.slice(0, 4)
      text = followUps.length
        ? `I found ${followUps.length} application${followUps.length === 1 ? '' : 's'} with a follow-up date on file. Review the soonest below; up to four are shown. I only used dates saved in your local workspace.`
        : 'There are no follow-ups recorded yet. Add an application date and a follow-up reminder to get a grounded priority list.'
    } else if (/interview|prepare/.test(prompt)) {
      matches = applications.filter((app) => ['Interview', 'HR discussion'].includes(app.status))
      text = matches.length
        ? `You have ${matches.length} application${matches.length === 1 ? '' : 's'} in interview stages. Open Interview Studio to practice, or review the linked opportunities below.`
        : 'I could not find an application in an interview stage yet. You can still start a general practice session in Interview Studio.'
    } else {
      matches = [...applications].sort((a, b) => b.fit - a.fit).slice(0, 4)
      text = `Your workspace has ${applications.length} opportunities, ${stats.active} active applications, and an average fit score of ${stats.fit}%. These are your highest-scoring saved matches; fit is a transparent estimate, not a measure of your ability.`
    }
    setAssistantAnswer({ text, sources: matches })
  }

  async function exportBackup() {
    try {
      const backup = await exportDatabase()
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `nexus-career-backup-${format(new Date(), 'yyyy-MM-dd')}.json`
      anchor.click()
      URL.revokeObjectURL(url)
      setToast('Backup exported')
    } catch {
      setToast('Backup export failed. Your saved data is unchanged.')
    }
  }

  async function restoreBackup(file: File) {
    try {
      const content = await file.text()
      await importDatabase(JSON.parse(content) as unknown)
      await refresh()
      setToast('Backup restored successfully')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'This backup could not be restored.')
    }
  }

  async function resetDemoData() {
    if (!window.confirm('Replace all local data with the sample workspace? Export a backup first if you need to keep your data.')) return
    try {
      const database = await openDB('nexus-career-os')
      const stores = ['applications', 'resumes', 'interviews', 'recruiters', 'journal'] as const
      const transaction = database.transaction([...stores], 'readwrite')
      await Promise.all(stores.map((store) => transaction.objectStore(store).clear()))
      await transaction.done
      await seedDatabase(true)
      await refresh()
      setToast('Sample workspace restored')
    } catch {
      setToast('The sample workspace could not be restored.')
    }
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor))
  function onDragEnd(event: DragEndEvent) {
    const stage = event.over ? String(event.over.id) : ''
    if (event.over && typeof event.active.id === 'string' && isApplicationStage(stage)) {
      void moveApplication(event.active.id, stage)
    }
  }

  if (!ready) return <div className="loading-screen"><LoaderCircle className="spin" size={24} /> Opening your private workspace…</div>

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><span>N</span><i /></div>
          <div><strong>NEXUS</strong><small>CAREEROS</small></div>
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={17} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item, index) => {
            const Icon = item.icon
            return (
              <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''} ${index === 2 || index === 8 ? 'nav-spaced' : ''}`} onClick={() => { setPage(item.id); setSidebarOpen(false) }}>
                <Icon size={17} strokeWidth={1.8} /><span>{item.label}</span>
                {item.id === 'opportunities' && <span className="nav-count">{applications.length}</span>}
              </button>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-icon"><ShieldCheck size={16} /></div>
            <div><strong>Your data stays yours</strong><span>Stored on this device</span></div>
            <Check size={14} className="storage-check" />
          </div>
          <button className="profile-button" onClick={() => setPage('settings')}>
            <div className="avatar">A</div><div className="profile-info"><strong>Alex Morgan</strong><span>Personal workspace</span></div><MoreHorizontal size={18} />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{titleFor[page]}</strong></div>
          <div className="topbar-actions">
            <label className="global-search">
              <Search size={16} />
              <input id="global-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search opportunities..." aria-label="Search career workspace" />
              <button type="button" className="shortcut" onClick={() => document.getElementById('global-search')?.focus()}>/</button>
            </label>
            <button className="icon-button command-trigger" onClick={() => setPaletteOpen(true)} aria-label="Open command palette"><Command size={17} /></button>
            <button className="icon-button notification-button" onClick={() => { setPage('opportunities'); setToast(`${stats.due} follow-up${stats.due === 1 ? '' : 's'} due or upcoming`) }} aria-label={`${stats.due} follow-ups due`}><Bell size={17} />{stats.due > 0 && <i />}</button>
            <button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <span className="local-pill"><span />LOCAL</span>
          </div>
        </header>

        <section className="content">
          {loadError && <div className="error-banner" role="alert">{loadError}</div>}
          {page === 'overview' && <Dashboard applications={filteredApplications} stats={stats} onAdd={() => setAddOpen(true)} onNavigate={setPage} onSelect={setSelectedApp} />}
          {page === 'opportunities' && <OpportunityBoard applications={filteredApplications} onMove={onDragEnd} sensors={sensors} onSelect={setSelectedApp} onAdd={() => setAddOpen(true)} query={query} setQuery={setQuery} />}
          {page === 'copilot' && (
            <CopilotPage applications={applications} query={assistantQuery} setQuery={setAssistantQuery} answer={assistantAnswer} onSubmit={answerCopilot} onSelect={setSelectedApp} />
          )}
          {page === 'resumes' && <ResumePage resumes={resumes} onUpload={addResume} />}
          {page === 'interviews' && <InterviewPage interviews={interviews} activeInterview={activeInterview} onStart={startInterview} onSave={saveInterviewAnswers} onSelect={setActiveInterview} />}
          {page === 'recruiters' && <RecruiterPage recruiters={recruiters} onAdd={async (name, company, email) => {
            const contact: Recruiter = { id: makeId(), name, company, email, createdAt: new Date().toISOString() }
            try { await saveRecord('recruiters', contact); setRecruiters((items) => [contact, ...items]); setToast('Recruiter added to your local network') }
            catch { setToast('Recruiter could not be saved.') }
          }} />}
          {page === 'analytics' && <AnalyticsPage applications={applications} stats={stats} />}
          {page === 'journal' && <JournalPage entries={journal} value={journalDraft} onChange={setJournalDraft} onSubmit={addJournalEntry} />}
          {page === 'settings' && <SettingsPage theme={theme} setTheme={setTheme} onExport={exportBackup} onImport={restoreBackup} onReset={resetDemoData} applications={applications} resumes={resumes} interviews={interviews} recruiters={recruiters} journal={journal} />}
        </section>
      </main>

      {addOpen && <Modal title="Add an opportunity" onClose={() => setAddOpen(false)}><form className="application-form" onSubmit={handleSubmit(createApplication)}>
        <p className="modal-intro">Capture a role and keep your next move in view.</p>
        <div className="form-grid">
          <label className="form-field"><span>Role title</span><input autoFocus placeholder="e.g. QA Automation Engineer" {...register('title')} />{errors.title && <small className="field-error">{errors.title.message}</small>}</label>
          <label className="form-field"><span>Company</span><input placeholder="e.g. Linear" {...register('company')} />{errors.company && <small className="field-error">{errors.company.message}</small>}</label>
          <label className="form-field"><span>Location</span><input placeholder="Remote, New York..." {...register('location')} />{errors.location && <small className="field-error">{errors.location.message}</small>}</label>
          <label className="form-field"><span>Current stage</span><select {...register('status')}>{APPLICATION_STAGES.map((stage) => <option key={stage}>{stage}</option>)}</select></label>
        </div>
        <label className="form-field fit-field"><span>Initial fit estimate <b>0–100</b></span><input type="number" min="0" max="100" {...register('fit')} /></label>
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setAddOpen(false)}>Cancel</button><button type="submit" className="button button-primary"><Plus size={16} /> Add opportunity</button></div>
      </form></Modal>}

      {selectedApp && <ApplicationDetail app={selectedApp} onClose={() => setSelectedApp(null)} onMove={moveApplication} onDelete={removeApplication} />}
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} onNavigate={(target) => { setPage(target); setPaletteOpen(false) }} onAdd={() => { setPaletteOpen(false); setAddOpen(true) }} />}
      {toast && <div className="toast" role="status"><Check size={15} />{toast}</div>}
    </div>
  )
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function Dashboard({ applications, stats, onAdd, onNavigate, onSelect }: {
  applications: Application[]; stats: { active: number; interviews: number; due: number; offered: number; fit: number }
  onAdd: () => void; onNavigate: (page: PageId) => void; onSelect: (app: Application) => void
}) {
  const [today] = useState(() => new Date())
  const chartData = Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(today, 5 - index)
    const monthJobs = applications.filter((app) => new Date(app.updatedAt).getMonth() === month.getMonth() && new Date(app.updatedAt).getFullYear() === month.getFullYear()).length
    return { month: format(month, 'MMM'), applications: monthJobs }
  })
  const bestMatches = [...applications].sort((a, b) => b.fit - a.fit).slice(0, 3)
  const nextActions = [...applications].filter((app) => app.followUpAt && !['Rejected', 'Withdrawn', 'Offer'].includes(app.status))
    .sort((a, b) => new Date(a.followUpAt || 0).getTime() - new Date(b.followUpAt || 0).getTime()).slice(0, 3)
  return (
    <>
      <div className="welcome-strip">
        <div><div className="eyebrow"><span className="eyebrow-dot" />YOUR CAREER, IN FOCUS</div><h1>Make your next move <span>count.</span></h1><p>A clearer view of your search, with a plan for what comes next.</p></div>
        <div className="welcome-actions"><span className="date-label"><CalendarDays size={14} />{format(today, 'EEEE, MMMM d')}</span><button className="button button-primary" onClick={onAdd}><Plus size={16} /> Add opportunity</button></div>
        <div className="welcome-orbit orbit-one" /><div className="welcome-orbit orbit-two" /><div className="welcome-orbit orbit-three" />
      </div>
      <div className="section-heading"><div><h2>Search snapshot</h2><p>A quick read on where things stand.</p></div><button className="text-button" onClick={() => onNavigate('analytics')}>View analytics <ArrowRight size={15} /></button></div>
      <div className="stats-grid">
        <StatCard label="Active opportunities" value={stats.active} note={`${applications.length} total tracked`} icon={BriefcaseBusiness} tint="violet" onClick={() => onNavigate('opportunities')} />
        <StatCard label="In interview" value={stats.interviews} note={stats.interviews ? 'Keep your preparation warm' : 'Your next conversation starts here'} icon={MessageSquareText} tint="blue" onClick={() => onNavigate('interviews')} />
        <StatCard label="Follow-ups due" value={stats.due} note={stats.due ? 'Worth a thoughtful nudge' : 'You’re all caught up'} icon={Clock3} tint={stats.due ? 'amber' : 'green'} onClick={() => onNavigate('opportunities')} />
        <StatCard label="Average fit score" value={`${stats.fit}%`} note="A guide to role alignment" icon={Target} tint="green" onClick={() => onNavigate('analytics')} />
      </div>

      <div className="dashboard-grid">
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h3>Search activity</h3><p>Your opportunity updates over time</p></div><span className="period-chip">Last 6 months <ChevronDown size={13} /></span></div>
          {applications.length ? <div className="activity-chart"><Suspense fallback={<div className="chart-loading">Preparing your activity chart…</div>}><ActivityChart data={chartData} /></Suspense></div> : <EmptyState title="Your timeline starts here" detail="Add an opportunity to see how your search is progressing." />}
          <div className="chart-caption"><span><i className="legend-dot" /> Opportunity updates</span><span>{applications.length} records in your workspace</span></div>
        </section>
        <section className="panel action-panel">
          <div className="panel-heading"><div><h3>Next best actions</h3><p>Small steps, real momentum</p></div><span className="action-spark"><Sparkles size={16} /></span></div>
          {nextActions.length ? <div className="action-list">{nextActions.map((app, index) => <button className="action-row" key={app.id} onClick={() => onSelect(app)}>
            <span className={`action-index ${index === 0 ? 'priority' : ''}`}>{index === 0 ? <Zap size={14} /> : `0${index + 1}`}</span>
            <span className="action-copy"><strong>Follow up with {app.company}</strong><small>{app.title} · {formatDistanceToNow(new Date(app.followUpAt || ''), { addSuffix: true })}</small></span><ArrowRight size={15} />
          </button>)}</div> : <div className="action-empty"><span className="action-empty-icon"><Check size={18} /></span><strong>Nothing urgent on your list</strong><p>Add follow-up dates to get timely reminders here.</p></div>}
          <button className="panel-link" onClick={() => onNavigate('opportunities')}>Review all opportunities <ArrowRight size={14} /></button>
        </section>
      </div>

      <div className="lower-grid">
        <section className="panel pipeline-panel">
          <div className="panel-heading"><div><h3>Pipeline overview</h3><p>Where your opportunities sit today</p></div><button className="subtle-icon" onClick={() => onNavigate('opportunities')} aria-label="Open opportunity board"><ArrowRight size={16} /></button></div>
          <div className="pipeline-bars">
            {['Saved', 'Applied', 'Interview', 'Offer'].map((status) => {
              const count = applications.filter((app) => app.status === status).length
              const max = Math.max(1, ...APPLICATION_STAGES.map((stage) => applications.filter((app) => app.status === stage).length))
              return <button className="pipeline-row" key={status} onClick={() => onNavigate('opportunities')}><span>{status}</span><div className="pipeline-track"><i className={`stage-${status.toLowerCase()}`} style={{ width: `${Math.max(count ? 8 : 0, count / max * 100)}%` }} /></div><strong>{count}</strong></button>
            })}
          </div>
          <div className="pipeline-footer"><span>{stats.offered} offer{stats.offered === 1 ? '' : 's'} received</span><button className="text-button" onClick={() => onNavigate('opportunities')}>Open board <ArrowRight size={14} /></button></div>
        </section>
        <section className="panel matches-panel">
          <div className="panel-heading"><div><h3>Strongest matches</h3><p>Your highest fit estimates</p></div><button className="subtle-icon" onClick={() => onNavigate('opportunities')} aria-label="View all matches"><ArrowRight size={16} /></button></div>
          {bestMatches.length ? <div className="match-list">{bestMatches.map((app) => <button className="match-row" key={app.id} onClick={() => onSelect(app)}>
            <div className="company-avatar">{app.company.slice(0, 1)}</div><div className="match-info"><strong>{app.title}</strong><span>{app.company} <i /> {app.location}</span></div><div className="fit-score"><b>{app.fit}</b><small>FIT</small></div>
          </button>)}</div> : <EmptyState title="No matches yet" detail="Add an opportunity to see role fit estimates." />}
          <button className="panel-link" onClick={() => onNavigate('copilot')}>Ask Career Copilot <Sparkles size={14} /></button>
        </section>
      </div>
      <div className="privacy-note"><LockKeyhole size={13} /> Your career data is stored locally in this browser. Nothing is sent to an AI provider.</div>
    </>
  )
}

function StatCard({ label, value, note, icon: Icon, tint, onClick }: { label: string; value: string | number; note: string; icon: LucideIcon; tint: string; onClick: () => void }) {
  return <button className="stat-card" onClick={onClick}><div className="stat-top"><span>{label}</span><i className={`stat-icon ${tint}`}><Icon size={16} /></i></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div><ArrowUpRight size={14} className="stat-arrow" /></button>
}

function OpportunityBoard({ applications, onMove, sensors, onSelect, onAdd, query, setQuery }: {
  applications: Application[]; onMove: (event: DragEndEvent) => void; sensors: ReturnType<typeof useSensors>
  onSelect: (app: Application) => void; onAdd: () => void; query: string; setQuery: (value: string) => void
}) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [stageFilter, setStageFilter] = useState<Application['status'] | 'All stages'>('All stages')
  const [remoteOnly, setRemoteOnly] = useState(false)
  const visibleApplications = applications.filter((app) =>
    (stageFilter === 'All stages' || app.status === stageFilter) && (!remoteOnly || app.remote),
  )
  return <>
    <PageIntro eyebrow="OPPORTUNITIES" title="Opportunity board" description="Keep every possibility moving forward." action={<button className="button button-primary" onClick={onAdd}><Plus size={16} /> Add opportunity</button>} />
    <div className="board-toolbar"><div className="board-count"><span>{visibleApplications.length}</span> {visibleApplications.length === 1 ? 'opportunity' : 'opportunities'} <i /> Drag a card to update its stage</div><div className="board-filters"><label className="board-search"><Search size={15} /><input placeholder="Filter your board" value={query} onChange={(event) => setQuery(event.target.value)} /></label><button className="button button-quiet filter-button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><Filter size={15} /> Filters</button></div></div>
    {filtersOpen && <div className="board-filter-panel"><label>Stage<select value={stageFilter} onChange={(event) => setStageFilter(event.target.value as Application['status'] | 'All stages')}><option>All stages</option>{APPLICATION_STAGES.map((stage) => <option key={stage}>{stage}</option>)}</select></label><label className="remote-filter"><input type="checkbox" checked={remoteOnly} onChange={(event) => setRemoteOnly(event.target.checked)} />Remote only</label><button className="text-button" onClick={() => { setStageFilter('All stages'); setRemoteOnly(false) }}>Clear filters</button></div>}
    <DndContext sensors={sensors} onDragEnd={onMove}>
      <div className="kanban-board">
        {APPLICATION_STAGES.map((stage) => {
          const records = visibleApplications.filter((app) => app.status === stage)
          return <DroppableColumn key={stage} stage={stage} records={records} onSelect={onSelect} />
        })}
      </div>
    </DndContext>
  </>
}

function DroppableColumn({ stage, records, onSelect }: { stage: Application['status']; records: Application[]; onSelect: (app: Application) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })
  return <section ref={setNodeRef} className={`kanban-column ${isOver ? 'column-over' : ''}`}>
    <div className="column-heading"><span className={`stage-dot stage-${stage.toLowerCase().replaceAll(' ', '-')}`} /><strong>{stage}</strong><span className="column-count">{records.length}</span></div>
    <div className="column-cards">{records.map((app) => <DraggableApplication key={app.id} app={app} onSelect={onSelect} />)}</div>
  </section>
}

function DraggableApplication({ app, onSelect }: { app: Application; onSelect: (app: Application) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: app.id })
  const style = { transform: CSS.Transform.toString(transform), opacity: isDragging ? 0.45 : 1 }
  return <article ref={setNodeRef} style={style} className="opportunity-card" aria-label={`${app.title} at ${app.company}`} {...listeners} {...attributes} onClick={() => onSelect(app)}>
    <div className="card-company"><div className="company-avatar small">{app.company.slice(0, 1)}</div><span>{app.company}</span></div>
    <h3>{app.title}</h3><div className="card-location"><span>{app.location}</span>{app.remote && <span className="remote-tag">Remote</span>}</div>
    {app.skills.length > 0 && <div className="skill-tags">{app.skills.slice(0, 2).map((skill) => <span key={skill}>{skill}</span>)}</div>}
    <div className="card-footer"><span className="card-date"><Clock3 size={12} />{formatDistanceToNow(new Date(app.updatedAt), { addSuffix: true })}</span><span className="card-fit">{app.fit}% fit</span></div>
  </article>
}

function ApplicationDetail({ app, onClose, onMove, onDelete }: { app: Application; onClose: () => void; onMove: (id: string, status: Application['status']) => void; onDelete: (app: Application) => void }) {
  return <div className="overlay detail-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <aside className="detail-panel">
      <div className="detail-top"><span className="eyebrow">OPPORTUNITY DETAILS</span><button className="icon-button" onClick={onClose} aria-label="Close details"><X size={18} /></button></div>
      <div className="detail-company"><div className="company-avatar large">{app.company.slice(0, 1)}</div><div><h2>{app.company}</h2><span>{app.location}</span></div></div>
      <h1 className="detail-role">{app.title}</h1>
      <div className="detail-fit"><div className="fit-ring"><strong>{app.fit}</strong><span>FIT</span></div><div><strong>Role fit estimate</strong><p>Based on your saved assessment. This score reflects role alignment, not your ability.</p></div></div>
      <div className="detail-section"><label>APPLICATION STAGE</label><select value={app.status} onChange={(event) => onMove(app.id, event.target.value as Application['status'])}>{APPLICATION_STAGES.map((stage) => <option key={stage}>{stage}</option>)}</select></div>
      <div className="detail-section"><label>ROLE OVERVIEW</label><div className="detail-fact"><span>Company</span><strong>{app.company}</strong></div><div className="detail-fact"><span>Location</span><strong>{app.location}</strong></div><div className="detail-fact"><span>Added</span><strong>{format(new Date(app.updatedAt), 'MMM d, yyyy')}</strong></div>{app.followUpAt && <div className="detail-fact"><span>Follow up</span><strong>{format(new Date(app.followUpAt), 'MMM d, yyyy')}</strong></div>}</div>
      {app.skills.length > 0 && <div className="detail-section"><label>SKILLS IN THIS ROLE</label><div className="skill-tags detail-skills">{app.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div>}
      <div className="detail-footer"><button className="button button-quiet danger-button" onClick={() => onDelete(app)}>Remove opportunity</button><button className="button button-primary" onClick={onClose}>Done</button></div>
    </aside>
  </div>
}

function CopilotPage({ applications, query, setQuery, answer, onSubmit, onSelect }: { applications: Application[]; query: string; setQuery: (value: string) => void; answer: { text: string; sources: Application[] } | null; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onSelect: (app: Application) => void }) {
  const prompts = ['What should I prioritize today?', 'Which roles are in interview stages?', 'Show my strongest opportunities']
  return <>
    <PageIntro eyebrow="NEXUS INTELLIGENCE" title="Career copilot" description="A grounded companion for making your next career move." />
    <div className="copilot-layout">
      <div className="copilot-main">
        <div className="copilot-hero"><div className="copilot-orb"><Sparkles size={23} /></div><div><span className="eyebrow">LOCAL CAREER MEMORY</span><h2>Good questions lead to better moves.</h2><p>Ask about your applications. Answers are calculated from your saved records, right here on your device.</p></div></div>
        <div className="suggested-prompts">{prompts.map((prompt) => <button key={prompt} onClick={() => setQuery(prompt)}>{prompt}<ArrowUpRight size={14} /></button>)}</div>
        {answer && <div className="copilot-answer"><div className="answer-label"><Sparkles size={14} /> GROUNDED RESPONSE <span>LOCAL DATA</span></div><p>{answer.text}</p>{answer.sources.length > 0 && <div className="answer-sources"><span>Sources from your workspace</span>{answer.sources.map((app) => <button key={app.id} onClick={() => onSelect(app)}>{app.company} · {app.title}<ArrowRight size={13} /></button>)}</div>}</div>}
        <form className="copilot-input" onSubmit={onSubmit}><textarea value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ask about your applications, follow-ups, or next steps…" rows={2} /><div className="copilot-input-footer"><span><LockKeyhole size={12} /> No data leaves this device</span><button className="button button-primary" type="submit" disabled={!query.trim()}><Send size={14} /> Ask Copilot</button></div></form>
        <p className="copilot-disclaimer">Career Copilot uses transparent local rules in this demo—not an AI model. Suggestions are informational, and may be incomplete.</p>
      </div>
      <aside className="copilot-side panel"><div className="panel-heading"><div><h3>Career context</h3><p>What Copilot can reference</p></div><ShieldCheck size={17} className="context-check" /></div>
        <div className="context-count"><strong>{applications.length}</strong><span>opportunities</span></div><div className="context-divider" />
        <div className="context-list"><div><BriefcaseBusiness size={15} /><span>Applications</span><b>{applications.length}</b></div><div><Target size={15} /><span>Fit assessments</span><b>{applications.filter((app) => app.fit > 0).length}</b></div><div><Clock3 size={15} /><span>Follow-up dates</span><b>{applications.filter((app) => app.followUpAt).length}</b></div></div>
        <div className="context-note"><Lightbulb size={15} /><p>Answers cite the application records used. Unknown details are never filled in.</p></div>
      </aside>
    </div>
  </>
}

function ResumePage({ resumes, onUpload }: { resumes: Resume[]; onUpload: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileInputRevision, setFileInputRevision] = useState(0)
  const [previewResume, setPreviewResume] = useState<Resume | null>(null)
  const skillCounts = resumes.reduce((total, resume) => total + CAREER_SKILLS.filter((skill) => resume.content.toLowerCase().includes(skill.toLowerCase())).length, 0)
  return <>
    <PageIntro eyebrow="CAREER MATERIALS" title="Resume library" description="Keep your versions close and your career story grounded in evidence." action={<button className="button button-primary" onClick={() => inputRef.current?.click()}><Upload size={15} /> Upload TXT resume</button>} />
    <input key={fileInputRevision} ref={inputRef} type="file" accept=".txt,text/plain" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) onUpload(file); setFileInputRevision((revision) => revision + 1) }} />
    <div className="resume-summary-grid"><div className="summary-tile"><FileText size={17} /><strong>{resumes.length}</strong><span>Resume versions</span></div><div className="summary-tile"><Target size={17} /><strong>{skillCounts}</strong><span>Skill mentions found</span></div><div className="summary-tile"><LockKeyhole size={17} /><strong>On-device</strong><span>Private storage</span></div></div>
    <div className="section-heading content-section-heading"><div><h2>Your resumes</h2><p>TXT files are stored locally; skill mentions are simple keyword matches.</p></div></div>
    {resumes.length ? <div className="resume-grid">{resumes.map((resume) => {
      const found = CAREER_SKILLS.filter((skill) => resume.content.toLowerCase().includes(skill.toLowerCase()))
      return <article className="resume-card panel" key={resume.id}><div className="resume-card-top"><div className="resume-file-icon"><FileText size={20} /></div></div><h3>{resume.name}</h3><p>{resume.role} · Added {format(new Date(resume.createdAt), 'MMM d, yyyy')}</p><div className="resume-skill-list">{found.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}{!found.length && <span>No keyword matches yet</span>}</div><div className="resume-card-bottom"><span>{(resume.content.length / 1000).toFixed(1)}k characters</span><button onClick={() => setPreviewResume(resume)}>Preview <ArrowRight size={13} /></button></div></article>
    })}</div> : <EmptyPanel icon={FileText} title="Your story starts with a resume" detail="Upload a plain-text resume to keep a private, searchable copy on this device." action={<button className="button button-primary" onClick={() => inputRef.current?.click()}><Upload size={15} /> Choose a TXT file</button>} />}
    {previewResume && <Modal title={previewResume.name} onClose={() => setPreviewResume(null)}><pre className="resume-preview-text">{previewResume.content.slice(0, 12000)}{previewResume.content.length > 12000 ? '\n\n… Preview limited to the first 12,000 characters.' : ''}</pre></Modal>}
  </>
}

function InterviewPage({ interviews, activeInterview, onStart, onSave, onSelect }: { interviews: Interview[]; activeInterview: Interview | null; onStart: () => void; onSave: (event: FormEvent<HTMLFormElement>) => void; onSelect: (interview: Interview | null) => void }) {
  return <>
    <PageIntro eyebrow="NEXUS INTERVIEW LAB" title="Interview studio" description="Practice with thoughtful prompts and keep your reflections close." action={<button className="button button-primary" onClick={onStart}><Zap size={15} /> Start practice</button>} />
    <div className="interview-intro panel"><div className="interview-symbol"><MessageSquareText size={21} /></div><div><span className="eyebrow">QA AUTOMATION · PRACTICE MODE</span><h2>Build confidence, one answer at a time.</h2><p>Start a self-guided practice session. Your notes stay on this device; no automated score or AI assessment is claimed.</p></div><div className="interview-meta"><span><Clock3 size={14} /> 10–15 min</span><span><LockKeyhole size={14} /> Private</span></div></div>
    {activeInterview && <section className="panel practice-panel"><div className="panel-heading"><div><h3>Your practice session</h3><p>QA Automation Engineer · {format(new Date(activeInterview.createdAt), 'MMM d, yyyy')}</p></div><button className="icon-button" onClick={() => onSelect(null)} aria-label="Close practice editor"><X size={16} /></button></div>
      <form className="practice-form" onSubmit={onSave}>{activeInterview.questions.map((question, index) => <label className="practice-question" key={`${activeInterview.id}-${index}`}><span><i>{String(index + 1).padStart(2, '0')}</i>{question}</span><textarea name={`answer-${index}`} defaultValue={activeInterview.answers[index] || ''} placeholder="Capture the key points you would share…" rows={3} /></label>)}<button className="button button-primary" type="submit"><Check size={15} /> Save reflections</button></form>
    </section>}
    <div className="section-heading content-section-heading"><div><h2>Practice history</h2><p>Revisit your preparation sessions.</p></div></div>
    {interviews.length ? <div className="history-list">{interviews.map((session) => <button className="history-row panel" key={session.id} onClick={() => onSelect(session)}><div className="history-icon"><MessageSquareText size={17} /></div><div><strong>{session.role}</strong><span>{session.company} · {format(new Date(session.createdAt), 'MMM d, yyyy')}</span></div><span className="history-count">{session.answers.filter(Boolean).length}/{session.questions.length} notes</span><ArrowRight size={15} /></button>)}</div> : <EmptyPanel icon={MessageSquareText} title="No practice sessions yet" detail="Start a mock interview and save personal notes after each question." action={<button className="button button-primary" onClick={onStart}><Zap size={15} /> Start a session</button>} />}
  </>
}

function RecruiterPage({ recruiters, onAdd }: { recruiters: Recruiter[]; onAdd: (name: string, company: string, email: string) => void }) {
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !company.trim()) return
    onAdd(name.trim(), company.trim(), email.trim())
    setName(''); setCompany(''); setEmail(''); setFormOpen(false)
  }
  return <>
    <PageIntro eyebrow="RELATIONSHIP MANAGER" title="Recruiter network" description="Keep the people behind your opportunities in one thoughtful place." action={<button className="button button-primary" onClick={() => setFormOpen((open) => !open)}><Plus size={15} /> Add contact</button>} />
    {formOpen && <form className="panel recruiter-form" onSubmit={submit}><label className="form-field"><span>Name</span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Recruiter name" /></label><label className="form-field"><span>Company</span><input required value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company" /></label><label className="form-field"><span>Email (optional)</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" /></label><button className="button button-primary" type="submit">Save contact</button></form>}
    <div className="recruiter-summary"><div className="summary-tile"><Users size={17} /><strong>{recruiters.length}</strong><span>Saved contacts</span></div><div className="summary-tile"><BriefcaseBusiness size={17} /><strong>{new Set(recruiters.map((item) => item.company)).size}</strong><span>Companies</span></div><div className="summary-tile"><ShieldCheck size={17} /><strong>Private</strong><span>Stored locally</span></div></div>
    <div className="section-heading content-section-heading"><div><h2>Your contacts</h2><p>Personal relationship notes, not an email integration.</p></div></div>
    {recruiters.length ? <div className="recruiter-grid">{recruiters.map((recruiter) => <article key={recruiter.id} className="panel recruiter-card"><div className="recruiter-avatar">{recruiter.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div><strong>{recruiter.name}</strong><span>{recruiter.company}</span>{recruiter.email && <a href={`mailto:${recruiter.email}`}>{recruiter.email}</a>}</div></article>)}</div> : <EmptyPanel icon={Users} title="Your network grows one conversation at a time" detail="Save recruiter details and keep helpful context close." action={<button className="button button-primary" onClick={() => setFormOpen(true)}><Plus size={15} /> Add a contact</button>} />}
  </>
}

function AnalyticsPage({ applications, stats }: { applications: Application[]; stats: { active: number; interviews: number; due: number; offered: number; fit: number } }) {
  const funnel = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'].map((status) => ({ status, count: applications.filter((app) => app.status === status).length }))
  const chartData = funnel.map((row) => ({ stage: row.status, applications: row.count }))
  const submitted = applications.filter((app) => !['Saved', 'Ready to apply'].includes(app.status)).length
  const conversion = submitted ? Math.round(stats.interviews / submitted * 100) : 0
  return <>
    <PageIntro eyebrow="PERFORMANCE INTELLIGENCE" title="Career analytics" description="A clear picture of your search—calculated from the records you keep." />
    <div className="analytics-kpis"><div className="analytics-kpi"><span>Applications submitted</span><strong>{submitted}</strong><small>Saved pipeline records in later stages</small></div><div className="analytics-kpi"><span>Interview conversion</span><strong>{conversion}%</strong><small>{stats.interviews} interviews / {submitted} submitted</small></div><div className="analytics-kpi"><span>Offers received</span><strong>{stats.offered}</strong><small>Recorded offer-stage opportunities</small></div><div className="analytics-kpi"><span>Average fit</span><strong>{stats.fit}%</strong><small>Mean of saved opportunity estimates</small></div></div>
    <section className="panel analytics-chart-panel"><div className="panel-heading"><div><h3>Opportunity funnel</h3><p>Count by current stage · based on your saved records</p></div><span className="period-chip">All time</span></div><div className="analytics-chart"><Suspense fallback={<div className="chart-loading">Preparing your analytics…</div>}><FunnelChart data={chartData} /></Suspense></div><div className="funnel-table">{funnel.map((item) => <div key={item.status}><span className={`stage-dot stage-${item.status.toLowerCase()}`} />{item.status}<b>{item.count}</b></div>)}</div></section>
    <div className="analytics-footnote"><Lightbulb size={15} /> Small samples can be misleading. These numbers describe your stored records; they do not predict future outcomes.</div>
  </>
}

function JournalPage({ entries, value, onChange, onSubmit }: { entries: JournalEntry[]; value: string; onChange: (value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const [today] = useState(() => new Date())
  return <>
    <PageIntro eyebrow="CAREER MEMORY" title="Career journal" description="Capture what you’re learning and remember the progress that’s easy to miss." />
    <form className="panel journal-composer" onSubmit={onSubmit}><div className="journal-composer-title"><div className="journal-icon"><FileText size={17} /></div><div><strong>A note to your future self</strong><span>{format(today, 'EEEE, MMMM d')}</span></div></div><textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder="A conversation, a small win, something you learned…" rows={4} /><div className="journal-compose-footer"><span><LockKeyhole size={12} /> Saved only on this device</span><button className="button button-primary" type="submit" disabled={!value.trim()}><Plus size={14} /> Save entry</button></div></form>
    <div className="section-heading content-section-heading"><div><h2>Your reflections</h2><p>{entries.length} saved {entries.length === 1 ? 'entry' : 'entries'}</p></div></div>
    {entries.length ? <div className="journal-list">{entries.map((entry) => <article className="journal-entry panel" key={entry.id}><div className="journal-entry-date"><span>{format(new Date(entry.createdAt), 'MMM')}</span><strong>{format(new Date(entry.createdAt), 'dd')}</strong></div><div><div className="journal-entry-meta">{format(new Date(entry.createdAt), 'EEEE · h:mm a')}</div><p>{entry.body}</p></div></article>)}</div> : <EmptyPanel icon={FileText} title="Make room for reflection" detail="Add a note after an interview, learning session, or meaningful career moment." />}
  </>
}

function SettingsPage({ theme, setTheme, onExport, onImport, onReset, applications, resumes, interviews, recruiters, journal }: { theme: Theme; setTheme: (theme: Theme) => void; onExport: () => void; onImport: (file: File) => void; onReset: () => void; applications: Application[]; resumes: Resume[]; interviews: Interview[]; recruiters: Recruiter[]; journal: JournalEntry[] }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileInputRevision, setFileInputRevision] = useState(0)
  return <>
    <PageIntro eyebrow="YOUR WORKSPACE" title="Settings & privacy" description="Your career history belongs to you. Choose how this workspace behaves." />
    <div className="settings-layout">
      <section className="panel settings-card"><div className="settings-heading"><div className="settings-icon"><Sun size={17} /></div><div><h3>Appearance</h3><p>Make the workspace feel like yours.</p></div></div><div className="theme-options">{(['light', 'dark', 'system'] as Theme[]).map((option) => <button key={option} className={`theme-option ${theme === option ? 'selected' : ''}`} onClick={() => setTheme(option)}><span className={`theme-preview ${option}`}><i /></span><span>{option[0].toUpperCase() + option.slice(1)}</span>{theme === option && <Check size={14} />}</button>)}</div></section>
      <section className="panel settings-card"><div className="settings-heading"><div className="settings-icon green"><ShieldCheck size={17} /></div><div><h3>Privacy & storage</h3><p>All records below are saved on this browser.</p></div></div><div className="data-count-list">{[['Opportunities', applications.length], ['Resume versions', resumes.length], ['Interview sessions', interviews.length], ['Recruiter contacts', recruiters.length], ['Journal entries', journal.length]].map(([label, count]) => <div key={label}><span>{label}</span><strong>{count}</strong></div>)}</div><div className="privacy-callout"><LockKeyhole size={15} /><span>No accounts, analytics trackers, or AI provider connections are configured in this demo.</span></div></section>
      <section className="panel settings-card"><div className="settings-heading"><div className="settings-icon blue"><Download size={17} /></div><div><h3>Backup & restore</h3><p>Take your data with you, or restore a previous backup.</p></div></div><div className="settings-actions"><button className="button button-quiet" onClick={onExport}><Download size={14} /> Export JSON backup</button><button className="button button-quiet" onClick={() => inputRef.current?.click()}><Upload size={14} /> Restore from backup</button><input key={fileInputRevision} ref={inputRef} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) onImport(file); setFileInputRevision((revision) => revision + 1) }} /></div><div className="settings-help"><CircleHelp size={14} /> Browser storage is specific to this device and may be cleared by your browser. Export a backup regularly.</div></section>
      <section className="panel settings-card danger-zone"><div className="settings-heading"><div className="settings-icon amber"><BriefcaseBusiness size={17} /></div><div><h3>Sample workspace</h3><p>Restore the example records used to explore NEXUS.</p></div></div><button className="button button-quiet" onClick={onReset}>Restore sample data</button></section>
      <div className="settings-version"><span>NEXUS CareerOS</span><span>Private by design · Local-first</span></div>
    </div>
  </>
}

function CommandPalette({ onClose, onNavigate, onAdd }: { onClose: () => void; onNavigate: (page: PageId) => void; onAdd: () => void }) {
  const [value, setValue] = useState('')
  const choices = [
    { label: 'Add a new opportunity', detail: 'Create a job record', icon: Plus, action: onAdd },
    ...navigation.map((item) => ({ label: item.label, detail: `Go to ${item.label.toLowerCase()}`, icon: item.icon, action: () => onNavigate(item.id) })),
  ].filter((item) => `${item.label} ${item.detail}`.toLowerCase().includes(value.toLowerCase()))
  useEffect(() => { document.getElementById('command-search')?.focus() }, [])
  return <div className="overlay palette-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="command-palette"><div className="palette-search"><Search size={18} /><input id="command-search" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Search pages and actions…" /><kbd>ESC</kbd><button className="icon-button" onClick={onClose} aria-label="Close command palette"><X size={16} /></button></div><div className="palette-label">QUICK ACTIONS</div><div className="palette-items">{choices.map((item) => { const Icon = item.icon; return <button key={item.label} onClick={item.action}><Icon size={16} /><span><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowRight size={14} /></button> })}{!choices.length && <div className="palette-empty">No matching pages or actions.</div>}</div><div className="palette-footer"><span><kbd>↵</kbd> Select</span><span><kbd>ESC</kbd> Close</span><span>Navigate your workspace</span></div></div></div>
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="overlay modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header className="modal-header"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></header>{children}</section></div>
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><span><BriefcaseBusiness size={17} /></span><strong>{title}</strong><p>{detail}</p></div>
}

function EmptyPanel({ icon: Icon, title, detail, action }: { icon: LucideIcon; title: string; detail: string; action?: ReactNode }) {
  return <div className="empty-panel panel"><span className="empty-panel-icon"><Icon size={22} /></span><h3>{title}</h3><p>{detail}</p>{action}</div>
}

export default App
