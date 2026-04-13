import React, { useState, useRef, useEffect } from 'react';
import {
  Video, VideoOff, Mic, MicOff, PhoneOff, Monitor,
  MessageSquare, Users, MoreVertical, Phone, Copy,
  Settings, Maximize2, Volume2
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface Participant {
  id: string;
  name: string;
  initials: string;
  isMuted: boolean;
  isVideoOff: boolean;
  isHost: boolean;
}

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

const mockParticipants: Participant[] = [
  { id: 'p2', name: 'Sarah Chen', initials: 'SC', isMuted: false, isVideoOff: false, isHost: false },
  { id: 'p3', name: 'James Wright', initials: 'JW', isMuted: true, isVideoOff: false, isHost: false },
];

const mockMessages: ChatMessage[] = [
  { id: 'c1', sender: 'Sarah Chen', text: 'Hello everyone! Ready to get started?', time: '10:02 AM' },
  { id: 'c2', sender: 'James Wright', text: 'Yes, let\'s begin the pitch!', time: '10:03 AM' },
];

export const VideoCallPage: React.FC = () => {
  const { user } = useAuth();
  const [callActive, setCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [participants, setParticipants] = useState<Participant[]>(mockParticipants);
  const [callDuration, setCallDuration] = useState(0);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const meetingId = 'NXS-2025-8472';

  if (!user) return null;

  const selfParticipant: Participant = {
    id: user.id,
    name: user.name,
    initials: user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
    isMuted,
    isVideoOff,
    isHost: true,
  };
  const allParticipants = [selfParticipant, ...participants];

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setCallActive(true);
      timerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
      toast.success('Call started! Participants are joining...');
    } catch {
      // Camera not available, proceed with mock UI
      setCallActive(true);
      timerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
      toast.success('Call started (camera unavailable in preview)');
    }
  };

  const endCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(t => t.stop());
      setLocalStream(null);
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setCallActive(false);
    setCallDuration(0);
    setIsMuted(false);
    setIsVideoOff(false);
    setIsScreenSharing(false);
    toast.success('Call ended');
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      localStream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const toggleMute = () => {
    if (localStream) localStream.getAudioTracks().forEach(t => { t.enabled = isMuted; });
    setIsMuted(m => !m);
    toast(isMuted ? 'Microphone on' : 'Microphone muted', { icon: isMuted ? '🎤' : '🔇' });
  };

  const toggleVideo = () => {
    if (localStream) localStream.getVideoTracks().forEach(t => { t.enabled = isVideoOff; });
    setIsVideoOff(v => !v);
    toast(isVideoOff ? 'Camera on' : 'Camera off', { icon: isVideoOff ? '📷' : '📷' });
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(s => !s);
    toast(isScreenSharing ? 'Screen sharing stopped' : 'Screen sharing started (mock)', { icon: '🖥️' });
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const msg: ChatMessage = {
      id: `c${Date.now()}`,
      sender: user.name,
      text: newMessage.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages(prev => [...prev, msg]);
    setNewMessage('');
  };

  const copyMeetingId = () => {
    navigator.clipboard.writeText(meetingId).catch(() => {});
    toast.success('Meeting ID copied!');
  };

  // Pre-call lobby
  if (!callActive) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Video Call</h1>
          <p className="text-gray-600">Start or join a video meeting with your connections</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Preview card */}
          <Card>
            <CardHeader><h2 className="text-lg font-semibold text-gray-900">Camera Preview</h2></CardHeader>
            <CardBody>
              <div className="relative bg-gray-900 rounded-xl overflow-hidden aspect-video flex items-center justify-center mb-4">
                <div className="flex flex-col items-center gap-3 text-gray-400">
                  <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
                    {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <p className="text-sm">{user.name}</p>
                  <Badge variant="primary" size="sm">Ready to join</Badge>
                </div>
              </div>
              <div className="flex gap-3 justify-center mb-5">
                <button
                  onClick={toggleMute}
                  className={`p-3 rounded-full text-sm font-medium transition-colors ${isMuted ? 'bg-error-100 text-error-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                <button
                  onClick={toggleVideo}
                  className={`p-3 rounded-full text-sm font-medium transition-colors ${isVideoOff ? 'bg-error-100 text-error-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
                </button>
                <button className="p-3 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200">
                  <Settings size={20} />
                </button>
                <button className="p-3 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200">
                  <Volume2 size={20} />
                </button>
              </div>
              <Button className="w-full" leftIcon={<Video size={18} />} onClick={startCall}>
                Start New Call
              </Button>
            </CardBody>
          </Card>

          {/* Join / schedule */}
          <div className="space-y-4">
            <Card>
              <CardHeader><h2 className="text-lg font-semibold text-gray-900">Join a Meeting</h2></CardHeader>
              <CardBody className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting ID or Link</label>
                  <input
                    type="text"
                    placeholder="e.g. NXS-2025-8472"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <Button variant="outline" className="w-full" leftIcon={<Phone size={16} />} onClick={startCall}>
                  Join Call
                </Button>
              </CardBody>
            </Card>

            <Card>
              <CardHeader><h2 className="text-lg font-semibold text-gray-900">Your Meeting ID</h2></CardHeader>
              <CardBody>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <span className="flex-1 text-sm font-mono text-gray-800">{meetingId}</span>
                  <button onClick={copyMeetingId} className="text-primary-600 hover:text-primary-700">
                    <Copy size={16} />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Share this ID with participants to join your meeting.</p>
              </CardBody>
            </Card>

            <Card>
              <CardHeader><h2 className="text-lg font-semibold text-gray-900">Upcoming Calls</h2></CardHeader>
              <CardBody>
                {[
                  { name: 'Sarah Chen', time: 'Today, 2:00 PM', topic: 'Series A Discussion' },
                  { name: 'James Wright', time: 'Tomorrow, 10:30 AM', topic: 'Portfolio Review' },
                ].map((call, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{call.topic}</p>
                      <p className="text-xs text-gray-500">with {call.name} · {call.time}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={startCall}>Join</Button>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Active call UI
  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Live Call</h1>
          <p className="text-sm text-gray-500">Meeting ID: {meetingId} · {formatDuration(callDuration)}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="success">● Live</Badge>
          <button onClick={() => setShowParticipants(s => !s)} className={`p-2 rounded-lg ${showParticipants ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-600'} hover:bg-primary-50`}>
            <Users size={18} />
          </button>
          <button onClick={() => setShowChat(s => !s)} className={`p-2 rounded-lg ${showChat ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-600'} hover:bg-primary-50`}>
            <MessageSquare size={18} />
          </button>
        </div>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Main video area */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {/* Main speaker */}
          <div className="flex-1 bg-gray-900 rounded-2xl overflow-hidden relative flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-24 h-24 bg-secondary-600 rounded-full flex items-center justify-center text-3xl font-bold text-white">
                SC
              </div>
              <p className="text-white font-medium">Sarah Chen</p>
              <Badge variant="gray" size="sm">Investor</Badge>
            </div>
            {isScreenSharing && (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <div className="text-center text-gray-300">
                  <Monitor size={48} className="mx-auto mb-2 text-primary-400" />
                  <p className="font-medium">You are sharing your screen</p>
                </div>
              </div>
            )}
            <div className="absolute bottom-3 left-3">
              <Badge variant="gray" size="sm">Sarah Chen · Investor</Badge>
            </div>
            <button className="absolute top-3 right-3 text-white/60 hover:text-white">
              <Maximize2 size={18} />
            </button>
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-3 h-28 overflow-x-auto pb-1">
            {allParticipants.map(p => (
              <div key={p.id} className="flex-shrink-0 w-44 bg-gray-900 rounded-xl relative overflow-hidden flex items-center justify-center">
                {p.isVideoOff ? (
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white ${p.isHost ? 'bg-primary-600' : 'bg-secondary-600'}`}>
                      {p.initials}
                    </div>
                    <VideoOff size={12} className="text-gray-400" />
                  </div>
                ) : (
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white ${p.isHost ? 'bg-primary-600' : 'bg-secondary-600'}`}>
                    {p.initials}
                  </div>
                )}
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                  <span className="text-white text-xs font-medium truncate">{p.isHost ? 'You' : p.name.split(' ')[0]}</span>
                  {p.isMuted && <MicOff size={10} className="text-error-400 shrink-0" />}
                </div>
                {p.isHost && (
                  <div className="absolute top-1.5 left-1.5">
                    <span className="text-[10px] bg-primary-600 text-white px-1.5 py-0.5 rounded">Host</span>
                  </div>
                )}
                {p.id === user.id && localStream && !isVideoOff && (
                  <video ref={localVideoRef} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="bg-gray-900 rounded-2xl p-3 flex items-center justify-center gap-3">
            <button
              onClick={toggleMute}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors text-xs ${isMuted ? 'bg-error-600 text-white' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
            >
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
              <span>{isMuted ? 'Unmute' : 'Mute'}</span>
            </button>
            <button
              onClick={toggleVideo}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors text-xs ${isVideoOff ? 'bg-error-600 text-white' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
            >
              {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
              <span>{isVideoOff ? 'Start Video' : 'Stop Video'}</span>
            </button>
            <button
              onClick={toggleScreenShare}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors text-xs ${isScreenSharing ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
            >
              <Monitor size={20} />
              <span>{isScreenSharing ? 'Stop Share' : 'Share Screen'}</span>
            </button>
            <button
              onClick={() => setShowChat(s => !s)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors text-xs ${showChat ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
            >
              <MessageSquare size={20} />
              <span>Chat</span>
            </button>
            <button className="flex flex-col items-center gap-1 p-3 rounded-xl bg-gray-700 text-gray-200 hover:bg-gray-600 text-xs">
              <MoreVertical size={20} />
              <span>More</span>
            </button>
            <button
              onClick={endCall}
              className="flex flex-col items-center gap-1 p-3 rounded-xl bg-error-600 text-white hover:bg-error-700 transition-colors text-xs ml-4"
            >
              <PhoneOff size={20} />
              <span>End Call</span>
            </button>
          </div>
        </div>

        {/* Side panels */}
        {(showParticipants || showChat) && (
          <div className="w-72 shrink-0 flex flex-col gap-3">
            {showParticipants && (
              <Card className="flex-shrink-0">
                <CardHeader className="flex justify-between items-center py-3">
                  <h3 className="font-semibold text-gray-900 text-sm">Participants ({allParticipants.length})</h3>
                  <button onClick={() => setShowParticipants(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                </CardHeader>
                <CardBody className="py-2">
                  {allParticipants.map(p => (
                    <div key={p.id} className="flex items-center gap-2 py-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${p.isHost ? 'bg-primary-600' : 'bg-secondary-600'}`}>
                        {p.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{p.isHost ? `${p.name} (You)` : p.name}</p>
                        {p.isHost && <p className="text-xs text-gray-500">Host</p>}
                      </div>
                      <div className="flex gap-1">
                        {p.isMuted && <MicOff size={14} className="text-error-500" />}
                        {p.isVideoOff && <VideoOff size={14} className="text-error-500" />}
                      </div>
                    </div>
                  ))}
                </CardBody>
              </Card>
            )}
            {showChat && (
              <Card className="flex-1 flex flex-col min-h-0">
                <CardHeader className="flex justify-between items-center py-3 shrink-0">
                  <h3 className="font-semibold text-gray-900 text-sm">In-Call Chat</h3>
                  <button onClick={() => setShowChat(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                </CardHeader>
                <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3 min-h-0">
                  {chatMessages.map(msg => (
                    <div key={msg.id}>
                      <p className="text-xs font-semibold text-gray-700">{msg.sender} <span className="font-normal text-gray-400">{msg.time}</span></p>
                      <p className="text-sm text-gray-800 mt-0.5">{msg.text}</p>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t border-gray-200 shrink-0 flex gap-2">
                  <input
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button onClick={sendMessage} className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">Send</button>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
