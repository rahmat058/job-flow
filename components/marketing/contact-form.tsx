'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { contactSchema, type ContactInput } from '@/schemas/auth.schema'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FieldError, FieldLabel } from '@/components/shared/field'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { pushToast, setContactFormSent } from '@/store/slices/ui-slice'

export function ContactForm() {
  const dispatch = useAppDispatch()
  const sent = useAppSelector((s) => s.ui.contactFormSent)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    console.info('[JobFlow contact]', values)
    dispatch(setContactFormSent(true))
    dispatch(
      pushToast({
        title: 'Message sent',
        message: 'Thanks — we’ll reply by email as soon as we can.',
        variant: 'success',
      }),
    )
    reset()
  })

  if (sent) {
    return (
      <div className="space-y-3">
        <Alert variant="success">
          Thanks — your message has been received. We’ll reply by email as soon as we can.
        </Alert>
        <Button type="button" variant="secondary" onClick={() => dispatch(setContactFormSent(false))}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            placeholder="Your name"
            error={Boolean(errors.name)}
            {...register('name')}
          />
          <FieldError>{errors.name?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            error={Boolean(errors.email)}
            {...register('email')}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="subject">Subject</FieldLabel>
        <Input
          id="subject"
          placeholder="How can we help?"
          error={Boolean(errors.subject)}
          {...register('subject')}
        />
        <FieldError>{errors.subject?.message}</FieldError>
      </div>

      <div>
        <FieldLabel htmlFor="message">Message</FieldLabel>
        <Textarea
          id="message"
          rows={6}
          placeholder="Tell us about your question, bug report, or feedback."
          error={Boolean(errors.message)}
          {...register('message')}
        />
        <FieldError>{errors.message?.message}</FieldError>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
