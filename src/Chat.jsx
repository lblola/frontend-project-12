import { Button, Container, Flex, Paper, Stack, Text, TextInput, Title } from '@mantine/core'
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

  return (
    <Container size="lg" py="xl">
      <Flex gap="xl" align="start">
        <Stack component="aside" gap="xs">
          <Title order={2}>Каналы</Title>
          {channels.data.map((channel) => (
            <Button
              key={channel.id}
              variant={channel.id === currentChannel?.id ? 'filled' : 'subtle'}
              onClick={() => setCurrentChannelId(channel.id)}
            >
              # {channel.name}
            </Button>
          ))}
        </Stack>
        <Stack component="main" flex={1}>
          <Title order={2}>{currentChannel ? `# ${currentChannel.name}` : 'Нет каналов'}</Title>
          {channelMessages.map((message) => (
            <Paper key={message.id}>
              <Text><Text component="span" fw={700}>{message.username}</Text>: {message.body}</Text>
            </Paper>
          ))}
          <form onSubmit={(event) => event.preventDefault()}>
            <TextInput aria-label="Новое сообщение" placeholder="Введите сообщение" />
            <Button type="submit" mt="sm" disabled>Отправить</Button>
          </form>
        </Stack>
      </Flex>
    </Container>
  )
}

export default Chat
