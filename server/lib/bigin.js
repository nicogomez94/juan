const accountsUrl = 'https://accounts.zoho.com/oauth/v2/token'
const apiUrl = 'https://www.zohoapis.com/bigin/v2'
const requestTimeout = 8_000
const closingDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Argentina/Buenos_Aires',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

let cachedToken
let tokenRequest

function getConfig() {
  const {
    BIGIN_CLIENT_ID: clientId,
    BIGIN_CLIENT_SECRET: clientSecret,
    BIGIN_REFRESH_TOKEN: refreshToken,
    BIGIN_PIPELINE_ID: pipelineId,
    BIGIN_PIPELINE_NAME: pipelineName,
    BIGIN_SUB_PIPELINE: subPipeline,
    BIGIN_STAGE: stage,
  } = process.env

  if ([clientId, clientSecret, refreshToken, pipelineId, pipelineName, subPipeline, stage].every(Boolean)) {
    return { clientId, clientSecret, refreshToken, pipelineId, pipelineName, subPipeline, stage }
  }

  return null
}

function providerError(operation, status, code = '') {
  const safeCode = /^[A-Za-z_0-9]+$/.test(code) ? ` ${code}` : ''
  return new Error(`${operation}: HTTP ${status}${safeCode}`)
}

async function refreshAccessToken({ clientId, clientSecret, refreshToken }) {
  const response = await fetch(accountsUrl, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
    signal: AbortSignal.timeout(requestTimeout),
  })
  const body = await response.json().catch(() => null)

  if (!response.ok || !body?.access_token) {
    throw providerError('OAuth Bigin', response.status, body?.error)
  }

  cachedToken = {
    value: body.access_token,
    expiresAt: Date.now() + (Number(body.expires_in) || 3600) * 1000 - 60_000,
  }
  return cachedToken.value
}

function getAccessToken(config) {
  if (cachedToken?.expiresAt > Date.now()) return cachedToken.value
  tokenRequest ||= refreshAccessToken(config).finally(() => { tokenRequest = undefined })
  return tokenRequest
}

async function callBigin(config, path, record) {
  const token = await getAccessToken(config)
  const response = await fetch(`${apiUrl}${path}`, {
    method: record ? 'POST' : 'GET',
    headers: {
      Authorization: `Zoho-oauthtoken ${token}`,
      ...(record ? { 'Content-Type': 'application/json' } : {}),
    },
    body: record ? JSON.stringify({ data: [record] }) : undefined,
    signal: AbortSignal.timeout(requestTimeout),
  })

  if (response.status === 204) return []
  if (response.status === 401 && cachedToken?.value === token) cachedToken = undefined

  const body = await response.json().catch(() => null)
  const result = body?.data?.[0]

  if (record && result?.code === 'DUPLICATE_DATA') return body.data

  if (!response.ok || !Array.isArray(body?.data) || (record && result?.status !== 'success')) {
    throw providerError(path.split('?')[0], response.status, result?.code || body?.code)
  }
  return body.data
}

async function findContact(config, email) {
  const query = new URLSearchParams({ email, fields: 'Email' })
  const contacts = await callBigin(config, `/Contacts/search?${query}`)
  return contacts.find(contact => contact.Email?.toLowerCase() === email.toLowerCase())?.id
}

async function getContactId(config, submission) {
  const existingId = await findContact(config, submission.email)
  if (existingId) return existingId

  const [result] = await callBigin(config, '/Contacts', {
    Last_Name: (submission.lastName || submission.name).slice(0, 80),
    ...(submission.firstName ? { First_Name: submission.firstName.slice(0, 40) } : {}),
    ...(submission.phone ? { Mobile: submission.phone.slice(0, 30) } : {}),
    Email: submission.email,
  })

  const id = result.details?.id || await findContact(config, submission.email)
  if (!id) throw new Error('Bigin no devolvió el ID del contacto')
  return id
}

async function createInquiry(config, submission, contactId) {
  const type = submission.source === 'careers' ? 'Postulación web' : 'Consulta web'
  const title = `${type} - ${submission.name}`.slice(0, 80)
  const message = submission.message.length <= 32000
    ? submission.message
    : submission.message.slice(0, 31940) + '\n\nVer texto completo en el aviso por correo.'
  const [result] = await callBigin(config, '/Pipelines', {
    Deal_Name: `${title} [${submission.id}]`,
    Pipeline: { id: config.pipelineId, name: config.pipelineName },
    Sub_Pipeline: config.subPipeline,
    Stage: config.stage,
    Contact_Name: { id: contactId },
    Description: message,
    Closing_Date: closingDate.format(Date.now() + 7 * 86_400_000),
  })

  const nameAlreadyExists = result.code === 'DUPLICATE_DATA' && result.details?.api_name === 'Deal_Name'
  if (!result.details?.id && !nameAlreadyExists) throw new Error('Bigin no confirmó la consulta')
  if (result.code === 'DUPLICATE_DATA' && !nameAlreadyExists) throw new Error('Bigin detectó un duplicado en otro campo')
  return result.details?.id
}

module.exports = { getConfig, getContactId, createInquiry }
