import { Anchor, Box, Center, Divider, Flex, Image, Paper, Text } from '@mantine/core'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import loginImage from '../assets/avatar.jpg'
import signupImage from '../assets/avatar_1.jpg'

export default function AuthLayout({ children, signup = false }) {
  const { t } = useTranslation()
  return (
    <Center mih="calc(100vh - 55px)" p="md">
      <Paper withBorder shadow="sm" radius="md" w="100%" maw={720} style={{ overflow: 'hidden' }}>
        <Flex align="center" gap="xl" p={{ base: 'xl', sm: 32 }} direction={{ base: 'column', sm: 'row' }}>
          <Center w={{ base: '100%', sm: 200 }}>
            <Image src={signup ? signupImage : loginImage} alt="" w={200} h={200} radius="50%" />
          </Center>
          <Box flex={1} w="100%">{children}</Box>
        </Flex>
        {!signup && <><Divider /><Text ta="center" py="md">{t('noAccount')} <Anchor component={Link} to="/signup">{t('signup')}</Anchor></Text></>}
      </Paper>
    </Center>
  )
}
