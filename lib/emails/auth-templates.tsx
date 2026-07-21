import { Button, Heading, Section, Text } from '@react-email/components'
import { EmailLayout, emailStyles } from '@/lib/emails/email-layout'

export function EmailVerificationEmail(props: { name?: string; verifyUrl: string }) {
  return (
    <EmailLayout
      preview="Verify your JobFlow email to start tracking applications"
      title="Verify your email"
      icon="mail"
      footerNote="If you didn't create a JobFlow account, you can safely ignore this email.">
      <Heading style={emailStyles.h1}>Almost there{props.name ? `, ${props.name}` : ''}!</Heading>
      <Text style={emailStyles.text}>
        Thanks for joining JobFlow. Confirm your email to unlock your private dashboard, application
        pipeline, and interview tracking.
      </Text>
      <Section style={emailStyles.buttonSection}>
        <Button href={props.verifyUrl} style={emailStyles.button}>
          Verify email address
        </Button>
      </Section>
      <Text style={emailStyles.muted}>
        This link expires in 24 hours. If the button doesn&apos;t work, copy this URL:
      </Text>
      <Text style={emailStyles.muted}>{props.verifyUrl}</Text>
    </EmailLayout>
  )
}

export function PasswordResetEmail(props: { resetUrl: string; name?: string }) {
  return (
    <EmailLayout
      preview="Reset your JobFlow password"
      title="Password reset"
      icon="key"
      footerNote="If you didn't request a password reset, ignore this email — your password won't change.">
      <Heading style={emailStyles.h1}>Reset your password</Heading>
      <Text style={emailStyles.text}>
        Hi{props.name ? ` ${props.name}` : ''}, we received a request to reset your JobFlow password.
        Click below to choose a new one.
      </Text>
      <Section style={emailStyles.buttonSection}>
        <Button href={props.resetUrl} style={emailStyles.button}>
          Reset password
        </Button>
      </Section>
      <Text style={emailStyles.text}>This link expires in 1 hour for your security.</Text>
      <Text style={emailStyles.muted}>{props.resetUrl}</Text>
    </EmailLayout>
  )
}

export function WelcomeEmail(props: { name?: string; dashboardUrl: string }) {
  return (
    <EmailLayout
      preview="Welcome to JobFlow — your account is ready"
      title="Welcome aboard"
      icon="sparkles"
      footerNote="Happy hunting from the JobFlow team.">
      <Heading style={emailStyles.h1}>You&apos;re verified{props.name ? `, ${props.name}` : ''}!</Heading>
      <Text style={emailStyles.text}>
        Your email is confirmed and your workspace is ready. Track applications, manage interviews,
        and analyze your job search from one dashboard.
      </Text>
      <Text style={emailStyles.featureText}>✓ Kanban recruitment pipeline</Text>
      <Text style={emailStyles.featureText}>✓ Interviews, tasks, and follow-ups</Text>
      <Text style={emailStyles.featureText}>✓ Job search analytics on your data</Text>
      <Section style={emailStyles.buttonSection}>
        <Button href={props.dashboardUrl} style={emailStyles.button}>
          Go to dashboard
        </Button>
      </Section>
    </EmailLayout>
  )
}

export function PasswordChangedEmail(props: { name?: string; loginUrl: string }) {
  return (
    <EmailLayout
      preview="Your JobFlow password was updated"
      title="Password updated"
      icon="shield"
      footerNote="Contact support if you didn't make this change.">
      <Heading style={emailStyles.h1}>Password changed successfully</Heading>
      <Text style={emailStyles.text}>
        Hi{props.name ? ` ${props.name}` : ''}, your JobFlow password was just updated. You can now
        sign in with your new password.
      </Text>
      <Section style={emailStyles.buttonSection}>
        <Button href={props.loginUrl} style={emailStyles.button}>
          Sign in
        </Button>
      </Section>
    </EmailLayout>
  )
}
