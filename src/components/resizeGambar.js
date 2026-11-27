// Mengecilkan gambar transaksi (misalnya foto struk) menjadi JPEG data URL.
// Rasio asli dijaga (tidak dipotong). Yang dibatasi adalah jumlah piksel total (bukan
// sisi terpanjang), supaya struk yang panjang dan sempit tetap cukup tajam untuk dibaca
// tapi ukurannya tetap kecil untuk disimpan di database.
import { muat, cekFile } from './resizeFoto'

const PIKSEL_MAKS = 2_000_000
const SISI_MAKS = 2400
// Harus di bawah batas di API (1.500.000 karakter)
const MAKS_KARAKTER = 1_400_000
const KUALITAS = [0.75, 0.6, 0.45]

export default async function resizeGambar(file) {
  cekFile(file)

  const img = await muat(file)
  const w = img.naturalWidth
  const h = img.naturalHeight
  if (!w || !h) throw new Error('Gambar tidak bisa dibaca. Coba format JPG atau PNG.')

  const skala = Math.min(1, Math.sqrt(PIKSEL_MAKS / (w * h)), SISI_MAKS / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * skala)
  canvas.height = Math.round(h * skala)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // PNG transparan jadi latar putih, bukan hitam
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  for (const q of KUALITAS) {
    const url = canvas.toDataURL('image/jpeg', q)
    if (url.length <= MAKS_KARAKTER) return url
  }
  throw new Error('Gambar terlalu besar. Coba foto dengan ukuran lebih kecil.')
}
