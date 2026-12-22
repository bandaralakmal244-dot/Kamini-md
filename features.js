const setting = require('./setting.js')

// Status duplicate protection
const repliedStatuses = new Set()

async function handleMessages(sock, msg) {
    try {
        if (!msg || !msg.message || !msg.key) return

        const config = setting.getSettings()
        const from = msg.key.remoteJid

        if (!from) return

        // STATUS FEATURES
        if (from === 'status@broadcast') {
            if (msg.key.fromMe) return

            const statusOwner = msg.key.participant
            const statusId = msg.key.id

            if (!statusOwner || !statusId) return

             // STATUS SEEN
if (config.statusSeen) {
    try {
        await sock.readMessages([msg.key])
        console.log('✅ STATUS SEEN:', statusOwner)
    } catch (err) {
        console.log('❌ STATUS SEEN ERROR:', err.message)
    }
}

            // STATUS REACT
            if (config.statusReact) {
                const emojis = [
                    '❤️', '🔥', '😍', '🥰', '✨',
                    '💯', '🙌', '💖', '⚡', '🌸'
                ]

                const randomEmoji =
                    emojis[Math.floor(Math.random() * emojis.length)]

                await sock.sendMessage('status@broadcast', {
                    react: {
                        text: randomEmoji,
                        key: msg.key
                    }
                }, {
                    statusJidList: [statusOwner]
                })

                console.log('Status React Sent:', randomEmoji)
            }

            // RANDOM STATUS REPLY
            if (config.aiStatus) {

                // Duplicate protection
                if (repliedStatuses.has(statusId)) return

                const replies = [
                    'Eka lassanai 🌝🤭',
                    'Eka mara creative halo 🤭✨',
                    'Wow eka supiri 😍',
                    'Maru maru 🔥🌝',
                    'Ado eka patta ne 😂❤️',
                    'Lassana choice ekak 🤭💗',
                    'Eka nam niyamai 😍✨',
                    'Kohomada mehema creative une 🌝😂',
                    'Supiriyatama thiyenawa 🔥',
                    'Eka dakka gaman reply nokara ba 🤭❤️'
                ]

                const randomReply =
                    replies[Math.floor(Math.random() * replies.length)]

                // Mark before sending
                repliedStatuses.add(statusId)

                try {
                     await sock.sendMessage(statusOwner, {
    text: randomReply
}, {
    quoted: msg
})

                    console.log('Random Status Reply:', randomReply)

                } catch (err) {
                    repliedStatuses.delete(statusId)
                    console.log('Status Reply Error:', err.message)
                }
            }

            return
        }

        // NORMAL MESSAGE FEATURES
        if (msg.key.fromMe) return

        // AUTO SEEN
        if (config.autoSeen) {
            await sock.readMessages([msg.key])
        }

        // AUTO REACT
        if (config.autoReact) {
            await sock.sendMessage(from, {
                react: {
                    text: '❤️',
                    key: msg.key
                }
            })
        }

    } catch (error) {
        console.log('Features Error:', error.message)
    }
}

// ALWAYS ONLINE
async function online(sock) {
    try {
        const config = setting.getSettings()

        if (config.alwaysOnline) {
            await sock.sendPresenceUpdate('available')
        }
    } catch (error) {
        console.log('Online Error:', error.message)
    }
}

// AUTO TYPING
async function typing(sock, from) {
    try {
        const config = setting.getSettings()

        if (config.autoTyping) {
            await sock.sendPresenceUpdate('composing', from)
        }
    } catch (error) {
        console.log('Typing Error:', error.message)
    }
}

module.exports = {
    handleMessages,
    online,
    typing
}
