import App from './App.jsx'
import { MantineProvider } from '@mantine/core'

export default async function init(socket) {
  return <MantineProvider><App socket={socket} /></MantineProvider>
}
