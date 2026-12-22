
const {
    downloadMediaMessage
} = require('@whiskeysockets/baileys')
const pino = require('pino')

module.exports.handleProfile = async (sock, from, msg, text, isOwner) => {
    const parts = text.trim().split(/\s+/)
    const command = parts[0].toLowerCase()
    const args = parts.slice(1).join(' ')

    const commands = ['.setdp', '.setname', '.setbio', '.delbio']

    if (!commands.includes(command)) return false

    if (!isOwner) {
        await sock.sendMessage(from, {
            text: '❌ This command is only for the Bot Owner!'
        }, { quoted: msg })
        return true
    }

    try {
        // SET PROFILE PICTURE
        if (command === '.setdp') {
            const context =
                msg.message?.extendedTextMessage?.contextInfo

            const quoted = context?.quotedMessage

            if (!quoted?.imageMessage) {
                await sock.sendMessage(from, {
                    text: '❌ Image එකකට Reply කරලා .setdp ගහන්න!'
                }, { quoted: msg })
                return true
            }

             const quotedMsg = {
    key: {
        remoteJid: from,
        id: context.stanzaId,
        participant: context.participant,
        fromMe: false
    },
    message: quoted
}

const buffer = await downloadMediaMessage(
    quotedMsg,
    'buffer',
    {},
    { logger: pino({ level: 'silent' }) }
)

if (!buffer || !buffer.length) {
    throw new Error('Image download failed!')
}

console.log('DP Image Size:', buffer.length)

await sock.updateProfilePicture(
    sock.user.id,
    buffer
)

            await sock.sendMessage(from, {
                text: '✅ WhatsApp Profile Photo Updated!'
            }, { quoted: msg })

            return true
        }

        // SET PROFILE NAME
        if (command === '.setname') {
            if (!args) {
                await sock.sendMessage(from, {
                    text: '❌ Usage: .setname DILINA THARUKA'
                }, { quoted: msg })
                return true
            }

            await sock.updateProfileName(args)

            await sock.sendMessage(from, {
                text: `✅ Profile Name Updated!\n\n👤 ${args}`
            }, { quoted: msg })

            return true
        }

        // SET BIO
        if (command === '.setbio') {
            if (!args) {
                await sock.sendMessage(from, {
                    text: '❌ Usage: .setbio My WhatsApp Bio'
                }, { quoted: msg })
                return true
            }

            await sock.updateProfileStatus(args)

            await sock.sendMessage(from, {
                text: '✅ WhatsApp About Updated!'
            }, { quoted: msg })

            return true
        }

        // DELETE BIO
        if (command === '.delbio') {
            await sock.updateProfileStatus('')

            await sock.sendMessage(from, {
                text: '✅ WhatsApp About Cleared!'
            }, { quoted: msg })

            return true
        }

    } catch (error) {
        console.log('PROFILE COMMAND ERROR:', error)

        await sock.sendMessage(from, {
            text: `❌ Profile Update Failed!\n\n${error.message}`
        }, { quoted: msg })
    }

    return true
}

