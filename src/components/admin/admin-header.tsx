import Link from "next/link";
import { LogOut, Zap } from "lucide-react";

export function AdminHeader() {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/admin" className="flex items-center gap-2 font-extrabold">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-primary to-accent text-white">
            <Zap className="h-4 w-4" fill="currentColor" />
          </span>
          Admin <span className="text-primary">Gerai Kelistrikan</span>
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          <Link href="/admin" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Dashboard
          </Link>
          <Link href="/admin/produk/baru" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            + Produk
          </Link>
          <Link href="/admin/kategori" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Kategori
          </Link>
          <Link href="/admin/artikel" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Artikel
          </Link>
          <Link href="/admin/ulasan" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Ulasan
          </Link>
          <Link href="/admin/pesanan" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Pesanan
          </Link>
          <Link href="/admin/harga" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Harga
          </Link>
          <Link href="/admin/permintaan" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Permintaan
          </Link>
          <Link href="/admin/teknisi" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Teknisi
          </Link>
          <Link href="/admin/pengaturan" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Pengaturan Live
          </Link>
          <Link href="/admin/footer" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Footer
          </Link>
          <Link href="/admin/pengguna" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Pengguna
          </Link>
          <Link href="/admin/log" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Log
          </Link>
          <Link href="/admin/backup" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Backup
          </Link>
          <Link href="/admin/trash" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Trash
          </Link>
          <Link href="/" className="rounded-lg px-2.5 py-1 hover:bg-secondary">
            Lihat Situs
          </Link>
        </nav>
      </div>
      <form action="/api/admin/logout" method="post">
        <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-secondary">
          <LogOut className="h-3.5 w-3.5" /> Keluar
        </button>
      </form>
    </div>
  );
}
