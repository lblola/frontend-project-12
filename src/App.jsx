import { Button, Container, PasswordInput, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'

function Login() {
  const form = useForm({
    initialValues: { username: '', password: '' },
  })

  return (
    <Container size="xs" py="xl">
      <Title order={1}>Вход</Title>
      <form onSubmit={(event) => event.preventDefault()}>
        <TextInput label="Имя пользователя" name="username" {...form.getInputProps('username')} />
        <PasswordInput label="Пароль" name="password" {...form.getInputProps('password')} />
        <Button type="submit" mt="md">Войти</Button>
      </form>
    </Container>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Container py="xl"><Title>Чат</Title><Link to="/login">Войти</Link></Container>} />
        <Route path="/login" element={<Login />} />
        <Route path="/404" element={<Container py="xl"><Title>Страница не найдена</Title><Link to="/">На главную</Link></Container>} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
