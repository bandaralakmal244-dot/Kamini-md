
const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    downloadMediaMessage,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
    Browsers
} = require('@whiskeysockets/baileys')

const pino = require('pino')
const http = require('http')
const fs = require('fs')
const path = require('path')
const menu = require('./menu.js')
const setting = require('./setting.js')
const botStartTime = Date.now()
const group = require('./group.js')
const basic = require('./basic.js')
const features = require('./features.js')
const ai = require('./ai.js')
const profile = require('./profile.js')
const fun = require('./fun.js')
const converter = require('./converter.js')
const song = require('./song.js')
const pairingState = require('./pairing-state.js')

// HIDE BAILEYS SESSION DEBUG LOGS
const util = require('util');

function filterBaileysLogs(original) {
    return (...args) => {
        const output = util.format(...args);

        if (
            output.includes('Closing session:') ||
            output.includes('SessionEntry') ||
            output.includes('Decrypted message with closed session.')
        ) return;

        original(...args);
    };
}

console.log = filterBaileysLogs(console.log);
console.info = filterBaileysLogs(console.info);
console.warn = filterBaileysLogs(console.warn);
// HIDE UNNECESSARY BAILEYS LOGS
const originalLog = console.log.bind(console)

console.log = (...args) => {
    const message = String(args[0] || '')

    if (
        message.startsWith('Closing session:') ||
        message.startsWith('Decrypted message with closed session.')
    ) {
        return
    }

    originalLog(...args)
}

function getUptime() {
    const ms = Date.now() - botStartTime

    const days = Math.floor(ms / 86400000)
    const hours = Math.floor(ms / 3600000) % 24
    const minutes = Math.floor(ms / 60000) % 60
    const seconds = Math.floor(ms / 1000) % 60

    return `${days}d ${hours}h ${minutes}m ${seconds}s`
}

let reconnectTimer = null
let reconnectAttempt = 0
let activeSocket = null
let reconnecting = false
let pairingPhoneNumber = ''

async function startBot(phoneNumber = '') {
    if (phoneNumber) pairingPhoneNumber = phoneNumber

    const { state, saveCreds } = await useMultiFileAuthState('session')
    const { version } = await fetchLatestBaileysVersion().catch(() => ({}))
    const logger = pino({ level: 'silent' })

    const sock = makeWASocket({
        version,
        logger,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger)
        },
        printQRInTerminal: false,
        browser: Browsers.ubuntu('Chrome'),
        markOnlineOnConnect: false,
        syncFullHistory: false,
        generateHighQualityLinkPreview: false
    })

    activeSocket = sock
    pairingState.sock = sock
    pairingState.status = 'connecting'
    pairingState.qr = null
    sock.ev.on('creds.update', saveCreds)

    // Keep the connection listener active before requesting a pairing code.
    // The DOC pairing flow waits 4 seconds for the WebSocket handshake first.
    sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
        if (activeSocket !== sock) return

        if (connection === 'connecting') pairingState.status = 'connecting'

        if (connection === 'open') {
            reconnectAttempt = 0
            reconnecting = false
            pairingState.status = 'connected'
            pairingState.qr = null
            console.log('⚡ 𝐊𝐀𝐌𝐈𝐌𝐈 𝐌𝐃💋 CONNECTED ✅')
        }

        if (connection === 'close') {
            pairingState.status = 'disconnected'
            pairingState.qr = null

            const statusCode = lastDisconnect?.error?.output?.statusCode ||
                lastDisconnect?.error?.data?.statusCode

            if (statusCode === DisconnectReason.loggedOut) {
                console.log('❌ WhatsApp session logged out. Remove the session folder only if you want to pair again.')
                return
            }

            if (reconnectTimer) clearTimeout(reconnectTimer)
            if (reconnecting) return

            reconnecting = true
            reconnectAttempt += 1
            const delay = Math.min(
                state.creds.registered
                    ? 5000 * (2 ** (reconnectAttempt - 1))
                    : 10000 * reconnectAttempt,
                60000
            )
            const nextPhone = state.creds.registered ? '' : pairingPhoneNumber

            console.error(state.creds.registered
                ? `♻️ WhatsApp disconnected. Reconnecting in ${Math.ceil(delay / 1000)}s (attempt ${reconnectAttempt})...`
                : `❌ Pairing connection closed before linking. Retrying with a fresh connection in ${Math.ceil(delay / 1000)}s...`)

            reconnectTimer = setTimeout(() => {
                reconnectTimer = null
                reconnecting = false
                if (activeSocket !== sock) return
                startBot(nextPhone).catch(error =>
                    console.error('Reconnect failed:', error.stack || error.message)
                )
            }, delay)
        }
    })

    // DOC pairing method: request the code only after the socket has had
    // time to establish its initial connection. Never request on a stale socket.
    if (!state.creds.registered && phoneNumber) {
        pairingState.status = 'connecting'
        setTimeout(async () => {
            if (activeSocket !== sock || state.creds.registered ||
                pairingState.status === 'disconnected') return

            try {
                const normalizedNumber = String(phoneNumber).replace(/\D/g, '')
                if (!/^[1-9]\d{7,14}$/.test(normalizedNumber)) {
                    throw new Error('Invalid phone number. Include country code, digits only.')
                }

                const code = await sock.requestPairingCode(normalizedNumber)

                if (activeSocket !== sock || state.creds.registered ||
                    pairingState.status === 'disconnected') return

                console.log('\n╔══════════════════════════════════╗')
                console.log('║         𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃 𝐏𝐀𝐈𝐑𝐈𝐍𝐆 𝐂𝐎𝐃𝐄    ║')
                console.log('╚══════════════════════════════════╝')
                console.log(`  Number : ${normalizedNumber}`)
                console.log(`  Code   : ${String(code).match(/.{1,4}/g)?.join('-') || code}`)
                console.log('\nWhatsApp → Linked Devices → Link with phone number instead')
                console.log('Enter the code exactly as displayed. Do not share it.\n')
                pairingState.pairingCode = String(code).match(/.{1,4}/g)?.join('-') || String(code)
                pairingState.phoneNumber = normalizedNumber
                pairingState.status = 'pairing'
            } catch (error) {
                pairingState.status = 'error'
                console.error('❌ Pairing code request failed:', error?.message || error)
                console.error('The bot will retry with a fresh connection if WhatsApp closes. Check the number and hosting network.')
            }
        }, 4000)
    }

    // MESSAGE HANDLER
    sock.ev.on('messages.upsert', async (m) => {
        console.log(
    '📩 MESSAGE EVENT:',
    m.type,
    'COUNT:',
    m.messages?.length
)

for (const incoming of m.messages || []) {
    console.log(
        '📌 INCOMING JID:',
        incoming.key?.remoteJid
    )
}
        try {
            const msg = m.messages[0]
            if (!msg) return

            // STATUS & MESSAGE FEATURES
for (const incoming of m.messages) {
    await features.handleMessages(sock, incoming)
}
            // GROUP EVENTS
            await group.handleEvents(sock, msg)

            if (!msg.message) return

            const text =
                msg.message.conversation ||
                msg.message.extendedTextMessage?.text ||
                ''

            const from = msg.key.remoteJid

            // SHOW ONLY REAL TEXT MESSAGES
            if (text.trim()) {
                console.log('Message awa:', text, '-', from)
            }

            // COMMAND AUTO REACTION
            const cmd = text.trim().toLowerCase().split(/\s+/)[0]

            const commandReactions = {
                '.menu': '🐉',
                '.setting': '🛠️',
                '.groupinfo': '👥',
                '.grouplink': '🔗',
                '.tagall': '📳',
                '.hidetag': '💀',
                '.ping': '📌'
            }

            if (commandReactions[cmd]) {
                try {
                    await sock.sendMessage(from, {
                        react: {
                            text: commandReactions[cmd],
                            key: msg.key
                        }
                    })
                } catch (error) {
                    console.log('Command React Error:', error.message)
                }
            }

            // OWNER SYSTEM
            const sender = msg.key.participant || msg.key.remoteJid

            function normalizeNumber(jid) {
                if (!jid) return ''
                return String(jid)
                    .split('@')[0]
                    .replace(/:\d+$/, '')
                    .replace(/\D/g, '')
            }

            const OWNER_NUMBER = '94772147635'
            const senderNumber = normalizeNumber(sender)

            const isOwner =
                msg.key.fromMe === true ||
                senderNumber === OWNER_NUMBER

// SONG REPLY HANDLER
const songReplyHandled = await song.handleReply(
    sock, from, msg, text
)
if (songReplyHandled) return

// SONG COMMAND
if (text.trim().toLowerCase().startsWith('.song')) {
    const songHandled = await song.handleCommand(
        sock, from, msg, text
    )
    if (songHandled) return
}
              
             // OWNER PROFILE COMMANDS
const profileHandled = await profile.handleProfile(
    sock, from, msg, text, isOwner
)

if (profileHandled) return

// CONVERTER COMMANDS
const converterHandled = await converter.handleConverter(
    sock, from, msg, text
)
if (converterHandled) return

// FUN COMMANDS
const funHandled = await fun.handleFun(
    sock, from, msg, text
)

if (funHandled) return

            // MENU INFORMATION
            const menuInfo = {
                userName: msg.pushName || 'User',
                uptime: getUptime(),
                commandTime: new Date().toLocaleString(
                    'en-GB',
                    { timeZone: 'Asia/Colombo' }
                )
            }

            // MENU REPLY HANDLER
            const menuHandled = await menu.handleMenuReply(
                sock, from, msg, text, menuInfo
            )

            if (menuHandled) return

            // SETTINGS PANEL
            const handled = await setting(
                sock, from, msg, text, isOwner
            )

            if (handled) return

            // BOT MODE
            const modeText = text.trim()

            if (modeText.toLowerCase().startsWith('.mode')) {
                if (!isOwner) {
                    await sock.sendMessage(from, {
                        text: '❌ Owner Only Command!'
                    }, { quoted: msg })
                    return
                }

                const selectedMode =
                    modeText.split(/\s+/)[1]?.toLowerCase()

                const modes = ['public', 'inbox', 'private']

                if (!modes.includes(selectedMode)) {
                    await sock.sendMessage(from, {
                        text: `╭━━〔 ⚡ 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃 💋 〕━━╮
┃
┃ 🤖 BOT MODE SETTINGS
┃
┃ .mode public
┃ .mode inbox
┃ .mode private
┃
╰━━━━━━━━━━━━━━━━━━╯`
                    }, { quoted: msg })
                    return
                }

                setting.updateSetting('botMode', selectedMode)

                await sock.sendMessage(from, {
                    text: `✅ BOT MODE UPDATED!

⚡ New Mode: ${selectedMode.toUpperCase()}`
                }, { quoted: msg })

                return
            }

            // CHECK BOT MODE
            const botMode =
                setting.getSettings().botMode || 'public'

            if (botMode === 'inbox' && from.endsWith('@g.us')) {
                return
            }

            if (botMode === 'private' && !isOwner) {
                return
            }

            // AI COMMANDS
            const aiHandled = await ai.handleAI(
                sock, from, msg, text
            )

            if (aiHandled) return

            // BASIC COMMANDS
            const basicHandled = await basic(
                sock, from, msg, text
            )

            if (basicHandled) return

            // GROUP COMMANDS
            const groupHandled = await group.handleCommand(
                sock, from, msg, text, isOwner
            )

            if (groupHandled) return

            // MENU
            if (text.toLowerCase() === '.menu') {
                await menu(sock, from, menuInfo)
                return
            }

            // HI
            if (text.toLowerCase() === '.hi') {
                await sock.sendMessage(from, {
                    text: 'Hi bn! Mama online ✅'
                })
                return
            }

        } catch (error) {
            console.log('Message Handler Error:', error.message)
        }
    })
}

// Lightweight website + pairing API. Set PAIRING_API_KEY in Railway Variables.
const publicDir = path.join(__dirname, 'public')
const mimeTypes = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.css': 'text/css', '.js': 'text/javascript' }
let lastPairRequest = 0

function sendJson(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(data))
}

const webServer = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    if (req.method === 'GET' && url.pathname === '/api/status') {
        return sendJson(res, 200, { status: pairingState.status, connected: pairingState.status === 'connected' })
    }
    if (req.method === 'POST' && url.pathname === '/api/pair') {
        const expectedKey = process.env.PAIRING_API_KEY
        if (!expectedKey) return sendJson(res, 503, { error: 'Server setup incomplete: PAIRING_API_KEY is not configured in Railway Variables.' })
        if (req.headers['x-api-key'] !== expectedKey) return sendJson(res, 401, { error: 'Invalid website access key.' })
        if (pairingState.status === 'connected') return sendJson(res, 409, { error: 'WhatsApp is already connected.' })
        if (pairingState.pairingBusy) return sendJson(res, 429, { error: 'A pairing request is already running. Please wait.' })
        if (Date.now() - lastPairRequest < 30000) return sendJson(res, 429, { error: 'Please wait 30 seconds before requesting another code.' })
        let body = ''
        for await (const chunk of req) {
            body += chunk
            if (body.length > 2048) return sendJson(res, 413, { error: 'Request too large.' })
        }
        let phone
        try { phone = String(JSON.parse(body || '{}').phone || '').replace(/\D/g, '') }
        catch { return sendJson(res, 400, { error: 'Invalid request.' }) }
        if (!/^[1-9]\d{7,14}$/.test(phone)) return sendJson(res, 400, { error: 'Enter 8–15 digits including country code.' })
        if (!pairingState.sock) return sendJson(res, 503, { error: 'WhatsApp connection is starting. Wait a few seconds and try again.' })
        pairingState.pairingBusy = true
        lastPairRequest = Date.now()
        try {
            if (pairingState.status === 'disconnected' || pairingState.status === 'error') {
                return sendJson(res, 503, { error: 'WhatsApp socket is disconnected. Restart the Railway service and try again.' })
            }
            // Allow the initial WhatsApp WebSocket handshake to settle before requesting a code.
            await new Promise(resolve => setTimeout(resolve, 4000))
            if (!pairingState.sock || pairingState.status === 'disconnected') {
                return sendJson(res, 503, { error: 'WhatsApp connection closed. Restart the Railway service and try again.' })
            }
            const code = await pairingState.sock.requestPairingCode(phone)
            pairingState.pairingCode = String(code).match(/.{1,4}/g)?.join('-') || String(code)
            pairingState.phoneNumber = phone
            pairingState.status = 'pairing'
            console.log(`🔐 Pairing code generated for ${phone}. Keep it private.`)
            return sendJson(res, 200, { code: pairingState.pairingCode, status: pairingState.status })
        } catch (error) {
            pairingState.status = 'error'
            return sendJson(res, 502, { error: error?.message || 'Could not request a pairing code from WhatsApp.' })
        } finally {
            pairingState.pairingBusy = false
        }
    }
    if (req.method === 'GET') {
        const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1))
        const file = path.resolve(publicDir, requested)
        if (!file.startsWith(publicDir + path.sep) && file !== path.join(publicDir, 'index.html')) return sendJson(res, 403, { error: 'Forbidden' })
        fs.readFile(file, (err, data) => {
            if (err) return sendJson(res, 404, { error: 'Not found' })
            res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
            res.end(data)
        })
        return
    }
    sendJson(res, 404, { error: 'Not found' })
})

async function boot() {
    try {
        const { state } = await useMultiFileAuthState('session')
        if (state.creds.registered) {
            console.log('🔐 Existing WhatsApp session found. Reconnecting...')
            await startBot('')
        } else {
            console.log('🌐 KAMINI MD pairing website is ready. Enter the phone number on the website.')
            await startBot('')
        }
        const port = Number(process.env.PORT || 3000)
        webServer.listen(port, '0.0.0.0', () => console.log(`🌹 KAMINI MD website listening on port ${port}`))
    } catch (error) {
        console.error('❌ Bot startup failed:', error.stack || error.message)
        process.exitCode = 1
    }
}

boot()
