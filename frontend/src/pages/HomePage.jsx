import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import api from '../utils/axiosConfig'
import { LogOut, Video, PlusCircle, LogIn, Users, Mic, HandMetal } from 'lucide-react'
import './HomePage.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'

export default function HomePage() {
  const navigate = useNavigate()
  const [meetingCode, setMeetingCode] = useState('')
  const [userRole, setUserRole] = useState('normal')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const createMeeting = async () => {
    try {
      setLoading(true)
      setError('')
      const token = localStorage.getItem('token')

      const response = await api.post('/api/meetings', {
        title: 'Meeting',
        description: '',
        role: userRole
      })

      navigate(`/meeting/${response.data.meeting.meetingId}?role=${userRole}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create meeting')
    } finally {
      setLoading(false)
    }
  }

  const joinMeeting = () => {
    if (meetingCode) {
      navigate(`/meeting/${meetingCode}?role=${userRole}`)
    } else {
      setError('Please enter a meeting code')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="home-page">
      <div className="home-header glass-panel">
        <h1 className="logo gradient-text">
          <Users size={28} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Smart Meeting Dashboard
        </h1>
        <div className="user-menu">
          {user && <div className="username-badge"><div className="avatar">{user.username.charAt(0).toUpperCase()}</div>{user.username}</div>}
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="dashboard-container">
        {error && <div className="error-message">{error}</div>}

        <div className="dashboard-grid">
          {/* Action Card: Create Meeting */}
          <div className="action-card glass-panel">
            <div className="card-icon-wrapper create-icon">
              <Video size={40} />
            </div>
            <h2>New Meeting</h2>
            <p>Start an instant meeting with AI translation capabilities.</p>
            
            <div className="role-selector">
              <p className="role-label">Join as:</p>
              <div className="role-options">
                <label className={`role-option ${userRole === 'normal' ? 'active' : ''}`}>
                  <input type="radio" value="normal" checked={userRole === 'normal'} onChange={(e) => setUserRole(e.target.value)} />
                  <Mic size={18} /> Normal User (Audio)
                </label>
                <label className={`role-option ${userRole === 'sign' ? 'active' : ''}`}>
                  <input type="radio" value="sign" checked={userRole === 'sign'} onChange={(e) => setUserRole(e.target.value)} />
                  <HandMetal size={18} /> Sign Language User
                </label>
              </div>
            </div>

            <button onClick={createMeeting} className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Creating...' : <><PlusCircle size={20} /> Create Meeting</>}
            </button>
          </div>

          {/* Action Card: Join Meeting */}
          <div className="action-card glass-panel">
            <div className="card-icon-wrapper join-icon">
              <LogIn size={40} />
            </div>
            <h2>Join Meeting</h2>
            <p>Enter a meeting code provided by your host.</p>
            
            <div className="join-form">
              <input
                type="text"
                placeholder="Enter meeting code (e.g. abc-123)"
                value={meetingCode}
                onChange={(e) => setMeetingCode(e.target.value)}
                className="form-input code-input"
              />
              <button onClick={joinMeeting} className="btn btn-secondary btn-full" disabled={loading}>
                <LogIn size={20} /> Join Meeting
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
