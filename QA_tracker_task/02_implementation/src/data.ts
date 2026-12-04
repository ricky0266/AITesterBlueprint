import type { Application, ApplicationStatus } from './types'

export const APPLICATION_STAGES = [
  'Saved',
  'Ready to apply',
  'Applied',
  'Follow-up',
  'Assessment',
  'Interview',
  'HR discussion',
  'Offer',
  'On hold',
  'Rejected',
  'Withdrawn',
] as const satisfies readonly ApplicationStatus[]

export const CAREER_SKILLS = [
  'Playwright',
  'TypeScript',
  'JavaScript',
  'API testing',
  'SQL',
  'Cypress',
  'Selenium',
  'CI/CD',
  'Accessibility',
  'Test strategy',
  'Jest',
  'Postman',
]

function daysFromNow(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString()
}

export const SAMPLE_APPLICATIONS: Application[] = [
  { id: 'demo-aurora', title: 'Senior QA Automation Engineer', company: 'Aurora Labs', location: 'San Francisco, CA', status: 'Interview', fit: 94, skills: ['Playwright', 'TypeScript', 'CI/CD'], updatedAt: daysFromNow(-1), followUpAt: daysFromNow(2) },
  { id: 'demo-northstar', title: 'Quality Engineer', company: 'Northstar Health', location: 'Remote · US', status: 'Applied', fit: 88, skills: ['API testing', 'TypeScript', 'SQL'], updatedAt: daysFromNow(-2), followUpAt: daysFromNow(4), remote: true },
  { id: 'demo-figma', title: 'SDET, Product Quality', company: 'Figma', location: 'New York, NY', status: 'Saved', fit: 86, skills: ['Playwright', 'JavaScript', 'Accessibility'], updatedAt: daysFromNow(-3) },
  { id: 'demo-linear', title: 'Staff Test Engineer', company: 'Linear', location: 'Remote · North America', status: 'Assessment', fit: 91, skills: ['TypeScript', 'Test strategy', 'CI/CD'], updatedAt: daysFromNow(-4), followUpAt: daysFromNow(1), remote: true },
  { id: 'demo-vercel', title: 'QA Engineer, Platform', company: 'Vercel', location: 'Remote · US', status: 'Saved', fit: 82, skills: ['Playwright', 'API testing'], updatedAt: daysFromNow(-5), remote: true },
  { id: 'demo-stripe', title: 'Software Engineer in Test', company: 'Stripe', location: 'Seattle, WA', status: 'HR discussion', fit: 89, skills: ['Selenium', 'JavaScript', 'SQL'], updatedAt: daysFromNow(-6), followUpAt: daysFromNow(3) },
  { id: 'demo-notion', title: 'Quality Engineering Lead', company: 'Notion', location: 'San Francisco, CA', status: 'Ready to apply', fit: 77, skills: ['Test strategy', 'Accessibility'], updatedAt: daysFromNow(-7) },
  { id: 'demo-webflow', title: 'Senior QA Engineer', company: 'Webflow', location: 'Remote · US', status: 'Offer', fit: 93, skills: ['Cypress', 'TypeScript', 'API testing'], updatedAt: daysFromNow(-8), remote: true },
  { id: 'demo-github', title: 'Software QA Engineer', company: 'GitHub', location: 'Remote · US', status: 'Rejected', fit: 72, skills: ['Playwright', 'CI/CD'], updatedAt: daysFromNow(-12), remote: true },
  { id: 'demo-figjam', title: 'Test Automation Engineer', company: 'FigJam Studio', location: 'Austin, TX', status: 'Follow-up', fit: 79, skills: ['Jest', 'Postman', 'SQL'], updatedAt: daysFromNow(-9), followUpAt: daysFromNow(-1) },
]
