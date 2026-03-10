import { Lock, Clock, Share2 } from 'lucide-react'

export function FeatureHighlights() {
  const features = [
    {
      icon: Lock,
      title: 'Secure',
      description: 'Your files are encrypted and protected',
    },
    {
      icon: Clock,
      title: 'Fast',
      description: 'Upload and share in seconds',
    },
    {
      icon: Share2,
      title: 'Simple',
      description: 'Intuitive sharing with shareable links',
    },
  ]

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {features.map((feature) => {
        const Icon = feature.icon
        return (
          <div
            key={feature.title}
            className="rounded-2xl border border-glass-border bg-card/80 p-6 text-center shadow-lg shadow-foreground/5 backdrop-blur-xl transition hover:border-accent/30 hover:shadow-accent/5 sm:p-8"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15">
              <Icon className="h-6 w-6 text-accent" />
            </div>
            <h3 className="mb-2 font-semibold text-card-foreground">
              {feature.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {feature.description}
            </p>
          </div>
        )
      })}
    </div>
  )
}
