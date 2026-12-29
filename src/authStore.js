import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(persist(
  (set) => ({
    token: null,
    username: null,
    setUser: (user) => set(user),
  }),
  { name: 'auth' },
))

export default useAuthStore
