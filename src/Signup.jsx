import { useState } from 'react'
import { Button, Center, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useNavigate } from 'react-router'
import useAuthStore from './authStore.js'

function Signup() {
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: {
      username: (value) => hasLength({ min: 3, max: 20 }, 'От 3 до 20 символов')(value.trim()),
      password: (value) => !value.trim() ? 'Обязательное поле' : hasLength({ min: 6 }, 'Не менее 6 символов')(value),
      confirmPassword: (value, values) => !value ? 'Обязательное поле' : value !== values.password ? 'Пароли должны совпадать' : null,
    },
  })

  const handleSubmit = async ({ username, password }) => {
    setError('')
    setLoading(true)
    try {
      const response = await fetch('/api/v1/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
        signal: AbortSignal.timeout(15000),
      })
      if (response.status === 409) {
        form.setFieldError('username', 'Такой пользователь уже существует')
        return
      }
      if (!response.ok) throw new Error('Request failed')
      const user = await response.json()
      setUser({ token: user.token, username: user.username })
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось зарегистрироваться. Проверьте соединение.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Center mih="calc(100vh - 70px)" p="md">
      <Paper withBorder shadow="sm" radius="md" p={{ base: 'xl', sm: 48 }} w="100%" maw={600}>
        <Title order={1} ta="center" mb="xl">Регистрация</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput label="Имя пользователя" name="username" size="md" autoFocus disabled={loading} {...form.getInputProps('username')} />
            <PasswordInput label="Пароль" name="password" size="md" disabled={loading} {...form.getInputProps('password')} />
            <PasswordInput label="Подтвердите пароль" name="confirmPassword" size="md" disabled={loading} {...form.getInputProps('confirmPassword')} />
            {error && <Text c="red" role="alert">{error}</Text>}
            <Button type="submit" variant="outline" size="md" loading={loading}>Зарегистрироваться</Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  )
}

export default Signup
