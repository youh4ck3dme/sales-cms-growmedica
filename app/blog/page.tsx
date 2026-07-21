'use client'

import type React from 'react'
import { useState, useEffect } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Sparkles } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/lib/use-translation'
import { useIntegrationConfig } from '@/lib/use-integration-config'
import { wordPressConnector } from '@/lib/api-connectors/wordpress'
import { useMistral } from '@/lib/use-mistral'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface BlogPost {
  id: number
  title: {
    rendered: string
  }
  excerpt: {
    rendered: string
  }
  content?: {
    rendered: string
  }
  date: string
  status: string
  _links?: {
    author: Array<{ href: string }>
  }
}

export default function Blog() {
  const { t } = useTranslation('pages')
  const { config } = useIntegrationConfig()
  const { generateBlogPost, loading: aiLoading, error: aiError } = useMistral()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [topicInput, setTopicInput] = useState('')
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      setError(null)

      if (!config.wordpress) {
        setError(t('messages.configureAPI'))
        setLoading(false)
        return
      }

      try {
        wordPressConnector.setConfig(config.wordpress)
        const data = await wordPressConnector.getPosts({ per_page: 100, _embed: true })
        setPosts(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Chyba pri načítaní články')
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [config.wordpress, t])

  const handleGeneratePost = async () => {
    if (!topicInput.trim()) return

    setGenerating(true)
    const content = await generateBlogPost(topicInput)
    if (content) {
      setGeneratedContent(content)
    }
    setGenerating(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'publish':
        return 'bg-green-100 text-green-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />

      <div className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('blog.title')}</h1>
            <p className="text-muted-foreground">
              Spravujte svoje blogové články z WordPressu a generujte nový obsah s AI
            </p>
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
                <DialogDescription>
                  Zadajte tému a AI vytvorí obsah vášho článku
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Téma článku</Label>
                  <Input
                    placeholder="Napr. Ako optimalizovať webové stránky..."
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                  />
                </div>

                {!generatedContent && (
                  <Button
                    className="w-full"
                    onClick={handleGeneratePost}
                    disabled={generating || aiLoading || !topicInput.trim()}
                  >
                    {generating || aiLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generujem...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generovať obsah
                      </>
                    )}
                  </Button>
                )}

                {aiError && (
                  <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                    Chyba: {aiError}
                  </div>
                )}

                {generatedContent && (
                  <div className="space-y-3">
                    <div className="bg-muted p-4 rounded-lg max-h-96 overflow-y-auto">
                      <div
                        className="prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: generatedContent }}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setGeneratedContent(null)
                          setTopicInput('')
                        }}
                      >
                        Nový článok
                      </Button>
                      <Button className="flex-1">Uložiť do WordPressu</Button>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">{t('blog.noData')}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">
                          {post.title.rendered.replace(/<[^>]*>/g, '')}
                        </h3>
                        <Badge className={getStatusColor(post.status)}>
                          {post.status === 'publish' ? 'Publikované' : post.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {post.excerpt.rendered.replace(/<[^>]*>/g, '')}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t pt-4">
                      <p className="text-xs text-muted-foreground">
                        {new Date(post.date).toLocaleDateString('sk-SK')}
                      </p>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          {t('common.edit')}
                        </Button>
                        <Button variant="outline" size="sm">
                          {t('common.delete')}
                        </Button>
                      </div>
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
