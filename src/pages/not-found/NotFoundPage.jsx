import { useEffect } from 'react'
import { Feedback } from '../../components/ui/Feedback.jsx'
import { Button } from '../../components/ui/Button.jsx'

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Halaman tidak ditemukan | RUPA Market'
  }, [])
  return (
    <div className="container" style={{ paddingTop: 40 }}>
      <Feedback
        title="Sepertinya salah jalan."
        message="Halaman yang kamu cari tidak tersedia. Koleksi RUPA tetap menunggumu."
        action={<Button to="/">Kembali ke beranda</Button>}
      />
    </div>
  )
}
