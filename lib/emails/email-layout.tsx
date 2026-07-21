import { getEmailIconEmoji, type EmailIconKind } from '@/lib/emails/email-icons'
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components'

/** JobFlow email chrome — teal primary aligned with Design.md (`#14856E`). */
export const emailStyles = {
  main: {
    backgroundColor: '#F8FAFC',
    fontFamily: 'Geist, Inter, Arial, sans-serif',
  },
  container: {
    backgroundColor: '#ffffff',
    margin: '40px auto',
    padding: '0',
    borderRadius: '16px',
    maxWidth: '520px',
    overflow: 'hidden' as const,
    border: '1px solid #CCFBF1',
  },
  header: {
    backgroundColor: '#14856E',
    background: 'linear-gradient(135deg, #14856E 0%, #0F766E 100%)',
    padding: '28px 32px',
    textAlign: 'center' as const,
  },
  brand: {
    color: '#99F6E4',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    margin: '0 0 8px',
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: '22px',
    fontWeight: 700,
    margin: '0',
  },
  iconWrap: {
    backgroundColor: '#1A9B82',
    borderRadius: '12px',
    width: '52px',
    height: '52px',
    textAlign: 'center' as const,
    verticalAlign: 'middle' as const,
  },
  iconEmoji: {
    fontSize: '26px',
    lineHeight: '52px',
    margin: '0',
    display: 'block' as const,
  },
  body: {
    padding: '32px',
  },
  h1: {
    color: '#0F172A',
    fontSize: '22px',
    fontWeight: 700,
    margin: '0 0 12px',
  },
  text: {
    color: '#475569',
    fontSize: '14px',
    lineHeight: '24px',
    margin: '0 0 16px',
  },
  muted: {
    color: '#94A3B8',
    fontSize: '12px',
    lineHeight: '20px',
    margin: '16px 0 0',
    wordBreak: 'break-all' as const,
  },
  buttonSection: {
    margin: '28px 0 8px',
    textAlign: 'center' as const,
  },
  button: {
    backgroundColor: '#14856E',
    borderRadius: '10px',
    color: '#ffffff',
    display: 'inline-block',
    fontSize: '14px',
    fontWeight: 600,
    padding: '14px 28px',
    textDecoration: 'none',
  },
  footer: {
    backgroundColor: '#F8FAFC',
    padding: '20px 32px',
    borderTop: '1px solid #E2E8F0',
  },
  footerText: {
    color: '#94A3B8',
    fontSize: '11px',
    lineHeight: '18px',
    margin: '0',
    textAlign: 'center' as const,
  },
  featureText: {
    color: '#64748B',
    fontSize: '13px',
    lineHeight: '20px',
    margin: '0 0 8px',
  },
}

function EmailHeaderIcon({ kind }: { kind: EmailIconKind }) {
  return (
    <table
      role="presentation"
      cellPadding={0}
      cellSpacing={0}
      border={0}
      align="center"
      style={{ margin: '0 auto 12px' }}>
      <tbody>
        <tr>
          <td style={emailStyles.iconWrap}>
            <Text style={emailStyles.iconEmoji} aria-label={kind}>
              {getEmailIconEmoji(kind)}
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  )
}

export function EmailLayout({
  preview,
  title,
  icon,
  children,
  footerNote,
}: {
  preview: string
  title: string
  icon?: EmailIconKind
  children: React.ReactNode
  footerNote?: string
}) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={emailStyles.main}>
        <Container style={emailStyles.container}>
          <Section style={emailStyles.header}>
            {icon ? <EmailHeaderIcon kind={icon} /> : null}
            <Text style={emailStyles.brand}>JobFlow</Text>
            <Heading style={emailStyles.brandTitle}>{title}</Heading>
          </Section>
          <Section style={emailStyles.body}>{children}</Section>
          <Section style={emailStyles.footer}>
            <Hr style={{ borderColor: '#E2E8F0', margin: '0 0 12px' }} />
            <Text style={emailStyles.footerText}>
              {footerNote ??
                'JobFlow — an intelligent workspace for managing and analyzing your job search.'}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
