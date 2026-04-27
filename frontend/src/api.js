import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: false
});
export const getPosts        = (p = {})  => api.get('/posts', { params: p })
export const getPost         = (id)      => api.get(`/posts/${id}`)
export const createPost      = (fd)      => api.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
export const resolvePost     = (id)      => api.patch(`/posts/${id}/resolve`)
export const urgentPost      = (id)      => api.patch(`/posts/${id}/urgent`)
export const updateStatus    = (id, s)   => api.patch(`/posts/${id}/status`, { status: s })
export const votePost        = (id, v)   => api.patch(`/posts/${id}/vote`, { vote: v })
export const savePost        = (id, uid) => api.patch(`/posts/${id}/save`, { userId: uid })
export const deletePost      = (id)      => api.delete(`/posts/${id}`)
export const getMatchDetail  = (a, b)    => api.get(`/posts/${a}/match/${b}`)
export const getComments     = (id)      => api.get(`/posts/${id}/comments`)
export const addComment      = (id, d)   => api.post(`/posts/${id}/comments`, d)
export const deleteComment   = (id, cid) => api.delete(`/posts/${id}/comments/${cid}`)
export const getSuggestions  = (q)       => api.get('/suggestions', { params: { q } })
export const getActivity     = ()        => api.get('/activity')
export const getStats        = ()        => api.get('/stats')
export const exportCSV       = ()        => { window.open('http://localhost:5000/export/csv', '_blank') }

export default api