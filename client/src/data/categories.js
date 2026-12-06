import { Cctv, Cpu, Headset, Network } from 'lucide-react';

export const categories = [
  {
    id: 'Computer & Hardware',
    slug: 'computer-hardware',
    name: 'Computer & Hardware',
    icon: Cpu,
    blurb: 'Custom builds, repairs, upgrades and Windows or software setup.',
  },
  {
    id: 'Networking',
    slug: 'networking',
    name: 'Networking',
    icon: Network,
    blurb: 'Wired and Wi-Fi networks, routers, switches and servers for home and office.',
  },
  {
    id: 'CCTV & Security',
    slug: 'cctv-security',
    name: 'CCTV & Security',
    icon: Cctv,
    blurb: 'Camera installation, DVR/NVR setup, remote viewing and maintenance.',
  },
  {
    id: 'IT Support & Maintenance',
    slug: 'it-support',
    name: 'IT Support & Maintenance',
    icon: Headset,
    blurb: 'Troubleshooting, virus removal, regular maintenance and business support.',
  },
];

export const categoryById = (id) => categories.find((c) => c.id === id);
export const categoryBySlug = (slug) => categories.find((c) => c.slug === slug);
