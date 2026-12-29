import { useState } from 'react'
import { Anchor, Button, Center, Container, Group, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router'
import useAuthStore from './authStore.js'
import Chat from './Chat.jsx'
import Signup from './Signup.jsx'

function Login() {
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
      const response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      if (response.status === 401) {
        setError('Неверные имя пользователя или пароль')
        return
      }
      if (!response.ok) throw new Error('Request failed')

      const { token, username } = await response.json()
      setUser({ token, username })
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось подключиться к серверу')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Center mih="calc(100vh - 70px)" p="md">
      <Paper withBorder shadow="sm" radius="md" p={{ base: 'xl', sm: 48 }} w="100%" maw={600}>
        <Title order={1} ta="center" mb="xl">Войти</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput label="Ваш ник" name="username" size="md" {...form.getInputProps('username')} />
            <PasswordInput label="Пароль" name="password" size="md" {...form.getInputProps('password')} error={error || undefined} />
            <Button type="submit" variant="outline" size="md" loading={loading}>Войти</Button>
          </Stack>
        </form>
        <Text ta="center" mt="xl">Нет аккаунта? <Anchor component={Link} to="/signup">Регистрация</Anchor></Text>
      </Paper>
    </Center>
  )
}

function App({ socket }) {
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const setUser = useAuthStore((state) => state.setUser)

  return (
    <BrowserRouter>
      <Paper component="header" withBorder radius={0}>
        <Container size="xl">
          <Group justify="space-between" h={70}>
            <Anchor component={Link} to="/" c="dark" fw={700} size="xl" underline="never">Hexlet Chat</Anchor>
            {token && username && <Button variant="outline" onClick={() => setUser({ token: null, username: null })}>Выйти</Button>}
          </Group>
        </Container>
      </Paper>
      <Routes>
        <Route path="/" element={token && username ? <Chat socket={socket} /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/404" element={
          <Stack align="center" gap="md" pt={100}>
            <Title order={2} c="dimmed">Страница не найдена</Title>
            <Text c="dimmed">Но вы можете перейти <Anchor component={Link} to="/">на главную страницу</Anchor></Text>
          </Stack>
        } />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
