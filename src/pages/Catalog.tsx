import { useEffect, useState } from 'react'
import api from '../api/client'

type Tamal = { id:string; name:string; basePrice:number }
type Bebida = { id:string; name:string; basePrice:number }
type Combo = { id:string; name:string; price:number }

export default function Catalog(){
  const [tamales,setTamales]=useState<Tamal[]>([])
  const [bebidas,setBebidas]=useState<Bebida[]>([])
  const [combos,setCombos]=useState<Combo[]>([])

  useEffect(()=>{
    (async()=>{
      const [t,b,c]=await Promise.all([
        api.get('/api/v1/tamales'),
        api.get('/api/v1/bebidas'),
        api.get('/api/v1/combos'),
      ])
      setTamales(t.data); setBebidas(b.data); setCombos(c.data)
    })()
  },[])

  return (
    <div className="grid" style={{gridTemplateColumns:'repeat(12,1fr)'}}>
      <section className="card" style={{gridColumn:'span 12'}}>
        <h2>Catálogo</h2>
        <div className="row">
          <div className="card" style={{flex:'1 1 300px'}}>
            <h3>Tamales</h3>
            <table className="table"><thead><tr><th>Nombre</th><th>Precio</th></tr></thead>
              <tbody>
                {tamales.map(x=> (
                  <tr key={x.id}><td>{x.name}</td><td>Q {x.basePrice.toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card" style={{flex:'1 1 300px'}}>
            <h3>Bebidas</h3>
            <table className="table"><thead><tr><th>Nombre</th><th>Precio</th></tr></thead>
              <tbody>
                {bebidas.map(x=> (
                  <tr key={x.id}><td>{x.name}</td><td>Q {x.basePrice.toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card" style={{flex:'1 1 300px'}}>
            <h3>Combos</h3>
            <table className="table"><thead><tr><th>Nombre</th><th>Precio</th></tr></thead>
              <tbody>
                {combos.map(x=> (
                  <tr key={x.id}><td>{x.name}</td><td>Q {x.price.toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
