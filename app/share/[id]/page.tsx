'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Download, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface FileInfo {
  id: string
  filename: string
  size: number
  storage_path: string
}

export default function SharePage() {
  const params = useParams()
  const shareId = params.id as string
  const [files, setFiles] = useState<FileInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    const fetchShare = async () => {
      try {
        // Fetch share data
        const { data: shareData, error: shareError } = await supabase
          .from('shares')
          .select('file_ids')
          .eq('id', shareId)
          .single()

        if (shareError || !shareData) {
          setError('Share not found')
          return
        }

        // Fetch file details
        const { data: filesData, error: filesError } = await supabase
          .from('files')
          .select('id, filename, size, storage_path')
          .in('id', shareData.file_ids)

        if (filesError) {
          setError('Failed to load files')
          return
        }

        setFiles(filesData || [])
      } catch (err) {
        setError('An error occurred')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchShare()
  }, [shareId, supabase])

  const handleDownload = async (file: FileInfo) => {
    setDownloadingId(file.id)
    try {
      // Get signed download URL
      const { data, error } = await supabase.storage
        .from('Portfolio')
        .createSignedUrl(file.storage_path, 3600)

      if (error || !data) {
        setError('Failed to download file')
        return
      }

      // Trigger download
      const link = document.createElement('a')
      link.href = data.signedUrl
      link.download = file.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('Download error:', err)
      setError('Failed to download file')
    } finally {
      setDownloadingId(null)
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="animate-spin" size={24} />
          <span>Loading share...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">Share Not Found</h1>
          <p className="mt-2 text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  if (files.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">No Files</h1>
          <p className="mt-2 text-muted-foreground">
            This share contains no files
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground">Download Files</h1>
          <p className="mt-2 text-muted-foreground">
            {files.length} {files.length === 1 ? 'file' : 'files'} available for download
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4 transition hover:bg-muted/50"
              >
                <div className="flex-1">
                  <p className="font-medium text-card-foreground">
                    {file.filename}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatBytes(file.size)}
                  </p>
                </div>
                <button
                  onClick={() => handleDownload(file)}
                  disabled={downloadingId === file.id}
                  className="ml-4 flex items-center gap-2 rounded bg-accent px-4 py-2 font-medium text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  {downloadingId === file.id ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Downloading
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      Download
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
