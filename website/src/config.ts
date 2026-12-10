// Single source of truth for business data and feature flags.
// Name, address and phone (NAP) must stay identical everywhere, so every
// component reads them from here.

export const business = {
  // Full name, e.g. for page titles and the Google Business Profile.
  brand: 'Mainstadt Reinigung & Gebäudeservice Frankfurt',
  // Short forms: the wordmark in the logo and the line under it.
  shortName: 'Mainstadt',
  descriptor: 'Reinigung & Gebäudeservice',
  // Must match the trade registration (Gewerbeanmeldung) exactly.
  legalName: 'Mainstadt Reinigung & Gebäudeservice Frankfurt, Inh. Rasheed Khodjazada',
  owner: 'Rasheed Khodjazada',
  street: 'Grazer Weg 38',
  postalCode: '60599',
  city: 'Frankfurt am Main',
  country: 'DE',
  phoneDisplay: '0176 80012487',
  phoneHref: 'tel:+4917680012487',
  phoneSchema: '+49 176 80012487',
  whatsappNumber: '4917680012487',
  email: 'info@mainstadt-reinigung.de',
  claim: 'Sauberkeit mit System',
} as const;

// Details for Google that the owner still has to confirm. Each one is left out
// of the structured data while it is empty, so nothing unconfirmed goes out.
export const local: {
  geo: { lat: number; lng: number } | null;
  hours: { days: string[]; opens: string; closes: string }[];
  profiles: string[];
} = {
  // Position of the business from Google Maps (right-click the pin, copy the
  // two numbers), e.g. { lat: 50.0987, lng: 8.7012 }.
  geo: null,
  // Opening hours, e.g.
  // [{ days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
  //  { days: ['Saturday'], opens: '09:00', closes: '14:00' }]
  hours: [],
  // Links to the Google Business Profile, Instagram, Facebook and so on.
  profiles: [],
};

export const flags = {
  // Trade is registered but not on the flyer. Needs the owner's confirmation.
  autoaufbereitung: false,
  // Town pages for the surrounding area. Needs a confirmed service area.
  cityPages: false,
  // Real Google reviews only. Section stays hidden while this is empty.
  reviews: false,
  // Intro video: set to true once /assets/video/intro-16x9.mp4 exists.
  introVideo: false,
  // The before/after images are AI-generated and are labelled as such.
  beforeAfterIsSymbolic: true,
} as const;

// Google tag from Google Analytics (Admin → Data streams → "View tag
// instructions"). It only loads after the visitor agrees in the consent
// notice. Set it to '' to switch Analytics and the notice off.
export const tracking = {
  googleTagId: 'GTM-54M7VZP2',
} as const;

export function whatsappLink(text = 'Hallo Mainstadt Reinigung, ich interessiere mich für ein unverbindliches Angebot.') {
  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export const mailLink = `mailto:${business.email}`;
