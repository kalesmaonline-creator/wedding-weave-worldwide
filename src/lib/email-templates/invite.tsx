import * as React from 'react'
import { TriEmail } from './tri-layout'

interface InviteEmailProps { siteName: string; siteUrl: string; confirmationUrl: string }

export const InviteEmail = ({ confirmationUrl }: InviteEmailProps) => (
  <TriEmail
    preview="Πρόσκληση στο Kalesma · Invitation · Invito"
    title={{ el: 'Έχετε πρόσκληση', en: "You've been invited", it: 'Siete stati invitati' }}
    body={{
      el: 'Σας προσκάλεσαν να δημιουργήσετε λογαριασμό στο Kalesma.',
      en: "You've been invited to create an account on Kalesma.",
      it: 'Siete stati invitati a creare un account su Kalesma.',
    }}
    button={{ el: 'Αποδοχή πρόσκλησης', en: 'Accept invitation', it: 'Accetta invito' }}
    url={confirmationUrl}
    footer={{
      el: 'Αν δεν περιμένατε την πρόσκληση, αγνοήστε αυτό το email.',
      en: "If you weren't expecting this, ignore this email.",
      it: 'Se non vi aspettavate questo invito, ignorate questa email.',
    }}
  />
)
export default InviteEmail
