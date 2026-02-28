'use client'

import React, { useState, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FaStar, FaGift, FaHeart, FaTimes, FaMapMarkerAlt } from 'react-icons/fa'
import { IoArrowUndo } from 'react-icons/io5'

interface SparksSectionProps {
  sampleMode: boolean
  onGoWild: () => void
}

interface ProfileCard {
  id: number
  name: string
  age: number
  bio: string
  distance: string
  compatibility: number
  interests: string[]
  gradient: string
}

const SAMPLE_PROFILES: ProfileCard[] = [
  { id: 1, name: 'Aria', age: 28, bio: 'Painter by day, dancer by moonlight. I believe in the language of touch and the poetry of honest conversation.', distance: '3 mi', compatibility: 92, interests: ['Art', 'Dance', 'Poetry'], gradient: 'from-[hsl(346,65%,45%)] to-[hsl(320,55%,55%)]' },
  { id: 2, name: 'Marcus', age: 32, bio: 'Chef who believes the best connections are made over shared meals and whispered stories.', distance: '7 mi', compatibility: 87, interests: ['Cooking', 'Travel', 'Music'], gradient: 'from-[hsl(330,60%,50%)] to-[hsl(10,65%,55%)]' },
  { id: 3, name: 'Luna', age: 26, bio: 'Yoga instructor with a passion for mindful connection. Boundaries are my love language.', distance: '2 mi', compatibility: 95, interests: ['Yoga', 'Mindfulness', 'Nature'], gradient: 'from-[hsl(320,55%,55%)] to-[hsl(346,65%,45%)]' },
  { id: 4, name: 'Dante', age: 30, bio: 'Musician and free spirit. Looking for someone who appreciates silence as much as symphony.', distance: '5 mi', compatibility: 88, interests: ['Music', 'Photography', 'Wine'], gradient: 'from-[hsl(10,65%,55%)] to-[hsl(346,70%,55%)]' },
  { id: 5, name: 'Selene', age: 29, bio: 'Writer exploring the intersections of desire and vulnerability. Ask me about my novel.', distance: '4 mi', compatibility: 91, interests: ['Writing', 'Literature', 'Film'], gradient: 'from-[hsl(346,70%,55%)] to-[hsl(330,60%,50%)]' },
  { id: 6, name: 'Kai', age: 27, bio: 'Surfer and sunset chaser. I value authenticity above all and find beauty in raw honesty.', distance: '8 mi', compatibility: 84, interests: ['Surfing', 'Adventure', 'Meditation'], gradient: 'from-[hsl(330,60%,50%)] to-[hsl(320,55%,55%)]' },
]

export default function SparksSection({ sampleMode, onGoWild }: SparksSectionProps) {
  const [profiles] = useState<ProfileCard[]>(SAMPLE_PROFILES)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [swipeDir, setSwipeDir] = useState<'left' | 'right' | null>(null)
  const [matchOverlay, setMatchOverlay] = useState(false)
  const [history, setHistory] = useState<number[]>([])

  const currentProfile = profiles[currentIdx]

  const handleSwipe = useCallback((dir: 'left' | 'right') => {
    if (!currentProfile) return
    setSwipeDir(dir)
    if (dir === 'right' && currentProfile.compatibility > 90) {
      setTimeout(() => {
        setMatchOverlay(true)
        setTimeout(() => setMatchOverlay(false), 3000)
      }, 300)
    }
    setTimeout(() => {
      setHistory(prev => [...prev, currentIdx])
      setCurrentIdx(prev => prev + 1)
      setSwipeDir(null)
    }, 400)
  }, [currentIdx, currentProfile])

  const handleUndo = () => {
    if (history.length === 0) return
    const lastIdx = history[history.length - 1]
    setHistory(prev => prev.slice(0, -1))
    if (typeof lastIdx === 'number') setCurrentIdx(lastIdx)
  }

  if (!sampleMode && profiles.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <FaHeart className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="font-serif font-bold text-xl text-foreground tracking-tight mb-2">Discover Connections</h2>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">Enable Sample Data to explore profiles, or wait for real connections to appear.</p>
      </div>
    )
  }

  if (currentIdx >= profiles.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <FaStar className="w-12 h-12 text-[hsl(346,65%,45%)] mb-4" />
        <h2 className="font-serif font-bold text-xl text-foreground tracking-tight mb-2">No More Sparks</h2>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mb-4">You have seen all available profiles. Check back soon for new connections.</p>
        <Button variant="outline" onClick={() => { setCurrentIdx(0); setHistory([]) }} className="border-border text-foreground">
          Start Over
        </Button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {matchOverlay && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md">
          <div className="text-center animate-pulse">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(10,65%,55%)] flex items-center justify-center mb-4 shadow-2xl shadow-[hsl(346,65%,45%)]/40">
              <FaHeart className="w-10 h-10 text-white" />
            </div>
            <h2 className="font-serif font-bold text-2xl text-foreground tracking-tight mb-1">It is a Spark!</h2>
            <p className="text-muted-foreground text-sm">You and {currentProfile?.name} have a mutual connection</p>
          </div>
        </div>
      )}

      <div className="w-full max-w-sm relative">
        {currentProfile && (
          <Card className={`bg-card border-border overflow-hidden shadow-2xl transition-all duration-400 ${swipeDir === 'left' ? 'opacity-0 -translate-x-32 scale-90' : ''} ${swipeDir === 'right' ? 'opacity-0 translate-x-32 scale-110 shadow-[hsl(346,65%,45%)]/30' : ''}`}>
            <div className={`h-80 bg-gradient-to-br ${currentProfile.gradient} relative`}>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-5">
                <div className="flex items-end justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-2xl text-white tracking-tight">{currentProfile.name}, {currentProfile.age}</h3>
                    <div className="flex items-center gap-1 text-white/80 text-xs mt-0.5">
                      <FaMapMarkerAlt className="w-3 h-3" />
                      <span>{currentProfile.distance}</span>
                    </div>
                  </div>
                  <Badge className="bg-[hsl(346,65%,45%)] text-white border-none text-xs">{currentProfile.compatibility}% Match</Badge>
                </div>
              </div>
            </div>
            <CardContent className="pt-4 pb-5 space-y-3">
              <p className="text-foreground text-sm leading-relaxed">{currentProfile.bio}</p>
              <div className="flex flex-wrap gap-1.5">
                {currentProfile.interests.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="bg-secondary text-secondary-foreground text-xs">{tag}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex items-center justify-center gap-5 mt-6">
        <Button variant="outline" size="icon" onClick={handleUndo} disabled={history.length === 0} className="w-12 h-12 rounded-full border-border text-muted-foreground hover:text-foreground">
          <IoArrowUndo className="w-5 h-5" />
        </Button>
        <Button size="icon" onClick={() => handleSwipe('left')} className="w-14 h-14 rounded-full bg-muted hover:bg-muted/80 text-foreground shadow-lg">
          <FaTimes className="w-6 h-6" />
        </Button>
        <Button size="icon" onClick={() => handleSwipe('right')} className="w-14 h-14 rounded-full bg-gradient-to-br from-[hsl(346,65%,45%)] to-[hsl(10,65%,55%)] text-white shadow-lg shadow-[hsl(346,65%,45%)]/25 hover:shadow-[hsl(346,65%,45%)]/40">
          <FaHeart className="w-6 h-6" />
        </Button>
        <Button size="icon" onClick={() => handleSwipe('right')} className="w-12 h-12 rounded-full bg-secondary text-[hsl(346,70%,55%)] hover:bg-secondary/80">
          <FaStar className="w-5 h-5" />
        </Button>
        <Button variant="outline" size="icon" onClick={onGoWild} className="w-12 h-12 rounded-full border-[hsl(346,65%,45%)]/30 text-[hsl(346,65%,45%)]">
          <FaGift className="w-5 h-5" />
        </Button>
      </div>
    </div>
  )
}
