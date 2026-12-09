import { useState } from 'react'
import { Cpu, Download, Lock, ShieldCheck, Terminal } from 'lucide-react'
import { Benchmark } from '@/components/benchmark'
import { DropZone } from '@/components/drop-zone'
import { HowItWorks } from '@/components/how-it-works'
import { JpegBenchmark } from '@/components/jpeg-benchmark'
import { komlaSaved } from '@/lib/jpeg-results'
import { JobCard } from '@/components/job-card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useJobs } from '@/hooks/use-jobs'

const DOWNLOAD = 'https://github.com/paatai/Compress/releases/latest'

function Logo() {
  return (
    <div className="grid size-8 grid-cols-2 gap-0.5 rounded-lg bg-foreground p-1.5" aria-hidden>
      <span className="rounded-[2px] bg-emerald-400" />
      <span className="rounded-[2px] bg-background/80" />
      <span className="rounded-[2px] bg-background/40" />
      <span className="rounded-[2px] bg-emerald-400/70" />
    </div>
  )
}

export default function App() {
  const { jobs, addFiles, compareFormats, checkOriginal, remove } = useJobs()
  const [jpegMode, setJpegMode] = useState<'fast' | 'strong'>('fast')
  const add = (files: FileList | File[]) => addFiles(files, jpegMode)

  return (
    <div
      className="min-h-svh bg-background text-foreground"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        if (e.dataTransfer.files.length) add(e.dataTransfer.files)
      }}
    >
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a href="#" className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight">
            <Logo />
            Komla
          </a>
          {/* on narrow screens the links scroll inside the header rather than widen the page */}
          <nav className="ml-2 flex min-w-0 items-center gap-0.5 overflow-x-auto text-sm text-muted-foreground sm:gap-4">
            <a className="shrink-0 rounded px-1 py-1 whitespace-nowrap hover:text-foreground sm:px-2" href="#how">
              How it works
            </a>
            <a className="shrink-0 rounded px-1 py-1 whitespace-nowrap hover:text-foreground sm:px-2" href="#benchmark">
              PNG
            </a>
            <a className="shrink-0 rounded px-1 py-1 whitespace-nowrap hover:text-foreground sm:px-2" href="#jpeg-benchmark">
              JPEG
            </a>
            <a className="hidden shrink-0 rounded px-1 py-1 whitespace-nowrap hover:text-foreground sm:inline sm:px-2" href="#cli">
              Command line
            </a>
            <a className="hidden shrink-0 rounded px-1 py-1 whitespace-nowrap hover:text-foreground sm:inline sm:px-2" href={DOWNLOAD}>
              Download
            </a>
            <a className="shrink-0 rounded px-1 py-1 whitespace-nowrap hover:text-foreground sm:px-2" href="https://github.com/paatai/Compress">
              Source
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-16 px-4 py-10 sm:px-6 sm:py-14">
        <section className="space-y-8">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Lossless image compression, smaller than WebP and JPEG XL.</h1>
            <p className="text-lg text-pretty text-muted-foreground">
              Drop a PNG or BMP and get a <code className="rounded bg-muted px-1 py-0.5 text-base">.komla</code> file that decodes back to exactly the same
              pixels, bit for bit. Drop a JPEG and it shrinks by about a fifth with Komla fast or a quarter with Komla strong ({komlaSaved('komla-fast').toFixed(2)}% and{' '}
              {komlaSaved('komla-strong').toFixed(2)}% on the held-out benchmark below), and comes back as the very same file, byte for byte. Everything runs here in your
              browser; your images never leave your computer.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Lock className="size-4" /> No uploads
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4" /> Every file is round-trip verified
              </span>
              <span className="flex items-center gap-1.5">
                <Cpu className="size-4" /> WebAssembly, multi-core for large photos
              </span>
              <a className="flex items-center gap-1.5 underline-offset-2 hover:text-foreground hover:underline" href={DOWNLOAD}>
                <Download className="size-4" /> Download the command-line tool (macOS, Linux, Windows)
              </a>
            </div>
          </div>
          <DropZone onFiles={add} />
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <span>JPEG model</span>
            <Tabs value={jpegMode} onValueChange={(v) => setJpegMode(v === 'strong' ? 'strong' : 'fast')}>
              <TabsList aria-label="JPEG model">
                <TabsTrigger value="fast">Fast</TabsTrigger>
                <TabsTrigger value="strong">Strong</TabsTrigger>
              </TabsList>
            </Tabs>
            <span>
              {jpegMode === 'fast'
                ? `Komla fast: the quicker model, ${komlaSaved('komla-fast').toFixed(2)}% smaller on the held-out JPEG benchmark`
                : `Komla strong: ${komlaSaved('komla-strong').toFixed(2)}% smaller on the held-out JPEG benchmark, in about twice Komla fast's time (more in the browser)`}
            </span>
          </div>
          {jobs.length > 0 && (
            <div className="space-y-4">
              {jobs.map((j) => (
                <JobCard key={j.id} job={j} onCompare={compareFormats} onCheckOriginal={checkOriginal} onRemove={remove} />
              ))}
            </div>
          )}
          {jobs.length === 0 && (
            <p className="text-center text-sm text-muted-foreground">
              Supports 8- and 16-bit grayscale, RGB and RGBA PNG (including palette PNGs), uncompressed BMP, and baseline and progressive JPEG. A 12-megapixel PNG
              takes about 40 seconds to compress on an 8-core computer, and about as long again to verify. A JPEG uses the model selected above, Komla fast or Komla strong; the file records which one, and restoring it
              needs no choice. PNG and BMP have a single model. Each result shows the new size and the time taken.
            </p>
          )}
        </section>

        <HowItWorks />
        <Benchmark />
        <JpegBenchmark />

        <section id="cli" className="scroll-mt-20 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Command line</h2>
          <p className="max-w-3xl text-muted-foreground">
            The same codec is available as a command-line tool for macOS, Linux and Windows (Rust):{' '}
            <a className="font-medium text-foreground underline underline-offset-2" href={DOWNLOAD}>
              download the latest release
            </a>{' '}
            or build it from source as below. Files are interchangeable with this page.
          </p>
          <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm leading-relaxed">
            <code>
              <span className="text-muted-foreground"># build once (needs Rust from rustup.rs)</span>
              {'\n'}git clone https://github.com/paatai/Compress && cd Compress{'\n'}cargo install --path cli{'\n\n'}
              komla compress photo.png{'           '}
              <span className="text-muted-foreground"># writes photo.png.komla</span>
              {'\n'}komla decompress photo.png.komla{'   '}
              <span className="text-muted-foreground"># restores photo.png, checks the CRC</span>
              {'\n'}komla info photo.png.komla{'\n\n'}
              komla compress photo.jpg{'           '}
              <span className="text-muted-foreground"># Komla strong, the default (this page's Strong)</span>
              {'\n'}komla compress --fast photo.jpg{'    '}
              <span className="text-muted-foreground"># Komla fast (this page's Fast)</span>
              {'\n'}komla compress --maximum photo.jpg{' '}
              <span className="text-muted-foreground"># Komla maximum: an older, much slower third mode</span>
              {'\n'}komla decompress photo.jpg.komla{'    '}
              <span className="text-muted-foreground"># restores the original file; the mode is read from the file</span>
            </code>
          </pre>
          <p className="max-w-3xl text-sm text-muted-foreground">
            For JPEG the command line has three modes. Komla strong (the default, or <code>--strong</code>) and Komla fast (<code>--fast</code>) are the two models of this
            page and of the JPEG benchmark above; the command line defaults to Komla strong, this page to Komla fast. <code>--maximum</code> selects Komla maximum, an older
            context-mixing model that is about twenty times slower than Komla strong and not offered here: on an earlier test set of 80 JPEGs it saved 24.11%, against
            23.11% for Komla strong and 20.20% for Komla fast; it was not part of the held-out benchmark. PNG and BMP have a single model, so the JPEG modes do not apply to
            them.
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Terminal className="size-4" /> See the README for build instructions, the full benchmark and how to reproduce it.
          </p>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Komla 1.0.1 · lossless image compression and JPEG recompression</span>
          <span>Runs locally in WebAssembly. Nothing is uploaded or stored.</span>
        </div>
      </footer>
    </div>
  )
}
