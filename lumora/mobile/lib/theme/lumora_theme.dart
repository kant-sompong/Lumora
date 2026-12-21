import 'package:flutter/material.dart';

import 'lumora_tokens.dart';

export 'lumora_tokens.dart';

/// The single source of truth for Lumora's phone look.
///
/// The dark palette is the Eclipse palette from
/// `docs/mobile-design-system.md`: a near-black canvas with a purple cast,
/// the logo's purple ramp and neutral purple-tinted text. The light palette
/// stays the previous one, with the documented `lightFaint` contrast fix.
///
/// The accent has separate roles for contrast reasons:
/// [accent] is the tint, [accentFill] (the method) is the surface under a
/// label, and [accentText] is the tint as readable ink on a surface.
/// `accentFill()` and `accentText()` use two separate contrast rules; neither
/// reuses the other. [filled] is kept as an alias for existing callers.
abstract final class LumoraTheme {
  /// Chart/selection purple (`theme.ACCENT`), also the default setting.
  static const Color accent = LumoraPurple.purple600;

  /// Default filled surface that carries white labels (`purple.700`).
  static const Color accentFillDefault = LumoraPurple.purple700;

  /// Pressed fill shade.
  static const Color accentFillPressed = LumoraPurple.purple800;

  /// Kept for existing callers; same value as [accentFillPressed].
  static const Color accentFillHover = accentFillPressed;

  /// The one warm colour kept from the desktop design (`theme.FAVORITE`).
  static const Color favorite = LumoraStatus.favorite;

  // Eclipse dark palette.
  static const Color darkBackground = LumoraSurface.canvas;
  static const Color darkSurface = LumoraSurface.card;
  static const Color darkRaised = LumoraSurface.raised;
  static const Color darkHover = LumoraSurface.high;
  static const Color darkDivider = LumoraSurface.borderSubtle;
  static const Color darkText = LumoraInk.primary;
  static const Color darkMuted = LumoraInk.secondary;
  static const Color darkFaint = LumoraInk.tertiary;
  static const Color darkAccentText = LumoraPurple.purple300;
  static const Color darkSuccess = LumoraStatus.success;
  static const Color darkWarning = LumoraStatus.warning;
  static const Color darkDanger = LumoraStatus.dangerText;
  static const Color darkDangerFill = LumoraStatus.dangerFill;

  // Light palette (preserved; only `lightFaint` is darkened for contrast).
  static const Color lightBackground = Color(0xFFF4F5F8);
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightRaised = Color(0xFFFFFFFF);
  static const Color lightHover = Color(0xFFECEEF2);
  static const Color lightDivider = Color(0xFFDCDFE6);
  static const Color lightText = Color(0xFF14161C);
  static const Color lightMuted = Color(0xFF4A4F5C);
  static const Color lightFaint = Color(0xFF5F6474);
  static const Color lightAccentText = Color(0xFF6D28D9);
  static const Color lightSuccess = Color(0xFF15803D);
  static const Color lightWarning = Color(0xFFB45309);
  static const Color lightDanger = Color(0xFFB91C1C);

  /// Radii, reachable from the theme for call sites that already hold one.
  static const double radiusSm = LumoraRadius.sm;
  static const double radiusMd = LumoraRadius.md;
  static const double radiusLg = LumoraRadius.lg;

  /// WCAG 2.1 contrast ratio between two opaque colours (1.0 – 21.0).
  static double contrastRatio(Color a, Color b) {
    final first = a.computeLuminance();
    final second = b.computeLuminance();
    final lighter = first > second ? first : second;
    final darker = first > second ? second : first;
    return (lighter + 0.05) / (darker + 0.05);
  }

  /// A contrast-safe label colour for [accent] used as a filled surface.
  ///
  /// Mirrors the PC `with_accent()` idea: keep white where it reaches AA,
  /// otherwise switch to ink.
  static Color onAccent(Color accent) {
    return contrastRatio(accent, Colors.white) >= 4.5
        ? Colors.white
        : const Color(0xFF0B0E14);
  }

  /// The fill shade for buttons, switches and selected controls.
  ///
  /// This rule only makes labels readable on filled controls: the accent is
  /// darkened in 8 % steps until [onAccent] reaches 4.5:1 on the fill. The
  /// default accent keeps the exact `accent_fill` shade. It never computes
  /// accent text colour; use [accentText] for that.
  static Color accentFill(Color accent) {
    if (accent.toARGB32() == LumoraTheme.accent.toARGB32()) {
      return accentFillDefault;
    }
    var color = accent;
    for (var step = 0; step < 12; step++) {
      if (contrastRatio(color, onAccent(color)) >= 4.5) {
        return color;
      }
      color = Color.lerp(color, Colors.black, 0.08)!;
    }
    return color;
  }

  /// Kept as an alias for [accentFill] so existing callers keep working.
  static Color filled(Color accent) => accentFill(accent);

  /// A readable accent-coloured text ink for [accent] on [brightness]'s
  /// surfaces.
  ///
  /// This rule is separate from [accentFill]. It starts from the accent and
  /// moves the colour away from the surface in 2 % steps until it reaches at
  /// least 4.5:1 against every text surface it can sit on:
  /// - dark: canvas, card, raised, high and the accent wash over raised;
  /// - light: white, light background and light hover.
  /// The default purple maps to [darkAccentText] / [lightAccentText].
  static Color accentText(
    Color accent, {
    Brightness brightness = Brightness.dark,
  }) {
    if (brightness == Brightness.dark) {
      if (accent.toARGB32() == LumoraTheme.accent.toARGB32()) {
        return darkAccentText;
      }
      final wash = accentWash(accent, LumoraSurface.raised);
      return _contrastText(
        accent,
        const <Color>[
          LumoraSurface.canvas,
          LumoraSurface.card,
          LumoraSurface.raised,
          LumoraSurface.high,
        ],
        wash,
        Colors.white,
      );
    }
    if (accent.toARGB32() == LumoraTheme.accent.toARGB32()) {
      return lightAccentText;
    }
    return _contrastText(
      accent,
      const <Color>[lightBackground, lightHover],
      Colors.white,
      Colors.black,
    );
  }

  static Color _contrastText(
    Color start,
    List<Color> surfaces,
    Color extraSurface,
    Color target,
  ) {
    final all = <Color>[...surfaces, extraSurface];
    bool passes(Color color) =>
        all.every((surface) => contrastRatio(color, surface) >= 4.5);
    if (passes(start)) {
      return start;
    }
    var color = start;
    for (var step = 1; step <= 50; step++) {
      color = Color.lerp(start, target, step * 0.02)!;
      if (passes(color)) {
        return color;
      }
    }
    return color;
  }

  /// A low-emphasis accent wash for selected rows, chips and badges.
  ///
  /// The design system blends the accent at 18 % over `surface.raised`; the
  /// default accent over `#1B1828` gives `#2E234B`.
  static Color accentWash(
    Color accent,
    Color surface, {
    double opacity = 0.18,
  }) {
    return Color.alphaBlend(accent.withValues(alpha: opacity), surface);
  }

  static ThemeData dark(Color accent) => _build(
    brightness: Brightness.dark,
    accent: accent,
    background: darkBackground,
    appBarBackground: LumoraSurface.base,
    surface: darkSurface,
    raised: darkRaised,
    hover: darkHover,
    divider: darkDivider,
    text: darkText,
    muted: darkMuted,
    faint: darkFaint,
    accentText: accentText(accent),
    success: darkSuccess,
    warning: darkWarning,
    danger: darkDanger,
  );

  static ThemeData light(Color accent) => _build(
    brightness: Brightness.light,
    accent: accent,
    background: lightBackground,
    appBarBackground: lightBackground,
    surface: lightSurface,
    raised: lightRaised,
    hover: lightHover,
    divider: lightDivider,
    text: lightText,
    muted: lightMuted,
    faint: lightFaint,
    accentText: accentText(accent, brightness: Brightness.light),
    success: lightSuccess,
    warning: lightWarning,
    danger: lightDanger,
  );

  static ThemeData _build({
    required Brightness brightness,
    required Color accent,
    required Color background,
    required Color appBarBackground,
    required Color surface,
    required Color raised,
    required Color hover,
    required Color divider,
    required Color text,
    required Color muted,
    required Color faint,
    required Color accentText,
    required Color success,
    required Color warning,
    required Color danger,
  }) {
    final fill = accentFill(accent);
    final onFill = onAccent(fill);
    // `primary`/`secondary` are the original accent, not `fill`, so their
    // foreground must be checked against the accent itself.
    final onAccentColor = onAccent(accent);
    final onDanger = onAccent(danger);

    final base = ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme:
          ColorScheme.fromSeed(
            seedColor: accent,
            brightness: brightness,
          ).copyWith(
            primary: accent,
            onPrimary: onAccentColor,
            secondary: accent,
            onSecondary: onAccentColor,
            surface: surface,
            onSurface: text,
            surfaceContainerHighest: raised,
            outline: divider,
            outlineVariant: divider,
            error: danger,
            onError: onDanger,
          ),
      scaffoldBackgroundColor: background,
      canvasColor: background,
      dividerColor: divider,
      splashFactory: InkSparkle.splashFactory,
      visualDensity: VisualDensity.compact,
    );

    // Eclipse type scale (`LumoraType`); sizes 22/16/13/11 stay locked.
    final textTheme = base.textTheme
        .apply(bodyColor: text, displayColor: text)
        .copyWith(
          displaySmall: LumoraType.display.copyWith(color: text),
          headlineSmall: LumoraType.headlineSmall.copyWith(color: text),
          titleLarge: LumoraType.titleLarge.copyWith(color: text),
          titleMedium: LumoraType.titleMedium.copyWith(color: text),
          titleSmall: LumoraType.titleSmall.copyWith(color: text),
          bodyLarge: LumoraType.bodyLarge.copyWith(color: text),
          bodyMedium: LumoraType.bodyMedium.copyWith(color: text),
          bodySmall: LumoraType.bodySmall.copyWith(color: muted),
          labelLarge: LumoraType.label.copyWith(color: text),
          labelMedium: LumoraType.chipLabel.copyWith(color: text),
          labelSmall: LumoraType.overline.copyWith(color: faint),
        );

    final rounded = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(LumoraRadius.md),
    );

    return base.copyWith(
      textTheme: textTheme,
      primaryColor: accent,
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: <TargetPlatform, PageTransitionsBuilder>{
          TargetPlatform.android: LumoraPageTransitionsBuilder(),
          TargetPlatform.fuchsia: LumoraPageTransitionsBuilder(),
          TargetPlatform.iOS: LumoraPageTransitionsBuilder(),
          TargetPlatform.linux: LumoraPageTransitionsBuilder(),
          TargetPlatform.macOS: LumoraPageTransitionsBuilder(),
          TargetPlatform.windows: LumoraPageTransitionsBuilder(),
        },
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: appBarBackground,
        foregroundColor: text,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        iconTheme: IconThemeData(color: text, size: 24),
        titleTextStyle: LumoraType.pageTitle.copyWith(color: text),
        toolbarTextStyle: textTheme.bodyMedium,
      ),
      cardTheme: CardThemeData(
        color: surface,
        surfaceTintColor: Colors.transparent,
        shadowColor: Colors.transparent,
        elevation: 0,
        margin: EdgeInsets.zero,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.lg),
          side: BorderSide(color: divider),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: raised,
        surfaceTintColor: Colors.transparent,
        titleTextStyle: textTheme.titleLarge,
        contentTextStyle: textTheme.bodyMedium,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.sheet),
        ),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: raised,
        surfaceTintColor: Colors.transparent,
        modalBackgroundColor: raised,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(LumoraRadius.sheet),
          ),
        ),
      ),
      tabBarTheme: TabBarThemeData(
        labelColor: text,
        unselectedLabelColor: muted,
        indicatorColor: accent,
        indicatorSize: TabBarIndicatorSize.tab,
        dividerColor: divider,
        labelStyle: LumoraType.label.copyWith(color: text),
        unselectedLabelStyle: const TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w500,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: raised,
        isDense: true,
        hintStyle: LumoraType.bodyMedium.copyWith(color: muted),
        labelStyle: LumoraType.bodyMedium.copyWith(color: muted),
        prefixIconColor: muted,
        suffixIconColor: muted,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: LumoraSpace.md,
          vertical: LumoraSpace.sm,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.md),
          borderSide: BorderSide(color: divider),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.md),
          borderSide: BorderSide(color: divider),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.md),
          borderSide: BorderSide(color: accent, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.md),
          borderSide: BorderSide(color: danger),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.md),
          borderSide: BorderSide(color: danger, width: 1.5),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: fill,
          foregroundColor: onFill,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: LumoraSpace.md),
          shape: rounded,
          textStyle: LumoraType.label.copyWith(color: onFill),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: text,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: LumoraSpace.md),
          side: BorderSide(color: divider),
          shape: rounded,
          textStyle: LumoraType.label.copyWith(color: text),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: accentText,
          minimumSize: const Size(0, 44),
          shape: rounded,
          textStyle: LumoraType.label.copyWith(color: accentText),
        ),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(
          foregroundColor: text,
          minimumSize: const Size(44, 44),
        ),
      ),
      switchTheme: SwitchThemeData(
        thumbColor: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) {
            return onFill;
          }
          return muted;
        }),
        trackColor: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) {
            return fill;
          }
          return hover;
        }),
        trackOutlineColor: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) {
            return Colors.transparent;
          }
          return divider;
        }),
      ),
      checkboxTheme: CheckboxThemeData(
        fillColor: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) {
            return fill;
          }
          return Colors.transparent;
        }),
        checkColor: WidgetStatePropertyAll(onFill),
        side: BorderSide(color: divider, width: 1.5),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.sm),
        ),
      ),
      sliderTheme: SliderThemeData(
        activeTrackColor: fill,
        inactiveTrackColor: hover,
        thumbColor: fill,
        overlayColor: accent.withValues(alpha: 0.14),
      ),
      progressIndicatorTheme: ProgressIndicatorThemeData(
        color: fill,
        linearTrackColor: hover,
        circularTrackColor: hover,
      ),
      dividerTheme: DividerThemeData(color: divider, thickness: 1, space: 1),
      chipTheme: ChipThemeData(
        backgroundColor: raised,
        selectedColor: accentWash(accent, LumoraSurface.raised),
        disabledColor: raised,
        side: BorderSide(color: divider),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(LumoraRadius.pill),
        ),
        labelStyle: LumoraType.chipLabel.copyWith(color: text),
        padding: const EdgeInsets.symmetric(
          horizontal: LumoraSpace.sm,
          vertical: 2,
        ),
      ),
      listTileTheme: ListTileThemeData(
        iconColor: muted,
        textColor: text,
        subtitleTextStyle: LumoraType.bodySmall.copyWith(color: muted),
        contentPadding: const EdgeInsets.symmetric(horizontal: LumoraSpace.md),
        minVerticalPadding: LumoraSpace.sm,
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: raised,
        contentTextStyle: LumoraType.bodyMedium.copyWith(color: text),
        actionTextColor: accentText,
        behavior: SnackBarBehavior.floating,
        shape: rounded,
      ),
      tooltipTheme: TooltipThemeData(
        decoration: BoxDecoration(
          color: raised,
          borderRadius: BorderRadius.circular(LumoraRadius.sm),
          border: Border.all(color: divider),
        ),
        textStyle: LumoraType.caption.copyWith(color: text),
      ),
      scrollbarTheme: ScrollbarThemeData(
        thumbColor: WidgetStatePropertyAll(divider),
        radius: const Radius.circular(LumoraRadius.pill),
        thickness: const WidgetStatePropertyAll(4),
      ),
      popupMenuTheme: PopupMenuThemeData(
        color: raised,
        surfaceTintColor: Colors.transparent,
        shape: rounded,
        textStyle: textTheme.bodyMedium,
      ),
    );
  }
}

/// The phone page transition: a short fade with an 8 dp upward slide.
///
/// Uses [LumoraMotion.enterCurve] and [LumoraMotion.exitCurve]. When the
/// system asks for reduced motion, the page is shown without animation.
class LumoraPageTransitionsBuilder extends PageTransitionsBuilder {
  const LumoraPageTransitionsBuilder();

  @override
  Widget buildTransitions<T>(
    PageRoute<T> route,
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) {
    final reduceMotion =
        MediaQuery.maybeOf(context)?.disableAnimations ?? false;
    if (reduceMotion || route.isFirst) {
      return child;
    }
    final curved = CurvedAnimation(
      parent: animation,
      curve: LumoraMotion.enterCurve,
      reverseCurve: LumoraMotion.exitCurve,
    );
    return FadeTransition(
      opacity: curved,
      child: AnimatedBuilder(
        animation: curved,
        child: child,
        builder: (BuildContext context, Widget? child) => Transform.translate(
          offset: Offset(0, 8 * (1 - curved.value)),
          child: child,
        ),
      ),
    );
  }
}
