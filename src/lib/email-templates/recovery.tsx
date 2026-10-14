import * as React from 'react'
import { TriEmail } from './tri-layout'

interface RecoveryEmailProps { siteName: string; confirmationUrl: string }

export const RecoveryEmail = ({ confirmationUrl }: RecoveryEmailProps) => (
  <TriEmail
    preview="Νέος κωδικός · Reset password · Reimposta password"
    title={{ el: 'Επαναφορά κωδικού', en: 'Reset your password', it: 'Reimposta la password' }}
    body={{
      el: 'Λάβαμε αίτημα επαναφοράς του κωδικού σας. Πατήστε το κουμπί για να ορίσετε νέο.',
      en: 'We received a request to reset your password. Click the button to choose a new one.',
      it: 'Abbiamo ricevuto una richiesta di reimpostazione della password. Cliccate il pulsante per sceglierne una nuova.',
    }}
    button={{ el: 'Νέος κωδικός', en: 'Reset password', it: 'Reimposta password' }}
    url={confirmationUrl}
    footer={{
      el: 'Αν δεν το ζητήσατε, αγνοήστε το· ο κωδικός σας δεν αλλάζει.',
      en: "If you didn't request this, ignore it; your password won't change.",
      it: 'Se non lo avete richiesto, ignoratelo; la password non cambierà.',
    }}
  />
)
export default RecoveryEmail
