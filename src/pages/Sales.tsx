import { useEffect, useMemo, useState } from 'react'
import api from '../api/client'

type Tamal = { id: string; name: string; basePrice: number }
type Bebida = { id: string; name: string; basePrice: number }
type Kind = 'tamal' | 'bebida'

type Line = {
  kind: Kind
  refId: string
  name: string
  quantity: number
  unitPrice: number
}

export default function Sales() {
  const [tab, setTab] = useState<Kind>('tamal')
  const [tamales, setTamales] = useState<Tamal[]>([])
  const [bebidas, setBebidas] = useState<Bebida[]>([])
  const [cart, setCart] = useState<Line[]>([])
  const [message, setMessage] = useState('')

  // Cargar catálogos
  useEffect(() => {
    ;(async () => {
      try {
        const [tams, bebs] = await Promise.all([
          api.get('/api/v1/tamales'),
          api.get('/api/v1/bebidas'),
        ])
        setTamales(tams.data ?? [])
        setBebidas(bebs.data ?? [])
      } catch {
        // Ignorar; la UI mostrará vacío si falla
      }
    })()
  }, [])

  // ---- Helpers de carrito: fusionar líneas iguales ----
  function addLine(kind: Kind, refId: string, name: string, unitPrice: number, inc = 1) {
    setCart((c) => {
      const idx = c.findIndex((l) => l.kind === kind && l.refId === refId && l.unitPrice === unitPrice)
      if (idx >= 0) {
        // existe → incrementar cantidad
        const copy = [...c]
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + inc }
        return copy
      }
      // no existe → crear línea
      return [...c, { kind, refId, name, unitPrice, quantity: inc }]
    })
  }

  function addTamal(t: Tamal) {
    addLine('tamal', t.id, t.name, t.basePrice, 1)
  }

  function addBebida(b: Bebida) {
    addLine('bebida', b.id, b.name, b.basePrice, 1)
  }

  function setQty(idx: number, q: number) {
    const qty = Math.max(1, isNaN(q) ? 1 : q | 0)
    setCart((c) => c.map((l, i) => (i === idx ? { ...l, quantity: qty } : l)))
  }

  function remove(idx: number) {
    setCart((c) => c.filter((_, i) => i !== idx))
  }

  const subtotal = useMemo(() => cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0), [cart])
  const tax = useMemo(() => Math.round(subtotal * 0.12 * 100) / 100, [subtotal])
  const total = useMemo(() => subtotal + tax, [subtotal, tax])

  async function checkout() {
    setMessage('')
    try {
      // Backend consolidará de nuevo por seguridad, pero el cliente ya lo manda fusionado.
      await api.post('/api/v1/sales', {
        branchId: '00000000-0000-0000-0000-000000000001',
        items: cart.map((l) => ({
          kind: l.kind,
          refId: l.refId,
          name: l.name,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
        })),
      })
      setCart([])
      setMessage('Venta registrada ✅')
    } catch (ex: any) {
      const msg = ex?.response?.data ?? ex?.message ?? 'Error al vender'
      setMessage(String(msg))
    }
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(12,1fr)', gap: 12 }}>
      {/* Catálogo */}
      <div className="card" style={{ gridColumn: 'span 7' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h3 style={{ margin: 0 }}>Productos</h3>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={tab === 'tamal' ? 'btn-primary' : 'btn'}
              onClick={() => setTab('tamal')}
            >
              Tamales
            </button>
            <button
              className={tab === 'bebida' ? 'btn-primary' : 'btn'}
              onClick={() => setTab('bebida')}
            >
              Bebidas
            </button>
          </div>
        </div>

        {tab === 'tamal' && (
          <div className="row" style={{ marginTop: 12, flexWrap: 'wrap', gap: 12 }}>
            {tamales.map((t) => (
              <div key={t.id} className="card" style={{ flex: '1 1 220px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div>{t.name}</div>
                    <div className="badge">Q {t.basePrice.toFixed(2)}</div>
                  </div>
                  <button onClick={() => addTamal(t)}>Añadir</button>
                </div>
              </div>
            ))}
            {tamales.length === 0 && <div className="badge">No hay tamales disponibles</div>}
          </div>
        )}

        {tab === 'bebida' && (
          <div className="row" style={{ marginTop: 12, flexWrap: 'wrap', gap: 12 }}>
            {bebidas.map((b) => (
              <div key={b.id} className="card" style={{ flex: '1 1 220px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div>{b.name}</div>
                    <div className="badge">Q {b.basePrice.toFixed(2)}</div>
                  </div>
                  <button onClick={() => addBebida(b)}>Añadir</button>
                </div>
              </div>
            ))}
            {bebidas.length === 0 && <div className="badge">No hay bebidas disponibles</div>}
          </div>
        )}
      </div>

      {/* Carrito */}
      <div className="card" style={{ gridColumn: 'span 5' }}>
        <h3>Carrito</h3>

        {cart.length === 0 && <div className="badge">Vacío</div>}

        {cart.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th style={{ width: 90 }}>Cant.</th>
                <th>Precio</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cart.map((l, idx) => (
                <tr key={`${l.kind}-${l.refId}-${idx}`}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <strong>{l.name}</strong>
                      <small className="muted">{l.kind === 'tamal' ? 'Tamal' : 'Bebida'} — Q {l.unitPrice.toFixed(2)}</small>
                    </div>
                  </td>
                  <td>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      value={l.quantity}
                      onChange={(e) => setQty(idx, Number(e.target.value))}
                    />
                  </td>
                  <td>Q {(l.unitPrice * l.quantity).toFixed(2)}</td>
                  <td>
                    <button onClick={() => remove(idx)}>X</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="row" style={{ marginTop: 8, gap: 8 }}>
          <div className="badge">Sub: Q {subtotal.toFixed(2)}</div>
          <div className="badge">IVA: Q {tax.toFixed(2)}</div>
          <div className="badge">Total: Q {total.toFixed(2)}</div>
        </div>

        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
          <button disabled={!cart.length} onClick={checkout}>Cobrar</button>
          <button disabled={!cart.length} onClick={() => setCart([])}>Vaciar</button>
        </div>

        {message && <div style={{ marginTop: 8 }}>{message}</div>}
      </div>
    </div>
  )
}
