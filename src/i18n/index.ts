/**
 * Application Internationalization (i18n) Module
 *
 * Centralizes all user-facing strings, defaults, and translations.
 * Prevents hardcoding of natural language copy in layouts and components.
 */

const DEFAULT_LOCALE = 'fr';

const translations = {
  fr: {
    common: {
      siteTitle: 'AptiTek — Modern Web Application Template',
      siteDescription:
        'Architecture modulaire haute performance combinant Astro, React, Storybook, Vitest, Playwright et Wireit.',
    },
    layout: {
      defaultTitle: 'AptiTek — Modern Starter Template',
      defaultDescription:
        'High performance web application template powered by Astro, React, and Storybook.',
    },
    documents: {
      a4DefaultTitle: 'Document A4 — AptiTek',
      a4DefaultDescription: 'Document paginé au format A4 généré avec Astro, MDX et Playwright',
      pdfDownloadLabel: 'Télécharger le document en PDF',
    },
    hero: {
      title: 'ReApti — Design System',
      subtitle:
        'Bibliothèque de composants Material Design 3 React avec respect strict des tokens et règles ESLint.',
      actions: {
        docs: 'Documentation',
        sampleDoc: 'Composants',
      },
    },
    map: {
      webglUnavailable:
        'L’accélération matérielle WebGL est indisponible pour afficher la carte interactive.',
    },
  },
  en: {
    common: {
      siteTitle: 'ReApti — Design System',
      siteDescription:
        'Material Design 3 React component library with strict design token enforcement and ESLint guardrails.',
    },
    layout: {
      defaultTitle: 'ReApti — Design System',
      defaultDescription:
        'High performance React component library powered by Material Design 3 and Storybook.',
    },
    documents: {
      a4DefaultTitle: 'A4 Document — AptiTek',
      a4DefaultDescription: 'A4 paginated document generated with Astro, MDX, and Playwright',
      pdfDownloadLabel: 'Download document as PDF',
    },
    hero: {
      title: 'ReApti — Design System',
      subtitle:
        'Material Design 3 React component library with strict design token enforcement and ESLint guardrails.',
      actions: {
        docs: 'Documentation',
        sampleDoc: 'Components',
      },
    },
    map: {
      webglUnavailable: 'WebGL hardware acceleration is unavailable to render the interactive map.',
    },
  },
} as const;

export type SupportedLocale = keyof typeof translations;

/**
 * Retrieves localized string dictionary for a given locale.
 */
export function useTranslations(locale: SupportedLocale = DEFAULT_LOCALE) {
  return translations[locale];
}
