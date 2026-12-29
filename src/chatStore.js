import { create } from 'zustand'

const useChatStore = create((set) => ({
  currentChannelId: null,
  setCurrentChannelId: (currentChannelId) => set({ currentChannelId }),
  modal: null,
  setModal: (modal) => set({ modal }),
}))

export default useChatStore
