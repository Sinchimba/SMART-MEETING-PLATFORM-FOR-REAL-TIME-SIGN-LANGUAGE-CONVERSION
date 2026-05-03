import React, { useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import io from 'socket.io-client'
import { Video, Users, Mic, MicOff, VideoOff, Copy, PhoneOff, Send, MessageSquare, HandMetal, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import WebRTCService from '../utils/WebRTCService'
import SpeechToTextService from '../utils/SpeechToTextService'
import SignRecognitionService from '../utils/SignRecognitionService'
import TextToSignAnim from '../components/TextToSignAnim'
import './MeetingRoom.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'

export default function MeetingRoom() {
  const navigate = useNavigate()
  const { meetingId } = useParams()
  const [searchParams] = useSearchParams()
  const [socket, setSocket] = useState(null)
  const [participants, setParticipants] = useState([])
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [webrtc, setWebRTC] = useState(null)
  const webrtcRef = useRef(null)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [videoEnabled, setVideoEnabled] = useState(true)
  const [remoteStreams, setRemoteStreams] = useState(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('connecting')
  const [user, setUser] = useState(null)
  
  // AI States
  const [speechService, setSpeechService] = useState(null)
  const [signService, setSignService] = useState(null)
  const [transcripts, setTranscripts] = useState({}) // { socketId: text }
  const [detectedSigns, setDetectedSigns] = useState([])
  const [currentSpeakerTranscript, setCurrentSpeakerTranscript] = useState('')

  const localVideoRef = useRef(null)
  const messagesEndRef = useRef(null)
  const userRole = searchParams.get('role') || 'normal'

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Get user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (err) {
        console.error('Failed to parse user:', err)
      }
    } else {
      // Redirect to login if not authenticated
      navigate('/login')
    }
  }, [navigate])

  // Initialize Socket.IO connection with authentication
  useEffect(() => {
    if (!user) return

    const token = localStorage.getItem('token')
    const newSocket = io(BACKEND_URL, {
      auth: {
        token
      }
    })

    newSocket.on('connect', () => {
      console.log('Connected to server')
      setConnectionStatus('connected')
      newSocket.emit('join-meeting', {
        meetingId,
        userId: user.id,
        role: userRole,
        userName: user.username
      })
    })

    newSocket.on('meeting-error', (data) => {
      console.error('Meeting error:', data.message)
      setError(data.message)
      setConnectionStatus('disconnected')
      newSocket.disconnect()
    })

    newSocket.on('participant-joined', (data) => {
      console.log('Participant joined:', data)
      setParticipants(prev => {
        if (prev.find(p => p.socketId === data.socketId)) return prev
        return [...prev, data]
      })
    })

    newSocket.on('participant-left', (data) => {
      console.log('Participant left:', data.socketId)
      setParticipants(prev => prev.filter(p => p.socketId !== data.socketId))
      setRemoteStreams(prev => {
        const updated = new Map(prev)
        updated.delete(data.socketId)
        return updated
      })
    })

    newSocket.on('receive-message', (data) => {
      setMessages(prev => [...prev, data])
    })

    newSocket.on('receive-transcript', (data) => {
      setTranscripts(prev => ({
        ...prev,
        [data.from]: data.transcript
      }))
      if (data.isFinal) {
        setCurrentSpeakerTranscript(data.transcript)
      }
    })

    newSocket.on('receive-sign', (data) => {
      setDetectedSigns(prev => {
        const newSigns = [...prev, { ...data, id: Date.now() }]
        return newSigns.slice(-5) // keep last 5
      })
    })

    // WebRTC Signaling Events
    newSocket.on('receive-offer', async (data) => {
      console.log('Received offer from:', data.from)
      if (webrtcRef.current) {
        await webrtcRef.current.handleOffer(data.from, data.offer)
      }
    })

    newSocket.on('receive-answer', async (data) => {
      console.log('Received answer from:', data.from)
      if (webrtcRef.current) {
        await webrtcRef.current.handleAnswer(data.from, data.answer)
      }
    })

    newSocket.on('receive-ice-candidate', async (data) => {
      console.log('Received ICE candidate from:', data.from)
      if (webrtcRef.current) {
        await webrtcRef.current.handleICECandidate(data.from, data.candidate)
      }
    })

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server')
      setConnectionStatus('disconnected')
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [meetingId, userRole, user])

  // Initialize WebRTC
  useEffect(() => {
    if (!socket) return

    const initWebRTC = async () => {
      try {
        setLoading(true)
        
        // Create WebRTC service
        const webrtcService = new WebRTCService(socket)
        setWebRTC(webrtcService)
        webrtcRef.current = webrtcService

        // Get local media stream
        try {
          await webrtcService.getLocalStream(true, true)
          console.log('Local stream obtained')
        } catch (err) {
          console.warn('Could not get video stream, trying audio only:', err)
          try {
            await webrtcService.getLocalStream(true, false)
          } catch (err2) {
            setError('Could not access media devices')
            console.error('Media access error:', err2)
          }
        }

        // Display local stream
        if (webrtcService.localStream && localVideoRef.current) {
          localVideoRef.current.srcObject = webrtcService.localStream

          // Initialize AI Services after camera is ready
          if (userRole === 'normal') {
            const s2t = new SpeechToTextService((result) => {
              if (socket && user) {
                const text = result.finalTranscript || result.interimTranscript
                if (text.trim()) {
                  socket.emit('speech-transcribed', {
                    meetingId,
                    userName: user.username,
                    transcript: text,
                    isFinal: !!result.finalTranscript
                  })
                }
              }
            });
            setSpeechService(s2t);
            s2t.start();
          } else {
            // For sign/mute users
            const signSrv = new SignRecognitionService(localVideoRef.current, (sign) => {
               if (socket && user) {
                 socket.emit('sign-detected', {
                   meetingId,
                   userName: user.username,
                   sign: sign
                 })
               }
            });
            setSignService(signSrv);
            signSrv.start();
          }
        }

        setLoading(false)
        setConnectionStatus('ready')
      } catch (err) {
        console.error('WebRTC initialization error:', err)
        setError(err.message)
        setLoading(false)
      }
    }

    initWebRTC()

    return () => {
      if (webrtc) {
        console.log('Component unmounting - cleaning up WebRTC')
        webrtc.cleanup()
      }
    }
  }, [socket])

  // Create peer connections when participants join
  useEffect(() => {
    if (!webrtc || !socket) return

    participants.forEach(participant => {
      // Don't create peer connection for self
      if (participant.socketId === socket.id) return

      // Check if connection already exists
      if (webrtc.peers.has(participant.socketId)) return

      console.log('Creating peer connection for:', participant.socketId)
      
      // Create peer connection
      const isInitiator = socket.id < participant.socketId // Simple deterministic rule
      webrtc.createPeerConnection(participant.socketId, isInitiator)

      // Set up stream handler
      webrtc.getRemoteStream(participant.socketId, (userId, stream) => {
        console.log('Received remote stream from:', userId)
        setRemoteStreams(prev => new Map(prev).set(userId, stream))
      })

      // If initiator, send offer
      if (isInitiator) {
        setTimeout(() => {
          webrtc.createAndSendOffer(participant.socketId)
        }, 500)
      }
    })
  }, [participants, webrtc, socket])

  const toggleAudio = () => {
    if (webrtc) {
      const newState = !audioEnabled
      webrtc.toggleAudio(newState)
      setAudioEnabled(newState)
    }
  }

  const toggleVideo = () => {
    if (webrtc) {
      const newState = !videoEnabled
      webrtc.toggleVideo(newState)
      setVideoEnabled(newState)
    }
  }

  const sendMessage = () => {
    if (message.trim() && socket && user) {
      socket.emit('send-message', {
        meetingId,
        userName: user.username,
        message
      })
      setMessage('')
    }
  }

  const copyMeetingLink = () => {
    const link = `${window.location.origin}/meeting/${meetingId}?role=${userRole}`
    navigator.clipboard.writeText(link)
    alert('Meeting link copied to clipboard!')
  }

  const leaveCall = () => {
    console.log('Leaving meeting...')
    if (speechService) {
      speechService.stop()
    }
    if (signService) {
      signService.stop()
    }
    if (webrtc) {
      console.log('Cleaning up WebRTC...')
      webrtc.cleanup()
    }
    if (socket) {
      console.log('Disconnecting socket...')
      socket.disconnect()
    }
    console.log('Navigating home...')
    navigate('/home')
  }

  return (
    <div className="meeting-room">
      <div className="meeting-header glass-panel">
        <div className="header-left">
          <h1 className="meeting-title gradient-text">
            <Video size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
            Smart Meeting
          </h1>
          <div className="meeting-info">
            <span className="meeting-id">ID: {meetingId.substring(0, 8).toUpperCase()}...</span>
            <span className="participant-count">
              <Users size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
              {participants.length + 1}
            </span>
          </div>
        </div>
        <div className="header-right">
          <div className={`status-indicator ${connectionStatus}`}>
            {connectionStatus === 'connected' ? <CheckCircle2 size={16} className="text-emerald-400" /> : connectionStatus === 'connecting' ? <Clock size={16} className="text-amber-400" /> : <AlertCircle size={16} className="text-red-400" />}
            <span className="status-text">{connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}</span>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {loading && <div className="loading">Initializing media...</div>}

      <div className="meeting-layout">
        <div className="video-section glass-panel">
          <div className="video-grid">
            {/* Local Video */}
            <div className={`video-container local-video-container ${!videoEnabled ? 'camera-off-bg' : ''}`}>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="video-element"
                style={{ display: videoEnabled ? 'block' : 'none' }}
              />
              {!videoEnabled && (
                <div className="camera-off-fallback">
                  <div className="avatar-large">{user?.username.charAt(0).toUpperCase()}</div>
                </div>
              )}
              <div className="video-label">
                <span className="user-name">{user?.username} (You)</span>
                <span className="user-role">{userRole}</span>
              </div>
              <div className="media-indicators">
                {!audioEnabled && <span className="indicator muted"><MicOff size={16} /></span>}
                {!videoEnabled && <span className="indicator camera-off"><VideoOff size={16} /></span>}
              </div>
              {transcripts[socket?.id] && (
                <div className="video-transcript">
                  {transcripts[socket.id]}
                </div>
              )}
            </div>

            {/* Remote Videos */}
            {Array.from(remoteStreams.entries()).map(([userId, stream]) => {
              const participant = participants.find(p => p.socketId === userId)
              return (
                <div key={userId} className="video-container remote-video-container">
                  <RemoteVideo stream={stream} participant={participant} />
                  {transcripts[userId] && (
                    <div className="video-transcript">
                      {transcripts[userId]}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Media Controls */}
          <div className="media-controls glass-panel">
            <div className="controls-group primary">
              <button
                onClick={toggleAudio}
                className={`control-btn audio-btn ${audioEnabled ? 'active' : 'inactive'}`}
                title={audioEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
              >
                <span className="control-icon">{audioEnabled ? <Mic size={24} /> : <MicOff size={24} />}</span>
              </button>
              <button
                onClick={toggleVideo}
                className={`control-btn video-btn ${videoEnabled ? 'active' : 'inactive'}`}
                title={videoEnabled ? 'Stop Video' : 'Start Video'}
              >
                <span className="control-icon">{videoEnabled ? <Video size={24} /> : <VideoOff size={24} />}</span>
              </button>
            </div>
            <div className="controls-group secondary">
              <button
                onClick={copyMeetingLink}
                className="control-btn copy-btn"
                title="Copy meeting link"
              >
                <span className="control-icon"><Copy size={20} /></span>
              </button>
              <button
                onClick={leaveCall}
                className="control-btn end-call-btn"
                title="Leave meeting"
              >
                <span className="control-icon"><PhoneOff size={24} /></span>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="sidebar">
          {/* AI Assistance Panel */}
          <div className="panel ai-panel glass-panel">
            <h3><HandMetal size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> AI Translation</h3>
            {userRole !== 'normal' && (
              <div className="ai-content-box">
                <TextToSignAnim transcript={currentSpeakerTranscript} />
              </div>
            )}
            {userRole === 'normal' && (
              <div className="detected-signs-list">
                <h4>Detected Signs:</h4>
                {detectedSigns.length === 0 && <p className="text-muted">Waiting for signs...</p>}
                {detectedSigns.map(ds => (
                  <div key={ds.id} className="detected-sign-item">
                    <strong>{ds.userName}:</strong> <span className="sign-badge">{ds.sign}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Participants */}
          <div className="panel participants-panel glass-panel">
            <h3><Users size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Participants ({participants.length + 1})</h3>
            <div className="participants-list">
              <div className="participant-item self">
                <span className="participant-name">{user?.username} (You)</span>
                <span className="participant-role">{userRole}</span>
                <span className="status-dot connected"></span>
              </div>
              {participants.map(p => (
                <div key={p.socketId} className="participant-item">
                  <span className="participant-name">{p.userName}</span>
                  <span className="participant-role">{p.role}</span>
                  <span className={`status-dot ${remoteStreams.has(p.socketId) ? 'connected' : 'connecting'}`}></span>
                </div>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div className="panel chat-panel glass-panel">
            <h3><MessageSquare size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Chat</h3>
            <div className="messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.userName === user?.username ? 'self' : 'other'}`}>
                  <strong className="message-author">{msg.userName}</strong>
                  <p className="message-text">{msg.message}</p>
                  <small className="message-time">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </small>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="message-input">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
              />
              <button onClick={sendMessage} className="send-btn">
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Remote Video Component
 */
function RemoteVideo({ stream, participant }) {
  const videoRef = useRef(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="video-element"
      />
      <div className="video-label">
        <span className="user-name">{participant?.userName}</span>
        <span className="user-role">{participant?.role}</span>
      </div>
    </>
  )
}

