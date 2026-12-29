// GENERATED FILE - do not edit by hand.
// Run `python3 design/tokens/generate.py` after editing
// `design/tokens/tokens.json`.
import 'package:flutter/material.dart';

/// Spacing scale from `lgl/theme.py` (`SPACE`): 4, 8, 16, 24, 32, 48.
///
/// Use these constants instead of magic numbers so the phone layout keeps the
/// desktop app's rhythm.
abstract final class LumoraSpace {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 16;
  static const double lg = 24;
  static const double xl = 32;
  static const double xxl = 48;
}

/// Layout-only spacing values that sit outside the PC scale
/// (`docs/mobile-design-system.md` section 2.6).
abstract final class LumoraLayout {
  static const double space2 = 2;
  static const double space6 = 6;
  static const double space12 = 12;
  static const double space40 = 40;
  static const double space64 = 64;
}

/// Radii from `lgl/theme.py` (`RADIUS`): cards/buttons, dialogs, pills,
/// plus the Eclipse card/sheet/handle radii.
abstract final class LumoraRadius {
  static const double xs = 4;
  static const double sm = 6;
  static const double md = 8;
  static const double lg = 12;
  static const double card = 16;
  static const double sheet = 20;
  static const double handle = 12;
  static const double pill = 999;
}

/// Eclipse dark surfaces (`docs/mobile-design-system.md` section 2.1).
abstract final class LumoraSurface {
  static const Color canvas = Color(0xFF0C0B12);
  static const Color base = Color(0xFF100E18);
  static const Color card = Color(0xFF14121D);
  static const Color raised = Color(0xFF1B1828);
  static const Color high = Color(0xFF272238);
  static const Color borderSubtle = Color(0xFF2E2940);
  static const Color borderStrong = Color(0xFF443B60);
  static const Color scrim = Color(0xA6000000);
}

/// Purple accent ramp from the Eclipse logo (`section 2.2`).
abstract final class LumoraPurple {
  static const Color purple50 = Color(0xFFF3EEFF);
  static const Color purple100 = Color(0xFFE6DCFF);
  static const Color purple200 = Color(0xFFD4C5FF);
  static const Color purple300 = Color(0xFFB9A2FF);
  static const Color purple400 = Color(0xFFA78BFA);
  static const Color purple500 = Color(0xFF9B6CFA);
  static const Color purple600 = Color(0xFF8557EA);
  static const Color purple700 = Color(0xFF7C3AED);
  static const Color purple800 = Color(0xFF6D28D9);
  static const Color purple900 = Color(0xFF5B21B6);
  static const Color purple950 = Color(0xFF1F0B47);
}

/// Text inks for the dark theme (`section 2.5`).
abstract final class LumoraInk {
  static const Color primary = Color(0xFFF4F1FA);
  static const Color secondary = Color(0xFFB8B2CC);
  static const Color tertiary = Color(0xFF948DAA);
  static const Color accent = Color(0xFFB9A2FF);
}

/// Status and semantic colours (`section 2.3`).
abstract final class LumoraStatus {
  static const Color favorite = Color(0xFFF5C518);
  static const Color success = Color(0xFF34D399);
  static const Color info = Color(0xFF60A5FA);
  static const Color warning = Color(0xFFFBBF24);
  static const Color dangerText = Color(0xFFF87171);
  static const Color dangerFill = Color(0xFFDC2626);
  static const Color dangerLegacy = Color(0xFFEF4444);
  static const Color healthUnknown = Color(0xFF9CA3AF);
}

/// Gradients and where each is allowed (`section 2.4`).
abstract final class LumoraGradients {
  /// Radial orb glow: `#A78BFA` at 22 % to transparent.
  static const RadialGradient orbGlow = RadialGradient(
    colors: <Color>[Color(0x38A78BFA), Color(0x00A78BFA)],
  );

  /// Top-to-bottom hero scrim over darkened artwork.
  static const LinearGradient heroScrim = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    stops: <double>[0, 0.15, 0.85, 1],
    colors: <Color>[
      Color(0x000C0B12),
      Color(0x660C0B12),
      Color(0xF20C0B12),
      Color(0xFF0C0B12),
    ],
  );

  /// Slim brand accent line / active-tab indicator only.
  static const LinearGradient brandBar = LinearGradient(
    begin: Alignment.centerLeft,
    end: Alignment.centerRight,
    stops: <double>[0, 0.55, 1],
    colors: <Color>[
      LumoraPurple.purple900,
      LumoraPurple.purple700,
      LumoraPurple.purple500,
    ],
  );
}

/// Motion durations and curves (`section 2.9`).
abstract final class LumoraMotion {
  static const Duration instant = Duration(milliseconds: 100);
  static const Duration fast = Duration(milliseconds: 150);
  static const Duration standard = Duration(milliseconds: 220);
  static const Duration enter = Duration(milliseconds: 300);
  static const Duration exit = Duration(milliseconds: 200);
  static const Duration hero = Duration(milliseconds: 350);
  static const Duration imageFade = Duration(milliseconds: 180);
  static const Duration skeleton = Duration.zero;

  static const Curve instantCurve = Curves.linear;
  static const Curve standardCurve = Cubic(0.2, 0.0, 0.0, 1.0);
  static const Curve enterCurve = Cubic(0.05, 0.7, 0.1, 1.0);
  static const Curve exitCurve = Cubic(0.3, 0.0, 0.8, 0.15);
  static const Curve imageFadeCurve = Curves.easeOut;
}

/// Typeface roles from `docs/redesign/CONTRACT.md`.
///
/// [LumoraType] uses [display] for the title family role and [body] for
/// the body family role. No font package or font asset is added.
abstract final class LumoraTypeFace {
  static const String display = 'serif';
  static const String body = 'sans-serif';
}

/// Typography scale (`section 2.5`). Colours are applied by the theme.
///
/// Styles use [LumoraTypeFace.display] or [LumoraTypeFace.body] from their
/// `familyRole` token. No font package: platform families are used.
abstract final class LumoraType {
  static const TextStyle display = TextStyle(
    fontFamily: LumoraTypeFace.display,
    fontSize: 28,
    height: 34 / 28,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.4,
  );

  static const TextStyle headlineSmall = TextStyle(
    fontFamily: LumoraTypeFace.display,
    fontSize: 22,
    height: 28 / 22,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.2,
  );

  static const TextStyle pageTitle = TextStyle(
    fontFamily: LumoraTypeFace.display,
    fontSize: 20,
    height: 26 / 20,
    fontWeight: FontWeight.w700,
  );

  static const TextStyle titleLarge = TextStyle(
    fontFamily: LumoraTypeFace.display,
    fontSize: 18,
    height: 24 / 18,
    fontWeight: FontWeight.w700,
  );

  static const TextStyle titleMedium = TextStyle(
    fontFamily: LumoraTypeFace.display,
    fontSize: 16,
    height: 22 / 16,
    fontWeight: FontWeight.w700,
  );

  static const TextStyle titleSmall = TextStyle(
    fontFamily: LumoraTypeFace.display,
    fontSize: 14,
    height: 19 / 14,
    fontWeight: FontWeight.w600,
  );

  static const TextStyle bodyLarge = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 15,
    height: 22 / 15,
    fontWeight: FontWeight.w400,
  );

  static const TextStyle bodyMedium = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 13,
    height: 19 / 13,
    fontWeight: FontWeight.w400,
  );

  static const TextStyle bodySmall = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 11,
    height: 15 / 11,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.1,
  );

  static const TextStyle label = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 13,
    height: 16 / 13,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.1,
  );

  static const TextStyle chipLabel = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 12,
    height: 16 / 12,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.1,
  );

  static const TextStyle overline = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 11,
    height: 14 / 11,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.6,
  );

  static const TextStyle caption = TextStyle(
    fontFamily: LumoraTypeFace.body,
    fontSize: 11,
    height: 14 / 11,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.1,
  );
}

/// Cross-platform motion tokens from `docs/redesign/CONTRACT.md`.
///
/// [LumoraMotion] keeps the existing mobile Eclipse durations; these are
/// the shared redesign motion scale.
abstract final class LumoraSharedMotion {
  static const Duration fast = Duration(milliseconds: 120);
  static const Duration base = Duration(milliseconds: 220);
  static const Duration slow = Duration(milliseconds: 420);
  static const Cubic easeOut = Cubic(0.22, 1.0, 0.36, 1.0);
}

/// Elevation steps from `docs/mobile-design-system.md` section 2.8.
abstract final class LumoraElevation {
  static const double borderWidth = 1;
  static const Color borderColor = Color(0xFF2E2940);
  static const Color level1Surface = Color(0xFF1B1828);
  static const Color level2ShadowColor = Color(0xFF000000);
  static const double level2ShadowOpacity = 0.45;
  static const double level2Blur = 16;
  static const double level2OffsetY = 6;
  static const Color playerBackground = Color(0xE6101116);
  static const double playerBorderWidth = 1;
}

/// Ambient-glow strength from `docs/redesign/CONTRACT.md`.
abstract final class LumoraAmbientGlow {
  static const Color color = Color(0xFFA78BFA);
  static const double strength = 0.22;
  static const double radiusRatio = 0.205078125;
}

/// Rating style from `docs/redesign/CONTRACT.md`.
abstract final class LumoraRatingStyle {
  static const Color starColor = Color(0xFFF5C518);
  static const Color textColor = Color(0xFFB8B2CC);
  static const double fontSize = 11;
  static const FontWeight fontWeight = FontWeight.w500;
  static const double letterSpacing = 0.1;
  static const double iconSize = 14;
  static const double gap = 4;
}

/// Badge style from `docs/redesign/CONTRACT.md`.
abstract final class LumoraBadgeStyle {
  static const Color background = Color(0xFF1B1828);
  static const Color foreground = Color(0xFFF4F1FA);
  static const Color border = Color(0xFF2E2940);
  static const double borderWidth = 1;
  static const double fontSize = 11;
  static const FontWeight fontWeight = FontWeight.w600;
  static const double letterSpacing = 0.1;
  static const double radius = 4;
  static const double paddingHorizontal = 6;
  static const double paddingVertical = 2;
}

/// Chip style from `docs/redesign/CONTRACT.md`.
abstract final class LumoraChipStyle {
  static const Color background = Color(0xFF1B1828);
  static const Color selectedBackground = Color(0xFF2E234B);
  static const Color foreground = Color(0xFFF4F1FA);
  static const Color selectedForeground = Color(0xFFB9A2FF);
  static const Color border = Color(0xFF2E2940);
  static const double fontSize = 12;
  static const FontWeight fontWeight = FontWeight.w600;
  static const double letterSpacing = 0.1;
  static const double radius = 999;
  static const double height = 32;
  static const double paddingHorizontal = 12;
}
