'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Sparkles } from 'lucide-react'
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

interface BlogPost {
  id: number
  title: { rendered: string } | string
  excerpt?: { rendered: string }
  content?: { rendered: string } | string
  date: string
  status: string
}

function titleOf(post: BlogPost) {
  return typeof post.title === 'string'
    ? post.title
    : post.title.rendered.replace(/<[^>]*>/g, '')
}

function excerptOf(post: BlogPost) {
  return post.excerpt?.rendered?.replace(/<[^>]*>/g, '') || ''
}

export default function Blog() {
  const { t } = useTranslation('pages')
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [topicInput, setTopicInput] = useState('')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await clientApi.getPosts()
      setPosts(data.posts || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chyba blogu')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleGeneratePost = async () => {
    if (!topicInput.trim()) return
    setGenerating(true)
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

  const handleSaveToWp = async () => {
    if (!generatedContent || !topicInput.trim()) return
    setSaving(true)
    try {
      await clientApi.createPost({
        title: topicInput,
        content: generatedContent,
        status: 'draft',
      })
      setGeneratedContent(null)
      setTopicInput('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Uloženie zlyhalo')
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
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <div className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('blog.title')}</h1>
            <p className="text-muted-foreground">WordPress články + AI generovanie</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Sparkles className="h-4 w-4 mr-2" />
                Generovať s AI
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Generovať nový článok</DialogTitle>
                <DialogDescription>Téma → AI obsah → uložiť do WP ako draft</DialogDescription>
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
                    {generating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Generovať
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div
                      className="bg-muted p-4 rounded-lg max-h-96 overflow-y-auto prose prose-sm"
                      dangerouslySetInnerHTML={{ __html: generatedContent }}
                    />
                    <Button className="w-full" onClick={handleSaveToWp} disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      Uložiť do WordPressu
                    </Button>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-sm text-red-700">{error}</p>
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
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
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
                        <Button variant="outline" size="sm" onClick={() => handlePublish(post)}>
                          Publikovať
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => handleDelete(post)}>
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
