(() => {
  'use strict';
  const ID = 'G-TQ04KWFQJ6';
  const KEY = 'bta_privacy_choice_v1';
  const PERIOD = 180 * 24 * 60 * 60 * 1000;
  const deny = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  let saved = null, loaded = false;
  window['ga-disable-' + ID] = true;

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      if (value && typeof value.analytics === 'boolean' && Number.isFinite(value.at) &&
          value.at <= Date.now() && Date.now() - value.at < PERIOD) return value;
      localStorage.removeItem(KEY);
    } catch {}
    return null;
  }
  function removeAnalyticsCookies() {
    const host = location.hostname;
    const domains = ['', '; domain=' + host, '; domain=.' + host, '; domain=.btaas.no', '; domain=btaas.no'];
    document.cookie.split(';').forEach(part => {
      const name = part.trim().split('=')[0];
      if (/^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gac_|_gcl_)/.test(name)) {
        domains.forEach(domain => {
          document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
        });
      }
    });
  }
  function startAnalytics() {
    if (loaded || !saved?.analytics) return;
    loaded = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',deny);
    window.gtag('consent','update',{...deny,analytics_storage:'granted'});
    window.gtag('js',new Date());
    window.gtag('config',ID,{
      allow_google_signals:false,
      allow_ad_personalization_signals:false,
      cookie_expires:180 * 24 * 60 * 60,
      cookie_update:false,
      cookie_flags:'SameSite=Lax;Secure',
      page_location:location.origin + location.pathname,
      page_referrer:document.referrer ? new URL(document.referrer).origin + new URL(document.referrer).pathname : '',
      send_page_view:true
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }

  const banner = document.createElement('section');
  banner.id = 'bta-consent';
  banner.setAttribute('aria-labelledby','bta-consent-title');
  banner.hidden = true;
  banner.innerHTML = `
    <h2 id="bta-consent-title">Informasjonskapsler og personvern</h2>
    <p>Vi husker personvernvalget ditt. Med ditt samtykke bruker vi Google Analytics for å måle besøk og sidevisninger. Du kan avslå uten at det påvirker nettsiden.</p>
    <p><a href="/personvern.html">Les mer om personvern og informasjonskapsler</a>.</p>
    <div class="bta-consent-options" hidden>
      <p><strong>Nødvendig:</strong> Lagrer personvernvalget ditt.</p>
      <label><input type="checkbox" id="bta-analytics-choice"> <span><strong>Statistikk (Google Analytics)</strong><br>Måler besøk og hvilke sider som blir brukt.</span></label>
      <button type="button" data-consent="save">Lagre valg</button>
    </div>
    <div class="bta-consent-actions">
      <button type="button" data-consent="reject">Avvis alle</button>
      <button type="button" data-consent="accept">Godta alle</button>
      <button type="button" data-consent="customize" aria-expanded="false">Tilpass innstillinger</button>
    </div>`;
  document.body.appendChild(banner);
  const options = banner.querySelector('.bta-consent-options');
  const checkbox = banner.querySelector('#bta-analytics-choice');
  const customize = banner.querySelector('[data-consent="customize"]');
  const reject = banner.querySelector('[data-consent="reject"]');
  let returnFocus = null;
  saved = read();
  function show(focus = false, settings = false) {
    banner.hidden = false;
    document.body.classList.add('bta-consent-open');
    options.hidden = !settings;
    checkbox.checked = !!saved?.analytics;
    customize.setAttribute('aria-expanded',String(settings));
    if (focus) (settings ? checkbox : reject).focus();
  }
  function hide() {
    banner.hidden = true;
    document.body.classList.remove('bta-consent-open');
    if (returnFocus) { returnFocus.focus(); returnFocus = null; }
  }
  function apply(analytics) {
    saved = {analytics,at:Date.now(),version:1};
    try { localStorage.setItem(KEY,JSON.stringify(saved)); } catch {}
    hide();
    if (analytics) startAnalytics();
    else {
      window['ga-disable-' + ID] = true;
      removeAnalyticsCookies();
      // Reload to remove the already-loaded analytics library after withdrawal.
      if (loaded) location.reload();
    }
  }
  banner.addEventListener('click',event => {
    const action = event.target.closest('button[data-consent]')?.dataset.consent;
    if (action === 'accept') apply(true);
    else if (action === 'reject') apply(false);
    else if (action === 'save') apply(checkbox.checked);
    else if (action === 'customize') {
      options.hidden = !options.hidden;
      customize.setAttribute('aria-expanded',String(!options.hidden));
      if (!options.hidden) checkbox.focus();
    }
  });
  document.querySelectorAll('[data-cookie-settings]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click',() => { returnFocus = button; show(true,true); });
  });
  window.addEventListener('storage',event => {
    if (event.key !== KEY && event.key !== null) return;
    saved = read();
    if (saved?.analytics) { hide(); startAnalytics(); }
    else {
      window['ga-disable-' + ID] = true;
      removeAnalyticsCookies();
      if (loaded) location.reload();
      else if (saved) hide();
      else show();
    }
  });
  if (saved?.analytics) startAnalytics();
  else {
    removeAnalyticsCookies();
    if (!saved) show();
  }
})();
