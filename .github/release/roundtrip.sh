#!/usr/bin/env bash
# usage: roundtrip.sh <komla binary> [command prefix, e.g. "arch -x86_64"]
# Bit-exact round trips with a release binary: every test JPEG in the fast, strong and maximum
# modes, restored with one thread and with four, and a generated PNG (pixels compared).
set -euo pipefail
bin=$1
pre=${2:-}
tmp=$(mktemp -d)
here=$(cd "$(dirname "$0")/../.." && pwd)
run() { $pre "$bin" "$@"; }

run --version
n=0
for f in "$here"/codec/tests/data/*.jpg; do
  for mode in --fast --strong --max; do
    flag=$mode
    [ "$mode" = --max ] && flag=
    run compress $flag "$f" -o "$tmp/x.komla" >/dev/null
    for t in 1 4; do
      KOMLA_THREADS=$t run decompress "$tmp/x.komla" -o "$tmp/x.jpg" >/dev/null
      if ! cmp -s "$f" "$tmp/x.jpg"; then
        echo "MISMATCH: $(basename "$f") $mode, $t threads"
        exit 1
      fi
      n=$((n + 1))
    done
  done
done

# a 96x64 RGB PNG with gradients and noise
py=$(command -v python3 || command -v python)
"$py" - "$tmp/in.png" <<'EOF'
import random, struct, sys, zlib
w, h = 96, 64
random.seed(1)
raw = b''.join(b'\0' + bytes(v for x in range(w) for v in ((x * 2 + y) % 256, (y * 4) % 256, (x * y + random.randrange(16)) % 256)) for y in range(h))
chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
open(sys.argv[1], 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))
EOF
run compress "$tmp/in.png" -o "$tmp/in.komla" >/dev/null
run decompress "$tmp/in.komla" -o "$tmp/out.png" >/dev/null
hashes=$(run pixhash "$tmp/in.png" "$tmp/out.png" | awk '{print $1}' | sort -u | wc -l)
if [ "$hashes" -ne 1 ]; then
  echo "MISMATCH: PNG pixels differ"
  exit 1
fi
echo "round trips OK: $n JPEG restores (fast, strong and maximum modes; 1 and 4 threads) and a PNG"
