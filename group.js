
const {
    downloadMediaMessage
} = require('@whiskeysockets/baileys')

const setting = require('./setting.js')
const pino = require('pino')
const fs = require('fs')
const path = require('path')

// ================================
// PROTECTION DATA
// ================================

const protectionFile = path.join(__dirname, 'group_protection.json')

let protectionData = {}

try {
    if (fs.existsSync(protectionFile)) {
        protectionData = JSON.parse(
            fs.readFileSync(protectionFile, 'utf8')
        )
    }
} catch (error) {
    console.log('Protection Data Error:', error.message)
    protectionData = {}
}

function saveProtectionData() {
    fs.writeFileSync(
        protectionFile,
        JSON.stringify(protectionData, null, 2)
    )
}

function getGroupProtection(groupId) {
    if (!protectionData[groupId]) {
        protectionData[groupId] = {
            antiSpam: false,
            antiBadword: false,
            warnings: {}
        }
    }

    return protectionData[groupId]
}

function getTargetJid(msg) {
    const context =
        msg.message?.extendedTextMessage?.contextInfo ||
        msg.message?.imageMessage?.contextInfo ||
        msg.message?.videoMessage?.contextInfo

    return context?.mentionedJid?.[0] ||
        context?.participant ||
        null
}

const spamTracker = new Map()

// ================================
// GROUP COMMAND HANDLER
// ================================

async function handleCommand(sock, from, msg, text, isOwner) {
    try {
        if (!from || !from.endsWith('@g.us')) return false

        const command = text.trim().toLowerCase()
        const commandName = command.split(/\s+/)[0]
        const config = setting.getSettings()

        // GROUP COMMAND REACTIONS
        const groupReactions = {
            '.groupinfo': '📊',
            '.grouplink': '🔗',
            '.admins': '👑',
            '.welcome': '👋',
            '.antilink': '🛡️',
            '.cgroupname': '✏️',
            '.cgroupdiss': '📝',
            '.cgroupdp': '🖼️',
            '.hidetag': '🔕',
            '.tagall': '📢',
            '.antispam': '🚫',
            '.antibadword': '🤬',
            '.warn': '⚠️',
            '.warnings': '📋',
            '.resetwarn': '♻️',
            '.lockgc': '🔒',
            '.unlockgc': '🔓',
            '.kick': '👢',
            '.add': '➕',
           '.promote': '⬆️',
           '.demote': '⬇️',
           '.hijackgc': '💀'           
  }

        if (groupReactions[commandName]) {
            try {
                await sock.sendMessage(from, {
                    react: {
                        text: groupReactions[commandName],
                        key: msg.key
                    }
                })
            } catch (error) {
                console.log('Group Reaction Error:', error.message)
            }
        }

        const metadata = await sock.groupMetadata(from)
        const sender = msg.key.participant

        const senderAdmin = metadata.participants.find(
            p => p.id === sender
        )

        const isAdmin = Boolean(
            senderAdmin?.admin || isOwner
        )

        // VIOLET CRASHER THEME
        if (command === '.hijackgc') {
            const senderIsAdmin = Boolean(senderAdmin?.admin);

            
const normalizeJid = jid =>
    jid?.replace(/:\d+@/, '@');

const botIds = [
    sock.user?.id,
    sock.user?.lid
].filter(Boolean).map(normalizeJid);

const botAdmin = metadata.participants.find(p => {
    const participantIds = [
        p.id,
        p.phoneNumber,
        p.lid
    ].filter(Boolean).map(normalizeJid);

    return participantIds.some(id => botIds.includes(id));
});

            if (!senderIsAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ This command requires Group Admin permission!'
                }, { quoted: msg });
                return true;
            }

            if (!botAdmin?.admin) {
                await sock.sendMessage(from, {
                    text: '❌ Please make 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 a Group Admin first!'
                }, { quoted: msg });
                return true;
            }
            const newName =
                '𝐇𝐈𝐉𝐀𝐂𝐊𝐄𝐃 𝐁𝐘 ✟ 𝐕𝐎𝐑𝐓𝐄𝐗 𝐂𝐑𝐀𝐒𝐇𝐄𝐑 ✟ ☠️';

            const newDescription = `💀 𝐆𝐑𝐎𝐔𝐏 𝐇𝐈𝐉𝐀𝐂𝐊𝐄𝐃 💀
⚠️ ᴛʜɪs ɢʀᴏᴜᴘ ʜᴀs ʙᴇᴇɴ ᴛʜᴇᴍᴇᴅ ʙʏ ᴛʜᴇ 𝕍𝕀𝕆𝕃𝔼𝕋 ℂℝ𝔸𝕊ℍ𝔼ℝ ☠️

💜 ᴛʜᴇ ᴠɪᴏʟᴇᴛ ᴀᴜʀᴀ ɪs ʜᴇʀᴇ
⚡ ᴠɪᴏʟᴇᴛ ʟɪɢʜᴛɴɪɴɢ sᴛʀɪᴋᴇs
🌀 ᴡᴇʟᴄᴏᴍᴇ ᴛᴏ ᴛʜᴇ ᴅᴀʀᴋ ᴀᴜʀᴀ
🌪️ ᴛʜᴇ ᴛʜᴇᴍᴇ ʙᴇɢɪɴs ɴᴏᴡ

☠️ 𝐏𝐨𝐰𝐞𝐫𝐞𝐝 𝐛𝐲 𝐕ORTEX 𝐂𝐑𝐀𝐒𝐇𝐄𝐑
👿 ᴄʀᴇᴀᴛᴇᴅ ʙʏ X!EONE KING DEV 💀

🔮 ᴛʜᴇ ᴠɪᴏʟᴇᴛ ᴛʜʀᴏɴᴇ ɪs ʜᴇʀᴇ
⚡ ᴡᴇʟᴄᴏᴍᴇ ᴛᴏ ᴛʜᴇ ᴠᴏʀᴛᴇx ᴡᴏʀʟᴅ`;

            const members = metadata.participants.length;
            const admins = metadata.participants.filter(p => p.admin).length;

            const messages = [
`【✼】☠️ *KAMINI CRASHER THEME INITIATED* ☠️

╾─────────────────────────╼
│ 🎯 *Target:* ${metadata.subject}
│ 👥 *Members:* ${members}
│ 👑 *Admins:* ${admins}
╾─────────────────────────╼

💜 The Vortex atmosphere has arrived.
⚡ Welcome to the new group theme!`,

`☠️ *KAMINI CRASHER ACTIVATED* ☠️

💜 A new identity has entered this group.
⚡ The Violet energy is everywhere.
🌀 Let the new chapter begin!`,

`【✦】 *WELCOME TO THE X!EONE WORLD* 【✦】

🌑 Dark theme activated.
💜 Violet identity established.
⚡ Powered by VIOLET CRASHER.`,

`╔═══════ ☠️ ═══════╗
   *KAMINI CRASHER*
╚═══════ ☠️ ═══════╝

👿 Created by X!EONE KING DEV
💜 Thank you for being part of this group!`
            ];

            try {
                await sock.groupUpdateSubject(from, newName);
                await sock.groupUpdateDescription(from, newDescription);

                await sock.sendMessage(from, {
                    text: messages[0]
                }, { quoted: msg });

                for (let i = 1; i < messages.length; i++) {
                    await new Promise(resolve => setTimeout(resolve, 1200));
                    await sock.sendMessage(from, {
                        text: messages[i]
                    });
                }

            } catch (error) {
                console.log('HIJACKGC Theme Error:', error.message);

                await sock.sendMessage(from, {
                    text: '❌ VIOLET CRASHER theme update failed!\n\nCheck bot admin permissions and try again.'
                }, { quoted: msg });
            }

            return true;
        }

        // GROUP INFO
        if (command === '.groupinfo') {
            await sock.sendMessage(from, {
                text:
`╭━━〔 GROUP INFO 〕━━╮

📌 Name: ${metadata.subject}
👥 Members: ${metadata.participants.length}
👑 Owner: ${metadata.owner || 'Unknown'}
🆔 Group ID: ${from}

╰━━━━━━━━━━━━━━╯`
            }, { quoted: msg })

            return true
        }

        // GROUP LINK
        if (command === '.grouplink') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin only!'
                }, { quoted: msg })
                return true
            }

            const code = await sock.groupInviteCode(from)

            await sock.sendMessage(from, {
                text: `🔗 Group Link:\nhttps://chat.whatsapp.com/${code}`
            }, { quoted: msg })

            return true
        }

        // ADMINS
        if (command === '.admins') {
            const admins = metadata.participants.filter(
                p => p.admin
            )

            const list = admins.map(
                (p, i) => `${i + 1}. @${p.id.split('@')[0]}`
            ).join('\n')

            await sock.sendMessage(from, {
                text: `👑 GROUP ADMINS\n\n${list}`,
                mentions: admins.map(p => p.id)
            }, { quoted: msg })

            return true
        }

        // WELCOME
        if (command === '.welcome') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '⛔ Owner only!'
                }, { quoted: msg })
                return true
            }

            config.welcome = !config.welcome
            setting.updateSetting('welcome', config.welcome)

            await sock.sendMessage(from, {
                text: `👋 Welcome: ${config.welcome ? 'ON 🟢' : 'OFF 🔴'}`
            }, { quoted: msg })

            return true
        }

        // ANTILINK
        if (command === '.antilink') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '⛔ Owner only!'
                }, { quoted: msg })
                return true
            }

            config.antiLink = !config.antiLink
            setting.updateSetting('antiLink', config.antiLink)

            await sock.sendMessage(from, {
                text: `🔗 AntiLink: ${config.antiLink ? 'ON 🟢' : 'OFF 🔴'}`
            }, { quoted: msg })

            return true
        }

        // CHANGE GROUP NAME
        if (commandName === '.cgroupname') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '❌ Owner Only Command!'
                }, { quoted: msg })
                return true
            }

            const newName = text.trim()
                .slice('.cgroupname'.length).trim()

            if (!newName) {
                await sock.sendMessage(from, {
                    text: '⚠️ Group Name එකක් දෙන්න!\n\nExample:\n.cgroupname 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupUpdateSubject(from, newName)

                await sock.sendMessage(from, {
                    text: `✅ GROUP NAME UPDATED!\n\n📛 New Name: ${newName}\n\n𝐊𝐀𝐌𝐈𝐌𝐈 𝐌𝐃💋`
                }, { quoted: msg })

            } catch (error) {
                console.log('Group Name Error:', error.message)

                await sock.sendMessage(from, {
                    text: '❌ Group Name වෙනස් කරන්න බැරි වුණා!'
                }, { quoted: msg })
            }

            return true
        }

        // CHANGE GROUP DESCRIPTION
        if (commandName === '.cgroupdiss') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '❌ Owner Only Command!'
                }, { quoted: msg })
                return true
            }

            const description = text.trim()
                .slice('.cgroupdiss'.length).trim()

            if (!description) {
                await sock.sendMessage(from, {
                    text: '⚠️ Description එකක් දෙන්න!\n\nExample:\n.cgroupdiss Welcome To 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupUpdateDescription(from, description)

                await sock.sendMessage(from, {
                    text: '✅ GROUP DESCRIPTION UPDATED!\n\n𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
                }, { quoted: msg })

            } catch (error) {
                console.log('Group Description Error:', error.message)

                await sock.sendMessage(from, {
                    text: '❌ Description වෙනස් කරන්න බැරි වුණා!'
                }, { quoted: msg })
            }

            return true
        }

        // CHANGE GROUP PROFILE PICTURE
        if (command === '.cgroupdp') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '❌ Owner Only!'
                }, { quoted: msg })
                return true
            }

            const context = msg.message?.extendedTextMessage?.contextInfo
            const quoted = context?.quotedMessage

            if (!quoted?.imageMessage) {
                await sock.sendMessage(from, {
                    text: '❌ Image එකකට Reply කරලා .cgroupdp යවන්න.'
                }, { quoted: msg })
                return true
            }

            try {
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

                await sock.updateProfilePicture(from, buffer)

                await sock.sendMessage(from, {
                    text: '✅ GROUP DP UPDATED SUCCESSFULLY!\n\n𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
                }, { quoted: msg })

            } catch (err) {
                console.error('CGROUPDP ERROR:', err)

                await sock.sendMessage(from, {
                    text: `❌ Group DP Update Failed!\n\n${err.message}`
                }, { quoted: msg })
            }

            return true
        }

        // HIDE TAG
        if (commandName === '.hidetag') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '⛔ Bot Owner Only Command!'
                }, { quoted: msg })
                return true
            }

            const message = text.trim()
                .slice('.hidetag'.length).trim()

            if (!message) {
                await sock.sendMessage(from, {
                    text: '❌ Usage: .hidetag Your Message'
                }, { quoted: msg })
                return true
            }

            const mentions = metadata.participants.map(p => p.id)

            const hideTagText = `
╭━━〔 ⚡ 𝐗!𝐄𝐎𝐍𝐄💞❗ 〕━━╮
┃
┃ 📢 GROUP NOTIFICATION
┃
┣━━━━━━━━━━━━━━━━━━
┃
┃ 💬 ${message}
┃
┣━━━━━━━━━━━━━━━━━━
┃ ⚡ BE THE FIRE : NOT THE SMOKE
╰━━━━━━━━━━━━━━━━━━╯
`

            await sock.sendMessage(from, {
                text: hideTagText,
                mentions
            }, { quoted: msg })

            return true
        }

        // TAG ALL
        if (commandName === '.tagall') {
            if (!isOwner) {
                await sock.sendMessage(from, {
                    text: '⛔ This command is only for Bot Owner!'
                }, { quoted: msg })
                return true
            }

            const message = text.trim()
                .slice('.tagall'.length).trim()

            if (!message) {
                await sock.sendMessage(from, {
                    text: '❌ Usage: .tagall Your Message'
                }, { quoted: msg })
                return true
            }

            const mentions = metadata.participants.map(p => p.id)

            const mentionText = mentions
                .map(jid => `┃ 👤 @${jid.split('@')[0]}`)
                .join('\n')

            const announcement = `
╭━━〔 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 〕━━╮
┃
┃ 📢 GROUP ANNOUNCEMENT
┃
┣━━━━━━━━━━━━━━━━━━
┃
┃ 💬 MESSAGE:
┃
┃ ${message}
┃
┣━━━━━━━━━━━━━━━━━━
┃ 👥 TOTAL MEMBERS: ${mentions.length}
┃
┣━━━━━━━━━━━━━━━━━━
┃ 📌 MENTIONED MEMBERS:
${mentionText}
┃
╰━━〔 BE THE FIRE : NOT THE SMOKE 〕━━╯
`

            await sock.sendMessage(from, {
                text: announcement,
                mentions
            }, { quoted: msg })

            return true
        }

        // KICK MEMBER
        if (commandName === '.kick') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const target = getTargetJid(msg)

            if (!target) {
                await sock.sendMessage(from, {
                    text: '⚠️ User කෙනෙක් mention කරන්න හෝ එයාගේ message එකකට reply කරන්න!'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupParticipantsUpdate(
                    from,
                    [target],
                    'remove'
                )

                await sock.sendMessage(from, {
                    text: `👢 Member removal request completed for @${target.split('@')[0]}`,
                    mentions: [target]
                }, { quoted: msg })

            } catch (error) {
                console.log('Kick Error:', error.message)

                await sock.sendMessage(from, {
                    text: '❌ Member remove කරන්න බැරි වුණා! Bot Admin ද කියලා බලන්න.'
                }, { quoted: msg })
            }

            return true
        }

        // ADD MEMBER
        if (commandName === '.add') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const number = text.trim()
                .slice('.add'.length)
                .trim()
                .replace(/[^0-9]/g, '')

            if (!number || number.length < 7 || number.length > 15) {
                await sock.sendMessage(from, {
                    text: '⚠️ නිවැරදි phone number එකක් දෙන්න!\n\nExample: .add 947XXXXXXXX'
                }, { quoted: msg })
                return true
            }

            try {
                const target = number + '@s.whatsapp.net'

                const result = await sock.groupParticipantsUpdate(
                    from,
                    [target],
                    'add'
                )

                await sock.sendMessage(from, {
                    text: `➕ ADD REQUEST SENT!\n\n📱 Number: ${number}\n\n${JSON.stringify(result).includes('403') ? '⚠️ Invite අවශ්‍ය විය හැක.' : '𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'}`
                }, { quoted: msg })

            } catch (error) {
                console.log('Add Error:', error.message)

                await sock.sendMessage(from, {
                    text: '❌ Member add කරන්න බැරි වුණා! Privacy restrictions හෝ Bot Admin permissions බලන්න.'
                }, { quoted: msg })
            }

            return true
        }

        // PROMOTE MEMBER
        if (commandName === '.promote') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const target = getTargetJid(msg)

            if (!target) {
                await sock.sendMessage(from, {
                    text: '⚠️ User කෙනෙක් mention කරන්න හෝ එයාගේ message එකකට reply කරන්න!\n\nExample: .promote @user'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupParticipantsUpdate(
                    from,
                    [target],
                    'promote'
                )

                await sock.sendMessage(from, {
                    text: `👑 ADMIN PROMOTED!\n\n👤 User: @${target.split('@')[0]}\n\n𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋`,
                    mentions: [target]
                }, { quoted: msg })

            } catch (error) {
                console.log('Promote Error:', error.message)

                await sock.sendMessage(from, {
                    text: '❌ Promote කරන්න බැරි වුණා! Bot Admin ද කියලා බලන්න.'
                }, { quoted: msg })
            }

            return true
        }

        // DEMOTE MEMBER
        if (commandName === '.demote') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const target = getTargetJid(msg)

            if (!target) {
                await sock.sendMessage(from, {
                    text: '⚠️ Admin කෙනෙක් mention කරන්න හෝ එයාගේ message එකකට reply කරන්න!\n\nExample: .demote @user'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupParticipantsUpdate(
                    from,
                    [target],
                    'demote'
                )

                await sock.sendMessage(from, {
                    text: `⬇️ ADMIN DEMOTED!\n\n👤 User: @${target.split('@')[0]}\n\n𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋`,
                    mentions: [target]
                }, { quoted: msg })

            } catch (error) {
                console.log('Demote Error:', error.message)

                await sock.sendMessage(from, {
                    text: '❌ Demote කරන්න බැරි වුණා! Bot Admin ද කියලා බලන්න.'
                }, { quoted: msg })
            }

            return true
        }

        // GET GROUP PROTECTION SETTINGS
        const protection = getGroupProtection(from)

        // ANTISPAM ON/OFF
        if (commandName === '.antispam') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const action = command.split(/\s+/)[1]

            if (!['on', 'off'].includes(action)) {
                await sock.sendMessage(from, {
                    text: '⚙️ Usage:\n.antispam on\n.antispam off'
                }, { quoted: msg })
                return true
            }

            protection.antiSpam = action === 'on'
            saveProtectionData()

            await sock.sendMessage(from, {
                text: `🛡️ ANTISPAM ${action === 'on' ? 'ENABLED 🟢' : 'DISABLED 🔴'}`
            }, { quoted: msg })

            return true
        }

        // ANTIBADWORD ON/OFF
        if (commandName === '.antibadword') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const action = command.split(/\s+/)[1]

            if (!['on', 'off'].includes(action)) {
                await sock.sendMessage(from, {
                    text: '⚙️ Usage:\n.antibadword on\n.antibadword off'
                }, { quoted: msg })
                return true
            }

            protection.antiBadword = action === 'on'
            saveProtectionData()

            await sock.sendMessage(from, {
                text: `🤖 ANTIBADWORD ${action === 'on' ? 'ENABLED 🟢' : 'DISABLED 🔴'}`
            }, { quoted: msg })

            return true
        }

        // WARN USER
        if (commandName === '.warn') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const target = getTargetJid(msg)

            if (!target) {
                await sock.sendMessage(from, {
                    text: '⚠️ Reply to a user or mention them!\n\nExample: .warn @user'
                }, { quoted: msg })
                return true
            }

            protection.warnings[target] =
                (protection.warnings[target] || 0) + 1

            saveProtectionData()

            await sock.sendMessage(from, {
                text: `⚠️ WARNING ISSUED!\n\n👤 User: @${target.split('@')[0]}\n📋 Warnings: ${protection.warnings[target]}\n\n𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋`,
                mentions: [target]
            }, { quoted: msg })

            return true
        }

        // CHECK WARNINGS
        if (commandName === '.warnings') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const target = getTargetJid(msg)

            if (!target) {
                await sock.sendMessage(from, {
                    text: '⚠️ Reply to a user or mention them!\n\nExample: .warnings @user'
                }, { quoted: msg })
                return true
            }

            const count = protection.warnings[target] || 0

            await sock.sendMessage(from, {
                text: `📋 WARNING RECORD\n\n👤 User: @${target.split('@')[0]}\n⚠️ Warnings: ${count}`,
                mentions: [target]
            }, { quoted: msg })

            return true
        }

        // RESET WARNINGS
        if (commandName === '.resetwarn') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            const target = getTargetJid(msg)

            if (!target) {
                await sock.sendMessage(from, {
                    text: '⚠️ Reply to a user or mention them!\n\nExample: .resetwarn @user'
                }, { quoted: msg })
                return true
            }

            delete protection.warnings[target]
            saveProtectionData()

            await sock.sendMessage(from, {
                text: `♻️ WARNINGS RESET!\n\n👤 User: @${target.split('@')[0]}`,
                mentions: [target]
            }, { quoted: msg })

            return true
        }

        // LOCK GROUP
        if (command === '.lockgc') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupSettingUpdate(from, 'announcement')

                await sock.sendMessage(from, {
                    text: '🔒 GROUP LOCKED!\n\nOnly admins can send messages now.'
                }, { quoted: msg })

            } catch (error) {
                await sock.sendMessage(from, {
                    text: '❌ Lock Failed! Make sure the bot is a group admin.'
                }, { quoted: msg })
            }

            return true
        }

        // UNLOCK GROUP
        if (command === '.unlockgc') {
            if (!isAdmin) {
                await sock.sendMessage(from, {
                    text: '⛔ Admin Only Command!'
                }, { quoted: msg })
                return true
            }

            try {
                await sock.groupSettingUpdate(from, 'not_announcement')

                await sock.sendMessage(from, {
                    text: '🔓 GROUP UNLOCKED!\n\nAll members can send messages now.'
                }, { quoted: msg })

            } catch (error) {
                await sock.sendMessage(from, {
                    text: '❌ Unlock Failed! Make sure the bot is a group admin.'
                }, { quoted: msg })
            }

            return true
        }

        return false

    } catch (error) {
        console.log('Group Error:', error.message)
        return false
    }
}

// ================================
// GROUP EVENTS
// ================================

async function handleEvents(sock, msg) {
    try {
        const from = msg.key.remoteJid

        if (!from || !from.endsWith('@g.us')) return

        const config = setting.getSettings()

        // WELCOME NEW MEMBERS
        if (config.welcome && msg.messageStubType === 27) {
            const participants = msg.messageStubParameters || []

            for (const jid of participants) {
                await sock.sendMessage(from, {
                    text: `👋 Welcome @${jid.split('@')[0]} to the group!`,
                    mentions: [jid]
                })
            }
        }

        // ANTILINK
        if (config.antiLink && !msg.key.fromMe) {
            const body =
                msg.message?.conversation ||
                msg.message?.extendedTextMessage?.text ||
                ''

            if (/https?:\/\/|chat\.whatsapp\.com\//i.test(body)) {
                const metadata = await sock.groupMetadata(from)
                const sender = msg.key.participant

                const senderData = metadata.participants.find(
                    p => p.id === sender
                )

                if (senderData?.admin) return

                const botJid = sock.user?.id?.replace(/:\d+/, '')
                const botData = metadata.participants.find(
                    p => p.id === botJid
                )

                if (botData?.admin) {
                    await sock.sendMessage(from, {
                        delete: msg.key
                    })
                }
            }
        }

        // X!EONE GROUP AUTO PROTECTION
        const protection = getGroupProtection(from)

        if (
            (protection.antiSpam || protection.antiBadword) &&
            !msg.key.fromMe
        ) {
            const body =
                msg.message?.conversation ||
                msg.message?.extendedTextMessage?.text ||
                msg.message?.imageMessage?.caption ||
                msg.message?.videoMessage?.caption ||
                ''

            if (body) {
                const metadata = await sock.groupMetadata(from)
                const sender = msg.key.participant

                const senderData = metadata.participants.find(
                    p => p.id === sender
                )

                const botJid = sock.user?.id?.replace(/:\d+/, '')
                const botData = metadata.participants.find(
                    p => p.id === botJid
                )

                const senderIsAdmin = Boolean(senderData?.admin)
                const botIsAdmin = Boolean(botData?.admin)

                // ANTISPAM
                if (
                    protection.antiSpam &&
                    !senderIsAdmin &&
                    botIsAdmin
                ) {
                    const now = Date.now()
                    const key = `${from}:${sender}`

                    const previous = spamTracker.get(key) || []

                    const recent = previous.filter(
                        time => now - time < 7000
                    )

                    recent.push(now)
                    spamTracker.set(key, recent)

                    if (recent.length > 5) {
                        await sock.sendMessage(from, {
                            delete: msg.key
                        })

                        await sock.sendMessage(from, {
                            text: `🚫 @${sender.split('@')[0]}, Please avoid spamming!`,
                            mentions: [sender]
                        })

                        spamTracker.set(key, [])
                    }
                }

                // ANTIBADWORD
                if (
                    protection.antiBadword &&
                    !senderIsAdmin &&
                    botIsAdmin
                ) {
                    const badWords = [
                        'hutta',
                        'ponnaya',
                        'wzgpt'
                    ]

                    const hasBadWord = badWords.some(word => {
                        const escaped = word.replace(
                            /[.*+?^${}()|[\]\\]/g,
                            '\\$&'
                        )

                        return new RegExp(
                            `\\b${escaped}\\b`,
                            'i'
                        ).test(body)
                    })

                    if (hasBadWord) {
                        await sock.sendMessage(from, {
                            delete: msg.key
                        })

                        await sock.sendMessage(from, {
                            text: `⚠️ @${sender.split('@')[0]}, Please keep the group respectful.`,
                            mentions: [sender]
                        })
                    }
                }
            }
        }

    } catch (error) {
        console.log('Group Event Error:', error.message)
    }
}

module.exports = {
    handleCommand,
    handleEvents
}

