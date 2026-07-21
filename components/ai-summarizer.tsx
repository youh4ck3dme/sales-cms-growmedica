'use client'

import type React from 'react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Loader2, Sparkles } from 'lucide-react'
import { useMistral } from '@/lib/use-mistral'
import { useLanguage } from '@/lib/language-context'

interface AISummarizerProps {
  data: Record<string, any>
  title: string
  type?: 'order' | 'customer' | 'general'
}

export function AISummarizer({ data, title, type = 'general' }: AISummarizerProps) {
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { summarizeOrder, chat } = useMistral()
  const { language } = useLanguage()

  const handleSummarize = async () => {
    setLoading(true)
    try {
      let result: string | null = null

      if (type === 'order') {
        result = await summarizeOrder(data)
      } else {
        result = await chat(
          language === 'sk'
            ? `Vytvor krátke zhrnutie týchto dát:\n${JSON.stringify(data)}`
            : `Create a brief summary of this data:\n${JSON.stringify(data)}`,
        )
      }

      if (result) {
        setSummary(result)
      }
    } catch (error) {
      console.error('Summarization error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          title={language === 'sk' ? 'Sumarizovať s AI' : 'Summarize with AI'}
        >
          <Sparkles className="h-4 w-4" />
          <span className="sr-only">Summarize</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {language === 'sk' ? 'AI zhrnutie dát' : 'AI summary of data'}
          </DialogDescription>
        </DialogHeader>

        {!summary ? (
          <Button className="w-full" onClick={handleSummarize} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {language === 'sk' ? 'Sumarizujem...' : 'Summarizing...'}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                {language === 'sk' ? 'Generovať zhrnutie' : 'Generate Summary'}
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{summary}</p>
            </div>
            <Button className="w-full" onClick={() => setSummary(null)}>
              {language === 'sk' ? 'Nové zhrnutie' : 'New Summary'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
