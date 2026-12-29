import { useState } from 'react'
import { Button, Container, PasswordInput, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router'
import useAuthStore from './authStore.js'

function Login() {
  const navigate = useNavigate()
  const setToken = useAuthStore((state) => state.setToken)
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

      const { token } = await response.json()
      setToken(token)
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось подключиться к серверу')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container size="xs" py="xl">
      <Title order={1}>Вход</Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Имя пользователя" name="username" {...form.getInputProps('username')} />
        <PasswordInput label="Пароль" name="password" {...form.getInputProps('password')} />
        {error && <Text c="red" role="alert">{error}</Text>}
        <Button type="submit" mt="md" loading={loading}>Войти</Button>
      </form>
    </Container>
  )
}

function App() {
  const token = useAuthStore((state) => state.token)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={token ? <Container py="xl"><Title>Чат</Title></Container> : <Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/404" element={<Container py="xl"><Title>Страница не найдена</Title><Link to="/">На главную</Link></Container>} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
