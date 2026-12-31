import { Anchor, Box, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import notFoundImage from '../assets/not-found.png'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <Stack align="center" gap="md" pt={44}>
      <Box w={270} h={250} style={{ backgroundImage: `url(${notFoundImage})`, backgroundSize: '1280px 800px', backgroundPosition: 'center -100px', backgroundRepeat: 'no-repeat' }} />
      <Title order={2} c="dimmed">{t('notFound')}</Title>
      <Text c="dimmed">{t('goTo')} <Anchor component={Link} to="/">{t('homePage')}</Anchor></Text>
    </Stack>
  )
}
