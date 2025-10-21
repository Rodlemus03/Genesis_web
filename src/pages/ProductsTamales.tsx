import { useEffect, useState } from 'react'
import { listTamales, createTamal, updateTamal, deleteTamal } from '../api/products'
import Modal from '../components/Modal'

export default function ProductsTamales(){
  type Tamal = { id:string; name:string; basePrice:number; masa:number; relleno:number; envoltura:number; picante:number }
  const [data,setData]=useState<Tamal[]>([])
  const [open,setOpen]=useState(false)
  const [editing,setEditing]=useState<Tamal|null>(null)
  const [f,setF]=useState({ name:'', basePrice:12, masa:1, relleno:1, envoltura:1, picante:1 })
  const [err,setErr]=useState('')

  async function load(){ setData(await listTamales()) }
  useEffect(()=>{ load() },[])

  function openNew(){ setEditing(null); setF({ name:'', basePrice:12, masa:1, relleno:1, envoltura:1, picante:1 }); setOpen(true) }
  function openEdit(t:Tamal){ setEditing(t); setF({ name:t.name, basePrice:t.basePrice, masa:t.masa, relleno:t.relleno, envoltura:t.envoltura, picante:t.picante }); setOpen(true) }

  async function onSubmit(e:React.FormEvent){
    e.preventDefault(); setErr('')
    try{
      if(editing) await updateTamal(editing.id, f)
      else await createTamal(f)
      setOpen(false); await load()
    }catch(ex:any){ setErr(ex?.response?.data ?? 'Error') }
  }

  async function remove(id:string){ if(confirm('¿Eliminar tamal?')){ await deleteTamal(id); await load() } }

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Tamales</h2>
        <button onClick={openNew}>Nuevo</button>
      </div>
      <table className="table"><thead><tr><th>Nombre</th><th>Precio</th><th>Masa</th><th>Relleno</th><th>Envoltura</th><th>Picante</th><th></th></tr></thead>
        <tbody>
          {data.map(x=> (
            <tr key={x.id}>
              <td>{x.name}</td>
              <td>Q {x.basePrice.toFixed(2)}</td>
              <td>{x.masa}</td>
              <td>{x.relleno}</td>
              <td>{x.envoltura}</td>
              <td>{x.picante}</td>
              <td style={{textAlign:'right'}}>
                <button onClick={()=>openEdit(x)}>Editar</button>
                <button onClick={()=>remove(x.id)} style={{marginLeft:6}}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal open={open} onClose={()=>setOpen(false)} title={editing? 'Editar tamal' : 'Nuevo tamal'}>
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
              <label className="label">Masa</label>
              <select className="input" value={f.masa} onChange={e=>setF({...f, masa:Number(e.target.value)})}>
                <option value={1}>Maíz Amarillo</option>
                <option value={2}>Maíz Blanco</option>
                <option value={3}>Arroz</option>
              </select>
            </div>
            <div style={{flex:1}}>
              <label className="label">Relleno</label>
              <select className="input" value={f.relleno} onChange={e=>setF({...f, relleno:Number(e.target.value)})}>
                <option value={1}>Rojo Cerdo</option>
                <option value={2}>Negro Pollo</option>
                <option value={3}>Chipilín Veg</option>
                <option value={4}>Mezcla Chuchito</option>
              </select>
            </div>
          </div>
          <div className="row" style={{width:'100%'}}>
            <div style={{flex:1}}>
              <label className="label">Envoltura</label>
              <select className="input" value={f.envoltura} onChange={e=>setF({...f, envoltura:Number(e.target.value)})}>
                <option value={1}>Hoja Plátano</option>
                <option value={2}>Tusa Maíz</option>
              </select>
            </div>
            <div style={{flex:1}}>
              <label className="label">Picante</label>
              <select className="input" value={f.picante} onChange={e=>setF({...f, picante:Number(e.target.value)})}>
                <option value={0}>Sin</option>
                <option value={1}>Suave</option>
                <option value={2}>Chapin</option>
              </select>
            </div>
          </div>
          {err && <div style={{color:'#ff8080'}}>{err}</div>}
          <div className="row"><button type="submit">Guardar</button></div>
        </form>
      </Modal>
    </div>
  )
}
