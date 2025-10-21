import { useEffect, useState } from 'react'
import { listCombos, createCombo, updateCombo, deleteCombo } from '../api/products'
import { listTamales, listBebidas } from '../api/products'
import Modal from '../components/Modal'

export default function ProductsCombos(){
  type Combo = { id:string; code:string; name:string; description?:string; price:number; isSeasonal:boolean; items:Array<{ id:string; productKind:string; productId:string|null; quantity:number }> }
  type Opt = { id:string; name:string }

  const [data,setData]=useState<Combo[]>([])
  const [tamales,setTamales]=useState<Opt[]>([])
  const [bebidas,setBebidas]=useState<Opt[]>([])
  const [open,setOpen]=useState(false)
  const [editing,setEditing]=useState<Combo|null>(null)
  const [f,setF]=useState({ code:'', name:'', description:'', price:20, isSeasonal:true, items:[] as Array<{productKind:string; productId:string; quantity:number}> })
  const [err,setErr]=useState('')

  async function load(){
    const [c,t,b] = await Promise.all([listCombos(), listTamales(), listBebidas()])
    setData(c)
    setTamales(t.map((x:any)=>({id:x.id,name:x.name})))
    setBebidas(b.map((x:any)=>({id:x.id,name:x.name})))
  }
  useEffect(()=>{ load() },[])

  function addItem(kind:'tamal'|'bebida'){
    const first = (kind==='tamal'? tamales : bebidas)[0]
    if(!first) return
    setF({...f, items:[...f.items, { productKind:kind, productId:first.id, quantity:1 }]})
  }
  function openNew(){ setEditing(null); setF({ code:'', name:'', description:'', price:20, isSeasonal:true, items:[] }); setOpen(true) }
  function openEdit(c:Combo){ setEditing(c); setF({ code:c.code, name:c.name, description:c.description??'', price:c.price, isSeasonal:c.isSeasonal, items:c.items.map(i=>({productKind:i.productKind, productId:i.productId!, quantity:i.quantity})) }); setOpen(true) }

  async function onSubmit(e:React.FormEvent){ e.preventDefault(); setErr(''); try{ if(editing) await updateCombo(editing.id, f); else await createCombo(f); setOpen(false); await load() } catch(ex:any){ setErr(ex?.response?.data ?? 'Error') } }
  async function remove(id:string){ if(confirm('¿Eliminar combo?')){ await deleteCombo(id); await load() } }

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Combos</h2>
        <button onClick={openNew}>Nuevo</button>
      </div>
      <table className="table"><thead><tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Estacional</th><th></th></tr></thead>
        <tbody>
          {data.map(x=> (
            <tr key={x.id}>
              <td>{x.code}</td>
              <td>{x.name}</td>
              <td>Q {x.price.toFixed(2)}</td>
              <td>{x.isSeasonal? 'Sí':'No'}</td>
              <td style={{textAlign:'right'}}>
                <button onClick={()=>openEdit(x)}>Editar</button>
                <button onClick={()=>remove(x.id)} style={{marginLeft:6}}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal open={open} onClose={()=>setOpen(false)} title={editing? 'Editar combo' : 'Nuevo combo'}>
        <form onSubmit={onSubmit} className="row">
          <div style={{width:'100%'}}>
            <label className="label">Código</label>
            <input className="input" value={f.code} onChange={e=>setF({...f, code:e.target.value})} required/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Nombre</label>
            <input className="input" value={f.name} onChange={e=>setF({...f, name:e.target.value})} required/>
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Descripción</label>
            <input className="input" value={f.description} onChange={e=>setF({...f, description:e.target.value})}/>
          </div>
          <div className="row" style={{width:'100%'}}>
            <div style={{flex:1}}>
              <label className="label">Precio (Q)</label>
              <input className="input" type="number" step="0.01" value={f.price} onChange={e=>setF({...f, price:Number(e.target.value)})} required/>
            </div>
            <div style={{flex:1}}>
              <label className="label">Estacional</label>
              <select className="input" value={f.isSeasonal?1:0} onChange={e=>setF({...f, isSeasonal:Number(e.target.value)===1})}>
                <option value={1}>Sí</option>
                <option value={0}>No</option>
              </select>
            </div>
          </div>

          <div className="card">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <b>Items</b>
              <div style={{display:'flex', gap:8}}>
                <button type="button" onClick={()=>addItem('tamal')}>+ Tamal</button>
                <button type="button" onClick={()=>addItem('bebida')}>+ Bebida</button>
              </div>
            </div>
            {f.items.length===0 && <div className="badge">Sin items</div>}
            {f.items.length>0 && (
              <table className="table"><thead><tr><th>Tipo</th><th>Producto</th><th>Cantidad</th><th></th></tr></thead>
                <tbody>
                  {f.items.map((it,idx)=>(
                    <tr key={idx}>
                      <td style={{width:120}}>
                        <select className="input" value={it.productKind} onChange={e=>{
                          const pk=e.target.value as 'tamal'|'bebida'
                          const list = pk==='tamal'? tamales : bebidas
                          const first = list[0]?.id
                          const n=[...f.items]; n[idx]={...n[idx], productKind:pk, productId:first??'', quantity:1}; setF({...f, items:n})
                        }}>
                          <option value="tamal">Tamal</option>
                          <option value="bebida">Bebida</option>
                        </select>
                      </td>
                      <td>
                        <select className="input" value={it.productId} onChange={e=>{ const n=[...f.items]; n[idx]={...n[idx], productId:e.target.value}; setF({...f, items:n}) }}>
                          {(it.productKind==='tamal'? tamales : bebidas).map(o=> <option key={o.id} value={o.id}>{o.name}</option>)}
                        </select>
                      </td>
                      <td style={{width:120}}>
                        <input className="input" type="number" min={1} value={it.quantity} onChange={e=>{ const n=[...f.items]; n[idx]={...n[idx], quantity:Number(e.target.value)}; setF({...f, items:n}) }} />
                      </td>
                      <td style={{width:60}}>
                        <button type="button" onClick={()=>{ const n=[...f.items]; n.splice(idx,1); setF({...f, items:n}) }}>X</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {err && <div style={{color:'#ff8080'}}>{err}</div>}
          <div className="row"><button type="submit">Guardar</button></div>
        </form>
      </Modal>
    </div>
  )
}
