import * as React from 'react'
import { TriEmail } from './tri-layout'

interface EmailChangeEmailProps { siteName: string; oldEmail: string; email: string; newEmail: string; confirmationUrl: string }

export const EmailChangeEmail = ({ oldEmail, email, newEmail, confirmationUrl }: EmailChangeEmailProps) => {
  const from = oldEmail || email
  return (
    <TriEmail
      preview="Αλλαγή email · Email change · Cambio email"
      title={{ el: 'Επιβεβαίωση νέου email', en: 'Confirm your new email', it: 'Conferma la nuova email' }}
      body={{
        el: `Ζητήσατε αλλαγή email από ${from} σε ${newEmail}.`,
        en: `You requested to change your email from ${from} to ${newEmail}.`,
        it: `Avete richiesto di cambiare email da ${from} a ${newEmail}.`,
      }}
      button={{ el: 'Επιβεβαίωση αλλαγής', en: 'Confirm change', it: 'Conferma modifica' }}
      url={confirmationUrl}
      footer={{
        el: 'Αν δεν το ζητήσατε, προστατέψτε άμεσα τον λογαριασμό σας.',
        en: "If you didn't request this, secure your account immediately.",
        it: 'Se non lo avete richiesto, proteggete subito il vostro account.',
      }}
    />
  )
}
export default EmailChangeEmail
