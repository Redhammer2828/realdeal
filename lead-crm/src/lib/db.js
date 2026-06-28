import { supabase } from './supabase'

// Supabase adapter mimicking the base44 db.entities API
const makeEntity = (table) => ({
  async list(orderField = '-created_date') {
    const asc = !orderField.startsWith('-')
    const col = orderField.replace(/^-/, '')
    const { data, error } = await supabase.from(table).select('*').order(col, { ascending: asc })
    if (error) throw error
    return data || []
  },
  async filter(filters) {
    let q = supabase.from(table).select('*')
    for (const [k, v] of Object.entries(filters)) q = q.eq(k, v)
    const { data, error } = await q
    if (error) throw error
    return data || []
  },
  async get(id) {
    const { data, error } = await supabase.from(table).select('*').eq('id', id).single()
    if (error) throw error
    return data
  },
  async create(obj) {
    const { data, error } = await supabase.from(table).insert(obj).select().single()
    if (error) throw error
    return data
  },
  async update(id, obj) {
    const { data, error } = await supabase.from(table).update(obj).eq('id', id).select().single()
    if (error) throw error
    return data
  },
  async delete(id) {
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) throw error
    return {}
  }
})

export const db = {
  auth: {
    async me() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      return { id: user.id, email: user.email, full_name: user.user_metadata?.full_name || user.email }
    },
    async isAuthenticated() {
      const { data: { session } } = await supabase.auth.getSession()
      return !!session
    },
    async signIn(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return data
    },
    async signOut() {
      await supabase.auth.signOut()
    }
  },
  entities: {
    Lead: makeEntity('leads'),
    FollowUp: makeEntity('follow_ups')
  }
}
