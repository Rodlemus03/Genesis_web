import { useState } from 'react'
import api from '../api/client'

type Msg = { role: 'system' | 'user' | 'assistant'; content: string }

export default function Assistant() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'system', content: 'Eres “Chef Cazuela”, asistente amable para ayudar con catálogo, combos e ideas.' } as const
  ])
  const [text, setText] = useState('')
  const [advisor, setAdvisor] = useState(false)
  const [loading, setLoading] = useState(false)

  async function send() {
    if (!text.trim()) return

    // fuerza tipo literal para el role
    const userMsg: Msg = { role: 'user', content: text } as const
    const next: Msg[] = [...messages, userMsg]

    setMessages(next)
    setText('')
    setLoading(true)

    try {
      // para el payload no uses Msg directamente si te molesta el literal; solo manda shape simple
      const payloadMsgs = next.map(m => ({ role: m.role, content: m.content }))
      const { data } = await api.post('/api/v1/ai/chat', {
        messages: payloadMsgs,
        mode: advisor ? 'advisor' : undefined
      })

      const assistantMsg: Msg = { role: 'assistant', content: data.reply ?? '' } as const
      setMessages(m => [...m, assistantMsg])
    } catch {
      const errMsg: Msg = { role: 'assistant', content: 'Error al consultar el asistente.' } as const
      setMessages(m => [...m, errMsg])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>Asistente (OpenRouter)</h2>

      <div style={{ marginBottom: 8 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={advisor} onChange={e => setAdvisor(e.target.checked)} />
          Modo asesor (usa KPIs del backend)
        </label>
      </div>

      <div className="card" style={{ maxHeight: 380, overflow: 'auto', background: '#0b1220' }}>
        {messages.filter(m => m.role !== 'system').map((m, i) => (
          <div
            key={i}
            style={{
              padding: '8px 10px',
              margin: '6px 0',
              background: m.role === 'user' ? '#1f2937' : '#0f766e',
              borderRadius: 8
            }}
          >
            <b>{m.role === 'user' ? 'Tú' : 'Chef Cazuela'}: </b>
            <span style={{ whiteSpace: 'pre-wrap' }}>{m.content}</span>
          </div>
        ))}
        {loading && <div className="badge">Pensando…</div>}
      </div>

      <div className="row" style={{ marginTop: 8, gap: 8 }}>
        <textarea
          className="input"
          placeholder="Escribe tu consulta… (p. ej. sugiere un combo rentable con 12 tamales y 2 bebidas)"
          value={text}
          onChange={e => setText(e.target.value)}
          style={{ flex: 1, minHeight: 80 }}
        />
        <button onClick={send} disabled={loading}>Enviar</button>
      </div>
    </div>
  )
}
