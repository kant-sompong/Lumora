import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lumora_mobile/theme/lumora_theme.dart';

const List<Color> accentPresets = <Color>[
  Color(0xFF3B82F6),
  Color(0xFF8B5CF6),
  Color(0xFF0F9D8F),
  Color(0xFFD97706),
  Color(0xFFE11D48),
  Color(0xFFFACC15),
];

void main() {
  test('spacing and radius tokens keep the PC scale', () {
    expect(
      <double>[
        LumoraSpace.xs,
        LumoraSpace.sm,
        LumoraSpace.md,
        LumoraSpace.lg,
        LumoraSpace.xl,
        LumoraSpace.xxl,
      ],
      <double>[4, 8, 16, 24, 32, 48],
    );
    expect(
      <double>[LumoraRadius.sm, LumoraRadius.md, LumoraRadius.lg],
      <double>[6, 8, 12],
    );
    expect(LumoraRadius.pill, 999);
  });

  test('the theme keeps the accent and light palette, with Eclipse dark', () {
    expect(LumoraTheme.accent.toARGB32(), 0xFF8557EA);
    expect(LumoraTheme.accentFillDefault.toARGB32(), 0xFF7C3AED);
    expect(LumoraTheme.favorite.toARGB32(), 0xFFF5C518);
    expect(LumoraTheme.darkBackground.toARGB32(), 0xFF0C0B12);
    expect(LumoraTheme.darkSurface.toARGB32(), 0xFF14121D);
    expect(LumoraTheme.darkRaised.toARGB32(), 0xFF1B1828);
    expect(LumoraTheme.darkHover.toARGB32(), 0xFF272238);
    expect(LumoraTheme.darkDivider.toARGB32(), 0xFF2E2940);
    expect(LumoraTheme.darkText.toARGB32(), 0xFFF4F1FA);
    expect(LumoraTheme.darkMuted.toARGB32(), 0xFFB8B2CC);
    expect(LumoraTheme.darkFaint.toARGB32(), 0xFF948DAA);
    expect(LumoraTheme.darkAccentText.toARGB32(), 0xFFB9A2FF);
    expect(LumoraTheme.lightBackground.toARGB32(), 0xFFF4F5F8);
    expect(LumoraTheme.lightFaint.toARGB32(), 0xFF5F6474);
    expect(LumoraTheme.radiusSm, LumoraRadius.sm);
    expect(LumoraTheme.radiusMd, LumoraRadius.md);
    expect(LumoraTheme.radiusLg, LumoraRadius.lg);
  });

  test('dark() builds the Eclipse dark theme', () {
    final theme = LumoraTheme.dark(LumoraTheme.accent);
    expect(theme.brightness, Brightness.dark);
    expect(theme.scaffoldBackgroundColor.toARGB32(), 0xFF0C0B12);
    expect(theme.colorScheme.primary.toARGB32(), 0xFF8557EA);
    expect(theme.colorScheme.surface.toARGB32(), 0xFF14121D);
    expect(theme.colorScheme.surfaceContainerHighest.toARGB32(), 0xFF1B1828);
    expect(theme.dividerColor.toARGB32(), 0xFF2E2940);
    expect(theme.colorScheme.error.toARGB32(), 0xFFF87171);
    expect(theme.appBarTheme.backgroundColor?.toARGB32(), 0xFF100E18);
    expect(theme.cardTheme.color?.toARGB32(), 0xFF14121D);
    expect(theme.dialogTheme.backgroundColor?.toARGB32(), 0xFF1B1828);
    expect(
      theme.pageTransitionsTheme.builders[TargetPlatform.android],
      isA<LumoraPageTransitionsBuilder>(),
    );
  });

  test('light() builds a light theme with the preserved palette', () {
    final theme = LumoraTheme.light(LumoraTheme.accent);
    expect(theme.brightness, Brightness.light);
    expect(theme.scaffoldBackgroundColor.toARGB32(), 0xFFF4F5F8);
    expect(theme.colorScheme.primary.toARGB32(), 0xFF8557EA);
    expect(theme.colorScheme.surface.toARGB32(), 0xFFFFFFFF);
    expect(theme.textTheme.bodySmall?.color?.toARGB32(), 0xFF4A4F5C);
    expect(
      theme.textButtonTheme.style?.foregroundColor?.resolve(<WidgetState>{}),
      const Color(0xFF6D28D9),
    );
  });

  test('a picked accent repaints the theme', () {
    const teal = Color(0xFF0F9D8F);
    final dark = LumoraTheme.dark(teal);
    final light = LumoraTheme.light(teal);
    expect(dark.colorScheme.primary.toARGB32(), teal.toARGB32());
    expect(light.colorScheme.primary.toARGB32(), teal.toARGB32());
    expect(dark.colorScheme.primary.toARGB32(), isNot(0xFF8557EA));
  });

  test('type sizes follow the Eclipse scale and keep locked sizes', () {
    final theme = LumoraTheme.dark(LumoraTheme.accent);
    expect(theme.textTheme.displaySmall?.fontSize, 28);
    expect(theme.textTheme.headlineSmall?.fontSize, 22);
    expect(theme.textTheme.titleLarge?.fontSize, 18);
    expect(theme.textTheme.titleMedium?.fontSize, 16);
    expect(theme.textTheme.titleSmall?.fontSize, 14);
    expect(theme.textTheme.bodyLarge?.fontSize, 15);
    expect(theme.textTheme.bodyMedium?.fontSize, 13);
    expect(theme.textTheme.bodySmall?.fontSize, 11);
    expect(theme.textTheme.labelLarge?.fontSize, 13);
    expect(theme.textTheme.labelMedium?.fontSize, 12);
    expect(theme.textTheme.titleMedium?.fontWeight, FontWeight.w700);
    expect(theme.textTheme.bodySmall?.fontWeight, FontWeight.w500);
    expect(theme.textTheme.bodyMedium?.fontWeight, FontWeight.w400);
  });

  test('accentFill gives readable labels on filled controls', () {
    for (final choice in <Color>[LumoraTheme.accent, ...accentPresets]) {
      final fill = LumoraTheme.accentFill(choice);
      final label = LumoraTheme.onAccent(fill);
      expect(
        LumoraTheme.contrastRatio(fill, label),
        greaterThanOrEqualTo(4.5),
        reason: '$choice',
      );
    }
  });

  test('the default accent keeps the PC fill shade', () {
    expect(LumoraTheme.accentFill(LumoraTheme.accent).toARGB32(), 0xFF7C3AED);
    expect(LumoraTheme.filled(LumoraTheme.accent).toARGB32(), 0xFF7C3AED);
    expect(
      LumoraTheme.contrastRatio(LumoraTheme.accentFillDefault, Colors.white),
      greaterThanOrEqualTo(4.5),
    );
  });

  test('accentText is a separate rule from accentFill', () {
    const accent = LumoraTheme.accent;
    final fill = LumoraTheme.accentFill(accent);
    final text = LumoraTheme.accentText(accent);
    expect(text.toARGB32(), 0xFFB9A2FF);
    expect(fill.toARGB32(), 0xFF7C3AED);
    expect(text.toARGB32(), isNot(fill.toARGB32()));
    expect(
      LumoraTheme.accentText(accent, brightness: Brightness.light).toARGB32(),
      0xFF6D28D9,
    );
  });

  test('dark accentText clears AA on every dark text surface', () {
    final surfaces = <Color>[
      LumoraSurface.canvas,
      LumoraSurface.card,
      LumoraSurface.raised,
      LumoraSurface.high,
    ];
    for (final accent in <Color>[LumoraTheme.accent, ...accentPresets]) {
      final ink = LumoraTheme.accentText(accent);
      final wash = LumoraTheme.accentWash(accent, LumoraSurface.raised);
      for (final surface in <Color>[...surfaces, wash]) {
        expect(
          LumoraTheme.contrastRatio(ink, surface),
          greaterThanOrEqualTo(4.5),
          reason: 'accent $accent, ink $ink on $surface',
        );
      }
    }
  });

  test('light accentText clears AA on every light text surface', () {
    const surfaces = <Color>[
      Color(0xFFFFFFFF),
      LumoraTheme.lightBackground,
      LumoraTheme.lightHover,
    ];
    for (final accent in <Color>[LumoraTheme.accent, ...accentPresets]) {
      final ink = LumoraTheme.accentText(accent, brightness: Brightness.light);
      expect(
        ink,
        isNot(LumoraTheme.accentText(accent)),
        reason: 'light and dark accent text stay separate for $accent',
      );
      for (final surface in surfaces) {
        expect(
          LumoraTheme.contrastRatio(ink, surface),
          greaterThanOrEqualTo(4.5),
          reason: 'accent $accent, ink $ink on $surface',
        );
      }
    }
  });

  test('ColorScheme foregrounds clear AA against accent for every preset', () {
    for (final accent in <Color>[LumoraTheme.accent, ...accentPresets]) {
      for (final theme in <ThemeData>[
        LumoraTheme.dark(accent),
        LumoraTheme.light(accent),
      ]) {
        final scheme = theme.colorScheme;
        expect(
          LumoraTheme.contrastRatio(scheme.onPrimary, scheme.primary),
          greaterThanOrEqualTo(4.5),
          reason: 'onPrimary on primary for $accent',
        );
        expect(
          LumoraTheme.contrastRatio(scheme.onSecondary, scheme.secondary),
          greaterThanOrEqualTo(4.5),
          reason: 'onSecondary on secondary for $accent',
        );
      }
    }
  });

  test('filled controls use the fill foreground against the fill', () {
    for (final accent in <Color>[LumoraTheme.accent, ...accentPresets]) {
      for (final theme in <ThemeData>[
        LumoraTheme.dark(accent),
        LumoraTheme.light(accent),
      ]) {
        final style = theme.filledButtonTheme.style!;
        final background = style.backgroundColor?.resolve(<WidgetState>{});
        final foreground = style.foregroundColor?.resolve(<WidgetState>{});
        expect(background, LumoraTheme.accentFill(accent));
        expect(foreground, LumoraTheme.onAccent(background!));
        expect(
          LumoraTheme.contrastRatio(foreground!, background),
          greaterThanOrEqualTo(4.5),
          reason: 'filled button label for $accent',
        );
      }
    }
  });

  test('accentWash uses surface.raised as its base', () {
    expect(
      LumoraTheme.accentWash(
        LumoraTheme.accent,
        LumoraSurface.raised,
      ).toARGB32(),
      0xFF2E234B,
    );
  });

  test('the light faint ink clears AA on every light surface', () {
    for (final surface in <Color>[
      const Color(0xFFFFFFFF),
      LumoraTheme.lightBackground,
      LumoraTheme.lightHover,
    ]) {
      expect(
        LumoraTheme.contrastRatio(LumoraTheme.lightFaint, surface),
        greaterThanOrEqualTo(4.5),
        reason: '$surface',
      );
    }
  });
}
