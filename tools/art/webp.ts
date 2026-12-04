// Reads the picture size from a WebP file header, so the converted backdrops can be checked without an image library.

export interface PictureSize {
  width: number
  height: number
}

const ascii = (file: Uint8Array, start: number, length: number) => String.fromCharCode(...file.subarray(start, start + length))

/** Size from the first chunk: lossy `VP8 `, lossless `VP8L` or extended `VP8X`. Throws when the file is not a WebP. */
export function webpSize(file: Uint8Array): PictureSize {
  if (file.length < 30 || ascii(file, 0, 4) !== 'RIFF' || ascii(file, 8, 4) !== 'WEBP') throw new Error('not a WebP file')
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength)
  const chunk = ascii(file, 12, 4)
  if (chunk === 'VP8 ') {
    if (file[23] !== 0x9d || file[24] !== 0x01 || file[25] !== 0x2a) throw new Error('broken VP8 frame header')
    return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff }
  }
  if (chunk === 'VP8L') {
    const bits = view.getUint32(21, true)
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 }
  }
  if (chunk === 'VP8X') {
    const uint24 = (at: number) => file[at] | (file[at + 1] << 8) | (file[at + 2] << 16)
    return { width: uint24(24) + 1, height: uint24(27) + 1 }
  }
  throw new Error(`unknown WebP chunk "${chunk}"`)
}
