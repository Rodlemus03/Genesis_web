import React from 'react'
export default function Modal({ open, onClose, children, title }:{ open:boolean; onClose:()=>void; title:string; children:React.ReactNode }){
  if(!open) return null
  return (
    <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'grid', placeItems:'center', zIndex:50}} onClick={onClose}>
      <div className="card" style={{minWidth:360}} onClick={e=>e.stopPropagation()}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
          <h3 style={{margin:0}}>{title}</h3>
          <button onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
