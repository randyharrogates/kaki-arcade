import dmsansLicence from '@kaki/ui/fonts/dmsans-OFL.txt?url';
import dmserifdisplayLicence from '@kaki/ui/fonts/dmserifdisplay-OFL.txt?url';
import jetbrainsmonoLicence from '@kaki/ui/fonts/jetbrainsmono-OFL.txt?url';
import '../../../../content/rabakz/src/bank.d.ts';
import index from 'virtual:rabakz-bank-index';
/** DATA-001..005, RZ-021. Anonymous counts follow D-180. */
export const legalLinks = { privacy: 'Privacy', credits: 'Credits', home: 'Back to Kaki Arcade' } as const;
export const legalCopy = {
  privacy: {
    title: 'Privacy',
    sections: [
      { title: 'Anonymous counts', text: 'Only your TV or host computer sends counts, never the phones. It counts matches stopped by an error, games that fail to load, when it cannot reach our server (under-counted, as counts go there too) and lost connections (one per outage). After 600 frames, a finished match gets one of four smoothness bands: nearly every frame within 17, 34 or 50 milliseconds, or slower. We keep daily totals with no end date. It sends them after results or when the page is hidden or closed, never during play, with no cookies, names, room codes, addresses, device details or the page you came from. To limit reports we use its scrambled network address, briefly keeping it only in memory.' },
      { title: 'Room codes', text: 'Random codes are hard to guess. To limit how often rooms can be created or joined, we scramble your network address, briefly keeping it only in memory. Rooms expire after 10 minutes with nobody connected or 12 hours in total.' },
      { title: 'No sign-up', text: 'You do not need an account or email address; we do not collect personal details.' },
      { title: 'Saved on your TV', text: 'Scores, stars, settings and recently seen questions stay on your TV or host computer only; in browser settings, clear this site’s saved data to reset them.' },
      { title: 'Nicknames', text: 'Nicknames travel only between the devices in your room; our server never sees them. Your devices save a copy in the browser tab to reconnect. Closing the tab clears that saved copy. Your phone can still recover its seat when you reopen the link. The browser keeps a room code and reconnect keys for up to 12 hours after use.' },
    ],
  },
  credits: {
    title: 'Credits',
    sections: [
      { title: 'Rabakz questions', text: 'General knowledge questions come from the Open Trivia Database. We chose family-friendly questions, grouped them and fixed spelling and spacing. Our adapted versions of these questions are shared under the same licence (CC BY‑SA 4.0).', links: [{ label: 'Open Trivia Database', href: 'https://opentdb.com' }, { label: 'CC BY‑SA 4.0 licence', href: 'https://creativecommons.org/licenses/by-sa/4.0/' }, { label: 'Download our questions (CC BY‑SA 4.0)', href: '/rabakz/questions.json', download: 'kaki-arcade-rabakz-questions.json' }] },
      { title: 'Singapore questions', text: 'The Singapore pack was written for Kaki Arcade. Each question has a source note so its facts can be checked.' },
      { title: 'Photographs', text: 'Photographs are resized thumbnails. CC BY-SA adaptations are shared under the same licence as the original photograph.' },
      ...index.credits.flatMap(credit => {
        if (!credit.photograph || !credit.url) return [];
        return [{
        title: `Photograph by ${credit.dataset}`, text: `${credit.dataset}. ${credit.licence}. ${credit.notice ?? ''}`,
        links: [...(credit.licenceUrl ? [{ label: credit.licence, href: credit.licenceUrl }] : []), { label: 'Source photograph', href: credit.url }],
      }]; }),
      { title: 'Type and sound', text: 'Kaki Arcade hosts DM Sans, DM Serif Display and JetBrains Mono under the SIL Open Font License. Card lettering also uses DM Sans. Kaki Arcade makes its own sound effects.', links: [
        { label: 'DM Sans licence', href: dmsansLicence },
        { label: 'DM Serif Display licence', href: dmserifdisplayLicence },
        { label: 'JetBrains Mono licence', href: jetbrainsmonoLicence },
      ] },
    ],
  },
} as const;
export type LegalPageName = keyof typeof legalCopy;
