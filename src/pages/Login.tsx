import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'

export default function Login(){
  const nav = useNavigate()
  const { login } = useAuth()
  const [email,setEmail]=useState('admin@cazuela.local')
  const [password,setPassword]=useState('Admin123!')
  const [loading,setLoading]=useState(false)
  const [err,setErr]=useState('')

  async function onSubmit(e:React.FormEvent){
    e.preventDefault(); setErr(''); setLoading(true)
    try{ await login(email, password); nav('/catalog') }catch(ex:any){ setErr('Credenciales inválidas') }finally{ setLoading(false) }
  }

  return (
    <div className="grid" style={{gridTemplateColumns:'repeat(12,1fr)'}}>
      <div className="card" style={{gridColumn:'span 5'}}>
        <h2>Ingresar</h2>
        <form onSubmit={onSubmit} className="row">
          <div style={{width:'100%'}}>
            <label className="label">Email</label>
            <input className="input" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
          </div>
          <div style={{width:'100%'}}>
            <label className="label">Password</label>
            <input className="input" value={password} onChange={e=>setPassword(e.target.value)} type="password" required />
          </div>
          {err && <div style={{color:'#ff8080'}}>{err}</div>}
          <button disabled={loading}>{loading?'Entrando...':'Entrar'}</button>
        </form>
      </div>
    </div>
  )
}
