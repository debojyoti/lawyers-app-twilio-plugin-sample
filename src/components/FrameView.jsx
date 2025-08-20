import React, { useMemo } from 'react';
import { Manager } from '@twilio/flex-ui';

const APP_BASE_URL =
  process.env.REACT_APP_EXTERNAL_APP_URL || 'http://localhost:5173';

const FrameView = () => {
  const manager = Manager.getInstance();

  // Try both locations for widest compatibility across Flex versions
  const token =
    manager?.store?.getState?.().flex?.session?.ssoTokenPayload?.token ||
    manager?.user?.token ||
    '';

  const src = useMemo(() => {
    const url = new URL(APP_BASE_URL);
    if (token) url.searchParams.set('flexToken', token);
    return url.toString();
  }, [token]);

  return (
    <div style={{ height: '100%', display: 'flex' }}>
      <iframe
        title="External React App"
        src={src}
        style={{ border: 'none', width: '100%', height: '100%' }}
        allow="clipboard-read; clipboard-write"
      />
    </div>
  );
};

export default FrameView;
