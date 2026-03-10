'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UploadArea } from '@/components/upload-area'
import { Loader2, X, Copy, Check } from 'lucide-react'

interface UploadedFile {
  id: string
  filename: string
  size: number
}

export default function UploadPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [shareLink, setShareLink] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const router = useRouter()

  const handleFilesSelected = async (files: File[]) => {
    setIsUploading(true)

    try {
      const newFiles: UploadedFile[] = []

      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          const error = await response.json()
          console.error('Upload failed:', error)
          continue
        }

        const { file: uploadedFile } = await response.json()
        newFiles.push({
          id: uploadedFile.id,
          filename: uploadedFile.filename,
          size: uploadedFile.size,
        })
      }

      setUploadedFiles((prev) => [...prev, ...newFiles])
    } catch (error) {
      console.error('Upload error:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleShare = async () => {
    if (uploadedFiles.length === 0) return

    // Create a share with all uploaded files
    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_ids: uploadedFiles.map((f) => f.id),
        }),
      })

      if (!response.ok) {
        console.error('Failed to create share')
        return
      }

      const { share } = await response.json()
      const link = `${window.location.origin}/share/${share.id}`
      setShareLink(link)
    } catch (error) {
      console.error('Share error:', error)
    }
  }

  const copyToClipboard = async () => {
    if (!shareLink) return
    await navigator.clipboard.writeText(shareLink)
    setCopiedId('link')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Upload Files</h1>
          <p className="mt-2 text-muted-foreground">
            Add files to share with others
          </p>
        </div>

        {/* Upload Area */}
        <UploadArea onFilesSelected={handleFilesSelected} isLoading={isUploading} />

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="mt-8">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Uploaded Files ({uploadedFiles.length})
            </h2>
            <div className="space-y-2 rounded-lg border border-border bg-card p-4">
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between rounded bg-muted/30 p-3"
                >
                  <div>
                    <p className="font-medium text-card-foreground">
                      {file.filename}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatBytes(file.size)}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setUploadedFiles((prev) =>
                        prev.filter((f) => f.id !== file.id)
                      )
                    }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X size={20} />
                  </button>
                </div>
              ))}
            </div>

            {/* Share Button */}
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleShare}
                disabled={shareLink !== null}
                className="rounded bg-accent px-8 py-3 font-medium text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {shareLink ? 'Share Link Created' : 'Create Share Link'}
              </button>
            </div>
          </div>
        )}

        {/* Share Link Display */}
        {shareLink && (
          <div className="mt-8 rounded-lg border border-border bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-card-foreground">
              Share Link Ready
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareLink}
                className="flex-1 rounded border border-input bg-background px-3 py-2 text-foreground"
              />
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 rounded bg-muted px-4 py-2 text-foreground hover:bg-muted/80"
              >
                {copiedId === 'link' ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Share this link with anyone to let them download your files
            </p>
          </div>
        )}

        {isUploading && (
          <div className="mt-8 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="animate-spin" size={20} />
            <span>Uploading...</span>
          </div>
        )}
      </div>
    </div>
  )
}
