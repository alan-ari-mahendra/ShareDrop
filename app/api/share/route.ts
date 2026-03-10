import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get user session
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { file_ids } = body

    if (!file_ids || !Array.isArray(file_ids) || file_ids.length === 0) {
      return NextResponse.json(
        { error: 'Invalid file IDs' },
        { status: 400 }
      )
    }

    // Generate unique share ID
    const shareId = randomBytes(16).toString('hex')

    // Create share record
    const { data: shareData, error: shareError } = await supabase
      .from('shares')
      .insert({
        id: shareId,
        user_id: user.id,
        file_ids: file_ids,
      })
      .select()
      .single()

    if (shareError) {
      console.error('Share creation error:', shareError)
      return NextResponse.json(
        { error: 'Failed to create share' },
        { status: 500 }
      )
    }

    return NextResponse.json({ share: shareData })
  } catch (error) {
    console.error('Share error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
