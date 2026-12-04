import { describe, expect, it } from 'vitest';
import {
  analyzeBarrelSource,
  isIgnoredLibraryModule,
  validateLibraryExports,
  validatePackageManifestExports,
} from '../../scripts/lint-exports.ts';
import {
  A11Y_STRINGS,
  BlackHole,
  CARD_TABLETOP_STRINGS,
  CardDeck,
  CardDropZone,
  CardGrid,
  CardHand,
  cardDeckState,
  cardDragRuntime,
  cardDropZoneState,
  cardFlightRuntime,
  cardGridState,
  cardHandState,
  cardZoneMath,
  resolveCardTabletopString,
  Map3D,
  mapRuntime,
  mapState,
  mapStyle,
  ScheduleCalendar,
  scheduleMath,
  ScheduleViews,
  PaperFold,
  PAPER_FOLD_SHADERS,
  paperFoldSpatial,
  AnalogClock,
  analogClockMath,
  analogClockRuntime,
  ANIMATION_PRESETS,
  AnimationDecorator,
  animationDecorator,
  applyTheme,
  COMMUTE_ANIMATION_PRESETS,
  CONFETTI_STRINGS,
  CONFETTI_THEME_VARS,
  Confetti,
  ConfettiButton,
  confettiPhysics,
  confettiRuntime,
  DEFAULT_CONFETTI_COLORS,
  resolveConfettiString,
  computeMeshMatrices,
  createHoldBindings,
  createPaperFoldMeshRenderer,
  createPaperFoldPlaneGeometry,
  debugNeonPalette,
  debugTheme,
  DEFAULT_GALAXY_PALETTE,
  DEFAULT_LOCALE,
  DEFAULT_MESH_PALETTE,
  DEFAULT_THEME,
  DEFAULT_THEME_MODE,
  defineTheme,
  DigitalClock,
  digitalClockState,
  drawAccretionRibbons,
  EditableFieldActions,
  EditableFieldValue,
  EditableImage,
  EditableImageControls,
  EditableImageMedia,
  EDITABLE_IMAGE_STRINGS,
  editableImageHandlers,
  editableImageState,
  EditableTextField,
  editableTextFieldHandlers,
  editableTextFieldSecurity,
  editableTextFieldState,
  resolveEditableImageString,
  easeOutCubic,
  ErrorBoundaryView,
  FancyBorder,
  FlipCard,
  Icon,
  brandIconRuntime,
  buildFlipCardFaceSpec,
  dockerIcon,
  fancyBorderRecipe,
  githubIcon,
  iconRecipe,
  pillNavRailRecipe,
  pythonIcon,
  registerBrandIcon,
  resolveFlipCardRadius,
  syncFancyBorderHost,
  flipCardMotion,
  Galaxy,
  GALAXY_SHADERS,
  galaxyRuntime,
  galaxyShaders,
  galaxyWebgl,
  getPaperFoldMeshController,
  getThemeDefinition,
  getThemePaletteHexes,
  HoldButton,
  HoloDecorator,
  i18n,
  isMeshWebGLSupported,
  isSupportedLocale,
  LANGUAGE_ANIMATION_PRESETS,
  MapPin,
  md3Breakpoints,
  md3Recipes,
  md3SemanticTokens,
  md3Tokens,
  measureMeshCanvas,
  mountPaperFoldMeshCanvas,
  resolveA11yString,
  resolveEffectivePaperFoldMode,
  resolveErrorInfo,
  resolveFlipCardFinish,
  resolveHoldFabSize,
  resolveLocale,
  resolveMeshThemePalette,
  resolveThemeMode,
  resolveThemeName,
  ScheduleCard,
  scheduleDrag,
  SECURITY_ANIMATION_PRESETS,
  solarizedPalette,
  solarizedTheme,
  SplitChip,
  SplitChipSegmentItem,
  splitChipState,
  STANDARD_SEMANTIC_TOKENS,
  stepMeshProgress,
  StrategicSectionBoundary,
  SUPPORTED_LOCALES,
  Switch,
  switchShadow,
  syncPaperFoldMeshHost,
  THEME_MODES,
  THEME_NAMES,
  THEMES,
  TIME_ANIMATION_PRESETS,
  Timeline,
  ItemGrid,
  ItemGridHeader,
  LazyPanel,
  LazySentinel,
  LoadingSkeleton,
  ScheduleAgenda,
  itemGridState,
  analogClockPeriod,
  timelineState,
  toThemeCssVariables,
  PillNavRail,
  Card,
  CardPlaceholder,
  CollectionHeader,
  GridTrackLayout,
  MediaSurface,
  GaugeFrame,
  ArcGauge,
  GAUGE_STRINGS,
  gaugeMath,
  histogramMath,
  LinearGauge,
  resolveGaugeString,
  ScrollingHistogram,
  TankGauge,
  WaveGauge,
} from '../../src/index.ts';

describe('Library Barrel Exports & Entrypoint Gate (lint-exports.ts)', () => {
  it('re-exports all components, error boundaries, i18n helpers, theme engine, and MD3 tokens from src/index.ts', () => {
    expect(typeof PaperFold).toBe('function');
    expect(typeof SplitChip).toBe('function');
    expect(typeof SplitChipSegmentItem).toBe('function');
    expect(typeof splitChipState.resolveSegmentPosition).toBe('function');
    expect(typeof AnalogClock).toBe('function');
    expect(typeof DigitalClock).toBe('function');
    expect(typeof digitalClockState.resolveState).toBe('function');
    expect(typeof analogClockMath.buildCookiePath).toBe('function');
    expect(typeof analogClockRuntime.renderClockSvg).toBe('function');
    expect(typeof AnimationDecorator).toBe('function');
    expect(typeof animationDecorator.resolveMarkup).toBe('function');
    expect(ANIMATION_PRESETS['celestial-sky']).toContain('<svg');
    expect(LANGUAGE_ANIMATION_PRESETS['channel-map']).toContain('anim_land_fr');
    expect(COMMUTE_ANIMATION_PRESETS['commute-path']).toContain(
      'anim_footprints'
    );
    expect(SECURITY_ANIMATION_PRESETS['security-padlock']).toContain(
      'anim_padlock_shackle'
    );
    expect(TIME_ANIMATION_PRESETS['time-clock']).toContain('anim_clock_minute');
    expect(typeof switchShadow.attachSwitchSlots).toBe('function');
    expect(typeof paperFoldSpatial.resolvePanelCount).toBe('function');
    expect(typeof createPaperFoldMeshRenderer).toBe('function');
    expect(typeof createPaperFoldPlaneGeometry).toBe('function');
    expect(typeof computeMeshMatrices).toBe('function');
    expect(typeof easeOutCubic).toBe('function');
    expect(typeof getPaperFoldMeshController).toBe('function');
    expect(typeof isMeshWebGLSupported).toBe('function');
    expect(typeof measureMeshCanvas).toBe('function');
    expect(typeof mountPaperFoldMeshCanvas).toBe('function');
    expect(typeof resolveEffectivePaperFoldMode).toBe('function');
    expect(typeof resolveMeshThemePalette).toBe('function');
    expect(typeof stepMeshProgress).toBe('function');
    expect(typeof syncPaperFoldMeshHost).toBe('function');
    expect(PAPER_FOLD_SHADERS.vertex).toContain('uFoldProgress');
    expect(DEFAULT_MESH_PALETTE.land).toEqual([0.933, 0.91, 0.835]);
    expect(typeof Galaxy).toBe('function');
    expect(typeof galaxyShaders.resolveGalaxyConfig).toBe('function');
    expect(galaxyShaders.resolveGalaxyConfig({}).repulsionMode).toBe('repel');
    expect(typeof galaxyWebgl.createGalaxyRenderer).toBe('function');
    expect(typeof galaxyRuntime.mount).toBe('function');
    expect(GALAXY_SHADERS.fragment).toContain('StarSpikes');
    expect(DEFAULT_GALAXY_PALETTE.starRed).toEqual([0.863, 0.196, 0.184]);
    expect(typeof FlipCard).toBe('function');
    expect(typeof FancyBorder).toBe('function');
    expect(typeof Icon).toBe('function');
    expect(typeof syncFancyBorderHost).toBe('function');
    expect(typeof brandIconRuntime.syncBrandIconHost).toBe('function');
    expect(typeof registerBrandIcon).toBe('function');
    expect(typeof dockerIcon).toBe('string');
    expect(typeof pythonIcon).toBe('string');
    expect(typeof githubIcon).toBe('string');
    expect(fancyBorderRecipe.className).toBe('reapti-fancy-border');
    expect(iconRecipe.className).toBe('reapti-icon');
    expect(pillNavRailRecipe.className).toBe('reapti-pill-nav-rail');
    expect(typeof flipCardMotion.calculateOpticalState).toBe('function');
    expect(typeof resolveFlipCardFinish).toBe('function');
    expect(typeof resolveFlipCardRadius).toBe('function');
    expect(typeof buildFlipCardFaceSpec).toBe('function');
    expect(typeof BlackHole).toBe('function');
    expect(typeof drawAccretionRibbons).toBe('function');
    expect(typeof HoldButton).toBe('function');
    expect(typeof createHoldBindings).toBe('function');
    expect(typeof resolveHoldFabSize).toBe('function');
    expect(typeof HoloDecorator).toBe('function');
    expect(typeof MapPin).toBe('function');
    expect(typeof Switch).toBe('function');
    expect(typeof PillNavRail).toBe('function');
    expect(typeof Card).toBe('function');
    expect(typeof CardPlaceholder).toBe('function');
    expect(typeof CollectionHeader).toBe('function');
    expect(typeof GridTrackLayout).toBe('function');
    expect(typeof MediaSurface).toBe('function');
    expect(typeof GaugeFrame).toBe('function');
    expect(typeof ScheduleCalendar).toBe('function');
    expect(typeof ScheduleCard).toBe('function');
    expect(typeof ScheduleViews).toBe('function');
    expect(typeof scheduleDrag.startDrag).toBe('function');
    expect(typeof scheduleMath.layoutDayEvents).toBe('function');
    expect(typeof Timeline).toBe('function');
    expect(typeof ItemGrid).toBe('function');
    expect(typeof WaveGauge).toBe('function');
    expect(typeof ArcGauge).toBe('function');
    expect(typeof TankGauge).toBe('function');
    expect(typeof LinearGauge).toBe('function');
    expect(typeof ScrollingHistogram).toBe('function');
    expect(typeof gaugeMath.buildWavePath).toBe('function');
    expect(typeof histogramMath.buildSeriesPaths).toBe('function');
    expect(typeof resolveGaugeString).toBe('function');
    expect(GAUGE_STRINGS.en.waveGaugeLabel).toBe('Resource wave gauge');
    expect(typeof ItemGridHeader).toBe('function');
    expect(typeof LoadingSkeleton).toBe('function');
    expect(typeof LazySentinel).toBe('function');
    expect(typeof LazyPanel).toBe('function');
    expect(typeof ScheduleAgenda).toBe('function');
    expect(typeof itemGridState.resolveConfig).toBe('function');
    expect(typeof analogClockPeriod.periodHandlePos).toBe('function');
    expect(typeof timelineState.clampIndex).toBe('function');
    expect(typeof ErrorBoundaryView).toBe('function');
    expect(typeof StrategicSectionBoundary).toBe('function');
    expect(typeof resolveErrorInfo).toBe('function');
    expect(typeof defineTheme).toBe('function');
    expect(typeof applyTheme).toBe('function');
    expect(typeof getThemeDefinition).toBe('function');
    expect(typeof getThemePaletteHexes).toBe('function');
    expect(typeof toThemeCssVariables).toBe('function');
    expect(DEFAULT_LOCALE).toBe('en');
    expect(SUPPORTED_LOCALES).toEqual(['en', 'fr']);
    expect(THEME_NAMES).toEqual(['solarized', 'debug']);
    expect(THEME_MODES).toEqual(['light', 'dark']);
    expect(DEFAULT_THEME).toBe('solarized');
    expect(DEFAULT_THEME_MODE).toBe('light');
    expect(resolveThemeName('debug')).toBe('debug');
    expect(resolveThemeName('solarized')).toBe('solarized');
    expect(resolveThemeName('other')).toBe('solarized');
    expect(resolveThemeMode('dark')).toBe('dark');
    expect(resolveThemeMode('light')).toBe('light');
    expect(resolveThemeMode('other')).toBe('light');
    expect(getThemeDefinition('solarized')).toBe(solarizedTheme);
    expect(getThemeDefinition('debug')).toBe(debugTheme);
    expect(getThemeDefinition(debugTheme)).toBe(debugTheme);
    expect(getThemePaletteHexes('debug')).toContain('#39ff14');
    expect(
      toThemeCssVariables('solarized')['--theme-on-primary-container']
    ).toBe('#002b36');
    expect(
      toThemeCssVariables('debug', 'dark')['--theme-on-primary-container']
    ).toBe('#39ff14');
    const attrs: Record<string, string> = {};
    const props: Record<string, string> = {};
    const mockTarget = {
      setAttribute(k: string, v: string) {
        attrs[k] = v;
      },
      style: {
        setProperty(k: string, v: string) {
          props[k] = v;
        },
      },
    };
    const custom = defineTheme({
      name: 'neon-test',
      label: 'Neon Test',
      palette: debugNeonPalette,
      modes: debugTheme.modes,
    });
    const defaultVars = applyTheme(mockTarget, 'solarized');
    expect(attrs['data-theme']).toBe('solarized');
    expect(attrs['data-color-mode']).toBe('light');
    expect(props['color-scheme']).toBe('light');
    expect(defaultVars['--theme-background']).toBe('#fdf6e3');
    const customVars = applyTheme(mockTarget, custom, 'dark');
    expect(attrs['data-theme']).toBe('neon-test');
    expect(attrs['data-color-mode']).toBe('dark');
    expect(props['color-scheme']).toBe('dark');
    expect(props['--theme-primary']).toBe('#39ff14');
    expect(customVars['--theme-background']).toBe('#0a001a');
    expect(THEMES.solarized).toBe(solarizedTheme);
    expect(THEMES.debug).toBe(debugTheme);
    expect(STANDARD_SEMANTIC_TOKENS.length).toBe(45);
    expect(solarizedPalette.base3).toBe('#fdf6e3');
    expect(debugNeonPalette.neonLime).toBe('#39ff14');
    expect(isSupportedLocale('fr')).toBe(true);
    expect(resolveLocale('unknown')).toBe('en');
    expect(resolveLocale('fr')).toBe('fr');
    expect(i18n.isInitialized).toBe(true);
    expect(resolveA11yString('en', 'errorTitle')).toBe('Error');
    expect(A11Y_STRINGS.fr.errorTitle).toBe('Erreur');
    expect(md3Breakpoints.sm).toBe('600px');
    expect(md3Tokens.radii.medium.value).toBe('12px');
    const primaryToken = md3SemanticTokens.colors.primary;
    expect(primaryToken.value.base).toBe('var(--theme-primary)');
    expect(md3Recipes.surfaceCard.className).toBe('md3-surface-card');
    expect(typeof Map3D).toBe('function');
    expect(typeof mapStyle.buildMapStyle).toBe('function');
    expect(typeof mapState.resolveState).toBe('function');
    expect(typeof mapRuntime.mountHost).toBe('function');
    expect(typeof ScheduleCalendar).toBe('function');
    expect(typeof ScheduleViews).toBe('function');
    expect(typeof scheduleMath.layoutDayEvents).toBe('function');
  });

  it('validates that 100% of public symbols in src/ are re-exported from src/index.ts', () => {
    const result = validateLibraryExports();
    expect(result.errors).toEqual([]);
    expect(result.moduleCount).toBeGreaterThanOrEqual(4);
    expect(result.exportedSymbolCount).toBeGreaterThanOrEqual(20);
  });

  it('identifies ignored library module paths vs public implementation modules', () => {
    expect(isIgnoredLibraryModule('src/index.ts')).toBe(true);
    expect(
      isIgnoredLibraryModule(
        'src/components/organisms/error-boundary.stories.tsx'
      )
    ).toBe(true);
    expect(isIgnoredLibraryModule('src/components/Button.test.tsx')).toBe(true);
    expect(isIgnoredLibraryModule('src/types/material-web.d.ts')).toBe(true);
    expect(
      isIgnoredLibraryModule('src/components/organisms/error-boundary.tsx')
    ).toBe(false);
    expect(isIgnoredLibraryModule('src/tokens/md3.ts')).toBe(false);
  });

  it('detects missing CSS import and wildcard exports in barrel AST analysis', () => {
    const missingCssAndWildcard = analyzeBarrelSource(
      `export * from './tokens/md3.ts';\nexport const extra = 1;\n`,
      'src/index.ts'
    );
    expect(missingCssAndWildcard.info.hasCssImport).toBe(false);
    expect(missingCssAndWildcard.info.hasWildcardExport).toBe(true);
    expect(missingCssAndWildcard.info.exportedSymbols.has('extra')).toBe(true);
    expect(missingCssAndWildcard.errors).toHaveLength(2);

    const validBarrel = analyzeBarrelSource(
      `import './index.css';\nexport { md3Tokens } from './tokens/md3.ts';\nexport type { Locale } from './i18n/locales.ts';\n`,
      'src/index.ts'
    );
    expect(validBarrel.errors).toEqual([]);
    expect(validBarrel.info.exportedSymbols.has('md3Tokens')).toBe(true);
    expect(validBarrel.info.exportedSymbols.has('Locale')).toBe(true);
  });

  it('validates package.json library manifest fields (main, module, types, exports)', () => {
    expect(
      validatePackageManifestExports({
        main: './dist/index.js',
        module: './dist/index.js',
        types: './dist/index.d.ts',
        exports: {
          '.': { import: './dist/index.js', types: './dist/index.d.ts' },
          './style.css': './dist/style.css',
        },
      })
    ).toEqual([]);

    const invalidManifestErrors = validatePackageManifestExports({
      main: './index.js',
      types: './index.d.ts',
      exports: {},
    });
    expect(invalidManifestErrors).toHaveLength(3);
    expect(typeof EditableTextField).toBe('function');
    expect(typeof EditableFieldActions).toBe('function');
    expect(typeof EditableFieldValue).toBe('function');
    expect(typeof editableTextFieldSecurity.validateEditableValue).toBe(
      'function'
    );
    expect(typeof editableTextFieldState.resolveAffixConfig).toBe('function');
    expect(typeof editableTextFieldHandlers.createFieldHandlers).toBe(
      'function'
    );
    expect(typeof EditableImage).toBe('function');
    expect(typeof EditableImageMedia).toBe('function');
    expect(typeof EditableImageControls).toBe('function');
    expect(typeof editableImageState.resolveDisplayMode).toBe('function');
    expect(typeof editableImageHandlers.createImageHandlers).toBe('function');
    expect(typeof EDITABLE_IMAGE_STRINGS.en.editableImageLabel).toBe('string');
    expect(typeof resolveEditableImageString).toBe('function');
    expect(typeof CardHand).toBe('function');
    expect(typeof CardDeck).toBe('function');
    expect(typeof CardDropZone).toBe('function');
    expect(typeof CardGrid).toBe('function');
    expect(typeof cardDragRuntime.startDrag).toBe('function');
    expect(typeof cardFlightRuntime.trackCard).toBe('function');
    expect(typeof cardZoneMath.computeFanSlot).toBe('function');
    expect(typeof cardHandState.selectCard).toBe('function');
    expect(typeof cardDeckState.triggerDeckAction).toBe('function');
    expect(typeof cardDropZoneState.handleDrop).toBe('function');
    expect(typeof cardGridState.toggleFullscreen).toBe('function');
    expect(typeof CARD_TABLETOP_STRINGS.en.cardHandLabel).toBe('string');
    expect(typeof resolveCardTabletopString).toBe('function');
    expect(typeof Confetti).toBe('function');
    expect(typeof ConfettiButton).toBe('function');
    expect(typeof confettiPhysics.resolveThemeColors).toBe('function');
    expect(typeof confettiRuntime.fireOverlay).toBe('function');
    expect(CONFETTI_THEME_VARS).toContain('--theme-primary');
    expect(DEFAULT_CONFETTI_COLORS.length).toBe(6);
    expect(typeof CONFETTI_STRINGS.en.confettiLabel).toBe('string');
    expect(typeof resolveConfettiString).toBe('function');
  });
});
