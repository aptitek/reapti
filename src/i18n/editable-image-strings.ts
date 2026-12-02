import { resolveLocale } from './locales';

export const EDITABLE_IMAGE_STRINGS = {
  en: {
    editableImageLabel: 'Editable image',
    editableImageAlt: 'Preview graphic',
    editableImageBrowse: 'Choose a file from device',
    editableImageUrlLabel: 'Source address or paste graphic',
    editableImageUrlPlaceholder: 'Paste address, drop or pick file',
    editableImageReset: 'Restore default picture',
    editableImageLoading: 'Loading picture',
    editableImageErrUnsafeUrl: 'Unsupported web address scheme',
    editableImageErrInvalidFile: 'Please pick a valid picture file',
    editableImageErrLoadFailed: 'Unable to load this picture',
  },
  fr: {
    editableImageLabel: 'Image modifiable',
    editableImageAlt: 'Aperçu visuel',
    editableImageBrowse: 'Sélectionner un fichier local',
    editableImageUrlLabel: 'Adresse web ou coller un visuel',
    editableImageUrlPlaceholder: 'Coller le lien, déposer ou choisir',
    editableImageReset: 'Rétablir le visuel initial',
    editableImageLoading: 'Chargement du visuel',
    editableImageErrUnsafeUrl: 'Protocole de lien non autorisé',
    editableImageErrInvalidFile: 'Veuillez choisir un fichier visuel valide',
    editableImageErrLoadFailed: 'Impossible de charger ce visuel',
  },
} as const;

export type EditableImageStringKey = keyof typeof EDITABLE_IMAGE_STRINGS.en;
export type EditableImageDictionary = Readonly<
  Record<EditableImageStringKey, string>
>;

export function resolveEditableImageString(
  locale: string | undefined,
  key: EditableImageStringKey
): string {
  return EDITABLE_IMAGE_STRINGS[resolveLocale(locale)][key];
}
