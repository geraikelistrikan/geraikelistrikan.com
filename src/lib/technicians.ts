import { prisma } from "@/lib/db";

export interface TechnicianView {
  id: string;
  name: string;
  phone: string;
  city: string;
  province?: string;
  bio?: string;
  experience?: number;
  featured: boolean;
  services: string[]; // service slugs
}

type Row = {
  id: string;
  name: string;
  phone: string;
  city: string;
  province: string | null;
  bio: string | null;
  experience: number | null;
  featured: boolean;
  services: { service: string }[];
};

function toView(t: Row): TechnicianView {
  return {
    id: t.id,
    name: t.name,
    phone: t.phone,
    city: t.city,
    province: t.province ?? undefined,
    bio: t.bio ?? undefined,
    experience: t.experience ?? undefined,
    featured: t.featured,
    services: t.services.map((s) => s.service),
  };
}

/** Approved technicians offering a service (featured first). */
export async function getTechniciansByService(service: string): Promise<TechnicianView[]> {
  const rows = await prisma.technician.findMany({
    where: { status: "approved", services: { some: { service } } },
    include: { services: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  return rows.map(toView);
}

/** Count of approved technicians per service slug. */
export async function getServiceCounts(): Promise<Record<string, number>> {
  const rows = await prisma.technicianService.findMany({
    where: { technician: { status: "approved" } },
    select: { service: true },
  });
  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.service] = (counts[r.service] ?? 0) + 1;
  return counts;
}

/** Featured approved technicians for the landing page. */
export async function getFeaturedTechnicians(limit = 6): Promise<TechnicianView[]> {
  const rows = await prisma.technician.findMany({
    where: { status: "approved", featured: true },
    include: { services: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toView);
}

/** Total approved technicians (for landing copy). */
export async function countApprovedTechnicians(): Promise<number> {
  return prisma.technician.count({ where: { status: "approved" } });
}

/** WhatsApp deep link to a technician with a prefilled message. */
export function technicianWaHref(phone: string, serviceLabel?: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const intl = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
  const msg = encodeURIComponent(
    `Halo, saya menemukan kontak Anda di Gerai Kelistrikan${
      serviceLabel ? ` dan butuh jasa ${serviceLabel}` : ""
    }. Apakah bisa dibantu?`,
  );
  return `https://wa.me/${intl}?text=${msg}`;
}
