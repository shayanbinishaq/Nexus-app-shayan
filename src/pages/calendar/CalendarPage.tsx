import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, DateSelectArg } from '@fullcalendar/core';
import {
  Clock, User, CheckCircle, XCircle, Video, MapPin, Plus, X
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  with: string;
  withRole: string;
  type: 'video' | 'in-person';
  status: 'confirmed' | 'pending' | 'declined';
  notes?: string;
}

interface AvailabilitySlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
}

const initialMeetings: Meeting[] = [
  { id: 'm1', title: 'Series A Discussion', date: '2026-04-14', time: '10:00', duration: '60 min', with: 'Sarah Chen', withRole: 'Investor', type: 'video', status: 'confirmed', notes: 'Discuss Q1 financials and product roadmap' },
  { id: 'm2', title: 'Seed Round Review', date: '2026-04-17', time: '14:30', duration: '45 min', with: 'James Wright', withRole: 'Investor', type: 'video', status: 'pending' },
  { id: 'm3', title: 'Product Demo', date: '2026-04-21', time: '11:00', duration: '30 min', with: 'Priya Patel', withRole: 'Entrepreneur', type: 'in-person', status: 'confirmed' },
  { id: 'm4', title: 'Partnership Intro Call', date: '2026-04-22', time: '09:00', duration: '30 min', with: 'Alex Kumar', withRole: 'Investor', type: 'video', status: 'declined' },
];

const initialSlots: AvailabilitySlot[] = [
  { id: 's1', day: 'Monday', startTime: '09:00', endTime: '12:00' },
  { id: 's2', day: 'Wednesday', startTime: '14:00', endTime: '17:00' },
  { id: 's3', day: 'Friday', startTime: '10:00', endTime: '13:00' },
];

const statusVariant: Record<Meeting['status'], string> = {
  confirmed: 'success',
  pending: 'warning',
  declined: 'error',
};

const meetingToEvent = (m: Meeting) => ({
  id: m.id,
  title: m.title,
  start: `${m.date}T${m.time}`,
  backgroundColor: m.status === 'confirmed' ? '#15803d' : m.status === 'pending' ? '#b45309' : '#b91c1c',
  borderColor: m.status === 'confirmed' ? '#15803d' : m.status === 'pending' ? '#b45309' : '#b91c1c',
  extendedProps: { meetingId: m.id },
});

export const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [slots, setSlots] = useState<AvailabilitySlot[]>(initialSlots);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [showAddMeeting, setShowAddMeeting] = useState(false);
  const [newSlot, setNewSlot] = useState({ day: 'Monday', startTime: '09:00', endTime: '17:00' });
  const [newMeeting, setNewMeeting] = useState({ title: '', date: '', time: '10:00', duration: '30 min', with: '', withRole: 'Investor', type: 'video' as const });

  if (!user) return null;

  const handleEventClick = (info: EventClickArg) => {
    const mid = info.event.extendedProps.meetingId as string;
    setSelectedMeeting(meetings.find(x => x.id === mid) || null);
  };

  const handleDateSelect = (info: DateSelectArg) => {
    setNewMeeting(prev => ({ ...prev, date: info.startStr.slice(0, 10) }));
    setShowAddMeeting(true);
  };

  const handleStatusChange = (id: string, status: Meeting['status']) => {
    setMeetings(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    setSelectedMeeting(prev => prev?.id === id ? { ...prev, status } : prev);
    toast.success(`Meeting ${status}`);
  };

  const handleAddSlot = () => {
    if (!newSlot.startTime || !newSlot.endTime) { toast.error('Fill in all fields'); return; }
    setSlots(prev => [...prev, { ...newSlot, id: `s${Date.now()}` }]);
    setShowAddSlot(false);
    toast.success('Availability slot added');
  };

  const handleAddMeeting = () => {
    if (!newMeeting.title || !newMeeting.date || !newMeeting.with) { toast.error('Fill in title, date, and contact'); return; }
    setMeetings(prev => [...prev, { id: `m${Date.now()}`, ...newMeeting, status: 'pending' }]);
    setShowAddMeeting(false);
    setNewMeeting({ title: '', date: '', time: '10:00', duration: '30 min', with: '', withRole: 'Investor', type: 'video' });
    toast.success('Meeting request sent');
  };

  const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meeting Calendar</h1>
          <p className="text-gray-600">Manage your schedule and availability</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" leftIcon={<Plus size={16} />} onClick={() => setShowAddSlot(true)}>Add Availability</Button>
          <Button leftIcon={<Plus size={16} />} onClick={() => setShowAddMeeting(true)}>Schedule Meeting</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-success-50 border border-green-100"><CardBody>
          <p className="text-sm font-medium text-success-700">Confirmed</p>
          <h3 className="text-2xl font-semibold text-success-900">{meetings.filter(m => m.status === 'confirmed').length}</h3>
        </CardBody></Card>
        <Card className="bg-accent-50 border border-accent-100"><CardBody>
          <p className="text-sm font-medium text-accent-700">Pending</p>
          <h3 className="text-2xl font-semibold text-accent-900">{meetings.filter(m => m.status === 'pending').length}</h3>
        </CardBody></Card>
        <Card className="bg-primary-50 border border-primary-100"><CardBody>
          <p className="text-sm font-medium text-primary-700">Availability Slots</p>
          <h3 className="text-2xl font-semibold text-primary-900">{slots.length}</h3>
        </CardBody></Card>
      </div>

      {/* FullCalendar */}
      <Card>
        <CardBody>
          <style>{`.fc .fc-button-primary{background-color:#2563eb;border-color:#2563eb}.fc .fc-button-primary:hover{background-color:#1d4ed8;border-color:#1d4ed8}.fc .fc-button-primary:not(:disabled).fc-button-active{background-color:#1e40af;border-color:#1e40af}.fc .fc-toolbar-title{font-size:1.1rem;font-weight:600}.fc .fc-event{cursor:pointer;font-size:0.8rem;padding:1px 4px;border-radius:4px}.fc-highlight{background:#dbeafe!important}`}</style>
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
            events={meetings.map(meetingToEvent)}
            eventClick={handleEventClick}
            selectable={true}
            select={handleDateSelect}
            height="auto"
          />
        </CardBody>
      </Card>

      {/* Availability Slots */}
      <Card>
        <CardHeader><h2 className="text-lg font-medium text-gray-900">Your Availability</h2></CardHeader>
        <CardBody>
          <div className="space-y-2">
            {slots.map(slot => (
              <div key={slot.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-primary-600" />
                  <span className="text-sm font-medium text-gray-700 w-24">{slot.day}</span>
                  <span className="text-sm text-gray-500">{slot.startTime} – {slot.endTime}</span>
                </div>
                <button onClick={() => { setSlots(prev => prev.filter(s => s.id !== slot.id)); toast.success('Slot removed'); }} className="text-gray-400 hover:text-red-500 transition-colors">
                  <X size={16} />
                </button>
              </div>
            ))}
            {slots.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No availability slots set. Add one above.</p>}
          </div>
        </CardBody>
      </Card>

      {/* Meeting Detail Modal */}
      {selectedMeeting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{selectedMeeting.title}</h3>
              <button onClick={() => setSelectedMeeting(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600"><User size={15} /><span>With {selectedMeeting.with} ({selectedMeeting.withRole})</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-600"><Clock size={15} /><span>{selectedMeeting.date} at {selectedMeeting.time} · {selectedMeeting.duration}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                {selectedMeeting.type === 'video' ? <Video size={15} /> : <MapPin size={15} />}
                <span>{selectedMeeting.type === 'video' ? 'Video call' : 'In person'}</span>
              </div>
              {selectedMeeting.notes && <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{selectedMeeting.notes}</p>}
              <Badge variant={statusVariant[selectedMeeting.status] as any}>{selectedMeeting.status}</Badge>
            </div>
            {selectedMeeting.status === 'pending' && (
              <div className="flex gap-2 pt-3 border-t border-gray-100">
                <Button size="sm" leftIcon={<CheckCircle size={14} />} onClick={() => handleStatusChange(selectedMeeting.id, 'confirmed')}>Accept</Button>
                <Button size="sm" variant="outline" leftIcon={<XCircle size={14} />} onClick={() => handleStatusChange(selectedMeeting.id, 'declined')}>Decline</Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Slot Modal */}
      {showAddSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Add Availability Slot</h3>
              <button onClick={() => setShowAddSlot(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value={newSlot.day} onChange={e => setNewSlot(p => ({ ...p, day: e.target.value }))}>
                  {DAYS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Start</label><input type="time" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" value={newSlot.startTime} onChange={e => setNewSlot(p => ({ ...p, startTime: e.target.value }))} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">End</label><input type="time" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" value={newSlot.endTime} onChange={e => setNewSlot(p => ({ ...p, endTime: e.target.value }))} /></div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleAddSlot} fullWidth>Save Slot</Button>
                <Button variant="outline" onClick={() => setShowAddSlot(false)} fullWidth>Cancel</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Meeting Modal */}
      {showAddMeeting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Schedule Meeting</h3>
              <button onClick={() => setShowAddMeeting(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Meeting Title', key: 'title', type: 'text', placeholder: 'e.g. Series A Discussion' },
                { label: 'With (Contact Name)', key: 'with', type: 'text', placeholder: 'Contact name' },
                { label: 'Date', key: 'date', type: 'date', placeholder: '' },
                { label: 'Time', key: 'time', type: 'time', placeholder: '' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type} placeholder={placeholder} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={(newMeeting as any)[key]} onChange={e => setNewMeeting(p => ({ ...p, [key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" value={newMeeting.type} onChange={e => setNewMeeting(p => ({ ...p, type: e.target.value as any }))}>
                  <option value="video">Video Call</option>
                  <option value="in-person">In Person</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleAddMeeting} fullWidth>Send Request</Button>
                <Button variant="outline" onClick={() => setShowAddMeeting(false)} fullWidth>Cancel</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
