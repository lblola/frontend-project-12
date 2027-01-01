import App from './App.jsx'
import { MantineProvider } from '@mantine/core'
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Notifications, createNotificationsStore, showNotification, hideNotification } from '@mantine/notifications'
import i18next from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import ru from './locales/ru.js'
import { AuthContext, createAuthStore } from './authStore.js'
import { ChatContext, createChatStore } from './chatStore.js'
import { NotificationContext } from './notificationContext.js'

export default async function init(socket) {
  const authStore = createAuthStore()
  const chatStore = createChatStore()
  const notificationStore = createNotificationsStore()
  const notifications = {
    show: (notification) => showNotification(notification, notificationStore),
    hide: (id) => hideNotification(id, notificationStore),
  }
  const i18n = i18next.createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: () => notifications.show({ id: 'load-error', color: 'red', message: i18n.t('chatError') }),
    }),
  })
  document.title = i18n.t('appName')
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}><AuthContext.Provider value={authStore}><ChatContext.Provider value={chatStore}><NotificationContext.Provider value={notifications}><MantineProvider><Notifications store={notificationStore} position="bottom-right" style={{ pointerEvents: 'none' }} /><App socket={socket} /></MantineProvider></NotificationContext.Provider></ChatContext.Provider></AuthContext.Provider></I18nextProvider>
    </QueryClientProvider>
  )
}
