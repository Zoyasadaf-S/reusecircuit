import axios from 'axios'

const API = axios.create({ baseURL: 'http://localhost:5000' })

export const diagnoseDevice = (payload) => API.post('/diagnose', payload)
export const getParts = (partName) => API.get(`/parts?part=${encodeURIComponent(partName)}`)
export const listPartsForSale = (payload) => API.post('/sell', payload)
export const getDealerListings = () => API.get('/sell/listings')
