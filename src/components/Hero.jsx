import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getUserDetails, getSocialProfiles, getExperience, isApiConfigured } from '../services/api'
import { openAskAI } from './AskAI'
import { Skeleton } from './Skeleton'
import { RichText } from './RichText'

export default function Hero() {
  const { data: user, loading: uLoading, error: uError } = useFetch(getUserDetails)
  const { data: social, loading: sLoading } = useFetch(getSocialProfiles)
  const { data: experience } = useFetch(getExperience)
  const ref = useFadeIn(100)

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ')
  // The profile has no job-title field (its `role` is the CMS account role),
  // so the headline comes from the current (or most recent) experience.
  const currentJob = experience?.find(e => e.ongoing) ?? experience?.[0]
  const locationLabel = user?.location?.state || user?.location?.country
  const subtitle = [currentJob?.title, locationLabel].filter(Boolean).join(' · ')
  const initials = fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  return (
    <section id="about" className="min-h-screen flex items-center pt-24 pb-16 px-6 max-w-6xl mx-auto">
      <div ref={ref} className="fade-up w-full grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-16 items-center">

        {/* Left */}
        <div>
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs font-semibold text-accent tracking-widest uppercase">Available for work</span>
          </div>

          {/* Name */}
          {uLoading ? (
            <>
              <Skeleton className="h-16 w-80 mb-3" />
              <Skeleton className="h-8 w-56 mb-6" />
            </>
          ) : (
            <>
              <h1 className="font-display text-5xl md:text-7xl leading-none tracking-tight text-zinc-800 dark:text-zinc-100 mb-2">
                {user?.first_name}{' '}
                <em className="text-accent not-italic">{user?.last_name}</em>
              </h1>
              {subtitle && (
                <p className="text-lg text-zinc-500 dark:text-zinc-400 font-light mb-6 tracking-tight">
                  {subtitle}
                </p>
              )}
              {uError && !user && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
                  Profile couldn't be loaded ({uError}).
                </p>
              )}
            </>
          )}

          {/* About */}
          {uLoading ? (
            <div className="space-y-2 mb-10">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
          ) : (
            <RichText
              text={user?.about}
              className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-10"
            />
          )}

          {/* CTAs */}
          <div className="flex flex-wrap gap-3 mb-10">
            <a
              href="#projects"
              className="px-6 py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-colors btn-click shadow-md shadow-accent/20"
            >
              View Projects →
            </a>
            <a
              href="#contact"
              className="px-6 py-3 bg-light-bg2 dark:bg-dark-bg2 border border-light-border dark:border-dark-border text-zinc-700 dark:text-zinc-300 text-sm font-semibold rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors btn-click"
            >
              Get in Touch
            </a>
            {isApiConfigured && (
              <button
                type="button"
                onClick={() => openAskAI()}
                className="px-6 py-3 border border-accent/40 text-accent text-sm font-semibold rounded-xl hover:bg-accent/10 transition-colors btn-click"
              >
                ✨ Ask AI about me
              </button>
            )}
          </div>

          {/* Social links */}
          {!sLoading && social && (
            <div className="flex items-center gap-4">
              {social.github_url && (
                <a href={social.github_url} target="_blank" rel="noreferrer"
                  className="text-zinc-400 hover:text-accent transition-colors link-underline text-sm">
                  GitHub
                </a>
              )}
              {social.linkedin_url && (
                <a href={social.linkedin_url} target="_blank" rel="noreferrer"
                  className="text-zinc-400 hover:text-accent transition-colors link-underline text-sm">
                  LinkedIn
                </a>
              )}
              {social.twitter_url && (
                <a href={social.twitter_url} target="_blank" rel="noreferrer"
                  className="text-zinc-400 hover:text-accent transition-colors link-underline text-sm">
                  Twitter
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right — avatar + decorative */}
        <div className="flex justify-center lg:justify-end">
          <div className="relative">
            {/* Decorative ring */}
            <div className="absolute -inset-4 rounded-full border border-accent/20 border-dashed animate-spin" style={{ animationDuration: '20s' }} />
            <div className="absolute -inset-8 rounded-full border border-accent/10" />

            {uLoading ? (
              <Skeleton className="w-56 h-56 rounded-full" />
            ) : user?.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt={fullName}
                className="w-56 h-56 rounded-full object-cover border-4 border-light-surface dark:border-dark-surface shadow-2xl relative z-10"
              />
            ) : (
              <div
                aria-label={fullName || 'Profile'}
                className="w-56 h-56 rounded-full flex items-center justify-center bg-accent/10 text-accent font-display text-6xl border-4 border-light-surface dark:border-dark-surface shadow-2xl relative z-10"
              >
                {initials}
              </div>
            )}

            {/* Floating chip */}
            <div className="absolute -bottom-4 -right-4 z-20 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl px-4 py-2 shadow-lg">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Open to</p>
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">Full-time roles</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
