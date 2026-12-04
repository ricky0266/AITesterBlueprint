export type ApplicationStatus =
  | 'Saved'
  | 'Ready to apply'
  | 'Applied'
  | 'Follow-up'
  | 'Assessment'
  | 'Interview'
  | 'HR discussion'
  | 'Offer'
  | 'On hold'
  | 'Rejected'
  | 'Withdrawn'

export interface Application {
  id: string
  title: string
  company: string
  location: string
  status: ApplicationStatus
  fit: number
  skills: string[]
  updatedAt: string
  followUpAt?: string
  remote?: boolean
}

export interface Resume {
  id: string
  name: string
  role: string
  content: string
  createdAt: string
}

export interface Interview {
  id: string
  role: string
  company: string
  createdAt: string
  questions: string[]
  answers: string[]
}

export interface Recruiter {
  id: string
  name: string
  company: string
  email: string
  createdAt: string
}

export interface JournalEntry {
  id: string
  body: string
  createdAt: string
}

export type Theme = 'light' | 'dark' | 'system'

export interface RecordMap {
  applications: Application
  resumes: Resume
  interviews: Interview
  recruiters: Recruiter
  journal: JournalEntry
}

export type StoreName = keyof RecordMap
