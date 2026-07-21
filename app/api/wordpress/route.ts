import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { wordpressFromEnv } from '@/lib/wordpress-server'
import { rateLimit } from '@/lib/rate-limit'

export async function GET() {
  const { session, error } = await requireSession()
  if (error) return error

  const limited = rateLimit(`wp:${session!.user!.email}`, 60)
  if (!limited.ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  const wp = wordpressFromEnv()
  if (!wp) {
    return NextResponse.json({ error: 'WordPress not configured' }, { status: 503 })
  }

  try {
    const posts = await wp.getPosts({ per_page: 100, status: 'any' })
    return NextResponse.json({ posts })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'WordPress error' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  const wp = wordpressFromEnv()
  if (!wp) {
    return NextResponse.json({ error: 'WordPress not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()
    if (!body.title || !body.content) {
      return NextResponse.json({ error: 'title and content required' }, { status: 400 })
    }
    const post = await wp.createPost({
      title: body.title,
      content: body.content,
      status: body.status || 'draft',
    })
    return NextResponse.json({ post })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create post' },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  const wp = wordpressFromEnv()
  if (!wp) {
    return NextResponse.json({ error: 'WordPress not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()
    if (!body.id) {
      return NextResponse.json({ error: 'id required' }, { status: 400 })
    }
    const { id, ...data } = body
    const post = await wp.updatePost(Number(id), data)
    return NextResponse.json({ post })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update post' },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  const wp = wordpressFromEnv()
  if (!wp) {
    return NextResponse.json({ error: 'WordPress not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()
    if (!body.id) {
      return NextResponse.json({ error: 'id required' }, { status: 400 })
    }
    await wp.deletePost(Number(body.id))
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete post' },
      { status: 500 },
    )
  }
}
