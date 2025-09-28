const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function fetchUsers() {
    const res = await fetch(`${API_BASE}/users`)

    if (!res.ok) {
        throw new Error(await res.text())
    }
    return res.json()
}

export async function createUser(payload) {
    const res = await fetch(`${API_BASE}/users/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })

    if (!res.ok) throw new Error(res.detail || 'Failed to create user')
    return res.json()
}

export async function deleteUser(id) {
    const res = await fetch(`${API_BASE}/user/${id}`, { 
        method: 'DELETE' 
    })
    
    if (!res.ok) throw new Error(res.detail || 'Failed to delete user')
    return res.json()
}