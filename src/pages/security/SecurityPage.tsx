import React, { useState, useEffect, useRef } from 'react';
import {
  Shield, Lock, Smartphone, Eye, EyeOff, CheckCircle,
  XCircle, AlertTriangle, Key, RefreshCw, Copy, Users
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
  checks: { label: string; passed: boolean }[];
}

const analyzePassword = (password: string): PasswordStrength => {
  const checks = [
    { label: 'At least 8 characters', passed: password.length >= 8 },
    { label: 'Uppercase letter (A-Z)', passed: /[A-Z]/.test(password) },
    { label: 'Lowercase letter (a-z)', passed: /[a-z]/.test(password) },
    { label: 'Number (0-9)', passed: /\d/.test(password) },
    { label: 'Special character (!@#$...)', passed: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.passed).length as 0 | 1 | 2 | 3 | 4;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const colors = ['', 'text-error-600', 'text-accent-600', 'text-accent-500', 'text-success-700', 'text-success-700'];
  return { score: Math.min(score, 4) as 0 | 1 | 2 | 3 | 4, label: labels[score] || '', color: colors[score] || '', checks };
};

const ROLE_PERMISSIONS: Record<string, { investor: boolean; entrepreneur: boolean }> = {
  'View Investor Profiles': { investor: true, entrepreneur: true },
  'View Entrepreneur Profiles': { investor: true, entrepreneur: true },
  'Send Collaboration Requests': { investor: true, entrepreneur: false },
  'Accept/Decline Requests': { investor: false, entrepreneur: true },
  'Access Deals Pipeline': { investor: true, entrepreneur: false },
  'Post Startup Profile': { investor: false, entrepreneur: true },
  'Fund Deals': { investor: true, entrepreneur: false },
  'Receive Funding': { investor: false, entrepreneur: true },
  'Manage Documents': { investor: true, entrepreneur: true },
  'View Transaction History': { investor: true, entrepreneur: true },
  'Access Admin Settings': { investor: false, entrepreneur: false },
};

export const SecurityPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'password' | '2fa' | 'roles' | 'sessions'>('password');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [otpStep, setOtpStep] = useState<'setup' | 'verify' | 'done'>('setup');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [backupCode] = useState('NXS-2025-ABCD-7491');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  if (!user) return null;

  const strength = analyzePassword(newPassword);
  const strengthBars = [1, 2, 3, 4];
  const barColor = (bar: number) => {
    if (strength.score === 0) return 'bg-gray-200';
    if (bar <= strength.score) {
      if (strength.score <= 1) return 'bg-error-500';
      if (strength.score === 2) return 'bg-accent-500';
      if (strength.score === 3) return 'bg-accent-400';
      return 'bg-success-600';
    }
    return 'bg-gray-200';
  };

  const handlePasswordChange = async () => {
    if (!currentPassword) { toast.error('Enter current password'); return; }
    if (strength.score < 3) { toast.error('Password is too weak'); return; }
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
    await new Promise(r => setTimeout(r, 800));
    toast.success('Password updated successfully!');
    setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
  };

  const sendOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpStep('verify');
    setCountdown(60);
    const interval = setInterval(() => setCountdown(c => { if (c <= 1) { clearInterval(interval); return 0; } return c - 1; }), 1000);
    toast.success(`OTP sent! (Demo code: ${code})`);
  };

  const verifyOtp = () => {
    const entered = otp.join('');
    if (entered === generatedOtp) {
      setOtpStep('done');
      setTwoFAEnabled(true);
      toast.success('2FA enabled successfully!');
    } else {
      toast.error('Invalid OTP. Try again.');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    }
  };

  const handleOtpInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  };

  const disable2FA = () => {
    setTwoFAEnabled(false);
    setOtpStep('setup');
    setOtp(['', '', '', '', '', '']);
    toast.success('2FA disabled');
  };

  const sessions = [
    { id: 's1', device: 'Chrome on Windows', location: 'Rawalpindi, PK', lastActive: 'Now', current: true },
    { id: 's2', device: 'Safari on iPhone', location: 'Islamabad, PK', lastActive: '2 hours ago', current: false },
    { id: 's3', device: 'Firefox on macOS', location: 'Lahore, PK', lastActive: '3 days ago', current: false },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Security & Access Control</h1>
        <p className="text-gray-600">Manage your account security and role-based permissions</p>
      </div>

      {/* Security score */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-xl p-5 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-xl">
              <Shield size={28} />
            </div>
            <div>
              <p className="text-primary-100 text-sm">Security Score</p>
              <p className="text-2xl font-bold">{twoFAEnabled ? '92/100' : '68/100'} <span className="text-sm font-normal">{twoFAEnabled ? '🔒 Strong' : '⚠️ Good'}</span></p>
            </div>
          </div>
          <div className="text-sm text-primary-100 space-y-1">
            <div className="flex items-center gap-2"><CheckCircle size={14} className="text-green-300" /> Password set</div>
            <div className="flex items-center gap-2">
              {twoFAEnabled ? <CheckCircle size={14} className="text-green-300" /> : <AlertTriangle size={14} className="text-amber-300" />}
              2FA {twoFAEnabled ? 'enabled' : 'not enabled'}
            </div>
            <div className="flex items-center gap-2"><CheckCircle size={14} className="text-green-300" /> Email verified</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
        {([
          { id: 'password', label: 'Password', icon: <Lock size={15} /> },
          { id: '2fa', label: '2FA', icon: <Smartphone size={15} /> },
          { id: 'roles', label: 'Role Permissions', icon: <Users size={15} /> },
          { id: 'sessions', label: 'Active Sessions', icon: <Shield size={15} /> },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors ${
              activeTab === tab.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      {/* Password Tab */}
      {activeTab === 'password' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><h2 className="text-lg font-semibold text-gray-900">Change Password</h2></CardHeader>
            <CardBody className="space-y-4">
              {/* Current */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <div className="relative">
                  <input type={showCurrent ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="••••••••" className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <button onClick={() => setShowCurrent(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </div>
              {/* New */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <div className="relative">
                  <input type={showNew ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <button onClick={() => setShowNew(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{showNew ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
                {/* Strength meter */}
                {newPassword && (
                  <div className="mt-2 space-y-2">
                    <div className="flex gap-1">
                      {strengthBars.map(b => (
                        <div key={b} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${barColor(b)}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${strength.color}`}>{strength.label}</p>
                    <div className="space-y-1">
                      {strength.checks.map(c => (
                        <div key={c.label} className="flex items-center gap-1.5 text-xs">
                          {c.passed ? <CheckCircle size={12} className="text-success-600 shrink-0" /> : <XCircle size={12} className="text-gray-300 shrink-0" />}
                          <span className={c.passed ? 'text-gray-600' : 'text-gray-400'}>{c.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {/* Confirm */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <button onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-error-600 mt-1 flex items-center gap-1"><XCircle size={12} />Passwords don't match</p>
                )}
                {confirmPassword && newPassword === confirmPassword && (
                  <p className="text-xs text-success-700 mt-1 flex items-center gap-1"><CheckCircle size={12} />Passwords match</p>
                )}
              </div>
              <Button className="w-full" leftIcon={<Lock size={14} />} onClick={handlePasswordChange}>
                Update Password
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader><h2 className="text-lg font-semibold text-gray-900">Password Tips</h2></CardHeader>
            <CardBody className="space-y-3">
              {[
                { icon: '🔐', tip: 'Use a unique password for each account' },
                { icon: '🎲', tip: 'Mix letters, numbers, and symbols' },
                { icon: '📏', tip: 'Aim for at least 12 characters' },
                { icon: '🚫', tip: "Don't use personal info like your name or birthday" },
                { icon: '🔄', tip: 'Change your password every 3-6 months' },
                { icon: '🗝️', tip: 'Consider using a password manager' },
              ].map(t => (
                <div key={t.tip} className="flex items-start gap-3 p-2.5 rounded-lg bg-gray-50">
                  <span className="text-base shrink-0">{t.icon}</span>
                  <p className="text-sm text-gray-600">{t.tip}</p>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}

      {/* 2FA Tab */}
      {activeTab === '2fa' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Two-Factor Authentication</h2>
              <Badge variant={twoFAEnabled ? 'success' : 'gray'}>{twoFAEnabled ? '● Enabled' : '○ Disabled'}</Badge>
            </CardHeader>
            <CardBody>
              {twoFAEnabled && otpStep === 'done' ? (
                <div className="space-y-4">
                  <div className="p-4 bg-success-50 border border-success-200 rounded-xl flex items-start gap-3">
                    <CheckCircle size={20} className="text-success-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-success-800 font-medium text-sm">2FA is active!</p>
                      <p className="text-success-700 text-xs mt-0.5">Your account is protected with OTP verification.</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Backup Code</label>
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                      <span className="flex-1 font-mono text-sm text-gray-800">{backupCode}</span>
                      <button onClick={() => { navigator.clipboard.writeText(backupCode).catch(()=>{}); toast.success('Copied!'); }} className="text-primary-600 hover:text-primary-700">
                        <Copy size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Store this code safely. Use it if you lose access to your phone.</p>
                  </div>
                  <Button variant="outline" leftIcon={<XCircle size={14} />} onClick={disable2FA} className="text-error-600 border-error-200 hover:bg-error-50">
                    Disable 2FA
                  </Button>
                </div>
              ) : otpStep === 'setup' ? (
                <div className="space-y-4">
                  <div className="p-4 bg-accent-50 border border-accent-100 rounded-xl flex items-start gap-3">
                    <AlertTriangle size={20} className="text-accent-600 mt-0.5 shrink-0" />
                    <p className="text-accent-700 text-sm">2FA is not enabled. Add an extra layer of security to your account.</p>
                  </div>
                  <p className="text-sm text-gray-600">We'll send a 6-digit OTP to your phone or email each time you sign in.</p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input defaultValue="+92 300 1234567" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <Button leftIcon={<Smartphone size={14} />} onClick={sendOtp}>
                    Send Verification Code
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm text-gray-600">Enter the 6-digit code sent to your phone.</p>
                  {/* OTP input */}
                  <div className="flex gap-2 justify-center">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={el => { otpRefs.current[i] = el; }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleOtpInput(i, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(i, e)}
                        className="w-11 h-12 text-center text-lg font-bold border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 border-gray-300"
                      />
                    ))}
                  </div>
                  <div className="text-center text-sm text-gray-500">
                    {countdown > 0 ? (
                      <span>Resend in {countdown}s</span>
                    ) : (
                      <button onClick={sendOtp} className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 mx-auto">
                        <RefreshCw size={13} />Resend code
                      </button>
                    )}
                  </div>
                  <Button className="w-full" onClick={verifyOtp} disabled={otp.some(d => !d)}>
                    Verify & Enable 2FA
                  </Button>
                  <button onClick={() => setOtpStep('setup')} className="w-full text-sm text-gray-500 hover:text-gray-700">← Back</button>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><h2 className="text-lg font-semibold text-gray-900">Other Security Options</h2></CardHeader>
            <CardBody className="space-y-3">
              {[
                { label: 'Login notifications', desc: 'Get email alerts on new logins', enabled: true },
                { label: 'Suspicious activity alerts', desc: 'Notify on unusual account activity', enabled: true },
                { label: 'Session timeout', desc: 'Auto logout after 30 min idle', enabled: false },
                { label: 'IP allowlist', desc: 'Restrict logins to specific IPs', enabled: false },
              ].map(opt => (
                <div key={opt.label} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                    <p className="text-xs text-gray-400">{opt.desc}</p>
                  </div>
                  <button
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${opt.enabled ? 'bg-primary-600' : 'bg-gray-300'}`}
                    onClick={() => toast('Toggle security setting (demo)', { icon: '🔒' })}
                  >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${opt.enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}

      {/* Role Permissions Tab */}
      {activeTab === 'roles' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-lg font-semibold text-gray-900">Role-Based Permissions</h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">Your role:</span>
                <Badge variant="primary">{user.role === 'investor' ? '💼 Investor' : '🚀 Entrepreneur'}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-3 text-gray-700 font-semibold">Permission</th>
                    <th className="text-center py-3 px-3 text-gray-700 font-semibold">Investor</th>
                    <th className="text-center py-3 px-3 text-gray-700 font-semibold">Entrepreneur</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(ROLE_PERMISSIONS).map(([perm, roles]) => (
                    <tr key={perm} className={`border-b border-gray-100 transition-colors ${
                      (user.role === 'investor' && roles.investor) || (user.role === 'entrepreneur' && roles.entrepreneur)
                        ? 'bg-primary-50/40' : ''
                    }`}>
                      <td className="py-3 px-3 font-medium text-gray-900 flex items-center gap-2">
                        {((user.role === 'investor' && roles.investor) || (user.role === 'entrepreneur' && roles.entrepreneur)) && (
                          <Key size={13} className="text-primary-500 shrink-0" />
                        )}
                        {perm}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {roles.investor ? <CheckCircle size={18} className="text-success-600 mx-auto" /> : <XCircle size={18} className="text-gray-300 mx-auto" />}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {roles.entrepreneur ? <CheckCircle size={18} className="text-success-600 mx-auto" /> : <XCircle size={18} className="text-gray-300 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-4">Highlighted rows show permissions available to your current role ({user.role}).</p>
          </CardBody>
        </Card>
      )}

      {/* Sessions Tab */}
      {activeTab === 'sessions' && (
        <Card>
          <CardHeader><h2 className="text-lg font-semibold text-gray-900">Active Sessions</h2></CardHeader>
          <CardBody className="space-y-3">
            {sessions.map(session => (
              <div key={session.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${session.current ? 'bg-primary-50' : 'bg-gray-100'}`}>
                    <Shield size={20} className={session.current ? 'text-primary-600' : 'text-gray-500'} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900">{session.device}</p>
                      {session.current && <Badge variant="success" size="sm">Current</Badge>}
                    </div>
                    <p className="text-xs text-gray-400">{session.location} · {session.lastActive}</p>
                  </div>
                </div>
                {!session.current && (
                  <Button variant="outline" size="sm" className="text-error-600 border-error-200 hover:bg-error-50 text-xs" onClick={() => toast.success('Session terminated')}>
                    Revoke
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" className="w-full text-error-600 border-error-200 hover:bg-error-50 mt-2" onClick={() => toast.success('All other sessions terminated')}>
              Revoke All Other Sessions
            </Button>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
