import './index.css';
export { StrategicSectionBoundary, EditableImageControls, Galaxy } from './ui';
export {
  Avatar,
  Badge,
  BlackHole,
  CardPlaceholder,
  FancyBorder,
  Icon,
} from './ui';
export { CollectionHeader, GridTrackLayout, MediaSurface } from './ui';
export { GaugeFrame } from './ui';
export { EditableFieldActions, SplitChipSegmentItem, ScheduleCard } from './ui';
export { AnimationDecorator, EditableImageMedia, resolveErrorInfo } from './ui';
export { EditableFieldValue, AvatarOverflowCard, ScheduleCalendar } from './ui';
export { ScrollingHistogram, EditableTextField, ErrorBoundaryView } from './ui';
export { LoadingSkeleton, ConfettiButton, ItemGridHeader, MapPin } from './ui';
export { ScheduleAgenda, PillNavRail, HoloDecorator, PaperFold } from './ui';
export { CalendarSheet, EditableImage, AnalogClock, SplitFlap } from './ui';
export { ScheduleViews, DigitalClock, LazySentinel, TimelineItem } from './ui';
export { CardDropZone, AvatarStack, LinearGauge, HoldButton } from './ui';
export { LazyPanel, SplitChip, WaveGauge, TankGauge, Confetti } from './ui';
export { Calendar, FlipCard, ItemGrid, Map3D, Timeline, CardDeck } from './ui';
export { CardGrid, CardHand, ArcGauge, Switch, Card } from './ui';
export type { BadgeSizeOption, BlackHoleProps, CardProps } from './ui';
export type { FancyBorderDisplay, FancyBorderHost, IconGrade } from './ui';
export type { FancyBorderProps, FancyBorderRadius, IconHost } from './ui';
export type { IconProps, IconVariant, IconWeight } from './ui';
export type { CardSize, CardPlaceholderProps, GridTrackFlow } from './ui';
export type { CardPlaceholderStatus, CollectionHeaderProps } from './ui';
export type { GridTrackLayoutProps, MediaSurfaceMode } from './ui';
export type { MediaSurfaceProps, GaugeFrameProps, HoloHost } from './ui';
export type { StrategicSectionBoundaryProps, LoadingSkeletonProps } from './ui';
export type { EditableImageControlsProps, EditableImageMediaProps } from './ui';
export type { EditableFieldActionsProps, EditableFieldValueProps } from './ui';
export type { SplitChipSegmentItemProps, LoadingSkeletonVariant } from './ui';
export type { ErrorBoundaryViewProps, HoldButtonBorderWidth } from './ui';
export type { MapPinGroundEffects, ConfettiButtonProps, ErrorInfo } from './ui';
export type { ItemGridHeaderProps, ScheduleAgendaProps, BadgeTone } from './ui';
export type { PillNavRailItem, PillNavRailMode, PillNavRailProps } from './ui';
export type {
  PillNavRailSection,
  PillNavRailSide,
  StrategicBoundaryId,
} from './ui';
export type { HoloDecoratorProps, MapPinEvent, HoloRect, MapProps } from './ui';
export type { PaperFoldKeyEvent, HoloDecoratorType, PaperFoldHost } from './ui';
export type { MapPinInteraction, MapPinOrientation, PaperFoldMode } from './ui';
export type { SwitchInteraction, LazySentinelProps, ConfettiProps } from './ui';
export type { TimelineItemProps, HoldButtonEvent, HoldButtonProps } from './ui';
export type { MapPinAlignment, SwitchIconsMode, PaperFoldProps } from './ui';
export type { HoldButtonBase, HoldButtonHost, HoldButtonMode } from './ui';
export type { SplitFlapProps, LazyPanelProps, ErrorSeverity } from './ui';
export type { HoloCardHost, MapPinAnchor, MapPinProps, GalaxyMode } from './ui';
export type { SwitchProps, MapPinHost, SwitchSize, BadgeProps } from './ui';
export { resolveEditableImageString, resolveCardTabletopString } from './i18n';
export { EDITABLE_IMAGE_STRINGS, CARD_TABLETOP_STRINGS, i18n } from './i18n';
export { resolveConfettiString, resolveAvatarString } from './i18n';
export { resolveGaugeString, isSupportedLocale, DEFAULT_LOCALE } from './i18n';
export { SUPPORTED_LOCALES, resolveA11yString, CONFETTI_STRINGS } from './i18n';
export {
  AVATAR_STRINGS,
  resolveLocale,
  GAUGE_STRINGS,
  createLocaleResolver,
} from './i18n';
export type { EditableImageDictionary, EditableImageStringKey } from './i18n';
export type { CardTabletopDictionary, CardTabletopStringKey } from './i18n';
export type { ConfettiDictionary, ConfettiStringKey, Locale } from './i18n';
export type { AvatarDictionary, AvatarStringKey, A11yDictionary } from './i18n';
export { A11Y_STRINGS, type GaugeStringKey, type A11yStringKey } from './i18n';
export { STANDARD_SEMANTIC_TOKENS, DEFAULT_THEME_MODE } from './tokens/md3';
export { md3SemanticTokens, debugNeonPalette, THEME_MODES } from './tokens/md3';
export { solarizedPalette, md3Breakpoints, DEFAULT_THEME } from './tokens/md3';
export { THEME_NAMES, md3Recipes, md3Tokens } from './tokens/md3';
export {
  cardPlaceholderRecipe,
  collectionHeaderRecipe,
} from './tokens/slot-recipes';
export { gridTrackLayoutRecipe, md3SlotRecipes } from './tokens/slot-recipes';
export { pillNavRailRecipe } from './tokens/pill-nav-rail-recipe';
export {
  blackholeRecipe,
  fancyBorderRecipe,
  iconRecipe,
} from './tokens/ui-recipes';
export { md3UiSlotRecipes, mediaSurfaceRecipe } from './tokens/ui-recipes';
export type { ThemeSemanticPalette, SemanticColorToken } from './tokens/md3';
export type { ThemeTargetElement, DebugNeonColorHex } from './tokens/md3';
export type { SolarizedColorHex, ThemeInput, ThemeName } from './tokens/md3';
export type { ThemeDefinition, HexPalette, ThemeMode } from './tokens/md3';
export { resolveEffectivePaperFoldMode, TIME_ANIMATION_PRESETS } from './theme';
export { createPaperFoldPlaneGeometry, resolveMeshThemePalette } from './theme';
export { createPaperFoldMeshRenderer, mountPaperFoldMeshCanvas } from './theme';
export { LANGUAGE_ANIMATION_PRESETS, COMMUTE_ANIMATION_PRESETS } from './theme';
export { SECURITY_ANIMATION_PRESETS, editableTextFieldSecurity } from './theme';
export { getPaperFoldMeshController, editableTextFieldHandlers } from './theme';
export { syncHoldButtonShadowBase, resolveMapPinCustomAria } from './theme';
export { DEFAULT_CONFETTI_COLORS, DEFAULT_GALAXY_PALETTE } from './theme';
export { editableTextFieldState, syncPaperFoldMeshHost, THEMES } from './theme';
export { formatMapPinAlignment, isMapPinActivationKey } from './theme';
export { resolveMapPinIconName, editableImageHandlers } from './theme';
export { AVATAR_STACK_DEFAULTS, isMeshWebGLSupported, mapState } from './theme';
export { DEFAULT_MESH_PALETTE, hasMapPinCoordinates, gaugeMath } from './theme';
export { resolveMapPinClasses, domUtils } from './theme';
export { getThemePaletteHexes, AVATAR_CARD_DEFAULTS, mapStyle } from './theme';
export { computeMeshMatrices, resolveHoldBorderPx, calendarDom } from './theme';
export { isMapPinInteractive, galaxyWebgl } from './theme';
export { toThemeCssVariables, CONFETTI_THEME_VARS, defineTheme } from './theme';
export { resolveHoldFabSize, createHoldBindings, galaxyShaders } from './theme';
export { analogClockRuntime, animationDecorator, galaxyRuntime } from './theme';
export { resolveMapPinColor, getThemeDefinition, timelineState } from './theme';
export { PAPER_FOLD_SHADERS, editableImageState, itemGridState } from './theme';
export { digitalClockState, ANIMATION_PRESETS, analogClockDrag } from './theme';
export { measureMeshCanvas, analogClockPeriod, analogClockMath } from './theme';
export { cardDropZoneState, cardFlightRuntime, digitalClockDom } from './theme';
export { paperFoldSpatial, stepMeshProgress, resolveThemeMode } from './theme';
export { resolveThemeName, hasMapPinGround, hasMapPinShadow } from './theme';
export { cardDragRuntime, confettiPhysics, confettiRuntime } from './theme';
export { buildFlipCardFaceSpec, flipCardMotion } from './theme';
export { resolveFlipCardFinish, resolveFlipCardRadius } from './theme';
export { GALAXY_SHADERS, GALAXY_UNIFORM_KEYS, galaxyFrameMath } from './theme';
export { MESH_HALF_DIR, MESH_LIGHT_DIR, MESH_UNIFORM_KEYS } from './theme';
export { createInitialMeshState, nextResizedMeshState } from './theme';
export { syncMeshCanvasAttrs, hasMapPinRadar, solarizedTheme } from './theme';
export { splitChipState, CARD_DRAG_MIME, cardHandState } from './theme';
export { cardDeckState, cardGridState, AVATAR_SHAPES } from './theme';
export { histogramMath, calendarMath, easeOutCubic } from './theme';
export { webglProgram, avatarState, switchShadow } from './theme';
export { scheduleMath, scheduleDrag, mapRuntime } from './theme';
export { cardZoneMath, applyTheme, debugTheme } from './theme';
export {
  syncFancyBorderHost,
  brandIconRuntime,
  registerBrandIcon,
} from './theme';
export {
  dockerIcon,
  gitIcon,
  githubIcon,
  gitlabIcon,
} from './theme/brand-icon-paths';
export {
  javascriptIcon,
  kubernetesIcon,
  linuxIcon,
  nodejsIcon,
} from './theme/brand-icon-paths';
export {
  pythonIcon,
  reactIcon,
  rustIcon,
  typescriptIcon,
} from './theme/brand-icon-paths';
export type { LanguageAnimationPresetName, AnimationPresetName } from './theme';
export type { SecurityAnimationPresetName, MeshRendererOptions } from './theme';
export type { AnimationDecoratorHandlers, AnimationEventDetail } from './theme';
export type { CommuteAnimationPresetName, MeshRendererInstance } from './theme';
export type { EditableTextFieldKeyEvent, AnimationPointerEvent } from './theme';
export type { EditableImageChangeDetail, MeshAnimationSnapshot } from './theme';
export type { AnimationDecoratorHost, SplitChipSegmentPosition } from './theme';
export type { EditableValidationConfig, EditableSanitizeResult } from './theme';
export type { EditableValidationResult, EditableValidationMode } from './theme';
export type { EditableImageAspectRatio, EditableTextFieldEvent } from './theme';
export type { EditableImageDisplayMode, EditableTextFieldProps } from './theme';
export type { ConfettiButtonClickEvent, EditableTextFieldState } from './theme';
export type { AnimationDecoratorProps, TimeAnimationPresetName } from './theme';
export type { ConfettiResolvedOptions, GalaxyRendererOptions } from './theme';
export type { ScheduleCalendarProps } from './theme';
export type { EditableImageErrorKey, EditableImageKeyEvent } from './theme';
export type { ConfettiGlobalOptions, FlipCardOpticalState } from './theme';
export type { FlipCardPointerEvent, EditableChangeDetail } from './theme';
export type { EditableTamperReason, EditableImageVariant } from './theme';
export type { AvatarStackPartition, ItemGridOrientation } from './theme';
export type { EditableAffixConfig, EditableTextVariant } from './theme';
export type { EditableImageSource, CardDropZoneVariant } from './theme';
export type { AnimationStageHost, MeshHostController, CardItem } from './theme';
export type { FlipCardClickEvent, GalaxyPointerEvent, RgbVec3 } from './theme';
export type { GalaxyPointerState, GalaxyPointerLike } from './theme';
export type { WebGlShaderContext, WebGlUniformHost } from './theme';
export type { MeshRenderState, MeshStateInit, GalaxyRect } from './theme';
export type { AvatarOverflowCardProps, ScrollingHistogramProps } from './theme';
export type { SwitchAnimatedNode, FlipCardElevation } from './theme';
export type { FlipCardFinish, FlipCardSize } from './theme';
export type { SplitChipLinkEvent, SplitChipSeparator } from './theme';
export type { EditableImageProps, EditableImageShape } from './theme';
export type { EditableImageState, EditableImageEvent } from './theme';
export type { CardDropZoneLayout, CardDropZoneStatus } from './theme';
export type { ConfettiCanvasHost, DigitalClockProps, ClockTime } from './theme';
export type { ItemGridElevation, SwitchHost, EditableImageSize } from './theme';
export type { GalaxyVec3, CardSelectionMode, CardDropZoneProps } from './theme';
export type { AvatarSize, CardZoneBaseProps, ConfettiContext2D } from './theme';
export type { AvatarTone, AvatarDisplayMode, AnalogClockProps } from './theme';
export type { ClockFormat, AnimationTrigger, MeshThemePalette } from './theme';
export type { FlipCardHost, FlipCardKeyEvent, GalaxyCanvasHost } from './theme';
export type { FlipCardRect, SwitchHandleBase, SwitchShadowRoot } from './theme';
export type { GalaxyConfig, ItemGridShellCtx, EditableErrorKey } from './theme';
export type { ConfettiSize, SplitChipVariant, GalaxyProps } from './theme';
export type { SplitChipSegment, ConfettiParticle, ConfettiRef } from './theme';
export type { ConfettiInstance, AvatarStackProps, AvatarShape } from './theme';
export type { AvatarCardLayout, LinearGaugeProps, AvatarProps } from './theme';
export type { GalaxyGlContext, GalaxyForceMode, AnimationSpeed } from './theme';
export type { PeriodHandlePos, ItemGridSpacing, MeshCanvasHost } from './theme';
export type { CardDeckVariant, ConfettiOptions, GalaxyInstance } from './theme';
export type { ConfettiRefProp, AvatarCardAlign, GalaxyRenderer } from './theme';
export type { HistogramSeries, ItemGridConfig, SplitChipProps } from './theme';
export type { SplitChipShape, CardHandLayout, ConfettiOrigin } from './theme';
export type { WaveGaugeProps, TankGaugeProps, CardGridProps } from './theme';
export type { CardHandProps, CardDeckProps, SplitChipSize } from './theme';
export type { CalendarProps, MeshGlContext, FlipCardProps } from './theme';
export type { GalaxyPalette, ScheduleEvent, TimelineProps } from './theme';
export type { ItemGridEntry, ItemGridProps, TimelineEntry } from './theme';
export type { SplitChipTone, ConfettiShape, AvatarOverlap } from './theme';
export type { ArcGaugeProps, AvatarItem } from './theme';
export { scalarMath, geometryMath, svgMath, dateTimeFormat } from './lib';
export { runtimeDom, shadowDom, canvasGraphics, selectionState } from './lib';
export type { Point2D, PolarOrigin, BoxRect, ArcSpan } from './lib';
export type { SupportedLocaleTag, DurationDisplayStyle } from './lib';
export type { ClockFormatOptions, ItemPosition, StateSlot } from './lib';
export type { RafDriver, IntersectionOptions, ShadowPatchTarget } from './lib';
export type { LitUpdateHost, ShadowInsertMode, ShadowUpgradeSpec } from './lib';
export { BLACKHOLE_DISK_ASPECT, BLACKHOLE_HORIZON_RADIUS } from './lib';
export { BLACKHOLE_TILT_RAD, DEFAULT_BLACKHOLE_PALETTE } from './lib';
export { DEFAULT_BLACKHOLE_SEED, blackholeBackdrop } from './lib';
export { blackholeHorizon, blackholeObservers, blackholePalette } from './lib';
export {
  blackholeRenderer,
  blackholeRuntime,
  blackholeSimulation,
} from './lib';
export { drawAccretionRibbons } from './lib';
export type { AccretionRibbonSpec, BlackholeCanvasHost } from './lib';
export type { BlackholeConfig, BlackholeDriverState } from './lib';
export type { BlackholeDust, BlackholeField, BlackholeFrameInput } from './lib';
export type { BlackholeInstance, BlackholeObserverHost } from './lib';
export type { BlackholePalette, BlackholeStar, BlackholeViewport } from './lib';
export type { StarDrawSpec, CanvasMetrics, GlAttribSpec } from './lib';
export type { ActiveIndexOptions, IdentifiableItem } from './lib';
