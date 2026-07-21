'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Sparkles, Trash2 } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/lib/use-translation'
import { clientApi } from '@/lib/client-api'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

const DRAFT_KEY = 'gm-sales-cms-blog-draft'

interface BlogPost {
  id: number
  title: { rendered: string } | string
  excerpt?: { rendered: string }
  content?: { rendered: string } | string
  date: string
  status: string
}

type LocalDraft = { topic: string; content: string; updatedAt: string }

function titleOf(post: BlogPost) {
  return typeof post.title === 'string'
    ? post.title
    : post.title.rendered.replace(/<[^>]*>/g, '')
}

function excerptOf(post: BlogPost) {
  return post.excerpt?.rendered?.replace(/<[^>]*>/g, '') || ''
}

function loadDraft(): LocalDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as LocalDraft
    if (!parsed?.content) return null
    return parsed
  } catch {
    return null
  }
}

function saveDraft(draft: LocalDraft | null) {
  try {
    if (!draft) localStorage.removeItem(DRAFT_KEY)
    else localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    /* ignore quota */
  }
}

export default function Blog() {
  const { t } = useTranslation('pages')
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [writeEnabled, setWriteEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [topicInput, setTopicInput] = useState('')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await clientApi.getPosts()
      setPosts(data.posts || [])
      setWriteEnabled(Boolean((data as { writeEnabled?: boolean }).writeEnabled))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chyba blogu')
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const draft = loadDraft()
    if (draft) {
      setTopicInput(draft.topic || '')
      setGeneratedContent(draft.content)
    }
    load()
  }, [])

  useEffect(() => {
    if (generatedContent) {
      saveDraft({
        topic: topicInput,
        content: generatedContent,
        updatedAt: new Date().toISOString(),
      })
    }
  }, [generatedContent, topicInput])

  const handleGeneratePost = async () => {
    if (!topicInput.trim()) return
    setGenerating(true)
    setError(null)
    try {
      const res = await clientApi.mistral('generateBlogPost', {
        language: 'sk',
        topic: topicInput,
      })
      setGeneratedContent(res.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI chyba')
    } finally {
      setGenerating(false)
    }
  }

  const clearLocalDraft = () => {
    setGeneratedContent(null)
    setTopicInput('')
    saveDraft(null)
  }

  const handleSaveToWp = async () => {
    if (!generatedContent || !topicInput.trim()) return
    setSaving(true)
    setError(null)
    try {
      await clientApi.createPost({
        title: topicInput,
        content: generatedContent,
        status: 'draft',
      })
      clearLocalDraft()
      setDialogOpen(false)
      await load()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Uloženie zlyhalo — draft ostáva uložený v prehliadači',
      )
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async (post: BlogPost) => {
    try {
      await clientApi.updatePost(post.id, { status: 'publish' })
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publish zlyhal')
    }
  }

  const handleDelete = async (post: BlogPost) => {
    if (!confirm('Naozaj zmazať článok?')) return
    try {
      await clientApi.deletePost(post.id)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mazanie zlyhalo')
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <div className="flex-1 space-y-6 p-6 animate-fade-up">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{t('blog.title')}</h1>
            <p className="text-muted-foreground">WordPress články + AI generovanie</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Sparkles className="mr-2 h-4 w-4" />
                Generovať s AI
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Generovať nový článok</DialogTitle>
                <DialogDescription>
                  Téma → AI obsah. Draft sa ukladá v prehliadači, kým ho neuložíš do WP.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Téma</Label>
                  <Input value={topicInput} onChange={(e) => setTopicInput(e.target.value)} />
                </div>
                {!generatedContent ? (
                  <Button
                    className="w-full"
                    onClick={handleGeneratePost}
                    disabled={generating || !topicInput.trim()}
                  >
                    {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Generovať
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div
                      className="prose prose-sm max-h-96 overflow-y-auto rounded-lg bg-muted p-4"
                      dangerouslySetInnerHTML={{ __html: generatedContent }}
                    />
                    <Button className="w-full" onClick={handleSaveToWp} disabled={saving || !writeEnabled}>
                      {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {writeEnabled ? 'Uložiť do WordPressu' : 'WP zápis nie je nastavený'}
                    </Button>
                    {!writeEnabled && (
                      <p className="text-xs text-amber-700">
                        Chýba WORDPRESS_APP_USER / WORDPRESS_APP_PASSWORD. AI draft ostáva tu a na
                        stránke Blog.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {!writeEnabled && !loading && (
          <Card className="border-amber-200/70 bg-amber-50/80">
            <CardContent className="space-y-1 pt-6 text-sm text-amber-900">
              <p className="font-medium">WordPress zápis nie je nakonfigurovaný</p>
              <p>
                Na Vercel nastav <code className="text-xs">WORDPRESS_APP_USER</code> a{' '}
                <code className="text-xs">WORDPRESS_APP_PASSWORD</code> (Application Password z WP),
                potom redeploy. AI draft sa nestratí — ukladá sa v prehliadači.
              </p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="border-red-200/60 bg-red-50/70">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {generatedContent && (
          <Card className="border-emerald-200/60">
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <h2 className="font-semibold">{topicInput || 'AI draft'}</h2>
                    <Badge variant="secondary">lokálny draft</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Uložené v prehliadači — nezmizne po zatvorení dialógu
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={handleSaveToWp} disabled={saving || !writeEnabled}>
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Uložiť do WP
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setDialogOpen(true)}>
                    Upraviť / znova generovať
                  </Button>
                  <Button size="sm" variant="ghost" onClick={clearLocalDraft}>
                    <Trash2 className="mr-1 h-4 w-4" />
                    Zahodiť
                  </Button>
                </div>
              </div>
              <div
                className="prose prose-sm max-h-80 overflow-y-auto rounded-xl border border-white/50 bg-white/40 p-4"
                dangerouslySetInnerHTML={{ __html: generatedContent }}
              />
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              {t('blog.noData')}
              <p className="mt-2 text-xs">
                Na cms.growmedica.cz je momentálne 0 publikovaných článkov. Po nastavení App Password
                uvidíš aj drafty.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <h3 className="font-semibold">{titleOf(post)}</h3>
                      <Badge variant="secondary">{post.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{excerptOf(post)}</p>
                  </div>
                  <div className="flex items-center justify-between border-t pt-4">
                    <p className="text-xs text-muted-foreground">
                      {new Date(post.date).toLocaleDateString('sk-SK')}
                    </p>
                    <div className="flex gap-2">
                      {post.status !== 'publish' && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!writeEnabled}
                          onClick={() => handlePublish(post)}
                        >
                          Publikovať
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!writeEnabled}
                        onClick={() => handleDelete(post)}
                      >
                        {t('common.delete')}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
