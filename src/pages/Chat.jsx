import { useEffect, useRef, useState } from 'react'
import { ActionIcon, Box, Button, Container, Flex, Group, Menu, Paper, ScrollArea, Stack, Text, TextInput, Title } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import useAuthStore from '../authStore.js'
import useChatStore, { useChatStoreApi } from '../chatStore.js'
import ChannelModal from '../components/ChannelModal.jsx'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../notificationContext.js'
import filter from '../profanity.js'
import routes from '../routes.js'

async function getData(path, token) {
  const response = await fetch(path, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error('Request failed')
  return response.json()
}

function Chat({ socket }) {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const chatStore = useChatStoreApi()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const queryClient = useQueryClient()
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const lastMessageRef = useRef(null)
  const currentChannelId = useChatStore((state) => state.currentChannelId)
  const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId)
  const modal = useChatStore((state) => state.modal)
  const setModal = useChatStore((state) => state.setModal)
  const channels = useQuery({
    queryKey: ['channels', token],
    queryFn: () => getData(routes.channels(), token),
  })
  const messages = useQuery({
    queryKey: ['messages', token],
    queryFn: () => getData(routes.messages(), token),
  })

  useEffect(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ['messages', token] })
    socket.on('newMessage', refresh)
    const refreshChannels = () => queryClient.invalidateQueries({ queryKey: ['channels', token] })
    const removeChannel = ({ id }) => {
      if (chatStore.getState().currentChannelId === id) chatStore.getState().setCurrentChannelId(null)
      refreshChannels()
      refresh()
    }
    const reconnect = () => { refreshChannels(); refresh() }
    socket.on('newChannel', refreshChannels)
    socket.on('renameChannel', refreshChannels)
    socket.on('removeChannel', removeChannel)
    socket.on('connect', reconnect)
    return () => {
      socket.off('newMessage', refresh)
      socket.off('newChannel', refreshChannels)
      socket.off('renameChannel', refreshChannels)
      socket.off('removeChannel', removeChannel)
      socket.off('connect', reconnect)
    }
  }, [socket, token, queryClient, chatStore])

  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({ block: 'end' })
  }, [currentChannelId, messages.data])

  const sendMessage = async (event) => {
    event.preventDefault()
    const text = body.trim()
    if (!text || sending) return
    setError('')
    setSending(true)
    try {
      const response = await fetch(routes.messages(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ body: filter.clean(text), channelId: currentChannel.id, username }),
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Request failed')
      setBody('')
      queryClient.invalidateQueries({ queryKey: ['messages', token] })
    } catch {
      setError(t('sendError'))
      notifications.show({ id: 'send-error', color: 'red', message: t('sendError') })
    } finally {
      setSending(false)
    }
  }

  if (channels.isPending || messages.isPending) return <Text p="xl">{t('loading')}</Text>
  if (channels.isError || messages.isError) return <Text p="xl" c="red">{t('chatError')}</Text>

  const currentChannel = channels.data.find((channel) => channel.id === currentChannelId) ?? channels.data.find((channel) => channel.name === 'general') ?? channels.data[0]
  const channelMessages = messages.data.filter((message) => message.channelId === currentChannel?.id)
  const count = channelMessages.length


  return (
    <Container size={1172} py="md">
      <Paper withBorder shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
        <Flex h="calc(100dvh - 92px)" mih={300}>
        <Stack component="aside" gap="xs" bg="gray.0" p="md" w={{ base: 130, sm: 230 }} style={{ borderRight: '1px solid var(--mantine-color-gray-3)' }}>
          <Group justify="space-between" mb="md" wrap="nowrap">
            <Title order={3}>{t('channels')}</Title>
            <ActionIcon variant="subtle" aria-label="+" onClick={() => setModal({ type: 'add' })}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 7v10M7 12h10" /></svg>
            </ActionIcon>
          </Group>
          <ScrollArea flex={1}>
          {channels.data.map((channel) => (
            <Group key={channel.id} gap={0} wrap="nowrap" bg={channel.id === currentChannel?.id ? 'gray.1' : undefined}>
            <Button
              variant="subtle"
              color="gray"
              radius={0}
              justify="start"
              flex={1}
              miw={0}
              aria-label={`# ${filter.clean(channel.name)}`}
              onClick={() => setCurrentChannelId(channel.id)}
            >
              <Text truncate fw={600}><svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: 4 }}><path d="M4 1 2.5 13M9.5 1 8 13M1 5h10M.5 9h10" /></svg>{filter.clean(channel.name)}</Text>
            </Button>
            {channel.removable && <Menu>
              <Menu.Target><ActionIcon variant="subtle" color="gray" size={36} radius={0} aria-label={t('manageChannel', { name: filter.clean(channel.name) })}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></ActionIcon></Menu.Target>
              <Menu.Dropdown>
                <Menu.Item onClick={() => setModal({ type: 'remove', channel })}>{t('delete')}</Menu.Item>
                <Menu.Item onClick={() => setModal({ type: 'rename', channel })}>{t('rename')}</Menu.Item>
              </Menu.Dropdown>
            </Menu>}
            </Group>
          ))}
          </ScrollArea>
        </Stack>
        <Flex component="main" direction="column" flex={1} miw={0} style={{ minHeight: 0 }}>
          <Box bg="gray.0" p="md" style={{ boxShadow: 'var(--mantine-shadow-xs)' }}>
            <Title order={4} style={{ overflowWrap: 'anywhere' }}>{currentChannel ? `# ${filter.clean(currentChannel.name)}` : t('noChannels')}</Title>
            <Text c="dimmed" size="sm">{t('messageCount', { count })}</Text>
          </Box>
          <ScrollArea flex={1} p="xl" style={{ minHeight: 0 }}>
          <Stack gap="md">
          {channelMessages.map((message, index) => (
            <Text key={message.id} ref={index === channelMessages.length - 1 ? lastMessageRef : undefined} size="md" style={{ overflowWrap: 'anywhere' }}><Text component="span" fw={700}>{message.username}</Text>: {filter.clean(message.body)}</Text>
          ))}
          </Stack>
          </ScrollArea>
          <Box component="form" px="xl" py="md" onSubmit={sendMessage}>
            <TextInput aria-label={t('newMessage')} placeholder={t('messagePlaceholder')} size="md" autoFocus value={body} onChange={(event) => setBody(event.currentTarget.value)} disabled={sending || !currentChannel} error={error || undefined} rightSection={<ActionIcon type="submit" variant="subtle" aria-label={t('send')} loading={sending} disabled={!body.trim() || !currentChannel}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 12h10m-4-4 4 4-4 4" /></svg></ActionIcon>} />
          </Box>
        </Flex>
        </Flex>
      </Paper>
      {modal && <ChannelModal key={`${modal.type}-${modal.channel?.id ?? ''}`} modal={modal} channels={channels.data} />}
    </Container>
  )
}

export default Chat
