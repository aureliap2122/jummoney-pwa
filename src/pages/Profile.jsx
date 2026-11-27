import { useRef, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/Icon'
import { Jummo } from '../components/JummoMood'
import { setOnboarded } from '../components/useOnboarding'
import useProfil, { bersihNama, bersihNim, validProfil } from '../components/useProfil'
import resizeFoto from '../components/resizeFoto'
import { useToast } from '../components/Toast'

const TEKNOLOGI = ['React', 'Vite', 'PWA', 'Express.js', 'Supabase']

export default function Profile() {
  const { profil, simpan } = useProfil()
  const toast = useToast()
  const fileRef = useRef(null)
  const kosong = !profil.nama && !profil.nim && !profil.kelas
  const [edit, setEdit] = useState(kosong)
  const [f, setF] = useState(profil)
  const [err, setErr] = useState('')

  // clean = fungsi pembersih input (misalnya membuang angka dari nama)
  const set = (k, clean = (v) => v) => (e) =>
    setF((s) => ({ ...s, [k]: clean(e.target.value) }))

  const pilihFoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // supaya file yang sama bisa dipilih lagi
    if (!file) return
    try {
      const foto = await resizeFoto(file)
      setF((s) => ({ ...s, foto }))
      setErr('')
    } catch (x) {
      setErr(x.message)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    const pesan = validProfil(f)
    if (pesan) {
      setErr(pesan)
      return
    }
    setErr('')
    const ok = simpan(f)
    setEdit(false)
    toast(ok ? 'Profil tersimpan ✓' : 'Gagal menyimpan ke perangkat. Coba foto lain.')
  }

  const foto = edit ? f.foto : profil.foto

  return (
    <div className="page">
      <PageHead title="Profil dan Tentang" />

      <div className="profile-grid">
        <section className="card profile-card">
          <div className={`avatar-big ${foto ? 'has-photo' : ''}`}>
            {foto ? (
              <img src={foto} alt="Foto profil" />
            ) : (
              <Jummo face size={110} alt="Avatar Jummo" />
            )}
          </div>

          {!edit ? (
            <>
              <h2 className="p-name">{profil.nama || 'Belum diisi'}</h2>
              <dl className="kv">
                <div><dt><Icon name="hash" size={16} /> NIM</dt><dd>{profil.nim || '-'}</dd></div>
                <div><dt><Icon name="users" size={16} /> Kelas</dt><dd>{profil.kelas || '-'}</dd></div>
              </dl>
              <button
                className="btn navy"
                type="button"
                onClick={() => { setF(profil); setErr(''); setEdit(true) }}
              >
                <Icon name="pencil" size={18} /> Ubah Profil
              </button>
            </>
          ) : (
            <form className="form" onSubmit={submit}>
              {err && <p className="error" role="alert">{err}</p>}

              <div className="field">
                <span className="label">Foto profil</span>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={pilihFoto} />
                <div className="row">
                  <button type="button" className="btn ghost small" onClick={() => fileRef.current?.click()}>
                    <Icon name="camera" size={18} /> {f.foto ? 'Ganti foto' : 'Pilih foto'}
                  </button>
                  {f.foto && (
                    <button
                      type="button"
                      className="btn ghost small"
                      onClick={() => setF((s) => ({ ...s, foto: '' }))}
                    >
                      <Icon name="trash" size={18} /> Hapus
                    </button>
                  )}
                </div>
                <small className="hint">Opsional. Gambar otomatis dipotong persegi.</small>
              </div>

              <label className="field">
                <span className="label">Nama</span>
                <input
                  required
                  value={f.nama}
                  onChange={set('nama', bersihNama)}
                  placeholder="Nama lengkap"
                  autoComplete="name"
                />
                <small className="hint">Hanya huruf, tanpa angka.</small>
              </label>
              <label className="field">
                <span className="label">NIM</span>
                <input
                  required
                  value={f.nim}
                  onChange={set('nim', bersihNim)}
                  placeholder="NIM"
                  inputMode="numeric"
                  pattern="[0-9]+"
                  maxLength={20}
                />
                <small className="hint">Hanya angka.</small>
              </label>
              <label className="field">
                <span className="label">Kelas</span>
                <input required value={f.kelas} onChange={set('kelas')} placeholder="Kelas atau kelompok" />
              </label>
              <div className="row">
                {!kosong && (
                  <button type="button" className="btn ghost" onClick={() => { setErr(''); setEdit(false) }}>
                    Batal
                  </button>
                )}
                <button className="btn" type="submit">Simpan</button>
              </div>
            </form>
          )}
        </section>

        <section className="card about-card">
          <div className="card-head">
            <span className="dot-icon"><Icon name="info" size={20} /></span>
            <h2>Tentang JumMoney</h2>
          </div>
          <p>
            JumMoney adalah PWA untuk mencatat pemasukan dan pengeluaran harian, lengkap dengan
            ringkasan bulanan, grafik, dan target tabungan Dream Goal. Dibuat sebagai Tugas Akhir
            Praktikum PPB.
          </p>

          <dl className="kv">
            <div>
              <dt>Teknologi</dt>
              <dd className="tags">{TEKNOLOGI.map((t) => <span key={t} className="pill">{t}</span>)}</dd>
            </div>
            <div><dt>Versi</dt><dd>1.0.0</dd></div>
            <div><dt>Tagline</dt><dd>Catat uang, wujudkan dream.</dd></div>
          </dl>

          <button className="btn ghost" type="button" onClick={() => setOnboarded(false)}>
            <Icon name="refresh" size={18} /> Lihat pengantar lagi
          </button>
        </section>
      </div>
    </div>
  )
}
