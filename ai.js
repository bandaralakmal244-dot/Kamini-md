const Groq = require('groq-sdk')

// 👇 මෙතනට ඔයාගේ Groq API Key එක දාන්න (උදා: 'gsk_xxxxxxxxxxxxxxxx')
const GROQ_API_KEY = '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'

const groq = GROQ_API_KEY && GROQ_API_KEY !== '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'
    ? new Groq({ apiKey: GROQ_API_KEY })
    : null

async function askAI(prompt, mode = 'chat') {
    if (!groq) {
        throw new Error('Groq API key missing!')
    }

    const instructions = {
        chat: 'You are X!EONE AI, a helpful assistant. Reply clearly.',
        translate: 'Translate the given text into the requested language.',
        summarize: 'Summarize the given text clearly and briefly.',
        write: 'Write high-quality, natural and useful text.',
        code: 'You are an expert programming assistant. Explain code simply.'
    }

    const response = await groq.chat.completions.create({
        model: 'openai/gpt-oss-20b',
        messages: [
            {
                role: 'system',
                content: instructions[mode] || instructions.chat
            },
            {
                role: 'user',
                content: prompt
            }
        ],
        temperature: 0.7,
        max_tokens: 1500
    })

    return response.choices[0]?.message?.content ||
        'No response from AI.'
}

async function handleAI(sock, from, msg, text) {
    const match = text.trim().match(
        /^\.(ai|ask|translate|summarize|write|code)\s+([\s\S]+)/i
    )

    if (!match) return false

    const command = match[1].toLowerCase()
    const prompt = match[2].trim()

    const modes = {
        ai: 'chat',
        ask: 'chat',
        translate: 'translate',
        summarize: 'summarize',
        write: 'write',
        code: 'code'
    }

    try {
        await sock.sendMessage(from, {
            text: '🤖 KAMINI AI is thinking...'
        }, { quoted: msg })

        const answer = await askAI(prompt, modes[command])

        // AI REPLY REACTION
        await sock.sendMessage(from, {
            react: {
                text: '🤖',
                key: msg.key
            }
        })

        await sock.sendMessage(from, {
            text: `╭━━〔 💋 KAMINI AI 〕━━╮

${answer}

╰━━〔 POWERED BY GROQ 〕━━╯`
        }, { quoted: msg })
    } catch (error) {
        console.log('AI Error:', error.message)

        await sock.sendMessage(from, {
            text: '❌ AI Error! Please try again later.'
        }, { quoted: msg })
    }

    return true
}

module.exports = { handleAI, askAI }
