'use client'

import React, { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { FaFire, FaEnvelope, FaUser, FaBell, FaCog, FaHeart, FaMagic, FaShieldAlt, FaCrown, FaClock, FaFlag, FaChartBar, FaBolt } from 'react-icons/fa'
import OnboardingSection from './sections/OnboardingSection'
import SparksSection from './sections/SparksSection'
import WhispersSection from './sections/WhispersSection'
import ProfileSection from './sections/ProfileSection'
import GoWildSection from './sections/GoWildSection'
import AdminSection from './sections/AdminSection'

const THEME_VARS = {
  '--background': '350 30% 4%',
  '--foreground': '350 20% 95%',
  '--card': '350 30% 6%',
  '--card-foreground': '350 20% 95%',
  '--popover': '350 30% 9%',
  '--popover-foreground': '350 20% 95%',
  '--primary': '350 20% 95%',
  '--primary-foreground': '350 30% 10%',
  '--secondary': '350 25% 12%',
  '--secondary-foreground': '350 20% 95%',
  '--accent': '346 65% 45%',
  '--accent-foreground': '350 20% 98%',
  '--destructive': '0 63% 31%',
  '--destructive-foreground': '350 20% 98%',
  '--muted': '350 22% 15%',
  '--muted-foreground': '350 15% 60%',
  '--border': '350 22% 15%',
  '--input': '350 22% 20%',
  '--ring': '346 65% 45%',
  '--chart-1': '346 70% 55%',
  '--chart-2': '330 60% 50%',
  '--chart-3': '10 65% 55%',
  '--chart-4': '320 55% 55%',
  '--chart-5': '0 60% 55%',
  '--sidebar-background': '350 30% 5%',
  '--sidebar-foreground': '350 20% 95%',
  '--sidebar-border': '350 22% 12%',
  '--sidebar-primary': '346 65% 45%',
  '--sidebar-primary-foreground': '350 20% 98%',
  '--sidebar-accent': '350 22% 12%',
  '--sidebar-accent-foreground': '350 20% 95%',
  '--radius': '0.75rem',
} as React.CSSProperties

type TabKey = 'sparks' | 'whispers' | 'profile' | 'notifications' | 'settings'

const AGENTS = [
  { id: '69a2c4298dd7affd17fe91a7', name: 'Onboarding Coordinator', role: 'Routes onboarding flow', icon: FaHeart },
  { id: '69a2c41021bc5fff54108a81', name: 'Essence Onboarding', role: 'Warm consent-first guide', icon: FaShieldAlt },
  { id: '69a2c410066df7573dd97659', name: 'Indulgence Setup', role: 'Bold content setup', icon: FaBolt },
  { id: '69a2c42af4fdb137b54567db', name: 'Moderation Coordinator', role: 'Safety orchestration', icon: FaShieldAlt },
  { id: '69a2c410235ba026f0ab610e', name: 'Behavioral Monitor', role: 'Pattern detection', icon: FaChartBar },
  { id: '69a2c41121bc5fff54108a83', name: 'Report Handler', role: 'Report processing', icon: FaFlag },
  { id: '69a2c452e11595840592faea', name: 'Silver Tongue', role: 'Message suggestions', icon: FaMagic },
  { id: '69a2c452bcf93f8a17ed64a3', name: 'Deja Vu', role: 'Re-engagement (scheduled)', icon: FaClock },
  { id: '69a2c453e02cb30386203650', name: 'Go Wild Conversion', role: 'Subscription prompts', icon: FaCrown },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof FaFire }[] = [
  { key: 'sparks', label: 'Sparks', icon: FaFire },
  { key: 'whispers', label: 'Whispers', icon: FaEnvelope },
  { key: 'profile', label: 'Profile', icon: FaUser },
  { key: 'notifications', label: 'Alerts', icon: FaBell },
  { key: 'settings', label: 'Settings', icon: FaCog },
]

export default function Page() {
  const [sampleMode, setSampleMode] = useState(false)
  const [onboardingDone, setOnboardingDone] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>('sparks')
  const [showGoWild, setShowGoWild] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [showAgentInfo, setShowAgentInfo] = useState(false)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        {!onboardingDone ? (
          <div className="relative">
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
            </div>
            <OnboardingSection onComplete={() => setOnboardingDone(true)} sampleMode={sampleMode} />
          </div>
        ) : (
          <div className="h-screen flex flex-col">
            <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(330,60%,50%)] flex items-center justify-center">
                  <FaHeart className="w-3.5 h-3.5 text-white" />
                </div>
                <h1 className="font-serif font-bold text-lg text-foreground tracking-tight">X-plore</h1>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-main" className="text-xs text-muted-foreground">Sample Data</Label>
                <Switch id="sample-main" checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </header>

            <main className="flex-1 flex flex-col overflow-hidden">
              {showAdmin ? (
                <AdminSection sampleMode={sampleMode} />
              ) : (
                <>
                  {activeTab === 'sparks' && <SparksSection sampleMode={sampleMode} onGoWild={() => setShowGoWild(true)} />}
                  {activeTab === 'whispers' && <WhispersSection sampleMode={sampleMode} />}
                  {activeTab === 'profile' && <ProfileSection sampleMode={sampleMode} onGoWild={() => setShowGoWild(true)} isSubscribed={isSubscribed} />}
                  {activeTab === 'notifications' && (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                      <FaBell className="w-12 h-12 text-muted-foreground mb-4" />
                      <h2 className="font-serif font-bold text-xl text-foreground tracking-tight mb-2">Notifications</h2>
                      {sampleMode ? (
                        <div className="w-full max-w-sm space-y-3 mt-4">
                          {[
                            { text: 'Aria sent you a Touch Ritual', time: '5m ago', type: 'gift' },
                            { text: 'New Spark match with Luna!', time: '1h ago', type: 'match' },
                            { text: 'Dante liked your profile', time: '3h ago', type: 'like' },
                          ].map((n, i) => (
                            <div key={i} className="bg-card border border-border rounded-lg p-3 flex items-center gap-3 text-left">
                              <div className="w-8 h-8 rounded-full bg-[hsl(346,65%,45%)]/15 flex items-center justify-center shrink-0">
                                {n.type === 'gift' && <FaHeart className="w-3.5 h-3.5 text-[hsl(346,65%,45%)]" />}
                                {n.type === 'match' && <FaFire className="w-3.5 h-3.5 text-[hsl(346,65%,45%)]" />}
                                {n.type === 'like' && <FaHeart className="w-3.5 h-3.5 text-[hsl(346,65%,45%)]" />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-foreground">{n.text}</p>
                                <p className="text-xs text-muted-foreground">{n.time}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-sm max-w-xs">No new notifications. Interact on Sparks to see activity here.</p>
                      )}
                    </div>
                  )}
                  {activeTab === 'settings' && (
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      <h2 className="font-serif font-bold text-xl text-foreground tracking-tight">Settings</h2>
                      <div className="space-y-2">
                        <button onClick={() => setShowAdmin(!showAdmin)} className="w-full bg-card border border-border rounded-lg p-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <FaShieldAlt className="w-5 h-5 text-[hsl(346,65%,45%)]" />
                            <div>
                              <p className="text-sm font-medium text-foreground">Admin Dashboard</p>
                              <p className="text-xs text-muted-foreground">Moderation, scheduling & analytics</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="border-border text-xs">Open</Badge>
                        </button>
                        <button onClick={() => setShowGoWild(true)} className="w-full bg-card border border-border rounded-lg p-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <FaCrown className="w-5 h-5 text-[hsl(346,65%,45%)]" />
                            <div>
                              <p className="text-sm font-medium text-foreground">Go Wild Subscription</p>
                              <p className="text-xs text-muted-foreground">{isSubscribed ? 'Active -- manage your subscription' : 'Unlock premium features'}</p>
                            </div>
                          </div>
                          <Badge className={isSubscribed ? 'bg-[hsl(346,65%,45%)] text-white border-none text-xs' : 'bg-muted text-muted-foreground text-xs'}>{isSubscribed ? 'Active' : 'Free'}</Badge>
                        </button>
                        <button onClick={() => setShowAgentInfo(!showAgentInfo)} className="w-full bg-card border border-border rounded-lg p-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <FaChartBar className="w-5 h-5 text-[hsl(346,65%,45%)]" />
                            <div>
                              <p className="text-sm font-medium text-foreground">AI Agents</p>
                              <p className="text-xs text-muted-foreground">View agent status & info</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="border-border text-xs">{AGENTS.length}</Badge>
                        </button>
                        <button onClick={() => setOnboardingDone(false)} className="w-full bg-card border border-border rounded-lg p-4 flex items-center gap-3 text-left hover:bg-muted/50 transition-colors">
                          <FaHeart className="w-5 h-5 text-[hsl(346,65%,45%)]" />
                          <div>
                            <p className="text-sm font-medium text-foreground">Replay Onboarding</p>
                            <p className="text-xs text-muted-foreground">Re-experience the Essence welcome flow</p>
                          </div>
                        </button>
                      </div>

                      {showAgentInfo && (
                        <div className="bg-card border border-border rounded-lg p-4 space-y-2">
                          <p className="text-sm font-medium text-foreground mb-2">Platform AI Agents</p>
                          {AGENTS.map(agent => (
                            <div key={agent.id} className="flex items-center gap-2.5 py-1.5">
                              <div className="w-6 h-6 rounded-full bg-[hsl(346,65%,45%)]/15 flex items-center justify-center shrink-0">
                                <agent.icon className="w-3 h-3 text-[hsl(346,65%,45%)]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{agent.role}</p>
                              </div>
                              <div className="w-2 h-2 rounded-full bg-[hsl(120,40%,40%)] shrink-0" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </main>

            {showGoWild && (
              <GoWildSection sampleMode={sampleMode} onClose={() => setShowGoWild(false)} onSubscribe={() => { setIsSubscribed(true); setShowGoWild(false) }} />
            )}

            <nav className="flex items-center border-t border-border bg-card shrink-0">
              {showAdmin ? (
                <button onClick={() => setShowAdmin(false)} className="flex-1 flex flex-col items-center gap-1 py-3 text-[hsl(346,65%,45%)]">
                  <FaCog className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Back</span>
                </button>
              ) : (
                NAV_ITEMS.map(item => (
                  <button key={item.key} onClick={() => { setActiveTab(item.key); setShowAdmin(false) }} className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${activeTab === item.key ? 'text-[hsl(346,65%,45%)]' : 'text-muted-foreground'}`}>
                    <item.icon className="w-5 h-5" />
                    <span className="text-[10px] font-medium">{item.label}</span>
                  </button>
                ))
              )}
            </nav>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
