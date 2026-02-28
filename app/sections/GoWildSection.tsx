'use client'

import React, { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2 } from 'lucide-react'
import { FaCrown, FaBolt, FaTimes, FaCheck, FaLock, FaHeart, FaStar, FaGift } from 'react-icons/fa'

const GO_WILD_AGENT = '69a2c453e02cb30386203650'

interface GoWildSectionProps {
  sampleMode: boolean
  onClose: () => void
  onSubscribe: () => void
}

interface GoWildData {
  conversion_prompt?: string
  indulgence_message?: string
  subscription_benefits?: string[]
  pricing_info?: string
  founders_badge_available?: boolean
  pressure_free_decline?: string
}

const SAMPLE_DATA: GoWildData = {
  conversion_prompt: 'Ready to unlock the full X-plore experience?',
  indulgence_message: 'I am Indulgence, and I am here to show you what lies beyond the surface. Go Wild is not just a subscription -- it is permission to be fully, unapologetically yourself. No judgment, no limitations.',
  subscription_benefits: [
    'Unlimited Dirty Secrets Locker storage',
    'Dark Desires profile customization',
    'Priority in Sparks matching',
    'Unlimited Silver Tongue daily uses',
    'Exclusive Touch Rituals collection',
    'Founders Badge (limited time)',
    'Get Wet Go Wet extended boost (2 hours)',
  ],
  pricing_info: '$14.99/month',
  founders_badge_available: true,
  pressure_free_decline: 'No pressure at all. X-plore is wonderful on its own. You can always come back to this later.',
}

const BENEFIT_ICONS = [FaLock, FaHeart, FaStar, FaBolt, FaGift, FaCrown, FaBolt]

export default function GoWildSection({ sampleMode, onClose, onSubscribe }: GoWildSectionProps) {
  const [data, setData] = useState<GoWildData | null>(null)
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => {
    if (sampleMode) {
      setData(SAMPLE_DATA)
    } else {
      fetchConversion()
    }
  }, [sampleMode])

  const fetchConversion = async () => {
    setLoading(true)
    setStatusMsg('')
    try {
      const result = await callAIAgent('Show the user the Go Wild subscription benefits and pricing. Be enticing but pressure-free.', GO_WILD_AGENT)
      if (result.success && result.response?.result) {
        const d = result.response.result
        setData({
          conversion_prompt: typeof d?.conversion_prompt === 'string' ? d.conversion_prompt : undefined,
          indulgence_message: typeof d?.indulgence_message === 'string' ? d.indulgence_message : undefined,
          subscription_benefits: Array.isArray(d?.subscription_benefits) ? d.subscription_benefits : undefined,
          pricing_info: typeof d?.pricing_info === 'string' ? d.pricing_info : undefined,
          founders_badge_available: typeof d?.founders_badge_available === 'boolean' ? d.founders_badge_available : undefined,
          pressure_free_decline: typeof d?.pressure_free_decline === 'string' ? d.pressure_free_decline : undefined,
        })
      } else {
        setStatusMsg('Could not load subscription details.')
      }
    } catch {
      setStatusMsg('Connection error. Please try again.')
    }
    setLoading(false)
  }

  const benefits = Array.isArray(data?.subscription_benefits) ? data.subscription_benefits : []

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md mx-4 mb-4 sm:mb-0">
        <Card className="bg-card border-border shadow-2xl shadow-[hsl(346,65%,45%)]/20 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-[hsl(346,65%,45%)] via-[hsl(320,55%,55%)] to-[hsl(10,65%,55%)] opacity-20" />
          <Button variant="ghost" size="icon" onClick={onClose} className="absolute top-3 right-3 text-muted-foreground z-10 w-8 h-8">
            <FaTimes className="w-4 h-4" />
          </Button>

          <CardContent className="pt-6 pb-6 relative">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[hsl(346,65%,45%)]" />
                <p className="text-sm text-muted-foreground mt-3">Loading offer...</p>
              </div>
            ) : data ? (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(10,65%,55%)] flex items-center justify-center mb-3 shadow-lg shadow-[hsl(346,65%,45%)]/30">
                    <FaCrown className="w-7 h-7 text-white" />
                  </div>
                  <h2 className="font-serif font-bold text-2xl text-foreground tracking-tight">Go Wild</h2>
                  {data.conversion_prompt && (
                    <p className="text-sm text-muted-foreground mt-1">{data.conversion_prompt}</p>
                  )}
                </div>

                {data.indulgence_message && (
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <FaBolt className="w-4 h-4 text-[hsl(346,65%,45%)] mt-0.5 shrink-0" />
                      <p className="text-sm text-foreground leading-relaxed italic">{data.indulgence_message}</p>
                    </div>
                  </div>
                )}

                {benefits.length > 0 && (
                  <div className="space-y-2.5">
                    {benefits.map((benefit, i) => {
                      const Icon = BENEFIT_ICONS[i % BENEFIT_ICONS.length] ?? FaCheck
                      return (
                        <div key={i} className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-[hsl(346,65%,45%)]/15 flex items-center justify-center shrink-0">
                            <Icon className="w-3 h-3 text-[hsl(346,65%,45%)]" />
                          </div>
                          <span className="text-sm text-foreground">{typeof benefit === 'string' ? benefit : ''}</span>
                        </div>
                      )
                    })}
                  </div>
                )}

                {data.founders_badge_available && (
                  <div className="bg-gradient-to-r from-[hsl(346,65%,45%)]/10 to-[hsl(320,55%,55%)]/10 border border-[hsl(346,65%,45%)]/20 rounded-lg p-3 text-center">
                    <Badge className="bg-gradient-to-r from-[hsl(346,65%,45%)] to-[hsl(320,55%,55%)] text-white border-none">
                      <FaCrown className="w-3 h-3 mr-1" />Founders Badge Available
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1.5">Limited time -- early subscribers get an exclusive profile badge</p>
                  </div>
                )}

                <Separator className="bg-border" />

                <div className="text-center">
                  <p className="text-3xl font-bold text-foreground tracking-tight">{data.pricing_info ?? '$14.99/month'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Cancel anytime</p>
                </div>

                <div className="space-y-2.5">
                  <Button onClick={onSubscribe} className="w-full bg-gradient-to-r from-[hsl(346,65%,45%)] to-[hsl(10,65%,55%)] text-white font-semibold shadow-lg shadow-[hsl(346,65%,45%)]/25 hover:shadow-[hsl(346,65%,45%)]/40 transition-all">
                    <FaCrown className="mr-2 w-4 h-4" /> Go Wild
                  </Button>
                  <Button variant="ghost" onClick={onClose} className="w-full text-muted-foreground text-sm">
                    {data.pressure_free_decline ?? 'Maybe Later'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                {statusMsg && <p className="text-sm text-[hsl(0,63%,31%)]">{statusMsg}</p>}
                <Button onClick={fetchConversion} variant="outline" className="mt-3 border-border text-foreground">Retry</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
