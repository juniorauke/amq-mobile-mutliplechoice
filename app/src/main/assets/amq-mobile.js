// ==UserScript==
// @name         AMQ Mobile (v0.4.3, ekran gry ABCD)
// @namespace    amq-mobile
// @version      0.4.3
// @description  Pionowy, mobilny układ ekranu gry w trybie ABCD + druga nazwa anime na przyciskach
// @match        https://animemusicquiz.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

/* global Listener */

(function () {
  'use strict';

  // Ustawienia: zmień na false, żeby przywrócić dany element
  const HIDE_DAILY_QUESTS = true;   // wykrzyknik z Daily Quests (#questContainer) na ekranie gry

  const onReady = fn => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());

  // 1) viewport: ustawiamy po wczytaniu strony i pilnujemy, żeby AMQ go nie nadpisało
  const VP = 'width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover';
  const fixViewport = () => {
    if (!document.head) return;
    const metas = document.querySelectorAll('meta[name=viewport]');
    let m = metas[0];
    if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); }
    metas.forEach((x, i) => { if (i > 0) x.remove(); });
    if (m.content !== VP) m.content = VP;
  };
  onReady(() => {
    fixViewport();
    new MutationObserver(fixViewport).observe(document.head, { childList: true, subtree: true, attributes: true });
  });
  window.addEventListener('load', fixViewport);

  // 2) CSS — tylko ekran quizu (#quizPage bez .hidden), tylko pion i wąski ekran
  const Q = '#gameChatPage:has(#quizPage:not(.hidden))';
  const css = `
@media (max-width: 1100px) and (orientation: portrait) {
  html, body { overflow-x: hidden !important; }

  __QUESTS__

  /* czat, wyniki i Song Info precz, gra na całą szerokość */
  __Q__ #gameChatContainer,
  __Q__ #qpStandingContainer,
  __Q__ #qpSongInfoContainer,
  __Q__ #qpAvatarRowAvatarContainer { display: none !important; }
  __Q__ > .col-xs-9 { width: 100% !important; float: none !important; padding: 0 !important; }

  /* góra: wyjście, licznik rundy, tytuł anime */
  __Q__ #qpLeaveButton { position: fixed !important; top: 0 !important; left: 0 !important; z-index: 50; }
  __Q__ #qpCounter { position: fixed !important; top: 8px !important; left: 50% !important; z-index: 50; }
  /* tytuł anime: pasek pod górną belką, jedna linia (tekst siedzi w #qpAnimeNameContainer, nie w Hiderze) */
  __Q__ #qpAnimeNameContainer { position: fixed !important; top: 44px !important; left: 0 !important; right: 0 !important;
    width: auto !important; height: 28px !important; margin: 0 !important; background: transparent !important;
    box-shadow: none !important; z-index: 50; overflow: hidden; }
  __Q__ #qpAnimeNameContainer * { font-size: 15px !important; line-height: 28px !important; white-space: nowrap !important;
    overflow: hidden; text-overflow: ellipsis; max-width: 100%; }

  /* wideo 16:9 na całą szerokość */
  __Q__ #qpVideoOverflowContainer { position: fixed !important; top: 72px !important; left: 0 !important; right: 0 !important;
    width: auto !important; height: auto !important; aspect-ratio: 16 / 9; margin: 0 !important; }
  __Q__ #qpVideoContainerInner { position: absolute !important; top: 0 !important; left: 0 !important;
    width: 100% !important; height: 100% !important; }
  __Q__ .qpVideoPlayer { width: 100% !important; height: 100% !important; }

  /* odpowiedzi ABCD: siatka 2x2 pod wideo, nad dolnym paskiem */
  __Q__ #qpMultipleChoiceContainer { position: fixed !important; left: 12px !important; right: 12px !important;
    top: var(--amq-mc-top, 45%) !important; bottom: 128px !important;
    width: auto !important; height: auto !important; margin: 0 !important;
    display: grid !important; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 12px; }
  __Q__ .qpMultipleChoiceRow { display: contents !important; }
  __Q__ .qpMultipleChoiceEntryContainer { position: relative !important; width: auto !important; height: auto !important; min-height: 0; }
  __Q__ .qpMultipleChoiceEntryShadow { display: none !important; }
  __Q__ .qpMultipleChoiceEntryContainerInner { position: absolute !important; inset: 0 !important;
    width: 100% !important; height: 100% !important; border-radius: 10px; }
  /* skos z AMQ: wyłączamy go na przycisku i przeciw-skos na tekście */
  __Q__ .qpMultipleChoiceEntry { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;
    transform: none !important; background: #1f232b !important; border: 1px solid #2c323d; border-radius: 10px; box-sizing: border-box; }
  __Q__ .qpMultipleChoiceEntryContainer.selected .qpMultipleChoiceEntry { background: #1d4f86 !important; border: 2px solid #4aa3ff; }
  __Q__ .qpMultipleChoiceEntryTextContainer { transform: none !important; height: 100% !important; display: flex !important;
    flex-direction: column; align-items: center; justify-content: center; padding: 6px 8px; box-sizing: border-box; }
  __Q__ .qpMultipleChoiceEntryText { white-space: normal !important; font-size: 17px !important;
    line-height: 1.15 !important; text-align: center; transform: none !important; }
  __Q__ .amqSubName { font-size: 13px; opacity: .75; line-height: 1.1; margin-top: 4px; text-align: center; }
  /* pasek graczy nad dolnym paskiem (nasz własny element #amqPlayers) */
  #amqPlayers { display: none; }
  body:has(#quizPage:not(.hidden)) #amqPlayers { display: flex; position: fixed; left: 0; right: 0; bottom: 56px; height: 64px;
    gap: 6px; padding: 6px 12px; box-sizing: border-box; overflow-x: auto; z-index: 40; }
  #amqPlayers .amqChip { flex: 1 0 96px; max-width: 160px; min-width: 0; background: #1f232b; border: 1px solid #2c323d;
    border-radius: 8px; padding: 4px 8px; display: flex; flex-direction: column; justify-content: center; color: #eef1f6; }
  #amqPlayers .amqChip.self { border-color: #4aa3ff; }
  #amqPlayers .amqChipName { font-size: 12px; color: #9aa4b2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #amqPlayers .amqChipScore { font-size: 20px; font-weight: 700; line-height: 1.1; }
}`.replaceAll('__Q__', Q).replace('__QUESTS__', HIDE_DAILY_QUESTS
    ? 'body:has(#quizPage:not(.hidden)) #questContainer { display: none !important; }' : '');

  const st = document.createElement('style');
  st.id = 'amq-mobile-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  // 2b) siatka odpowiedzi zaczyna się dokładnie pod wideo (bez vw)
  setInterval(() => {
    const v = document.querySelector('#qpVideoOverflowContainer');
    if (!v) return;
    const b = v.getBoundingClientRect();
    if (b.height > 0) document.documentElement.style.setProperty('--amq-mc-top', Math.round(b.bottom + 12) + 'px');
  }, 400);

  // 2c) pasek graczy: wyniki czytamy z pól #qpStandingContainer (.qpStandingItem > .qpScoreBoardNumber / .qpsPlayerScore / .qpsPlayerName)
  const strip = document.createElement('div');
  strip.id = 'amqPlayers';
  onReady(() => document.body.appendChild(strip));
  setInterval(() => {
    const items = [...document.querySelectorAll('#qpStandingContainer .qpStandingItem')].map(el => {
      const y = /translateY\(([-\d.]+)px\)/.exec(el.style.transform || '');
      const t = sel => (el.querySelector(sel)?.textContent || '').trim();
      return { y: y ? parseFloat(y[1]) : 0, rank: t('.qpScoreBoardNumber'), score: t('.qpsPlayerScore'),
               name: t('.qpsPlayerName'), self: !!el.querySelector('.qpsPlayerName.self') };
    }).sort((a, b) => a.y - b.y);
    const key = JSON.stringify(items);
    if (strip.dataset.k === key) return;
    strip.dataset.k = key;
    strip.textContent = '';
    items.forEach(p => {
      const chip = document.createElement('div'); chip.className = 'amqChip' + (p.self ? ' self' : '');
      const n = document.createElement('span'); n.className = 'amqChipName'; n.textContent = p.rank + '. ' + p.name;
      const sc = document.createElement('span'); sc.className = 'amqChipScore'; sc.textContent = p.score;
      chip.append(n, sc); strip.appendChild(chip);
    });
  }, 500);

  // 3) druga nazwa anime pod główną (dane z gniazda)
  const waitFor = (cond, cb) => { const t = setInterval(() => { if (cond()) { clearInterval(t); cb(); } }, 500); };
  waitFor(() => typeof Listener !== 'undefined', () => {
    let names = [];
    const apply = () => {
      document.querySelectorAll('.qpMultipleChoiceEntryText').forEach(el => {
        if (el.dataset.dual) return;
        const t = el.textContent.trim();
        const n = names.find(x => x.romaji === t || x.english === t);
        if (!n) return;
        el.dataset.dual = '1';
        const other = t === n.romaji ? n.english : n.romaji;
        if (!other || other === t) return;
        const sub = document.createElement('div');
        sub.className = 'amqSubName';
        sub.textContent = other;
        el.insertAdjacentElement('afterend', sub);
      });
    };
    new Listener('quiz boss multiple choice', d => {
      document.querySelectorAll('.amqSubName').forEach(e => e.remove());
      document.querySelectorAll('[data-dual]').forEach(e => delete e.dataset.dual);
      names = d.multipleChoiceNames || [];
      [0, 100, 300, 800].forEach(ms => setTimeout(apply, ms));
    }).bindListener();
  });
})();
