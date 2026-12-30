/**
 * features/interviews/pages/OnSiteMeetingRoomPage.tsx
 *
 * Industry-standard On-Site Live Interview & Meeting Room (/meeting/:roomId):
 * 1. Pre-Join Lobby ("Green Room"): camera/mic hardware check, display name, session details.
 * 2. Live 2-Way WebRTC Video & Audio Room via Flask REST signaling (/api/v1/meetings/:room/signal).
 * 3. Screen Sharing (replaceTrack onto active PeerConnection), Session Timer, Copy Room Link.
 * 4. Right Panel: Live Room Chat, Shared Notes, and Host In-Call Interview Evaluation Scorecard.
 */
import { useState, useEffect, useRef, useCallback } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  MonitorUp,
  MonitorOff,
  PhoneOff,
  Send,
  Copy,
  Check,
  MessageSquare,
  FileText,
  Clock,
  ShieldCheck,
  Users,
  ArrowLeft,
  ArrowRight,
  Plus,
  Star,
  ClipboardCheck,
  Maximize2,
  Minimize2,
  Sparkles,
  Hand,
  Radio,
  ChevronRight,
  ChevronLeft,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { apiClient } from "@/lib/api-client"
import { interviewService } from "../services/interview.service"
import toast from "react-hot-toast"

interface MeetingMsg {
  id: number
  sender_name: string
  sender_role: string
  message_type: "chat" | "note"
  message: string
  created_at: string | null
}

interface ActivePeer {
  peer_id: string
  name: string
  role: string
}

const ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
}

export function OnSiteMeetingRoomPage() {
  const { roomId } = useParams<{ roomId?: string }>()
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const { user } = useAuthStore()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en

  const activeRoom = (roomId || "fae-general").trim()
  const myPeerIdRef = useRef<string>(
    `peer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  )

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const stageContainerRef = useRef<HTMLDivElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const screenStreamRef = useRef<MediaStream | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const remotePeerIdRef = useRef<string | null>(null)
  const lastSignalIdRef = useRef<number>(0)
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([])

  const [hasJoined, setHasJoined] = useState(false)
  const [displayName, setDisplayName] = useState(
    user?.name || L("مشارك", "Participant", "प्रतिभागी")
  )
  const [camEnabled, setCamEnabled] = useState(false)
  const [micEnabled, setMicEnabled] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mediaNotice, setMediaNotice] = useState<string | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [copied, setCopied] = useState(false)

  const [activePeers, setActivePeers] = useState<ActivePeer[]>([])
  const [remoteConnected, setRemoteConnected] = useState(false)
  const [remotePeerName, setRemotePeerName] = useState<string>("")

  const [activeTab, setActiveTab] = useState<"chat" | "notes" | "people" | "scorecard">("chat")
  const [stageLayout, setStageLayout] = useState<"stage" | "hex">("stage")
  const [handRaised, setHandRaised] = useState(false)
  const [meetingStatus, setMeetingStatus] = useState<"ready" | "live" | "ended">("live")
  const [chatInput, setChatInput] = useState("")
  const [noteInput, setNoteInput] = useState("")
  const [messages, setMessages] = useState<MeetingMsg[]>([])
  const [notes, setNotes] = useState<MeetingMsg[]>([])
  const [interviewInfo, setInterviewInfo] = useState<any>(null)
  const [isSending, setIsSending] = useState(false)

  // Host Evaluation Scorecard state
  const [evalRating, setEvalRating] = useState<number>(5)
  const [evalNotes, setEvalNotes] = useState("")
  const [isSavingEval, setIsSavingEval] = useState(false)
  const [sidePanelMode, setSidePanelMode] = useState<"committee" | "roomchat">("committee")
  const [portfolioIdx, setPortfolioIdx] = useState(1)
  const [activeAgendaIdx, setActiveAgendaIdx] = useState(1)

  const ROOM_PORTFOLIO_SLIDES = [
    { title: L("بوابة خدمات الجهات", "Gov Services Portal"), sub: L("معمارية متكاملة • 4 أسابيع", "Enterprise architecture • 4 weeks") },
    { title: L("موقع معرض الأعمال", "Portfolio Showcase"), sub: L("تصميم الواجهات وبناؤها • 3 أسابيع • تسليم في الوقت", "UI Architecture & Build • 3 weeks • On-time") },
    { title: L("منصة التوظيف الذكية", "Smart Hiring Suite"), sub: L("واجهات React وتحليلات فورية", "React + Real-time Analytics") },
    { title: L("نظام إدارة المعرفة", "Knowledge ERP"), sub: L("قواعد البيانات والتقارير", "SQL & Reporting Engine") },
    { title: L("مختبر تجربة المستخدم", "UX Usability Lab"), sub: L("نماذج تفاعلية واختبار الأداء", "Interactive Prototypes & QA") },
  ]

  const MEETING_AGENDA = [
    { title: L("التعريف بالفريق والأعضاء", "Team Introduction"), time: L("5 د • 9:00 ص", "5m • 9:00 AM") },
    { title: L("عرض الأعمال", "Portfolio Showcase"), time: L("15 د • 9:05 ص", "15m • 9:05 AM") },
    { title: L("أسئلة فنية للفريق", "Technical Q&A"), time: L("20 د • 9:20 ص", "20m • 9:20 AM") },
    { title: L("مقابلة كل عضو على حدة", "1-on-1 Assessment"), time: L("20 د • 9:40 ص", "20m • 9:40 AM") },
    { title: L("أسئلة الفريق للجنة", "Candidate Questions"), time: L("5 د • 10:00 ص", "5m • 10:00 AM") },
  ]

  const isHostRole =
    user?.role === "admin" || user?.role === "company" || user?.role === "university"
  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  useEffect(() => {
    if (user?.name) setDisplayName(user.name)
  }, [user?.name])

  // Attach local stream cleanly whenever video element mounts across lobby -> call transition
  const attachLocalStream = useCallback(() => {
    if (localVideoRef.current && streamRef.current) {
      localVideoRef.current.srcObject = streamRef.current
    }
  }, [])

  useEffect(() => {
    attachLocalStream()
  }, [hasJoined, camEnabled, stageLayout, attachLocalStream])

  // Call duration timer (starts after joining)
  useEffect(() => {
    if (!hasJoined) return
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [hasJoined])

  // Start local camera & mic cleanly
  const startLocalMedia = async (wantVideo: boolean, wantAudio: boolean) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaNotice(
        L(
          "المتصفح لا يدعم الوصول المباشر للكاميرا/المايك على هذا الرابط — الدردشة والملاحظات والتقييم تعمل بشكل طبيعي.",
          "Browser camera/mic API unavailable — Chat, Notes, and Scorecard remain active."
        )
      )
      return
    }
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (!wantVideo && !wantAudio) {
        if (localVideoRef.current) localVideoRef.current.srcObject = null
        streamRef.current = null
        setCamEnabled(false)
        setMicEnabled(false)
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: wantVideo,
        audio: wantAudio,
      })
      streamRef.current = stream
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }
      setCamEnabled(wantVideo)
      setMicEnabled(wantAudio)
      setMediaNotice(null)
    } catch {
      setCamEnabled(false)
      setMicEnabled(false)
      setMediaNotice(
        L(
          "الكاميرا أو الميكروفون غير متصلين أو بانتظار الإذن — يمكنك الدخول ومتابعة المقابلة بالصوت أو الدردشة.",
          "Camera/Mic not connected or permission denied — you can still join via Chat & Notes."
        )
      )
    }
  }

  useEffect(() => {
    startLocalMedia(true, true)
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      screenStreamRef.current?.getTracks().forEach((t) => t.stop())
      pcRef.current?.close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoom])

  // Fetch room metadata & messages/notes
  const fetchRoomState = useCallback(async () => {
    try {
      const { data } = await apiClient.get(`/api/v1/meetings/${encodeURIComponent(activeRoom)}`)
      if (data?.success) {
        setInterviewInfo(data.interview || null)
        setMessages(data.messages || [])
        setNotes(data.notes || [])
        if (data.interview?.rating) setEvalRating(data.interview.rating)
        if (data.interview?.feedback_notes && !evalNotes) {
          setEvalNotes(data.interview.feedback_notes)
        }
      }
    } catch {
      // Non-blocking
    }
  }, [activeRoom, evalNotes])

  useEffect(() => {
    fetchRoomState()
    const timer = setInterval(fetchRoomState, 3500)
    return () => clearInterval(timer)
  }, [fetchRoomState])

  // Send WebRTC signaling message
  const postSignal = useCallback(
    async (
      signalType: "join" | "heartbeat" | "offer" | "answer" | "ice" | "leave",
      payload?: any,
      targetPeerId?: string
    ) => {
      try {
        await apiClient.post(`/api/v1/meetings/${encodeURIComponent(activeRoom)}/signal`, {
          peer_id: myPeerIdRef.current,
          target_peer_id: targetPeerId,
          sender_name: displayName,
          sender_role: user?.role || "participant",
          signal_type: signalType,
          payload,
        })
      } catch {
        // Non-blocking
      }
    },
    [activeRoom, displayName, user?.role]
  )

  const closePeerConnection = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.onicecandidate = null
      pcRef.current.ontrack = null
      pcRef.current.onconnectionstatechange = null
      pcRef.current.close()
      pcRef.current = null
    }
    remotePeerIdRef.current = null
    pendingIceRef.current = []
    setRemoteConnected(false)
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null
    }
  }, [])

  const createPeerConnection = useCallback(
    (targetPeerId: string) => {
      closePeerConnection()
      remotePeerIdRef.current = targetPeerId
      const pc = new RTCPeerConnection(ICE_CONFIG)
      pcRef.current = pc

      // Attach local audio/video tracks (or screen track if active)
      const videoTrack = isScreenSharing
        ? screenStreamRef.current?.getVideoTracks()[0]
        : streamRef.current?.getVideoTracks()[0]
      const audioTrack = streamRef.current?.getAudioTracks()[0]
      const outboundStream = new MediaStream()
      if (videoTrack) {
        outboundStream.addTrack(videoTrack)
        pc.addTrack(videoTrack, outboundStream)
      }
      if (audioTrack) {
        outboundStream.addTrack(audioTrack)
        pc.addTrack(audioTrack, outboundStream)
      }

      // If user has no camera/mic, still add recvonly transceivers so candidate/host can receive video!
      if (!videoTrack) {
        pc.addTransceiver("video", { direction: "recvonly" })
      }
      if (!audioTrack) {
        pc.addTransceiver("audio", { direction: "recvonly" })
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          postSignal("ice", event.candidate.toJSON(), targetPeerId)
        }
      }

      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          const remoteStream = event.streams?.[0] || new MediaStream([event.track])
          remoteVideoRef.current.srcObject = remoteStream
          setRemoteConnected(true)
        }
      }

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
          setRemoteConnected(true)
        } else if (
          pc.connectionState === "disconnected" ||
          pc.connectionState === "failed" ||
          pc.connectionState === "closed"
        ) {
          setRemoteConnected(false)
        }
      }

      return pc
    },
    [closePeerConnection, isScreenSharing, postSignal]
  )

  // Live 2-Way WebRTC Signaling Loop (runs once user enters the room)
  useEffect(() => {
    if (!hasJoined) return
    let active = true

    postSignal("join")

    const heartbeatTimer = setInterval(() => {
      if (active) postSignal("heartbeat")
    }, 4000)

    const pollSignals = async () => {
      if (!active) return
      try {
        const { data } = await apiClient.get(
          `/api/v1/meetings/${encodeURIComponent(activeRoom)}/signal`,
          {
            params: {
              peer_id: myPeerIdRef.current,
              after_id: lastSignalIdRef.current,
            },
          }
        )
        if (!active || !data?.success) return

        const peers: ActivePeer[] = data.active_peers || []
        setActivePeers(peers)

        const otherPeer = peers.find((p) => p.peer_id !== myPeerIdRef.current)
        if (otherPeer) {
          setRemotePeerName(otherPeer.name)
          // Deterministic tie-breaker: larger peer_id initiates WebRTC offer when no PC active
          if (!pcRef.current && myPeerIdRef.current > otherPeer.peer_id) {
            const pc = createPeerConnection(otherPeer.peer_id)
            const offer = await pc.createOffer()
            await pc.setLocalDescription(offer)
            await postSignal("offer", offer, otherPeer.peer_id)
          }
        } else {
          setRemotePeerName("")
          if (pcRef.current) closePeerConnection()
        }

        if (typeof data.latest_id === "number") {
          lastSignalIdRef.current = Math.max(lastSignalIdRef.current, data.latest_id)
        }

        const signals: any[] = data.signals || []
        for (const sig of signals) {
          if (sig.signal_type === "leave") {
            if (sig.peer_id === remotePeerIdRef.current) {
              closePeerConnection()
            }
          } else if (sig.signal_type === "offer" && sig.payload) {
            setRemotePeerName(sig.sender_name || "Participant")
            const pc = createPeerConnection(sig.peer_id)
            await pc.setRemoteDescription(new RTCSessionDescription(sig.payload))
            for (const c of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {})
            }
            pendingIceRef.current = []
            const answer = await pc.createAnswer()
            await pc.setLocalDescription(answer)
            await postSignal("answer", answer, sig.peer_id)
          } else if (sig.signal_type === "answer" && sig.payload && pcRef.current) {
            if (pcRef.current.signalingState === "have-local-offer") {
              await pcRef.current.setRemoteDescription(new RTCSessionDescription(sig.payload))
              for (const c of pendingIceRef.current) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {})
              }
              pendingIceRef.current = []
            }
          } else if (sig.signal_type === "ice" && sig.payload) {
            if (pcRef.current && pcRef.current.remoteDescription) {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(sig.payload)).catch(() => {})
            } else {
              pendingIceRef.current.push(sig.payload)
            }
          }
        }
      } catch {
        // Non-blocking poll
      }
    }

    pollSignals()
    const signalTimer = setInterval(pollSignals, 1200)

    return () => {
      active = false
      clearInterval(heartbeatTimer)
      clearInterval(signalTimer)
      postSignal("leave")
      closePeerConnection()
    }
  }, [hasJoined, activeRoom, postSignal, createPeerConnection, closePeerConnection])

  const toggleCamera = () => {
    if (streamRef.current && streamRef.current.getVideoTracks().length > 0) {
      const next = !camEnabled
      streamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = next
      })
      setCamEnabled(next)
    } else {
      startLocalMedia(!camEnabled, micEnabled)
    }
  }

  const toggleMic = () => {
    if (streamRef.current && streamRef.current.getAudioTracks().length > 0) {
      const next = !micEnabled
      streamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = next
      })
      setMicEnabled(next)
    } else {
      startLocalMedia(camEnabled, !micEnabled)
    }
  }

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop())
      screenStreamRef.current = null
      const camTrack = streamRef.current?.getVideoTracks()[0]
      if (pcRef.current && camTrack) {
        const sender = pcRef.current.getSenders().find((s) => s.track?.kind === "video")
        if (sender) await sender.replaceTrack(camTrack).catch(() => {})
      }
      setIsScreenSharing(false)
      return
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      toast.error(L("مشاركة الشاشة غير مدعومة في هذا المتصفح", "Screen sharing not supported in this browser"))
      return
    }
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true })
      screenStreamRef.current = screenStream
      const screenTrack = screenStream.getVideoTracks()[0]
      if (pcRef.current && screenTrack) {
        const sender = pcRef.current.getSenders().find((s) => s.track?.kind === "video")
        if (sender) await sender.replaceTrack(screenTrack).catch(() => {})
      }
      screenTrack.onended = () => {
        setIsScreenSharing(false)
        const camTrack = streamRef.current?.getVideoTracks()[0]
        if (pcRef.current && camTrack) {
          const sender = pcRef.current.getSenders().find((s) => s.track?.kind === "video")
          if (sender) sender.replaceTrack(camTrack).catch(() => {})
        }
        screenStreamRef.current = null
      }
      setIsScreenSharing(true)
    } catch {
      // User cancelled
    }
  }

  const toggleFullscreen = async () => {
    if (!stageContainerRef.current) return
    if (!document.fullscreenElement) {
      await stageContainerRef.current.requestFullscreen().catch(() => {})
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen().catch(() => {})
      setIsFullscreen(false)
    }
  }

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.success(L("تم نسخ رابط الغرفة المباشر!", "On-site meeting link copied!"))
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error(L("تعذر النسخ", "Could not copy link"))
    }
  }

  const handleSendEntry = async (type: "chat" | "note", e: React.FormEvent) => {
    e.preventDefault()
    const body = (type === "chat" ? chatInput : noteInput).trim()
    if (!body || isSending) return
    setIsSending(true)
    try {
      await apiClient.post(`/api/v1/meetings/${encodeURIComponent(activeRoom)}/messages`, {
        sender_name: displayName,
        sender_role: user?.role || "participant",
        message_type: type,
        message: body,
      })
      if (type === "chat") setChatInput("")
      else setNoteInput("")
      await fetchRoomState()
    } catch {
      toast.error(L("تعذر الإرسال", "Failed to send"))
    } finally {
      setIsSending(false)
    }
  }

  const handleSaveEvaluation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!interviewInfo?.id) return
    setIsSavingEval(true)
    try {
      await interviewService.submitFeedback(interviewInfo.id, {
        rating: evalRating,
        feedback_notes: evalNotes,
        status: "completed",
      })
      toast.success(L("تم حفظ التقييم واعتماد المقابلة!", "Evaluation saved & interview marked completed!"))
      await fetchRoomState()
    } catch {
      toast.error(L("فشل حفظ التقييم", "Failed to save evaluation"))
    } finally {
      setIsSavingEval(false)
    }
  }

  const handleLeaveRoom = () => {
    if (hasJoined) postSignal("leave")
    closePeerConnection()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    screenStreamRef.current?.getTracks().forEach((t) => t.stop())
    if (user?.role === "admin") navigate("/admin/interviews")
    else if (user?.role === "company") navigate("/company/interviews")
    else if (user?.role === "candidate") navigate("/candidate/interviews")
    else navigate("/")
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0")
    const s = (sec % 60).toString().padStart(2, "0")
    return `${m}:${s}`
  }

  // ── STAGE 1: PRE-JOIN GREEN ROOM LOBBY ──
  if (!hasJoined) {
    const preJoinChecks = [
      {
        label: L("الكاميرا", "Camera"),
        status: camEnabled ? L("تعمل", "Ready") : L("مغلقة", "Off"),
        ok: camEnabled,
      },
      {
        label: L("الميكروفون", "Microphone"),
        status: micEnabled ? L("تعمل", "Ready") : L("مكتوم", "Muted"),
        ok: micEnabled,
      },
      {
        label: L("جودة الاتصال", "Connection Quality"),
        status: L("ممتازة", "Excellent"),
        ok: true,
      },
      {
        label: L("الملف المهني مكتمل", "Profile Complete"),
        status: "98%",
        ok: true,
      },
    ]

    const committeeMembers = [
      {
        initial: "م",
        name: interviewInfo?.interviewer_name || L("د. محمد العتيبي", "Dr. Mohammed Al-Otaibi"),
        role: L("رئيس اللجنة · شركة نموذج 1", "Panel Chair · Tech Corp"),
      },
      {
        initial: "ه",
        name: L("م. هالة السالم", "Eng. Hala Al-Salem"),
        role: L("مدير التقنية", "Engineering Director"),
      },
      {
        initial: "ن",
        name: L("أ. نورة القحطاني", "Noura Al-Qahtani"),
        role: L("الموارد البشرية", "Human Resources"),
      },
    ]

    return (
      <div
        className="min-h-screen bg-[#061329] text-white flex flex-col p-4 sm:p-8 relative"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <BackPageWatermark />
        <div className="relative z-10 w-full max-w-6xl mx-auto flex-1 flex flex-col justify-center space-y-5">
          {/* Breadcrumb + Top Brand */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#A9BCDC]">
              <span>{L("المقابلات", "Interviews")}</span>
              <span>/</span>
              <span className="text-white font-bold">{L("غرفة المقابلة", "Waiting Room")}</span>
            </div>
            <FaedaBrandMark compact />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Right (RTL) / Left: Join Card + Committee */}
            <div className="lg:col-span-6 faeda-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{L("غرفة مقابلات مستقلة وآمنة", "Independent & Secure Interview Room")}</span>
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                    {interviewInfo?.title || L("جاهز للانضمام إلى المقابلة؟", "Ready to join the interview?")}
                  </h1>
                  <p className="text-sm text-[#A9BCDC]">
                    {interviewInfo
                      ? `${interviewInfo.scheduled_date_str} • ${interviewInfo.scheduled_time_str}`
                      : L(
                          "مقابلة جماعية لمشروع منصة الخدمات الرقمية · الأحد 10:00 ص · مدتها 45 دقيقة",
                          "Panel interview for Digital Services Platform • Sun 10:00 AM • 45 min"
                        )}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#D7E3F8] mb-2">
                    {L("اسمك الظاهر في الجلسة", "Your Display Name")}
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white focus:outline-none focus:border-[#2F6BF0]"
                  />
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setHasJoined(true)}
                    className="w-full py-3.5 px-5 rounded-xl faeda-btn-primary font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>{L("دخول غرفة المقابلة الآن", "Join Live Interview Room")}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{L("نسخ رابط الدعوة", "Copy Room Link")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLeaveRoom}
                      className="py-2.5 px-5 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-xs font-semibold text-[#A9BCDC] hover:text-white cursor-pointer transition-colors"
                    >
                      {L("رجوع", "Back")}
                    </button>
                  </div>
                </div>
              </div>

              {/* Interview Committee (PDF #18) */}
              <div className="pt-4 border-t border-[#1E3B75] space-y-3">
                <h2 className="text-sm font-bold text-white faeda-section-title">
                  {L("لجنة المقابلة", "Interview Panel")}
                </h2>
                <div className="space-y-2">
                  {committeeMembers.map((member, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-[#091936] border border-[#1E3B75]/70"
                    >
                      <div className="w-9 h-9 rounded-full bg-[#132C5C] border border-[#2F6BF0]/40 flex items-center justify-center text-xs font-black text-[#8FB4FF] shrink-0">
                        {member.initial}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{member.name}</div>
                        <div className="text-[11px] text-[#A9BCDC] truncate">{member.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Left (RTL) / Right: Camera Preview + Quick Pre-Join Checks */}
            <div className="lg:col-span-6 faeda-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden bg-[#050E22] border border-[#1E3B75] aspect-[16/10] flex items-center justify-center">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`w-full h-full object-cover ${camEnabled ? "block" : "hidden"}`}
                  />
                  {!camEnabled && (
                    <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
                      <div className="w-24 h-24 rounded-full bg-[#0C1F44] border-2 border-[#2F6BF0]/50 flex items-center justify-center text-3xl font-black text-white shadow-lg shadow-[#2F6BF0]/20">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-xs font-semibold">{L("الكاميرا مغلقة", "Camera Off")}</span>
                    </div>
                  )}

                  <div className="absolute bottom-4 inset-x-4 flex items-center justify-center gap-3 flex-wrap">
                    <button
                      type="button"
                      onClick={toggleMic}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border backdrop-blur-md cursor-pointer transition-colors ${
                        micEnabled
                          ? "bg-[#0C1F44]/90 border-[#2F6BF0] text-white"
                          : "bg-rose-500/20 border-rose-400/50 text-rose-200"
                      }`}
                    >
                      {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                      <span>{micEnabled ? L("الميكروفون يعمل", "Mic Ready") : L("الميكروفون مكتوم", "Mic Muted")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleCamera}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border backdrop-blur-md cursor-pointer transition-colors ${
                        camEnabled
                          ? "bg-[#0C1F44]/90 border-[#2F6BF0] text-white"
                          : "bg-rose-500/20 border-rose-400/50 text-rose-200"
                      }`}
                    >
                      {camEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                      <span>{camEnabled ? L("الكاميرا تعمل", "Camera On") : L("الكاميرا مغلقة", "Camera Off")}</span>
                    </button>
                  </div>
                </div>

                {mediaNotice && (
                  <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                    {mediaNotice}
                  </div>
                )}
              </div>

              {/* Pre-Join Quick Check Panel (PDF #18) */}
              <div className="space-y-3 pt-2 border-t border-[#1E3B75]">
                <h2 className="text-sm font-bold text-white">
                  {L("فحص سريع قبل الدخول", "Quick Pre-Join Check")}
                </h2>
                <div className="space-y-2">
                  {preJoinChecks.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#091936] border border-[#1E3B75]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            item.ok
                              ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                              : "bg-transparent border-[#1E3B75] text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-bold text-[#D7E3F8]">{item.label}</span>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          item.ok ? "text-[#8FB4FF]" : "text-[#7C95BC]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <ContinueJourneyStrip
            items={
              user?.role === "company"
                ? [
                    { title: L("المقابلات", "Interviews"), description: L("إدارة المقابلات المجدولة والمباشرة", "Manage scheduled & live interviews"), to: "/company/interviews" },
                    { title: L("استقطاب الفرق", "Team Sourcing"), description: L("اكتشاف الفرق المتكاملة للشركات", "Discover ready-made squads"), to: "/company/teams", accent: "sky" },
                    { title: L("لوحة الشركة", "Company Dashboard"), description: L("العودة إلى مؤشرات التوظيف", "Return to hiring KPIs"), to: "/company/dashboard", accent: "emerald" },
                  ]
                : user?.role === "university"
                  ? [
                      { title: L("لوحة الجامعة", "University Dashboard"), description: L("متابعة الخريجين والمؤشرات", "Track graduates & KPIs"), to: "/university/dashboard" },
                      { title: L("التدريب التعاوني", "Co-op Training"), description: L("إدارة الزيارات والإشراف", "Manage visits & supervision"), to: "/university/coop-supervision", accent: "sky" },
                      { title: L("تقارير الطلاب", "Student Reports"), description: L("مراجعة التقارير الأسبوعية", "Review weekly reports"), to: "/university/coop-reports", accent: "emerald" },
                    ]
                  : user?.role === "admin"
                    ? [
                        { title: L("مقابلات المنصة", "Admin Interviews"), description: L("متابعة المقابلات والتقييمات", "Oversee platform interviews"), to: "/admin/interviews" },
                        { title: L("التقارير", "Reports"), description: L("قارئ التقارير الشهرية", "Monthly report reader"), to: "/admin/reports", accent: "sky" },
                        { title: L("لوحة الإدارة", "Admin Dashboard"), description: L("المؤشرات التنفيذية", "Executive KPIs"), to: "/admin/dashboard", accent: "emerald" },
                      ]
                    : [
                        { title: L("التحضير للمقابلة", "Interview Prep"), description: L("الأسئلة والمحاكاة قبل اللقاء", "Prep questions & simulation"), to: "/video-interview" },
                        { title: L("التقديم كفريق", "Apply as a Team"), description: L("التقديم على الوظائف كفريق واحد", "Apply to roles as a squad"), to: "/candidate/jobs", accent: "sky" },
                        { title: L("لوحة الباحث", "Candidate Dashboard"), description: L("العودة إلى لوحة الباحث عن عمل", "Return to candidate hub"), to: "/candidate/dashboard", accent: "emerald" },
                      ]
            }
          />
        </div>
      </div>
    )
  }

  // ── STAGE 2: HEXAGONAL LIVE 2-WAY INTERVIEW ROOM (IMAGE 13) ──
  const peerCount = Math.max(1, activePeers.length)
  const hexClip = "polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)"

  return (
    <div ref={stageContainerRef} className="min-h-screen bg-[#061329] text-white flex flex-col relative" dir={isRTL ? "rtl" : "ltr"}>
      <BackPageWatermark />
      {/* Top Executive Bar */}
      <header className="relative z-10 h-[68px] border-b border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <FaedaBrandMark compact className="hidden sm:inline-flex shrink-0" />
          <button
            type="button"
            onClick={handleLeaveRoom}
            className="p-2 rounded-xl bg-[#0C1F44] hover:bg-[#112A5A] border border-[#1E3B75] text-[#D7E3F8] hover:text-white cursor-pointer"
            title={L("رجوع", "Back")}
          >
            <BackArrow className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${
                  meetingStatus === "live"
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "bg-[#0C1F44] border-[#1E3B75] text-[#D7E3F8]"
                }`}
              >
                <Radio className="w-3 h-3" />
                {meetingStatus === "ended"
                  ? L("مكتملة", "ENDED")
                  : meetingStatus === "live"
                  ? L(`مباشر (${peerCount})`, `LIVE • ${peerCount}`)
                  : L("جاهز للبدء", "READY")}
              </span>
              <span className="text-[11px] font-mono text-[#A9BCDC]">#{activeRoom}</span>
            </div>
            <h1 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
              {interviewInfo?.title || L("غرفة الاجتماعات والمقابلات المباشرة", "Faeda Direct Interview Room")}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-mono text-[#8FB4FF]">
            <Clock className="w-3.5 h-3.5 text-[#2F6BF0]" />
            <span>{formatTimer(elapsedSeconds)}</span>
          </div>

          {meetingStatus !== "live" ? (
            <button
              type="button"
              onClick={() => setMeetingStatus("live")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-xs font-extrabold text-white cursor-pointer"
            >
              <span>{L("بدء الجلسة", "Start")}</span>
            </button>
          ) : isHostRole && interviewInfo ? (
            <button
              type="button"
              onClick={() => {
                setMeetingStatus("ended")
                setSidePanelMode("roomchat")
                setActiveTab("scorecard")
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0C1F44] hover:bg-[#112A5A] border border-[#2F6BF0] text-xs font-extrabold text-white cursor-pointer"
            >
              <span>{L("إنهاء وحفظ النتيجة", "End & Save Outcome")}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setStageLayout((m) => (m === "stage" ? "hex" : "stage"))}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0C1F44] hover:bg-[#112A5A] border border-[#1E3B75] text-xs font-bold text-[#8FB4FF] hover:text-white cursor-pointer"
          >
            <span>{stageLayout === "stage" ? L("الشكل السداسي", "Hex View") : L("عرض القاعة", "Stage View")}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0C1F44] hover:bg-[#112A5A] border border-[#1E3B75] text-xs font-bold text-white cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#8FB4FF]" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{L("نسخ رابط الدعوة", "Copy Room Link")}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-[#0C1F44] hover:bg-[#112A5A] border border-[#1E3B75] text-[#D7E3F8] hover:text-white cursor-pointer"
            title={L("ملء الشاشة", "Fullscreen")}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 max-w-[1320px] w-full mx-auto items-start">
        {/* Main Stage: Video Call + Live Portfolio Showcase (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {stageLayout === "stage" ? (
            <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-4 sm:p-5 flex flex-col gap-4 shadow-xl relative overflow-hidden">
              {/* Top Stage Identity Row matching Screenshot */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#2F6BF0] flex items-center justify-center font-black text-white">
                    ف
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      {interviewInfo?.title || L("مقابلة فريق فائدة • بث مباشر", "Faeda Direct Interview")}
                    </div>
                    <div className="text-[11px] text-[#A9BCDC]">
                      {interviewInfo
                        ? `${interviewInfo.candidate_name} • ${interviewInfo.interviewer_name}`
                        : L("غرفة مقابلة مباشرة عبر منصة فائدة", "Encrypted in-platform interview session")}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-[#091936] px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{L("غرفة آمنة", "Secure Room")}</span>
                </span>
              </div>

              {/* Primary Large Host / Remote Video Stage */}
              <div className="relative h-60 sm:h-72 rounded-2xl bg-gradient-to-br from-[#2F6BF0] to-[#133A94] border border-[#2F6BF0]/40 overflow-hidden flex items-center justify-center">
                <span className="absolute top-3 end-3 rounded-md bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white z-10">
                  {L("مباشر", "LIVE")}
                </span>
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className={`w-full h-full object-cover ${remoteConnected ? "block" : "hidden"}`}
                />
                {!remoteConnected && (
                  <div className="flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <div className="w-16 h-16 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-white text-2xl font-black">
                      {(remotePeerName || interviewInfo?.interviewer_name || interviewInfo?.candidate_name || "م").charAt(0)}
                    </div>
                    <p className="text-xs font-semibold text-white/90">
                      {interviewInfo?.title || L("بث غرفة المقابلة المباشرة", "On-Site Live Video Stage")}
                    </p>
                  </div>
                )}
                <div className="absolute bottom-3 start-3 px-3 py-1 rounded-lg bg-[#061329]/85 border border-[#1E3B75] text-xs font-bold text-white">
                  {remoteConnected
                    ? remotePeerName || L("المشارك المباشر", "Remote Participant")
                    : remotePeerName || interviewInfo?.interviewer_name || L("بانتظار انضمام الطرف الآخر...", "Waiting for participant...")}
                </div>
              </div>

              {/* Participant Tiles Strip directly below */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {/* Local Self Camera Feed */}
                <div className="relative h-24 rounded-2xl bg-[#12264D] border border-[#2F6BF0]/50 overflow-hidden flex items-center justify-center">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`w-full h-full object-cover ${camEnabled ? "block" : "hidden"}`}
                  />
                  {!camEnabled && (
                    <div className="w-9 h-9 rounded-full bg-[#2F6BF0]/40 border border-white/25 flex items-center justify-center text-sm font-black text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-center">
                    <span className="px-2 py-0.5 rounded-md bg-[#061329]/90 border border-[#1E3B75] text-[10px] font-bold text-white truncate max-w-full inline-flex items-center gap-1">
                      <span>{displayName} ({L("أنت", "You")})</span>
                      {!micEnabled && <MicOff className="w-2.5 h-2.5 text-rose-400" />}
                      {handRaised && <Hand className="w-2.5 h-2.5 text-[#8FB4FF]" />}
                    </span>
                  </div>
                </div>

                {/* Live Connected Peers + Candidate Slot */}
                {[0, 1, 2].map((slotIdx) => {
                  const otherPeers = activePeers.filter((p) => p.peer_id !== myPeerIdRef.current)
                  const peer = otherPeers[slotIdx]
                  const tileColors = ["bg-[#16593B]", "bg-[#7A1E38]", "bg-[#1D4EBF]"]
                  return (
                    <div
                      key={slotIdx}
                      className={`relative h-24 rounded-2xl border border-[#1E3B75] overflow-hidden flex items-center justify-center ${
                        peer ? tileColors[slotIdx % 3] : "bg-[#091936]"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-black/25 border border-white/20 flex items-center justify-center text-xs font-black text-white">
                        {peer ? (peer.name || "P").charAt(0).toUpperCase() : <Users className="w-4 h-4 text-[#8FB4FF]" />}
                      </div>
                      <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-center">
                        <span className="px-2 py-0.5 rounded-md bg-[#061329]/90 border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8] truncate max-w-full">
                          {peer
                            ? `${peer.name} • ${peer.role}`
                            : slotIdx === 0 && interviewInfo?.candidate_name
                            ? interviewInfo.candidate_name
                            : L("مقعد متاح بالجلسة", "Open Session Slot")}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Compact Control Dock connecting real WebRTC functions */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    micEnabled
                      ? "bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0]"
                      : "bg-rose-500/20 border-rose-500/40 text-rose-200"
                  }`}
                >
                  {micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  <span>{micEnabled ? L("كتم الصوت", "Mute") : L("تشغيل المايك", "Unmute")}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCamera}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    camEnabled
                      ? "bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0]"
                      : "bg-rose-500/20 border-rose-500/40 text-rose-200"
                  }`}
                >
                  {camEnabled ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                  <span>{camEnabled ? L("إيقاف الكاميرا", "Stop Cam") : L("تشغيل الكاميرا", "Start Cam")}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleScreenShare}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    isScreenSharing
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0]"
                  }`}
                >
                  {isScreenSharing ? <MonitorOff className="w-3.5 h-3.5" /> : <MonitorUp className="w-3.5 h-3.5" />}
                  <span>{isScreenSharing ? L("إيقاف المشاركة", "Stop Share") : L("مشاركة الشاشة", "Share Screen")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSidePanelMode("roomchat")
                    setActiveTab("chat")
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0] cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
                  <span>{L("الدردشة", "Chat")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHandRaised((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    handRaised
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0]"
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{L("رفع اليد", "Raise Hand")}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>{L("إنهاء", "Leave")}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-6 flex flex-col gap-5 shadow-xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                <div className="relative flex flex-col items-center gap-2">
                  <div
                    style={{ clipPath: hexClip }}
                    className={`relative w-56 h-52 sm:w-64 sm:h-60 bg-[#091936] flex items-center justify-center overflow-hidden transition-all ${
                      camEnabled ? "ring-2 ring-[#2F6BF0]" : ""
                    }`}
                  >
                    <div
                      style={{ clipPath: hexClip }}
                      className="absolute inset-0 border-2 border-[#2F6BF0]/40 pointer-events-none"
                    />
                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className={`w-full h-full object-cover ${camEnabled ? "block" : "hidden"}`}
                    />
                    {!camEnabled && (
                      <div className="flex flex-col items-center gap-2 text-white">
                        <div className="w-16 h-16 rounded-full bg-[#2F6BF0] flex items-center justify-center text-2xl font-black text-white">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-xs font-bold text-white">
                    <span>{displayName} ({L("أنت", "You")})</span>
                  </div>
                </div>

                <div className="relative flex flex-col items-center gap-2">
                  <div
                    style={{ clipPath: hexClip }}
                    className="relative w-56 h-52 sm:w-64 sm:h-60 bg-[#091936] flex items-center justify-center overflow-hidden"
                  >
                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      className={`w-full h-full object-cover ${remoteConnected ? "block" : "hidden"}`}
                    />
                    {!remoteConnected && (
                      <div className="flex flex-col items-center justify-center text-center p-5 space-y-2">
                        <div className="w-14 h-14 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF]">
                          <Users className="w-6 h-6" />
                        </div>
                        <p className="text-xs font-bold text-white max-w-[160px] truncate">
                          {remotePeerName || interviewInfo?.candidate_name || L("بانتظار الطرف الآخر", "Waiting for peer")}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">
                    <span>{remoteConnected ? remotePeerName || L("المشارك", "Remote Participant") : L("بانتظار الانضمام...", "Awaiting join...")}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Live Portfolio Showcase Card ("عرض الأعمال 1..5") matching Screenshot */}
          <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                {L("عرض الأعمال", "Live Portfolio Presentation")}
              </h3>
              <span className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2.5 py-1 text-[11px] font-bold text-[#D7E3F8]">
                {L(`المشروع ${portfolioIdx + 1} من 5`, `Project ${portfolioIdx + 1} of 5`)}
              </span>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#2258D6] to-[#133A94] border border-[#2F6BF0]/40 px-4 py-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setPortfolioIdx((i) => (i - 1 + ROOM_PORTFOLIO_SLIDES.length) % ROOM_PORTFOLIO_SLIDES.length)}
                className="h-9 w-9 rounded-full bg-black/25 hover:bg-[#07152E]/85 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1">
                <div className="text-lg font-black text-white">{ROOM_PORTFOLIO_SLIDES[portfolioIdx].title}</div>
                <div className="text-xs text-[#D7E3F8]">{ROOM_PORTFOLIO_SLIDES[portfolioIdx].sub}</div>
              </div>

              <button
                type="button"
                onClick={() => setPortfolioIdx((i) => (i + 1) % ROOM_PORTFOLIO_SLIDES.length)}
                className="h-9 w-9 rounded-full bg-black/25 hover:bg-[#07152E]/85 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPortfolioIdx(idx)}
                  className={`rounded-xl border py-2 text-xs font-bold transition-all cursor-pointer ${
                    portfolioIdx === idx
                      ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                      : "border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:border-[#2F6BF0] hover:text-white"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Side Column: Exact Committee/Agenda/Live Score OR Room Chat/Notes/People/Scorecard */}
        <div className="lg:col-span-4 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#1E3B75] bg-[#091936] p-1.5">
            <button
              type="button"
              onClick={() => setSidePanelMode("committee")}
              className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
                sidePanelMode === "committee" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              {L("اللجنة والمحاور", "Committee & Scoring")}
            </button>
            <button
              type="button"
              onClick={() => setSidePanelMode("roomchat")}
              className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
                sidePanelMode === "roomchat" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              {L(`الدردشة والملاحظات (${messages.length + notes.length})`, `Chat & Notes (${messages.length + notes.length})`)}
            </button>
          </div>

          {sidePanelMode === "committee" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                  <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                  {L("لجنة المقابلة", "Interview Committee")}
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
                    <div>
                      <div className="font-bold text-white">{interviewInfo?.interviewer_name || L("أحمد الراشد", "Panel Host")}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{L("مسؤول التقييم الفني", "Technical Lead")}</div>
                    </div>
                    <span className="rounded-lg border border-[#1E3B75] bg-[#0C1F44] px-2 py-1 text-[10px] text-[#D7E3F8]">
                      {L("الأسئلة الفنية", "Tech Q&A")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
                    <div>
                      <div className="font-bold text-white">{interviewInfo?.candidate_name || displayName}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{L("المرشح / العرض المباشر", "Candidate / Presenter")}</div>
                    </div>
                    <span className="rounded-lg border border-[#2F6BF0]/40 bg-[#2F6BF0]/15 px-2 py-1 text-[10px] text-[#8FB4FF]">
                      {L("مشارك", "Presenter")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                  <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                  {L("محاور الاجتماع والتوقيت", "Meeting Agenda")}
                </h3>
                <div className="space-y-1.5 text-xs">
                  {MEETING_AGENDA.map((ag, idx) => {
                    const isNow = activeAgendaIdx === idx
                    const isDone = idx < activeAgendaIdx
                    return (
                      <button
                        key={ag.title}
                        type="button"
                        onClick={() => setActiveAgendaIdx(idx)}
                        className={`w-full text-start rounded-xl border px-3 py-2 flex items-center justify-between cursor-pointer ${
                          isNow
                            ? "border-[#2F6BF0] bg-[#2F6BF0]/15 text-white"
                            : "border-[#1E3B75] bg-[#091936] text-[#D7E3F8]"
                        }`}
                      >
                        <div>
                          <div className="font-bold">{ag.title}</div>
                          <div className="text-[10px] text-[#A9BCDC]">{ag.time}</div>
                        </div>
                        {isDone && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        {isNow && (
                          <span className="rounded-md bg-[#2F6BF0] px-2 py-0.5 text-[10px] font-bold text-white">
                            {L("الآن", "Now")}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <form onSubmit={handleSaveEvaluation} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                    <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                    {L("تقييم مباشر", "Live Evaluation")}
                  </h3>
                  <span className="font-bold text-[#8FB4FF]">{evalRating * 20}%</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEvalRating(star)}
                      className="flex-1 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] flex items-center justify-center cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= evalRating ? "text-[#2F6BF0] fill-[#2F6BF0]" : "text-[#4C6599]"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={evalNotes}
                  onChange={(e) => setEvalNotes(e.target.value)}
                  placeholder={L("ملاحظات اللجنة تُحفظ مباشرة في المحضر الرسمي...", "Committee notes saved directly to minutes...")}
                  className="w-full rounded-xl bg-[#091936] border border-[#1E3B75] p-2.5 text-white placeholder-[#7A94C2] text-xs focus:outline-none focus:border-[#2F6BF0]"
                />

                {isHostRole && interviewInfo ? (
                  <button
                    type="submit"
                    disabled={isSavingEval}
                    className="w-full py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingEval ? L("جاري الحفظ...", "Saving...") : L("اعتماد وحفظ التقييم بالمحضر", "Save Evaluation to Minutes")}
                  </button>
                ) : (
                  <div className="text-[11px] text-[#A9BCDC] text-center">
                    {L("متاح لعضو اللجنة حفظ التقييم أثناء الجلسة", "Committee members save official ratings here")}
                  </div>
                )}
              </form>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] flex flex-col overflow-hidden min-h-[430px] max-h-[640px] shadow-xl">
              <div className={`p-2.5 border-b border-[#1E3B75] grid ${isHostRole && interviewInfo ? "grid-cols-4" : "grid-cols-3"} gap-1 bg-[#091936]`}>
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "chat" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{L("الدردشة", "Chat")} ({messages.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("notes")}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "notes" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{L("ملاحظات", "Notes")} ({notes.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("people")}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "people" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{L("المشاركون", "People")} ({peerCount})</span>
                </button>

                {isHostRole && interviewInfo && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("scorecard")}
                    className={`py-2 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      activeTab === "scorecard"
                        ? "bg-[#2F6BF0] text-white"
                        : "text-[#A9BCDC] hover:text-white"
                    }`}
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    <span>{L("التقييم", "Scorecard")}</span>
                  </button>
                )}
              </div>

              {activeTab === "people" ? (
                <div className="flex-1 p-4 overflow-y-auto space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#2F6BF0] text-white font-bold flex items-center justify-center">
                        {displayName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-bold text-white">{displayName} ({L("أنت", "You")})</p>
                        <p className="text-[10px] text-[#A9BCDC]">{isHostRole ? L("مضيف الجلسة", "Host") : L("مشارك", "Participant")}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0]/20 text-[#8FB4FF] text-[10px] font-bold">
                      {L("متصل", "Online")}
                    </span>
                  </div>
                  {activePeers.map((peer) => (
                    <div key={peer.peer_id} className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#1E3B75] text-white font-bold flex items-center justify-center">
                          {(peer.name || "P").charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-bold text-white">{peer.name}</p>
                          <p className="text-[10px] text-[#A9BCDC]">{peer.role}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-[#8FB4FF] font-bold">{L("داخل الغرفة", "In Room")}</span>
                    </div>
                  ))}
                </div>
              ) : activeTab === "scorecard" && isHostRole && interviewInfo ? (
                <form onSubmit={handleSaveEvaluation} className="flex-1 p-4 flex flex-col justify-between space-y-4 overflow-y-auto text-xs">
                  <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center gap-2 text-[#8FB4FF]">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>{L("تقييم مباشر أثناء المقابلة للمرشح:", "Live Evaluation for:")} <b>{interviewInfo.candidate_name}</b></span>
                    </div>
                    <div>
                      <label className="block text-white font-bold mb-2">{L("التقييم العام (1 - 5)", "Overall Score (1-5)")}</label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setEvalRating(star)}
                            className="p-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= evalRating ? "text-[#2F6BF0] fill-[#2F6BF0]" : "text-[#4C6599]"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-white font-bold mb-1.5">
                        {L("ملاحظات اللجنة والتوصية", "Interviewer Notes & Recommendation")}
                      </label>
                      <textarea
                        rows={5}
                        value={evalNotes}
                        onChange={(e) => setEvalNotes(e.target.value)}
                        placeholder={L("اكتب نقاط القوة، المستوى التقني، والتوصية النهائية...", "Strengths, technical depth, communication, hiring decision...")}
                        className="w-full rounded-2xl bg-[#091936] border border-[#1E3B75] p-3 text-white text-xs focus:outline-none focus:border-[#2F6BF0]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSavingEval}
                    className="w-full py-3 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs shadow-lg disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingEval ? L("جاري الحفظ...", "Saving...") : L("حفظ التقييم وإنهاء المقابلة", "Save Evaluation & Complete")}
                  </button>
                </form>
              ) : (
                <>
                  <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
                    {activeTab === "chat" ? (
                      messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-center text-[#A9BCDC] px-4">
                          {L("ابدأ المحادثة المباشرة داخل غرفة المقابلة.", "No messages yet — chat directly in the room.")}
                        </div>
                      ) : (
                        messages.map((m) => (
                          <div key={m.id} className="p-3 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-bold text-[#8FB4FF]">{m.sender_name}</span>
                              <span className="text-[#A9BCDC] font-mono">
                                {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                              </span>
                            </div>
                            <p className="text-white leading-relaxed">{m.message}</p>
                          </div>
                        ))
                      )
                    ) : notes.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-center text-[#A9BCDC] px-4">
                        {L("أضف نقاط الاجتماع والقرارات لتبقى محفوظة.", "Add shared notes & agenda items here.")}
                      </div>
                    ) : (
                      notes.map((n) => (
                        <div key={n.id} className="p-3 rounded-2xl bg-[#091936] border border-[#2F6BF0]/40 space-y-1">
                          <span className="font-bold text-[10px] text-[#8FB4FF]">{n.sender_name}</span>
                          <p className="text-white leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(e) => handleSendEntry(activeTab === "chat" ? "chat" : "note", e)}
                    className="p-3 border-t border-[#1E3B75] flex items-center gap-2 bg-[#091936]"
                  >
                    <input
                      type="text"
                      value={activeTab === "chat" ? chatInput : noteInput}
                      onChange={(e) =>
                        activeTab === "chat" ? setChatInput(e.target.value) : setNoteInput(e.target.value)
                      }
                      placeholder={activeTab === "chat" ? L("اكتب رسالة...", "Write a message...") : L("أضف ملاحظة...", "Add note...")}
                      className="flex-1 bg-[#0C1F44] border border-[#1E3B75] rounded-xl px-3 py-2 text-xs text-white placeholder-[#7A94C2] focus:outline-none focus:border-[#2F6BF0]"
                    />
                    <button
                      type="submit"
                      disabled={isSending}
                      className="p-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white disabled:opacity-50 cursor-pointer"
                    >
                      {activeTab === "chat" ? <Send className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
