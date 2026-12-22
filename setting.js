
const fs = require('fs')
const path = require('path')

const configPath = path.join(__dirname, 'settings.json')
const imagePath = path.join(__dirname, 'media', 'bot.jpg')

const defaults = {
    alwaysOnline: true,
    autoTyping: true,
    autoSeen: false,
    autoReact: false,
    statusSeen: false,
    statusReact: false,
    aiStatus: false,
    aiInbox: true,
    aiGroups: false,
    antiLink: false,
    antiSpam: false,
    welcome: true,
    botMode: 'public'
}

let settings = { ...defaults }
const settingMessages = new Map()

function loadSettings() {
    if (fs.existsSync(configPath)) {
        try {
            settings = {
                ...defaults,
                ...JSON.parse(fs.readFileSync(configPath, 'utf8'))
            }
        } catch (err) {
            console.log('Settings load error:', err.message)
        }
    } else {
        saveSettings()
    }
}

function saveSettings() {
    fs.writeFileSync(configPath, JSON.stringify(settings, null, 2))
}

const options = {
    '1': 'alwaysOnline',
    '2': 'autoTyping',
    '3': 'autoSeen',
    '4': 'autoReact',
    '5': 'statusSeen',
    '6': 'statusReact',
    '7': 'aiStatus',
    '8': 'aiInbox',
    '9': 'aiGroups',
    '10': 'antiLink',
    '11': 'antiSpam',
    '12': 'welcome'
}

function panel() {
    const mode = (settings.botMode || 'public').toUpperCase()

    return `
╭━━〔 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 〕━━╮
┃
┃ 👑 BOT CONTROL PANEL
┃ 🤖 BOT MODE: ${mode}
┃
╭━━〔 GENERAL 〕━━╮
┃ 1. Always Online : ${settings.alwaysOnline ? '🟢 ON' : '🔴 OFF'}
┃ 2. Auto Typing   : ${settings.autoTyping ? '🟢 ON' : '🔴 OFF'}
┃ 3. Auto Seen     : ${settings.autoSeen ? '🟢 ON' : '🔴 OFF'}
┃ 4. Auto React    : ${settings.autoReact ? '🟢 ON' : '🔴 OFF'}
╰━━━━━━━━━━━━━━╯

╭━━〔 STATUS 〕━━╮
┃ 5. Status Seen   : ${settings.statusSeen ? '🟢 ON' : '🔴 OFF'}
┃ 6. Status React  : ${settings.statusReact ? '🟢 ON' : '🔴 OFF'}
┃ 7. AI Status     : ${settings.aiStatus ? '🟢 ON' : '🔴 OFF'}
╰━━━━━━━━━━━━━━╯

╭━━〔 AI SYSTEM 〕━━╮
┃ 8. AI Inbox      : ${settings.aiInbox ? '🟢 ON' : '🔴 OFF'}
┃ 9. AI Groups     : ${settings.aiGroups ? '🟢 ON' : '🔴 OFF'}
╰━━━━━━━━━━━━━━╯

╭━━〔 GROUP 〕━━╮
┃ 10. AntiLink     : ${settings.antiLink ? '🟢 ON' : '🔴 OFF'}
┃ 11. AntiSpam     : ${settings.antiSpam ? '🟢 ON' : '🔴 OFF'}
┃ 12. Welcome      : ${settings.welcome ? '🟢 ON' : '🔴 OFF'}
╰━━━━━━━━━━━━━━╯

Reply to THIS panel with a number (1-12).

╰━━〔 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 〕━━╯
`
}

loadSettings()

async function sendPanel(sock, from, msg) {
    let sent

    if (fs.existsSync(imagePath)) {
        sent = await sock.sendMessage(from, {
            image: fs.readFileSync(imagePath),
            caption: panel()
        }, { quoted: msg })
    } else {
        sent = await sock.sendMessage(from, {
            text: panel()
        }, { quoted: msg })
    }

    if (sent?.key?.id) {
        settingMessages.set(from, sent.key.id)
    }
}

module.exports = async (sock, from, msg, text, isOwner) => {
    const command = text.trim().toLowerCase()

    if (command === '.setting') {
        if (!isOwner) {
            await sock.sendMessage(from, {
                text: '⛔ Owner only command!'
            }, { quoted: msg })
            return true
        }

        await sendPanel(sock, from, msg)
        return true
    }

    // Only accept replies to the actual setting panel
    const context = msg.message?.extendedTextMessage?.contextInfo
    const repliedId = context?.stanzaId

    if (!repliedId || settingMessages.get(from) !== repliedId) {
        return false
    }

    if (!isOwner) return true

    if (!/^(1[0-2]|[1-9])$/.test(command)) {
        return true
    }

    const key = options[command]

    settings[key] = !settings[key]
    saveSettings()

  //eee

    await sock.sendMessage(from, {
        text: `⚙️ ${key}: ${settings[key] ? '🟢 ON' : '🔴 OFF'}`
    }, { quoted: msg })

    return true
}

module.exports.getSettings = () => ({ ...settings })

module.exports.updateSetting = (key, value) => {
    if (!(key in defaults)) return false

    settings[key] = value
    saveSettings()
    return true
}

