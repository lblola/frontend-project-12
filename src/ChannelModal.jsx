import { Button, Group, Modal, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import useAuthStore from './authStore.js'
import useChatStore from './chatStore.js'

function ChannelModal({ modal, channels }) {
  const token = useAuthStore((state) => state.token)
  const setModal = useChatStore((state) => state.setModal)
  const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId)
  const queryClient = useQueryClient()
  const form = useForm({
    initialValues: { name: modal.channel?.name ?? '' },
    validate: {
      name: (value) => hasLength({ min: 3, max: 20 }, 'От 3 до 20 символов')(value.trim())
        || (channels.some((channel) => channel.id !== modal.channel?.id && channel.name === value.trim()) ? 'Имя должно быть уникальным' : null),
    },
  })
  const mutation = useMutation({
    networkMode: 'always',
    mutationFn: async (name) => {
      const method = { add: 'POST', rename: 'PATCH', remove: 'DELETE' }[modal.type]
      const path = modal.type === 'add' ? '' : `/${modal.channel.id}`
      const response = await fetch(`/api/v1/channels${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(modal.type !== 'remove' && { 'Content-Type': 'application/json' }) },
        ...(modal.type !== 'remove' && { body: JSON.stringify({ name: name.trim() }) }),
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Request failed')
      return response.json()
    },
    onSuccess: async (channel) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['channels', token] }),
        queryClient.invalidateQueries({ queryKey: ['messages', token] }),
      ])
      if (modal.type === 'add') setCurrentChannelId(channel.id)
      if (modal.type === 'remove' && useChatStore.getState().currentChannelId === modal.channel.id) setCurrentChannelId(null)
      setModal(null)
    },
  })
  const titles = { add: 'Добавить канал', rename: 'Переименовать канал', remove: 'Удалить канал' }

  return (
    <Modal opened onClose={() => setModal(null)} title={titles[modal.type]} closeOnClickOutside={!mutation.isPending} closeOnEscape={!mutation.isPending} withCloseButton={!mutation.isPending} centered>
      <form onSubmit={modal.type === 'remove' ? (event) => { event.preventDefault(); mutation.mutate() } : form.onSubmit(({ name }) => mutation.mutate(name))}>
        {modal.type === 'remove' ? <Text>Уверены?</Text> : <TextInput label="Имя канала" data-autofocus disabled={mutation.isPending} {...form.getInputProps('name')} />}
        {mutation.isError && <Text c="red" mt="sm" role="alert">Не удалось выполнить действие. Проверьте соединение.</Text>}
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={() => setModal(null)} disabled={mutation.isPending}>Отменить</Button>
          <Button type="submit" color={modal.type === 'remove' ? 'red' : 'blue'} loading={mutation.isPending}>{modal.type === 'remove' ? 'Удалить' : 'Отправить'}</Button>
        </Group>
      </form>
    </Modal>
  )
}

export default ChannelModal
