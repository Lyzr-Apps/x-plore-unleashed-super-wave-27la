'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'
import { FaHeart, FaShieldAlt, FaArrowRight, FaCheck } from 'react-icons/fa'

const ESSENCE_AGENT = '69a2c41021bc5fff54108a81'

interface OnboardingSectionProps {
  onComplete: () => void
  sampleMode: boolean
}

const STEPS = ['welcome', 'manifesto', 'disclaimer', 'profile', 'complete']

const SAMPLE_RESPONSES: Record<string, Record<string, unknown>> = {
  welcome: {
    onboarding_step: 'Welcome',
    essence_message: 'Welcome to X-plore, a space where authentic connections bloom. I am Essence, your guide through this journey. Here, consent is not just a checkbox -- it is the foundation of every interaction. Let me walk you through what makes this space sacred.',
    manifesto_section: '',
    disclaimer_text: '',
    profile_prompts: [],
    progress_percentage: 10,
    next_action: 'Continue to Manifesto'
  },
  manifesto: {
    onboarding_step: 'Consent First Manifesto',
    essence_message: 'Every connection on X-plore begins with mutual respect. Our Consent First Manifesto ensures that boundaries are honored, communication is transparent, and every participant feels safe to explore authentically.',
    manifesto_section: '## The Consent First Manifesto\n\n**1. Boundaries Are Sacred** -- Every person defines their own limits, and those limits are absolute.\n\n**2. Communication Is Key** -- Always ask, never assume. Clarity builds trust.\n\n**3. Respect Is Non-Negotiable** -- Violations of consent result in immediate action.\n\n**4. Safety Enables Freedom** -- True exploration requires feeling safe.',
    disclaimer_text: '',
    profile_prompts: [],
    progress_percentage: 30,
    next_action: 'Acknowledge & Continue'
  },
  disclaimer: {
    onboarding_step: 'Disclaimer Acknowledgment',
    essence_message: 'Before we continue, please review and acknowledge our community guidelines. This ensures everyone on X-plore shares the same commitment to safety and respect.',
    manifesto_section: '',
    disclaimer_text: 'I confirm that I am at least 18 years of age. I understand and agree to the Consent First Manifesto. I acknowledge that violations of community guidelines may result in account suspension. I commit to treating all members with respect and dignity.',
    profile_prompts: [],
    progress_percentage: 50,
    next_action: 'Build Your Profile'
  },
  profile: {
    onboarding_step: 'Profile Builder',
    essence_message: 'Now let us create your presence on X-plore. Be authentic -- the connections you make here will be richer for it. Share what feels right, and remember: you control what others see.',
    manifesto_section: '',
    disclaimer_text: '',
    profile_prompts: ['What draws you to meaningful connections?', 'Describe your ideal evening with someone special.', 'What boundaries are most important to you?', 'Share something unique about yourself.'],
    progress_percentage: 75,
    next_action: 'Complete Onboarding'
  },
  complete: {
    onboarding_step: 'Complete',
    essence_message: 'You are ready. Your profile radiates authenticity, and X-plore is better for your presence. Remember, I am always here if you need guidance. Now go -- your connections await.',
    manifesto_section: '',
    disclaimer_text: '',
    profile_prompts: [],
    progress_percentage: 100,
    next_action: 'Enter X-plore'
  }
}

export default function OnboardingSection({ onComplete, sampleMode }: OnboardingSectionProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [agentData, setAgentData] = useState<Record<string, unknown> | null>(null)
  const [disclaimerChecked, setDisclaimerChecked] = useState(false)
  const [profileAnswers, setProfileAnswers] = useState<Record<number, string>>({})
  const [statusMsg, setStatusMsg] = useState('')

  const stepKey = STEPS[currentStep] ?? 'welcome'

  const displayData = sampleMode ? SAMPLE_RESPONSES[stepKey] : agentData

  const fetchStepData = async (step: string) => {
    setLoading(true)
    setStatusMsg('')
    try {
      const result = await callAIAgent(`Begin onboarding step: ${step}. Guide the user through this phase.`, ESSENCE_AGENT)
      if (result.success && result.response?.result) {
        setAgentData(result.response.result)
      } else {
        setStatusMsg('Could not reach Essence. Please try again.')
      }
    } catch {
      setStatusMsg('Connection error. Please try again.')
    }
    setLoading(false)
  }

  const handleNext = async () => {
    if (currentStep === STEPS.length - 1) {
      onComplete()
      return
    }
    const nextIdx = currentStep + 1
    setCurrentStep(nextIdx)
    setAgentData(null)
    if (!sampleMode) {
      await fetchStepData(STEPS[nextIdx] ?? 'welcome')
    }
  }

  const handleStart = async () => {
    if (!sampleMode) {
      await fetchStepData('welcome')
    }
  }

  const progress = typeof displayData?.progress_percentage === 'number' ? displayData.progress_percentage : ((currentStep / (STEPS.length - 1)) * 100)
  const essenceMsg = typeof displayData?.essence_message === 'string' ? displayData.essence_message : ''
  const manifesto = typeof displayData?.manifesto_section === 'string' ? displayData.manifesto_section : ''
  const disclaimer = typeof displayData?.disclaimer_text === 'string' ? displayData.disclaimer_text : ''
  const prompts = Array.isArray(displayData?.profile_prompts) ? displayData.profile_prompts as string[] : []
  const nextAction = typeof displayData?.next_action === 'string' ? displayData.next_action : 'Continue'
  const stepTitle = typeof displayData?.onboarding_step === 'string' ? displayData.onboarding_step : STEPS[currentStep]

  const canProceed = () => {
    if (stepKey === 'disclaimer') return disclaimerChecked
    if (stepKey === 'profile') return Object.keys(profileAnswers).length >= 1
    return true
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(346,65%,45%)] via-[hsl(350,30%,10%)] to-[hsl(350,30%,4%)] opacity-30" />
      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          {STEPS.map((_, i) => (
            <div key={i} className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i <= currentStep ? 'bg-[hsl(346,65%,45%)] scale-110' : 'bg-muted'}`} />
          ))}
        </div>
        <Progress value={progress} className="h-1.5" />

        <Card className="bg-card border-border shadow-2xl shadow-[hsl(346,65%,45%)]/10">
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(330,60%,50%)] flex items-center justify-center shadow-lg shadow-[hsl(346,65%,45%)]/25">
                <FaHeart className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground tracking-tight">Essence</p>
                <h2 className="font-serif font-bold text-lg text-foreground tracking-tight">{stepTitle || 'Welcome'}</h2>
              </div>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[hsl(346,65%,45%)]" />
                <span className="ml-2 text-sm text-muted-foreground">Essence is preparing...</span>
              </div>
            )}

            {!loading && !displayData && currentStep === 0 && (
              <div className="text-center space-y-4 py-4">
                <FaShieldAlt className="w-10 h-10 mx-auto text-[hsl(346,65%,45%)]" />
                <p className="text-foreground font-serif text-lg leading-relaxed tracking-tight">Welcome to X-plore</p>
                <p className="text-muted-foreground text-sm leading-relaxed">A safe space for authentic adult connections, guided by consent and respect.</p>
                <Button onClick={handleStart} className="w-full bg-[hsl(346,65%,45%)] hover:bg-[hsl(346,65%,40%)] text-white">
                  I Understand, Let us Begin <FaArrowRight className="ml-2 w-3 h-3" />
                </Button>
              </div>
            )}

            {!loading && displayData && (
              <div className="space-y-4">
                {essenceMsg && (
                  <p className="text-foreground text-sm leading-relaxed">{essenceMsg}</p>
                )}

                {manifesto && (
                  <div className="bg-muted rounded-lg p-4 space-y-2">
                    {renderMarkdown(manifesto)}
                  </div>
                )}

                {stepKey === 'disclaimer' && disclaimer && (
                  <div className="space-y-3">
                    <div className="bg-muted rounded-lg p-4">
                      <p className="text-sm text-foreground leading-relaxed">{disclaimer}</p>
                    </div>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <Checkbox checked={disclaimerChecked} onCheckedChange={(v) => setDisclaimerChecked(v === true)} className="mt-0.5" />
                      <span className="text-sm text-muted-foreground leading-relaxed">I have read and agree to the above terms and the Consent First Manifesto</span>
                    </label>
                  </div>
                )}

                {stepKey === 'profile' && prompts.length > 0 && (
                  <div className="space-y-4">
                    {prompts.map((prompt, i) => (
                      <div key={i} className="space-y-1.5">
                        <p className="text-xs text-muted-foreground font-medium">{typeof prompt === 'string' ? prompt : ''}</p>
                        <Textarea placeholder="Share your thoughts..." value={profileAnswers[i] ?? ''} onChange={(e) => setProfileAnswers(prev => ({ ...prev, [i]: e.target.value }))} className="bg-input border-border text-foreground text-sm resize-none" rows={2} />
                      </div>
                    ))}
                  </div>
                )}

                {stepKey === 'complete' && (
                  <div className="text-center py-2">
                    <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(330,60%,50%)] flex items-center justify-center mb-3">
                      <FaCheck className="w-7 h-7 text-white" />
                    </div>
                    <Badge className="bg-[hsl(346,65%,45%)]/20 text-[hsl(346,70%,55%)] border-[hsl(346,65%,45%)]/30">Profile Complete</Badge>
                  </div>
                )}

                {statusMsg && <p className="text-sm text-[hsl(0,63%,31%)]">{statusMsg}</p>}

                <Button onClick={handleNext} disabled={!canProceed()} className="w-full bg-[hsl(346,65%,45%)] hover:bg-[hsl(346,65%,40%)] text-white disabled:opacity-50">
                  {stepKey === 'complete' ? 'Enter X-plore' : nextAction} <FaArrowRight className="ml-2 w-3 h-3" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-foreground">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-foreground">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-foreground">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}
