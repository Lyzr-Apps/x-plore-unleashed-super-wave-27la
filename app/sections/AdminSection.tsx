'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { listSchedules, getScheduleLogs, pauseSchedule, resumeSchedule, cronToHuman } from '@/lib/scheduler'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2 } from 'lucide-react'
import { FaShieldAlt, FaClock, FaChartBar, FaFlag, FaExclamationTriangle, FaCheck, FaPause, FaPlay, FaUsers, FaCrown, FaGift, FaHeart } from 'react-icons/fa'

const MODERATION_AGENT = '69a2c42af4fdb137b54567db'
const REPORT_HANDLER_AGENT = '69a2c41121bc5fff54108a83'
const SCHEDULE_ID = '69a2c45c25d4d77f732f2aa8'

interface AdminSectionProps {
  sampleMode: boolean
}

interface ModerationResult {
  moderation_action?: string
  routed_to_agent?: string
  trigger_type?: string
  moderation_status?: string
  summary?: string
}

interface ReportResult {
  report_id?: string
  acknowledgment_message?: string
  investigation_status?: string
  resolution_message?: string
  action_taken?: string
  follow_up_required?: boolean
  essence_communication?: string
}

interface ScheduleInfo {
  id: string
  is_active: boolean
  cron_expression: string
  next_run_time: string | null
  last_run_at: string | null
  timezone: string
}

const SAMPLE_FLAGS = [
  { user: 'user_382', behavior: 'Aggressive messaging pattern', severity: 'high', time: '12 min ago' },
  { user: 'user_917', behavior: 'Potential bot activity detected', severity: 'medium', time: '45 min ago' },
  { user: 'user_105', behavior: 'Consent boundary violation reported', severity: 'critical', time: '2h ago' },
]

const SAMPLE_STATS = { users: 12847, subscribers: 3216, revenue: '$48,240', rituals: 8934 }

export default function AdminSection({ sampleMode }: AdminSectionProps) {
  const [activePanel, setActivePanel] = useState<'moderation' | 'schedule' | 'stats' | 'reports'>('moderation')
  const [modInput, setModInput] = useState('')
  const [modLoading, setModLoading] = useState(false)
  const [modResult, setModResult] = useState<ModerationResult | null>(null)
  const [reportForm, setReportForm] = useState({ reportedUser: '', reason: '', details: '' })
  const [reportLoading, setReportLoading] = useState(false)
  const [reportResult, setReportResult] = useState<ReportResult | null>(null)
  const [schedule, setSchedule] = useState<ScheduleInfo | null>(null)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [scheduleLogs, setScheduleLogs] = useState<Array<Record<string, unknown>>>([])
  const [statusMsg, setStatusMsg] = useState('')

  const loadSchedule = useCallback(async () => {
    setScheduleLoading(true)
    try {
      const result = await listSchedules()
      if (result.success && Array.isArray(result.schedules)) {
        const found = result.schedules.find(s => s?.id === SCHEDULE_ID)
        if (found) {
          setSchedule({
            id: String(found.id ?? ''),
            is_active: found.is_active === true,
            cron_expression: String(found.cron_expression ?? ''),
            next_run_time: typeof found.next_run_time === 'string' ? found.next_run_time : null,
            last_run_at: typeof found.last_run_at === 'string' ? found.last_run_at : null,
            timezone: String(found.timezone ?? 'America/New_York'),
          })
        }
      }
      const logsResult = await getScheduleLogs(SCHEDULE_ID)
      if (logsResult.success && Array.isArray(logsResult.executions)) {
        setScheduleLogs(logsResult.executions.slice(0, 5) as Array<Record<string, unknown>>)
      }
    } catch {
      setStatusMsg('Could not load schedule data.')
    }
    setScheduleLoading(false)
  }, [])

  useEffect(() => {
    if (!sampleMode) {
      loadSchedule()
    } else {
      setSchedule({
        id: SCHEDULE_ID,
        is_active: false,
        cron_expression: '0 2 * * *',
        next_run_time: null,
        last_run_at: null,
        timezone: 'America/New_York',
      })
    }
  }, [sampleMode, loadSchedule])

  const handleToggleSchedule = async () => {
    if (!schedule) return
    setScheduleLoading(true)
    setStatusMsg('')
    try {
      if (schedule.is_active) {
        await pauseSchedule(schedule.id)
      } else {
        await resumeSchedule(schedule.id)
      }
      await loadSchedule()
    } catch {
      setStatusMsg('Failed to toggle schedule.')
    }
    setScheduleLoading(false)
  }

  const handleModerate = async () => {
    if (!modInput.trim()) return
    setModLoading(true)
    setStatusMsg('')
    try {
      const result = await callAIAgent(`Review this content/behavior for moderation: ${modInput}`, MODERATION_AGENT)
      if (result.success && result.response?.result) {
        const d = result.response.result
        setModResult({
          moderation_action: typeof d?.moderation_action === 'string' ? d.moderation_action : undefined,
          routed_to_agent: typeof d?.routed_to_agent === 'string' ? d.routed_to_agent : undefined,
          trigger_type: typeof d?.trigger_type === 'string' ? d.trigger_type : undefined,
          moderation_status: typeof d?.moderation_status === 'string' ? d.moderation_status : undefined,
          summary: typeof d?.summary === 'string' ? d.summary : undefined,
        })
      }
    } catch {
      setStatusMsg('Moderation request failed.')
    }
    setModLoading(false)
  }

  const handleReport = async () => {
    if (!reportForm.reportedUser.trim() || !reportForm.reason.trim()) return
    setReportLoading(true)
    setStatusMsg('')
    try {
      const msg = `User report: Reported user: ${reportForm.reportedUser}. Reason: ${reportForm.reason}. Details: ${reportForm.details}`
      const result = await callAIAgent(msg, REPORT_HANDLER_AGENT)
      if (result.success && result.response?.result) {
        const d = result.response.result
        setReportResult({
          report_id: typeof d?.report_id === 'string' ? d.report_id : undefined,
          acknowledgment_message: typeof d?.acknowledgment_message === 'string' ? d.acknowledgment_message : undefined,
          investigation_status: typeof d?.investigation_status === 'string' ? d.investigation_status : undefined,
          resolution_message: typeof d?.resolution_message === 'string' ? d.resolution_message : undefined,
          action_taken: typeof d?.action_taken === 'string' ? d.action_taken : undefined,
          follow_up_required: typeof d?.follow_up_required === 'boolean' ? d.follow_up_required : undefined,
          essence_communication: typeof d?.essence_communication === 'string' ? d.essence_communication : undefined,
        })
      }
    } catch {
      setStatusMsg('Report submission failed.')
    }
    setReportLoading(false)
  }

  const severityColor = (s: string) => {
    if (s === 'critical') return 'bg-[hsl(0,63%,31%)] text-white'
    if (s === 'high') return 'bg-[hsl(10,65%,55%)] text-white'
    if (s === 'medium') return 'bg-[hsl(40,70%,50%)] text-black'
    return 'bg-[hsl(120,40%,40%)] text-white'
  }

  const panels = [
    { key: 'moderation' as const, label: 'Moderation', icon: FaShieldAlt },
    { key: 'schedule' as const, label: 'Schedule', icon: FaClock },
    { key: 'stats' as const, label: 'Stats', icon: FaChartBar },
    { key: 'reports' as const, label: 'Reports', icon: FaFlag },
  ]

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="font-serif font-bold text-xl text-foreground tracking-tight">Admin Dashboard</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Platform management & moderation</p>
      </div>

      <div className="flex border-b border-border overflow-x-auto">
        {panels.map(p => (
          <button key={p.key} onClick={() => setActivePanel(p.key)} className={`flex items-center gap-1.5 px-4 py-3 text-xs font-medium transition-colors border-b-2 whitespace-nowrap ${activePanel === p.key ? 'border-[hsl(346,65%,45%)] text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <p.icon className="w-3.5 h-3.5" />
            {p.label}
          </button>
        ))}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {statusMsg && <p className="text-sm text-[hsl(0,63%,31%)] bg-[hsl(0,63%,31%)]/10 rounded-lg p-3">{statusMsg}</p>}

          {activePanel === 'moderation' && (
            <>
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-foreground">Content Review</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea value={modInput} onChange={(e) => setModInput(e.target.value)} placeholder="Describe the content or behavior to review..." className="bg-input border-border text-foreground text-sm resize-none" rows={3} />
                  <Button onClick={handleModerate} disabled={modLoading || !modInput.trim()} className="w-full bg-[hsl(346,65%,45%)] text-white text-sm">
                    {modLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Reviewing...</> : 'Submit for Review'}
                  </Button>
                  {modResult && (
                    <div className="bg-muted rounded-lg p-3 space-y-2">
                      {modResult.moderation_action && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Action:</span><span className="text-foreground">{modResult.moderation_action}</span></div>}
                      {modResult.moderation_status && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Status:</span><Badge variant="outline" className="text-xs">{modResult.moderation_status}</Badge></div>}
                      {modResult.trigger_type && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Trigger:</span><span className="text-foreground">{modResult.trigger_type}</span></div>}
                      {modResult.summary && <><Separator className="bg-border" /><p className="text-sm text-foreground">{modResult.summary}</p></>}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                    <FaExclamationTriangle className="w-4 h-4 text-[hsl(10,65%,55%)]" />
                    Flagged Accounts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {sampleMode ? (
                    <div className="space-y-3">
                      {SAMPLE_FLAGS.map((f, i) => (
                        <div key={i} className="bg-muted rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm font-medium text-foreground">{f.user}</span>
                            <Badge className={`text-xs ${severityColor(f.severity)}`}>{f.severity}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">{f.behavior} -- {f.time}</p>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-xs h-7 border-border text-foreground"><FaCheck className="w-3 h-3 mr-1" />Approve</Button>
                            <Button size="sm" variant="outline" className="text-xs h-7 border-border text-[hsl(10,65%,55%)]"><FaExclamationTriangle className="w-3 h-3 mr-1" />Warn</Button>
                            <Button size="sm" className="text-xs h-7 bg-[hsl(0,63%,31%)] text-white"><FaPause className="w-3 h-3 mr-1" />Suspend</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No flagged accounts currently</p>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {activePanel === 'schedule' && (
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                  <FaClock className="w-4 h-4 text-[hsl(346,65%,45%)]" />
                  Deja Vu Re-engagement Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {scheduleLoading && !schedule ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-5 h-5 animate-spin text-[hsl(346,65%,45%)]" />
                  </div>
                ) : (
                  <>
                    <div className="bg-muted rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Status</span>
                        <Badge className={schedule?.is_active ? 'bg-[hsl(120,40%,40%)] text-white' : 'bg-muted text-muted-foreground'}>{schedule?.is_active ? 'Active' : 'Paused'}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Schedule</span>
                        <span className="text-sm text-foreground font-mono">{schedule?.cron_expression ? cronToHuman(schedule.cron_expression) : 'Daily at 2:00 AM'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Timezone</span>
                        <span className="text-sm text-foreground">{schedule?.timezone ?? 'America/New_York'}</span>
                      </div>
                      {schedule?.next_run_time && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Next Run</span>
                          <span className="text-sm text-foreground">{schedule.next_run_time}</span>
                        </div>
                      )}
                      {schedule?.last_run_at && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Last Run</span>
                          <span className="text-sm text-foreground">{schedule.last_run_at}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between bg-muted rounded-lg p-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">{schedule?.is_active ? 'Pause Schedule' : 'Activate Schedule'}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{schedule?.is_active ? 'Temporarily stop re-engagement prompts' : 'Start sending daily re-engagement prompts'}</p>
                      </div>
                      <Switch checked={schedule?.is_active ?? false} onCheckedChange={handleToggleSchedule} disabled={scheduleLoading} />
                    </div>

                    {scheduleLogs.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-foreground mb-2">Recent Runs</p>
                        <div className="space-y-2">
                          {scheduleLogs.map((log, i) => (
                            <div key={i} className="bg-muted rounded-lg p-3 flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">{typeof log?.executed_at === 'string' ? log.executed_at : `Run ${i + 1}`}</span>
                              <Badge variant="outline" className="text-xs">{typeof log?.status === 'string' ? log.status : 'completed'}</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {activePanel === 'stats' && (
            <div className="grid grid-cols-2 gap-3">
              <Card className="bg-card border-border">
                <CardContent className="pt-5 text-center">
                  <FaUsers className="w-6 h-6 mx-auto text-[hsl(346,65%,45%)] mb-2" />
                  <p className="text-2xl font-bold text-foreground tracking-tight">{sampleMode ? SAMPLE_STATS.users.toLocaleString() : '--'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total Users</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="pt-5 text-center">
                  <FaCrown className="w-6 h-6 mx-auto text-[hsl(346,65%,45%)] mb-2" />
                  <p className="text-2xl font-bold text-foreground tracking-tight">{sampleMode ? SAMPLE_STATS.subscribers.toLocaleString() : '--'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Go Wild Subscribers</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="pt-5 text-center">
                  <FaChartBar className="w-6 h-6 mx-auto text-[hsl(346,65%,45%)] mb-2" />
                  <p className="text-2xl font-bold text-foreground tracking-tight">{sampleMode ? SAMPLE_STATS.revenue : '--'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Monthly Revenue</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="pt-5 text-center">
                  <FaGift className="w-6 h-6 mx-auto text-[hsl(346,65%,45%)] mb-2" />
                  <p className="text-2xl font-bold text-foreground tracking-tight">{sampleMode ? SAMPLE_STATS.rituals.toLocaleString() : '--'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Touch Rituals Sent</p>
                </CardContent>
              </Card>
            </div>
          )}

          {activePanel === 'reports' && (
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                  <FaFlag className="w-4 h-4 text-[hsl(346,65%,45%)]" />
                  Submit User Report
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Reported User *</Label>
                  <Input value={reportForm.reportedUser} onChange={(e) => setReportForm(prev => ({ ...prev, reportedUser: e.target.value }))} placeholder="Username or ID" className="bg-input border-border text-foreground text-sm mt-1" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Reason *</Label>
                  <Input value={reportForm.reason} onChange={(e) => setReportForm(prev => ({ ...prev, reason: e.target.value }))} placeholder="e.g., Harassment, Consent violation" className="bg-input border-border text-foreground text-sm mt-1" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Details</Label>
                  <Textarea value={reportForm.details} onChange={(e) => setReportForm(prev => ({ ...prev, details: e.target.value }))} placeholder="Provide additional context..." className="bg-input border-border text-foreground text-sm resize-none mt-1" rows={3} />
                </div>
                <Button onClick={handleReport} disabled={reportLoading || !reportForm.reportedUser.trim() || !reportForm.reason.trim()} className="w-full bg-[hsl(346,65%,45%)] text-white text-sm">
                  {reportLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting...</> : 'Submit Report'}
                </Button>

                {reportResult && (
                  <div className="bg-muted rounded-lg p-4 space-y-2">
                    {reportResult.report_id && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Report ID:</span><span className="text-foreground font-mono text-xs">{reportResult.report_id}</span></div>}
                    {reportResult.investigation_status && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Status:</span><Badge variant="outline" className="text-xs">{reportResult.investigation_status}</Badge></div>}
                    {reportResult.action_taken && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Action:</span><span className="text-foreground">{reportResult.action_taken}</span></div>}
                    {reportResult.follow_up_required !== undefined && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Follow-up:</span><span className="text-foreground">{reportResult.follow_up_required ? 'Required' : 'Not needed'}</span></div>}
                    {reportResult.acknowledgment_message && <><Separator className="bg-border" /><p className="text-sm text-foreground">{reportResult.acknowledgment_message}</p></>}
                    {reportResult.essence_communication && <p className="text-sm text-muted-foreground italic">{reportResult.essence_communication}</p>}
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
