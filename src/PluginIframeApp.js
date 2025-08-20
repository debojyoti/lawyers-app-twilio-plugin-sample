import React from 'react';
import { FlexPlugin } from '@twilio/flex-plugin';

const PLUGIN_NAME = 'PluginIframeApp';
const APP_BASE_URL = process.env.REACT_APP_EXTERNAL_APP_URL || 'http://localhost:5173/auth/flex';
// const APP_BASE_URL = 'http://localhost:5173/auth/flex';

export default class PluginIframeApp extends FlexPlugin {
  constructor() {
    super(PLUGIN_NAME);
  }

  init(flex, manager) {
    const encodeJson = (obj) => {
      const json = JSON.stringify(obj || {});
      return btoa(unescape(encodeURIComponent(json)));
    };

    const getSsoBits = () => {
      const state = manager?.store?.getState?.() || {};
      const claims = state?.flex?.session?.ssoTokenPayload || null;   // already-decoded IdP claims (if SSO)
      const idToken = state?.flex?.session?.ssoToken?.token || '';    // raw JWT (if SSO)
      const accessToken = state?.flex?.session?.token || manager?.user?.token || ''; // Twilio access token
      return { claims, idToken, accessToken };
    };

    const pickEmail = (claims, worker) => {
      // Try common IdP claim names first, then worker attributes
      return (
        claims?.email ||
        claims?.preferred_username ||
        claims?.upn ||
        claims?.login ||
        claims?.mail ||
        claims?.user_email ||
        claims?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
        worker?.attributes?.email ||
        null
      );
    };

    flex.CRMContainer.defaultProps.uriCallback = () => {
      const { claims } = getSsoBits();
      const worker = manager?.workerClient;
      const email = pickEmail(claims, worker);

      const url = new URL(APP_BASE_URL);
      if (email) {
        url.searchParams.set('email', email);
      }

      console.log('Passing email to app:', email);

      return url.toString();
    };

    // Edge-to-edge iframe
    const style = document.createElement('style');
    style.innerHTML = `
      .Twilio-CRMContainer { padding: 0 !important; }
      .Twilio-CRMContainer iframe { height: 100% !important; width: 100% !important; border: 0; display:block; }
    `;
    document.head.appendChild(style);
  }
}
