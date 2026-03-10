import Link from 'next/link'
import { FeatureHighlights } from '@/components/feature-highlights'

export const metadata = {
  title: 'Send - Simple File Sharing',
  description: 'Share files securely and instantly with shareable links',
}

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Soft gradient background + decorative blurs */}
      <div className="fixed inset-0 -z-10 bg-linear-to-b from-background via-background to-muted/30" />
      <div className="pointer-events-none fixed -top-40 -right-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none fixed top-1/2 -left-32 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        {/* Hero */}
        <section className="relative mb-20 text-center">
          <div className="mx-auto max-w-3xl">
            <p className="mb-4 text-sm font-medium uppercase tracking-widest text-accent">
              Simple file sharing
            </p>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
              <span className="text-balance bg-linear-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                Share files instantly, securely
              </span>
            </h1>
            <p className="mb-10 text-lg text-muted-foreground sm:text-xl">
              No signups. No complexity. Just upload and share.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/upload"
                className="rounded-xl bg-accent px-8 py-3.5 font-medium text-accent-foreground shadow-lg shadow-accent/20 transition hover:opacity-95 hover:shadow-accent/30"
              >
                Start Sharing
              </Link>
              <Link
                href="/auth/sign-up"
                className="rounded-xl border border-border/80 bg-background/60 px-8 py-3.5 font-medium text-foreground backdrop-blur-sm transition hover:bg-muted/50"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>

        {/* Features - glass cards */}
        <section className="mb-20">
          <FeatureHighlights />
        </section>

        {/* How It Works - single glass card */}
        <section className="rounded-2xl border border-glass-border bg-card/80 p-8 shadow-xl shadow-foreground/5 backdrop-blur-xl sm:p-12">
          <h2 className="mb-10 text-center text-2xl font-bold text-card-foreground sm:text-3xl">
            Three simple steps
          </h2>

          <div className="grid gap-10 sm:grid-cols-3">
            {[
              { num: '1', title: 'Upload', desc: 'Select files from your computer' },
              { num: '2', title: 'Share', desc: 'Get an instant shareable link' },
              { num: '3', title: 'Done', desc: 'Recipients download securely' },
            ].map((step) => (
              <div key={step.num} className="relative text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 font-bold text-accent shadow-inner">
                  {step.num}
                </div>
                <h3 className="mb-2 font-semibold text-card-foreground">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
