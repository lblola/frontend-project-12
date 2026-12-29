import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import init from '../src/init.jsx'
import { createChatStore } from '../src/chatStore.js'
import { createAuthStore } from '../src/authStore.js'
import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'

let root
let container

afterEach(async () => {
  if (root) await act(() => root.unmount())
  container?.remove()
  root = null
  localStorage.clear()
  vi.unstubAllGlobals()
})

test('без входа открывается форма входа и доступна регистрация', async () => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const app = await init({ on() {}, off() {} })
  await act(() => root.render(app))

  await expect.element(page.getByRole('textbox', { name: 'Ваш ник' })).toBeVisible()
  await page.getByRole('link', { name: 'Регистрация' }).click()
  await expect.element(page.getByRole('heading', { name: 'Регистрация' })).toBeVisible()
  await expect.element(page.getByLabelText('Подтвердите пароль')).toBeVisible()
})

test('новый запуск получает отдельные хранилища', () => {
  localStorage.clear()
  const firstChat = createChatStore()
  firstChat.getState().setCurrentChannelId('2')
  firstChat.getState().setModal({ type: 'add' })
  const secondChat = createChatStore()
  expect(secondChat.getState().currentChannelId).toBeNull()
  expect(secondChat.getState().modal).toBeNull()

  const firstAuth = createAuthStore()
  firstAuth.getState().setUser({ token: 'token', username: 'admin' })
  firstAuth.getState().setUser({ token: null, username: null })
  const secondAuth = createAuthStore()
  expect(secondAuth.getState().token).toBeNull()
})

test('вход, создание канала и выход', async () => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  const channels = [{ id: '1', name: 'general', removable: false }]
  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
    if (url === '/api/v1/login') return Response.json({ token: 'token', username: 'admin' })
    if (url === '/api/v1/channels' && options.method === 'POST') {
      const channel = { id: '2', name: JSON.parse(options.body).name, removable: true }
      channels.push(channel)
      return Response.json(channel)
    }
    if (url === '/api/v1/channels') return Response.json(channels)
    if (url === '/api/v1/messages') return Response.json([])
    return new Response(null, { status: 404 })
  }))
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const app = await init({ on() {}, off() {} })
  await act(() => root.render(app))

  await page.getByLabelText('Ваш ник').fill('admin')
  await page.getByLabelText('Пароль', { exact: true }).fill('admin')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect.element(page.getByRole('heading', { name: '# general' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: '# general', exact: true })).toBeVisible()
  await expect.element(page.getByText('# general')).toBeVisible()
  await page.getByRole('button', { name: '+', exact: true }).click()
  await page.getByLabelText('Имя канала').fill('testing')
  await page.getByRole('dialog').getByRole('button', { name: 'Отправить', exact: true }).click()
  await expect.element(page.getByRole('heading', { name: '# testing' })).toBeVisible()
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect.element(page.getByLabelText('Ваш ник')).toBeVisible()
})
