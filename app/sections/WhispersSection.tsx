'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Loader2 } from 'lucide-react'
import { FaMagic, FaGift, FaPaperPlane, FaArrowLeft } from 'react-icons/fa'

const SILVER_TONGUE_ID = '69a2c452e11595840592faea'

interface WhispersSectionProps {
  sampleMode: boolean
}

interface Message {
  id: number
  text: string
  sender: 'me' | 'them'
  time: string
}

interface Conversation {
  id: number
  name: string
  initials: string
  lastMsg: string
  time: string
  unread: number
  gradient: string
  messages: Message[]
}

const SAMPLE_CONVOS: Conversation[] = [
  {
    id: 1, name: 'Aria', initials: 'AR', lastMsg: 'That sounds lovely...', time: '2m ago', unread: 2, gradient: 'from-[hsl(346,65%,45%)] to-[hsl(320,55%,55%)]',
    messages: [
      { id: 1, text: 'I saw your profile and loved your thoughts on authentic connection.', sender: 'them', time: '10:30 AM' },
      { id: 2, text: 'Thank you! Your art really caught my eye. What medium do you work in?', sender: 'me', time: '10:32 AM' },
      { id: 3, text: 'Mostly oils and watercolors. There is something intimate about how paint meets canvas.', sender: 'them', time: '10:35 AM' },
      { id: 4, text: 'That sounds lovely...', sender: 'them', time: '10:36 AM' },
    ]
  },
  {
    id: 2, name: 'Luna', initials: 'LU', lastMsg: 'Let us meet for tea?', time: '1h ago', unread: 0, gradient: 'from-[hsl(320,55%,55%)] to-[hsl(346,65%,45%)]',
    messages: [
      { id: 1, text: 'Your mindfulness practice sounds fascinating.', sender: 'me', time: '9:00 AM' },
      { id: 2, text: 'It has transformed how I connect with people. Presence over performance.', sender: 'them', time: '9:05 AM' },
      { id: 3, text: 'Let us meet for tea?', sender: 'them', time: '9:10 AM' },
    ]
  },
  {
    id: 3, name: 'Dante', initials: 'DA', lastMsg: 'That melody was for you.', time: '3h ago', unread: 1, gradient: 'from-[hsl(10,65%,55%)] to-[hsl(346,70%,55%)]',
    messages: [
      { id: 1, text: 'I composed something inspired by our conversation last night.', sender: 'them', time: '7:00 PM' },
      { id: 2, text: 'I would love to hear it. Music speaks when words fall short.', sender: 'me', time: '7:05 PM' },
      { id: 3, text: 'That melody was for you.', sender: 'them', time: '7:10 PM' },
    ]
  },
]

export default function WhispersSection({ sampleMode }: WhispersSectionProps) {
  const [convos] = useState<Conversation[]>(sampleMode ? SAMPLE_CONVOS : [])
  const [activeConvo, setActiveConvo] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [silverLoading, setSilverLoading] = useState(false)
  const [remainingUses, setRemainingUses] = useState(3)
  const [statusMsg, setStatusMsg] = useState('')

  const openConvo = (c: Conversation) => {
    setActiveConvo(c)
    setMessages([...c.messages])
    setSuggestions([])
    setStatusMsg('')
  }

  const sendMessage = () => {
    if (!inputText.trim()) return
    const msg: Message = { id: Date.now(), text: inputText, sender: 'me', time: 'Just now' }
    setMessages(prev => [...prev, msg])
    setInputText('')
  }

  const handleSilverTongue = async () => {
    if (remainingUses <= 0) {
      setStatusMsg('No Silver Tongue uses remaining today.')
      return
    }
    setSilverLoading(true)
    setStatusMsg('')
    setSuggestions([])

    if (sampleMode) {
      setTimeout(() => {
        setSuggestions([
          'I find myself drawn to the way you see the world -- tell me more about what inspires you.',
          'There is something magnetic about your honesty. I would love to explore that over coffee.',
          'Your words have a warmth that is rare. What would your ideal connection look like?'
        ])
        setRemainingUses(prev => prev - 1)
        setSilverLoading(false)
      }, 1200)
      return
    }

    try {
      const context = messages.slice(-4).map(m => `${m.sender === 'me' ? 'Me' : activeConvo?.name ?? 'Them'}: ${m.text}`).join('\n')
      const result = await callAIAgent(`Generate 3 response suggestions for this conversation context:\n${context}`, SILVER_TONGUE_ID)
      if (result.success && result.response?.result) {
        const d = result.response.result
        const s: string[] = []
        if (typeof d?.suggestion_1 === 'string') s.push(d.suggestion_1)
        if (typeof d?.suggestion_2 === 'string') s.push(d.suggestion_2)
        if (typeof d?.suggestion_3 === 'string') s.push(d.suggestion_3)
        setSuggestions(s)
        if (typeof d?.remaining_uses_today === 'number') setRemainingUses(d.remaining_uses_today)
        else setRemainingUses(prev => prev - 1)
      } else {
        setStatusMsg('Silver Tongue could not generate suggestions.')
      }
    } catch {
      setStatusMsg('Connection error with Silver Tongue.')
    }
    setSilverLoading(false)
  }

  const insertSuggestion = (text: string) => {
    setInputText(text)
    setSuggestions([])
  }

  if (!activeConvo) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="font-serif font-bold text-xl text-foreground tracking-tight">Whispers</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Your private conversations</p>
        </div>
        {convos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <FaPaperPlane className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="text-foreground font-medium mb-1">No Whispers Yet</p>
            <p className="text-muted-foreground text-sm max-w-xs">Match with someone on Sparks to start a conversation.</p>
          </div>
        ) : (
          <ScrollArea className="flex-1">
            <div className="divide-y divide-border">
              {convos.map(c => (
                <button key={c.id} onClick={() => openConvo(c)} className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className={`bg-gradient-to-br ${c.gradient} text-white font-semibold text-sm`}>{c.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-foreground text-sm">{c.name}</p>
                      <span className="text-xs text-muted-foreground">{c.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{c.lastMsg}</p>
                  </div>
                  {c.unread > 0 && (
                    <Badge className="bg-[hsl(346,65%,45%)] text-white border-none text-xs min-w-[20px] h-5 flex items-center justify-center">{c.unread}</Badge>
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={() => setActiveConvo(null)} className="text-foreground w-8 h-8">
          <FaArrowLeft className="w-4 h-4" />
        </Button>
        <Avatar className="w-9 h-9">
          <AvatarFallback className={`bg-gradient-to-br ${activeConvo.gradient} text-white text-xs font-semibold`}>{activeConvo.initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-medium text-foreground text-sm">{activeConvo.name}</p>
          <p className="text-xs text-muted-foreground">Online</p>
        </div>
        <Badge variant="outline" className="border-border text-muted-foreground text-xs">
          <FaMagic className="w-3 h-3 mr-1 text-[hsl(346,65%,45%)]" />{remainingUses}/3
        </Badge>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${msg.sender === 'me' ? 'bg-[hsl(346,65%,45%)] text-white rounded-br-md' : 'bg-muted text-foreground rounded-bl-md'}`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <p className={`text-[10px] mt-1 ${msg.sender === 'me' ? 'text-white/60' : 'text-muted-foreground'}`}>{msg.time}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {suggestions.length > 0 && (
        <div className="px-4 py-2 border-t border-border bg-card">
          <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><FaMagic className="w-3 h-3 text-[hsl(346,65%,45%)]" /> Silver Tongue Suggestions</p>
          <div className="space-y-1.5">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => insertSuggestion(s)} className="w-full text-left text-sm bg-muted hover:bg-muted/80 rounded-lg px-3 py-2 text-foreground transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {statusMsg && <p className="px-4 py-1 text-xs text-[hsl(0,63%,31%)]">{statusMsg}</p>}

      <div className="flex items-center gap-2 p-3 border-t border-border bg-card">
        <Button variant="ghost" size="icon" onClick={handleSilverTongue} disabled={silverLoading || remainingUses <= 0} className="text-[hsl(346,65%,45%)] w-9 h-9 shrink-0">
          {silverLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FaMagic className="w-4 h-4" />}
        </Button>
        <Button variant="ghost" size="icon" className="text-[hsl(346,65%,45%)] w-9 h-9 shrink-0">
          <FaGift className="w-4 h-4" />
        </Button>
        <Input value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') sendMessage() }} placeholder="Type a whisper..." className="bg-input border-border text-foreground text-sm flex-1" />
        <Button size="icon" onClick={sendMessage} disabled={!inputText.trim()} className="bg-[hsl(346,65%,45%)] text-white w-9 h-9 shrink-0">
          <FaPaperPlane className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  )
}
