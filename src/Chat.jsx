import { ActionIcon, Box, Button, Container, Flex, Paper, ScrollArea, Stack, Text, TextInput, Title } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import useAuthStore from './authStore.js'
import useChatStore from './chatStore.js'

async function getData(path, token) {
  const response = await fetch(`/api/v1/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error('Request failed')
  return response.json()
}

function Chat() {
  const token = useAuthStore((state) => state.token)
  const currentChannelId = useChatStore((state) => state.currentChannelId)
  const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId)
  const channels = useQuery({
    queryKey: ['channels', token],
    queryFn: () => getData('channels', token),
  })
  const messages = useQuery({
    queryKey: ['messages', token],
    queryFn: () => getData('messages', token),
  })

  if (channels.isPending || messages.isPending) return <Text p="xl">Загрузка...</Text>
  if (channels.isError || messages.isError) return <Text p="xl" c="red">Не удалось загрузить данные чата</Text>

  const currentChannel = channels.data.find((channel) => channel.id === currentChannelId) ?? channels.data[0]
  const channelMessages = messages.data.filter((message) => message.channelId === currentChannel?.id)
  const count = channelMessages.length
  const messageWord = { one: 'сообщение', few: 'сообщения', many: 'сообщений', other: 'сообщения' }[new Intl.PluralRules('ru').select(count)]

  return (
    <Container size="xl" py="md">
      <Paper withBorder shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
        <Flex mih="calc(100vh - 120px)">
        <Stack component="aside" gap="xs" bg="gray.0" p="md" w={{ base: 130, sm: 230 }} style={{ borderRight: '1px solid var(--mantine-color-gray-3)' }}>
          <Title order={3} mb="md">Каналы</Title>
          {channels.data.map((channel) => (
            <Button
              key={channel.id}
              variant={channel.id === currentChannel?.id ? 'light' : 'subtle'}
              color="gray"
              justify="start"
              fullWidth
              onClick={() => setCurrentChannelId(channel.id)}
            >
              # {channel.name}
            </Button>
          ))}
        </Stack>
        <Flex component="main" direction="column" flex={1} miw={0}>
          <Box bg="gray.0" p="md" style={{ boxShadow: 'var(--mantine-shadow-xs)' }}>
            <Title order={4}>{currentChannel ? `# ${currentChannel.name}` : 'Нет каналов'}</Title>
            <Text c="dimmed" size="sm">{count} {messageWord}</Text>
          </Box>
          <ScrollArea flex={1} p="xl">
          <Stack gap="md">
          {channelMessages.map((message) => (
            <Paper key={message.id}>
              <Text><Text component="span" fw={700}>{message.username}</Text>: {message.body}</Text>
            </Paper>
          ))}
          </Stack>
          </ScrollArea>
          <Box component="form" p="xl" onSubmit={(event) => event.preventDefault()}>
            <TextInput aria-label="Новое сообщение" placeholder="Введите сообщение..." size="md" rightSection={<ActionIcon type="submit" variant="subtle" aria-label="Отправить" disabled>➜</ActionIcon>} />
          </Box>
        </Flex>
        </Flex>
      </Paper>
    </Container>
  )
}

export default Chat
