(function () {
  'use strict';

  /* ========================================================================
     1. SAFE STORAGE & MYWORKTIME THEME/LANGUAGE SYNC
     - Liest/schreibt direkt in myworktime_v1 (App-State), damit Theme und
       Sprache zwischen index.html und info.html synchron bleiben.
     ======================================================================== */
  var APP_STATE_KEY = 'myworktime_v1';
  var PREF_KEY_NEW = 'myworktime_info_prefs';
  var PREF_KEY_OLD = 'workdesk_info_prefs';

  var ICO_SUN = '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  var ICO_MOON = '<svg class="ico" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) {}
  }

  function loadInitialPrefs() {
    var lang = 'de';
    var theme = 'light';
    var appHasLang = false;
    var appHasTheme = false;

    /* 1. Haupt-State der App (bevorzugt) */
    var stateKeys = [APP_STATE_KEY, 'myworktime_state', 'myworktime_data'];
    for (var i = 0; i < stateKeys.length; i++) {
      try {
        var raw = safeGet(stateKeys[i]);
        if (raw) {
          var obj = JSON.parse(raw);
          var s = (obj && obj.settings) ? obj.settings : obj;
          if (s && (s.lang === 'de' || s.lang === 'en')) {
            lang = s.lang;
            appHasLang = true;
          }
          if (s && (s.theme === 'light' || s.theme === 'dark')) {
            theme = s.theme;
            appHasTheme = true;
          }
          if (i === 0) break; /* nur beim ersten Treffer aussteigen */
        }
      } catch (e) {}
    }

    /* 2. Info-Prefs nur als Fallback, wenn Haupt-State nichts liefert */
    var prefKeys = [PREF_KEY_NEW, PREF_KEY_OLD];
    for (var j = 0; j < prefKeys.length; j++) {
      try {
        var pRaw = safeGet(prefKeys[j]);
        if (pRaw) {
          var p = JSON.parse(pRaw);
          if (!appHasLang && p && (p.lang === 'de' || p.lang === 'en')) lang = p.lang;
          if (!appHasTheme && p && (p.theme === 'light' || p.theme === 'dark')) theme = p.theme;
          break;
        }
      } catch (e) {}
    }

    return { lang: lang, theme: theme };
  }

  var state = loadInitialPrefs();
  var isContactShown = false;
  var copyResetTimer = null;

  function updateMainAppState(patch) {
    try {
      var raw = safeGet(APP_STATE_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return;
      if (!obj.settings) obj.settings = {};
      for (var k in patch) {
        if (Object.prototype.hasOwnProperty.call(patch, k)) obj.settings[k] = patch[k];
      }
      safeSet(APP_STATE_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  function savePrefs() {
    var payload = JSON.stringify({ lang: state.lang, theme: state.theme });
    safeSet(PREF_KEY_NEW, payload);
    safeSet(PREF_KEY_OLD, payload);
    safeSet('myworktime_lang', state.lang);
    safeSet('myworktime_theme', state.theme);
    updateMainAppState({ lang: state.lang, theme: state.theme });
  }

  /* Live-Sync, wenn die App in einem anderen Tab Theme/Sprache ändert */
  window.addEventListener('storage', function (ev) {
    if (ev.key !== APP_STATE_KEY || !ev.newValue) return;
    try {
      var obj = JSON.parse(ev.newValue);
      var s = obj && obj.settings;
      if (!s) return;
      var changed = false;
      if ((s.lang === 'de' || s.lang === 'en') && s.lang !== state.lang) {
        state.lang = s.lang; changed = true;
      }
      if ((s.theme === 'light' || s.theme === 'dark') && s.theme !== state.theme) {
        state.theme = s.theme; changed = true;
      }
      if (changed) {
        applyTheme();
        applyLanguage();
      }
    } catch (e) {}
  });

  /* ========================================================================
     2. APPLE TOUCH ICON (icon.png bevorzugt, Canvas-Fallback wie in App)
     ======================================================================== */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderAppleTouchFallback() {
    try {
      var size = 180;
      var c = document.createElement('canvas');
      c.width = size; c.height = size;
      var ctx = c.getContext('2d');
      if (!ctx) return;

      /* Blauer Verlauf (voller Quadrat – iOS maskiert selbst) */
      var bg = ctx.createLinearGradient(0, 0, size, size);
      bg.addColorStop(0, '#7b8fb3');
      bg.addColorStop(1, '#4a587a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      /* Weißes Ziffernblatt */
      var cx = size / 2, cy = size / 2, rad = size * 0.34;
      ctx.save();
      ctx.shadowColor = 'rgba(15,23,42,0.25)';
      ctx.shadowBlur = size * 0.05;
      ctx.shadowOffsetY = size * 0.025;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();

      /* Ticks */
      ctx.fillStyle = '#4a587a';
      var tw = size * 0.038, th = size * 0.065;
      rr(ctx, cx - tw / 2, cy - rad + size * 0.06, tw, th, tw / 2); ctx.fill();
      rr(ctx, cx + rad - size * 0.125, cy - tw / 2, th, tw, tw / 2); ctx.fill();
      rr(ctx, cx - tw / 2, cy + rad - size * 0.06 - th, tw, th, tw / 2); ctx.fill();
      rr(ctx, cx - rad + size * 0.06, cy - tw / 2, th, tw, tw / 2); ctx.fill();

      /* Zeiger (10:10) */
      ctx.strokeStyle = '#4a587a';
      ctx.lineWidth = size * 0.052;
      ctx.lineCap = 'round';
      var a1 = -Math.PI * 0.75;
      var a2 = -Math.PI * 0.25;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * rad * 0.48, cy + Math.sin(a1) * rad * 0.48);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a2) * rad * 0.58, cy + Math.sin(a2) * rad * 0.58);
      ctx.stroke();

      /* Mittelpunkt */
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.052, 0, Math.PI * 2);
      ctx.fillStyle = '#4a587a';
      ctx.fill();

      /* Grüner Fortschrittsbogen (12 → 2 Uhr) */
      ctx.strokeStyle = '#7b8fb3';
      ctx.lineWidth = size * 0.032;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI / 3);
      ctx.stroke();

      /* Häkchen-Badge am Bogenende */
      var ang = -Math.PI / 2 + Math.PI / 3;
      var bx = cx + Math.cos(ang) * rad;
      var by = cy + Math.sin(ang) * rad;
      ctx.beginPath();
      ctx.arc(bx, by, size * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#7b8fb3';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size * 0.022;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - size * 0.025, by);
      ctx.lineTo(bx - size * 0.006, by + size * 0.018);
      ctx.lineTo(bx + size * 0.028, by - size * 0.018);
      ctx.stroke();

      var link = document.getElementById('app-apple-icon');
      if (link) link.setAttribute('href', c.toDataURL('image/png'));
    } catch (e) {}
  }

  function setupAppleTouchIcon() {
    var link = document.getElementById('app-apple-icon');
    if (!link) return;
    /* icon-180.png vorhanden? Dann nutzen. Sonst Canvas-Fallback. */
    var probe = new Image();
    probe.onerror = renderAppleTouchFallback;
    probe.src = 'icon-180.png';
  }

  /* ========================================================================
     3. CONTACT HELPER
     ======================================================================== */
  var _cA = [53, 73, 29, 236, 206, 246, 220, 199, 181, 187, 189, 135, 157];
  var _cB = [88, 60, 50, 68, 20, 231, 244, 203, 216, 177, 141, 145, 110];
  var _cS = [33, 48, 63, 55, 20, 10, 80];

  function resolveContact() {
    var ev = [];
    var od = [];
    for (var i = 0; i < _cA.length; i++) {
      ev.unshift(_cA[i] ^ ((0x5a + i * 13) & 0xff));
    }
    for (var j = 0; j < _cB.length; j++) {
      od.push(_cB[j] ^ ((0x37 + j * 17) & 0xff));
    }
    var out = '';
    var total = ev.length + od.length;
    for (var k = 0; k < total; k++) {
      out += String.fromCharCode(k % 2 === 0 ? ev[k >> 1] : od[k >> 1]);
    }
    return out;
  }

  function resolveScheme() {
    var s = '';
    for (var i = 0; i < _cS.length; i++) {
      s += String.fromCharCode(_cS[i] ^ ((0x4c + i * 5) & 0xff));
    }
    return s;
  }

  async function copyToClipboard(text) {
    var clipboardError = null;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (e) {
        clipboardError = e;
      }
    }

    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      if (!document.execCommand('copy')) throw clipboardError || new Error('Clipboard copy was rejected');
    } finally {
      document.body.removeChild(ta);
    }
  }

  /* ========================================================================
     4. BILINGUAL TRANSLATIONS (DE / EN)
     ======================================================================== */
  var I18N = {
    de: {
      pageTitle: 'Info',
      brandSub: 'Lokal & Privat',
      brandLabel: 'myWorkTime – Start',
      themeToggle: 'Design wechseln',
      langToggle: 'Sprache wechseln',
      backToApp: 'Zurück zur App',
      navOverview: 'Übersicht',
      navGuide: 'Anleitung',
      navPrivacy: 'Datenschutz',
      navLegal: 'Impressum',
      navContact: 'Kontakt',
      localBadge: '100 % Lokal',
      heroTitle: 'Deine Daten gehören ausschließlich dir.',
      heroDesc: 'Alle Eingaben in myWorkTime werden ausschließlich lokal auf deinem Gerät gespeichert. Es gibt keine Cloud, kein Benutzerkonto, kein Tracking und keine Übermittlung an fremde Server.',
      guideTitle: 'Anleitung – So nutzt du myWorkTime',
      guideIntro: 'In wenigen Schritten startklar: Hier findest du einen kompakten Überblick über Einrichtung, tägliche Zeiterfassung, Arbeitszeitstatistik, Urlaubsplanung, Teilexporte und Updates.',
      guideStepsHead: 'Schnellstart in 3 Schritten',
      guideStep1Head: 'Einstellungen einmalig anpassen',
      guideStep1Body: 'Wähle unter „Einstellungen“ deinen Arbeitsort (16 Bundesländer, Österreich oder Schweiz) für automatische Feiertage sowie dein Netto-Tagessoll, Mindestpause, Jahresurlaub, eventuellen Resturlaub aus dem Vorjahr und Gleitzeit-Übertrag. Projektthemen und Hashtags kannst du dort ebenfalls frei bearbeiten.',
      guideStep2Head: 'Arbeitszeit erfassen (Schnellstart oder manuell)',
      guideStep2Body: 'Auf „Start“ buchst du deinen Standardtag per Schnellstart mit einem Klick für Büro oder Homeoffice (inkl. Pause). Unter „Zeiten“ erfasst du einzelne oder mehrere Blöcke pro Tag – auch nachträglich oder vorausschauend. Die Mindestpause wird standardmäßig automatisch pro Arbeitstag abgezogen; Wochenenden, Feiertage, Urlaubs- und Krankheitstage fließen nicht in die Gleitzeit ein.',
      guideStep3Head: 'Regelmäßig JSON-Backup oder Teilexport sichern',
      guideStep3Body: 'Da alle Daten ausschließlich lokal im Browser liegen, sichere sie regelmäßig unter „Einstellungen → Backup“. Zusätzlich stehen unter „Teilexport“ gezielte Sicherungen nur für Einstellungen oder nur für unerledigte Memos, Aufgaben & anstehende Termine bereit – beim Wieder-Einlesen bleiben alle übrigen Daten erhalten. Für Excel oder Stundenzettel gibt es außerdem CSV-Export (Monat) und CSV-Export (Alle).',
      guideModulesHead: 'Alle Bereiche im Überblick',
      guideMod1Head: 'Start (Dashboard)',
      guideMod1Body: 'Zeigt auf einen Blick dein aktuelles Gleitzeitkonto (wird beim Jahreswechsel automatisch fortgeführt), Tages- und Wochenstunden im Diagramm, Resturlaub inkl. Vorjahres-Resturlaub, heutige Einträge und offene Aufgaben.',
      guideMod2Head: 'Zeiten (Büro & Homeoffice)',
      guideMod2Body: 'Wähle Datum, Modus (Büro oder Homeoffice), Start, Ende, Pause und Projektthema. Die konfigurierte Mindestpause wird täglich automatisch berücksichtigt; Wochenenden, gesetzliche & zusätzliche Feiertage sowie Urlaubs- und Krankheitstage werden gesperrt und nicht in die Gleitzeit gerechnet. Für Homeoffice greift deine Tagesobergrenze.',
      guideMod3Head: 'Arbeitszeitstatistik',
      guideMod3Body: 'Erreichbar über das Balken-Icon oben in der Kopfzeile oder den Button „Statistik“ unter „Zeiten“. Zeigt für Monat, Jahr oder Gesamtzeitraum: Soll- vs. Istzeit, Gleitzeitverlauf, Überstunden pro Woche, Ø Arbeitsbeginn & Feierabend, Homeoffice-Anteil, Projektverteilung sowie Urlaubs- und Krankheitstage.',
      guideMod4Head: 'Abwesend (Urlaub, Resturlaub & Krank)',
      guideMod4Body: 'Mit dem Jahresumschalter planst du für beliebige Jahre. Der Jahresurlaub startet jedes Jahr neu; Resturlaub aus dem Vorjahr wird getrennt gebucht und nicht vom neuen Urlaub abgezogen. Feiertage, Wochenenden und (auch nachträglich erfasste) Krankheitstage im Urlaub kosten keinen Urlaubstag.',
      guideMod5Head: 'Kalender (Tag, Woche, Monat)',
      guideMod5Body: 'Vereint Arbeitszeiten (ein-/ausblendbar), Termine mit Meeting-Link, fällige Aufgaben, Erinnerungen, Abwesenheiten sowie gesetzliche und zusätzliche Feiertage. Tippe auf einen Tag für alle Details.',
      guideMod6Head: 'Aufgaben & Erinnerungen (Memo)',
      guideMod6Body: 'Organisiere Aufgaben als Liste oder Kanban-Board mit Prioritäten, Suche und Hashtag-Filter. Optional verknüpfst du direkt eine Erinnerung mit Uhrzeit – sie erscheint gemeinsam mit der Aufgabe im Kalender und kann per Browser-Benachrichtigung erinnern.',
      guideMod7Head: 'Backup, Teilexport & CSV',
      guideMod7Body: 'Erstelle Voll-Backups (JSON oder Zwischenablage) inkl. Anzeige der lokalen Speichernutzung und automatischer Warnung, falls ein Speichervorgang fehlschlägt. Mit „Teilexport“ sicherst du nur Einstellungen oder nur unerledigte Memos, Aufgaben & anstehende Termine und spielst sie über „Backup laden“ gezielt wieder ein. Zusätzlich: CSV-Export (Monat / Alle) & CSV-Import.',
      guideMod8Head: 'Einstellungen, Updates & Selbsttest',
      guideMod8Body: 'Verwalte individuelle Feiertage, Projektthemen, Hashtags, Beispieldaten (zum risikofreien Testen) und den integrierten Selbsttest. Unter „App aktualisieren“ lädst du die neueste Version frisch und leerst nur den Programm-Cache – deine gespeicherten Daten bleiben dabei unangetastet.',
      guidePwaHead: 'Tipp – Als App installieren & aktuell halten (PWA):',
      guidePwaBody: 'Unter iOS Safari über „Teilen → Zum Home-Bildschirm“ oder in Chrome/Edge über das Installations-Symbol in der Adressleiste lässt sich myWorkTime wie eine eigene App installieren und komplett offline nutzen. Neue Versionen meldet ein Hinweis-Banner; auf iOS kannst du Updates zusätzlich jederzeit über „Einstellungen → App aktualisieren“ erzwingen, ohne deine Daten zu verlieren.',
      privacyTitle: 'Datenschutz & Lokale Datenspeicherung',
      privacyIntro: 'myWorkTime wurde nach dem Prinzip der Datensparsamkeit entwickelt und funktioniert vollständig offline im Browser.',
      priv1Head: 'Lokaler Browserspeicher (localStorage):',
      priv1Body: 'Arbeitszeiten, Gleitzeit, Termine, Aufgaben, Erinnerungen, Hashtags, Urlaubs- und Krankheitstage sowie Einstellungen verbleiben strikt im lokalen Speicher deines Browsers bzw. Endgeräts.',
      priv2Head: 'Keine Server-Übertragung & kein Tracking:',
      priv2Body: 'Die App verwendet keine Analyse-Tools, keine Werbe-Cookies, keine externen Schriftarten und keine nachgeladenen Drittanbieter-Skripte.',
      priv3Head: 'Volle Datenkontrolle:',
      priv3Body: 'Du kannst deine Daten jederzeit direkt in der App als JSON-Backup oder CSV exportieren bzw. importieren oder durch das Löschen der Browser- bzw. App-Daten vollständig entfernen.',
      priv4Head: 'Backup & Speicherdauer:',
      priv4Body: 'Mobile Browser (insbesondere iOS Safari) können lokale Daten nach längerer Inaktivität löschen. Die App zeigt daher den Zeitpunkt des letzten Backups an und erinnert an regelmäßige JSON-Backups.',
      priv5Head: 'Hinweis bei Web-Hosting (z. B. GitHub Pages / Netlify):',
      priv5Body: 'Wird die App nicht als lokale Datei, sondern über einen statischen Webhost aufgerufen, verarbeitet der jeweilige Anbieter ggf. technisch notwendige Verbindungsdaten (z. B. IP-Adresse in Server-Logs). Deine eigentlichen App-Daten verlassen dein Gerät dennoch niemals.',
      legalTitle: 'Über die App & Rechtliche Hinweise (Impressum)',
      aboutHead: 'Über myWorkTime',
      aboutBody: 'myWorkTime ist ein privates, nicht-kommerzielles lokales Web-Werkzeug und eine installierbare PWA zur persönlichen Arbeitszeiterfassung (Büro/Homeoffice, Pausen- und Gleitzeitkonto, Schnellstart, Arbeitszeitstatistik), Termin- und Aufgabenverwaltung, Erinnerungen, gemeinsamen Hashtags sowie Urlaubs- und Abwesenheitsplanung inklusive gesetzlicher Feiertage für alle 16 Bundesländer sowie Österreich und die Schweiz.',
      impressumHead: 'Angaben gemäß § 5 DDG',
      impressumBody: 'Dies ist ein privates, nicht-geschäftsmäßiges Projekt ohne Gewinnerzielungsabsicht. Sollte die Anwendung öffentlich zu geschäftlichen oder gewerblichen Zwecken bereitgestellt werden, sind an dieser Stelle vollständige Anbieterangaben (Name und ladungsfähige Anschrift) gemäß § 5 DDG zu ergänzen.',
      disclaimerHead: 'Haftungsausschluss',
      disclaimerBody: 'Die Nutzung der App erfolgt auf eigene Verantwortung („wie besehen“, ohne Gewährleistung). Es wird keine Garantie für die dauerhafte Verfügbarkeit lokal gespeicherter Daten übernommen – regelmäßige JSON-Backups werden ausdrücklich empfohlen. Ebenso ersetzt die App keine arbeitsrechtliche Prüfung (z. B. Arbeitszeitgesetz, Pausenregelungen oder verbindliche Feiertagsberechnungen); für offizielle Nachweise bleiben die Nutzer selbst verantwortlich.',
      contactTitle: 'Kontakt',
      contactNotice: 'Bei Fragen, Feedback oder Hinweisen zur App erreichst du mich per E-Mail. Zum Schutz vor automatisiertem Spam wird die E-Mail-Adresse erst nach einem Klick angezeigt.',
      revealBtn: 'E-Mail-Adresse anzeigen',
      sendEmailBtn: 'E-Mail schreiben',
      copyBtn: 'Kopieren',
      copiedBtn: 'Kopiert!',
      copyFail: 'Kopieren fehlgeschlagen',
      hideBtn: 'Ausblenden',
      footerNote: 'myWorkTime · Lokal & ohne Tracking · 2026'
    },
    en: {
      pageTitle: 'Info & Legal',
      brandSub: 'Local & Private',
      brandLabel: 'myWorkTime – Dashboard',
      themeToggle: 'Toggle theme',
      langToggle: 'Switch language',
      backToApp: 'Back to App',
      navOverview: 'Overview',
      navGuide: 'Guide',
      navPrivacy: 'Privacy',
      navLegal: 'Legal',
      navContact: 'Contact',
      localBadge: '100% Local',
      heroTitle: 'Your data stays strictly on your device.',
      heroDesc: 'All myWorkTime data is stored exclusively locally on your device. No cloud, no user account, no tracking, and no third-party servers.',
      guideTitle: 'Tutorial – How to Use myWorkTime',
      guideIntro: 'Up and running in minutes: here is a concise guide to initial setup, daily time tracking, work time statistics, vacation planning, partial exports, and updates.',
      guideStepsHead: 'Quick Start in 3 Steps',
      guideStep1Head: 'Configure Settings once',
      guideStep1Body: 'Open "Settings" to pick your work location (all 16 German states, Austria, or Switzerland) for automatic public holidays, plus your net daily target, minimum break, annual vacation, optional carry-over vacation from the previous year, and flextime carry-over. Project topics and hashtags can also be customized there.',
      guideStep2Head: 'Log work time (Quick Start or manual)',
      guideStep2Body: 'On "Dashboard", tap Quick Start to log your standard Office or Home Office day (including break) in one click. Under "Work Time", log single or multiple blocks per day—retroactively or in advance. Your minimum break is deducted automatically per workday; weekends, holidays, vacation, and sick days are excluded from flextime.',
      guideStep3Head: 'Export regular JSON backups or partial exports',
      guideStep3Body: 'Because all data stays strictly inside your browser, create regular backups via "Settings → Backup". Under "Partial export", you can also back up only settings or only open memos, tasks & upcoming events—restoring them via "Load backup" leaves all other data untouched. CSV export (Month) and CSV export (All) are available for spreadsheets.',
      guideModulesHead: 'App Sections at a Glance',
      guideMod1Head: 'Dashboard',
      guideMod1Body: 'Shows your flextime balance at a glance (carried over automatically into the new year), daily and weekly hours chart, remaining vacation including previous-year carry-over, today’s entries, and open tasks.',
      guideMod2Head: 'Work Time (Office & Home Office)',
      guideMod2Body: 'Pick date, mode (Office or Home Office), start, end, break, and project topic. Your configured minimum break is applied automatically each day; weekends, statutory & custom holidays, vacation, and sick days are locked and excluded from flextime. Home Office enforces your daily cap.',
      guideMod3Head: 'Work Time Statistics',
      guideMod3Body: 'Accessible via the bar-chart icon in the top header or the "Statistics" button under "Work Time". Evaluates Month, Year, or All time: target vs. actual hours, flextime trend, weekly overtime, average start & end times, Home Office share, project breakdown, and vacation/sick days.',
      guideMod4Head: 'Absences (Vacation, Carry-Over & Sick)',
      guideMod4Body: 'Use the year switcher to plan any year. Annual vacation resets cleanly every year, while carry-over vacation from the previous year is tracked separately and never deducted from the new year’s allowance. Holidays, weekends, and sick days during vacation (even added retroactively) never deduct vacation days.',
      guideMod5Head: 'Calendar (Day, Week, Month)',
      guideMod5Body: 'Combines work times (toggleable), events with meeting links, due tasks, reminders, absences, plus statutory and custom holidays. Tap any day to inspect all items.',
      guideMod6Head: 'Tasks & Reminders (Memo)',
      guideMod6Body: 'Organize tasks in List or Kanban view with priorities, search, and hashtag filters. Optionally link a timed reminder right from a task—it appears together with the task in the calendar and supports browser notifications.',
      guideMod7Head: 'Backup, Partial Export & CSV',
      guideMod7Body: 'Create full JSON backups (file or clipboard) with a local storage usage readout and automatic warnings if saving ever fails. Use "Partial export" to save only settings or only open memos, tasks & upcoming events, and re-import them safely via "Load backup". Also includes CSV export (Month / All) and CSV import.',
      guideMod8Head: 'Settings, Updates & Self-Test',
      guideMod8Body: 'Manage region-specific holidays, project topics, hashtags, sample data (for safe testing), and the built-in self-test. Under "App updates", reload the latest version and clear only the app cache—your saved data remains untouched.',
      guidePwaHead: 'Tip – Install as an App & Stay Updated (PWA):',
      guidePwaBody: 'On iOS Safari tap "Share → Add to Home Screen", or in Chrome/Edge click the install icon in the address bar to use myWorkTime like a standalone app completely offline. An update banner notifies you of new versions; on iOS you can also trigger a fresh reload anytime via "Settings → App updates" without losing your data.',
      privacyTitle: 'Privacy & Local Data Storage',
      privacyIntro: 'myWorkTime is built with privacy-by-design principles and runs completely offline in your browser.',
      priv1Head: 'Local Browser Storage (localStorage):',
      priv1Body: 'Work hours, flextime, appointments, tasks, reminders, hashtags, vacation/sick days, and settings remain strictly in your device’s local browser storage.',
      priv2Head: 'No Server Transfer & No Tracking:',
      priv2Body: 'The app uses no analytics, no advertising cookies, no external fonts, and no third-party scripts.',
      priv3Head: 'Full Data Control:',
      priv3Body: 'You can export or import your data anytime via JSON backup or CSV inside the app, or delete everything completely by clearing your browser/app data.',
      priv4Head: 'Backup & Retention:',
      priv4Body: 'Mobile browsers (especially iOS Safari) may purge local data after extended inactivity. The app therefore shows the timestamp of the last backup and reminds you to create regular JSON backups.',
      priv5Head: 'Note on Static Hosting (e.g., GitHub Pages / Netlify):',
      priv5Body: 'If accessed via a web host rather than a local file, the hosting provider may process technically necessary connection logs (e.g., IP address). Your actual app data still never leaves your device.',
      legalTitle: 'About & Legal Notice (Impressum)',
      aboutHead: 'About myWorkTime',
      aboutBody: 'myWorkTime is a private, non-commercial local web tool and installable PWA for personal work-time tracking (office/home office, break & flextime account, quick start, work time statistics), scheduling, task management, reminders, shared hashtags, and absence planning including statutory public holidays for all 16 German states as well as Austria and Switzerland.',
      impressumHead: 'Legal Status (§ 5 DDG)',
      impressumBody: 'This is a private, non-commercial project. If deployed publicly for commercial or business purposes, full provider details (name and postal address) must be added here in accordance with § 5 DDG.',
      disclaimerHead: 'Disclaimer',
      disclaimerBody: 'This software is provided "as is" without warranty of any kind. There is no guarantee for permanent local data persistence—regular JSON backups are strongly recommended. The app does not replace legal or labor-law compliance checks (e.g., German ArbZG, break rules, or official holiday calculations); users remain responsible for verifying official records.',
      contactTitle: 'Contact',
      contactNotice: 'For questions, feedback, or suggestions regarding the app, feel free to reach out via email. To protect against automated spam, the email address is only revealed after clicking.',
      revealBtn: 'Reveal Email Address',
      sendEmailBtn: 'Send Email',
      copyBtn: 'Copy',
      copiedBtn: 'Copied!',
      copyFail: 'Copy failed',
      hideBtn: 'Hide',
      footerNote: 'myWorkTime · Local & No Tracking · 2026'
    }
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.de[key] || key;
  }

  /* ========================================================================
     5. UI RENDERING & ACTIVE SECTION TRACKING
     ======================================================================== */
  function applyTheme() {
    var isDark = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
    var meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', isDark ? '#151a22' : '#4a587a');
    var btn = document.getElementById('btn-theme');
    if (btn) btn.innerHTML = isDark ? ICO_SUN : ICO_MOON;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.title = 'myWorkTime — ' + t('pageTitle');
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    var langBtn = document.getElementById('btn-lang');
    if (langBtn) {
      langBtn.textContent = state.lang.toUpperCase();
      langBtn.setAttribute('aria-label', t('langToggle'));
      langBtn.setAttribute('title', t('langToggle'));
    }
    var themeBtn = document.getElementById('btn-theme');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t('themeToggle'));
      themeBtn.setAttribute('title', t('themeToggle'));
    }
    var backHdr = document.getElementById('btn-back-header');
    if (backHdr) {
      backHdr.setAttribute('aria-label', t('backToApp'));
      backHdr.setAttribute('title', t('backToApp'));
    }
    var brandLink = document.getElementById('brand-link');
    if (brandLink) brandLink.setAttribute('aria-label', t('brandLabel'));
  }

  function renderContactState() {
    var hiddenWrap = document.getElementById('contact-hidden-wrap');
    var revealedWrap = document.getElementById('contact-revealed-wrap');
    var display = document.getElementById('contact-out');

    if (isContactShown) {
      display.textContent = resolveContact();
      hiddenWrap.classList.add('hidden');
      revealedWrap.classList.remove('hidden');
    } else {
      display.textContent = '';
      revealedWrap.classList.add('hidden');
      hiddenWrap.classList.remove('hidden');
    }
  }

  function setActiveSection(secId) {
    var links = document.querySelectorAll('[data-section]');
    for (var i = 0; i < links.length; i++) {
      var match = links[i].getAttribute('data-section') === secId;
      links[i].classList.toggle('active', match);
    }
  }

  function initScrollSpy() {
    var sections = ['overview', 'guide', 'privacy', 'legal', 'contact'];
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            setActiveSection(entries[i].target.id);
          }
        }
      }, { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 });

      for (var j = 0; j < sections.length; j++) {
        var el = document.getElementById(sections[j]);
        if (el) observer.observe(el);
      }
    } else {
      window.addEventListener('scroll', function () {
        var y = window.scrollY + 120;
        var current = 'overview';
        for (var k = 0; k < sections.length; k++) {
          var sec = document.getElementById(sections[k]);
          if (sec && sec.offsetTop <= y) current = sections[k];
        }
        setActiveSection(current);
      }, { passive: true });
    }
  }

  /* ========================================================================
     6. CENTRAL EVENT DELEGATION (ZERO INLINE ONCLICK)
     ======================================================================== */
  document.addEventListener('click', function (e) {
    var secLink = e.target.closest('a[data-section]');
    if (secLink) {
      setActiveSection(secLink.getAttribute('data-section'));
      return;
    }

    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'toggle-lang') {
      state.lang = state.lang === 'de' ? 'en' : 'de';
      savePrefs();
      applyLanguage();
      return;
    }

    if (action === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      savePrefs();
      applyTheme();
      return;
    }

    if (action === 'c-show') {
      if (!e.isTrusted) return;
      isContactShown = true;
      renderContactState();
      return;
    }

    if (action === 'c-hide') {
      isContactShown = false;
      renderContactState();
      return;
    }

    if (action === 'c-open') {
      if (!e.isTrusted || !isContactShown) return;
      window.location.href = resolveScheme() + resolveContact();
      return;
    }

    if (action === 'c-copy') {
      if (!e.isTrusted || !isContactShown) return;
      var btn = document.getElementById('btn-c-copy');
      copyToClipboard(resolveContact()).then(function () {
        if (btn) btn.textContent = t('copiedBtn');
      }).catch(function (error) {
        console.error('Clipboard copy failed:', error);
        if (btn) btn.textContent = t('copyFail');
      }).then(function () {
        if (copyResetTimer) clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(function () {
          if (btn) btn.textContent = t('copyBtn');
        }, 2000);
      });
      return;
    }
  });

  /* ========================================================================
     7. INITIALIZATION
     ======================================================================== */
  applyTheme();
  applyLanguage();
  renderContactState();
  setupAppleTouchIcon();
  initScrollSpy();

  /* PWA: Service Worker auch auf der Info-Seite registrieren (übersprungen auf file://) */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {});
  }
})();
