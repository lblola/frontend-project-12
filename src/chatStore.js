import { createContext, useContext } from 'react'
import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

export const ChatContext = createContext(null)

export const createChatStore = () => createStore((set) => ({
  currentChannelId: null,
  setCurrentChannelId: (currentChannelId) => set({ currentChannelId }),
  modal: null,
  setModal: (modal) => set({ modal }),
}))

export const useChatStoreApi = () => useContext(ChatContext)

export default function useChatStore(selector) {
  return useStore(useChatStoreApi(), selector)
}
