// Aba "Análises" do painel: mostra o painel de visitas da Umami (cloud.umami.is) dentro do Sanity.
// O link vem de Configurações → Análises (técnico) → "Umami: link de compartilhamento".
import { useEffect, useState } from 'react'
import { Box, Button, Card, Flex, Spinner, Stack, Text } from '@sanity/ui'
import { ChartUpwardIcon, LaunchIcon } from '@sanity/icons'
import { useClient } from 'sanity'

const QUERY = `*[_id == "settings"][0].umamiShareUrl`
// link padrão (Umami → site → Share "Painel Marina"); o campo em Configurações, se preenchido, tem prioridade
const DEFAULT_URL = 'https://cloud.umami.is/share/1j0fPwhHsB5r5iLn'

function AnalyticsTool() {
  const client = useClient({ apiVersion: '2025-01-01' })
  const [url, setUrl] = useState(undefined)

  useEffect(() => {
    let alive = true
    client.fetch(QUERY).then((u) => alive && setUrl(u || DEFAULT_URL)).catch(() => alive && setUrl(DEFAULT_URL))
    // se o link for colado em Configurações com a aba aberta, atualiza sozinho
    const sub = client.listen(`*[_id == "settings"]`).subscribe((e) => {
      if (alive && e.result) setUrl(e.result.umamiShareUrl || DEFAULT_URL)
    })
    return () => { alive = false; sub.unsubscribe() }
  }, [client])

  if (url === undefined) {
    return <Flex align="center" justify="center" height="fill"><Spinner muted /></Flex>
  }

  if (!url) {
    return (
      <Flex align="center" justify="center" height="fill" padding={4}>
        <Card padding={5} radius={3} shadow={1} style={{ maxWidth: 480 }}>
          <Stack space={4}>
            <Text size={3} weight="semibold">Análises ainda não configuradas</Text>
            <Text muted size={2}>
              Cole o link de compartilhamento da Umami em Configurações → Análises (técnico).
              Assim que ele for publicado, o painel de visitas aparece aqui.
            </Text>
          </Stack>
        </Card>
      </Flex>
    )
  }

  return (
    <Flex direction="column" height="fill">
      <Card borderBottom paddingX={4} paddingY={2}>
        <Flex align="center" justify="space-between" gap={3}>
          <Text size={1} muted>Visitas ao site · sem cookies, sem dados pessoais · últimos 6 meses</Text>
          <Button as="a" href={url} target="_blank" rel="noopener" mode="bleed" fontSize={1} icon={LaunchIcon} text="Abrir em nova aba" />
        </Flex>
      </Card>
      <Box flex={1} style={{ minHeight: 0 }}>
        <iframe
          src={url}
          title="Análises do site"
          style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          loading="lazy"
        />
      </Box>
    </Flex>
  )
}

export const analyticsTool = () => ({
  name: 'analises',
  title: 'Análises',
  icon: ChartUpwardIcon,
  component: AnalyticsTool,
})
