import React, { createContext, useState, useContext, useEffect } from 'react'
import { supabase } from './supabase'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoadingAuth, setIsLoadingAuth] = useState(true)
  const [isLoadingPublicSettings] = useState(false)
  const [authError] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      applySession(session)
      setIsLoadingAuth(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      applySession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const applySession = (session) => {
    if (session?.user) {
      setUser({ id: session.user.id, email: session.user.email, full_name: session.user.user_metadata?.full_name || session.user.email })
      setIsAuthenticated(true)
    } else {
      setUser(null)
      setIsAuthenticated(false)
    }
  }

  const logout = async () => { await supabase.auth.signOut() }
  const navigateToLogin = () => { window.location.href = '/login' }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoadingAuth, isLoadingPublicSettings, authError, logout, navigateToLogin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
