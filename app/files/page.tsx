'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Copy, Loader2, Check } from 'lucide-react'

interface FileRecord {
  id: string
  filename: string
  size: number
  created_at: string
  shares: Array<{ id: string }>
}

export default function FilesPage() {
  const [files, setFiles] = useState<FileRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          return
        }

        const { data: filesData, error } = await supabase
          .from('files')
          .select('id, filename, size, created_at, shares(id)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (!error && filesData) {
          setFiles(filesData)
        }
      } catch (err) {
        console.error('Fetch error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchFiles()
  }, [supabase])

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const copyShareLink = async (fileId: string) => {
    const shareData = files.find((f) => f.id === fileId)
    if (shareData?.shares && shareData.shares.length > 0) {
      const link = `${window.location.origin}/share/${shareData.shares[0].id}`
      await navigator.clipboard.writeText(link)
      setCopiedId(fileId)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="animate-spin" size={24} />
          <span>Loading files...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Files</h1>
            <p className="mt-2 text-muted-foreground">
              {files.length} {files.length === 1 ? 'file' : 'files'} uploaded
            </p>
          </div>
          <Link
            href="/upload"
            className="rounded bg-accent px-6 py-2 font-medium text-accent-foreground hover:opacity-90"
          >
            Upload New
          </Link>
        </div>

        {files.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-12 text-center">
            <h2 className="mb-2 text-lg font-semibold text-card-foreground">
              No files yet
            </h2>
            <p className="text-muted-foreground">
              Upload your first file to get started
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-card-foreground">
                    Filename
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-card-foreground">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-card-foreground">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-card-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {files.map((file) => (
                  <tr
                    key={file.id}
                    className="transition hover:bg-muted/30"
                  >
                    <td className="px-6 py-4 text-sm text-card-foreground">
                      {file.filename}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {formatBytes(file.size)}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {formatDate(file.created_at)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {file.shares && file.shares.length > 0 ? (
                        <button
                          onClick={() => copyShareLink(file.id)}
                          className="flex items-center gap-2 text-sm text-accent hover:opacity-80"
                        >
                          {copiedId === file.id ? (
                            <>
                              <Check size={16} />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy size={16} />
                              Copy Link
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Not shared
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
