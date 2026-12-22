const fs = require('fs')
const path = require('path')

const imagePath = path.join(__dirname, 'media', 'bot.jpg')

function formatTime(ms) {
    const days = Math.floor(ms / 86400000)
    const hours = Math.floor(ms / 3600000) % 24
    const minutes = Math.floor(ms / 60000) % 60
    const seconds = Math.floor(ms / 1000) % 60

    return `${days}d ${hours}h ${minutes}m ${seconds}s`
}

async function sendReply(sock, from, msg, caption) {
    if (fs.existsSync(imagePath)) {
        await sock.sendMessage(from, {
            image: fs.readFileSync(imagePath),
            caption
        }, { quoted: msg })
    } else {
        await sock.sendMessage(from, {
            text: caption
        }, { quoted: msg })
    }
}

async function handleBasic(sock, from, msg, text) {
    try {
        const command = text.trim().toLowerCase()

        if (command === '.ping') {
            const start = Date.now()

            await sendReply(
                sock,
                from,
                msg,
                `╭━━〔 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 〕━━╮
┃
┃ 🏓 PONG!
┃ 🚀 Speed: ${Date.now() - start} ms
┃ 🟢 Status: ONLINE
┃
╰━━〔 BE THE FIRE : NOT THE SMOKE 〕━━╯`
            )
            return true
        }

        if (command === '.runtime') {
            await sendReply(
                sock,
                from,
                msg,
                `╭━━〔 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 〕━━╮
┃
┃ ⏱️ BOT RUNTIME
┃
┃ 🟢 Uptime:
┃ ${formatTime(process.uptime() * 1000)}
┃
┃ 🤖 Status: ONLINE
┃
╰━━〔 BE THE FIRE : NOT THE SMOKE 〕━━╯`
            )
            return true
        }

        if (command === '.owner') {
            await sendReply(
                sock,
                from,
                msg,
                `╭━━〔 👑 BOT OWNER 〕━━╮
┃
┃ 👤 NAME: DILINA THARUKA
┃
┃ 📱 WHATSAPP: 94 752009784
┃
┃ ⚡ BOT: 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋
┃
╰━━〔 BE THE FIRE : NOT THE SMOKE 〕━━╯`
            )
            return true
        }

        if (command === '.help') {
            await sendReply(
                sock,
                from,
                msg,
                `╭━━〔 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 〕━━╮
┃
┃ 📚 COMMAND LIST
┃
┣━━〔 BASIC 〕━━
┃ 🏓 .ping
┃ ⏱️ .runtime
┃ 👑 .owner
┃ 📚 .help
┃ 📋 .menu
┃
┣━━〔 GROUP 〕━━
┃ ℹ️ .groupinfo
┃ 🔗 .grouplink
┃ 👮 .admins
┃ 📢 .tagall message
┃ 🔕 .hidetag message
┃
┣━━〔 SETTINGS 〕━━
┃ ⚙️ .setting
┃
╰━━〔 BE THE FIRE : NOT THE SMOKE 〕━━╯`
            )
            return true
        }

        return false

    } catch (error) {
        console.log('Basic Command Error:', error.message)
        return false
    }
}

module.exports = handleBasic
