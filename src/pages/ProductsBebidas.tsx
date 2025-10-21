import { useEffect, useState } from 'react'
import { listBebidas, createBebida, updateBebida, deleteBebida } from '../api/products'
import Modal from '../components/Modal'

export default function ProductsBebidas(){
  type Bebida = { id:string; name:string; basePrice:number; tipo:number; endulzante:number; topping:number; tamanio:string }
  const [data,setData]=useState<Bebida[]>([])
  const [open,setOpen]=useState(false)
  const [editing,setEditing]=useState<Bebida|null>(null)
  const [f,setF]=useState({ name:'', basePrice:10, tipo:1, endulzante:1, topping:2, tamanio:'12oz' })
  const [err,setErr]=useState('')

  async function load(){ setData(await listBebidas()) }
  useEffect(()=>{ load() },[])

  function openNew(){ setEditing(null); setF({ name:'', basePrice:10, tipo:1, endulzante:1, topping:2, tamanio:'12oz' }); setOpen(true) }
  function openEdit(b:Bebida){ setEditing(b); setF({ name:b.name, basePrice:b.basePrice, tipo:b.tipo, endulzante:b.endulzante, topping:b.topping, tamanio:b.tamanio }); setOpen(true) }

  async function onSubmit(e:React.FormEvent){ e.preventDefault(); setErr(''); try{ if(editing) await updateBebida(editing.id, f); else await createBebida(f); setOpen(false); await load() } catch(ex:any){ setErr(ex?.response?.data ?? 'Error') } }
  async function remove(id:string){ if(confirm('¿Eliminar bebida?')){ await deleteBebida(id); await load() } }

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Bebidas</h2>
        <button onClick={openNew}>Nueva</button>
      </div>
      <table className="table"><thead><tr><th>Nombre</th><th>Precio</th><th>Tamaño</th><th></th></tr></thead>
        <tbody>
          {data.map(x=> (
            <tr key={x.id}>
              <td>{x.name}</td>
              <td>Q {x.basePrice.toFixed(2)}</td>
              <td>{x.tamanio}</td>
              <td style={{textAlign:'right'}}>
                <button onClick={()=>openEdit(x)}>Editar</button>
                <button onClick={()=>remove(x.id)} style={{marginLeft:6}}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal open={open} onClose={()=>setOpen(false)} title={editing? 'Editar bebida' : 'Nueva bebida'}>
        <form onSubmit={onSubmit} className="row">
          <div style={{width:'100%'}}>
            <label className="label">Nombre</label>
            <input className="input" value={f.name} onChange={e=>setF({...f, name:e.target.value})} required/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Precio base (Q)</label>
            <input className="input" type="number" step="0.01" value={f.basePrice} onChange={e=>setF({...f, basePrice:Number(e.target.value)})} required/>
          </div>
          <div className="row" style={{width:'100%'}}>
            <div style={{flex:1}}>
              <label className="label">Tipo</label>
              <select className="input" value={f.tipo} onChange={e=>setF({...f, tipo:Number(e.target.value)})}>
                <option value={1}>Atol de elote</option>
                <option value={2}>Atole shuco</option>
                <option value={3}>Pinol</option>
                <option value={4}>Cacao batido</option>
              </select>
            </div>
            <div style={{flex:1}}>
              <label className="label">Endulzante</label>
              <select className="input" value={f.endulzante} onChange={e=>setF({...f, endulzante:Number(e.target.value)})}>
                <option value={0}>Ninguno</option>
                <option value={1}>Panela</option>
                <option value={2}>Miel</option>
              </select>
            </div>
          </div>
          <div className="row" style={{width:'100%'}}>
            <div style={{flex:1}}>
              <label className="label">Topping</label>
              <select className="input" value={f.topping} onChange={e=>setF({...f, topping:Number(e.target.value)})}>
                <option value={0}>Ninguno</option>
                <option value={1}>Malvaviscos</option>
                <option value={2}>Canela</option>
                <option value={3}>Ralladura Cacao</option>
              </select>
            </div>
            <div style={{flex:1}}>
              <label className="label">Tamaño</label>
              <input className="input" value={f.tamanio} onChange={e=>setF({...f, tamanio:e.target.value})}/>
            </div>
          </div>
          {err && <div style={{color:'#ff8080'}}>{err}</div>}
          <div className="row"><button type="submit">Guardar</button></div>
        </form>
      </Modal>
    </div>
  )
}
