import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lumora_mobile/theme/lumora_tokens.dart';

void main() {
  test('surface tokens match the Eclipse palette', () {
    expect(LumoraSurface.canvas.toARGB32(), 0xFF0C0B12);
    expect(LumoraSurface.base.toARGB32(), 0xFF100E18);
    expect(LumoraSurface.card.toARGB32(), 0xFF14121D);
    expect(LumoraSurface.raised.toARGB32(), 0xFF1B1828);
    expect(LumoraSurface.high.toARGB32(), 0xFF272238);
    expect(LumoraSurface.borderSubtle.toARGB32(), 0xFF2E2940);
    expect(LumoraSurface.borderStrong.toARGB32(), 0xFF443B60);
    expect(LumoraSurface.scrim.toARGB32(), 0xA6000000);
  });

  test('purple ramp matches the logo tokens', () {
    expect(LumoraPurple.purple50.toARGB32(), 0xFFF3EEFF);
    expect(LumoraPurple.purple100.toARGB32(), 0xFFE6DCFF);
    expect(LumoraPurple.purple200.toARGB32(), 0xFFD4C5FF);
    expect(LumoraPurple.purple300.toARGB32(), 0xFFB9A2FF);
    expect(LumoraPurple.purple400.toARGB32(), 0xFFA78BFA);
    expect(LumoraPurple.purple500.toARGB32(), 0xFF9B6CFA);
    expect(LumoraPurple.purple600.toARGB32(), 0xFF8557EA);
    expect(LumoraPurple.purple700.toARGB32(), 0xFF7C3AED);
    expect(LumoraPurple.purple800.toARGB32(), 0xFF6D28D9);
    expect(LumoraPurple.purple900.toARGB32(), 0xFF5B21B6);
    expect(LumoraPurple.purple950.toARGB32(), 0xFF1F0B47);
  });

  test('ink and status tokens match the design system', () {
    expect(LumoraInk.primary.toARGB32(), 0xFFF4F1FA);
    expect(LumoraInk.secondary.toARGB32(), 0xFFB8B2CC);
    expect(LumoraInk.tertiary.toARGB32(), 0xFF948DAA);
    expect(LumoraInk.accent.toARGB32(), 0xFFB9A2FF);
    expect(LumoraStatus.favorite.toARGB32(), 0xFFF5C518);
    expect(LumoraStatus.success.toARGB32(), 0xFF34D399);
    expect(LumoraStatus.info.toARGB32(), 0xFF60A5FA);
    expect(LumoraStatus.warning.toARGB32(), 0xFFFBBF24);
    expect(LumoraStatus.dangerText.toARGB32(), 0xFFF87171);
    expect(LumoraStatus.dangerFill.toARGB32(), 0xFFDC2626);
    expect(LumoraStatus.dangerLegacy.toARGB32(), 0xFFEF4444);
    expect(LumoraStatus.healthUnknown.toARGB32(), 0xFF9CA3AF);
  });

  test('gradient tokens use the exact stops and colours', () {
    expect(LumoraGradients.orbGlow.colors, <Color>[
      const Color(0x38A78BFA),
      const Color(0x00A78BFA),
    ]);
    expect(LumoraGradients.heroScrim.stops, <double>[0, 0.15, 0.85, 1]);
    expect(LumoraGradients.heroScrim.colors, <Color>[
      const Color(0x000C0B12),
      const Color(0x660C0B12),
      const Color(0xF20C0B12),
      const Color(0xFF0C0B12),
    ]);
    expect(LumoraGradients.brandBar.stops, <double>[0, 0.55, 1]);
    expect(LumoraGradients.brandBar.colors, <Color>[
      LumoraPurple.purple900,
      LumoraPurple.purple700,
      LumoraPurple.purple500,
    ]);
  });

  test('layout spacing and radius tokens match the design system', () {
    expect(LumoraLayout.space2, 2);
    expect(LumoraLayout.space6, 6);
    expect(LumoraLayout.space12, 12);
    expect(LumoraLayout.space40, 40);
    expect(LumoraLayout.space64, 64);
    expect(LumoraRadius.xs, 4);
    expect(LumoraRadius.sm, 6);
    expect(LumoraRadius.md, 8);
    expect(LumoraRadius.lg, 12);
    expect(LumoraRadius.card, 16);
    expect(LumoraRadius.sheet, 20);
    expect(LumoraRadius.handle, 12);
    expect(LumoraRadius.pill, 999);
  });

  test('motion tokens match the documented durations and curves', () {
    expect(LumoraMotion.instant, const Duration(milliseconds: 100));
    expect(LumoraMotion.fast, const Duration(milliseconds: 150));
    expect(LumoraMotion.standard, const Duration(milliseconds: 220));
    expect(LumoraMotion.enter, const Duration(milliseconds: 300));
    expect(LumoraMotion.exit, const Duration(milliseconds: 200));
    expect(LumoraMotion.hero, const Duration(milliseconds: 350));
    expect(LumoraMotion.imageFade, const Duration(milliseconds: 180));
    expect(LumoraMotion.skeleton, Duration.zero);
    expect(LumoraMotion.instantCurve, Curves.linear);
    expect(LumoraMotion.imageFadeCurve, Curves.easeOut);
    const standard = Cubic(0.2, 0.0, 0.0, 1.0);
    const enter = Cubic(0.05, 0.7, 0.1, 1.0);
    const exit = Cubic(0.3, 0.0, 0.8, 0.15);
    expect(
      LumoraMotion.standardCurve.transform(0.5),
      closeTo(standard.transform(0.5), 1e-9),
    );
    expect(
      LumoraMotion.enterCurve.transform(0.5),
      closeTo(enter.transform(0.5), 1e-9),
    );
    expect(
      LumoraMotion.exitCurve.transform(0.5),
      closeTo(exit.transform(0.5), 1e-9),
    );
  });

  test('typography tokens match the Eclipse type scale', () {
    expect(LumoraTypeFace.display, 'serif');
    expect(LumoraTypeFace.body, 'sans-serif');

    void check(
      TextStyle? style, {
      required double size,
      required FontWeight weight,
      required double heightRatio,
      required String fontFamily,
      double tracking = 0,
    }) {
      expect(style?.fontSize, size);
      expect(style?.fontWeight, weight);
      expect(style?.height, closeTo(heightRatio, 1e-9));
      expect(style?.letterSpacing ?? 0, closeTo(tracking, 1e-9));
      expect(style?.fontFamily, fontFamily);
    }

    check(
      LumoraType.display,
      size: 28,
      weight: FontWeight.w700,
      heightRatio: 34 / 28,
      fontFamily: LumoraTypeFace.display,
      tracking: -0.4,
    );
    check(
      LumoraType.headlineSmall,
      size: 22,
      weight: FontWeight.w700,
      heightRatio: 28 / 22,
      fontFamily: LumoraTypeFace.display,
      tracking: -0.2,
    );
    check(
      LumoraType.pageTitle,
      size: 20,
      weight: FontWeight.w700,
      heightRatio: 26 / 20,
      fontFamily: LumoraTypeFace.display,
    );
    check(
      LumoraType.titleLarge,
      size: 18,
      weight: FontWeight.w700,
      heightRatio: 24 / 18,
      fontFamily: LumoraTypeFace.display,
    );
    check(
      LumoraType.titleMedium,
      size: 16,
      weight: FontWeight.w700,
      heightRatio: 22 / 16,
      fontFamily: LumoraTypeFace.display,
    );
    check(
      LumoraType.titleSmall,
      size: 14,
      weight: FontWeight.w600,
      heightRatio: 19 / 14,
      fontFamily: LumoraTypeFace.display,
    );
    check(
      LumoraType.bodyLarge,
      size: 15,
      weight: FontWeight.w400,
      heightRatio: 22 / 15,
      fontFamily: LumoraTypeFace.body,
    );
    check(
      LumoraType.bodyMedium,
      size: 13,
      weight: FontWeight.w400,
      heightRatio: 19 / 13,
      fontFamily: LumoraTypeFace.body,
    );
    check(
      LumoraType.bodySmall,
      size: 11,
      weight: FontWeight.w500,
      heightRatio: 15 / 11,
      fontFamily: LumoraTypeFace.body,
      tracking: 0.1,
    );
    check(
      LumoraType.label,
      size: 13,
      weight: FontWeight.w600,
      heightRatio: 16 / 13,
      fontFamily: LumoraTypeFace.body,
      tracking: 0.1,
    );
    check(
      LumoraType.chipLabel,
      size: 12,
      weight: FontWeight.w600,
      heightRatio: 16 / 12,
      fontFamily: LumoraTypeFace.body,
      tracking: 0.1,
    );
    check(
      LumoraType.overline,
      size: 11,
      weight: FontWeight.w600,
      heightRatio: 14 / 11,
      fontFamily: LumoraTypeFace.body,
      tracking: 0.6,
    );
    check(
      LumoraType.caption,
      size: 11,
      weight: FontWeight.w400,
      heightRatio: 14 / 11,
      fontFamily: LumoraTypeFace.body,
      tracking: 0.1,
    );
  });
}
