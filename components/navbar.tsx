'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      setIsAuthenticated(!!session)
    }

    checkAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session)
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setIsAuthenticated(false)
  }

  const isAuthPage =
    pathname === '/auth/login' || pathname === '/auth/sign-up'

  return (
    <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-bold text-foreground hover:opacity-80"
          >
            Send
          </Link>

          {!isAuthPage && (
            <div className="flex gap-4">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/upload"
                    className="text-sm text-foreground hover:text-accent"
                  >
                    Upload
                  </Link>
                  <Link
                    href="/files"
                    className="text-sm text-foreground hover:text-accent"
                  >
                    My Files
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-foreground hover:text-accent"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="text-sm text-foreground hover:text-accent"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/sign-up"
                    className="rounded bg-accent px-3 py-1 text-sm font-medium text-accent-foreground hover:opacity-90"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
