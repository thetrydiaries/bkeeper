const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL   = 'claude-sonnet-4-20250514'
const PROMPT  =
  'Analyse this photo for b-roll potential. Reply in JSON only: ' +
  '{"score":1-10,"tags":["max 3 from: nature,sky,food,people,city,lifestyle,abstract,water,architecture"],' +
  '"mood":"calm|dramatic|golden-hour|bright|moody|neutral","flag":"none|blurry|duplicate-likely"} No other text.'

class ConcurrencyQueue {
  constructor(limit) {
    this.limit   = limit
    this.active  = 0
    this.pending = []
  }

  run(fn) {
    return new Promise((resolve, reject) => {
      this.pending.push({ fn, resolve, reject })
      this._tick()
    })
  }

  _tick() {
    while (this.active < this.limit && this.pending.length > 0) {
      const { fn, resolve, reject } = this.pending.shift()
      this.active++
      fn()
        .then(resolve, reject)
        .finally(() => { this.active--; this._tick() })
    }
  }
}

const queue = new ConcurrencyQueue(5)

export function tagPhoto(imageUrl, apiKey) {
  return queue.run(() => _callClaude(imageUrl, apiKey))
}

async function _callClaude(imageUrl, apiKey) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'x-api-key':                              apiKey,
      'anthropic-version':                      '2023-06-01',
      'content-type':                           'application/json',
      'anthropic-dangerous-direct-browser-calls': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 150,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'url', url: imageUrl } },
          { type: 'text',  text: PROMPT },
        ],
      }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error?.message || `API error ${res.status}`)
  }

  const data = await res.json()
  const text = data.content?.[0]?.text || '{}'
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Unexpected response from Claude')
  }
}

export function estimateCost(count) {
  return ((count / 200) * 0.30).toFixed(2)
}
