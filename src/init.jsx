import App from './App.jsx'
import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import i18next from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import ru from './locales/ru.js'

export default async function init(socket) {
  const queryClient = new QueryClient()
  const i18n = i18next.createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })
  document.title = i18n.t('appName')
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}><MantineProvider><App socket={socket} /></MantineProvider></I18nextProvider>
    </QueryClientProvider>
  )
}
