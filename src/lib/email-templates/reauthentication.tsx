import * as React from 'react'
import { TriEmail } from './tri-layout'

interface ReauthenticationEmailProps { token: string }

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <TriEmail
    preview="Κωδικός επαλήθευσης · Verification code · Codice di verifica"
    title={{ el: 'Κωδικός επαλήθευσης', en: 'Verification code', it: 'Codice di verifica' }}
    body={{
      el: 'Χρησιμοποιήστε τον παρακάτω κωδικό για να επιβεβαιώσετε την ταυτότητά σας:',
      en: 'Use the code below to confirm your identity:',
      it: 'Usate il codice qui sotto per confermare la vostra identità:',
    }}
    code={token}
    footer={{
      el: 'Ο κωδικός λήγει σύντομα. Αν δεν τον ζητήσατε, αγνοήστε αυτό το email.',
      en: "The code expires soon. If you didn't request it, ignore this email.",
      it: 'Il codice scade a breve. Se non lo avete richiesto, ignorate questa email.',
    }}
  />
)
export default ReauthenticationEmail
