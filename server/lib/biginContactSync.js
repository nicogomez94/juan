const { PrismaClient } = require('@prisma/client')
const { getConfig, getContactId, createInquiry } = require('./bigin')

const prisma = new PrismaClient()
const retryInterval = 30_000
const leaseDuration = 120_000
let active = false

async function drain(config) {
  if (active) return
  active = true

  try {
    const jobs = await prisma.biginContactSubmission.findMany({
      where: { nextAttemptAt: { lte: new Date() } },
      orderBy: { nextAttemptAt: 'asc' },
      take: 5,
    })

    for (const job of jobs) {
      const claim = await prisma.biginContactSubmission.updateMany({
        where: { id: job.id, nextAttemptAt: job.nextAttemptAt },
        data: { nextAttemptAt: new Date(Date.now() + leaseDuration), attempts: { increment: 1 } },
      })
      if (claim.count === 0) continue

      try {
        const contactId = job.contactId || await getContactId(config, job)
        if (!job.contactId) {
          await prisma.biginContactSubmission.update({ where: { id: job.id }, data: { contactId } })
        }
        const recordId = await createInquiry(config, job, contactId)
        await prisma.biginContactSubmission.delete({ where: { id: job.id } })
        console.info(`Consulta web sincronizada con Bigin: ${job.id} -> ${recordId || 'registro existente'}`)
      } catch (error) {
        const backoff = Math.min(3600_000, retryInterval * 2 ** Math.min(job.attempts, 7))
        await prisma.biginContactSubmission.update({
          where: { id: job.id },
          data: { nextAttemptAt: new Date(Date.now() + backoff) },
        })
        console.warn(`Consulta web pendiente en Bigin: ${job.id} (${error.message})`)
      }
    }
  } catch (error) {
    console.error('No se pudo procesar la cola de Bigin:', error.code || error.name)
  } finally {
    active = false
  }
}

async function enqueueContact(submission) {
  const config = getConfig()
  if (!config) return

  await prisma.biginContactSubmission.create({ data: submission })
  void drain(config)
}

function startContactSync() {
  const config = getConfig()
  if (!config) return

  void drain(config)
  setInterval(() => void drain(config), retryInterval).unref()
}

module.exports = { enqueueContact, startContactSync }
