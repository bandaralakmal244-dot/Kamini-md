const fs = require('fs')
const path = require('path')

const imagePath = path.join(__dirname, 'media', 'bot.jpg')
const menuMessages = new Map()

// 🔥 Main Menu + හැම Category එකකම යටටම එන වදන
const FOOTER = `
┌──────────────── ✦ ─┐
│ 🔥 𝓑𝓮 𝓣𝓱𝓮 𝓕𝓲𝓻𝓮 : 𝓝𝓸𝓽 𝓣𝓱𝓮 𝓢𝓶𝓸𝓴𝓮 💨
└─ ✦ ────────────────┘`

const categories = {
    '1': {
        title: '🤖 AI COMMANDS',
        commands: `
╔══════════════════════╗
║         🤖  𝗔𝗜 𝗖𝗢𝗠𝗠𝗔𝗡𝗗𝗦  🤖          ║
╚══════════════════════╝

✦ .ai <question>
✦ .ask <question>
✦ .gemini <question>
✦ .translate <text>
✦ .summarize <text>
✦ .write <topic>
✦ .code <request>
✦ .story <topic>
✦ .poem <topic>

┗━━━━━━━━━━━━━━━🎀━━━┛`
    },
    '2': {
        title: '📥 DOWNLOAD COMMANDS',
        commands: `
╔══════════════════════╗
║      📥 𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗 𝗠𝗘𝗡𝗨 📥       ║
╚══════════════════════╝

✦ .song <name>
✦ .video <name>
✦ .ytmp3 <link>
✦ .ytmp4 <link>
✦ .tiktok <link>
✦ .fb <link>
✦ .insta <link>
✦ .ig <link>
✦ .twitter <link>
✦ .mediafire <link>
✦ .gdrive <link>
✦ .apk <name>

┗━━━━━━━━━━━━━🎀━━━━━┛`
    },
    '3': {
        title: '🛠️ TOOLS',
        commands: `
╔══════════════════════╗
║         🛠️  𝗧𝗢𝗢𝗟𝗦 𝗠𝗘𝗡𝗨  🛠️             ║
╚══════════════════════╝

✦ .ping  ┊ .speed
✦ .runtime  ┊ .botinfo
✦ .owner  ┊ .help
✦ .menu  ┊ .settings
✦ .setdp  ┊ .setbio
✦ .delbio  ┊ .setname
✦ .weather <city>
✦ .news  ┊ .cricket

┗━━━━━━━━━━━━━━🎀━━━━┛`
    },
    '4': {
        title: '👥 GROUP MENU',
        commands: `
╔══════════════════════╗
║          👥 𝗚𝗥𝗢𝗨𝗣 𝗠𝗘𝗡𝗨 👥             ║
╚══════════════════════╝

✦ .groupinfo
✦ .grouplink
✦ .admins
✦ .tagall <msg>
✦ .hidetag <msg>
✦ .welcome on/off
✦ .antilink on/off
✦ .kick @user
✦ .add 9477...
✦ .promote / .demote

┌── 🛡️ 𝗚𝗥𝗢𝗨𝗣 𝗣𝗥𝗢𝗧𝗘𝗖𝗧𝗜𝗢𝗡 ──┐
✦ .antispam on/off
✦ .antibadword on/off
✦ .warn @user
✦ .warnings @user
✦ .resetwarn @user
✦ .lockgc / .unlockgc

┗━━━━━━━━━━━━━━━🎀━━━┛`
    },
    '5': {
        title: '👑 OWNER MENU',
        commands: `
╔══════════════════════╗
║           👑 𝗢𝗪𝗡𝗘𝗥 𝗠𝗘𝗡𝗨 👑            ║
╚══════════════════════╝

✦ .setting
✦ .mode public
✦ .mode inbox
✦ .mode private
✦ .broadcast <msg>
✦ .bcgroup <msg>
✦ .restart / .shutdown
✦ .cgroupdp
✦ .cgroupname <name>
✦ .cgroupdiss <desc>

┗━━━━━━━━━━━━━━━🎀━━━┛`
    },
    '6': {
        title: '🎮 FUN GAMES',
        commands: `
╔══════════════════════╗
║          🎮 𝗙𝗨𝗡 & 𝗚𝗔𝗠𝗘𝗦 🎮              ║
╚══════════════════════╝

💥 .boom <count> , <msg>
😂 .joke  ┊ 🧠 .fact
❤️ .ship @a  , @b
⭐ .rate @user
🔥 .roast @user
🪙 .coin  ┊ 🎲 .dice
🔮 .8ball <q>
🤔 .truth  ┊ 🎯 .dare
🫶 .loveyou

┗━━━━━━━━━━━━━━━🎀━━━┛`
    },
    '7': {
        title: '🖼️ CONVERTER TOOLS',
        commands: `
╔══════════════════════╗
║            🖼️ 𝗖𝗢𝗡𝗩𝗘𝗥𝗧𝗘𝗥 🖼️              ║
╚══════════════════════╝

✦ .toimg  ┊ .tosticker
✦ .tourl  ┊ .toqr
✦ .togif  ┊ .tomp3
✦ .tovn  ┊ .toaudio
✦ .remini  ┊ .blur
✦ .crop  ┊ .mirror
✦ .flip  ┊ .take
✦ .getexif

┗━━━━━━━━━━━━━━━🎀━━━┛`
    },
    '8': {
        title: '😈 KAMINI MD',
        commands: `
╔══════════════════════╗
║               𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃 💋              ║
╚══════════════════════╝

✦ .TEST  
✦ .TEST 
✦ .TEST  
✦ .TEST  
✦ .TEST  
✦ .TEST
✦ .TEST
✦ .TEST
✦ .TEST 
✦ .TEST 

┗━━━━━━━━━━━━━━━🎀━━━┛`
    }
}

async function sendPage(sock, from, caption) {
    let sent
    try {
        if (fs.existsSync(imagePath)) {
            sent = await sock.sendMessage(from, {
                image: fs.readFileSync(imagePath),
                caption
            })
        }
    } catch (error) {
        console.log('Menu Image Error:', error.message)
    }
    if (!sent) {
        sent = await sock.sendMessage(from, { text: caption })
    }
    if (sent?.key?.id) {
        menuMessages.set(from, sent.key.id)
    }
    return sent
}

async function menu(sock, from, info = {}) {
    const {
        userName = 'User',
        uptime = 'Unknown',
        commandTime = 'Unknown'
    } = info

    const caption = `
╔═════════════════════╗
║                 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃 💋                ║
╚═════════════════════╝

┌──── 👤 𝗨𝗦𝗘𝗥 𝗜𝗡𝗙𝗢  ────┐
│ 👤 Name : ${userName}
│ ⏱️ Uptime : ${uptime}
│ 🕒 Time : ${commandTime}
└───────────────────┘

┌─── 📞 𝗖𝗢𝗡𝗧𝗔𝗖𝗧 ────┐
│ 🪀 Contact : +94752009784
│ 👑 Dev : DILINA THARUKA
└─────────────────┘

┌──   📋 𝗠𝗔𝗜𝗡 𝗠𝗘𝗡𝗨   ──┐
│
│  🤖  1  ┊  AI COMMANDS
│  📥  2  ┊  DOWNLOAD
│  🛠️  3  ┊  TOOLS
│  👥  4  ┊  GROUP MENU
│  👑  5  ┊  OWNER MENU
│  🎮  6  ┊  FUN GAMES
│  🖼️  7  ┊  CONVERTER
│  😈  8  ┊  X!EONE
│
└────────────🎀───┘

╭─ 💌  ────────────╮
│ Reply with a number
│ Ex : Reply 1
╰───────────🎀───╯

 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 
${FOOTER}`

    await sendPage(sock, from, caption)
}

menu.handleMenuReply = async (sock, from, msg, text, info = {}) => {
    const context = msg.message?.extendedTextMessage?.contextInfo
    if (!context?.stanzaId) return false
    if (menuMessages.get(from) !== context.stanzaId) return false

    const choice = text.trim()
    const reactions = {
        '0': '🏠',
        '1': '🤖',
        '2': '📥',
        '3': '🛠️',
        '4': '👥',
        '5': '👑',
        '6': '🎮',
        '7': '🖼️',
        '8': '😈',
    }
    if (!reactions[choice]) return false

    try {
        await sock.sendMessage(from, {
            react: { text: reactions[choice], key: msg.key }
        })
    } catch (error) {
        console.log('Menu Reaction Error:', error.message)
    }

    if (choice === '0') {
        await menu(sock, from, info)
        return true
    }

    const category = categories[choice]
    if (!category) return false

    const caption = `
${category.commands}

┏━━━━━━━━━━━━━━━━━━┓
┃ ↩️ Reply 0 for Main Menu
┃            𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 
┗━━━━━━━━━━━━━━━━━━┛
${FOOTER}`

    await sendPage(sock, from, caption)
    return true
}

module.exports = menu
