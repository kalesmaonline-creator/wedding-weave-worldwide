import * as React from 'react'
import { TriEmail } from './tri-layout'

interface MagicLinkEmailProps { siteName: string; confirmationUrl: string }

export const MagicLinkEmail = ({ confirmationUrl }: MagicLinkEmailProps) => (
  <TriEmail
    preview="Σύνδεσμος σύνδεσης · Login link · Link di accesso"
    title={{ el: 'Ο σύνδεσμος σύνδεσης', en: 'Your login link', it: 'Il tuo link di accesso' }}
    body={{
      el: 'Πατήστε το κουμπί για να συνδεθείτε στο Kalesma. Ο σύνδεσμος λήγει σύντομα.',
      en: 'Click the button to log in to Kalesma. The link expires soon.',
      it: 'Cliccate il pulsante per accedere a Kalesma. Il link scade a breve.',
    }}
    button={{ el: 'Σύνδεση', en: 'Log in', it: 'Accedi' }}
    url={confirmationUrl}
    footer={{
      el: 'Αν δεν το ζητήσατε, αγνοήστε αυτό το email.',
      en: "If you didn't request this, ignore this email.",
      it: 'Se non lo avete richiesto, ignorate questa email.',
    }}
  />
)
export default MagicLinkEmail
