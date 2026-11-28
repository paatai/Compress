import data from '@/data/jpeg-benchmark.json'
import speedData from '@/data/jpeg-speed.json'

/** Results of the held-out JPEG benchmark (bench/make_jpeg_speed_report.py --site heldout2). */
export interface JpegGroup {
  id: string
  label: string
  files: number
  megabytes: number
}
export interface JpegCodecResult {
  id: string
  label: string
  saved: Record<string, number>
  fails: number
  komla?: boolean
  separate?: boolean
}
export interface JpegSpeedRow {
  id: string
  label: string
  threads: '1t' | 'mt'
  saved: number
  enc: number
  dec: number
  enc_mib: number
  dec_mib: number
  fails: number
  komla?: boolean
  separate?: boolean
}

export const jpegBench = data as { set: string; files: number; bytes: number; groups: JpegGroup[]; frames: { sequential: number; progressive: number }; codecs: JpegCodecResult[] }
export const jpegSpeed = speedData as { set: string; files: number; bytes: number; rows: JpegSpeedRow[] }

/** Size saving of Komla's fast or strong model on the held-out set (one thread). */
export function komlaSaved(id: 'komla-fast' | 'komla-strong') {
  return jpegBench.codecs.find((c) => c.id === id)?.saved.total ?? 0
}
