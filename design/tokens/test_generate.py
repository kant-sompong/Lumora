"""Repeatable tests for design/tokens/generate.py validation."""

from __future__ import annotations

import copy
import importlib.util
import unittest
from pathlib import Path

GENERATE_PATH = Path(__file__).with_name("generate.py")


def load_generator():
    spec = importlib.util.spec_from_file_location(
        "lumora_token_generate", GENERATE_PATH
    )
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load {GENERATE_PATH}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class ValidateTokensTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.module = load_generator()
        cls.tokens = cls.module.load_tokens()

    def assert_invalid(self, tokens: dict, expected: str) -> None:
        with self.assertRaises(self.module.TokenValidationError) as context:
            self.module.validate_tokens(tokens)
        self.assertIn(expected, str(context.exception))


    def test_mobile_motion_duration_must_be_integer(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        name = next(iter(tokens["mobile"]["motion"]["durations"]))
        tokens["mobile"]["motion"]["durations"][name] = 120.5
        self.assert_invalid(
            tokens, f"mobile.motion.durations.{name}: expected an integer"
        )

    def test_mobile_motion_duration_rejects_boolean(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        name = next(iter(tokens["mobile"]["motion"]["durations"]))
        tokens["mobile"]["motion"]["durations"][name] = True
        self.assert_invalid(
            tokens, f"mobile.motion.durations.{name}: expected an integer"
        )

    def test_shared_motion_duration_must_be_integer(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["motion"]["fast"]["durationMs"] = 120.5
        self.assert_invalid(
            tokens, "motion.fast.durationMs: expected an integer"
        )

    def test_shared_motion_duration_rejects_boolean(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["motion"]["fast"]["durationMs"] = True
        self.assert_invalid(
            tokens, "motion.fast.durationMs: expected an integer"
        )

    def test_valid_tokens_pass(self) -> None:
        self.module.validate_tokens(self.tokens)

    def test_unknown_family_role(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["typeScale"]["styles"]["display"]["familyRole"] = "heading"
        self.assert_invalid(
            tokens,
            "typeScale.styles.display.familyRole: "
            "expected one of ['body', 'title'], got 'heading'",
        )

    def test_missing_family_role(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        del tokens["typeScale"]["styles"]["display"]["familyRole"]
        self.assert_invalid(
            tokens,
            "typeScale.styles.display: missing required key 'familyRole'",
        )

    def test_bad_desktop_text_size(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["textSizes"]["body"] = "large"
        self.assert_invalid(
            tokens, "desktop.textSizes.body: expected a number"
        )

    def test_non_positive_desktop_text_size(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["textSizes"]["body"] = 0
        self.assert_invalid(tokens, "desktop.textSizes.body: must be > 0")

    def test_bad_desktop_spacing(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["spacing"][1] = "8"
        self.assert_invalid(
            tokens, "desktop.spacing[1]: expected a number"
        )

    def test_negative_desktop_radius(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["radius"][0] = -1
        self.assert_invalid(tokens, "desktop.radius[0]: must be >= 0")

    def test_bad_desktop_surface_level(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["surfaceLevels"][1] = 4
        self.assert_invalid(
            tokens,
            "desktop.surfaceLevels[1]: expected a non-empty string",
        )

    def test_desktop_alpha_must_be_numeric(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["tokens"]["dark"]["accent_soft_alpha"] = "#123456"
        self.assert_invalid(
            tokens,
            "desktop.tokens.dark.accent_soft_alpha: expected a number",
        )

    def test_desktop_alpha_must_be_in_range(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["tokens"]["dark"]["accent_soft_alpha"] = 1.1
        self.assert_invalid(
            tokens,
            "desktop.tokens.dark.accent_soft_alpha: must be <= 1",
        )

    def test_desktop_color_must_be_hex(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["tokens"]["dark"]["bg"] = 123
        self.assert_invalid(
            tokens,
            "desktop.tokens.dark.bg: expected a hex color, got 123",
        )

    def test_desktop_color_must_be_valid_hex(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["desktop"]["tokens"]["dark"]["accent"] = "purple"
        self.assert_invalid(
            tokens,
            "desktop.tokens.dark.accent: "
            "expected #RRGGBB or #AARRGGBB, got 'purple'",
        )

    def test_bad_elevation_blur(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["elevation"]["2"]["blur"] = "soft"
        self.assert_invalid(
            tokens, "elevation.2.blur: expected a number"
        )

    def test_unsupported_elevation_border_side(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["elevation"]["player"]["borderSide"] = "left"
        self.assert_invalid(
            tokens,
            "elevation.player.borderSide: expected one of ['right'], got 'left'",
        )

    def test_elevation_rejects_extra_key(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["elevation"]["0"]["extra"] = 1
        self.assert_invalid(
            tokens, "elevation.0: unexpected keys ['extra']"
        )

    def test_bad_rating_icon_size(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["styles"]["rating"]["iconSize"] = "14"
        self.assert_invalid(
            tokens, "styles.rating.iconSize: expected a number"
        )

    def test_negative_badge_padding(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["styles"]["badge"]["paddingHorizontal"] = -1
        self.assert_invalid(
            tokens, "styles.badge.paddingHorizontal: must be >= 0"
        )

    def test_bad_chip_height(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["styles"]["chip"]["height"] = "32"
        self.assert_invalid(
            tokens, "styles.chip.height: expected a number"
        )

    def test_extra_chip_key(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["styles"]["chip"]["unknown"] = 1
        self.assert_invalid(
            tokens, "styles.chip: unexpected keys ['unknown']"
        )

    def test_linear_gradient_stop_count(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["mobile"]["gradients"]["heroScrim"]["stops"].pop()
        self.assert_invalid(
            tokens,
            "mobile.gradients.heroScrim.stops: "
            "expected 4 stops to match colors, got 3",
        )

    def test_radial_gradient_rejects_stops(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        tokens["mobile"]["gradients"]["orbGlow"]["stops"] = [0, 1]
        self.assert_invalid(
            tokens,
            "mobile.gradients.orbGlow.stops: "
            "radial gradients must not define stops",
        )

    def test_missing_top_level_section(self) -> None:
        tokens = copy.deepcopy(self.tokens)
        del tokens["styles"]
        self.assert_invalid(
            tokens, "tokens: missing required key 'styles'"
        )


if __name__ == "__main__":
    unittest.main()
