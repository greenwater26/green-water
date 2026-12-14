/*
 * Banner cookie + Google Consent Mode v2 (modalità base).
 *
 * Va incluso nel <head> SENZA defer, prima di ogni altro script che usa gtag:
 *   <script src="/consenso.js"></script>
 *
 * - Imposta subito il consenso predefinito "negato" per tutti i parametri.
 * - Google Analytics (gtag.js) viene scaricato SOLO dopo "Accetta tutti":
 *   prima del consenso nessuna richiesta parte verso Google.
 * - "Accetta tutti" concede analisi e misurazione pubblicitaria
 *   (analytics_storage, ad_storage, ad_user_data). ad_personalization resta
 *   negato: il sito non fa remarketing né annunci personalizzati.
 * - Espone window.mostraBannerCookie() per il link "Gestisci preferenze cookie".
 */
(function () {
  'use strict';

  var GA_ID = 'G-EQSCT1RWG4';
  var COOKIE = 'gwi_consent_v2';      // 'tutti' | 'necessari'
  var COOKIE_VECCHIO = 'gwi_consent';  // banner precedente: solo cookie analitici
  var GIORNI = 180;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }
  var gtag = window.gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted'
  });
  gtag('set', 'ads_data_redaction', true);

  function leggiCookie(nome) {
    var parti = ('; ' + document.cookie).split('; ' + nome + '=');
    return parti.length === 2 ? parti.pop().split(';').shift() : null;
  }
  function scriviCookie(nome, valore, giorni) {
    var d = new Date();
    d.setTime(d.getTime() + giorni * 864e5);
    document.cookie = nome + '=' + valore + '; expires=' + d.toUTCString() + '; path=/; SameSite=Lax; Secure';
  }
  function cancellaCookie(nome) {
    document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
  }

  var gaCaricato = false;
  function caricaGA() {
    if (gaCaricato) return;
    gaCaricato = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  function concedi() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    caricaGA();
  }
  function nega() {
    gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
  }

  // Chi aveva rifiutato col vecchio banner ha già detto no: lo rispettiamo.
  // Chi aveva accettato aveva acconsentito solo all'analisi: gli richiediamo il consenso.
  var scelta = leggiCookie(COOKIE);
  if (!scelta) {
    var vecchio = leggiCookie(COOKIE_VECCHIO);
    if (vecchio === 'rejected') {
      scelta = 'necessari';
      scriviCookie(COOKIE, scelta, GIORNI);
    }
    if (vecchio) cancellaCookie(COOKIE_VECCHIO);
  }
  if (scelta === 'tutti') concedi();

  var TESTO =
    'Usiamo cookie tecnici necessari al funzionamento del sito. Solo con il tuo consenso usiamo anche ' +
    '<strong class="text-white">cookie di Google Analytics e Google Ads</strong> per contare le visite e misurare ' +
    'quante richieste arrivano dai nostri annunci. Non li usiamo per mostrarti pubblicità personalizzata. ' +
    'Puoi cambiare idea quando vuoi da "Gestisci preferenze cookie" in fondo alla pagina. ' +
    'Leggi la <a href="/cookie.html" class="text-brand underline">Cookie Policy</a> e la ' +
    '<a href="/privacy.html" class="text-brand underline">Privacy Policy</a>.';

  function creaBanner() {
    var esistente = document.getElementById('cookie-banner');
    if (esistente) return esistente;
    var b = document.createElement('div');
    b.id = 'cookie-banner';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Preferenze cookie');
    b.className = 'fixed bottom-0 left-0 right-0 z-[100] bg-ink border-t border-white/10 shadow-2xl px-6 py-5';
    b.style.display = 'none';
    b.innerHTML =
      '<div class="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-5">' +
        '<p class="flex-1 text-sm text-white/70 leading-relaxed">' + TESTO + '</p>' +
        '<div class="flex gap-3 shrink-0">' +
          '<button type="button" data-consenso="necessari" class="px-5 py-2.5 rounded-full border border-white/30 text-sm font-medium text-white/70 hover:border-white hover:text-white transition-colors">Solo necessari</button>' +
          '<button type="button" data-consenso="tutti" class="px-5 py-2.5 rounded-full bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors">Accetta tutti</button>' +
        '</div>' +
      '</div>';
    // Su smartphone la barra CTA (barra-mobile.js) occupa il fondo dello schermo.
    if (document.querySelector('[data-barra-mobile]')) b.classList.add('mb-16', 'md:mb-0');
    b.addEventListener('click', function (e) {
      var bottone = e.target.closest('[data-consenso]');
      if (!bottone) return;
      var valore = bottone.getAttribute('data-consenso');
      scriviCookie(COOKIE, valore, GIORNI);
      if (valore === 'tutti') concedi(); else nega();
      b.style.display = 'none';
    });
    document.body.appendChild(b);
    return b;
  }

  window.mostraBannerCookie = function () {
    creaBanner().style.display = 'block';
  };

  function avvia() {
    if (!leggiCookie(COOKIE)) window.mostraBannerCookie();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', avvia);
  } else {
    avvia();
  }
})();
