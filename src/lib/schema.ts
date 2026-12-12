import { site } from '@/config/site';
import { cities, type City } from '@/data/cities';
import { regions } from '@/data/regions';
import type { Faq, Service } from '@/data/services';

const BUSINESS_ID = `${site.url}/#business`;

export function businessSchema() {
  return {
    '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
    '@id': BUSINESS_ID,
    name: site.brand,
    legalName: site.company,
    description: site.description,
    url: site.url,
    telephone: site.phone.replace(/\s/g, ''),
    email: site.email,
    image: `${site.url}/og-default.png`,
    logo: `${site.url}/logo.png`,
    priceRange: '1900–60000 Kč',
    currenciesAccepted: 'CZK',
    paymentAccepted: 'Hotově, Převodem',
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      postalCode: site.address.zip,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
    openingHours: site.openingHoursSchema,
    areaServed: [
      ...regions.map((r) => ({ '@type': 'AdministrativeArea', name: r.name })),
      ...cities.filter((c) => c.top).map((c) => ({ '@type': 'City', name: c.name })),
    ],
    knowsAbout: [
      'vyklizení bytu', 'vyklizení domu', 'vyklizení pozůstalosti', 'odvoz starožitností',
      'odvoz retro nábytku', 'odvoz knih', 'odvoz nábytku', 'ekologická likvidace odpadu',
    ],
    sameAs: Object.values(site.social).filter(Boolean),
  };
}

export function serviceSchema(service: Pick<Service, 'name' | 'description' | 'priceFrom'>, city?: City, url?: string) {
  return {
    '@type': 'Service',
    name: city ? `${service.name} ${city.name}` : service.name,
    serviceType: service.name,
    description: service.description,
    provider: { '@id': BUSINESS_ID },
    areaServed: city
      ? { '@type': 'City', name: city.name }
      : regions.map((r) => ({ '@type': 'AdministrativeArea', name: r.name })),
    ...(url ? { url: new URL(url, site.url).href } : {}),
    ...(service.priceFrom
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'CZK',
            priceSpecification: { '@type': 'PriceSpecification', minPrice: service.priceFrom, priceCurrency: 'CZK' },
          },
        }
      : {}),
  };
}

export function faqSchema(faqs: Faq[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
