import { createContext, useContext } from 'react'
import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'

export const AuthContext = createContext(null)

export const createAuthStore = () => createStore(persist(
  (set) => ({
    token: null,
    username: null,
    setUser: (user) => set(user),
  }),
  { name: 'auth' },
))

export default function useAuthStore(selector) {
  return useStore(useContext(AuthContext), selector)
}
