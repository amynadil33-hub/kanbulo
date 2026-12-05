import { Hero } from '@/components/home/hero'
import { Divisions } from '@/components/home/divisions'
import { Craft, FeaturedProducts, LocationsStrip, QuoteBand, Story } from '@/components/home/home-sections'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Divisions />
      <FeaturedProducts />
      <Craft />
      <Story />
      <LocationsStrip />
      <QuoteBand />
    </>
  )
}
