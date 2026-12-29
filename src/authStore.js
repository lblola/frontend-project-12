import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(persist(
  (set) => ({
    token: null,
    setToken: (token) => set({ token }),
  }),
  { name: 'auth' },
))

export default useAuthStore
