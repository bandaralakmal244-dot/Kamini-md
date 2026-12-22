
const pendingSongs = new Map()

async function handleCommand(sock, from, msg, text) {
    try {
        const query = text.trim().split(/\s+/).slice(1).join(' ')

        if (!query) {
            await sock.sendMessage(from, {
                text: '🎵 Use: .song <song name or URL>'
            }, { quoted: msg })
            return true
        }

        const id = msg.key.id

        pendingSongs.set(from, {
            id,
            query,
            requester: msg.key.participant || msg.key.remoteJid,
            createdAt: Date.now()
        })

        const caption = `
╭━━〔 🎵 X!EONE MUSIC 〕━━╮
┃
┃ 🔎 Search: ${query}
┃
┃ Select your audio format:
┃
┃ 1️⃣ MP3 AUDIO
┃ 2️⃣ DOCUMENT
┃ 3️⃣ VOICE NOTE
┃
┣━━━━━━━━━━━━━━━━━━
┃
┃ Reply to this message
┃ with 1, 2 or 3.
┃
╰━━━━━━━━━━━━━━━━━━╯

⚠️ Audio must come from a source
that permits downloading and sharing.`

        const sent = await sock.sendMessage(from, {
            text: caption
        }, { quoted: msg })

        if (sent?.key?.id) {
            pendingSongs.set(from, {
                ...pendingSongs.get(from),
                panelId: sent.key.id
            })
        }

        return true

    } catch (error) {
        console.log('Song Command Error:', error.message)
        return false
    }
}

async function handleReply(sock, from, msg, text) {
    try {
        const context =
            msg.message?.extendedTextMessage?.contextInfo

        if (!context?.stanzaId) return false

        const data = pendingSongs.get(from)
        if (!data) return false

        if (context.stanzaId !== data.panelId) return false

        // Expire selection after 5 minutes
        if (Date.now() - data.createdAt > 5 * 60 * 1000) {
            pendingSongs.delete(from)

            await sock.sendMessage(from, {
                text: '⌛ Music selection expired. Use .song again.'
            }, { quoted: msg })

            return true
        }

        const choice = text.trim()

        const formats = {
            '1': 'MP3 AUDIO',
            '2': 'DOCUMENT',
            '3': 'VOICE NOTE'
        }

        if (!formats[choice]) {
            await sock.sendMessage(from, {
                text: '❌ Invalid choice!\nReply with 1, 2 or 3.'
            }, { quoted: msg })

            return true
        }

        await sock.sendMessage(from, {
            react: {
                text: choice === '1' ? '🎵' :
                      choice === '2' ? '📁' : '🎤',
                key: msg.key
            }
        })

        await sock.sendMessage(from, {
            text: `✅ Selected: ${formats[choice]}\n\n🔎 Song: ${data.query}\n\n⚙️ Audio source integration is not configured yet.`,
        }, { quoted: msg })

        pendingSongs.delete(from)
        return true

    } catch (error) {
        console.log('Song Reply Error:', error.message)
        return false
    }
}

module.exports = {
    handleCommand,
    handleReply
}

