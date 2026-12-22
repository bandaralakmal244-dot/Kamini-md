
const {
    downloadMediaMessage
} = require('@whiskeysockets/baileys')

const sharp = require('sharp')
const pino = require('pino')
const QRCode = require('qrcode')
const fs = require('fs/promises')
const os = require('os')
const path = require('path')
const { execFile } = require('child_process')
const { promisify } = require('util')

const run = promisify(execFile)
const logger = pino({ level: 'silent' })

function getMedia(msg) {
    const context =
        msg.message?.extendedTextMessage?.contextInfo

    const quoted = context?.quotedMessage

    if (quoted) {
        const type = Object.keys(quoted).find(key =>
            [
                'imageMessage',
                'videoMessage',
                'audioMessage',
                'stickerMessage'
            ].includes(key)
        )

        if (!type) return null

        return {
            message: quoted,
            key: {
                remoteJid: msg.key.remoteJid,
                id: context.stanzaId,
                participant: context.participant,
                fromMe: false
            }
        }
    }

    const type = Object.keys(msg.message || {}).find(key =>
        [
            'imageMessage',
            'videoMessage',
            'audioMessage',
            'stickerMessage'
        ].includes(key)
    )

    return type ? msg : null
}

async function getBuffer(msg) {
    const media = getMedia(msg)

    if (!media) return null

    return await downloadMediaMessage(
        media,
        'buffer',
        {},
        { logger }
    )
}

async function reply(sock, from, msg, text) {
    await sock.sendMessage(
        from,
        { text },
        { quoted: msg }
    )
}

async function convertVideo(buffer, outputExt, args = []) {
    const dir = await fs.mkdtemp(
        path.join(os.tmpdir(), 'vortex-')
    )

    const input = path.join(dir, 'input')
    const output = path.join(dir, `output.${outputExt}`)

    try {
        await fs.writeFile(input, buffer)

        await run('ffmpeg', [
            '-y',
            '-i', input,
            ...args,
            output
        ])

        return await fs.readFile(output)
    } finally {
        await fs.rm(dir, {
            recursive: true,
            force: true
        })
    }
}

async function handleConverter(sock, from, msg, text) {
    const parts = text.trim().split(/\s+/)
    const command = parts[0].toLowerCase()
    const argument = parts.slice(1).join(' ')

    const mediaCommands = [
        '.toimg', '.tosticker', '.tourl',
        '.togif', '.tomp3', '.tovn',
        '.toaudio', '.remini', '.blur',
        '.crop', '.mirror', '.flip',
        '.getexif'
    ]

    if (command === '.toqr') {
        if (!argument) {
            await reply(sock, from, msg,
                '⚠️ QR එකට දාන්න text එකක් දෙන්න!')
            return true
        }

        try {
            const image = await QRCode.toBuffer(argument)

            await sock.sendMessage(from, {
                image,
                caption: '📱 QR Code | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        } catch (e) {
            console.log('QR ERROR:', e)
            await reply(sock, from, msg, '❌ QR එක හදන්න බැරි වුණා!')
        }

        return true
    }

    if (!mediaCommands.includes(command)) return false

    const media = getMedia(msg)

    if (!media) {
        await reply(sock, from, msg,
            '⚠️ අවශ්‍ය photo/video/audio එකට reply කරලා command එක යවන්න!')
        return true
    }

    try {
        const buffer = await getBuffer(msg)
        if (!buffer) throw new Error('Media not found')

        if (command === '.toimg') {
            const image = await sharp(buffer).png().toBuffer()

            await sock.sendMessage(from, {
                image,
                caption: '🖼️ Converted by 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃 💋'
            }, { quoted: msg })
        }

        else if (command === '.tosticker') {
            const sticker = await sharp(buffer)
                .resize(512, 512, {
                    fit: 'inside',
                    withoutEnlargement: false
                })
                .webp()
                .toBuffer()

            await sock.sendMessage(from, {
                sticker
            }, { quoted: msg })
        }

        else if (command === '.tourl') {
            const form = new FormData()

            form.append('reqtype', 'fileupload')
            form.append(
                'fileToUpload',
                new Blob([buffer]),
                'vortex-media'
            )

            const response = await fetch(
                'https://catbox.moe/user/api.php',
                {
                    method: 'POST',
                    body: form
                }
            )

            const url = (await response.text()).trim()

            if (!response.ok || !url.startsWith('https://')) {
                throw new Error('Upload failed')
            }

            await reply(sock, from, msg,
                `🔗 Media URL:\n${url}`)
        }

        else if (command === '.togif') {
            const gif = await convertVideo(
                buffer,
                'gif',
                ['-vf', 'fps=12,scale=480:-1:flags=lanczos']
            )

            await sock.sendMessage(from, {
                video: gif,
                gifPlayback: true,
                caption: '🎞️ GIF | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        }

        else if (
            command === '.tomp3' ||
            command === '.toaudio'
        ) {
            const audio = await convertVideo(
                buffer,
                'mp3',
                ['-vn', '-b:a', '128k']
            )

            await sock.sendMessage(from, {
                audio,
                mimetype: 'audio/mpeg',
                fileName: 'vortex.mp3'
            }, { quoted: msg })
        }

        else if (command === '.tovn') {
            const audio = await convertVideo(
                buffer,
                'ogg',
                [
                    '-vn',
                    '-c:a', 'libopus',
                    '-ac', '1',
                    '-b:a', '32k'
                ]
            )

            await sock.sendMessage(from, {
                audio,
                mimetype: 'audio/ogg; codecs=opus',
                ptt: true
            }, { quoted: msg })
        }

        else if (command === '.remini') {
            const image = await sharp(buffer)
                .rotate()
                .normalize()
                .sharpen()
                .png()
                .toBuffer()

            await sock.sendMessage(from, {
                image,
                caption: '✨ Basic Enhancement | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        }

        else if (command === '.blur') {
            const image = await sharp(buffer)
                .blur(10)
                .png()
                .toBuffer()

            await sock.sendMessage(from, {
                image,
                caption: '🌫️ Blur | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        }

        else if (command === '.crop') {
            const metadata = await sharp(buffer).metadata()

            const size = Math.min(
                metadata.width,
                metadata.height
            )

            const image = await sharp(buffer)
                .extract({
                    left: Math.floor((metadata.width - size) / 2),
                    top: Math.floor((metadata.height - size) / 2),
                    width: size,
                    height: size
                })
                .png()
                .toBuffer()

            await sock.sendMessage(from, {
                image,
                caption: '✂️ Crop | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        }

        else if (command === '.mirror') {
            const image = await sharp(buffer)
                .flop()
                .png()
                .toBuffer()

            await sock.sendMessage(from, {
                image,
                caption: '↔️ Mirror | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        }

        else if (command === '.flip') {
            const image = await sharp(buffer)
                .flip()
                .png()
                .toBuffer()

            await sock.sendMessage(from, {
                image,
                caption: '↕️ Flip | 𝐊𝐀𝐌𝐈𝐍𝐈 𝐌𝐃💋'
            }, { quoted: msg })
        }

        else if (command === '.getexif') {
            const metadata = await sharp(buffer).metadata()

            await reply(sock, from, msg,
                `📸 IMAGE INFORMATION\n\n` +
                `Format: ${metadata.format || 'Unknown'}\n` +
                `Width: ${metadata.width || 'Unknown'}\n` +
                `Height: ${metadata.height || 'Unknown'}\n` +
                `Size: ${(buffer.length / 1024).toFixed(2)} KB\n` +
                `Channels: ${metadata.channels || 'Unknown'}\n` +
                `Alpha: ${metadata.hasAlpha ? 'Yes' : 'No'}`
            )
        }

    } catch (error) {
        console.log('CONVERTER ERROR:', error)

        await reply(sock, from, msg,
            '❌ Convert කරන්න බැරි වුණා! වෙනත් media එකක් උත්සාහ කරන්න.')
    }

    return true
}

module.exports = { handleConverter }

