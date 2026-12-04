import { describe, expect, it } from 'vitest';
import * as atoms from '../../src/components/atoms/index.ts';
import * as molecules from '../../src/components/molecules/index.ts';
import * as organisms from '../../src/components/organisms/index.ts';
import * as i18nBarrel from '../../src/i18n/index.ts';
import * as theme from '../../src/theme/index.ts';
import * as ui from '../../src/ui/index.ts';

describe('src/theme and component barrel indices', () => {
  it('re-exports shared theme utilities, runtimes, and atomic components', () => {
    expect(typeof theme.domUtils.pad2).toBe('function');
    expect(typeof theme.webglProgram.createProgram).toBe('function');
    expect(typeof theme.timelineState.clampIndex).toBe('function');
    expect(typeof theme.scheduleDrag.snapDelta).toBe('function');
    expect(typeof theme.analogClockPeriod.periodHandlePos).toBe('function');
    expect(typeof theme.itemGridState.resolveConfig).toBe('function');
    expect(typeof theme.editableTextFieldSecurity.validateEditableValue).toBe(
      'function'
    );
    expect(typeof theme.editableTextFieldState.resolveFieldIds).toBe(
      'function'
    );
    expect(typeof theme.editableTextFieldHandlers.createFieldHandlers).toBe(
      'function'
    );
    expect(typeof theme.editableImageState.resolveDisplayMode).toBe('function');
    expect(typeof theme.editableImageHandlers.createImageHandlers).toBe(
      'function'
    );
    expect(typeof theme.splitChipState.resolveSegmentPosition).toBe('function');
    expect(typeof theme.paperFoldSpatial.resolvePanelCount).toBe('function');
    expect(typeof theme.createHoldBindings).toBe('function');
    expect(typeof theme.resolveHoldFabSize).toBe('function');
    expect(typeof theme.cardDragRuntime.startDrag).toBe('function');
    expect(typeof theme.cardFlightRuntime.trackCard).toBe('function');
    expect(typeof theme.cardZoneMath.computeFanSlot).toBe('function');
    expect(typeof theme.cardHandState.selectCard).toBe('function');
    expect(typeof theme.cardDeckState.triggerDeckAction).toBe('function');
    expect(typeof theme.cardDropZoneState.handleDrop).toBe('function');
    expect(typeof theme.cardGridState.toggleFullscreen).toBe('function');
    expect(typeof atoms.PaperFold).toBe('function');
    expect(typeof atoms.BlackHole).toBe('function');
    expect(typeof atoms.Card).toBe('function');
    expect(typeof atoms.CardPlaceholder).toBe('function');
    expect(typeof atoms.CollectionHeader).toBe('function');
    expect(typeof atoms.GridTrackLayout).toBe('function');
    expect(typeof atoms.MediaSurface).toBe('function');
    expect(typeof atoms.GaugeFrame).toBe('function');
    expect(typeof atoms.Confetti).toBe('function');
    expect(typeof atoms.HoldButton).toBe('function');
    expect(typeof molecules.ConfettiButton).toBe('function');
    expect(typeof molecules.PillNavRail).toBe('function');
    expect(typeof molecules.EditableImage).toBe('function');
    expect(typeof organisms.CardHand).toBe('function');
    expect(typeof organisms.CardDeck).toBe('function');
    expect(typeof organisms.CardDropZone).toBe('function');
    expect(typeof organisms.CardGrid).toBe('function');
    expect(typeof organisms.ScheduleCalendar).toBe('function');
    expect(typeof ui.Confetti).toBe('function');
    expect(typeof ui.BlackHole).toBe('function');
    expect(ui.BlackHole).toBe(atoms.BlackHole);
    expect(typeof theme.resolveFlipCardFinish).toBe('function');
    expect(typeof ui.ConfettiButton).toBe('function');
    expect(typeof i18nBarrel.resolveConfettiString).toBe('function');
    expect(typeof theme.confettiPhysics.spawnBurst).toBe('function');
    expect(typeof theme.confettiRuntime.fireOverlay).toBe('function');
    expect(typeof atoms.WaveGauge).toBe('function');
    expect(typeof atoms.ArcGauge).toBe('function');
    expect(typeof atoms.TankGauge).toBe('function');
    expect(typeof atoms.LinearGauge).toBe('function');
    expect(typeof atoms.ScrollingHistogram).toBe('function');
    expect(typeof ui.WaveGauge).toBe('function');
    expect(typeof ui.ScrollingHistogram).toBe('function');
    expect(typeof i18nBarrel.resolveGaugeString).toBe('function');
    expect(typeof theme.gaugeMath.buildWavePath).toBe('function');
    expect(typeof theme.histogramMath.buildSeriesPaths).toBe('function');
    expect(typeof molecules.AvatarOverflowCard).toBe('function');
    expect(typeof organisms.AvatarStack).toBe('function');
    expect(typeof atoms.FancyBorder).toBe('function');
    expect(typeof atoms.Icon).toBe('function');
    expect(ui.FancyBorder).toBe(atoms.FancyBorder);
    expect(ui.Icon).toBe(atoms.Icon);
    expect(typeof theme.syncFancyBorderHost).toBe('function');
    expect(typeof theme.brandIconRuntime.buildBrandSvg).toBe('function');
    expect(typeof theme.registerBrandIcon).toBe('function');
    expect(typeof theme.resolveFlipCardRadius).toBe('function');
    expect(typeof theme.buildFlipCardFaceSpec).toBe('function');
  });
});
