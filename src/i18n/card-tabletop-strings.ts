import { resolveLocale } from './locales';

export const CARD_TABLETOP_STRINGS = {
  en: {
    cardHandLabel: 'Player card hand',
    cardHandEmpty: 'No cards in hand',
    cardDeckLabel: 'Card draw deck',
    cardDeckEmpty: 'Empty deck pile',
    cardDeckFaceUp: 'Face-up deck pile',
    cardDropZoneLabel: 'Card placement slot',
    cardDropZoneEmpty: 'Drop or place a card here',
    cardDropZoneInvalid: 'Card cannot be placed here',
    cardGridLabel: 'Deck card gallery',
    cardGridFullscreenOpen: 'Open fullscreen deck view',
    cardGridFullscreenClose: 'Close fullscreen deck view',
    cardGridEmpty: 'No cards to display',
  },
  fr: {
    cardHandLabel: 'Main de cartes du joueur',
    cardHandEmpty: 'Aucune carte en main',
    cardDeckLabel: 'Pioche de cartes',
    cardDeckEmpty: 'Tas de pioche vide',
    cardDeckFaceUp: 'Pile de cartes visibles',
    cardDropZoneLabel: 'Zone de dépôt de cartes',
    cardDropZoneEmpty: 'Déposer ou placer une carte ici',
    cardDropZoneInvalid: 'Impossible de poser cette carte ici',
    cardGridLabel: 'Galerie complète du paquet',
    cardGridFullscreenOpen: 'Afficher le paquet en plein écran',
    cardGridFullscreenClose: 'Fermer la vue plein écran',
    cardGridEmpty: 'Aucune carte à afficher',
  },
} as const;

export type CardTabletopStringKey = keyof typeof CARD_TABLETOP_STRINGS.en;
export type CardTabletopDictionary = Readonly<
  Record<CardTabletopStringKey, string>
>;

export function resolveCardTabletopString(
  locale: string | undefined,
  key: CardTabletopStringKey
): string {
  return CARD_TABLETOP_STRINGS[resolveLocale(locale)][key];
}
