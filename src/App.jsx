import { useEffect } from 'react'
import { Anchor, Button, Container, Group, Paper } from '@mantine/core'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import useAuthStore from './authStore.js'
import Chat from './pages/Chat.jsx'
import Signup from './pages/Signup.jsx'
import { useTranslation } from 'react-i18next'
import { useNotifications } from './notificationContext.js'
import { useQueryClient } from '@tanstack/react-query'
import useChatStore from './chatStore.js'
import Login from './pages/Login.jsx'
import NotFound from './pages/NotFound.jsx'

function App({ socket }) {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const setUser = useAuthStore((state) => state.setUser)
  const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId)
  const setModal = useChatStore((state) => state.setModal)
  const queryClient = useQueryClient()

  const logout = () => {
    setUser({ token: null, username: null })
    setCurrentChannelId(null)
    setModal(null)
    queryClient.clear()
  }

  useEffect(() => {
    const showOffline = () => notifications.show({ id: 'offline', color: 'red', message: t('offline'), autoClose: false })
    const hideOffline = () => notifications.hide('offline')
    if (!navigator.onLine) showOffline()
    window.addEventListener('offline', showOffline)
    window.addEventListener('online', hideOffline)
    return () => {
      window.removeEventListener('offline', showOffline)
      window.removeEventListener('online', hideOffline)
      notifications.hide('offline')
    }
  }, [t, notifications])

  return (
    <BrowserRouter>
      <Paper component="header" withBorder radius={0}>
        <Container size={1140}>
          <Group justify="space-between" h={55}>
            <Anchor component={Link} to="/" c="dark" fw={700} size="xl" underline="never">{t('appName')}</Anchor>
            {token && username && <Button variant="outline" onClick={logout}>{t('logout')}</Button>}
          </Group>
        </Container>
      </Paper>
      <Routes>
        <Route path="/" element={token && username ? <Chat socket={socket} /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
