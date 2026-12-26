import { ThemeProvider } from './context/ThemeContext'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Story from './components/Story'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Education from './components/Education'
import Extras from './components/Extras'
import Blogs from './components/Blogs'
import Contact from './components/Contact'
import GameHub from './components/games/GameHub'
import Footer from './components/Footer'
import Companion from './components/Companion'
import { BackToTop } from './components/Floating'
import AskAI from './components/AskAI'

// Sheet order: 00 index → 01–03 story → 04 work → 05 builds → 06 systems →
// 07 record → 08 commendations → 09 notes → 10 training → 11 contact.
export default function App() {
  return (
    <ThemeProvider>
      <a
        href="#experience"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn-ink"
      >
        Skip to work experience
      </a>
      <ScrollProgress />
      <Navbar />

      <main>
        <Hero />
        <Story />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Extras />
        <Blogs />
        <GameHub />
        <Contact />
      </main>

      <Footer />
      <Companion />
      <BackToTop />
      <AskAI />
    </ThemeProvider>
  )
}
