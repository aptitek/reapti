import { createLocaleResolver } from './locales';

export const AVATAR_STRINGS = {
  en: {
    avatarLabel: 'User avatar',
    avatarStackLabel: 'Avatar stack',
    avatarOverflowToggle: 'Show remaining members',
    avatarOverflowCardTitle: 'All members',
    avatarOverflowClose: 'Close member list',
    avatarOverflowMoreSuffix: 'more members',
  },
  fr: {
    avatarLabel: 'Portrait utilisateur',
    avatarStackLabel: 'Groupe de portraits',
    avatarOverflowToggle: 'Afficher les membres restants',
    avatarOverflowCardTitle: 'Tous les membres',
    avatarOverflowClose: 'Fermer la liste des membres',
    avatarOverflowMoreSuffix: 'autres membres',
  },
} as const;

export type AvatarStringKey = keyof typeof AVATAR_STRINGS.en;
export type AvatarDictionary = Readonly<Record<AvatarStringKey, string>>;

export const resolveAvatarString = createLocaleResolver(AVATAR_STRINGS);
