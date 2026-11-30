// Demo content. Replaced by Supabase queries once the project is connected.
// Every record here is clearly marked as demo data in the UI.

export const DEMO_MODE = true

export const brand = {
  name: 'Kan’bulo Fehun',
  tagline: 'Made to Represent.',
  philosophy: 'Quality is Our Virtue.',
  founded: 2015,
  founder: 'Ms. Yashfa Adam',
  whatsapp: '9607000000',
  phone: '+960 700 0000',
  email: 'kanbulowear@gmail.com',
}

export type Division = 'school' | 'corporate' | 'hospitality'

export type Product = {
  slug: string
  name: string
  category: string
  division: Division
  price: number
  sizes: string[]
  colours: string[]
  stock: number
  image: string
  description: string
  schools: string[]
}

export type School = {
  slug: string
  name: string
  island: string
  colours: string
}

export const schools: School[] = [
  { slug: 'demo-school-hulhumale', name: 'Demo School — Hulhumalé', island: 'Hulhumalé', colours: 'Navy & White' },
  { slug: 'demo-school-male', name: 'Demo School — Malé', island: 'Malé', colours: 'Maroon & White' },
  { slug: 'demo-school-kulhudhuffushi', name: 'Demo School — Kulhudhuffushi', island: 'Kulhudhuffushi', colours: 'Green & White' },
  { slug: 'demo-international', name: 'Demo International School', island: 'Malé', colours: 'Navy & Sky Blue' },
]

export const schoolCategories = [
  'Shirts',
  'Trousers & Skirts',
  'Sportswear',
  'Ties, Belts & Badges',
  'Bags & Accessories',
  'Graduation',
] as const

const allSchools = schools.map((s) => s.slug)

export const products: Product[] = [
  {
    slug: 'school-shirt-white-short-sleeve',
    name: 'Classic School Shirt — Short Sleeve',
    category: 'Shirts',
    division: 'school',
    price: 185,
    sizes: ['22', '24', '26', '28', '30', '32', '34', '36'],
    colours: ['White', 'Sky Blue'],
    stock: 120,
    image: '/images/school-uniform.jpg',
    description:
      'Breathable poly-cotton weave cut for Maldivian heat. Reinforced collar, double-stitched seams and a pocket ready for your school badge.',
    schools: allSchools,
  },
  {
    slug: 'school-trousers-navy',
    name: 'Tailored School Trousers',
    category: 'Trousers & Skirts',
    division: 'school',
    price: 245,
    sizes: ['22', '24', '26', '28', '30', '32', '34'],
    colours: ['Navy', 'Grey', 'Black'],
    stock: 64,
    image: '/images/hero-students.jpg',
    description: 'Adjustable waist, durable twill and a crisp finish that holds through a full school year.',
    schools: ['demo-school-hulhumale', 'demo-international', 'demo-school-male'],
  },
  {
    slug: 'pleated-school-skirt',
    name: 'Pleated School Skirt',
    category: 'Trousers & Skirts',
    division: 'school',
    price: 260,
    sizes: ['22', '24', '26', '28', '30', '32'],
    colours: ['Navy', 'Maroon', 'Green'],
    stock: 8,
    image: '/images/school-uniform.jpg',
    description: 'Knife pleats stitched to stay sharp, with an elastic-back waistband for growing students.',
    schools: allSchools,
  },
  {
    slug: 'pinafore-dress',
    name: 'School Pinafore',
    category: 'Trousers & Skirts',
    division: 'school',
    price: 320,
    sizes: ['20', '22', '24', '26', '28'],
    colours: ['Navy', 'White'],
    stock: 32,
    image: '/images/hero-students.jpg',
    description: 'Modest full-length pinafore in lightweight fabric, designed for comfort through long school days.',
    schools: ['demo-school-hulhumale', 'demo-school-kulhudhuffushi'],
  },
  {
    slug: 'school-tie',
    name: 'School Tie',
    category: 'Ties, Belts & Badges',
    division: 'school',
    price: 75,
    sizes: ['Junior', 'Senior'],
    colours: ['Navy', 'Maroon', 'Green'],
    stock: 200,
    image: '/images/school-uniform.jpg',
    description: 'Woven tie with optional school stripe. Available in junior and senior lengths.',
    schools: allSchools,
  },
  {
    slug: 'school-belt',
    name: 'School Belt',
    category: 'Ties, Belts & Badges',
    division: 'school',
    price: 95,
    sizes: ['S', 'M', 'L'],
    colours: ['Black', 'Navy'],
    stock: 0,
    image: '/images/school-uniform.jpg',
    description: 'Durable belt with a smooth buckle, sized for primary and secondary students.',
    schools: allSchools,
  },
  {
    slug: 'embroidered-badge',
    name: 'Embroidered School Badge',
    category: 'Ties, Belts & Badges',
    division: 'school',
    price: 45,
    sizes: ['Standard'],
    colours: ['School colours'],
    stock: 300,
    image: '/images/embroidery.jpg',
    description: 'Embroidered in-house on our multi-head machines for consistent, long-lasting detail.',
    schools: allSchools,
  },
  {
    slug: 'sports-tshirt',
    name: 'House Sports T-Shirt',
    category: 'Sportswear',
    division: 'school',
    price: 150,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colours: ['Red', 'Blue', 'Green', 'Yellow'],
    stock: 85,
    image: '/images/hero-students.jpg',
    description: 'Quick-dry fabric for sports days and PE lessons, available in house colours.',
    schools: allSchools,
  },
  {
    slug: 'school-bag',
    name: 'Everyday School Bag',
    category: 'Bags & Accessories',
    division: 'school',
    price: 420,
    sizes: ['Standard'],
    colours: ['Navy', 'Black'],
    stock: 22,
    image: '/images/hero-students.jpg',
    description: 'Padded straps, a laptop sleeve and water-resistant base for island weather.',
    schools: allSchools,
  },
  {
    slug: 'graduation-gown',
    name: 'Graduation Gown & Stole',
    category: 'Graduation',
    division: 'school',
    price: 650,
    sizes: ['S', 'M', 'L', 'XL'],
    colours: ['Purple & Gold', 'Navy & Gold', 'Black & Gold'],
    stock: 40,
    image: '/images/graduation.jpg',
    description: 'Ceremonial gown with a satin stole, finished by our tailoring team for a dignified fit.',
    schools: allSchools,
  },
]

export const corporateCategories = [
  { title: 'Government & Institutional', body: 'Dignified, consistent uniforms for ministries, councils and public institutions.' },
  { title: 'Office & Administrative', body: 'Tailored shirts, trousers, blouses and suits that carry your identity.' },
  { title: 'Security & Operations', body: 'Hard-wearing uniforms with practical pockets, reinforcements and insignia.' },
  { title: 'Industrial & Utility', body: 'Coveralls and utility workwear built for heat, salt air and long shifts.' },
  { title: 'Custom Branded Apparel', body: 'Polos, T-shirts and caps for teams, events and campaigns.' },
  { title: 'Embroidery & Printing', body: 'In-house logo embroidery and printing for crisp, durable branding.' },
]

export const hospitalityCategories = [
  { title: 'Restaurants & Cafés', body: 'Front-of-house shirts, aprons and service wear.', image: '/images/crafted-for-every-profession.jpeg' },
  { title: 'Chefs & Kitchens', body: 'Chef jackets, trousers, aprons and kitchen essentials.', image: '/images/crafted-for-every-profession.jpeg' },
  { title: 'Hotels & Resorts', body: 'Reception, guest services and island resort uniforms.', image: '/images/corporate-staff-team.png' },
  { title: 'Retail & Customer Service', body: 'Smart, comfortable uniforms for shop floors and counters.', image: '/images/corporate-uniforms-island-shore.png' },
  { title: 'Healthcare & Medical', body: 'Scrubs, tunics and clinic wear in easy-care fabrics.', image: '/images/tailor.jpg' },
  { title: 'Housekeeping & Service', body: 'Durable, breathable service uniforms for daily wear.', image: '/images/corporate-staff-team.png' },
]

export type Location = {
  id: string
  name: string
  island: string
  address: string
  phone: string
  mapQuery: string
}

export const locations: Location[] = [
  { id: 'kanbulo-fehun', name: 'Kanbulo Fehun', island: 'Hulhumalé', address: 'Maavaharu-4, Ground Floor, Nirolhumagu No 8, Hulhumalé, Republic of Maldives', phone: '+960 7269925', mapQuery: 'Maavaharu-4 Nirolhumagu No 8 Hulhumale Maldives' },
  { id: 'kanbulo-fehun-kulhudhufushi', name: 'Kanbulo Fehun (Khulhudhufushi)', island: 'Kulhudhuffushi', address: 'Rannaru, Ground Floor, Ameenee Magu, Khulhudhufushi City, Republic of Maldives', phone: '+960 7679925', mapQuery: 'Rannaru Ameenee Magu Kulhudhuffushi Maldives' },
  { id: 'kanbulo-wear', name: 'Kanbulo Wear', island: 'Malé', address: 'G. Meenaz Villa, Ground Floor, Raadhafathi Hingun, Malé, Republic of Maldives', phone: '+960 7369925', mapQuery: 'G Meenaz Villa Raadhafathi Hingun Male Maldives' },
  { id: 'kanbulo-uniform-store', name: 'Kanbulo Uniform Store', island: 'Hulhumalé', address: 'Maavaharu 3, Ground Floor, Nirolhumagu No 8, Hulhumalé, Republic of Maldives', phone: '+960 7559925', mapQuery: 'Maavaharu 3 Nirolhumagu No 8 Hulhumale Maldives' },
  { id: 'kanbulo-attire', name: 'Kanbulo Attire', island: 'Hulhumalé', address: 'Maavaharu 4, Ground Floor, Nirolhumagu No 8, Hulhumalé, Republic of Maldives', phone: '+960 7559925', mapQuery: 'Maavaharu 4 Nirolhumagu No 8 Hulhumale Maldives' },
]

export type Project = {
  slug: string
  title: string
  category: 'School' | 'Corporate' | 'Hospitality' | 'Institutional'
  image: string
  summary: string
}

// Demo portfolio entries. Replace with real, client-approved projects via the admin portal.
export const projects: Project[] = [
  { slug: 'demo-school-rollout', title: 'Sample project — School uniform rollout', category: 'School', image: '/images/hero-students.jpg', summary: 'Placeholder entry illustrating a full school uniform programme from sizing to delivery.' },
  { slug: 'demo-corporate-refresh', title: 'Sample project — Corporate uniform refresh', category: 'Corporate', image: '/images/tailored-every-profession.jpeg', summary: 'Placeholder entry illustrating a branded office uniform with embroidered logo.' },
  { slug: 'demo-kitchen-brigade', title: 'Sample project — Kitchen brigade workwear', category: 'Hospitality', image: '/images/crafted-for-every-profession.jpeg', summary: 'Placeholder entry illustrating chef jackets and aprons for a restaurant team.' },
  { slug: 'demo-resort-team', title: 'Sample project — Resort front-of-house', category: 'Hospitality', image: '/images/corporate-staff-team.png', summary: 'Placeholder entry illustrating resort reception uniforms with custom piping.' },
  { slug: 'demo-graduation', title: 'Sample project — Graduation ceremony', category: 'Institutional', image: '/images/graduation.jpg', summary: 'Placeholder entry illustrating graduation gowns and stoles for a ceremony.' },
  { slug: 'demo-embroidery', title: 'Sample project — Logo embroidery run', category: 'Corporate', image: '/images/embroidery.jpg', summary: 'Placeholder entry illustrating a bulk embroidery order on polo shirts.' },
]

export type Post = {
  slug: string
  title: string
  category: 'School Guides' | 'Textile Care' | 'Company News' | 'Craftsmanship'
  excerpt: string
  image: string
  body: string[]
}

export const posts: Post[] = [
  {
    slug: 'school-uniform-sizing-guide',
    title: 'How to choose the right school uniform size',
    category: 'School Guides',
    excerpt: 'A simple guide for parents: measuring at home, allowing room to grow and when to visit us for a fitting.',
    image: '/images/hero-students.jpg',
    body: [
      'Measure chest, waist and length with a soft tape while your child wears light clothing.',
      'Allow a little room to grow — around one size up for younger students mid-year — without compromising a neat fit.',
      'If you are unsure, visit any Kan’bulo location for a free fitting before term begins.',
    ],
  },
  {
    slug: 'caring-for-uniforms-in-island-climate',
    title: 'Caring for uniforms in a humid island climate',
    category: 'Textile Care',
    excerpt: 'Keep whites bright and fabrics crisp through heat, humidity and salty air.',
    image: '/images/school-uniform.jpg',
    body: [
      'Wash in cool water and turn garments inside out to protect embroidery and colour.',
      'Dry in shade where possible: strong sun can fade dark fabrics over time.',
      'Iron on the reverse side for badges and embroidered logos.',
    ],
  },
  {
    slug: 'inside-our-embroidery-studio',
    title: 'Inside our embroidery studio',
    category: 'Craftsmanship',
    excerpt: 'How a logo becomes stitches: digitising, thread selection and quality checks.',
    image: '/images/embroidery.jpg',
    body: [
      'Every logo begins as a digitised file that tells the machine where each stitch goes.',
      'We test-stitch on matching fabric, then check density, colour and alignment before production.',
      'Each finished piece is inspected by hand before it is folded and packed.',
    ],
  },
]

export function formatMVR(value: number) {
  return `MVR ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function stockLabel(stock: number) {
  if (stock === 0) return { label: 'Out of stock', tone: 'out' as const }
  if (stock < 10) return { label: `Only ${stock} left`, tone: 'low' as const }
  return { label: 'In stock', tone: 'in' as const }
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug)
}
