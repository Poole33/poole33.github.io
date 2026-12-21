(() => {
  'use strict';

  const current = document.documentElement.lang;
  const key = 'product-site-language';
  const query = new URLSearchParams(window.location.search);
  const requested = query.get('lang');
  const supported = language => language === 'zh-CN' || language === 'en';

  let preferred;
  try {
    if (supported(requested)) window.localStorage.setItem(key, requested);
    preferred = window.localStorage.getItem(key) ?? window.localStorage.getItem('ownclip-site-language');
  } catch {
    // Explicit language links and browser preferences also work without storage.
  }

  function browserLanguage() {
    const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const preference of preferences) {
      const language = (preference || '').toLowerCase().split('-')[0];
      if (language === 'zh') return 'zh-CN';
      if (language === 'en') return 'en';
    }
    return 'zh-CN';
  }

  // Keep direct links to the English page in English.
  let language = current;
  if (supported(requested)) language = requested;
  else if (current === 'zh-CN') language = supported(preferred) ? preferred : browserLanguage();
  if (language === current) return;

  const target = new URL(language === 'en' ? 'en/index.html' : '../index.html', window.location.href);
  target.search = window.location.search;
  target.hash = window.location.hash;
  window.location.replace(target);
})();
