import { describe, expect, it } from 'vitest'
import { calculateCareerMetrics } from './metrics'
import type { Application } from '../types'

const now = new Date('2026-12-04T10:00:00.000Z')

function application(overrides: Partial<Application>): Application {
  return {
    id: 'test',
    title: 'QA Engineer',
    company: 'Example',
    location: 'Remote',
    status: 'Applied',
    fit: 80,
    skills: [],
    updatedAt: now.toISOString(),
    ...overrides,
  }
}

describe('calculateCareerMetrics', () => {
  it('derives active stages, interviews, offers, and average fit from saved applications', () => {
    const records = [
      application({ id: '1', status: 'Applied', fit: 80 }),
      application({ id: '2', status: 'Interview', fit: 91 }),
      application({ id: '3', status: 'Offer', fit: 89 }),
      application({ id: '4', status: 'Rejected', fit: 40 }),
      application({ id: '5', status: 'Withdrawn', fit: 50 }),
    ]

    expect(calculateCareerMetrics(records, now)).toEqual({
      active: 3,
      interviews: 1,
      due: 0,
      offered: 1,
      fit: 70,
    })
  })

  it('counts due follow-ups inclusively, excluding closed and offered records', () => {
    const records = [
      application({ id: 'past', followUpAt: '2026-12-03T10:00:00.000Z' }),
      application({ id: 'today', followUpAt: now.toISOString() }),
      application({ id: 'future', followUpAt: '2026-12-05T10:00:00.000Z' }),
      application({ id: 'closed', status: 'Rejected', followUpAt: '2026-12-03T10:00:00.000Z' }),
      application({ id: 'offer', status: 'Offer', followUpAt: '2026-12-03T10:00:00.000Z' }),
    ]

    expect(calculateCareerMetrics(records, now).due).toBe(2)
  })

  it('returns zero-valued metrics for an empty workspace', () => {
    expect(calculateCareerMetrics([], now)).toEqual({ active: 0, interviews: 0, due: 0, offered: 0, fit: 0 })
  })
})
