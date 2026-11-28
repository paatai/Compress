import { jpegBench, jpegSpeed as speed, type JpegSpeedRow as SpeedRow } from '@/lib/jpeg-results'
import { cn } from '@/lib/utils'

const REPORT = 'https://github.com/paatai/Compress/blob/main/bench/results/JPEG_SPEED_REPORT.md'
const EARLIER = 'https://github.com/paatai/Compress/blob/main/bench/results/JPEG_REPORT.md'

const pct = (v: number) => `${v.toFixed(2)}%`
const mbs = (v: number) => `${v.toFixed(v < 1 ? 3 : 2)} MB/s`
const others = jpegBench.codecs.filter((c) => !c.komla)
const best = (col: string) => Math.max(...others.filter((c) => c.saved[col] !== undefined).map((c) => c.saved[col]))

function Summary() {
  const s = jpegBench.codecs.find((c) => c.id === 'komla-strong')
  const f = jpegBench.codecs.find((c) => c.id === 'komla-fast')
  const paq = jpegBench.codecs.find((c) => c.id === 'paq8px')
  const practical = others.filter((c) => c.id !== 'paq8px').sort((a, b) => b.saved.total - a.saved.total)[0]
  const row = (id: string) => speed.rows.find((r) => r.id === id && r.threads === '1t')
  const rs = row('komla-strong')
  const rp = row('paq8px')
  if (!s || !f || !paq || !practical || !rs || !rp) return null
  const slower = Math.round(rs.enc / rp.enc / 100) * 100
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {[s, f].map((k) => {
          const r = row(k.id)
          return (
            <div key={k.id} className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
              <div className="text-sm font-medium">{k.label}</div>
              <div className="mt-1 text-3xl font-semibold tabular-nums">{pct(k.saved.total)}</div>
              <div className="text-sm text-muted-foreground">smaller than the JPEGs</div>
              {r && (
                <div className="mt-3 text-xs text-muted-foreground tabular-nums">
                  One thread: {mbs(r.enc)} to compress, {mbs(r.dec)} to decompress, {Math.round(r.enc_mib)} / {Math.round(r.dec_mib)} MiB peak memory · {k.fails} failed files
                </div>
              )}
            </div>
          )
        })}
      </div>
      <p className="max-w-3xl text-sm text-muted-foreground">
        The best other tool here apart from paq8px, {practical.label}, makes these files {pct(practical.saved.total)} smaller. paq8px makes them {pct(paq.saved.total)} smaller,
        roughly {slower} times slower than Komla strong; it has no model for progressive JPEGs (it saves {pct(paq.saved.frame_progressive)} on them), and on the{' '}
        {jpegBench.frames.sequential} sequential (baseline) files it is ahead of both Komla models: {pct(paq.saved.frame_sequential)} against {pct(s.saved.frame_sequential)} for Komla
        strong and {pct(f.saved.frame_sequential)} for Komla fast.
      </p>
    </div>
  )
}

function GroupTable() {
  const cols = [...jpegBench.groups.map((g) => g.id), 'total']
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold tracking-tight">Size by kind of image</h3>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-3 py-3 font-medium">Tool</th>
              {jpegBench.groups.map((g) => (
                <th key={g.id} className="px-3 py-3 text-right font-medium">
                  <div>{g.label}</div>
                  <div className="text-xs font-normal text-muted-foreground">
                    {g.files} files, {g.megabytes.toFixed(1)} MB
                  </div>
                </th>
              ))}
              <th className="px-3 py-3 text-right font-medium">Total</th>
              <th className="px-3 py-3 text-right font-medium">Rejected</th>
            </tr>
          </thead>
          <tbody>
            {jpegBench.codecs.map((codec) => (
              <tr key={codec.id} className={cn('border-t', codec.komla && 'bg-emerald-500/5 font-semibold')}>
                <td className="px-3 py-2.5 whitespace-nowrap">{codec.label}</td>
                {cols.map((c) => (
                  <td key={c} className={cn('px-3 py-2.5 text-right tabular-nums', !codec.komla && codec.saved[c] === best(c) && 'font-semibold')}>
                    {codec.saved[c] === undefined ? '—' : pct(codec.saved[c])}
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right tabular-nums">{codec.fails}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {jpegBench.codecs
              .filter((c) => c.komla)
              .map((k) => (
                <tr key={k.id} className="border-t bg-muted/30 text-xs text-muted-foreground">
                  <td className="px-3 py-2.5 whitespace-nowrap">{k.label} vs best other</td>
                  {cols.map((c) => {
                    const d = k.saved[c] - best(c)
                    return (
                      <td key={c} className="px-3 py-2.5 text-right tabular-nums">
                        {`${d >= 0 ? '+' : ''}${d.toFixed(2)}`}
                      </td>
                    )
                  })}
                  <td />
                </tr>
              ))}
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        One thread. Points of savings; the best other tool in each column is in bold, and the last two rows give each Komla model's difference to it. Dropbox's Lepton
        refuses {jpegBench.codecs.find((c) => c.id === 'lepton')?.fails} files in its single-threaded mode (all of them progressive JPEGs); with all threads it refuses{' '}
        {speed.rows.find((r) => r.id === 'lepton' && r.threads === 'mt')?.fails} and saves {pct(speed.rows.find((r) => r.id === 'lepton' && r.threads === 'mt')?.saved ?? 0)}.
      </p>
    </div>
  )
}

function FrameTable() {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold tracking-tight">Sequential and progressive JPEGs</h3>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[32rem] text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-3 py-3 font-medium">Tool</th>
              <th className="px-3 py-3 text-right font-medium">
                <div>Sequential (baseline)</div>
                <div className="text-xs font-normal text-muted-foreground">{jpegBench.frames.sequential} files</div>
              </th>
              <th className="px-3 py-3 text-right font-medium">
                <div>Progressive</div>
                <div className="text-xs font-normal text-muted-foreground">{jpegBench.frames.progressive} files</div>
              </th>
              <th className="px-3 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {jpegBench.codecs.map((codec) => (
              <tr key={codec.id} className={cn('border-t', codec.komla && 'bg-emerald-500/5 font-semibold')}>
                <td className="px-3 py-2.5 whitespace-nowrap">{codec.label}</td>
                {['frame_sequential', 'frame_progressive', 'total'].map((c) => (
                  <td key={c} className={cn('px-3 py-2.5 text-right tabular-nums', !codec.komla && codec.saved[c] === best(c) && 'font-semibold')}>
                    {pct(codec.saved[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">One thread, as above (Dropbox's Lepton refuses most progressive files when single-threaded).</p>
    </div>
  )
}

function SpeedTable() {
  const groups: [SpeedRow['threads'], string][] = [
    ['1t', 'One thread'],
    ['mt', 'All cores (8)'],
  ]
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold tracking-tight">Size, speed and memory</h3>
      <p className="max-w-3xl text-sm text-muted-foreground">
        Every tool one process at a time on the same machine, all tools on a file before the next, fastest of three runs. Speed is megabytes of JPEG per second for the
        whole process; memory is the largest peak of any file. These are timings of the command-line tools (native code), not of this page, where
        WebAssembly is slower. Tools without threads repeat their single-threaded figures.
      </p>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[48rem] text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-3 py-3 font-medium">Tool</th>
              <th className="px-3 py-3 text-right font-medium">Smaller</th>
              <th className="px-3 py-3 text-right font-medium">Compress</th>
              <th className="px-3 py-3 text-right font-medium">Decompress</th>
              <th className="px-3 py-3 text-right font-medium">Memory, compress</th>
              <th className="px-3 py-3 text-right font-medium">Memory, decompress</th>
              <th className="px-3 py-3 text-right font-medium">Rejected</th>
            </tr>
          </thead>
          {groups.map(([th, title]) => (
            <tbody key={th}>
              <tr className="border-t bg-muted/30">
                <td colSpan={7} className="px-3 py-2 text-xs font-medium text-muted-foreground">
                  {title}
                </td>
              </tr>
              {speed.rows
                .filter((r) => r.threads === th)
                .map((r) => (
                  <tr key={r.id + th} className={cn('border-t', r.komla && 'bg-emerald-500/5 font-semibold')}>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {r.label}
                      {r.separate ? ' *' : ''}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{pct(r.saved)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{mbs(r.enc)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{mbs(r.dec)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{Math.round(r.enc_mib)} MiB</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{Math.round(r.dec_mib)} MiB</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.fails}</td>
                  </tr>
                ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        * paq8px needs hours for this set, so it ran separately, several files at a time; its times are indicative only. Tools: JPEG XL (libjxl 0.13, cjxl
        --lossless_jpeg=1 at its default effort 7, djxl), Dropbox's Lepton and its Rust port, brunsli, packJPG 2.5n and paq8px v217 (-8); brunsli, packJPG and paq8px
        have no threads.
      </p>
    </div>
  )
}

export function JpegBenchmark() {
  if (!jpegBench.codecs.length) return null
  return (
    <section id="jpeg-benchmark" className="scroll-mt-20 space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight">JPEG recompression benchmark</h2>
        <p className="max-w-3xl text-muted-foreground">
          How much smaller than the original JPEG files (higher is better), with Komla's two JPEG models, Komla fast (the default here) and Komla strong, against the
          leading lossless JPEG recompressors. The {jpegBench.files} JPEGs ({(jpegBench.bytes / 1e6).toFixed(1)} MB: camera originals, edited photos, progressive,
          black-and-white, scans, screenshots and small web images from Wikimedia Commons) were drawn at random and frozen before Komla strong was developed (Komla
          fast's model is older but was never tuned on them), and Komla ran on them once, after its code was frozen. Every output was decompressed again and compared with the original file byte for byte; a file a tool
          rejects counts at its original size.
        </p>
      </div>
      <Summary />
      <GroupTable />
      <FrameTable />
      <SpeedTable />
      <p className="max-w-3xl text-xs text-muted-foreground">
        All tables, the development set and the previous held-out set: <a className="underline underline-offset-2 hover:text-foreground" href={REPORT}>JPEG_SPEED_REPORT.md</a>.
        The command line, whose default is Komla strong, also has a third JPEG mode, Komla maximum (<code>--maximum</code>): a much slower context-mixing model that this page does not offer and
        that was not part of this evaluation. On an earlier test set of 80 JPEGs it saved 24.11%, against 23.11% for Komla strong and 20.20% for Komla fast (
        <a className="underline underline-offset-2 hover:text-foreground" href={EARLIER}>JPEG_REPORT.md</a>).
      </p>
    </section>
  )
}
