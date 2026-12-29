// ==UserScript==
// @name         AMQ Mobile (v0.13.1, gra ABCD + menu + lobby (robocze) + dolny pasek + panel znajomych)
// @namespace    amq-mobile
// @version      0.13.1
// @description  Pionowy, mobilny układ ekranu gry w trybie ABCD + druga nazwa anime na przyciskach
// @match        https://animemusicquiz.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/juniorauke/amq-mobile-mutliplechoice/main/app/src/main/assets/amq-mobile.js
// @downloadURL  https://raw.githubusercontent.com/juniorauke/amq-mobile-mutliplechoice/main/app/src/main/assets/amq-mobile.js
// ==/UserScript==

/* global Listener */

(function () {
  'use strict';

  // Ustawienia: zmień na false, żeby przywrócić dany element
  const HIDE_DAILY_QUESTS = true;   // wykrzyknik z Daily Quests (#questContainer) na ekranie gry

  const onReady = fn => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());

  // 1) viewport: pion = układ mobilny (szerokość urządzenia), poziom = oryginalny układ AMQ skalowany do ~1000 px
  const isPortrait = () => (screen.orientation && screen.orientation.type
    ? screen.orientation.type.startsWith('portrait') : matchMedia('(orientation: portrait)').matches);
  const vpNow = () => (isPortrait()
    ? 'width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover'
    : 'width=1000, initial-scale=1, viewport-fit=cover');
  const fixViewport = () => {
    if (!document.head) return;
    const metas = document.querySelectorAll('meta[name=viewport]');
    let m = metas[0];
    if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); }
    metas.forEach((x, i) => { if (i > 0) x.remove(); });
    const vp = vpNow();
    if (m.content !== vp) m.content = vp;
  };
  onReady(() => {
    fixViewport();
    new MutationObserver(fixViewport).observe(document.head, { childList: true, subtree: true, attributes: true });
  });
  window.addEventListener('load', fixViewport);
  window.addEventListener('resize', fixViewport);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', fixViewport);

  // 2) CSS — tylko ekran quizu (#quizPage bez .hidden), tylko pion i wąski ekran
  const Q = '#gameChatPage:has(#quizPage:not(.hidden))';
  const M = 'body:has(#mainPage:not(.hidden))';   // menu główne widoczne
  const L = '#gameChatPage:has(#lobbyPage:not(.hidden))';   // lobby widoczne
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
  /* licznik piosenek: mała pigułka po lewej stronie paska z tytułem (górna belka zostaje dla ikon AMQ) */
  __Q__ #qpCounter { position: fixed !important; top: 54px !important; left: 10px !important; transform: none !important;
    z-index: 60; width: auto !important; height: 24px !important; min-width: 44px; padding: 0 8px !important; margin: 0 !important;
    background: rgba(255,255,255,.14) !important; border: 0 !important; border-radius: 12px !important;
    box-shadow: none !important; display: flex; align-items: center; justify-content: center; white-space: nowrap; }
  __Q__ #qpCounter * { font-size: 14px !important; font-weight: 600 !important; line-height: 24px !important;
    color: #fff !important; transform: none !important; }

  /* tytuł anime: ciemny pasek pod górną belką, biały tekst, do dwóch linii (długie tytuły się zawijają, nie są ucinane) */
  __Q__ #qpAnimeNameContainer { position: fixed !important; top: 44px !important; left: 0 !important; right: 0 !important;
    width: auto !important; height: 44px !important; margin: 0 !important; padding: 0 64px !important; box-sizing: border-box;
    background: rgba(0,0,0,.55) !important; box-shadow: none !important; z-index: 50; overflow: hidden;
    display: flex !important; align-items: center; justify-content: center; }
  __Q__ #qpAnimeNameContainer * { font-size: 15px !important; font-weight: 600 !important; line-height: 1.15 !important;
    color: #fff !important; text-shadow: none !important; white-space: normal !important;
    overflow: visible !important; text-overflow: clip !important; max-width: 100%; text-align: center; }
  /* faza zgadywania: AMQ pokazuje swoją zasłonę (#qpAnimeNameHider); my chowamy poprzedni tytuł i dajemy "?" */
  __Q__ #qpAnimeNameHider { opacity: 0 !important; pointer-events: none !important; }
  html.amq-guessing __Q__ #qpAnimeNameContainer * { visibility: hidden !important; }
  html.amq-guessing __Q__ #qpAnimeNameContainer::before { content: "?"; display: block; text-align: center;
    font-size: 16px; font-weight: 600; line-height: 44px; color: #c3cad4; }

  /* wideo 16:9 na całą szerokość */
  __Q__ #qpVideoOverflowContainer { position: fixed !important; top: 88px !important; left: 0 !important; right: 0 !important;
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
  __Q__ .qpMultipleChoiceEntryText:empty + .amqSubName { display: none !important; }
  /* Vote Skip: oryginał AMQ chowamy (zostaje w DOM), pokazujemy własny przycisk #amqSkip, który go klika */
  __Q__ #qpVideoSkipContainer, __Q__ #qpInputSkipContainer { visibility: hidden !important; pointer-events: none !important; }
  #amqSkip { display: none; }
  #amqSkip.show { display: flex; position: fixed; right: 12px; top: calc(var(--amq-mc-top, 300px) - 68px);
    width: 120px; height: 44px; padding: 0; flex-direction: column !important; align-items: center; justify-content: center;
    background: rgba(0,0,0,.7); color: #eef1f6; border: 1px solid #4aa3ff; border-radius: 10px; z-index: 60; font-family: inherit; }
  #amqSkip .t, #amqSkip .v { display: block !important; }
  #amqSkip .t { font-size: 15px; font-weight: 600; line-height: 1.1; }
  #amqSkip.voted { background: #1d6b3f; border-color: #3ecf6e; }
  #amqSkip.voted .t { font-size: 13px; }
  #amqSkip:active { transform: scale(.96); }
  #amqSkip .v { font-size: 11px; color: #c3cad4; line-height: 1.1; }

  /* kontenery strony nie mogą mieć sztywnych 1000 px (wszystkie ekrany) */
  html, body, #mainContainer, #gameContainer { min-width: 0 !important; width: 100% !important; max-width: 100vw !important; overflow-x: hidden !important; }
  #mainPage, #gameChatPage { left: 0 !important; width: 100% !important; min-width: 0 !important; }

  /* menu główne: logo + przyciski w jednej kolumnie, boczne panele (News, Avatar Drive) schowane */
  __M__ #mainPage > .col-xs-4 { display: none !important; }
  __M__ #mainPage > .col-xs-4:has(#mainMenu) { display: block !important; width: 100% !important; float: none !important;
    left: 0 !important; margin: 0 !important; padding: 0 !important; }
  __M__ #mainMenu { position: fixed !important; left: 16px !important; right: 16px !important; top: auto !important;
    bottom: 96px !important; width: auto !important; margin: 0 !important; padding: 0 !important; }
  __M__ #mainMenu .mainMenuButton { width: 100% !important; margin: 0 0 12px !important; min-height: 60px; box-sizing: border-box; }
  __M__ #mainMenu .mainMenuButton h1 { font-size: 26px !important; line-height: 60px !important; }

  /* PANEL ZNAJOMYCH: zamknięty = niewidoczny, otwarty (klasa .open) = arkusz nad dolną belką.
     AMQ otwiera go przesunięciem + klasą .open; tu przesunięcia wyłączamy i sterujemy widocznością. */
  #socialTab { position: fixed !important; left: 0 !important; right: 0 !important; bottom: 44px !important; top: auto !important;
    width: auto !important; height: min(60vh, 460px) !important; margin: 0 !important; transform: none !important;
    background: #1f232b !important; border-radius: 16px 16px 0 0 !important; box-shadow: 0 -4px 16px rgba(0,0,0,.4) !important; z-index: 880 !important; }
  #socialTab:not(.open) { visibility: hidden !important; pointer-events: none !important; }
  #socialTabContainer { position: absolute !important; left: 0 !important; right: 0 !important; top: 0 !important; bottom: 44px !important;
    width: auto !important; height: auto !important; margin: 0 !important; transform: none !important; overflow-y: auto !important; }
  #socailTabFooter { position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important;
    width: auto !important; height: 44px !important; margin: 0 !important; transform: none !important; }
  /* inne wysuwane okienka (np. menu pod zębatką): zamknięte nie mogą wystawać nad belkę */
  .popOut:not(.open) { visibility: hidden !important; pointer-events: none !important; }

  /* DOLNY PASEK (wszystkie ekrany): jedna belka 44 px; elementy przypięte na stałe (fixed), niezależnie od rodziców */
  #footerMenuBarBackground { display: block !important; position: fixed !important; left: 0 !important; right: 0 !important;
    bottom: 0 !important; top: auto !important; width: auto !important; height: 44px !important; margin: 0 !important;
    transform: none !important; background: #1f232b !important; border-top: 1px solid #2c323d !important;
    box-shadow: none !important; z-index: 1 !important; }
  #footerMenuBar { position: fixed !important; left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important;
    width: auto !important; height: 44px !important; margin: 0 !important; transform: none !important; z-index: 901 !important; }
  /* prawa część paska AMQ (#rightMenuBarPartContainer) jest pozycjonowana absolutnie i przesłania/przesuwa nasze elementy:
     robimy z niej zwykły pasek na całą szerokość, bez cieni i skośnych teł */
  #rightMenuBarPartContainer { position: fixed !important; left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important;
    width: auto !important; height: 44px !important; margin: 0 !important; transform: none !important; filter: none !important;
    will-change: auto !important; contain: none !important; overflow: visible !important; background: none !important;
    box-shadow: none !important; z-index: 1500 !important; }
  .leftRightButtonBottom::before, .leftRightButtonBottom::after, .rightLeftButtonBottom::before, .rightLeftButtonBottom::after,
  #rightMenuBarPartContainer::before, #rightMenuBarPartContainer::after { display: none !important; background: none !important; }
  #mainMenuSocialButton, #xpOuterContainer, #currencyContainer, #menuBarOptionContainer, #avatarUserImgContainer {
    position: fixed !important; top: auto !important; margin: 0 !important; transform: none !important; background: none !important;
    box-shadow: none !important; z-index: 2000 !important; }
  #mainMenuSocialButton *, #currencyContainer *, #menuBarOptionContainer *, #avatarUserImgContainer * { transform: none !important; }
  #mainMenuSocialButton { left: 6px !important; right: auto !important; bottom: 0 !important; width: 124px !important; height: 44px !important; }
  #mainMenuSocialButtonInner { position: static !important; width: 100% !important; height: 44px !important; margin: 0 !important;
    display: flex !important; align-items: center; gap: 6px; background: none !important; }
  #mainMenuSocialButtonIconContainer { position: static !important; width: 26px !important; height: 26px !important; margin: 0 !important; flex: none; }
  #mainMenuSocialButtonIconContainer i { position: static !important; font-size: 22px !important; line-height: 26px !important; width: auto !important; height: auto !important; }
  #mmSocialButtonOnlineContainer { position: static !important; width: auto !important; height: 44px !important; margin: 0 !important;
    display: flex !important; flex-direction: column; justify-content: center; }
  #mmSocialButtonOnlineContainer > h5 { display: none !important; }
  #mmSocialButtonOnlineContainer .mmSocialButtonCountContainer { position: static !important; width: auto !important; height: auto !important;
    margin: 0 !important; display: flex !important; gap: 10px; }
  #mmSocialButtonOnlineContainer .mmSocialButtonOnlineCountContainer { position: static !important; width: auto !important; height: auto !important;
    margin: 0 !important; text-align: center; }
  #mmSocialButtonOnlineContainer h4 { font-size: 15px !important; line-height: 1.1 !important; margin: 0 !important; }
  #mmSocialButtonOnlineContainer .mmSocialButtonOnlineCountContainer h5 { font-size: 10px !important; line-height: 1.1 !important; margin: 0 !important; }
  #xpOuterContainer { left: -9999px !important; right: auto !important; bottom: 0 !important; width: 272px !important; height: 44px !important;
    visibility: hidden !important; pointer-events: none !important; }
  #currencyContainer { left: 208px !important; right: auto !important; bottom: 0 !important; width: 88px !important; height: 44px !important;
    display: flex !important; align-items: center; gap: 4px; }
  #currencyText { position: static !important; width: auto !important; min-width: 0 !important; height: auto !important; margin: 0 !important;
    padding: 0 !important; flex: none; text-align: left !important; font-size: 14px !important; line-height: 1 !important; }
  #currencyContainer .currencyIcon { position: static !important; width: 18px !important; height: 18px !important; margin: 0 !important; }
  #menuBarOptionContainer { right: 50px !important; left: auto !important; bottom: 0 !important; width: 40px !important; height: 44px !important;
    display: flex !important; align-items: center; justify-content: center; }
  #optionGlyphIcon { position: static !important; width: auto !important; height: auto !important; font-size: 20px !important; line-height: 1 !important; }
  #avatarUserImgContainer { right: 6px !important; left: auto !important; bottom: 4px !important; width: 36px !important; height: 36px !important;
    border-radius: 50% !important; overflow: hidden !important; border: 2px solid #4aa3ff; box-sizing: border-box; }
  #avatarUserImgContainerInner { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
  #avatarUserImgContainer .avatarImage { position: static !important; width: 100% !important; height: 100% !important;
    object-fit: cover; object-position: top center; }
  #footerMenuBar .animationContainer, #chatIndicatorContainer, #loadBalanceStatusContainer,
  #currencyTicketContainer, #currencyIconGlow, .levelUpHighLightText { display: none !important; }

  /* poziom i XP (własny element #amqLevel, dane czytamy z ukrytego paska AMQ) */
  #amqLevel { display: none; }
  #amqLevel.show { display: flex; position: fixed; left: 134px; bottom: 0; width: 70px; height: 44px; flex-direction: column;
    align-items: center; justify-content: center; z-index: 2000; pointer-events: none; color: #eef1f6; }
  #amqLevel .lv { font-size: 16px; font-weight: 700; line-height: 1.1; }
  #amqLevel .xpbar { display: block !important; flex: none !important; width: 56px !important; height: 4px !important; margin-top: 4px; border-radius: 2px; background: #2c323d; overflow: hidden; }
  #amqLevel .xpfill { display: block !important; height: 4px !important; background: #4aa3ff; }

  /* prywatne rozmowy (tam przychodzą zaproszenia do gry): zakładki jako pasek tuż nad dolną belką */
  #activeChatScrollContainer { position: fixed !important; left: 0 !important; right: 0 !important; bottom: 44px !important; top: auto !important;
    width: auto !important; height: 40px !important; margin: 0 !important; transform: none !important; overflow-x: auto !important; z-index: 902 !important; }
  /* pasek zakładek rozmów nie może blokować kliknięć w przyciski pod nim (np. Start/Join/Ready); same zakładki klikalne */
  #activeChatScrollContainer { pointer-events: none !important; }
  #activeChatScrollContainer * { pointer-events: auto; }

  /* LOBBY (wersja robocza): górna belka, przycisk Start/Join/Ready na dole, lista graczy między nimi, bez czatu */
  __L__ #gameChatContainer, __L__ #lobbyCountContainerOuter { display: none !important; }
  __L__ > .col-xs-9 { width: 100% !important; float: none !important; padding: 0 !important; }
  __L__ #lobbyPage { width: 100% !important; left: 0 !important; margin: 0 !important; }
  __L__ #lobbyPage > .topMenuBar { position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important;
    width: auto !important; height: 44px !important; margin: 0 !important; padding: 0 4px !important; box-sizing: border-box;
    display: flex !important; align-items: center; gap: 4px; background: #1f232b !important; z-index: 60; }
  __L__ #lbLeaveButton { position: static !important; transform: none !important; width: auto !important; min-width: 80px;
    height: 44px !important; margin: 0 !important; flex: none; }
  __L__ #lbLeaveButton * { transform: none !important; }
  __L__ #lobbyRoomNameContainer { position: static !important; flex: 1; min-width: 0; width: auto !important;
    height: auto !important; margin: 0 !important; text-align: left; }
  __L__ #lnSettingsButtonContainer { position: static !important; transform: none !important; width: auto !important;
    height: auto !important; margin: 0 !important; flex: none; }
  __L__ #lnSettingsButton { position: static !important; transform: none !important; width: auto !important; height: 36px !important;
    padding: 0 12px !important; font-size: 13px !important; line-height: 36px !important; }
  __L__ #lbStartButton { position: fixed !important; left: 12px !important; right: 12px !important; bottom: 56px !important;
    top: auto !important; width: auto !important; height: 56px !important; margin: 0 !important; transform: none !important;
    background: #4aa3ff !important; border-radius: 10px !important; z-index: 60; }
  __L__ #lbStartButton * { transform: none !important; }
  __L__ #lbStartButton h1 { font-size: 18px !important; font-weight: 700 !important; line-height: 56px !important;
    color: #0b0c0f !important; margin: 0 !important; }
  __L__ #lobbyAvatarContainer { position: fixed !important; top: 52px !important; bottom: 124px !important; left: 0 !important;
    right: 0 !important; width: auto !important; height: auto !important; overflow-y: auto !important;
    padding: 0 12px !important; box-sizing: border-box; }
  __L__ #lobbyAvatarContainer { display: flex !important; flex-direction: column; gap: 8px; padding-top: 8px !important; }
  __L__ .lobbyAvatarRow { display: contents !important; }

  /* karta gracza (wg projektu): avatar po lewej, nick i status w środku, poziom po prawej */
  __L__ .lobbyAvatar { position: relative !important; transform: none !important; left: 0 !important; top: 0 !important;
    width: 100% !important; height: 88px !important; margin: 0 !important; padding: 8px 12px 8px 8px !important; box-sizing: border-box;
    display: grid !important; grid-template-columns: 56px minmax(0, 1fr) auto; grid-template-rows: 1fr 1fr; column-gap: 12px;
    align-items: center; background: #1f232b !important; border: 1px solid #2c323d !important; border-radius: 10px !important;
    box-shadow: none !important; overflow: hidden; flex: none; }
  __L__ .lobbyAvatar.isSelf { border: 2px solid #4aa3ff !important; }
  __L__ .lobbyAvatar::before, __L__ .lobbyAvatar::after { display: none !important; }
  __L__ .lobbyAvatar * { transform: none !important; }
  __L__ .lobbyAvatarImgContainer { grid-column: 1; grid-row: 1 / span 2; position: relative !important; width: 56px !important;
    height: 72px !important; margin: 0 !important; overflow: hidden; border-radius: 8px; background: #2c323d; }
  __L__ .lobbyAvatarImgContainerInner { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
  __L__ .lobbyAvatarImgContainerInner .avatarImage { width: 100% !important; height: 100% !important; object-fit: cover; object-position: top center; }
  __L__ .lobbyAvatarNameContainer { grid-column: 2; grid-row: 1; align-self: end; position: static !important;
    width: auto !important; height: auto !important; margin: 0 !important; min-width: 0; }
  __L__ .lobbyAvatarNameContainerInner { position: static !important; width: auto !important; height: auto !important; }
  __L__ .lobbyAvatarNameContainer h2 { font-size: 16px !important; font-weight: 600 !important; line-height: 1.2 !important; margin: 0 !important;
    text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  __L__ .lobbyAvatarHostContainer { grid-column: 2; grid-row: 2; align-self: start; position: static !important; width: auto !important;
    height: auto !important; margin: 0 !important; display: flex !important; align-items: center; gap: 6px; flex-wrap: wrap; }
  __L__ .lobbyAvatarHostSubTextContainer { position: static !important; width: auto !important; height: auto !important; margin: 0 !important;
    padding: 1px 6px !important; border: 1px solid #4aa3ff; border-radius: 4px; background: none !important; }
  __L__ .lobbyAvatarHostSubTextContainer h3 { font-size: 12px !important; font-weight: 600 !important; line-height: 1.3 !important; margin: 0 !important; color: #4aa3ff !important; }
  __L__ .lobbyAvatarHostContainer::after { content: "Not ready"; font-size: 12px; color: #9aa4b2; }
  __L__ .lobbyAvatar.lbReady .lobbyAvatarHostContainer::after { content: "✓  Ready"; color: #3ecf6e; }
  __L__ .lobbyAvatarCommandIcon { font-size: 16px !important; padding: 6px !important; color: #eef1f6; }
  __L__ .lobbyAvatarLevelContainer { grid-column: 3; grid-row: 1 / span 2; position: static !important; width: auto !important;
    height: auto !important; margin: 0 !important; display: flex !important; flex-direction: column; align-items: center; justify-content: center; }
  __L__ .lobbyAvatarLevelContainer .lobbyAvatarSubTextContainer { position: static !important; width: auto !important; height: auto !important; margin: 0 !important; background: none !important; }
  __L__ .lobbyAvatarLevelContainer h3 { font-size: 20px !important; font-weight: 700 !important; line-height: 1.1 !important; margin: 0 !important; color: #eef1f6 !important; }
  __L__ .lobbyAvatarTeamSelector { display: none !important; }

  /* faza wyniku: odpowiedzi chowamy, a w ich miejsce pokazujemy kartę z informacjami o piosence i anime (#amqInfo) */
  #amqInfo { display: none; }
  html.amq-results body:has(#quizPage:not(.hidden)) #amqInfo { display: flex; flex-direction: column; gap: 12px; position: fixed;
    left: 12px; right: 12px; top: var(--amq-mc-top, 300px); bottom: 128px; overflow-y: auto; padding: 14px; box-sizing: border-box;
    background: #1f232b; border: 1px solid #2c323d; border-radius: 10px; color: #eef1f6; z-index: 3; }
  html.amq-results __Q__ #qpMultipleChoiceContainer { visibility: hidden !important; pointer-events: none !important; }
  #amqInfo .ai-title { font-size: 18px; font-weight: 700; line-height: 1.2; }
  #amqInfo .ai-sub { font-size: 15px; color: #c3cad4; line-height: 1.25; margin-top: 2px; }
  #amqInfo .ai-meta { font-size: 13px; color: #9aa4b2; margin-top: 4px; }
  #amqInfo .ai-anime { border-top: 1px solid #2c323d; padding-top: 12px; }
  #amqInfo .ai-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  #amqInfo .ai-chip { font-size: 12px; padding: 3px 8px; border: 1px solid #2c323d; border-radius: 6px; color: #eef1f6; background: #14161b; }
  #amqInfo .ai-genre { border-color: #4aa3ff; color: #4aa3ff; }
  #amqInfo .ai-tagline { font-size: 12px; color: #9aa4b2; line-height: 1.45; margin-top: 8px; }
  #amqInfo .ai-answers { border-top: 1px solid #2c323d; padding-top: 10px; display: flex; flex-direction: column; gap: 4px; }
  #amqInfo .ai-row { display: grid; grid-template-columns: minmax(0, 1fr) 18px auto; grid-template-areas: "who res time" "ans ans ans";
    column-gap: 8px; row-gap: 2px; align-items: center; padding: 6px 8px; border-radius: 6px; }
  #amqInfo .ai-row.self { background: #14161b; }
  #amqInfo .ai-who { grid-area: who; font-size: 12px; color: #9aa4b2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #amqInfo .ai-ans { grid-area: ans; font-size: 13px; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 3;
    -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
  #amqInfo .ai-res { grid-area: res; font-weight: 700; text-align: center; }
  #amqInfo .ai-res.ok { color: #3ecf6e; }
  #amqInfo .ai-res.bad { color: #ff7b7b; }
  #amqInfo .ai-time { grid-area: time; white-space: nowrap; color: #c3cad4; font-size: 15px; font-weight: 600; text-align: right; }

  /* pasek graczy nad dolnym paskiem (nasz własny element #amqPlayers) */
  #amqPlayers { display: none; }
  body:has(#quizPage:not(.hidden)) #amqPlayers { display: flex; position: fixed; left: 0; right: 0; bottom: 56px; height: 64px;
    gap: 6px; padding: 6px 12px; box-sizing: border-box; overflow-x: auto; z-index: 40; }
  #amqPlayers .amqChip { flex: 1 0 132px; max-width: 190px; min-width: 0; background: #1f232b; border: 1px solid #2c323d;
    border-radius: 8px; padding: 4px 8px 4px 6px; display: flex; flex-direction: row; align-items: center; gap: 8px; color: #eef1f6; }
  #amqPlayers .amqChip.self { border-color: #4aa3ff; }
  #amqPlayers .amqChipAv { width: 30px; height: 30px; flex: none; border-radius: 50%; object-fit: cover; object-position: top center;
    background: #2c323d; border: 2px solid #2c323d; box-sizing: border-box; }
  #amqPlayers .amqChipTxt { min-width: 0; display: flex; flex-direction: column; }
  #amqPlayers .amqChipName { font-size: 12px; color: #9aa4b2; display: flex; justify-content: space-between; gap: 4px; }
  #amqPlayers .amqChipName .nm { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #amqPlayers .amqChipList { flex: none; font-size: 13px; line-height: 1.1; }
  #amqPlayers .owner .amqChipList { color: #4aa3ff; font-weight: 700; }
  #amqPlayers .amqChipScore { font-size: 20px; font-weight: 700; line-height: 1.1; }
  #amqPlayers .amqChipLvl { font-size: 11px; font-weight: 400; color: #9aa4b2; margin-left: 6px; }
  #amqPlayers .st-think .amqChipAv { border-color: #4aa3ff; }
  #amqPlayers .st-correct .amqChipAv { border-color: #3ecf6e; }
  #amqPlayers .st-correct .amqChipScore::after { content: " ✓"; font-size: 14px; color: #3ecf6e; }
  #amqPlayers .st-wrong .amqChipAv { border-color: #ff7b7b; }
  #amqPlayers .st-wrong .amqChipScore::after { content: " ✗"; font-size: 14px; color: #ff7b7b; }
}`.replaceAll('__Q__', Q).replaceAll('__M__', M).replaceAll('__L__', L).replace('__QUESTS__', HIDE_DAILY_QUESTS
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
  const avatarByName = {};
  const levelByName = {};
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
    // avatary zbieramy w lobby (img.avatarImage przy nicku); stan z klasy zewnętrznego elementu avatara w grze
    document.querySelectorAll('.lobbyAvatar').forEach(card => {
      const nm = (card.querySelector('.lobbyAvatarNameContainer h2')?.textContent || '').trim();
      const src = card.querySelector('img.avatarImage')?.getAttribute('src');
      if (nm && src) avatarByName[nm] = src;
      const lv = (card.querySelector('.lobbyAvatarLevelContainer h3')?.textContent || '').trim();
      if (nm && lv) levelByName[nm] = lv;
    });
    const stateByName = {};
    document.querySelectorAll('#qpAvatarRowAvatarContainer .qpAvatarContainerOuter').forEach(o => {
      const nm = (o.querySelector('.qpAvatarName')?.textContent || '').trim();
      if (!nm) return;
      const c = o.classList;
      stateByName[nm] = c.contains('correct') ? 'correct' : (c.contains('wrong') || c.contains('incorrect')) ? 'wrong' : c.contains('think') ? 'think' : 'wait';
    });
    items.forEach(p => { p.img = avatarByName[p.name] || ''; p.state = stateByName[p.name] || ''; p.lvl = levelByName[p.name] || ''; p.list = listSeen ? (listCount[p.name] ?? 0) : null; p.owner = listOwners.has(p.name); });
    const key = JSON.stringify(items);
    if (strip.dataset.k === key) return;
    strip.dataset.k = key;
    strip.textContent = '';
    items.forEach(p => {
      const chip = document.createElement('div'); chip.className = 'amqChip' + (p.self ? ' self' : '') + (p.state ? ' st-' + p.state : '') + (p.owner ? ' owner' : '');
      if (p.img) { const im = document.createElement('img'); im.className = 'amqChipAv'; im.alt = ''; im.src = p.img; chip.appendChild(im); }
      const box = document.createElement('div'); box.className = 'amqChipTxt';
      const n = document.createElement('span'); n.className = 'amqChipName';
      const nmTxt = document.createElement('span'); nmTxt.className = 'nm'; nmTxt.textContent = p.rank + '. ' + p.name; n.appendChild(nmTxt);
      if (p.list != null) { const ls = document.createElement('span'); ls.className = 'amqChipList'; ls.textContent = '♪' + p.list; n.appendChild(ls); }
      const sc = document.createElement('span'); sc.className = 'amqChipScore'; sc.textContent = p.score;
      if (p.lvl) { const lv = document.createElement('span'); lv.className = 'amqChipLvl'; lv.textContent = 'Lv ' + p.lvl; sc.appendChild(lv); }
      box.append(n, sc); chip.appendChild(box); strip.appendChild(chip);
    });
  }, 500);

  // 2d) własny przycisk Skip: klika oryginalny #qpVideoVoteSkip i pokazuje licznik głosów
  const skipBtn = document.createElement('button');
  skipBtn.id = 'amqSkip';
  skipBtn.innerHTML = '<span class="t">Skip</span><span class="v"></span>';
  let skipVoted = false;
  let lastSkipClick = 0;
  let seenVotes = false;   // czy po naszym kliknięciu licznik AMQ w ogóle pokazał głos (>0)
  // AMQ ma dwa skipy: przy odpowiedzi (#qpInput...) w fazie zgadywania i przy wideo (#qpVideo...) po niej; bierzemy ten, który nie ma .hide
  const activeSkip = () => {
    const pick = (box, btn, state) => { const c = document.querySelector(box); return c && !c.classList.contains('hide') ? { btn, state } : null; };
    return pick('#qpInputSkipContainer', '#qpInputVoteSkip', '#qpInputVoteState')
        || pick('#qpVideoSkipContainer', '#qpVideoVoteSkip', '#qpVideoVoteState');
  };
  const stateText = () => { const a = activeSkip(); return a ? (document.querySelector(a.state)?.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  const votesNow = () => {
    const t = stateText();
    const m = /(\d+)\s*\/\s*(\d+)/.exec(t);
    return m ? +m[1] : 0;
  };
  const paintSkip = () => {
    skipBtn.classList.toggle('voted', skipVoted);
    const t = skipBtn.querySelector('.t');
    const label = skipVoted ? '✓ Voted skip' : 'Skip';
    if (t.textContent !== label) t.textContent = label;
  };
  const skipReset = () => { skipVoted = false; paintSkip(); };
  skipBtn.addEventListener('click', () => {
    const before = votesNow();
    lastSkipClick = Date.now();
    const a = activeSkip();
    if (a) document.querySelector(a.btn)?.click();
    // głos potwierdzamy zmianą licznika AMQ: wzrost = zagłosowano, spadek = cofnięto, bez zmiany = bez zmiany stanu
    skipVoted = !skipVoted;   // od razu pokazujemy zmianę (zielony / zwykły), potem korygujemy licznikiem
    seenVotes = false;
    paintSkip();
    setTimeout(() => {
      const now = votesNow();
      if (now > before) { skipVoted = true; seenVotes = true; } else if (now < before) skipVoted = false;
      paintSkip();
    }, 500);
  });
  onReady(() => document.body.appendChild(skipBtn));
  setInterval(() => {
    const on = !!(activeSkip() && document.querySelector('#quizPage:not(.hidden)'));
    skipBtn.classList.toggle('show', on);
    if (on) {
      const v = stateText();
      const el = skipBtn.querySelector('.v');
      if (el.textContent !== v) el.textContent = v;
    }
    // licznik AMQ pokazuje zero głosów, a my świecimy na zielono = stan się rozjechał (np. faza się zmieniła), wracamy do "Skip"
    if (votesNow() > 0) seenVotes = true;
    if (skipVoted && seenVotes && votesNow() === 0 && Date.now() - lastSkipClick > 1500) skipVoted = false;
    paintSkip();
  }, 300);

  // 2e) faza zgadywania = widoczna zasłona tytułu AMQ; klasa na <html> steruje chowaniem poprzedniego tytułu
  setInterval(() => {
    const h = document.querySelector('#qpAnimeNameHider');
    document.documentElement.classList.toggle('amq-guessing', !!(h && h.getClientRects().length > 0));
  }, 250);

  // 3) druga nazwa anime pod główną (dane z gniazda)
  const waitFor = (cond, cb) => { const t = setInterval(() => { if (cond()) { clearInterval(t); cb(); } }, 500); };
  // 2g) poziom i XP: poziom z .levelText, ułamek paska z przesunięcia #xpBarInner (AMQ wypełnia pasek transformacją)
  const lvBox = document.createElement('div');
  lvBox.id = 'amqLevel';
  lvBox.innerHTML = '<span class="lv"></span><span class="xpbar"><span class="xpfill"></span></span>';
  onReady(() => document.body.appendChild(lvBox));
  setInterval(() => {
    const bar = document.querySelector('#footerMenuBar');
    const lvl = (document.querySelector('#xpLevelContainer .levelText')?.textContent || '').trim();
    lvBox.classList.toggle('show', !!(bar && bar.getClientRects().length > 0 && lvl));
    if (!lvBox.classList.contains('show')) return;
    const inner = document.querySelector('#xpBarInner');
    let pct = 0;
    if (inner && inner.offsetWidth > 0) {
      try { pct = Math.max(0, Math.min(1, 1 + new DOMMatrix(getComputedStyle(inner).transform).m41 / inner.offsetWidth)); } catch (e) { /* zostaje 0 */ }
    }
    lvBox.querySelector('.lv').textContent = 'Lv ' + lvl;
    lvBox.querySelector('.xpfill').style.width = Math.round(pct * 100) + '%';
  }, 500);

  // 2f) czas odpowiedzi graczy: "player answered" (na żywo), "answer results" (wartość końcowa); id -> nick z "Game Starting"
  const idName = {};
  const answerTime = {};
  const listCount = {};          // ile piosenek z czyjej listy (pole listNumber z "answer results")
  const listOwners = new Set();  // czyje listy dały bieżącą piosenkę
  let listSeen = false;          // czy w tej grze w ogóle liczą się listy
  waitFor(() => typeof Listener !== 'undefined', () => {
    new Listener('Game Starting', d => {
      (d.players || []).forEach(p => { idName[p.gamePlayerId] = p.name; if (p.level != null) levelByName[p.name] = p.level; });
      Object.keys(listCount).forEach(k => delete listCount[k]); listOwners.clear(); listSeen = false;
    }).bindListener();
    new Listener('play next song', () => { Object.keys(answerTime).forEach(k => delete answerTime[k]); listOwners.clear(); }).bindListener();
    new Listener('player answered', d => {
      (d || []).forEach(a => (a.gamePlayerIds || []).forEach(id => { const n = idName[id]; if (n) answerTime[n] = a.answerTime; }));
    }).bindListener();
    new Listener('answer results', d => {
      (d.players || []).forEach(p => { const n = idName[p.gamePlayerId]; if (n && p.answerTimeing != null) answerTime[n] = p.answerTimeing; });
    }).bindListener();
  });

  // 2h) karta z informacjami o piosence i anime po wyniku rundy (dane: "answer results" -> songInfo)
  const infoBox = document.createElement('div');
  infoBox.id = 'amqInfo';
  onReady(() => document.body.appendChild(infoBox));
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const SONG_TYPE = { 1: 'Opening', 2: 'Ending', 3: 'Insert Song' };
  const answerText = {};
  const renderInfo = (si, players, owners) => {
    infoBox.textContent = '';
    const song = mk('div', 'ai-song');
    song.append(mk('div', 'ai-title', si.songName || '—'));
    const kind = (SONG_TYPE[si.type] || '') + (si.type !== 3 && si.typeNumber ? ' ' + si.typeNumber : '');
    song.append(mk('div', 'ai-sub', [si.artist, kind].filter(Boolean).join(' · ')));
    const comp = si.composerInfo && si.composerInfo.name, arr = si.arrangerInfo && si.arrangerInfo.name;
    const people = [];
    if (comp && comp !== si.artist) people.push('Kompozytor: ' + comp);
    if (arr && arr !== si.artist && arr !== comp) people.push('Aranżer: ' + arr);
    if (people.length) song.append(mk('div', 'ai-meta', people.join(' · ')));
    if (owners && owners.length) song.append(mk('div', 'ai-meta', 'Z listy: ' + owners.join(', ')));
    const anime = mk('div', 'ai-anime');
    const nm = si.animeNames || {};
    anime.append(mk('div', 'ai-title', nm.english || nm.romaji || ''));
    if (nm.romaji && nm.romaji !== nm.english) anime.append(mk('div', 'ai-sub', nm.romaji));
    const season = si.vintage && si.vintage.key ? si.vintage.key.split('.').pop() : '';
    const year = si.vintage && si.vintage.data ? si.vintage.data.year : '';
    const chips = mk('div', 'ai-chips');
    const cap = t => (t ? String(t).charAt(0).toUpperCase() + String(t).slice(1) : t);
    [cap(si.animeType), season ? season.charAt(0).toUpperCase() + season.slice(1) + ' ' + year : '', si.animeScore ? 'Ocena ' + si.animeScore : '']
      .filter(Boolean).forEach(t => chips.append(mk('span', 'ai-chip', t)));
    anime.append(chips);
    // gatunki i tagi: szukamy pól kończących się na genre(s)/tag(s) (dokładne nazwy pól do potwierdzenia na żywo)
    const listOf = re => {
      const k = Object.keys(si).find(x => re.test(x) && Array.isArray(si[x]));
      return k ? si[k].map(x => (typeof x === 'string' ? x : (x && (x.name || x.tagName || x.genre)) || '')).filter(Boolean) : [];
    };
    const genres = listOf(/genres?$/i), tags = listOf(/tags?$/i);
    if (genres.length) { const g = mk('div', 'ai-chips'); genres.forEach(t => g.append(mk('span', 'ai-chip ai-genre', t))); anime.append(g); }
    if (tags.length) anime.append(mk('div', 'ai-tagline', tags.slice(0, 20).join(', ')));
    infoBox.append(song, anime);
    // kto jak odpowiedział (odpowiedzi z "player answers", wynik i czas z "answer results")
    if (players && players.length) {
      const me = (document.querySelector('#qpStandingContainer .qpsPlayerName.self')?.textContent || '').trim();
      const box = mk('div', 'ai-answers');
      players.forEach(p => {
        const name = idName[p.gamePlayerId] || ('#' + p.gamePlayerId);
        const row = mk('div', 'ai-row' + (name === me ? ' self' : ''));
        row.append(mk('span', 'ai-who', name), mk('span', 'ai-ans', answerText[name] || '—'),
          mk('span', 'ai-res ' + (p.correct ? 'ok' : 'bad'), p.correct ? '✓' : '✗'),
          mk('span', 'ai-time', [p.answerTimeing != null ? Number(p.answerTimeing).toFixed(2) + 's' : '', listSeen ? '♪' + (listCount[name] ?? 0) : ''].filter(Boolean).join(' · ')));
        box.append(row);
      });
      infoBox.append(box);
    }
  };
  waitFor(() => typeof Listener !== 'undefined', () => {
    new Listener('answer results', d => {
      if (d && d.songInfo) {
        const owners = [];
        (d.players || []).forEach(p => {
          const n = idName[p.gamePlayerId]; if (!n) return;
          if (p.level != null) levelByName[n] = p.level;
          const cur = p.listNumber || 0;
          if (cur > (listCount[n] || 0)) { owners.push(n); listOwners.add(n); }
          listCount[n] = cur; if (cur > 0) listSeen = true;
        });
        renderInfo(d.songInfo, d.players || [], owners);
        document.documentElement.classList.add('amq-results');
      }
      skipReset();
    }).bindListener();
    new Listener('guess phase over', () => skipReset()).bindListener();
    new Listener('player answers', d => {
      ((d && d.answers) || []).forEach(a => { const n = idName[a.gamePlayerId]; if (n) answerText[n] = a.answer || ''; });
    }).bindListener();
    ['play next song', 'Game Starting'].forEach(ev =>
      new Listener(ev, () => { document.documentElement.classList.remove('amq-results'); Object.keys(answerText).forEach(k => delete answerText[k]); skipReset(); }).bindListener());
  });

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
    // opcje ABCD z obiema nazwami przychodzą w "play next song" (tryb zwykły) lub "quiz boss multiple choice"
    const onNames = d => {
      if (!d || !d.multipleChoiceNames) return;
      document.querySelectorAll('.amqSubName').forEach(e => e.remove());
      document.querySelectorAll('[data-dual]').forEach(e => delete e.dataset.dual);
      names = d.multipleChoiceNames;
      [0, 100, 300, 800, 1500].forEach(ms => setTimeout(apply, ms));
    };
    new Listener('play next song', onNames).bindListener();
    new Listener('quiz boss multiple choice', onNames).bindListener();
    // nowa gra / koniec gry: drugie nazwy z poprzedniej gry nie mogą wisieć, gdy ładuje się pierwsza piosenka
    ['Game Starting', 'quiz ready', 'quiz over'].forEach(ev => new Listener(ev, () => {
      names = [];
      document.querySelectorAll('.amqSubName').forEach(e => e.remove());
      document.querySelectorAll('[data-dual]').forEach(e => delete e.dataset.dual);
    }).bindListener());
  });
})();