import { useSyncExternalStore } from 'react'

// Data profil disimpan di perangkat (localStorage), diisi lewat halaman Profil.
// Disimpan sebagai store bersama supaya TopBar, Beranda, dan halaman Profil
// selalu menampilkan data yang sama tanpa perlu muat ulang.
const KEY = 'jummoney_profil'
const KOSONG = { nama: '', nim: '', kelas: '', foto: '' }
const NIM_MAKS = 20

// Nama: huruf (termasuk beraksen), spasi, titik, koma, apostrof, dan strip.
// Angka dan simbol lain dibuang saat mengetik.
export const bersihNama = (s) => s.replace(/[^\p{L}\p{M}\s.,'’-]/gu, '')
// NIM: hanya angka.
export const bersihNim = (s) => s.replace(/\D/g, '').slice(0, NIM_MAKS)

// Pemeriksaan akhir sebelum disimpan. Mengembalikan pesan error, atau '' kalau valid.
export const validProfil = (p) => {
  if (!/^\p{L}[\p{L}\p{M}\s.,'’-]*$/u.test(p.nama.trim()))
    return 'Nama hanya boleh berisi huruf (tanpa angka) dan harus diawali huruf.'
  if (!/^\d+$/.test(p.nim.trim())) return 'NIM hanya boleh berisi angka.'
  return ''
}

const read = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) ?? {}
    return Object.fromEntries(
      Object.keys(KOSONG).map((k) => [k, typeof d[k] === 'string' ? d[k] : '']),
    )
  } catch {
    return KOSONG
  }
}

let cache = read()
const subs = new Set()
const subscribe = (fn) => {
  subs.add(fn)
  return () => subs.delete(fn)
}

// Mengembalikan true kalau berhasil ditulis ke perangkat.
export const simpanProfil = (p) => {
  const bersih = {
    nama: p.nama.trim().replace(/\s+/g, ' '),
    nim: p.nim.trim(),
    kelas: p.kelas.trim(),
    foto: p.foto || '',
  }
  let ok = true
  try {
    localStorage.setItem(KEY, JSON.stringify(bersih))
  } catch {
    ok = false // misalnya penyimpanan penuh
  }
  cache = bersih
  subs.forEach((fn) => fn())
  return ok
}

export default function useProfil() {
  const profil = useSyncExternalStore(subscribe, () => cache)
  return { profil, simpan: simpanProfil }
}
