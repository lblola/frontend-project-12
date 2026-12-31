import { useState } from 'react'
import { Button, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useNavigate } from 'react-router'
import useAuthStore from '../authStore.js'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notificationContext.js'
import routes from '../routes.js'
import AuthLayout from '../components/AuthLayout.jsx'

function Signup() {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: {
      username: (value) => hasLength({ min: 3, max: 20 }, t('length'))(value.trim()),
      password: (value) => !value.trim() ? t('required') : hasLength({ min: 6 }, t('passwordLength'))(value),
      confirmPassword: (value, values) => !value ? t('required') : value !== values.password ? t('passwordsMatch') : null,
    },
  })

  const handleSubmit = async ({ username, password }) => {
    setError('')
    setLoading(true)
    try {
      const response = await fetch(routes.signup(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
        signal: AbortSignal.timeout(15000),
      })
      if (response.status === 409) {
        form.setFieldError('username', t('userExists'))
        return
      }
      if (!response.ok) throw new Error('Request failed')
      const user = await response.json()
      setUser({ token: user.token, username: user.username })
      navigate('/', { replace: true })
    } catch {
      setError(t('signupError'))
      notifications.show({ id: 'signup-error', color: 'red', message: t('signupError') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout signup>
        <Title order={1} size="h2" ta="center" mb="xl">{t('signup')}</Title>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput label={t('username')} name="username" size="sm" autoFocus disabled={loading} {...form.getInputProps('username')} />
            <PasswordInput label={t('password')} name="password" size="sm" disabled={loading} visibilityToggleButtonProps={{ 'aria-label': t('togglePassword') }} {...form.getInputProps('password')} />
            <PasswordInput label={t('confirmPassword')} name="confirmPassword" size="sm" disabled={loading} visibilityToggleButtonProps={{ 'aria-label': t('togglePassword') }} {...form.getInputProps('confirmPassword')} />
            {error && <Text c="red" role="alert">{error}</Text>}
            <Button type="submit" variant="outline" size="sm" loading={loading}>{t('register')}</Button>
          </Stack>
        </form>
    </AuthLayout>
  )
}

export default Signup
