const jokes = [
    '😂 ගුරුවරයා: පාඩම් කළාද? සිසුවා: ඔව් සර්, පොතත් එක්කම නිදාගත්තා!',
    '🤣 WiFi නැති ගෙදරක් කියන්නේ signal නැති ජීවිතයක් වගේ!',
    '😆 මම වැඩ කරන්න හිතුවා... ඒත් හිත විතරයි වැඩ කළේ!'
]

const facts = [
    '🧠 Octopus කෙනෙකුට hearts 3ක් තියෙනවා!',
    '🌍 පෘථිවියේ 70%කට වඩා ජලයෙන් වැසී තිබෙනවා.',
    '🐙 Octopus සතුන්ට නිල් පැහැති රුධිරයක් තියෙනවා.',
    '🌙 සඳට තමන්ගේම ආලෝකයක් නැහැ. එය හිරු එළිය පරාවර්තනය කරනවා.'
]

const truths = [
    '🤔 ඔයාගේ ලොකුම dream එක මොකක්ද?',
    '😅 ඔයා කරපු funniest දෙය මොකක්ද?',
    '🌟 ඔයාට ඉගෙනගන්න ආසම දෙයක් මොකක්ද?',
    '😂 ඔයාගේ අමතක නොවන funny moment එක මොකක්ද?'
]

const dares = [
    '🎯 අද කෙනෙකුට ලස්සන compliment එකක් දෙන්න!',
    '🎤 ඔයා කැමති ගීතයක පේළියක් කියන්න!',
    '😂 විනාඩියක් funny voice එකකින් කතා කරන්න!',
    '🌟 අලුත් දෙයක් ඉගෙනගන්න උත්සාහ කරන්න!'
]

const answers = [
    '✅ ඔව්, අනිවාර්යයෙන්!',
    '🤔 සමහරවිට...',
    '❌ නැහැ!',
    '🌟 ඒක වෙන්න පුළුවන්!',
    '😂 මට හිතෙන්නේ ඔව්!',
    '🔮 පසුව අහන්න!'
]

const pick = arr => arr[Math.floor(Math.random() * arr.length)]

async function handleFun(sock, from, msg, text) {
    const args = text.trim().split(/\s+/)
    const command = args[0].toLowerCase()
    const reactions = {
        '.boom': '💥',
        '.joke': '😂',
        '.fact': '🧠',
        '.coin': '🪙',
        '.dice': '🎲',
        '.8ball': '🔮',
        '.truth': '🤔',
        '.dare': '🎯',
        '.rate': '⭐',
        '.roast': '🔥',
        '.ship': '❤️'
    }

    if (reactions[command]) {
        await sock.sendMessage(from, {
            react: {
                text: reactions[command],
                key: msg.key
            }
        })
    }

    const mentions =
        msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || []

    const send = async (message, extra = {}) => {
        await sock.sendMessage(from, {
            text: message,
            ...extra
        }, { quoted: msg })
    }

    if (command === '.boom') {
        const count = Number(args[1])
        const message = args.slice(2).join(' ')

        if (!Number.isInteger(count) || count < 1 || count > 100000) {
            await send('⚠️ Repeat count එක 1-10 අතර දෙන්න!')
            return true
        }

        if (!message) {
            await send('⚠️ Usage: .boom 5 Hello')
            return true
        }

        for (let i = 0; i < count; i++) {
            await sock.sendMessage(from, {
                text: `💥 ${message}`
            })
        }
        return true
    }

    if (command === '.joke') {
        await send(pick(jokes))
        return true
    }

    if (command === '.fact') {
        await send(pick(facts))
        return true
    }

    if (command === '.coin') {
        await send(pick(['🪙 HEAD!', '🪙 TAILS!']))
        return true
    }

    if (command === '.dice') {
        const number = Math.floor(Math.random() * 6) + 1
        await send(`🎲 Dice Result: ${number}`)
        return true
    }

    if (command === '.8ball') {
        if (!args.slice(1).length) {
            await send('🔮 Usage: .8ball Will I win?')
            return true
        }

        await send(`🔮 ${pick(answers)}`)
        return true
    }

    if (command === '.truth') {
        await send(pick(truths))
        return true
    }

    if (command === '.dare') {
        await send(pick(dares))
        return true
    }

    if (command === '.rate') {
        const target = mentions[0] || msg.key.participant || msg.key.remoteJid
        const rate = Math.floor(Math.random() * 101)

        await send(
            `⭐ FUN RATING ⭐\n\n@${target.split('@')[0]}\n\n💯 Rating: ${rate}/100`,
            { mentions: [target] }
        )
        return true
    }

    if (command === '.roast') {
        const target = mentions[0] || msg.key.participant || msg.key.remoteJid
        const roasts = [
            '😂 ඔයාගේ jokes වලට Google එකටවත් උත්තර නැහැ!',
            '🤣 ඔයාගේ speed එක දැක්කම snail එකත් fast!',
            '😎 ඔයාගේ style එක වෙනම level එකක්!',
            '😂 ඔයා online ඉන්නවා, ඒත් brain එක offline වගේ!'
        ]

        await send(
            `🔥 FRIENDLY ROAST 🔥\n\n@${target.split('@')[0]}\n\n${pick(roasts)}`,
            { mentions: [target] }
        )
        return true
    }


// 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋 - FAKE HACK TERMINAL 😂
if (command === '.fakehack') {
    const target =
        text.split(/\s+/).slice(1).join(' ') || 'Unknown User'

    const sleep = ms =>
        new Promise(resolve => setTimeout(resolve, ms))

    const randomIP = () =>
        `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`

    const makeBar = percent => {
        const filled = Math.floor(percent / 5)
        return '█'.repeat(filled) + '░'.repeat(20 - filled)
    }

    const stages = [
        'Initializing virtual terminal',
        'Connecting to simulated server',
        'Scanning demo network',
        'Analyzing virtual security',
        'Generating test encryption',
        'Completing prank simulation'
    ]

    let progress = 0

    const sent = await sock.sendMessage(from, {
        text: `╭━━〔 ⚡ KAMINI CYBER TERMINAL 〕━━╮

🎯 TARGET: ${target}
🌐 SERVER: ${randomIP()}
🔐 MODE: SIMULATION

[░░░░░░░░░░░░░░░░░░░░] 0%

⏳ Initializing...

╰━━━━━━━━━━━━━━━━━━━━╯`
    }, { quoted: msg })

    for (let i = 0; i < stages.length; i++) {
        progress = Math.round(((i + 1) / stages.length) * 100)

        await sleep(1500)

        await sock.sendMessage(from, {
            text: `╭━━〔 ⚡ KAMINI CYBER TERMINAL 〕━━╮

🎯 TARGET: ${target}
🌐 SERVER: ${randomIP()}

${stages[i]}

[${makeBar(progress)}] ${progress}%

${i < 5 ? '⏳ PROCESSING...' : '✅ PROCESS COMPLETE'}

╰━━━━━━━━━━━━━━━━━━━━╯`,
            edit: sent.key
        })
    }

    await sleep(1000)

    await sock.sendMessage(from, {
        text: `╭━━〔 ⚡ SYSTEM REPORT 〕━━╮

📡 Network Scan : COMPLETE
🔐 Encryption   : SIMULATED
🖥️ System Check : COMPLETE
📊 Progress     : 100%

╰━━━━━━━━━━━━━━━━━━━━╯

╭━━〔 😂 FINAL RESULT 〕━━╮

🎉 GOTCHA!

ඔයාව පොඩ්ඩක් බය කළා විතරයි 😂

⚠️ THIS WAS A FAKE HACKING
SIMULATION.

කිසිම account එකකට හෝ device
එකකට access ලබාගත්තේ නැහැ.

⚡ POWERED BY 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋
╰━━━━━━━━━━━━━━━━━━━━╯`
    }, { quoted: msg })

    return true
}

    
    if (command === '.loveyou') {
        const sleep = ms =>
            new Promise(resolve => setTimeout(resolve, ms))

        const makeBar = percent => {
            const filled = Math.floor(percent / 5)
            return '🩷'.repeat(filled) +
                '⬜'.repeat(20 - filled)
        }

        // Initial message
        const sent = await sock.sendMessage(from, {
            text: '🔍 Inspecting your love 🫶'
        }, { quoted: msg })

         // LOVE LOADING BAR
const loveStages = [
    '💗 Checking love connection...',
    '💕 Analyzing heart signals...',
    '❤️ Processing love data...',
    '💖 Generating true love...',
    '🎀 Finalizing love report...'
]

await sock.sendMessage(from, {
    text: `💗 LOVE PROGRESS

[░░░░░░░░░░░░░░░░░░░░] 0%

⏳ Starting...`,
    edit: sent.key
})

for (let percent = 5; percent <= 100; percent += 5) {
    const filled = Math.floor(percent / 5)
    const bar = '█'.repeat(filled) + '░'.repeat(20 - filled)
    const stage = loveStages[Math.min(
        Math.floor(percent / 20), 4
    )]

    await sleep(1200)

    await sock.sendMessage(from, {
        text: `💗 LOVE PROGRESS

[${bar}] ${percent}%

${stage}`,
        edit: sent.key
    })
}

        // Final HEART TEXT ART
        const artLines = [
            '💖 *I  L O V E  Y O U*',
            '',
            '░░░█████████░░░',
            '░░░░░░███░░░░░░',
            '░░░░░░███░░░░░░',
            '░░░░░░███░░░░░░',
            '░░░░░░███░░░░░░',
            '░░░█████████░░░',
            '░░░░░░░░░░░░░░░',
            '░░████░░░████░░',
            '░██████░██████░',
            '███████████████',
            '░█████████████░',
            '░░███████████░░',
            '░░░░███████░░░░',
            '░░░░░░███░░░░░░',
            '░░░░░░░█░░░░░░░',
            '░░░░░░░░░░░░░░░',
            '░░███░░░░░███░░',
            '░░███░░░░░███░░',
            '░░███░░░░░███░░',
            '░░███░░░░░███░░',
            '░░░█████████░░░',
            '░░░░░█████░░░░░',
            '',
            '> 🎀 *T R U E  L O V E* 💖'
        ]

        let art = ''

        for (const line of artLines) {
            art += (art ? '\n' : '') + line

            await sleep(1000)

            await sock.sendMessage(from, {
                text: art,
                edit: sent.key
            })
        }

        return true
    }


    if (command === '.ship') {
        if (mentions.length < 2) {
            await send('❤️ Usage: .ship @user1 @user2')
            return true
        }

        const percent = Math.floor(Math.random() * 101)

        await send(
            `💞 KAMINI SHIP METER 💞\n\n` +
            `👤 @${mentions[0].split('@')[0]}\n` +
            `👤 @${mentions[1].split('@')[0]}\n\n` +
            `❤️ Compatibility: ${percent}%`,
            { mentions: mentions.slice(0, 2) }
        )
        return true
    }

    return false
}

module.exports = { handleFun }
