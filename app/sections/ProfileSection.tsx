'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FaUser, FaLock, FaCrown, FaEdit, FaCamera, FaShieldAlt, FaFire } from 'react-icons/fa'

interface ProfileSectionProps {
  sampleMode: boolean
  onGoWild: () => void
  isSubscribed: boolean
}

export default function ProfileSection({ sampleMode, onGoWild, isSubscribed }: ProfileSectionProps) {
  const [activeTab, setActiveTab] = useState<'public' | 'secrets' | 'desires'>('public')
  const [bio, setBio] = useState(sampleMode ? 'Drawn to authentic connections and meaningful conversations. I believe vulnerability is strength.' : '')
  const [getWetActive, setGetWetActive] = useState(false)
  const [countdownSecs, setCountdownSecs] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (getWetActive && countdownSecs > 0) {
      timerRef.current = setInterval(() => {
        setCountdownSecs(prev => {
          if (prev <= 1) {
            setGetWetActive(false)
            if (timerRef.current) clearInterval(timerRef.current)
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => { if (timerRef.current) clearInterval(timerRef.current) }
    }
  }, [getWetActive, countdownSecs])

  const toggleGetWet = () => {
    if (getWetActive) {
      setGetWetActive(false)
      setCountdownSecs(0)
      if (timerRef.current) clearInterval(timerRef.current)
    } else {
      setGetWetActive(true)
      setCountdownSecs(3600)
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const tabs = [
    { key: 'public' as const, label: 'Public', icon: FaUser },
    { key: 'secrets' as const, label: 'Secrets', icon: FaLock },
    { key: 'desires' as const, label: 'Desires', icon: FaFire },
  ]

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-xl text-foreground tracking-tight">My Profile</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Manage your presence</p>
          </div>
          <div className="flex items-center gap-2">
            {isSubscribed && (
              <Badge className="bg-gradient-to-r from-[hsl(346,65%,45%)] to-[hsl(320,55%,55%)] text-white border-none text-xs">
                <FaCrown className="w-3 h-3 mr-1" />Go Wild
              </Badge>
            )}
            {sampleMode && (
              <Badge className="bg-[hsl(346,65%,45%)]/20 text-[hsl(346,70%,55%)] border-[hsl(346,65%,45%)]/30 text-xs">
                <FaShieldAlt className="w-3 h-3 mr-1" />Founders
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="flex border-b border-border">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === t.key ? 'border-[hsl(346,65%,45%)] text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {activeTab === 'public' && (
            <>
              <Card className="bg-card border-border">
                <CardContent className="pt-5 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(330,60%,50%)] flex items-center justify-center relative">
                      <FaUser className="w-8 h-8 text-white" />
                      <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center">
                        <FaCamera className="w-3 h-3 text-muted-foreground" />
                      </button>
                    </div>
                    <div>
                      <p className="font-serif font-bold text-lg text-foreground tracking-tight">{sampleMode ? 'You' : 'Your Name'}</p>
                      <p className="text-xs text-muted-foreground">{sampleMode ? '28 -- New York' : 'Complete your profile'}</p>
                    </div>
                  </div>
                  <Separator className="bg-border" />
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-foreground">Bio</p>
                      <FaEdit className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell others about yourself..." className="bg-input border-border text-foreground text-sm resize-none" rows={3} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Photos</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[0, 1, 2, 3, 4, 5].map(i => (
                        <div key={i} className={`aspect-square rounded-lg border-2 border-dashed flex items-center justify-center ${i === 0 && sampleMode ? 'border-[hsl(346,65%,45%)]/50 bg-gradient-to-br from-[hsl(346,65%,45%)]/20 to-[hsl(330,60%,50%)]/20' : 'border-border'}`}>
                          <FaCamera className={`w-4 h-4 ${i === 0 && sampleMode ? 'text-[hsl(346,65%,45%)]' : 'text-muted-foreground'}`} />
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground text-sm">Get Wet Go Wet</p>
                      <p className="text-xs text-muted-foreground mt-0.5">60-minute visibility boost</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {getWetActive && (
                        <span className="text-xs font-mono text-[hsl(346,65%,45%)]">{formatTime(countdownSecs)}</span>
                      )}
                      <Switch checked={getWetActive} onCheckedChange={toggleGetWet} />
                    </div>
                  </div>
                  {getWetActive && (
                    <div className="mt-3 bg-[hsl(346,65%,45%)]/10 rounded-lg p-3">
                      <p className="text-xs text-[hsl(346,70%,55%)]">Your profile is currently boosted. You will appear more prominently in Sparks for the next {formatTime(countdownSecs)}.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === 'secrets' && (
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg text-foreground tracking-tight flex items-center gap-2">
                  <FaLock className="w-4 h-4 text-[hsl(346,65%,45%)]" />
                  Dirty Secrets Locker
                </CardTitle>
                <p className="text-xs text-muted-foreground">Private content shared only with approved connections</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {!isSubscribed ? (
                  <div className="text-center py-6">
                    <FaLock className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-foreground font-medium text-sm mb-1">Unlock Your Locker</p>
                    <p className="text-muted-foreground text-xs mb-4 max-w-xs mx-auto">Go Wild subscribers can store private content and share with trusted connections.</p>
                    <Button onClick={onGoWild} className="bg-[hsl(346,65%,45%)] text-white text-sm">Unlock with Go Wild</Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="aspect-square rounded-lg bg-muted/50 backdrop-blur-sm border border-border flex items-center justify-center relative overflow-hidden">
                        {sampleMode && i < 3 ? (
                          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(346,65%,45%)]/30 to-[hsl(330,60%,50%)]/30 backdrop-blur-md flex items-center justify-center">
                            <FaLock className="w-4 h-4 text-white/70" />
                          </div>
                        ) : (
                          <FaCamera className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-2">
                  <p className="text-xs font-medium text-foreground mb-2">Consent Requests</p>
                  {sampleMode ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between bg-muted rounded-lg p-3">
                        <div>
                          <p className="text-sm text-foreground">Aria</p>
                          <p className="text-xs text-muted-foreground">Requested access 2h ago</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-[hsl(346,65%,45%)] text-white text-xs h-7">Grant</Button>
                          <Button size="sm" variant="outline" className="border-border text-foreground text-xs h-7">Deny</Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No pending requests</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'desires' && (
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg text-foreground tracking-tight flex items-center gap-2">
                  <FaFire className="w-4 h-4 text-[hsl(346,65%,45%)]" />
                  Dark Desires
                </CardTitle>
                <p className="text-xs text-muted-foreground">Your most intimate preferences and content</p>
              </CardHeader>
              <CardContent>
                {!isSubscribed ? (
                  <div className="text-center py-6">
                    <FaFire className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-foreground font-medium text-sm mb-1">Unleash Your Desires</p>
                    <p className="text-muted-foreground text-xs mb-4 max-w-xs mx-auto">Go Wild members can configure and share their deepest preferences securely.</p>
                    <Button onClick={onGoWild} className="bg-[hsl(346,65%,45%)] text-white text-sm">Unlock with Go Wild</Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {[0, 1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="aspect-square rounded-lg bg-muted/50 backdrop-blur-sm border border-border flex items-center justify-center relative overflow-hidden">
                          {sampleMode && i < 2 ? (
                            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(10,65%,55%)]/30 to-[hsl(346,65%,45%)]/30 backdrop-blur-md flex items-center justify-center">
                              <FaLock className="w-4 h-4 text-white/70" />
                            </div>
                          ) : (
                            <FaCamera className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
