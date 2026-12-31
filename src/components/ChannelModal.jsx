import { Button, Group, Modal, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import useAuthStore from '../authStore.js'
import useChatStore, { useChatStoreApi } from '../chatStore.js'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notificationContext.js'
import filter from '../profanity.js'
import routes from '../routes.js'

function ChannelModal({ modal, channels }) {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const chatStore = useChatStoreApi()
  const token = useAuthStore((state) => state.token)
  const setModal = useChatStore((state) => state.setModal)
  const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId)
  const queryClient = useQueryClient()
  const form = useForm({
    initialValues: { name: filter.clean(modal.channel?.name ?? '') },
    validate: {
      name: (value) => hasLength({ min: 3, max: 20 }, t('length'))(value.trim())
        || (channels.some((channel) => channel.id !== modal.channel?.id && filter.clean(channel.name) === filter.clean(value.trim())) ? t('uniqueName') : null),
    },
  })
  const mutation = useMutation({
    networkMode: 'always',
    mutationFn: async (name) => {
      const method = { add: 'POST', rename: 'PATCH', remove: 'DELETE' }[modal.type]
      const path = modal.type === 'add' ? routes.channels() : routes.channel(modal.channel.id)
      const response = await fetch(path, {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(modal.type !== 'remove' && { 'Content-Type': 'application/json' }) },
        ...(modal.type !== 'remove' && { body: JSON.stringify({ name: filter.clean(name.trim()) }) }),
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Request failed')
      return response.json()
    },
    onSuccess: async (channel) => {
      const messages = { add: 'channelCreated', rename: 'channelRenamed', remove: 'channelRemoved' }
      notifications.show({ color: 'green', message: t(messages[modal.type]) })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['channels', token] }),
        queryClient.invalidateQueries({ queryKey: ['messages', token] }),
      ])
      if (modal.type === 'add') setCurrentChannelId(channel.id)
      if (modal.type === 'remove' && chatStore.getState().currentChannelId === modal.channel.id) setCurrentChannelId(null)
      setModal(null)
    },
    onError: () => notifications.show({ id: 'channel-error', color: 'red', message: t('channelError') }),
  })
  const titles = { add: t('addChannel'), rename: t('renameChannel'), remove: t('removeChannel') }

  return (
    <Modal opened onClose={() => setModal(null)} title={titles[modal.type]} size={440} radius="md" closeButtonProps={{ 'aria-label': t('close') }} closeOnClickOutside={!mutation.isPending} closeOnEscape={!mutation.isPending} withCloseButton={!mutation.isPending} centered>
      <form onSubmit={modal.type === 'remove' ? (event) => { event.preventDefault(); mutation.mutate() } : form.onSubmit(({ name }) => mutation.mutate(name))}>
        {modal.type === 'remove' ? <Text>{t('confirm')}</Text> : <TextInput label={t('channelName')} data-autofocus disabled={mutation.isPending} {...form.getInputProps('name')} />}
        {mutation.isError && <Text c="red" mt="sm" role="alert">{t('channelError')}</Text>}
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={() => setModal(null)} disabled={mutation.isPending}>{t('cancel')}</Button>
          <Button type="submit" color={modal.type === 'remove' ? 'red' : 'blue'} loading={mutation.isPending}>{t(modal.type === 'remove' ? 'delete' : 'send')}</Button>
        </Group>
      </form>
    </Modal>
  )
}

export default ChannelModal
