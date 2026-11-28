Komla is a lossless image compressor and a lossless JPEG recompressor. A `.komla` file restores
the exact pixels of a PNG or BMP, or the exact original JPEG file, byte for byte; every
`.komla` file carries a checksum that is verified on restore.

**JPEG: two models.** Results on a held-out set of 66 JPEGs (317.5 MB), drawn at random,
frozen before development and run once after the code was frozen:

| | Komla fast (`--fast`) | Komla strong (`--strong`) |
|---|---|---|
| Smaller than the JPEGs | 21.44% | 24.73% |
| Compress / decompress, one thread | 13.37 / 17.18 MB/s | 8.04 / 8.82 MB/s |
| Compress / decompress, eight cores | 43.40 / 68.17 MB/s | 29.45 / 37.60 MB/s |
| Peak memory, one thread (compress / decompress) | 43 / 7 MiB | 55 / 12 MiB |

On the same files paq8px saves 23.00%, Lepton (Rust port) 21.05%, packJPG 20.92%, brunsli
20.29% and JPEG XL 18.26%. paq8px stays ahead on baseline JPEGs (27.79% against 25.40% for
Komla strong) but has no model for progressive ones. Without a flag, `komla compress photo.jpg`
uses a third mode, Komla maximum: an older model about twenty times slower than Komla strong,
measured only on an earlier test set (24.11% there, against 23.11% for Komla strong and 20.20%
for Komla fast). PNG and BMP have a single model. Full results:
https://github.com/paatai/Compress/blob/main/bench/results/JPEG_SPEED_REPORT.md

**Run it.** Download the archive for your system below, unpack it and run `komla` from the
unpacked folder:

```
tar -xzf komla-VERSION-<target>.tar.gz        # Windows: unzip komla-VERSION-x86_64-pc-windows-msvc.zip
cd komla-VERSION-<target>
./komla compress --fast photo.jpg              # or --strong; writes photo.jpg.komla
./komla decompress photo.jpg.komla             # restores photo.jpg byte for byte
./komla compress image.png                     # PNG and BMP
./komla decompress image.png.komla
```

- **macOS:** the binaries are not signed or notarized. If macOS blocks `komla`, run
  `xattr -d com.apple.quarantine komla` once, or allow it under System Settings > Privacy &
  Security.
- **Linux:** x86-64 with glibc 2.34 or newer (Ubuntu 22.04, Debian 12, RHEL 9 and later).
- **Windows:** x86-64, `komla.exe` from a terminal.
- **No install:** the web app runs the same codec in your browser, and nothing is uploaded:
  https://paatai.github.io/Compress/

**Checked.** Every binary was built and tested on its own platform (the Intel macOS binary
under Rosetta 2). Every test JPEG was round-tripped in the fast, strong and maximum modes,
restored with one thread and with four, plus a PNG. The binaries were then downloaded again
from this release, checked against the checksums below, and tested the same way.

**SHA-256 checksums** (also in `SHA256SUMS.txt`):

```
CHECKSUMS
```
