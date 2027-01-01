import { useState } from 'react'
import { Button, PasswordInput, Stack, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useNavigate } from 'react-router'
import useAuthStore from '../authStore.js'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notificationContext.js'
import routes from '../routes.js'
import AuthLayout from '../components/AuthLayout.jsx'

export default function Login() {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const form = useForm({
    initialValues: { username: '', password: '' },
    validate: {
      username: (value) => value.trim() ? null : t('required'),
      password: (value) => value ? null : t('required'),
    },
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
    <AuthLayout>
      <Title order={1} size="h2" ta="center" mb="xl">{t('login')}</Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput label={t('nickname')} name="username" size="sm" {...form.getInputProps('username')} />
          <PasswordInput label={t('password')} name="password" size="sm" visibilityToggleButtonProps={{ 'aria-label': t('togglePassword') }} {...form.getInputProps('password')} error={error || undefined} />
          <Button type="submit" variant="outline" size="sm" loading={loading}>{t('login')}</Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
