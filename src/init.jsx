import App from './App.jsx'
import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export default async function init(socket) {
  const queryClient = new QueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider><App socket={socket} /></MantineProvider>
    </QueryClientProvider>
  )
}
