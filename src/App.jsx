import { ThemeProvider } from './context/ThemeContext'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Education from './components/Education'
import Extras from './components/Extras'
import Blogs from './components/Blogs'
import Contact from './components/Contact'
import GameHub from './components/games/GameHub'
import Footer from './components/Footer'
import { BackToTop, VisitorBadge } from './components/Floating'
import AskAI from './components/AskAI'

export default function App() {
  return (
    <ThemeProvider>
      <ScrollProgress />
      <Navbar />

      <main>
        <Hero />

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <Experience />

        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <Skills />

        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <Projects />

        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <Education />

        {/* Renders its own divider; hidden when the CMS has no extras */}
        <Extras />

        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <Blogs />

        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <GameHub />

        <div className="max-w-6xl mx-auto px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
        </div>

        <Contact />
      </main>

      <Footer />
      <BackToTop />
      <VisitorBadge />
      <AskAI />
    </ThemeProvider>
  )
}
