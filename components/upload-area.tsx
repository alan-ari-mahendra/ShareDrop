'use client'

import { useState, useRef } from 'react'
import { Upload } from 'lucide-react'

interface UploadAreaProps {
  onFilesSelected: (files: File[]) => void
  isLoading?: boolean
}

export function UploadArea({
  onFilesSelected,
  isLoading = false,
}: UploadAreaProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true)
    } else if (e.type === 'dragleave') {
      setIsDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files)
      onFilesSelected(files)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      onFilesSelected(files)
    }
  }

  const handleClick = () => {
    inputRef.current?.click()
  }

  return (
    <div
      className={`relative w-full cursor-pointer rounded-lg border-2 border-dashed transition-colors ${
        isDragActive
          ? 'border-accent bg-accent/5'
          : 'border-border bg-muted/30 hover:border-accent/50'
      } ${isLoading ? 'opacity-50' : ''}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleChange}
        className="hidden"
        disabled={isLoading}
      />

      <div className="flex flex-col items-center justify-center px-6 py-12 sm:py-16">
        <Upload className="mb-4 h-12 w-12 text-accent" />
        <h3 className="mb-2 text-lg font-semibold text-foreground">
          Drop files here
        </h3>
        <p className="text-sm text-muted-foreground">
          or click to select files from your computer
        </p>
      </div>
    </div>
  )
}
