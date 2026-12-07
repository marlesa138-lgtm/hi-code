const http = require('http')
const fs = require('fs')
const path = require('path')
const { execFile } = require('child_process')

const port = 4175
const projectRoot = __dirname
const databaseDir = path.join(projectRoot, 'database')

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  })
  response.end(JSON.stringify(body))
}

const server = http.createServer((request, response) => {
  if (request.method === 'OPTIONS') {
    sendJson(response, 200, { ok: true })
    return
  }

  if (request.method === 'POST' && request.url === '/api/register') {
    let raw = ''
    request.on('data', (chunk) => { raw += chunk })
    request.on('end', () => {
      let user
      try { user = JSON.parse(raw) } catch { sendJson(response, 400, { ok: false, error: 'JSON inválido' }); return }

      const name = String(user.name || '').trim()
      const lastName = String(user.lastName || '').trim()
      const age = String(user.age || '').trim()
      const email = String(user.email || '').trim()
      const password = String(user.password || '').trim()
      if (!name || !lastName || !age || !email || !password) {
        sendJson(response, 400, { ok: false, error: 'Faltan datos obligatorios' })
        return
      }

      const script = path.join(databaseDir, 'registrar_usuario.ps1')
      const args = [
        '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script,
        '-Name', name,
        '-LastName', lastName,
        '-Age', age,
        '-Email', email,
        '-Password', password,
      ]

      execFile('powershell.exe', args, { windowsHide: true }, (error, stdout) => {
        if (error) {
          const logPath = path.join(databaseDir, 'access-errors.log')
          fs.appendFileSync(logPath, `${new Date().toISOString()} ${error.message}\n`)
          sendJson(response, 500, { ok: false, error: 'No se pudo guardar en Access' })
          return
        }
        sendJson(response, 200, { ok: true, message: stdout.trim() || 'Usuario registrado' })
      })
    })
    return
  }

  sendJson(response, 404, { ok: false, error: 'Ruta no encontrada' })
})

server.listen(port, '127.0.0.1', () => {
  console.log(`HI-CODE Access API escuchando en http://127.0.0.1:${port}`)
})
