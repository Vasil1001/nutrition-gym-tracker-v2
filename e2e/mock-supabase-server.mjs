import http from 'node:http'
import crypto from 'node:crypto'

const PORT = Number(process.env.MOCK_SUPABASE_PORT || 54329)
const HOST = '127.0.0.1'

const usersById = new Map()
const usersByEmail = new Map()
const sessionsByAccessToken = new Map()
const sessionsByRefreshToken = new Map()

let nextFoodId = 1
const tables = {
  foods: [],
  food_summaries: [],
  user_targets: [],
  meals: []
}

function resetState() {
  usersById.clear()
  usersByEmail.clear()
  sessionsByAccessToken.clear()
  sessionsByRefreshToken.clear()
  nextFoodId = 1
  tables.foods = []
  tables.food_summaries = []
  tables.user_targets = []
  tables.meals = []
}

function makeJwt(user) {
  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      aud: 'authenticated',
      role: 'authenticated',
      email: user.email || '',
      is_anonymous: Boolean(user.is_anonymous),
      iat: now,
      exp: now + 3600
    })
  ).toString('base64url')
  return `${header}.${payload}.mock-signature`
}

function issueSession(user) {
  const access_token = makeJwt(user)
  const refresh_token = `refresh_${crypto.randomUUID()}`
  const expires_in = 3600
  const expires_at = Math.floor(Date.now() / 1000) + expires_in
  const session = {
    access_token,
    token_type: 'bearer',
    expires_in,
    expires_at,
    refresh_token,
    user
  }
  sessionsByAccessToken.set(access_token, session)
  sessionsByRefreshToken.set(refresh_token, session)
  return session
}

function publicUser(user) {
  const { password: _password, ...rest } = user
  return rest
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader(
    'Access-Control-Allow-Headers',
    req.headers['access-control-request-headers'] ||
      'authorization, apikey, content-type, x-client-info, x-supabase-api-version, prefer, accept, range'
  )
  res.setHeader('Access-Control-Expose-Headers', 'content-range')
}

function sendJson(req, res, statusCode, body) {
  setCorsHeaders(req, res)
  res.writeHead(statusCode, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) return null
  const token = authHeader.slice('Bearer '.length).trim()
  const session = sessionsByAccessToken.get(token)
  if (session) return session.user

  // Also support decoding valid JWT created earlier if session map missed it across hot calls
  const parts = token.split('.')
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
      if (payload?.sub && usersById.has(payload.sub)) {
        return usersById.get(payload.sub)
      }
    } catch {
      return null
    }
  }
  return null
}

function applyPostgrestQuery(rows, searchParams) {
  let result = [...rows]

  for (const [key, value] of searchParams.entries()) {
    if (['select', 'order', 'limit', 'offset', 'columns'].includes(key)) continue
    if (value.startsWith('eq.')) {
      const target = value.slice(3)
      result = result.filter((row) => String(row[key]) === target)
    }
  }

  const orderParam = searchParams.get('order')
  if (orderParam) {
    const [col, dir] = orderParam.split('.')
    const desc = dir === 'desc'
    result.sort((a, b) => {
      const av = a[col]
      const bv = b[col]
      if (av === bv) return 0
      if (av === undefined || av === null) return 1
      if (bv === undefined || bv === null) return -1
      const cmp = av < bv ? -1 : 1
      return desc ? -cmp : cmp
    })
  }

  const limitParam = searchParams.get('limit')
  if (limitParam) {
    const limit = Number(limitParam)
    if (Number.isFinite(limit) && limit >= 0) {
      result = result.slice(0, limit)
    }
  }

  return result
}

const server = http.createServer(async (req, res) => {
  try {
    setCorsHeaders(req, res)

    if (req.method === 'OPTIONS') {
      res.writeHead(204)
      res.end()
      return
    }

    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`)
    const { pathname, searchParams } = url

    if (req.method === 'GET' && pathname === '/health') {
      sendJson(req, res, 200, { ok: true })
      return
    }

    if (req.method === 'POST' && pathname === '/__test/reset') {
      resetState()
      sendJson(req, res, 200, { ok: true })
      return
    }

    // ---------------- GoTrue Auth Endpoints ----------------
    if (req.method === 'POST' && pathname === '/auth/v1/signup') {
      const body = await readJsonBody(req)
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''

      if (!email) {
        // Anonymous guest sign-in
        const user = {
          id: crypto.randomUUID(),
          aud: 'authenticated',
          role: 'authenticated',
          email: '',
          is_anonymous: true,
          app_metadata: { provider: 'anonymous', providers: ['anonymous'] },
          user_metadata: body.data || {},
          created_at: new Date().toISOString()
        }
        usersById.set(user.id, user)
        const session = issueSession(publicUser(user))
        sendJson(req, res, 200, session)
        return
      }

      if (usersByEmail.has(email)) {
        sendJson(req, res, 422, {
          code: 'user_already_exists',
          message: 'User already registered'
        })
        return
      }

      const user = {
        id: crypto.randomUUID(),
        aud: 'authenticated',
        role: 'authenticated',
        email,
        password,
        is_anonymous: false,
        app_metadata: { provider: 'email', providers: ['email'] },
        user_metadata: body.data || {},
        created_at: new Date().toISOString()
      }
      usersById.set(user.id, user)
      usersByEmail.set(email, user)

      if (email.startsWith('confirm-')) {
        sendJson(req, res, 200, {
          ...publicUser(user),
          confirmation_sent_at: new Date().toISOString()
        })
        return
      }

      const session = issueSession(publicUser(user))
      sendJson(req, res, 200, session)
      return
    }

    if (req.method === 'POST' && pathname === '/auth/v1/token') {
      const body = await readJsonBody(req)
      const grantType = searchParams.get('grant_type') || body.grant_type

      if (grantType === 'refresh_token') {
        const prev = sessionsByRefreshToken.get(body.refresh_token)
        if (!prev) {
          sendJson(req, res, 400, {
            error: 'invalid_grant',
            error_description: 'Invalid Refresh Token',
            message: 'Invalid Refresh Token'
          })
          return
        }
        const nextSession = issueSession(prev.user)
        sendJson(req, res, 200, nextSession)
        return
      }

      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''
      const user = usersByEmail.get(email)

      if (!user || user.password !== password) {
        sendJson(req, res, 400, {
          error: 'invalid_grant',
          error_description: 'Invalid login credentials',
          message: 'Invalid login credentials'
        })
        return
      }

      const session = issueSession(publicUser(user))
      sendJson(req, res, 200, session)
      return
    }

    if (req.method === 'GET' && pathname === '/auth/v1/user') {
      const user = getAuthenticatedUser(req)
      if (!user) {
        sendJson(req, res, 401, { message: 'Invalid token' })
        return
      }
      sendJson(req, res, 200, publicUser(user))
      return
    }

    if (req.method === 'PUT' && pathname === '/auth/v1/user') {
      const user = getAuthenticatedUser(req)
      if (!user) {
        sendJson(req, res, 401, { message: 'Invalid token' })
        return
      }
      const body = await readJsonBody(req)
      const stored = usersById.get(user.id)
      if (stored && typeof body.password === 'string') {
        stored.password = body.password
      }
      sendJson(req, res, 200, publicUser(stored || user))
      return
    }

    if (req.method === 'POST' && pathname === '/auth/v1/recover') {
      sendJson(req, res, 200, {})
      return
    }

    if (req.method === 'POST' && pathname === '/auth/v1/logout') {
      const authHeader = req.headers.authorization || ''
      if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice('Bearer '.length).trim()
        const session = sessionsByAccessToken.get(token)
        if (session) {
          sessionsByAccessToken.delete(token)
          sessionsByRefreshToken.delete(session.refresh_token)
        }
      }
      res.writeHead(204)
      res.end()
      return
    }

    // ---------------- PostgREST Endpoints ----------------
    if (pathname.startsWith('/rest/v1/')) {
      const tableName = pathname.slice('/rest/v1/'.length)
      if (!Object.prototype.hasOwnProperty.call(tables, tableName)) {
        sendJson(req, res, 404, { message: `Unknown table: ${tableName}` })
        return
      }

      const user = getAuthenticatedUser(req)
      if (!user) {
        sendJson(req, res, 401, { message: 'JWT required' })
        return
      }

      const accept = String(req.headers.accept || '')
      const wantsSingleObject = accept.includes('application/vnd.pgrst.object+json')
      const tableRows = tables[tableName]

      if (req.method === 'GET') {
        const userRows = tableRows.filter((r) => r.user_id === user.id)
        const filtered = applyPostgrestQuery(userRows, searchParams)
        if (wantsSingleObject) {
          if (filtered.length !== 1) {
            sendJson(req, res, 406, {
              code: 'PGRST116',
              details: `The result contains ${filtered.length} rows`,
              hint: null,
              message: 'JSON object requested, multiple (or no) rows returned'
            })
            return
          }
          sendJson(req, res, 200, filtered[0])
          return
        }
        sendJson(req, res, 200, filtered)
        return
      }

      if (req.method === 'POST') {
        const body = await readJsonBody(req)
        const incomingList = Array.isArray(body) ? body : [body]
        const inserted = incomingList.map((item) => {
          const id =
            item.id !== undefined
              ? item.id
              : tableName === 'foods'
                ? nextFoodId++
                : crypto.randomUUID()
          const row = {
            ...item,
            id,
            user_id: item.user_id || user.id,
            created_at: item.created_at || new Date().toISOString()
          }
          tableRows.push(row)
          return row
        })

        if (wantsSingleObject) {
          sendJson(req, res, 201, inserted[0])
          return
        }
        sendJson(req, res, 201, inserted)
        return
      }

      if (req.method === 'PATCH') {
        const body = await readJsonBody(req)
        const userRows = tableRows.filter((r) => r.user_id === user.id)
        const matching = applyPostgrestQuery(userRows, searchParams)
        const matchingSet = new Set(matching)
        const updated = []
        for (let i = 0; i < tableRows.length; i += 1) {
          if (matchingSet.has(tableRows[i])) {
            tableRows[i] = { ...tableRows[i], ...body }
            updated.push(tableRows[i])
          }
        }
        if (wantsSingleObject) {
          if (updated.length !== 1) {
            sendJson(req, res, 406, {
              code: 'PGRST116',
              details: `The result contains ${updated.length} rows`,
              hint: null,
              message: 'JSON object requested, multiple (or no) rows returned'
            })
            return
          }
          sendJson(req, res, 200, updated[0])
          return
        }
        sendJson(req, res, 200, updated)
        return
      }

      if (req.method === 'DELETE') {
        const userRows = tableRows.filter((r) => r.user_id === user.id)
        const matching = applyPostgrestQuery(userRows, searchParams)
        const matchingSet = new Set(matching)
        tables[tableName] = tableRows.filter((row) => !matchingSet.has(row))
        sendJson(req, res, 200, matching)
        return
      }
    }

    sendJson(req, res, 404, { message: `Unhandled route: ${req.method} ${pathname}` })
  } catch (err) {
    sendJson(req, res, 500, { message: err instanceof Error ? err.message : 'Internal Server Error' })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Mock Supabase server listening at http://${HOST}:${PORT}`)
})

