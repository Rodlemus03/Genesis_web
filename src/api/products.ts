import api from './client'

// Tamales
export const listTamales = async () => (await api.get('/api/v1/tamales')).data
export const getTamal = async (id:string) => (await api.get(`/api/v1/tamales/${id}`)).data
export const createTamal = async (payload:any) => (await api.post('/api/v1/tamales', payload)).data
export const updateTamal = async (id:string, payload:any) => (await api.put(`/api/v1/tamales/${id}`, payload)).data
export const deleteTamal = async (id:string) => (await api.delete(`/api/v1/tamales/${id}`)).data

// Bebidas
export const listBebidas = async () => (await api.get('/api/v1/bebidas')).data
export const getBebida = async (id:string) => (await api.get(`/api/v1/bebidas/${id}`)).data
export const createBebida = async (payload:any) => (await api.post('/api/v1/bebidas', payload)).data
export const updateBebida = async (id:string, payload:any) => (await api.put(`/api/v1/bebidas/${id}`, payload)).data
export const deleteBebida = async (id:string) => (await api.delete(`/api/v1/bebidas/${id}`)).data

// Combos
export const listCombos = async () => (await api.get('/api/v1/combos')).data
export const getCombo = async (id:string) => (await api.get(`/api/v1/combos/${id}`)).data
export const createCombo = async (payload:any) => (await api.post('/api/v1/combos', payload)).data
export const updateCombo = async (id:string, payload:any) => (await api.put(`/api/v1/combos/${id}`, payload)).data
export const deleteCombo = async (id:string) => (await api.delete(`/api/v1/combos/${id}`)).data
