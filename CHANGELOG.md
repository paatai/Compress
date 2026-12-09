# Changelog

## 1.0.1 (2026-12-09)

Bug fixes for damaged or unusual JPEGs. Output on files that 1.0.0 handled correctly is unchanged,
and every valid `.komla` file written by 1.0.0 still decodes.

- **Strong JPEG mode: out-of-bounds index when the DC prediction is clamped** (fixes
  [#4](https://github.com/paatai/Compress/issues/4)). Extreme DC extrapolations could push the
  sign context past the end of its table (a heap read and write in release builds, a crash on
  the reported file). The prediction is now clamped to the range its rounding can represent.
- **Escape overflow for magnitudes of 2^15 or more** (fixes
  [#5](https://github.com/paatai/Compress/issues/5)). A DC residual too large for the escape
  code produced a `.komla` file that could not be decoded. Such values are now detected in every
  JPEG mode, and the file is stored as it is.
- **`compress` checks its own output:** it decodes the `.komla` it made before writing it, and
  if that does not restore the input byte for byte, it stores the input as it is instead.
- **Regression tests** for both issues, with the reporter's two files.

Thanks to Franco Corbelli for the report.

## 1.0.0 (2026-11-28)

First release.
