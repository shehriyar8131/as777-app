import { useState } from 'react'
import Banner from '../components/Banner'
import PromoIconsRow from '../components/PromoIconsRow'
import AnnouncementBar from '../components/AnnouncementBar'
import CategoryNav from '../components/CategoryNav'
import GamesSection from '../components/GamesSection'

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('hot')

  return (
    <main>
      <Banner />
      <PromoIconsRow />
      <AnnouncementBar />
      <CategoryNav active={activeCategory} onChange={setActiveCategory} />
      <GamesSection activeCategory={activeCategory} />
    </main>
  )
}
