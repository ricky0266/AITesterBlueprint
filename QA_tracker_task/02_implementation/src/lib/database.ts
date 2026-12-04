import { openDB } from 'idb'
import type { DBSchema, IDBPDatabase } from 'idb'
import { z } from 'zod'
import { APPLICATION_STAGES, SAMPLE_APPLICATIONS } from '../data'
import type { Application, Interview, JournalEntry, Recruiter, Resume, StoreName } from '../types'

interface NexusDatabase extends DBSchema {
  applications: { key: string; value: Application; indexes: { 'by-status': Application['status']; 'by-updated': string } }
  resumes: { key: string; value: Resume; indexes: { 'by-created': string } }
  interviews: { key: string; value: Interview; indexes: { 'by-created': string } }
  recruiters: { key: string; value: Recruiter; indexes: { 'by-company': string } }
  journal: { key: string; value: JournalEntry; indexes: { 'by-created': string } }
}

const STORE_NAMES: StoreName[] = ['applications', 'resumes', 'interviews', 'recruiters', 'journal']
let databasePromise: Promise<IDBPDatabase<NexusDatabase>> | undefined

function database() {
  databasePromise ??= openDB<NexusDatabase>('nexus-career-os', 1, {
    upgrade(db) {
      const applications = db.createObjectStore('applications', { keyPath: 'id' })
      applications.createIndex('by-status', 'status')
      applications.createIndex('by-updated', 'updatedAt')
      const resumes = db.createObjectStore('resumes', { keyPath: 'id' })
      resumes.createIndex('by-created', 'createdAt')
      const interviews = db.createObjectStore('interviews', { keyPath: 'id' })
      interviews.createIndex('by-created', 'createdAt')
      const recruiters = db.createObjectStore('recruiters', { keyPath: 'id' })
      recruiters.createIndex('by-company', 'company')
      const journal = db.createObjectStore('journal', { keyPath: 'id' })
      journal.createIndex('by-created', 'createdAt')
    },
  })
  return databasePromise
}

export async function getRecords<T extends StoreName>(store: T): Promise<NexusDatabase[T]['value'][]> {
  const db = await database()
  return db.getAll(store)
}

export async function saveRecord<T extends StoreName>(store: T, record: NexusDatabase[T]['value']) {
  const db = await database()
  await db.put(store, record)
}

export async function deleteRecord(store: StoreName, id: string) {
  const db = await database()
  await db.delete(store, id)
}

export async function seedDatabase(force = false) {
  const db = await database()
  const existing = await db.count('applications')
  if (!force && existing > 0) return
  const tx = db.transaction(STORE_NAMES, 'readwrite')
  if (force) await Promise.all(STORE_NAMES.map((store) => tx.objectStore(store).clear()))
  await Promise.all(SAMPLE_APPLICATIONS.map((application) => tx.objectStore('applications').put(application)))
  await tx.done
}

export async function exportDatabase() {
  const entries = await Promise.all(STORE_NAMES.map(async (store) => [store, await getRecords(store)] as const))
  return { schemaVersion: 1, exportedAt: new Date().toISOString(), data: Object.fromEntries(entries) }
}

const backupSchema = z.object({
  schemaVersion: z.literal(1),
  data: z.object({
    applications: z.array(z.object({
      id: z.string().min(1), title: z.string(), company: z.string(), location: z.string(),
      status: z.enum(APPLICATION_STAGES), fit: z.number().int().min(0).max(100),
      skills: z.array(z.string()), updatedAt: z.string(), followUpAt: z.string().optional(), remote: z.boolean().optional(),
    })),
    resumes: z.array(z.object({ id: z.string().min(1), name: z.string(), role: z.string(), content: z.string(), createdAt: z.string() })),
    interviews: z.array(z.object({ id: z.string().min(1), role: z.string(), company: z.string(), createdAt: z.string(), questions: z.array(z.string()), answers: z.array(z.string()) })),
    recruiters: z.array(z.object({ id: z.string().min(1), name: z.string(), company: z.string(), email: z.string(), createdAt: z.string() })),
    journal: z.array(z.object({ id: z.string().min(1), body: z.string(), createdAt: z.string() })),
  }),
})

export async function importDatabase(input: unknown) {
  const parsed = backupSchema.safeParse(input)
  if (!parsed.success) throw new Error('This backup is not valid NEXUS data. No records were changed.')
  const db = await database()
  const tx = db.transaction(STORE_NAMES, 'readwrite')
  await Promise.all(STORE_NAMES.map((store) => tx.objectStore(store).clear()))
  const data = parsed.data.data
  await Promise.all([
    ...data.applications.map((record) => tx.objectStore('applications').put(record)),
    ...data.resumes.map((record) => tx.objectStore('resumes').put(record)),
    ...data.interviews.map((record) => tx.objectStore('interviews').put(record)),
    ...data.recruiters.map((record) => tx.objectStore('recruiters').put(record)),
    ...data.journal.map((record) => tx.objectStore('journal').put(record)),
  ])
  await tx.done
}
