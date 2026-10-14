import * as React from 'react'
import { TriEmail } from './tri-layout'

interface SignupEmailProps { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string }

export const SignupEmail = ({ recipient, confirmationUrl }: SignupEmailProps) => (
  <TriEmail
    preview="Επιβεβαιώστε το email σας · Confirm your email · Conferma la tua email"
    title={{ el: 'Καλώς ήρθατε στο Kalesma!', en: 'Welcome to Kalesma!', it: 'Benvenuti su Kalesma!' }}
    body={{
      el: `Επιβεβαιώστε τη διεύθυνση ${recipient} για να ξεκινήσετε το ψηφιακό σας προσκλητήριο.`,
      en: `Confirm ${recipient} to start creating your digital invitation.`,
      it: `Confermate ${recipient} per iniziare a creare il vostro invito digitale.`,
    }}
    button={{ el: 'Επιβεβαίωση email', en: 'Verify email', it: 'Conferma email' }}
    url={confirmationUrl}
    footer={{
      el: 'Αν δεν δημιουργήσατε λογαριασμό, αγνοήστε αυτό το email.',
      en: "If you didn't create an account, you can ignore this email.",
      it: 'Se non avete creato un account, ignorate questa email.',
    }}
  />
)
export default SignupEmail
