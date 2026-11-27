import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useFetch from '../components/useFetch'
import Status from '../components/Status'
import PageHead from '../components/PageHead'
import Icon, { kategoriIcon } from '../components/Icon'
import { Jummo, MOODS, getMood } from '../components/JummoMood'
import { rupiah, bulanLabel, bulanIni } from '../config/api'

export default function Transactions() {
  const [month, setMonth] = useState(bulanIni())
  const { data, loading, error, reload } = useFetch(`/api/transactions?month=${month}`)
  const { data: cats } = useFetch('/api/categories')

  // Filter disimpan di alamat halaman (?jenis=...&kat=...&q=...) supaya tidak hilang
  // saat membuka detail lalu kembali dengan tombol back.
  const [sp, setSp] = useSearchParams()
  const jenis = ['pemasukan', 'pengeluaran'].includes(sp.get('jenis')) ? sp.get('jenis') : ''
  const kat = sp.get('kat') ?? ''
  const q = sp.get('q') ?? ''
  const ubah = (patch) => {
    const next = new URLSearchParams(sp)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setSp(next, { replace: true })
  }
  // Kategori yang tidak dikenal (misalnya sudah dihapus) diabaikan
  const katAktif = kat === 'none' || !cats || cats.some((c) => String(c.id) === kat) ? kat : ''
  const gantiJenis = (j) => {
    const cocok = cats?.find((c) => String(c.id) === katAktif && (!j || c.type === j))
    ubah({ jenis: j, kat: katAktif === 'none' || cocok ? katAktif : '' })
  }
  const adaFilter = Boolean(jenis || katAktif || q.trim())
  const reset = () => setSp(new URLSearchParams(), { replace: true })

  const geser = (n) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + n, 1)
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  // Total bulan yang sedang dilihat, dihitung dari daftar transaksinya
  const pemasukan = (data ?? []).filter((t) => t.type === 'pemasukan').reduce((s, t) => s + Number(t.amount), 0)
  const pengeluaran = (data ?? []).filter((t) => t.type === 'pengeluaran').reduce((s, t) => s + Number(t.amount), 0)
  const mood = getMood({ pemasukan, pengeluaran, jumlah: data?.length ?? 0, goalDone: false })

  // Hasil setelah difilter (ringkasan bulan dan mood di atas tetap dihitung dari semua transaksi bulan ini)
  const kata = q.trim().toLowerCase()
  const tampil = (data ?? []).filter(
    (t) =>
      (!jenis || t.type === jenis) &&
      (!katAktif || (katAktif === 'none' ? t.category_id == null : String(t.category_id) === katAktif)) &&
      (!kata || (t.note ?? '').toLowerCase().includes(kata)),
  )
  const masukF = tampil.filter((t) => t.type === 'pemasukan').reduce((s, t) => s + Number(t.amount), 0)
  const keluarF = tampil.filter((t) => t.type === 'pengeluaran').reduce((s, t) => s + Number(t.amount), 0)
  const grup = (tipe, label) => {
    const isi = (cats ?? []).filter((c) => c.type === tipe)
    return isi.length > 0 && (!jenis || jenis === tipe) ? (
      <optgroup key={tipe} label={label}>
        {isi.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
      </optgroup>
    ) : null
  }

  const tombolBaru = (
    <Link className="btn small" to="/transaksi/baru">
      <Icon name="plus" size={18} strokeWidth={2.5} /> Baru
    </Link>
  )

  return (
    <div className="page">
      <PageHead title="Transaksi" count={adaFilter ? tampil.length : data?.length} action={tombolBaru} />

      <div className="split">
        <div className="split-main">
          {/* Pesan Jummo ringkas (HP) */}
          {data && (
            <div className="strip m-only">
              <Jummo face size={52} className="strip-face" alt="" />
              <p>{MOODS[mood].text}</p>
            </div>
          )}

          <div className="monthbar">
            <button onClick={() => geser(-1)} aria-label="Bulan sebelumnya">
              <Icon name="left" size={20} />
            </button>
            <b><Icon name="calendar" size={18} /> {bulanLabel(month)}</b>
            <button onClick={() => geser(1)} aria-label="Bulan berikutnya">
              <Icon name="right" size={20} />
            </button>
          </div>

          {data?.length > 0 && (
            <div className="filters">
              <div className="seg three" role="radiogroup" aria-label="Filter jenis transaksi">
                <button type="button" role="radio" aria-checked={!jenis}
                  className={!jenis ? 'on all' : ''} onClick={() => gantiJenis('')}>
                  Semua
                </button>
                <button type="button" role="radio" aria-checked={jenis === 'pemasukan'}
                  className={jenis === 'pemasukan' ? 'on in' : ''} onClick={() => gantiJenis('pemasukan')}>
                  Pemasukan
                </button>
                <button type="button" role="radio" aria-checked={jenis === 'pengeluaran'}
                  className={jenis === 'pengeluaran' ? 'on out' : ''} onClick={() => gantiJenis('pengeluaran')}>
                  Pengeluaran
                </button>
              </div>

              <div className="two">
                {cats && (
                  <select value={katAktif} aria-label="Filter kategori" onChange={(e) => ubah({ kat: e.target.value })}>
                    <option value="">Semua kategori</option>
                    {grup('pengeluaran', 'Pengeluaran')}
                    {grup('pemasukan', 'Pemasukan')}
                    <option value="none">Tanpa kategori</option>
                  </select>
                )}
                <input type="search" value={q} placeholder="Cari catatan…" aria-label="Cari catatan"
                  onChange={(e) => ubah({ q: e.target.value })} />
              </div>

              {adaFilter && (
                <div className="filter-info" role="status">
                  <span>
                    <b>{tampil.length}</b> dari {data.length} transaksi
                    {masukF > 0 && <> · <b className="in-t">+{rupiah(masukF)}</b></>}
                    {keluarF > 0 && <> · <b className="out-t">-{rupiah(keluarF)}</b></>}
                  </span>
                  <button type="button" className="btn ghost small" onClick={reset}>Reset filter</button>
                </div>
              )}
            </div>
          )}

          <Status loading={loading} error={error} onRetry={reload} />

          {data?.length > 0 && tampil.length === 0 && (
            <div className="empty">
              <p>Tidak ada transaksi yang cocok dengan filter.</p>
              <button type="button" className="btn small" onClick={reset}>Reset filter</button>
            </div>
          )}

          {data?.length === 0 && (
            <div className="empty">
              <Jummo mood="semangat" size={130} className="float" alt="" />
              <p>Belum ada transaksi bulan ini.<br />Yuk catat yang pertama!</p>
              <Link className="btn small" to="/transaksi/baru">+ Catat Transaksi</Link>
            </div>
          )}

          <ul className="tx-list">
            {tampil.map((t) => (
              <li key={t.id}>
                <Link to={`/transaksi/${t.id}`} className="tx">
                  <span className={`tx-ico ${t.type}`}>
                    <Icon name={kategoriIcon(t.categories?.name)} size={22} />
                  </span>
                  <span className="tx-info">
                    <b>{t.categories?.name ?? 'Tanpa kategori'}</b>
                    <small>{t.date}{t.note && ` · ${t.note}`}</small>
                  </span>
                  <span className={`tx-amt ${t.type === 'pemasukan' ? 'in-t' : 'out-t'}`}>
                    {t.type === 'pemasukan' ? '+' : '-'}{rupiah(t.amount)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Panel samping, hanya di laptop */}
        <aside className="split-side d-only">
          <div className="card side-sum">
            <small className="muted">Ringkasan {bulanLabel(month)}</small>
            <strong className={pemasukan - pengeluaran >= 0 ? 'in-t' : 'out-t'}>
              {rupiah(pemasukan - pengeluaran)}
            </strong>
            <div className="side-rows">
              <span><i className="dot in" /> Pemasukan <b className="in-t">+{rupiah(pemasukan)}</b></span>
              <span><i className="dot out" /> Pengeluaran <b className="out-t">-{rupiah(pengeluaran)}</b></span>
            </div>
          </div>
          <div className="jummo-note">
            <div className="bubble"><span className="bubble-badge" aria-hidden="true">{MOODS[mood].badge}</span><p>{MOODS[mood].text}</p></div>
            <Jummo mood={mood} size={150} className="float" alt="" />
          </div>
        </aside>
      </div>
    </div>
  )
}
