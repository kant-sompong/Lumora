#!/usr/bin/env python3
"""Generate CSS and Dart token files from ``design/tokens/tokens.json``.

Usage:
    python3 design/tokens/generate.py          # write all outputs
    python3 design/tokens/generate.py --check  # fail if outputs are stale

Outputs:
    design/tokens/tokens.css
    design/tokens/generated/lumora_tokens.dart
    lumora/mobile/lib/theme/lumora_tokens.dart
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

TOKENS_DIR = Path(__file__).resolve().parent
ROOT = TOKENS_DIR.parents[1]
TOKENS_JSON = TOKENS_DIR / "tokens.json"
CSS_OUT = TOKENS_DIR / "tokens.css"
DART_GENERATED = TOKENS_DIR / "generated" / "lumora_tokens.dart"
DART_MOBILE = ROOT / "lumora" / "mobile" / "lib" / "theme" / "lumora_tokens.dart"

_TYPE_FAMILY_ROLE_KEYS = {
    "title": "titleFamily",
    "body": "bodyFamily",
}
_HEX_COLOR = re.compile(r"^#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$")
_DART_IDENTIFIER = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
_LINEAR_GRADIENT_DIRECTIONS = {
    ("topCenter", "bottomCenter"): "to bottom",
    ("centerLeft", "centerRight"): "to right",
}


class TokenValidationError(ValueError):
    """Raised when tokens.json has a structure the generator cannot emit."""


def _fail(path: str, message: str) -> None:
    raise TokenValidationError(f"{path}: {message}")


def _expect_map(
    value: Any, path: str, required: tuple[str, ...] = ()
) -> dict[str, Any]:
    if not isinstance(value, dict):
        _fail(path, "expected an object")
    for key in required:
        if key not in value:
            _fail(path, f"missing required key {key!r}")
    return value


def _expect_list(value: Any, path: str) -> list[Any]:
    if not isinstance(value, list):
        _fail(path, "expected a list")
    return value


def _expect_string(value: Any, path: str) -> str:
    if not isinstance(value, str) or not value:
        _fail(path, "expected a non-empty string")
    return value


def _expect_identifier(value: Any, path: str) -> str:
    text = _expect_string(value, path)
    if not _DART_IDENTIFIER.fullmatch(text):
        _fail(path, f"expected a Dart identifier, got {text!r}")
    return text


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _expect_number(
    value: Any,
    path: str,
    minimum: float | None = None,
    maximum: float | None = None,
) -> int | float:
    if not _is_number(value):
        _fail(path, "expected a number")
    if minimum is not None and value < minimum:
        _fail(path, f"must be >= {minimum}")
    if maximum is not None and value > maximum:
        _fail(path, f"must be <= {maximum}")
    return value


def _expect_integer(value: Any, path: str, minimum: int | None = None) -> int:
    if not isinstance(value, int) or isinstance(value, bool):
        _fail(path, "expected an integer")
    if minimum is not None and value < minimum:
        _fail(path, f"must be >= {minimum}")
    return value


def _expect_positive_number(value: Any, path: str) -> int | float:
    number = _expect_number(value, path, minimum=0)
    if number <= 0:
        _fail(path, "must be > 0")
    return number


def _expect_color(value: Any, path: str) -> str:
    if not isinstance(value, str):
        _fail(path, f"expected a hex color, got {value!r}")
    if not _HEX_COLOR.fullmatch(value):
        _fail(path, f"expected #RRGGBB or #AARRGGBB, got {value!r}")
    return value


def _expect_font_weight(value: Any, path: str) -> int:
    weight = _expect_number(value, path, minimum=100, maximum=900)
    if not isinstance(weight, int) or weight % 100 != 0:
        _fail(path, "expected 100, 200, ..., or 900")
    return weight


def _expect_choice(value: Any, path: str, choices: set[str]) -> str:
    text = _expect_string(value, path)
    if text not in choices:
        _fail(path, f"expected one of {sorted(choices)!r}, got {text!r}")
    return text


def _validate_exact_keys(
    mapping: dict[str, Any], expected: set[str], path: str
) -> None:
    extra = mapping.keys() - expected
    if extra:
        _fail(path, f"unexpected keys {sorted(extra)!r}")


def _validate_number_map(
    value: Any, path: str, *, minimum: float | None = 0, positive: bool = False
) -> None:
    mapping = _expect_map(value, path)
    if not mapping:
        _fail(path, "expected at least one entry")
    for key, item in mapping.items():
        _expect_identifier(key, f"{path} key")
        if positive:
            _expect_positive_number(item, f"{path}.{key}")
        else:
            _expect_number(item, f"{path}.{key}", minimum=minimum)


def _validate_color_map(value: Any, path: str) -> None:
    mapping = _expect_map(value, path)
    if not mapping:
        _fail(path, "expected at least one entry")
    for key, item in mapping.items():
        _expect_identifier(key, f"{path} key")
        _expect_color(item, f"{path}.{key}")


def _validate_number_list(value: Any, path: str) -> None:
    values = _expect_list(value, path)
    if not values:
        _fail(path, "expected at least one value")
    for index, item in enumerate(values):
        _expect_number(item, f"{path}[{index}]", minimum=0)


def _validate_identifier_list(value: Any, path: str) -> None:
    values = _expect_list(value, path)
    if not values:
        _fail(path, "expected at least one value")
    for index, item in enumerate(values):
        _expect_identifier(item, f"{path}[{index}]")


def _validate_cubic(value: Any, path: str) -> None:
    values = _expect_list(value, path)
    if len(values) != 4:
        _fail(path, f"expected 4 cubic-bezier values, got {len(values)}")
    for index, item in enumerate(values):
        _expect_number(
            item,
            f"{path}[{index}]",
            minimum=0 if index in (0, 2) else None,
            maximum=1 if index in (0, 2) else None,
        )


def _validate_curve(value: Any, path: str) -> None:
    if isinstance(value, str):
        if value not in {"linear", "easeOut"}:
            _fail(path, f"unknown curve {value!r}")
        return
    _validate_cubic(value, path)


def _validate_gradients(gradients: Any) -> None:
    mapping = _expect_map(
        gradients, "mobile.gradients", ("orbGlow", "heroScrim", "brandBar")
    )
    for name, spec in mapping.items():
        _expect_identifier(name, "mobile.gradients key")
        path = f"mobile.gradients.{name}"
        spec = _expect_map(spec, path, ("type", "colors"))
        kind = _expect_string(spec["type"], f"{path}.type")
        if kind not in {"linear", "radial"}:
            _fail(f"{path}.type", f"unknown gradient type {kind!r}")
        colors = _expect_list(spec["colors"], f"{path}.colors")
        if len(colors) < 2:
            _fail(f"{path}.colors", "expected at least 2 colors")
        for index, color in enumerate(colors):
            _expect_color(color, f"{path}.colors[{index}]")

        if kind == "radial":
            if len(colors) != 2:
                _fail(
                    f"{path}.colors",
                    "radial gradients must have exactly 2 colors",
                )
            if "stops" in spec:
                _fail(f"{path}.stops", "radial gradients must not define stops")
            continue

        if "stops" not in spec:
            _fail(path, "missing required key 'stops'")
        stops = _expect_list(spec["stops"], f"{path}.stops")
        if len(stops) != len(colors):
            _fail(
                f"{path}.stops",
                f"expected {len(colors)} stops to match colors, got {len(stops)}",
            )
        previous: float | None = None
        for index, stop in enumerate(stops):
            value = _expect_number(
                stop, f"{path}.stops[{index}]", minimum=0, maximum=1
            )
            if previous is not None and value < previous:
                _fail(f"{path}.stops", "stops must be in ascending order")
            previous = value

        for key in ("begin", "end"):
            if key not in spec:
                _fail(path, f"missing required key {key!r}")
        begin = _expect_string(spec["begin"], f"{path}.begin")
        end = _expect_string(spec["end"], f"{path}.end")
        if (begin, end) not in _LINEAR_GRADIENT_DIRECTIONS:
            _fail(
                f"{path}.begin",
                f"unsupported linear direction {begin!r} to {end!r}",
            )


def _validate_type_scale(type_scale: Any) -> None:
    mapping = _expect_map(
        type_scale,
        "typeScale",
        ("fontFamilies", "titleFamily", "bodyFamily", "styles"),
    )
    families = _expect_map(mapping["fontFamilies"], "typeScale.fontFamilies")
    if not families:
        _fail("typeScale.fontFamilies", "expected at least one font family")
    for role, value in families.items():
        _expect_identifier(role, "typeScale.fontFamilies key")
        _expect_string(value, f"typeScale.fontFamilies.{role}")
    for key in ("titleFamily", "bodyFamily"):
        role = _expect_string(mapping[key], f"typeScale.{key}")
        if role not in families:
            _fail(
                f"typeScale.{key}",
                f"unknown font family role {role!r}",
            )

    styles = _expect_map(mapping["styles"], "typeScale.styles")
    if not styles:
        _fail("typeScale.styles", "expected at least one type style")
    for name, spec in styles.items():
        _expect_identifier(name, "typeScale.styles key")
        path = f"typeScale.styles.{name}"
        spec = _expect_map(
            spec,
            path,
            ("familyRole", "fontSize", "lineHeight", "fontWeight"),
        )
        _expect_choice(
            spec["familyRole"],
            f"{path}.familyRole",
            set(_TYPE_FAMILY_ROLE_KEYS),
        )
        _expect_positive_number(spec["fontSize"], f"{path}.fontSize")
        _expect_positive_number(spec["lineHeight"], f"{path}.lineHeight")
        _expect_font_weight(spec["fontWeight"], f"{path}.fontWeight")
        if "letterSpacing" in spec:
            _expect_number(spec["letterSpacing"], f"{path}.letterSpacing")


def _validate_desktop(desktop: Any) -> None:
    mapping = _expect_map(
        desktop,
        "desktop",
        (
            "textSizes",
            "spacing",
            "radius",
            "accentSoftAlpha",
            "surfaceLevels",
            "tokens",
        ),
    )
    _validate_number_map(
        mapping["textSizes"], "desktop.textSizes", positive=True
    )
    _validate_number_list(mapping["spacing"], "desktop.spacing")
    _validate_number_list(mapping["radius"], "desktop.radius")
    _expect_number(mapping["accentSoftAlpha"], "desktop.accentSoftAlpha", 0, 1)
    _validate_identifier_list(
        mapping["surfaceLevels"], "desktop.surfaceLevels"
    )
    palettes = _expect_map(
        mapping["tokens"], "desktop.tokens", ("dark", "light")
    )
    for theme_name, palette in palettes.items():
        _expect_identifier(theme_name, "desktop.tokens key")
        path = f"desktop.tokens.{theme_name}"
        palette = _expect_map(palette, path)
        if not palette:
            _fail(path, "expected at least one token")
        for key, value in palette.items():
            _expect_identifier(key, f"{path} key")
            if key.endswith("_alpha"):
                _expect_number(value, f"{path}.{key}", 0, 1)
            else:
                _expect_color(value, f"{path}.{key}")


def _validate_elevation(elevation: Any) -> None:
    mapping = _expect_map(
        elevation, "elevation", ("0", "1", "2", "player", "none")
    )

    zero_keys = {"shadow", "borderWidth", "borderColor"}
    zero = _expect_map(mapping["0"], "elevation.0", tuple(sorted(zero_keys)))
    _validate_exact_keys(zero, zero_keys, "elevation.0")
    _expect_choice(zero["shadow"], "elevation.0.shadow", {"none"})
    _expect_number(zero["borderWidth"], "elevation.0.borderWidth", minimum=0)
    _expect_color(zero["borderColor"], "elevation.0.borderColor")

    one_keys = {"surface", "borderWidth", "borderColor"}
    one = _expect_map(mapping["1"], "elevation.1", tuple(sorted(one_keys)))
    _validate_exact_keys(one, one_keys, "elevation.1")
    _expect_color(one["surface"], "elevation.1.surface")
    _expect_number(one["borderWidth"], "elevation.1.borderWidth", minimum=0)
    _expect_color(one["borderColor"], "elevation.1.borderColor")

    two_keys = {
        "shadowColor",
        "shadowOpacity",
        "blur",
        "offsetY",
        "borderWidth",
        "borderColor",
    }
    two = _expect_map(mapping["2"], "elevation.2", tuple(sorted(two_keys)))
    _validate_exact_keys(two, two_keys, "elevation.2")
    _expect_color(two["shadowColor"], "elevation.2.shadowColor")
    _expect_number(two["shadowOpacity"], "elevation.2.shadowOpacity", 0, 1)
    _expect_number(two["blur"], "elevation.2.blur", minimum=0)
    _expect_number(two["offsetY"], "elevation.2.offsetY")
    _expect_number(two["borderWidth"], "elevation.2.borderWidth", minimum=0)
    _expect_color(two["borderColor"], "elevation.2.borderColor")

    player_keys = {"surface", "borderWidth", "borderSide"}
    player = _expect_map(
        mapping["player"], "elevation.player", tuple(sorted(player_keys))
    )
    _validate_exact_keys(player, player_keys, "elevation.player")
    _expect_color(player["surface"], "elevation.player.surface")
    _expect_number(player["borderWidth"], "elevation.player.borderWidth", minimum=0)
    _expect_choice(player["borderSide"], "elevation.player.borderSide", {"right"})

    none_keys = {"shadow"}
    none = _expect_map(mapping["none"], "elevation.none", tuple(sorted(none_keys)))
    _validate_exact_keys(none, none_keys, "elevation.none")
    _expect_choice(none["shadow"], "elevation.none.shadow", {"none"})


def _validate_component_styles(styles: Any) -> None:
    mapping = _expect_map(styles, "styles", ("rating", "badge", "chip"))
    schema = {
        "rating": (
            {"starColor", "textColor"},
            {"fontSize", "fontWeight", "letterSpacing", "iconSize", "gap"},
        ),
        "badge": (
            {"background", "foreground", "border"},
            {
                "borderWidth",
                "fontSize",
                "fontWeight",
                "letterSpacing",
                "radius",
                "paddingHorizontal",
                "paddingVertical",
            },
        ),
        "chip": (
            {
                "background",
                "selectedBackground",
                "foreground",
                "selectedForeground",
                "border",
            },
            {
                "fontSize",
                "fontWeight",
                "letterSpacing",
                "radius",
                "height",
                "paddingHorizontal",
            },
        ),
    }
    positive_keys = {"fontSize", "iconSize", "height"}
    for style_name, (color_keys, number_keys) in schema.items():
        path = f"styles.{style_name}"
        spec = _expect_map(mapping[style_name], path)
        expected = color_keys | number_keys
        missing = expected - spec.keys()
        if missing:
            _fail(path, f"missing required keys {sorted(missing)!r}")
        _validate_exact_keys(spec, expected, path)
        for key in sorted(color_keys):
            _expect_color(spec[key], f"{path}.{key}")
        for key in sorted(number_keys):
            item_path = f"{path}.{key}"
            if key == "fontWeight":
                _expect_font_weight(spec[key], item_path)
            elif key == "letterSpacing":
                _expect_number(spec[key], item_path)
            elif key in positive_keys:
                _expect_positive_number(spec[key], item_path)
            else:
                _expect_number(spec[key], item_path, minimum=0)


def validate_tokens(tokens: Any) -> None:
    root = _expect_map(
        tokens,
        "tokens",
        (
            "mobile",
            "typeScale",
            "desktop",
            "elevation",
            "ambientGlow",
            "motion",
            "styles",
        ),
    )

    mobile = _expect_map(
        root["mobile"],
        "mobile",
        (
            "spacing",
            "layout",
            "radius",
            "surfaces",
            "purple",
            "ink",
            "status",
            "gradients",
            "motion",
        ),
    )
    for section in ("spacing", "layout", "radius"):
        _validate_number_map(mobile[section], f"mobile.{section}")
    for section in ("surfaces", "purple", "ink", "status"):
        _validate_color_map(mobile[section], f"mobile.{section}")
    _validate_gradients(mobile["gradients"])
    mobile_motion = _expect_map(
        mobile["motion"], "mobile.motion", ("durations", "curves")
    )
    durations = _expect_map(mobile_motion["durations"], "mobile.motion.durations")
    for name, duration in durations.items():
        _expect_identifier(name, "mobile.motion.durations key")
        _expect_integer(duration, f"mobile.motion.durations.{name}", minimum=0)
    curves = _expect_map(mobile_motion["curves"], "mobile.motion.curves")
    for name, curve in curves.items():
        _expect_identifier(name, "mobile.motion.curves key")
        _validate_curve(curve, f"mobile.motion.curves.{name}")
    for name in ("instant", "standard", "enter", "exit", "imageFade"):
        if name not in curves:
            _fail("mobile.motion.curves", f"missing required key {name!r}")

    _validate_type_scale(root["typeScale"])
    _validate_desktop(root["desktop"])
    _validate_elevation(root["elevation"])

    glow = _expect_map(
        root["ambientGlow"], "ambientGlow", ("color", "strength", "radiusRatio")
    )
    _expect_color(glow["color"], "ambientGlow.color")
    _expect_number(glow["strength"], "ambientGlow.strength", 0, 1)
    _expect_number(glow["radiusRatio"], "ambientGlow.radiusRatio", 0, 1)

    motion = _expect_map(
        root["motion"], "motion", ("fast", "base", "slow", "easeOut")
    )
    for name in ("fast", "base", "slow"):
        step = _expect_map(motion[name], f"motion.{name}", ("durationMs",))
        _expect_integer(step["durationMs"], f"motion.{name}.durationMs", minimum=0)
    ease = _expect_map(motion["easeOut"], "motion.easeOut", ("cubic",))
    _validate_cubic(ease["cubic"], "motion.easeOut.cubic")

    _validate_component_styles(root["styles"])


def type_family_role(type_scale: dict[str, Any], spec: dict[str, Any]) -> str:
    key = _TYPE_FAMILY_ROLE_KEYS[spec["familyRole"]]
    return type_scale[key]


def load_tokens() -> dict[str, Any]:
    try:
        tokens = json.loads(TOKENS_JSON.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise TokenValidationError(f"tokens.json: invalid JSON: {error}") from error
    validate_tokens(tokens)
    return tokens


def dart_num(value: Any) -> str:
    if isinstance(value, bool):
        raise TypeError(f"not a number: {value!r}")
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        if value.is_integer():
            return str(int(value))
        return repr(value)
    raise TypeError(f"not a number: {value!r}")


def dart_float(value: Any) -> str:
    """A Dart double literal that always shows a decimal point."""
    if isinstance(value, int):
        return f"{value}.0"
    if isinstance(value, float):
        if value.is_integer():
            return f"{int(value)}.0"
        return repr(value)
    raise TypeError(f"not a number: {value!r}")


def dart_color(hex_value: str) -> str:
    text = hex_value.strip().lstrip("#").upper()
    if len(text) == 6:
        return f"Color(0xFF{text})"
    if len(text) == 8:
        return f"Color(0x{text})"
    raise ValueError(f"not a hex colour: {hex_value!r}")


def dart_weight(weight: int) -> str:
    return f"FontWeight.w{weight}"


def dart_curve(curve: Any) -> str:
    if curve == "linear":
        return "Curves.linear"
    if curve == "easeOut":
        return "Curves.easeOut"
    if isinstance(curve, list) and len(curve) == 4:
        values = ", ".join(dart_float(value) for value in curve)
        return f"Cubic({values})"
    raise ValueError(f"unknown curve: {curve!r}")


def dart_duration(ms: int) -> str:
    if ms == 0:
        return "Duration.zero"
    return f"Duration(milliseconds: {ms})"


def dart_gradient(name: str, spec: dict[str, Any], purple_map: dict[str, str]) -> str:
    def colors() -> str:
        items = []
        for colour in spec["colors"]:
            purple = purple_map.get(colour.upper())
            if purple is not None:
                items.append(f"LumoraPurple.{purple}")
            else:
                items.append(dart_color(colour))
        return ", ".join(items)

    if spec["type"] == "radial":
        return (
            "  static const RadialGradient "
            f"{name} = RadialGradient(\n"
            f"    colors: <Color>[{colors()}],\n"
            "  );"
        )
    stops = ", ".join(dart_num(stop) for stop in spec["stops"])
    begin = spec["begin"]
    end = spec["end"]
    return (
        "  static const LinearGradient "
        f"{name} = LinearGradient(\n"
        f"    begin: Alignment.{begin},\n"
        f"    end: Alignment.{end},\n"
        f"    stops: <double>[{stops}],\n"
        "    colors: <Color>[\n"
        + "".join(
            (
                f"      LumoraPurple.{purple_map[colour.upper()]},\n"
                if colour.upper() in purple_map
                else f"      {dart_color(colour)},\n"
            )
            for colour in spec["colors"]
        )
        + "    ],\n"
        "  );"
    )


def generate_dart(tokens: dict[str, Any]) -> str:
    mobile = tokens["mobile"]
    type_scale = tokens["typeScale"]
    elevation = tokens["elevation"]
    glow = tokens["ambientGlow"]
    motion = tokens["motion"]
    styles = tokens["styles"]

    purple_map = {
        colour.upper(): name for name, colour in mobile["purple"].items()
    }

    out: list[str] = []
    out.append("// GENERATED FILE - do not edit by hand.")
    out.append("// Run `python3 design/tokens/generate.py` after editing")
    out.append("// `design/tokens/tokens.json`.")
    out.append("import 'package:flutter/material.dart';")
    out.append("")

    # LumoraSpace
    out.append("/// Spacing scale from `lgl/theme.py` (`SPACE`): 4, 8, 16, 24, 32, 48.")
    out.append("///")
    out.append("/// Use these constants instead of magic numbers so the phone layout keeps the")
    out.append("/// desktop app's rhythm.")
    out.append("abstract final class LumoraSpace {")
    for name, value in mobile["spacing"].items():
        out.append(f"  static const double {name} = {dart_num(value)};")
    out.append("}")
    out.append("")

    # LumoraLayout
    out.append("/// Layout-only spacing values that sit outside the PC scale")
    out.append("/// (`docs/mobile-design-system.md` section 2.6).")
    out.append("abstract final class LumoraLayout {")
    for name, value in mobile["layout"].items():
        out.append(f"  static const double {name} = {dart_num(value)};")
    out.append("}")
    out.append("")

    # LumoraRadius
    out.append("/// Radii from `lgl/theme.py` (`RADIUS`): cards/buttons, dialogs, pills,")
    out.append("/// plus the Eclipse card/sheet/handle radii.")
    out.append("abstract final class LumoraRadius {")
    for name, value in mobile["radius"].items():
        out.append(f"  static const double {name} = {dart_num(value)};")
    out.append("}")
    out.append("")

    # LumoraSurface
    out.append("/// Eclipse dark surfaces (`docs/mobile-design-system.md` section 2.1).")
    out.append("abstract final class LumoraSurface {")
    for name, value in mobile["surfaces"].items():
        out.append(f"  static const Color {name} = {dart_color(value)};")
    out.append("}")
    out.append("")

    # LumoraPurple
    out.append("/// Purple accent ramp from the Eclipse logo (`section 2.2`).")
    out.append("abstract final class LumoraPurple {")
    for name, value in mobile["purple"].items():
        out.append(f"  static const Color {name} = {dart_color(value)};")
    out.append("}")
    out.append("")

    # LumoraInk
    out.append("/// Text inks for the dark theme (`section 2.5`).")
    out.append("abstract final class LumoraInk {")
    for name, value in mobile["ink"].items():
        out.append(f"  static const Color {name} = {dart_color(value)};")
    out.append("}")
    out.append("")

    # LumoraStatus
    out.append("/// Status and semantic colours (`section 2.3`).")
    out.append("abstract final class LumoraStatus {")
    for name, value in mobile["status"].items():
        out.append(f"  static const Color {name} = {dart_color(value)};")
    out.append("}")
    out.append("")

    # LumoraGradients
    out.append("/// Gradients and where each is allowed (`section 2.4`).")
    out.append("abstract final class LumoraGradients {")
    out.append("  /// Radial orb glow: `#A78BFA` at 22 % to transparent.")
    out.append(dart_gradient("orbGlow", mobile["gradients"]["orbGlow"], purple_map))
    out.append("")
    out.append("  /// Top-to-bottom hero scrim over darkened artwork.")
    out.append(
        dart_gradient("heroScrim", mobile["gradients"]["heroScrim"], purple_map)
    )
    out.append("")
    out.append("  /// Slim brand accent line / active-tab indicator only.")
    out.append(
        dart_gradient("brandBar", mobile["gradients"]["brandBar"], purple_map)
    )
    out.append("}")
    out.append("")

    # LumoraMotion
    out.append("/// Motion durations and curves (`section 2.9`).")
    out.append("abstract final class LumoraMotion {")
    durations = mobile["motion"]["durations"]
    for name, value in durations.items():
        out.append(
            f"  static const Duration {name} = {dart_duration(value)};"
        )
    out.append("")
    curves = mobile["motion"]["curves"]
    for name in ("instant", "standard", "enter", "exit", "imageFade"):
        curve_name = f"{name}Curve"
        out.append(f"  static const Curve {curve_name} = {dart_curve(curves[name])};")
    out.append("}")
    out.append("")

    # LumoraTypeFace
    out.append("/// Typeface roles from `docs/redesign/CONTRACT.md`.")
    out.append("///")
    out.append("/// [LumoraType] uses [display] for the title family role and [body] for")
    out.append("/// the body family role. No font package or font asset is added.")
    out.append("abstract final class LumoraTypeFace {")
    for name, value in type_scale["fontFamilies"].items():
        out.append(f"  static const String {name} = '{value}';")
    out.append("}")
    out.append("")

    # LumoraType
    out.append("/// Typography scale (`section 2.5`). Colours are applied by the theme.")
    out.append("///")
    out.append("/// Styles use [LumoraTypeFace.display] or [LumoraTypeFace.body] from their")
    out.append("/// `familyRole` token. No font package: platform families are used.")
    out.append("abstract final class LumoraType {")
    for name, spec in type_scale["styles"].items():
        family_role = type_family_role(type_scale, spec)
        out.append("  static const TextStyle " + name + " = TextStyle(")
        out.append(f"    fontFamily: LumoraTypeFace.{family_role},")
        out.append(f"    fontSize: {dart_num(spec['fontSize'])},")
        out.append(
            f"    height: {dart_num(spec['lineHeight'])} / "
            f"{dart_num(spec['fontSize'])},"
        )
        out.append(f"    fontWeight: {dart_weight(spec['fontWeight'])},")
        if spec.get("letterSpacing", 0) != 0:
            out.append(
                f"    letterSpacing: {dart_num(spec['letterSpacing'])},"
            )
        out.append("  );")
        out.append("")
    out.pop()  # no blank line before closing brace
    out.append("}")
    out.append("")

    # Contract additions.
    out.append("/// Cross-platform motion tokens from `docs/redesign/CONTRACT.md`.")
    out.append("///")
    out.append("/// [LumoraMotion] keeps the existing mobile Eclipse durations; these are")
    out.append("/// the shared redesign motion scale.")
    out.append("abstract final class LumoraSharedMotion {")
    out.append(
        "  static const Duration fast = "
        f"{dart_duration(motion['fast']['durationMs'])};"
    )
    out.append(
        "  static const Duration base = "
        f"{dart_duration(motion['base']['durationMs'])};"
    )
    out.append(
        "  static const Duration slow = "
        f"{dart_duration(motion['slow']['durationMs'])};"
    )
    out.append(f"  static const Cubic easeOut = {dart_curve(motion['easeOut']['cubic'])};")
    out.append("}")
    out.append("")

    out.append("/// Elevation steps from `docs/mobile-design-system.md` section 2.8.")
    out.append("abstract final class LumoraElevation {")
    out.append(
        "  static const double borderWidth = "
        f"{dart_num(elevation['0']['borderWidth'])};"
    )
    out.append(
        "  static const Color borderColor = "
        f"{dart_color(elevation['0']['borderColor'])};"
    )
    out.append(
        "  static const Color level1Surface = "
        f"{dart_color(elevation['1']['surface'])};"
    )
    out.append(
        "  static const Color level2ShadowColor = "
        f"{dart_color(elevation['2']['shadowColor'])};"
    )
    out.append(
        "  static const double level2ShadowOpacity = "
        f"{dart_num(elevation['2']['shadowOpacity'])};"
    )
    out.append(
        "  static const double level2Blur = "
        f"{dart_num(elevation['2']['blur'])};"
    )
    out.append(
        "  static const double level2OffsetY = "
        f"{dart_num(elevation['2']['offsetY'])};"
    )
    out.append(
        "  static const Color playerBackground = "
        f"{dart_color(elevation['player']['surface'])};"
    )
    out.append(
        "  static const double playerBorderWidth = "
        f"{dart_num(elevation['player']['borderWidth'])};"
    )
    out.append("}")
    out.append("")

    out.append("/// Ambient-glow strength from `docs/redesign/CONTRACT.md`.")
    out.append("abstract final class LumoraAmbientGlow {")
    out.append(f"  static const Color color = {dart_color(glow['color'])};")
    out.append(f"  static const double strength = {dart_num(glow['strength'])};")
    out.append(
        f"  static const double radiusRatio = {dart_num(glow['radiusRatio'])};"
    )
    out.append("}")
    out.append("")

    def emit_style(class_name: str, doc: str, spec: dict[str, Any], colour_keys: set[str]) -> None:
        out.append(doc)
        out.append(f"abstract final class {class_name} {{")
        for key, value in spec.items():
            if key in colour_keys:
                out.append(f"  static const Color {key} = {dart_color(value)};")
            elif key == "fontWeight":
                out.append(f"  static const FontWeight {key} = {dart_weight(value)};")
            else:
                out.append(f"  static const double {key} = {dart_num(value)};")
        out.append("}")
        out.append("")

    emit_style(
        "LumoraRatingStyle",
        "/// Rating style from `docs/redesign/CONTRACT.md`.",
        styles["rating"],
        {"starColor", "textColor"},
    )
    emit_style(
        "LumoraBadgeStyle",
        "/// Badge style from `docs/redesign/CONTRACT.md`.",
        styles["badge"],
        {"background", "foreground", "border"},
    )
    emit_style(
        "LumoraChipStyle",
        "/// Chip style from `docs/redesign/CONTRACT.md`.",
        styles["chip"],
        {
            "background",
            "selectedBackground",
            "foreground",
            "selectedForeground",
            "border",
        },
    )

    while out and out[-1] == "":
        out.pop()
    return "\n".join(out) + "\n"


def css_color(value: str) -> str:
    text = value.strip().lstrip("#")
    if len(text) == 6:
        return f"#{text.upper()}"
    if len(text) == 8:
        alpha = int(text[0:2], 16) / 255
        red = int(text[2:4], 16)
        green = int(text[4:6], 16)
        blue = int(text[6:8], 16)
        alpha_text = f"{alpha:.3f}".rstrip("0").rstrip(".")
        return f"rgba({red}, {green}, {blue}, {alpha_text})"
    raise ValueError(f"not a hex colour: {value!r}")


def css_gradient(spec: dict[str, Any]) -> str:
    colors = [css_color(colour) for colour in spec["colors"]]
    if spec["type"] == "radial":
        return f"radial-gradient(circle, {colors[0]} 0%, {colors[-1]} 100%)"
    direction = _LINEAR_GRADIENT_DIRECTIONS[(spec["begin"], spec["end"])]
    parts = []
    for colour, stop in zip(colors, spec["stops"]):
        parts.append(f"{colour} {dart_num(round(stop * 100, 4))}%")
    return f"linear-gradient({direction}, {', '.join(parts)})"


def generate_css(tokens: dict[str, Any]) -> str:
    mobile = tokens["mobile"]
    type_scale = tokens["typeScale"]
    desktop = tokens["desktop"]
    elevation = tokens["elevation"]
    glow = tokens["ambientGlow"]
    motion = tokens["motion"]
    styles = tokens["styles"]

    lines: list[str] = []
    lines.append("/* GENERATED FILE - do not edit by hand. */")
    lines.append("/* Run `python3 design/tokens/generate.py` after editing")
    lines.append("   `design/tokens/tokens.json`. */")
    lines.append(":root {")

    lines.append("  /* Spacing (LumoraSpace) */")
    for name, value in mobile["spacing"].items():
        lines.append(f"  --lumora-space-{name}: {dart_num(value)}px;")
    lines.append("  /* Layout spacing (LumoraLayout) */")
    for name, value in mobile["layout"].items():
        lines.append(f"  --lumora-layout-{name}: {dart_num(value)}px;")
    lines.append("  /* Radius (LumoraRadius) */")
    for name, value in mobile["radius"].items():
        lines.append(f"  --lumora-radius-{name}: {dart_num(value)}px;")

    lines.append("  /* Surfaces (LumoraSurface) */")
    for name, value in mobile["surfaces"].items():
        css_name = "".join(
            f"-{char.lower()}" if char.isupper() else char for char in name
        )
        lines.append(f"  --lumora-surface-{css_name}: {css_color(value)};")

    lines.append("  /* Purple ramp (LumoraPurple) */")
    for name, value in mobile["purple"].items():
        css_name = name.replace("purple", "")
        lines.append(f"  --lumora-purple-{css_name}: {css_color(value)};")

    lines.append("  /* Ink (LumoraInk) */")
    for name, value in mobile["ink"].items():
        lines.append(f"  --lumora-ink-{name}: {css_color(value)};")

    lines.append("  /* Status (LumoraStatus) */")
    for name, value in mobile["status"].items():
        css_name = "".join(
            f"-{char.lower()}" if char.isupper() else char for char in name
        )
        lines.append(f"  --lumora-status-{css_name}: {css_color(value)};")

    lines.append("  /* Gradients (LumoraGradients) */")
    for name, spec in mobile["gradients"].items():
        css_name = "".join(
            f"-{char.lower()}" if char.isupper() else char for char in name
        )
        lines.append(
            f"  --lumora-gradient-{css_name}: {css_gradient(spec)};"
        )

    lines.append("  /* Mobile motion (LumoraMotion) */")
    for name, value in mobile["motion"]["durations"].items():
        css_name = "".join(
            f"-{char.lower()}" if char.isupper() else char for char in name
        )
        lines.append(f"  --lumora-mobile-duration-{css_name}: {value}ms;")
    for name, value in mobile["motion"]["curves"].items():
        css_name = "".join(
            f"-{char.lower()}" if char.isupper() else char for char in name
        )
        if isinstance(value, list):
            values = ", ".join(dart_float(item) for item in value)
            css_value = f"cubic-bezier({values})"
        else:
            css_value = {"linear": "linear", "easeOut": "ease-out"}[value]
        lines.append(f"  --lumora-mobile-curve-{css_name}: {css_value};")

    lines.append("  /* Type scale (LumoraType) */")
    for name, value in type_scale["fontFamilies"].items():
        lines.append(f"  --lumora-font-{name}: {value};")
    for name, spec in type_scale["styles"].items():
        family_role = type_family_role(type_scale, spec)
        lines.append(
            f"  --lumora-type-{name}-font-family: "
            f"var(--lumora-font-{family_role});"
        )
        lines.append(
            f"  --lumora-type-{name}-size: {dart_num(spec['fontSize'])}px;"
        )
        lines.append(
            f"  --lumora-type-{name}-line-height: {dart_num(spec['lineHeight'])}px;"
        )
        lines.append(
            f"  --lumora-type-{name}-weight: {dart_num(spec['fontWeight'])};"
        )
        lines.append(
            f"  --lumora-type-{name}-letter-spacing: "
            f"{dart_num(spec.get('letterSpacing', 0))}px;"
        )

    lines.append("  /* Shared motion (CONTRACT.md) */")
    for name in ("fast", "base", "slow"):
        lines.append(
            f"  --lumora-motion-{name}: {motion[name]['durationMs']}ms;"
        )
    ease = ", ".join(dart_float(item) for item in motion["easeOut"]["cubic"])
    lines.append(f"  --lumora-motion-ease-out: cubic-bezier({ease});")

    lines.append("  /* Elevation (CONTRACT.md) */")
    zero = elevation["0"]
    lines.append("  --lumora-elevation-0-shadow: none;")
    lines.append(
        "  --lumora-elevation-0-border: "
        f"{dart_num(zero['borderWidth'])}px solid {css_color(zero['borderColor'])};"
    )
    one = elevation["1"]
    lines.append(
        f"  --lumora-elevation-1-surface: {css_color(one['surface'])};"
    )
    lines.append(
        "  --lumora-elevation-1-border: "
        f"{dart_num(one['borderWidth'])}px solid {css_color(one['borderColor'])};"
    )
    two = elevation["2"]
    lines.append(
        "  --lumora-elevation-2-shadow: "
        f"0 {dart_num(two['offsetY'])}px {dart_num(two['blur'])}px "
        f"rgba(0, 0, 0, {dart_num(two['shadowOpacity'])});"
    )
    lines.append(
        "  --lumora-elevation-2-border: "
        f"{dart_num(two['borderWidth'])}px solid {css_color(two['borderColor'])};"
    )
    player = elevation["player"]
    lines.append(
        f"  --lumora-elevation-player-surface: {css_color(player['surface'])};"
    )
    lines.append(
        "  --lumora-elevation-player-border-right: "
        f"{dart_num(player['borderWidth'])}px solid {css_color(zero['borderColor'])};"
    )
    lines.append("  --lumora-elevation-none-shadow: none;")

    lines.append("  /* Ambient glow (CONTRACT.md) */")
    lines.append(f"  --lumora-ambient-glow-color: {css_color(glow['color'])};")
    lines.append(f"  --lumora-ambient-glow-strength: {dart_num(glow['strength'])};")
    lines.append(
        f"  --lumora-ambient-glow-radius-ratio: {dart_num(glow['radiusRatio'])};"
    )

    lines.append("  /* Component styles (CONTRACT.md) */")
    for style_name, spec in styles.items():
        for key, value in spec.items():
            if key in {
                "starColor",
                "textColor",
                "background",
                "selectedBackground",
                "foreground",
                "selectedForeground",
                "border",
            }:
                css_value = css_color(value)
            elif key in {
                "fontSize",
                "letterSpacing",
                "iconSize",
                "gap",
                "borderWidth",
                "radius",
                "paddingHorizontal",
                "paddingVertical",
                "height",
            }:
                css_value = f"{dart_num(value)}px"
            else:
                css_value = dart_num(value)
            css_key = "".join(
                f"-{char.lower()}" if char.isupper() else char for char in key
            )
            lines.append(
                f"  --lumora-{style_name}-{css_key}: {css_value};"
            )

    lines.append("  /* Desktop tokens (lgl/design_tokens.py) */")
    for name, value in desktop["textSizes"].items():
        lines.append(f"  --lumora-desktop-text-{name}: {dart_num(value)}px;")
    for index, value in enumerate(desktop["spacing"]):
        lines.append(f"  --lumora-desktop-spacing-{index}: {dart_num(value)}px;")
    for index, value in enumerate(desktop["radius"]):
        lines.append(f"  --lumora-desktop-radius-{index}: {dart_num(value)}px;")
    lines.append(
        f"  --lumora-desktop-accent-soft-alpha: {dart_num(desktop['accentSoftAlpha'])};"
    )
    for name in desktop["surfaceLevels"]:
        lines.append(f"  --lumora-desktop-surface-level-{name}: {name};")
    for theme_name, palette in desktop["tokens"].items():
        for name, value in palette.items():
            css_name = name.replace("_", "-")
            if theme_name:
                prefix = f"--lumora-desktop-{theme_name}-{css_name}"
            else:
                prefix = f"--lumora-desktop-{css_name}"
            if isinstance(value, str):
                css_value = value if value.startswith("#") else value
            else:
                css_value = dart_num(value)
            lines.append(f"  {prefix}: {css_value};")

    lines.append("}")
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="fail if any generated output is out of date",
    )
    args = parser.parse_args(argv)

    try:
        tokens = load_tokens()
    except (OSError, TokenValidationError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    outputs = {
        CSS_OUT: generate_css(tokens),
        DART_GENERATED: generate_dart(tokens),
        DART_MOBILE: generate_dart(tokens),
    }

    stale: list[Path] = []
    for path, content in outputs.items():
        current = path.read_text(encoding="utf-8") if path.exists() else None
        if current != content:
            stale.append(path)
            if not args.check:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content, encoding="utf-8")

    if args.check:
        if stale:
            for path in stale:
                print(f"stale: {path.relative_to(ROOT)}")
            return 1
        print("tokens are up to date")
        return 0

    for path in outputs:
        print(f"wrote: {path.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
