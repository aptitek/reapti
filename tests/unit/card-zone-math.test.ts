import { describe, expect, it } from 'vitest';
import { cardZoneMath } from '../../src/theme/card-zone-math';

describe('cardZoneMath', () => {
  it('computes normalized positions and hover neighbor shift', () => {
    expect(cardZoneMath.computeNormalizedPos(0, 1)).toBe(0);
    expect(cardZoneMath.computeNormalizedPos(0, 3)).toBe(-1);
    expect(cardZoneMath.computeNormalizedPos(1, 3)).toBe(0);
    expect(cardZoneMath.computeNormalizedPos(2, 3)).toBe(1);

    expect(cardZoneMath.computeHoverShift(0, -1, 20)).toBe(0);
    expect(cardZoneMath.computeHoverShift(0, 0, 20)).toBe(0);
    expect(cardZoneMath.computeHoverShift(1, 0, 20)).toBe(20);
    expect(cardZoneMath.computeHoverShift(1, 1, 20)).toBe(0);
    expect(cardZoneMath.computeHoverShift(0, 1, 20)).toBe(-20);
    expect(cardZoneMath.computeHoverShift(2, 1, 20)).toBe(20);
  });

  it('computes fan and linear slot geometry with clamping and zIndex boost', () => {
    const left = cardZoneMath.computeFanSlot(0, 3, {
      layout: 'fan',
      maxSpreadDeg: 30,
      activeIndex: 1,
    });
    expect(left).toEqual({
      rotateDeg: -15,
      offsetX: -22,
      offsetY: 28,
      zIndex: 1,
    });

    const center = cardZoneMath.computeFanSlot(1, 3, {
      layout: 'fan',
      maxSpreadDeg: 30,
      activeIndex: 1,
    });
    expect(center).toEqual({
      rotateDeg: 0,
      offsetX: 0,
      offsetY: 0,
      zIndex: 13,
    });

    const clamped = cardZoneMath.computeFanSlot(2, 3, {
      layout: 'fan',
      maxSpreadDeg: 120,
      activeIndex: -1,
    });
    expect(clamped.rotateDeg).toBe(30);

    const linear = cardZoneMath.computeFanSlot(0, 3, {
      layout: 'linear',
      maxSpreadDeg: 30,
      activeIndex: -1,
    });
    expect(linear).toEqual({
      rotateDeg: 0,
      offsetX: 0,
      offsetY: 0,
      zIndex: 1,
    });
  });

  it('computes visible stack layers for neat, cascaded, and messy variants', () => {
    expect(cardZoneMath.resolveVisibleLayers(0)).toBe(0);
    expect(cardZoneMath.resolveVisibleLayers(3, 5)).toBe(3);
    expect(cardZoneMath.resolveVisibleLayers(40, 5)).toBe(5);
    expect(cardZoneMath.resolveVisibleLayers(4, 0)).toBe(1);
    expect(cardZoneMath.isActivationKey('Enter')).toBe(true);
    expect(cardZoneMath.isActivationKey(' ')).toBe(true);
    expect(cardZoneMath.isActivationKey('Tab')).toBe(false);

    const neat = cardZoneMath.buildStackLayers(2, 'neat');
    expect(neat).toEqual([
      { index: 0, offsetX: 0, offsetY: 0, rotateDeg: 0 },
      { index: 1, offsetX: 1.5, offsetY: -2, rotateDeg: 0 },
    ]);

    const cascaded = cardZoneMath.buildStackLayers(2, 'cascaded');
    expect(cascaded).toEqual([
      { index: 0, offsetX: 0, offsetY: 0, rotateDeg: 0 },
      { index: 1, offsetX: 4, offsetY: -3, rotateDeg: 0 },
    ]);

    const messy = cardZoneMath.buildStackLayers(2, 'messy');
    expect(messy).toEqual([
      {
        index: 0,
        offsetX: 4,
        offsetY: 0,
        rotateDeg: Math.round(Math.sin(0.7) * 5.5 * 100) / 100,
      },
      {
        index: 1,
        offsetX: Math.round(Math.cos(1.9) * 4 * 100) / 100,
        offsetY: Math.round((-2 + Math.sin(1.3) * 2) * 100) / 100,
        rotateDeg: Math.round(Math.sin(3.1) * 5.5 * 100) / 100,
      },
    ]);
  });

  it('resolves roving keyboard navigation and single/multiple selection toggling', () => {
    expect(cardZoneMath.resolveHandNavIndex('ArrowRight', 0, 0)).toBe(-1);
    expect(cardZoneMath.resolveHandNavIndex('ArrowRight', 0, 3)).toBe(1);
    expect(cardZoneMath.resolveHandNavIndex('ArrowDown', 2, 3)).toBe(0);
    expect(cardZoneMath.resolveHandNavIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(cardZoneMath.resolveHandNavIndex('ArrowUp', 1, 3)).toBe(0);
    expect(cardZoneMath.resolveHandNavIndex('Home', 2, 3)).toBe(0);
    expect(cardZoneMath.resolveHandNavIndex('End', 0, 3)).toBe(2);
    expect(cardZoneMath.resolveHandNavIndex('Tab', 1, 3)).toBe(1);

    expect(cardZoneMath.toggleSelectionId([], 'a', 'single')).toEqual(['a']);
    expect(cardZoneMath.toggleSelectionId(['a'], 'a', 'single')).toEqual([]);
    expect(cardZoneMath.toggleSelectionId(['a'], 'b', 'single')).toEqual(['b']);
    expect(cardZoneMath.toggleSelectionId(['a'], 'b', 'multiple')).toEqual([
      'a',
      'b',
    ]);
    expect(cardZoneMath.toggleSelectionId(['a', 'b'], 'a', 'multiple')).toEqual(
      ['b']
    );

    expect(cardZoneMath.toggleFlippedId([], 'a')).toEqual(['a']);
    expect(cardZoneMath.toggleFlippedId(['a'], 'a')).toEqual([]);
    expect(
      cardZoneMath.collectDefaultFlippedIds([
        { id: 'a', label: 'A', defaultFlipped: true },
        { id: 'b', label: 'B' },
      ])
    ).toEqual(['a']);
    expect(
      cardZoneMath.resolveCardFlipped({ id: 'a', label: 'A' }, ['a'])
    ).toBe(true);
    expect(
      cardZoneMath.resolveCardFlipped(
        { id: 'a', label: 'A', isFlipped: false },
        ['a']
      )
    ).toBe(false);
    expect(cardZoneMath.resolveCardFlipped({ id: 'a', label: 'A' })).toBe(
      false
    );
    expect(
      cardZoneMath.resolveCardFlipped({ id: 'a', label: 'A', isFlipped: true })
    ).toBe(true);

    const labellessFlip = cardZoneMath.buildTabletopFlipProps(
      { id: 'c', content: 'C' },
      { flipped: false, testId: 'hand-flip-c' }
    );
    expect(labellessFlip.frontContent).toBe('C');
    expect(labellessFlip.ratio).toBe('63/88');
    expect(labellessFlip.isFlipped).toBe(false);

    const flipProps = cardZoneMath.buildTabletopFlipProps(
      { id: 'a', label: 'Ace', content: 'ACE', backContent: 'BACK' },
      { flipped: true, testId: 'hand-flip-a', locale: 'fr' }
    );
    expect(flipProps.frontContent).toBe('ACE');
    expect(flipProps.backContent).toBe('BACK');
    expect(flipProps.isFlipped).toBe(true);
    expect(flipProps.tiltStrength).toBe(1);
    expect(flipProps.interactive).toBe(true);
    expect(flipProps.flipOnClick).toBe(false);
    expect(flipProps.ratio).toBe('63/88');
    expect(flipProps.elevation).toBe(3);

    const customFlip = cardZoneMath.buildTabletopFlipProps(
      {
        id: 'b',
        label: 'King',
        frontContent: 'FRONT',
        ratio: '2/3',
        elevation: 5,
        tiltStrength: 0.5,
        shineBorder: true,
        shineBorderWidth: 3,
        shineDuration: 8,
        disabled: true,
      },
      { flipped: false, tiltStrength: 1.2, testId: 'hand-flip-b' }
    );
    expect(customFlip.frontContent).toBe('FRONT');
    expect(customFlip.tiltStrength).toBe(0.5);
    expect(customFlip.interactive).toBe(false);
    expect(customFlip.ratio).toBe('2/3');
    expect(customFlip.elevation).toBe(5);
    expect(customFlip.shineBorder).toBe(true);
    expect(customFlip.shineBorderWidth).toBe(3);
    expect(customFlip.shineDuration).toBe(8);
  });
});
