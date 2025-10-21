import { useEffect, useState } from 'react'
import api from '../api/client'

export default function Inventory(){
  type Item = { id:string; sku:string; name:string; stock:number; unit:string; avgCost:number }
  const [items,setItems]=useState<Item[]>([])
  const [form,setForm]=useState({ sku:'', name:'', category:1, unit:'und', initialStock:0, initialUnitCost:0, branchId:'00000000-0000-0000-0000-000000000001' })

  async function load(){
    const {data}=await api.get('/api/v1/inventory/items')
    setItems(data)
  }
  useEffect(()=>{ load() },[])

  async function create(e:React.FormEvent){
    e.preventDefault()
    await api.post('/api/v1/inventory/items', form)
    setForm({ sku:'', name:'', category:1, unit:'und', initialStock:0, initialUnitCost:0, branchId:'00000000-0000-0000-0000-000000000001' })
    await load()
  }

  return (
    <div className="grid" style={{gridTemplateColumns:'repeat(12,1fr)'}}>
      <div className="card" style={{gridColumn:'span 5'}}>
        <h3>Nuevo item</h3>
        <form className="row" onSubmit={create}>
          <div style={{width:'100%'}}>
            <label className="label">SKU</label>
            <input className="input" value={form.sku} onChange={e=>setForm({...form, sku:e.target.value})} required/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Nombre</label>
            <input className="input" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Unidad</label>
            <input className="input" value={form.unit} onChange={e=>setForm({...form, unit:e.target.value})}/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Stock inicial</label>
            <input className="input" type="number" value={form.initialStock} onChange={e=>setForm({...form, initialStock:Number(e.target.value)})}/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Costo unitario inicial</label>
            <input className="input" type="number" step="0.01" value={form.initialUnitCost} onChange={e=>setForm({...form, initialUnitCost:Number(e.target.value)})}/>
          </div>
          <button>Crear</button>
        </form>
      </div>

      <div className="card" style={{gridColumn:'span 7'}}>
        <h3>Inventario</h3>
        <table className="table"><thead><tr><th>SKU</th><th>Nombre</th><th>Stock</th><th>Unidad</th><th>AvgCost</th></tr></thead>
          <tbody>
            {items.map(x=> (
              <tr key={x.id}><td>{x.sku}</td><td>{x.name}</td><td>{x.stock}</td><td>{x.unit}</td><td>Q {Number(x.avgCost).toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
