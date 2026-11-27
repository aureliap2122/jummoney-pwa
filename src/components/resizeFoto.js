// Mengubah gambar pilihan pengguna menjadi foto profil kecil (persegi, JPEG)
// dalam bentuk data URL, supaya muat di localStorage.
const UKURAN = 256
const MAKS_BYTE = 8 * 1024 * 1024

export const muat = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gambar tidak bisa dibaca. Coba format JPG atau PNG.'))
    }
    img.src = url
  })

export const cekFile = (file) => {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.')
  if (file.size > MAKS_BYTE) throw new Error('Ukuran gambar maksimal 8 MB.')
}

export default async function resizeFoto(file) {
  cekFile(file)

  const img = await muat(file)
  const sisi = Math.min(img.naturalWidth, img.naturalHeight)
  if (!sisi) throw new Error('Gambar tidak bisa dibaca. Coba format JPG atau PNG.')

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = UKURAN
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // PNG transparan jadi latar putih, bukan hitam
  ctx.fillRect(0, 0, UKURAN, UKURAN)
  // Potong bagian tengah menjadi persegi
  const sx = (img.naturalWidth - sisi) / 2
  const sy = (img.naturalHeight - sisi) / 2
  ctx.drawImage(img, sx, sy, sisi, sisi, 0, 0, UKURAN, UKURAN)
  return canvas.toDataURL('image/jpeg', 0.85)
}
