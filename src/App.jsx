import { useEffect, useState } from 'react'
import { Anchor, Button, Center, Container, Group, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router'
import useAuthStore from './authStore.js'
import Chat from './Chat.jsx'
import Signup from './Signup.jsx'
import { useTranslation } from 'react-i18next'
import { useNotifications } from './notificationContext.js'
import { useQueryClient } from '@tanstack/react-query'
import useChatStore from './chatStore.js'
import routes from './routes.js'

function Login() {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const form = useForm({
    initialValues: { username: '', password: '' },
  })

  const handleSubmit = async (values) => {
    setError('')
    setLoading(true)
    try {
      const response = await fetch(routes.login(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      if (response.status === 401) {
        setError(t('invalidLogin'))
        return
      }
      if (!response.ok) throw new Error('Request failed')

      const { token, username } = await response.json()
      setUser({ token, username })
      navigate('/', { replace: true })
    } catch {
      setError(t('connectionError'))
      notifications.show({ id: 'connection-error', color: 'red', message: t('connectionError') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Center mih="calc(100vh - 70px)" p="md">
      <Paper withBorder shadow="sm" radius="md" p={{ base: 'xl', sm: 48 }} w="100%" maw={600}>
        <Title order={1} ta="center" mb="xl">{t('login')}</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput label={t('nickname')} name="username" size="md" {...form.getInputProps('username')} />
            <PasswordInput label={t('password')} name="password" size="md" visibilityToggleButtonProps={{ 'aria-label': t('togglePassword') }} {...form.getInputProps('password')} error={error || undefined} />
            <Button type="submit" variant="outline" size="md" loading={loading}>{t('login')}</Button>
          </Stack>
        </form>
        <Text ta="center" mt="xl">{t('noAccount')} <Anchor component={Link} to="/signup">{t('signup')}</Anchor></Text>
      </Paper>
    </Center>
  )
}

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
        <Container size="xl">
          <Group justify="space-between" h={70}>
            <Anchor component={Link} to="/" c="dark" fw={700} size="xl" underline="never">{t('appName')}</Anchor>
            {token && username && <Button variant="outline" onClick={logout}>{t('logout')}</Button>}
          </Group>
        </Container>
      </Paper>
      <Routes>
        <Route path="/" element={token && username ? <Chat socket={socket} /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/404" element={
          <Stack align="center" gap="md" pt={100}>
            <Title order={2} c="dimmed">{t('notFound')}</Title>
            <Text c="dimmed">{t('goTo')} <Anchor component={Link} to="/">{t('homePage')}</Anchor></Text>
          </Stack>
        } />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
