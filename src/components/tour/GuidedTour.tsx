import React, { useState, useEffect } from 'react';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { useLocation } from 'react-router-dom';

const tourSteps: Step[] = [
  {
    target: 'body',
    content: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '16px' }}>Welcome to Nexus!</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
          Let's take a quick tour of the new features added to the platform.
        </p>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="calendar"]',
    content: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '16px' }}>Meeting Calendar</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
          Schedule and manage meetings with investors or entrepreneurs. Add availability slots and send/accept meeting requests.
        </p>
      </div>
    ),
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="video-call"]',
    content: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '16px' }}>Video Calls</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
          Start video meetings with real camera/mic support, screen sharing, and in-call chat.
        </p>
      </div>
    ),
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="document-chamber"]',
    content: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '16px' }}>Document Chamber</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
          Upload, preview, and e-sign contracts and deal documents. Track document status from Draft through Signed.
        </p>
      </div>
    ),
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="payments"]',
    content: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '16px' }}>Payments</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
          Deposit, withdraw, transfer funds, and fund deals. View your full transaction history and wallet balance.
        </p>
      </div>
    ),
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="security"]',
    content: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '16px' }}>Security Center</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
          Manage your password, set up two-factor authentication (2FA), and review role-based access permissions.
        </p>
      </div>
    ),
    placement: 'right',
    disableBeacon: true,
  },
];

const TOUR_KEY = 'nexus_tour_completed';

export const GuidedTour: React.FC = () => {
  const [run, setRun] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const completed = localStorage.getItem(TOUR_KEY);
    if (!completed) {
      const timer = setTimeout(() => setRun(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCallback = (data: CallBackProps) => {
    const { status } = data;
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      localStorage.setItem(TOUR_KEY, 'true');
      setRun(false);
    }
  };

  return (
    <Joyride
      steps={tourSteps}
      run={run}
      continuous
      showSkipButton
      showProgress
      scrollToFirstStep
      callback={handleCallback}
      styles={{
        options: {
          primaryColor: '#2563eb',
          zIndex: 10000,
          arrowColor: '#fff',
          backgroundColor: '#fff',
          textColor: '#111827',
          overlayColor: 'rgba(0, 0, 0, 0.45)',
        },
        buttonNext: {
          backgroundColor: '#2563eb',
          borderRadius: '6px',
          fontSize: '13px',
          padding: '8px 16px',
        },
        buttonBack: {
          color: '#6b7280',
          fontSize: '13px',
        },
        buttonSkip: {
          color: '#6b7280',
          fontSize: '13px',
        },
        tooltip: {
          borderRadius: '12px',
          padding: '20px',
          maxWidth: '320px',
        },
      }}
    />
  );
};
