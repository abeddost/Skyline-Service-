import { business, local } from '../config';
import { services, type Service } from '../data/services';

const abs = (path: string, site: URL | undefined) => new URL(path, site).toString();
const siteName = `${business.shortName} ${business.descriptor}`;

// Tells Google which name to show for the site in its results. Homepage only.
export function websiteSchema(site: URL | undefined) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs('/#website', site),
    url: abs('/', site),
    name: siteName,
    alternateName: ['Mainstadt Reinigung', business.brand],
    inLanguage: 'de-DE',
    publisher: { '@id': abs('/#business', site) },
  };
}

export function businessSchema(site: URL | undefined) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': abs('/#business', site),
    // The name people search for; it has to match the Google Business Profile.
    name: business.brand,
    legalName: business.legalName,
    alternateName: siteName,
    founder: { '@type': 'Person', name: business.owner },
    url: abs('/', site),
    telephone: business.phoneSchema,
    email: business.email,
    slogan: business.claim,
    logo: abs('/assets/brand/logo.svg', site),
    image: abs('/og-default.jpg', site),
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.street,
      postalCode: business.postalCode,
      addressLocality: business.city,
      addressCountry: business.country,
    },
    ...(local.geo ? { geo: { '@type': 'GeoCoordinates', latitude: local.geo.lat, longitude: local.geo.lng } } : {}),
    ...(local.hours.length
      ? {
          openingHoursSpecification: local.hours.map((h) => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: h.days,
            opens: h.opens,
            closes: h.closes,
          })),
        }
      : {}),
    ...(local.profiles.length ? { sameAs: local.profiles } : {}),
    areaServed: [
      { '@type': 'City', name: 'Frankfurt am Main', sameAs: 'https://www.wikidata.org/wiki/Q1794' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Leistungen',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.name, url: abs(`/${s.slug}`, site) },
      })),
    },
  };
}

export function serviceSchema(s: Service, site: URL | undefined, image?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${s.name} Frankfurt`,
    serviceType: s.serviceType,
    description: s.description,
    url: abs(`/${s.slug}`, site),
    ...(image ? { image: abs(image, site) } : {}),
    areaServed: { '@type': 'City', name: 'Frankfurt am Main', sameAs: 'https://www.wikidata.org/wiki/Q1794' },
    provider:
      s.key === 'umzug'
        ? {
            '@type': 'MovingCompany',
            name: business.brand,
            legalName: business.legalName,
            telephone: business.phoneSchema,
            url: abs('/', site),
            address: {
              '@type': 'PostalAddress',
              streetAddress: business.street,
              postalCode: business.postalCode,
              addressLocality: business.city,
              addressCountry: business.country,
            },
          }
        : { '@id': abs('/#business', site) },
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function breadcrumbSchema(crumbs: { name: string; href: string }[], site: URL | undefined) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.href, site),
    })),
  };
}
