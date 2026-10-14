import * as React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Text } from '@react-email/components'

export type Tri = { el: string; en: string; it: string }

interface Props {
  preview: string
  title: Tri
  body: Tri
  button?: Tri
  url?: string
  code?: string
  footer: Tri
}

/** Trilingual (EL / EN / IT) Kalesma account email. */
export const TriEmail = ({ preview, title, body, button, url, code, footer }: Props) => (
  <Html lang="el" dir="ltr">
    <Head />
    <Preview>{preview}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>KALESMA</Text>
        {(['el', 'en', 'it'] as const).map((l, i) => (
          <React.Fragment key={l}>
            {i > 0 && <Hr style={hr} />}
            <Heading style={i === 0 ? h1 : h2}>{title[l]}</Heading>
            <Text style={text}>{body[l]}</Text>
            {code && <Text style={codeStyle}>{code}</Text>}
            {button && url && (
              <Button style={btn} href={url}>{button[l]}</Button>
            )}
            <Text style={foot}>{footer[l]}</Text>
          </React.Fragment>
        ))}
      </Container>
    </Body>
  </Html>
)

const main = { backgroundColor: '#ffffff', fontFamily: 'Georgia, "Times New Roman", serif' }
const container = { padding: '24px 25px', maxWidth: '560px' }
const brand = { fontSize: '24px', letterSpacing: '4px', color: '#b76e79', fontWeight: 'bold' as const, textAlign: 'center' as const, margin: '0 0 24px' }
const h1 = { fontSize: '22px', color: '#3d2c29', margin: '0 0 12px' }
const h2 = { fontSize: '18px', color: '#3d2c29', margin: '0 0 10px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 18px' }
const btn = { backgroundColor: '#b76e79', color: '#ffffff', fontSize: '14px', borderRadius: '999px', padding: '12px 28px', textDecoration: 'none' }
const codeStyle = { fontSize: '24px', fontWeight: 'bold' as const, letterSpacing: '4px', color: '#3d2c29', margin: '0 0 18px' }
const foot = { fontSize: '12px', color: '#999999', margin: '16px 0 0' }
const hr = { borderColor: '#efe3e0', margin: '28px 0' }
