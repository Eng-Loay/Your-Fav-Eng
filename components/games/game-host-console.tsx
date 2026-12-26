"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Play, Square, Trophy, Users, Loader2, Wifi, WifiOff, Flame, Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { api } from "@/hooks/use-api"
import { useStore } from "@/lib/store"
import { startHypeMusic, stopHypeMusic, resumeHypeMusicOnInteraction } from "@/lib/hype-sound"

const TIMER_OPTIONS = [15, 25, 40, 60, 90, 120]

interface LobbyParticipant {
  userId: string
  name: string
  avatar: string | null
  joinedAt: string
}

interface ProgressRow {
  userId: string
  name: string
  score: number
  streak: number
  answeredCount: number
  completed: boolean
}

interface LeaderboardRow {
  userId: string
  name: string
  avatar: string | null
  score: number
  maxStreak: number
  completed: boolean
}

type Phase = "loading" | "lobby" | "live" | "ended" | "error"

export default function GameHostConsole({ lessonId }: { lessonId: string }) {
  const { showToast } = useStore()
  const [phase, setPhase] = useState<Phase>("loading")
  const [errorMessage, setErrorMessage] = useState("")
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)
  const [starting, setStarting] = useState(false)
  const [participants, setParticipants] = useState<LobbyParticipant[]>([])
  const [progress, setProgress] = useState<Record<string, ProgressRow>>({})
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([])
  const [timerSeconds, setTimerSeconds] = useState(30)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const wsRef = useRef<WebSocket | null>(null)
  const resumingRef = useRef(false)
  const [musicOn, setMusicOn] = useState(true)
  // The socket handlers are created once per connection, so they read the latest lobby list
  // and phase through refs rather than the (stale) values captured at connect time.
  const participantsRef = useRef<LobbyParticipant[]>([])
  participantsRef.current = participants
  const phaseRef = useRef<Phase>("loading")
  phaseRef.current = phase

  useEffect(() => {
    if (!musicOn || (phase !== "lobby" && phase !== "live")) {
      stopHypeMusic()
      return
    }
    startHypeMusic()
    return resumeHypeMusicOnInteraction()
  }, [phase, musicOn])

  useEffect(() => stopHypeMusic, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const gameRes = await api.getLessonGame(lessonId)
        if (!gameRes.success || !gameRes.data) {
          if (!cancelled) {
            setErrorMessage("لازم تضيف أسئلة للعبة الأول")
            setPhase("error")
          }
          return
        }
        setTimerSeconds(gameRes.data.defaultTimerSeconds ?? 30)

        const activeRes = await api.getActiveGameSession(lessonId)
        let sid: string | null = activeRes.success ? activeRes.data?.id ?? null : null
        // A session that's already running is restored from the server's `host:resume` snapshot, not the lobby.
        resumingRef.current = activeRes.success && activeRes.data?.status === "ACTIVE"

        if (!sid) {
          const createRes = await api.createGameSession(lessonId)
          if (!createRes.success || !createRes.data) {
            if (!cancelled) {
              setErrorMessage(createRes.message || "تعذر إنشاء جلسة اللعبة")
              setPhase("error")
            }
            return
          }
          sid = createRes.data.id
        }

        if (!cancelled) setSessionId(sid)
      } catch {
        if (!cancelled) {
          setErrorMessage("حدث خطأ أثناء تجهيز اللعبة")
          setPhase("error")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [lessonId])

  useEffect(() => {
    if (!sessionId) return
    const token = typeof window !== "undefined" ? localStorage.getItem("lms_token") : null
    if (!token) return

    const url = `${api.getGameWebSocketBase()}?token=${encodeURIComponent(token)}&sessionId=${sessionId}`
    let disposed = false
    let attempt = 0
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null

    const connect = () => {
    if (disposed) return
    const ws = new WebSocket(url)
    wsRef.current = ws
    let pingTimer: ReturnType<typeof setInterval> | null = null

    ws.onopen = () => {
      attempt = 0
      setConnected(true)
      pingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" }))
      }, 20000)
      if (phaseRef.current === "live") {
        // Reconnected mid-game: the server sends a fresh `host:resume` board; keep showing the live view.
        return
      }
      if (!resumingRef.current) {
        setPhase((p) => (p === "loading" ? "lobby" : p))
      } else {
        // Safety net: if the resume snapshot never arrives, fall back to the lobby rather than spin forever.
        setTimeout(() => {
          if (resumingRef.current) {
            resumingRef.current = false
            setPhase((p) => (p === "loading" ? "lobby" : p))
          }
        }, 5000)
      }
    }
    ws.onclose = (ev) => {
      if (pingTimer) clearInterval(pingTimer)
      setConnected(false)
      if (disposed || wsRef.current !== ws) return
      if (phaseRef.current === "ended" || ev.code === 4000 || ev.code === 4003 || ev.code === 4403 || ev.code === 4404) return
      const delay = Math.min(8000, 500 * 2 ** attempt) + Math.random() * 400
      attempt += 1
      reconnectTimer = setTimeout(connect, delay)
    }
    ws.onerror = () => setConnected(false)

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === "lobby:update") {
          setParticipants(msg.participants ?? [])
        } else if (msg.type === "host:resume") {
          const rows: Array<LobbyParticipant & { score: number; streak: number; answeredCount: number; completed: boolean }> = msg.participants ?? []
          resumingRef.current = false
          setTimerSeconds(msg.timerSeconds)
          setTotalQuestions(msg.totalQuestions)
          setParticipants(rows.map(({ userId, name, avatar, joinedAt }) => ({ userId, name, avatar, joinedAt })))
          setProgress(
            Object.fromEntries(
              rows.map((r) => [r.userId, { userId: r.userId, name: r.name, score: r.score, streak: r.streak, answeredCount: r.answeredCount ?? 0, completed: r.completed }])
            )
          )
          setPhase("live")
        } else if (msg.type === "game:started") {
          setTimerSeconds(msg.timerSeconds)
          setTotalQuestions(msg.totalQuestions)
          setProgress(
            Object.fromEntries(
              participantsRef.current.map((p) => [p.userId, { userId: p.userId, name: p.name, score: 0, streak: 0, answeredCount: 0, completed: false }])
            )
          )
          setPhase("live")
        } else if (msg.type === "host:progress") {
          setProgress((prev) => {
            const existing = participantsRef.current.find((p) => p.userId === msg.userId)
            return {
              ...prev,
              [msg.userId]: {
                userId: msg.userId,
                name: prev[msg.userId]?.name ?? existing?.name ?? "طالب",
                score: msg.score,
                streak: msg.streak,
                answeredCount: msg.answeredCount ?? prev[msg.userId]?.answeredCount ?? 0,
                completed: msg.completed,
              },
            }
          })
        } else if (msg.type === "game:ended") {
          setLeaderboard(msg.leaderboard ?? [])
          setPhase("ended")
        } else if (msg.type === "error") {
          setStarting(false)
          showToast(msg.message || "حدث خطأ", "error")
        }
      } catch {
        // ignore malformed messages
      }
    }

    }

    const onVisible = () => {
      if (document.visibilityState !== "visible" || disposed) return
      const ws = wsRef.current
      if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
        if (reconnectTimer) clearTimeout(reconnectTimer)
        attempt = 0
        connect()
      }
    }
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("online", onVisible)

    connect()

    return () => {
      disposed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener("online", onVisible)
      wsRef.current?.close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId])

  // Release the start button once the game is live, or if no answer came back.
  useEffect(() => {
    if (!starting) return
    if (phase !== "lobby" || !connected) {
      setStarting(false)
      return
    }
    const t = setTimeout(() => setStarting(false), 8000)
    return () => clearTimeout(t)
  }, [starting, phase, connected])

  const handleStart = useCallback(() => {
    if (participants.length === 0) {
      showToast("لازم طالب واحد على الأقل يدخل الانتظار الأول", "error")
      return
    }
    if (wsRef.current?.readyState !== WebSocket.OPEN) {
      showToast("الاتصال بيرجع دلوقتي — جرب تاني بعد ثانية", "error")
      return
    }
    setStarting(true)
    wsRef.current.send(JSON.stringify({ type: "host:start", timerSeconds }))
  }, [participants.length, timerSeconds, showToast])

  const handleEnd = useCallback(() => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) {
      showToast("الاتصال بيرجع دلوقتي — جرب تاني بعد ثانية", "error")
      return
    }
    wsRef.current.send(JSON.stringify({ type: "host:end" }))
  }, [showToast])

  if (phase === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        <p className="text-sm text-slate-400">جاري تجهيز اللعبة...</p>
      </div>
    )
  }

  if (phase === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-3 text-center">
        <p className="text-sm text-red-500">{errorMessage}</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-200/60">
        <span className="text-sm font-medium text-slate-600">حالة الاتصال</span>
        <div className="flex items-center gap-3">
          {(phase === "lobby" || phase === "live") && (
            <button
              type="button"
              onClick={() => setMusicOn((v) => !v)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:text-slate-600"
              aria-label="كتم/تشغيل الموسيقى"
            >
              {musicOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          )}
          <span className={`flex items-center gap-1.5 text-xs font-bold ${connected ? "text-emerald-600" : "text-red-500"}`}>
            {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {connected ? "متصل" : "بيعيد الاتصال..."}
          </span>
        </div>
      </div>

      {phase === "lobby" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/60 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" />
              <h3 className="text-sm font-bold text-slate-900">الطلاب في الانتظار ({participants.length})</h3>
            </div>
            {participants.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">لسه محدش دخل... استنى الطلاب يضغطوا "انضم"</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {participants.map((p) => (
                  <span
                    key={p.userId}
                    className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 text-xs font-medium rounded-full px-3 py-1.5"
                  >
                    {p.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/60 p-5 space-y-3">
            <label className="text-xs font-medium text-slate-600 block">الوقت لكل سؤال</label>
            <select
              value={timerSeconds}
              onChange={(e) => setTimerSeconds(Number(e.target.value))}
              className="w-full sm:w-48 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {TIMER_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s} ثانية
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={handleStart}
            disabled={!connected || starting}
            className="w-full gap-2 rounded-xl h-12 text-base font-bold bg-emerald-500 hover:bg-emerald-600"
          >
            {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {starting ? "جاري البدء..." : "ابدأ اللعبة"}
          </Button>
        </div>
      )}

      {phase === "live" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/60 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">متابعة حية</h3>
            {participants.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">لا يوجد طلاب</p>
            ) : (
              <div className="space-y-2">
                {participants.map((p) => {
                  const row = progress[p.userId]
                  return (
                    <div
                      key={p.userId}
                      className={`flex items-center justify-between rounded-lg px-3 py-2.5 ${
                        row?.completed ? "bg-emerald-50" : "bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0 flex-1 pe-3">
                        <span className="text-sm font-medium text-slate-800">{p.name}</span>
                        {totalQuestions > 0 && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-purple-500 transition-all duration-300"
                                style={{ width: `${Math.min(100, ((row?.answeredCount ?? 0) / totalQuestions) * 100)}%` }}
                              />
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-slate-500">
                              {row?.completed
                                ? `${totalQuestions} من ${totalQuestions}`
                                : `سؤال ${Math.min((row?.answeredCount ?? 0) + 1, totalQuestions)} من ${totalQuestions}`}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {!!row?.streak && (
                          <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                            <Flame className="w-3.5 h-3.5" /> {row.streak}
                          </span>
                        )}
                        <span className="text-sm font-bold text-purple-600">{row?.score ?? 0} نقطة</span>
                        {row?.completed && <span className="text-xs text-emerald-600 font-medium">انتهى</span>}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          <Button
            onClick={handleEnd}
            variant="outline"
            className="w-full gap-2 rounded-xl h-11 border-red-200 text-red-600 hover:bg-red-50"
          >
            <Square className="w-4 h-4" />
            إنهاء اللعبة
          </Button>
        </div>
      )}

      {phase === "ended" && (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">النتيجة النهائية</h3>
          </div>
          <div className="space-y-2">
            {leaderboard.map((row, idx) => (
              <div
                key={row.userId}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-xs font-bold text-slate-500 border border-slate-200">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-800">{row.name}</span>
                </div>
                <span className="text-sm font-bold text-purple-600">{row.score} نقطة</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
