import { logoImage } from '@/data/media'
import { PORTAL_URL } from '@/lib/site'
import { Link } from '@/lib/router'
import { Logo, Penyelenggara, SosialLinks } from '@/components/site/Brand'

const COLS = [
  { title: 'Imtihan', links: [['Tentang Imtihan', '/tentang'], ['Kepesertaan & syarat', '/kepesertaan'], ['Pendaftaran', '/daftar'], ['Jadwal', '/jadwal'], ['Panitia', '/panitia-imtihan']] },
  { title: 'Ujian', links: [['Sistem ujian & penilaian', '/sistem-pengujian'], ['Dewan juri', '/dewan-juri'], ['Profil santri', '/santri'], ['Para juara', '/juara'], ['Papan nilai', '/hasil']] },
  { title: 'Dukung', links: [['Infak & hadiah', '/donasi'], ['Sejarah Imtihan', '/sejarah'], ['Imtihan di medsos', '/medsos'], ['Dokumentasi Ke-7', '/dokumentasi-2025'], ['Portal LCA', PORTAL_URL]] },
]

export default function Footer() {
  return (
    <footer className="relative border-t border-[var(--color-border-soft)] bg-[var(--color-bg-deep)]">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-16 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-4">
            <span className="flex shrink-0 -space-x-2">
              <img src={logoImage} alt="Logo Lembaga Cerdas Al-Qur'an" className="relative z-10 h-14 w-14 rounded-full ring-2 ring-[var(--color-bg-deep)]" />
              <Logo k="gencar" className="h-14 w-14 ring-2 ring-[var(--color-bg-deep)]" glow={false} />
            </span>
            <div>
              <p className="font-display text-lg font-bold uppercase tracking-[0.12em]">Lembaga Cerdas Al-Qur'an</p>
              <p className="font-display text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-accent)]">Mengajak masyarakat memperhatikan Al-Qur'an</p>
            </div>
          </div>
          <p className="mt-6 max-w-[46ch] text-[0.95rem] leading-relaxed text-[var(--color-text-muted)]">
            Web resmi Haflah Imtihan LCA: penutup pendidikan baca Al-Qur’an para santri. Pendaftaran, ujian, penilaian otomatis, juara, dan sejarah Imtihan dalam satu tempat.
          </p>
          <div className="mt-6">
            <Penyelenggara compact />
          </div>
          <p className="eyebrow mb-3 mt-8 !text-[0.75rem]">Ikuti LCA</p>
          <SosialLinks size="sm" />
        </div>
        <nav className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7" aria-label="Tautan kaki">
          {COLS.map((c) => (
            <div key={c.title}>
              <p className="eyebrow !text-[0.75rem]">{c.title}</p>
              <ul className="mt-4 space-y-1">
                {c.links.map(([label, href]) => {
                  const ext = href.startsWith('http')
                  return (
                    <li key={label}>
                      <Link
                        to={href}
                        {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="inline-flex min-h-[40px] items-center text-[0.95rem] text-[var(--color-text-secondary)] transition-[color,text-shadow] duration-200 hover:text-[var(--color-text-primary)] hover:[text-shadow:0_0_12px_var(--glow-gold)]"
                      >
                        {label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-[var(--color-border-soft)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-[var(--color-text-muted)] md:px-8">
          <p>© {new Date().getFullYear()} Lembaga Cerdas Al-Qur'an · Yayasan Al-Kalam. Seluruh hak cipta dilindungi.</p>
          <p className="font-display uppercase tracking-[0.2em]">Web Imtihan LCA</p>
        </div>
      </div>
    </footer>
  )
}
