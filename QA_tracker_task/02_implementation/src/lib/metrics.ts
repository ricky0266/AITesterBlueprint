import type { Application } from '../types'

export function calculateCareerMetrics(applications: Application[], now = new Date()) {
  const active = applications.filter((app) => !['Rejected', 'Withdrawn'].includes(app.status))
  const interviews = applications.filter((app) => ['Interview', 'HR discussion'].includes(app.status)).length
  const due = applications.filter((app) =>
    app.followUpAt
    && new Date(app.followUpAt) <= now
    && !['Rejected', 'Withdrawn', 'Offer'].includes(app.status),
  ).length
  const offered = applications.filter((app) => app.status === 'Offer').length
  const fit = applications.length
    ? Math.round(applications.reduce((sum, app) => sum + app.fit, 0) / applications.length)
    : 0
  return { active: active.length, interviews, due, offered, fit }
}
