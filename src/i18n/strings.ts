import i18next, { type i18n as I18nInstance } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LOCALE, resolveLocale, SUPPORTED_LOCALES } from './locales';

export const A11Y_STRINGS = {
  en: {
    appMain: 'Main application content',
    appTitle: 'Reapti Component Library',
    appDescription: 'Material Design 3 & Panda CSS React Component Library',
    errorTitle: 'Error',
    errorBoundaryLabel: 'Diagnostic error boundary',
    notFoundTitle: '404',
    notFoundDetails: 'The requested resource could not be found.',
    unexpectedErrorDetails: 'An unexpected error occurred.',
    switchLabel: 'Toggle switch',
    accordeonLabel: 'Interactive 3D accordion region',
    holdButtonLabel: 'Hold to confirm action',
    mapPinLabel: 'Location map pin',
    verticalAppBarLabel: 'Application bar',
    verticalAppBarNavLabel: 'Primary navigation',
    galaxyLabel: 'Interactive starfield background',
    flipCardLabel: 'Interactive flippable card',
    animationDecoratorLabel: 'Animated vector decoration',
    analogClockLabel: 'Analog clock time selector',
    digitalClockLabel: 'Digital flip clock time selector',
    digitalClockIncrement: 'Increase selected time unit',
    digitalClockDecrement: 'Decrease selected time unit',
    digitalClockHours: 'Hours segment',
    digitalClockMinutes: 'Minutes segment',
    calendarLabel: 'Tear-off paper calendar',
    calendarPrev: 'Previous date',
    calendarNext: 'Next date',
    calendarTearOff: 'Tear off sheet for next day',
    mapLabel: 'Interactive 3D vector map',
    mapZoomIn: 'Zoom in map',
    mapZoomOut: 'Zoom out map',
    mapReset: 'Reset map camera',
    mapToggleFold: 'Fold or unfold paper map',
    scheduleLabel: 'Interactive schedule calendar',
    scheduleToday: 'Today',
    scheduleEmpty: 'No scheduled events',
    timelineLabel: 'Interactive timeline',
    timelinePrev: 'Previous timeline entry',
    timelineNext: 'Next timeline entry',
    itemGridLabel: 'Scrollable item grid',
    itemGridExpand: 'Expand item grid',
    itemGridCollapse: 'Collapse item grid',
    itemGridLoading: 'Loading items',
    itemGridLoadMore: 'Load more items',
    itemGridSwitchHorizontal: 'Switch to horizontal scroll',
    itemGridSwitchVertical: 'Switch to vertical scroll',
    editableFieldLabel: 'Editable text field',
    editableFieldEdit: 'Edit field',
    editableFieldConfirm: 'Save changes',
    editableFieldCancel: 'Cancel editing',
    editableFieldEmpty: 'Click to edit',
    editableFieldErrRequired: 'This field is required',
    editableFieldErrMinLength: 'Value is too short',
    editableFieldErrMaxLength: 'Value is too long',
    editableFieldErrEmail: 'Enter a valid email address',
    editableFieldErrFormat: 'Invalid format',
    editableFieldErrTamper:
      'Fixed prefix, separator, or suffix cannot be modified',
  },
  fr: {
    appMain: 'Contenu principal de l’application',
    appTitle: 'Bibliothèque de composants Reapti',
    appDescription:
      'Bibliothèque de composants React Material Design 3 et Panda CSS',
    errorTitle: 'Erreur',
    errorBoundaryLabel: 'Frontière d’erreur diagnostique',
    notFoundTitle: '404',
    notFoundDetails: 'La ressource demandée est introuvable.',
    unexpectedErrorDetails: 'Une erreur inattendue est survenue.',
    switchLabel: 'Interrupteur à bascule',
    accordeonLabel: 'Région pliable en accordéon 3D',
    holdButtonLabel: 'Maintenir pour valider cette opération',
    mapPinLabel: 'Repère géographique sur carte',
    verticalAppBarLabel: 'Barre latérale d’application',
    verticalAppBarNavLabel: 'Navigation principale',
    galaxyLabel: 'Arrière-plan céleste étoilé',
    flipCardLabel: 'Carte recto-verso interactive',
    animationDecoratorLabel: 'Décoration vectorielle animée',
    analogClockLabel: 'Horloge analogique de sélection horaire',
    digitalClockLabel: 'Horloge numérique à volets basculants',
    digitalClockIncrement: 'Augmenter l’unité horaire sélectionnée',
    digitalClockDecrement: 'Diminuer l’unité horaire sélectionnée',
    digitalClockHours: 'Segment des heures',
    digitalClockMinutes: 'Segment des minutes',
    calendarLabel: 'Calendrier éphéméride à feuillets détachables',
    calendarPrev: 'Date précédente',
    calendarNext: 'Date suivante',
    calendarTearOff: 'Détacher le feuillet pour le jour suivant',
    mapLabel: 'Carte vectorielle 3D interactive',
    mapZoomIn: 'Zoomer sur la carte',
    mapZoomOut: 'Dézoomer sur la carte',
    mapReset: 'Réinitialiser la caméra cartographique',
    mapToggleFold: 'Plier ou déplier la carte en papier',
    scheduleLabel: 'Calendrier de planification interactif',
    scheduleToday: 'Aujourd’hui',
    scheduleEmpty: 'Aucun événement planifié',
    timelineLabel: 'Frise chronologique interactive',
    timelinePrev: 'Entrée chronologique précédente',
    timelineNext: 'Entrée chronologique suivante',
    itemGridLabel: 'Grille d’éléments défilable',
    itemGridExpand: 'Déplier la grille d’éléments',
    itemGridCollapse: 'Replier la grille d’éléments',
    itemGridLoading: 'Chargement des éléments',
    itemGridLoadMore: 'Charger plus d’éléments',
    itemGridSwitchHorizontal: 'Passer au défilement horizontal',
    itemGridSwitchVertical: 'Passer au défilement vertical',
    editableFieldLabel: 'Champ texte modifiable',
    editableFieldEdit: 'Modifier le champ',
    editableFieldConfirm: 'Enregistrer les modifications',
    editableFieldCancel: 'Annuler la modification',
    editableFieldEmpty: 'Cliquer pour modifier',
    editableFieldErrRequired: 'Ce champ est obligatoire',
    editableFieldErrMinLength: 'La valeur est trop courte',
    editableFieldErrMaxLength: 'La valeur est trop longue',
    editableFieldErrEmail: 'Saisissez une adresse courriel valide',
    editableFieldErrFormat: 'Format invalide',
    editableFieldErrTamper:
      'Le préfixe, séparateur ou suffixe fixe est protégé',
  },
} as const;

export type A11yStringKey = keyof typeof A11Y_STRINGS.en;
export type A11yDictionary = Readonly<Record<A11yStringKey, string>>;

export const i18n: I18nInstance = i18next.createInstance();

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: A11Y_STRINGS.en },
      fr: { translation: A11Y_STRINGS.fr },
    },
    lng: DEFAULT_LOCALE,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    initAsync: false,
    interpolation: { escapeValue: false },
  });

export function resolveA11yString(
  locale: string | undefined,
  key: A11yStringKey
): string {
  return i18n.getFixedT(resolveLocale(locale))(key);
}
