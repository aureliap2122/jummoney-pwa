import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useFetch from '../components/useFetch'
import Status from '../components/Status'
import PageHead from '../components/PageHead'
import Icon, { kategoriIcon } from '../components/Icon'
import { useToast } from '../components/Toast'
import { api, rupiah } from '../config/api'

export default function TransactionDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const { data: t, loading, error, reload } = useFetch(`/api/transactions/${id}`)
  const [besar, setBesar] = useState(false)

  // Esc menutup gambar yang diperbesar
  useEffect(() => {
    if (!besar) return
    const tutup = (e) => e.key === 'Escape' && setBesar(false)
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [besar])

  const hapus = async () => {
    if (!confirm('Hapus transaksi ini?')) return
    try {
      await api.delete(`/api/transactions/${id}`)
      toast('Terhapus ✓')
      nav('/transaksi')
    } catch (e) {
      toast('Gagal menghapus: ' + e.message)
    }
  }

  const masuk = t?.type === 'pemasukan'

  return (
    <div className="page narrow">
      <PageHead title="Detail Transaksi" back="/transaksi" />
      <Status loading={loading} error={error} onRetry={reload} />
      {t && (
        <div className="card detail">
          <div className="detail-top">
            <span className={`tx-ico big ${t.type}`}>
              <Icon name={kategoriIcon(t.categories?.name)} size={30} />
            </span>
            <div>
              <small className="muted">{masuk ? 'Pemasukan' : 'Pengeluaran'}</small>
              <strong className={masuk ? 'in-t' : 'out-t'}>
                {masuk ? '+' : '-'}{rupiah(t.amount)}
              </strong>
            </div>
          </div>

          <dl className="kv">
            <div><dt>Kategori</dt><dd>{t.categories?.name ?? '-'}</dd></div>
            <div><dt>Tanggal</dt><dd>{t.date}</dd></div>
            <div><dt>Catatan</dt><dd>{t.note || '-'}</dd></div>
          </dl>

          {t.image && (
            <div className="field">
              <span className="label">Gambar</span>
              <button type="button" className="img-thumb" onClick={() => setBesar(true)}
                aria-label="Perbesar gambar">
                <img src={t.image} alt="Gambar transaksi" />
              </button>
            </div>
          )}

          <div className="row">
            <Link className="btn navy" to={`/transaksi/${id}/edit`}>
              <Icon name="pencil" size={18} /> Edit
            </Link>
            <button className="btn danger" onClick={hapus}>
              <Icon name="trash" size={18} /> Hapus
            </button>
          </div>
        </div>
      )}

      {besar && t?.image && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Gambar transaksi"
          onClick={() => setBesar(false)}>
          <img src={t.image} alt="Gambar transaksi diperbesar" />
          <button type="button" className="lightbox-x" aria-label="Tutup" onClick={() => setBesar(false)}>
            <Icon name="x" size={22} />
          </button>
        </div>
      )}
    </div>
  )
}
