(() => {
  'use strict';

  // Keep local games, tests and preview hosts out of the live property.
  if (location.protocol !== 'https:' || !['zomvox.com', 'www.zomvox.com'].includes(location.hostname)) return;
  const measurement = 'G-VFEETBWR01';
  window.dataLayer = window.dataLayer || [];
  window.gtag ||= function () { window.dataLayer.push(arguments); };
  if (typeof window.gtag !== 'function') return;
  window.gtag('js', new Date());
  // Gift links use a fragment. Only include the landing page and campaign query.
  window.gtag('config', measurement, { page_location: location.href.split('#')[0] });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
  document.head.append(tag);

  const config = window.ZOMVOX_CONFIG || {};
  const buildVersion = String(config.buildVersion || 'dev');

  function isStandaloneApp() {
    return window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.matchMedia?.('(display-mode: fullscreen)').matches && !document.fullscreenElement) ||
      navigator.standalone === true;
  }

  function inputType() {
    return window.matchMedia?.('(pointer: coarse)').matches ? 'mobile' : 'desktop';
  }

  function cleanValue(value) {
    if (value === undefined || value === null) return undefined;
    if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
    if (typeof value === 'boolean') return value;
    return String(value).slice(0, 100);
  }

  function cleanParams(params = {}) {
    const base = {
      build_version: buildVersion,
      input_type: inputType(),
      orientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape',
      installed_pwa: isStandaloneApp()
    };
    const out = {};
    for (const [key, value] of Object.entries({ ...base, ...params })) {
      const cleaned = cleanValue(value);
      if (cleaned !== undefined) out[key] = cleaned;
    }
    return out;
  }

  function track(eventName, params = {}) {
    if (!eventName || typeof window.gtag !== 'function') return false;
    try {
      window.gtag('event', eventName, cleanParams(params));
      return true;
    } catch (_) {
      return false;
    }
  }

  window.ZomVoxAnalytics = {
    track,

    levelStart(levelName, params = {}) {
      return track('level_start', { level_name: levelName, ...params });
    },

    levelEnd(levelName, success, params = {}) {
      return track('level_end', { level_name: levelName, success: !!success, ...params });
    }
  };
})();
