(function(){
'use strict';

/* ==================== CONSTANTS ==================== */
const STORAGE_KEY = 'myworktime_v1';

const STATES_DE = [
  {code:'BW',de:'Baden-Württemberg',en:'Baden-Württemberg'},
  {code:'BY',de:'Bayern',en:'Bavaria'},
  {code:'BE',de:'Berlin',en:'Berlin'},
  {code:'BB',de:'Brandenburg',en:'Brandenburg'},
  {code:'HB',de:'Bremen',en:'Bremen'},
  {code:'HH',de:'Hamburg',en:'Hamburg'},
  {code:'HE',de:'Hessen',en:'Hesse'},
  {code:'MV',de:'Mecklenburg-Vorpommern',en:'Mecklenburg-Vorpommern'},
  {code:'NI',de:'Niedersachsen',en:'Lower Saxony'},
  {code:'NW',de:'Nordrhein-Westfalen',en:'North Rhine-Westphalia'},
  {code:'RP',de:'Rheinland-Pfalz',en:'Rhineland-Palatinate'},
  {code:'SL',de:'Saarland',en:'Saarland'},
  {code:'SN',de:'Sachsen',en:'Saxony'},
  {code:'ST',de:'Sachsen-Anhalt',en:'Saxony-Anhalt'},
  {code:'SH',de:'Schleswig-Holstein',en:'Schleswig-Holstein'},
  {code:'TH',de:'Thüringen',en:'Thuringia'}
];

const DEFAULT_PROJECTS = [
  {id:'p_general',key:'general',color:'#4a587a',custom:false},
  {id:'p_training',key:'training',color:'#0e7490',custom:false},
  {id:'p_retreat',key:'retreat',color:'#7c3aed',custom:false},
  {id:'p_special',key:'special',color:'#c2410c',custom:false}
];

const DEFAULT_SETTINGS = {
  lang:'de',theme:'light',
  workLocation:'BE',city:'',
  disabledHolidays:[],
  vacationDays:30,
  vacationCarryByYear:{},
  netDailyMinutes:480,
  hoMaxNetMinutes:480,
  minBreakMinutes:20,
  carryOverMinutes:0,
  lastBackupAt:null,
  projects:JSON.parse(JSON.stringify(DEFAULT_PROJECTS)),
  hashtags:[
    {id:'h1',key:'important',tag:'#wichtig',color:'#dc2626',custom:false},
    {id:'h2',key:'allday',tag:'#ganztag',color:'#0e7490',custom:false},
    {id:'h3',key:'but',tag:'#but',color:'#7c3aed',custom:false},
    {id:'h4',key:'school',tag:'#schule',color:'#4a587a',custom:false},
    {id:'h5',key:'private',tag:'#privat',color:'#047857',custom:false}
  ]
};

/* ==================== SVG ICONS (info.html-Style) ==================== */
const ICONS = {
  home:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  tasks:'<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun:'<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
  info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  alert:'<path d="M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  clipboard:'<rect x="8" y="4" width="12" height="17" rx="2"/><path d="M16 4V3a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2"/>',
  ban:'<circle cx="12" cy="12" r="10"/><line x1="4.9" y1="4.9" x2="19.1" y2="19.1"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  close:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  check:'<polyline points="20 6 9 17 4 12"/>',
  checkCircle:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  play:'<polygon points="6 4 20 12 6 20 6 4"/>',
  chevronLeft:'<polyline points="15 18 9 12 15 6"/>',
  chevronRight:'<polyline points="9 18 15 12 9 6"/>',
  document:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  inbox:'<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  chart:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  refresh:'<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'
};

function ico(name, extra){
  const p = ICONS[name];
  if(!p) return '';
  return '<svg class="ico' + (extra?' '+extra:'') + '" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
}

function populateIcons(){
  qsa('[data-icon]').forEach(el => {
    el.innerHTML = ico(el.getAttribute('data-icon'));
  });
}

/* ==================== I18N ==================== */
const I18N = {
  de:{
    appName:'myWorkTime',
    'nav.dashboard':'Start','nav.time':'Zeiten','nav.absences':'Abwesend',
    'nav.calendar':'Kalender','nav.tasks':'Aufgaben','nav.reminders':'Memo',
    'nav.settings':'Einstellungen',
    'nav.short.dashboard':'Start','nav.short.time':'Zeiten','nav.short.absences':'Abwesend',
    'nav.short.calendar':'Kalender','nav.short.tasks':'Aufgaben','nav.short.reminders':'Memo',
    'header.brand':'myWorkTime – Start','header.theme':'Design wechseln','header.lang':'Sprache wechseln',
    'header.info':'Info','header.settings':'Einstellungen','header.stats':'Arbeitszeitstatistik',
    'project.general':'Tagesgeschäft','project.training':'Schulung',
    'project.retreat':'Klausurtag','project.special':'Sonderaufgaben',
    'project.client':'Kundenarbeit','project.development':'Entwicklung',
    'project.design':'Konzept & Design','project.meetings':'Besprechungen','project.administration':'Verwaltung',
    'hashtag.important':'#wichtig','hashtag.allday':'#ganztag',
    'hashtag.but':'#but','hashtag.school':'#schule','hashtag.private':'#privat',
    'common.save':'Speichern','common.cancel':'Abbrechen','common.delete':'Löschen',
    'common.edit':'Bearbeiten','common.add':'Hinzufügen','common.close':'Schließen',
    'common.confirm':'Bestätigen','common.today':'Heute','common.yes':'Ja','common.no':'Nein',
    'common.start':'Start','common.end':'Ende','common.pause':'Pause','common.project':'Projekt',
    'common.note':'Notiz','common.date':'Datum','common.title':'Titel','common.time':'Uhrzeit',
    'common.color':'Farbe','common.name':'Name','common.filter':'Filter','common.all':'Alle',
    'common.actions':'Aktionen','common.mode':'Modus','common.netto':'Netto','common.min':'Min',
    'common.hours':'Std','common.none':'Keine','common.optional':'optional',
    'common.events':'Termine',
    'dash.title':'Start','dash.sub':'Deine Arbeitswoche auf einen Blick',
    'dash.gleitzeit':'Gleitzeit','dash.week':'Diese Woche','dash.vacation':'Urlaub',
    'dash.today':'Heute','dash.days':'Tage übrig',
    'dash.noWork':'Heute ist arbeitsfrei',
    'dash.tasks':'Aufgaben','dash.reminders':'Memo',
    'dash.open':'offen','dash.upcoming':'anstehend',
    'dash.noTasks':'Keine offenen Aufgaben','dash.noReminders':'Keine anstehenden Erinnerungen',
    'dash.noTasksHint':'Erstelle eine Aufgabe und behalte deine Prioritäten im Blick.',
    'dash.noRemindersHint':'Plane eine Erinnerung, damit nichts Wichtiges untergeht.',
    'dash.toTasks':'Alle Aufgaben','dash.toReminders':'Alle Erinnerungen',
    'dash.missingOne':'Für %s fehlt noch eine Arbeitszeitbuchung.',
    'dash.missingMany':'%s offene Arbeitstage ohne Buchung (z. B. %s).',
    'dash.missingBtn':'Nachtragen',
    'time.title':'Zeiten','time.office':'Büro','time.ho':'Homeoffice',
    'time.weeklyChart':'Wochenstunden','time.entries':'Zeiterfassung',
    'time.entrySingular':'Eintrag','time.entryPlural':'Einträge',
    'time.last4Weeks':'Letzte 4 Wochen','time.olderHidden':'%s ältere ausgeblendet',
    'time.showAll':'Alle anzeigen','time.show4Weeks':'Nur 4 Wochen',
    'time.start':'Start','time.end':'Ende','time.pauseMin':'Pause (Min.)','time.interruptionMin':'Unterbrechung (Min.)',
    'time.addEntry':'Buchung hinzufügen','time.editEntry':'Buchung bearbeiten',
    'time.quickBook':'Schnellbuchung','time.quickBookHint':'Startzeit eingeben – Ende und Pause werden automatisch berechnet.',
    'time.noEntries':'Noch keine Zeiteinträge','time.hoursWorked':'Gearbeitet',
    'time.noEntriesHint':'Erfasse deine Arbeitszeit oben oder mit einer Schnellbuchung.',
    'time.remaining':'Restkontingent','time.capped':'Auf Restkontingent gekappt',
    'time.limitReached':'Netto-Obergrenze erreicht.',
    'time.locked':'Obergrenze erreicht – heute keine weitere HO-Buchung möglich.',
    'time.minBreak':'Pause unter Mindestpause (%s Min.) – bitte anpassen.',
    'time.weekend':'Wochenende – keine Arbeitszeit möglich.',
    'time.absenceBlock':'Arbeitsfrei (%s) – keine Buchung möglich.',
    'time.carry':'Vorjahresübertrag','time.total':'Gesamtsaldo',
    'time.hoOverflow':'Homeoffice-Obergrenze überschritten',
    'time.todayIs':'Heutiges Datum','time.workDate':'Arbeitsdatum',
    'time.pastDate':'Nachträgliche Buchung für vergangenes Datum',
    'time.futureDate':'Buchung für zukünftiges Datum',
    'time.loadedFromDay':'Bestehende Buchung geladen – Speichern aktualisiert sie.',
    'time.multipleOnDay':'%s Buchungen vorhanden – Speichern fügt eine neue hinzu.',
    'time.addNewEntry':'Neue Buchung hinzufügen',
    'quick.title':'Schnellstart','quick.hint':'Ein Tipp bucht deinen Standardtag – inklusive Pause.',
    'quick.doneAt':'Feierabend','quick.inProgress':'Heute im Gange',
    'quick.remaining':'Rest','quick.addRemaining':'Rest buchen',
    'quick.done':'Tag vollständig','quick.started':'Tag gestartet',
    'quick.alreadyFull':'Tag bereits voll',
    'abs.title':'Abwesend','abs.sub':'Urlaub, Resturlaub, Krankheit und zusätzliche Feiertage',
    'abs.vacation':'Urlaub','abs.vacation_carry':'Resturlaub (Vorjahr)','abs.sick':'Krankheit','abs.holiday':'Feiertag',
    'abs.addVacation':'Urlaub erfassen','abs.addSick':'Krankheit erfassen',
    'abs.addHoliday':'Zusätzlichen Feiertag',
    'abs.vacationType':'Urlaubsart',
    'abs.vacationCurrent':'Urlaub (aktuelles Jahr)',
    'abs.vacationCarry':'Resturlaub (Vorjahr)',
    'abs.carryHint':'Resturlaub aus dem Vorjahr wird getrennt gezählt und nicht vom Jahresurlaub abgezogen.',
    'abs.carryShort':'Rest VJ',
    'abs.carryFromPrev':'Resturlaub aus %s (Tage)',
    'abs.sickNote':'Krankheitstage im Urlaub werden automatisch nicht als Urlaubstag gezählt.',
    'abs.currentYear':'Aktuelles Jahr',
    'abs.from':'Von','abs.to':'Bis','abs.singleDay':'Einzelner Tag',
    'abs.range':'Zeitraum','abs.workdays':'Arbeitstage','abs.dayShort':'T.',
    'abs.invalidRange':'Enddatum darf nicht vor dem Startdatum liegen.',
    'abs.used':'Verbraucht','abs.remaining':'Verbleibend','abs.entitlement':'Anspruch',
    'abs.noAbsences':'Keine Abwesenheiten für %s erfasst',
    'abs.autoHolidays':'Automatische gesetzliche Feiertage',
    'abs.changeLocation':'Arbeitsort ändern',
    'cal.title':'Kalender','cal.day':'Tag','cal.week':'Woche','cal.month':'Monat',
    'cal.showWork':'Arbeitszeiten anzeigen','cal.noEvents':'Keine Termine',
    'cal.noEventsHint':'Für diesen Tag sind keine Termine oder Erinnerungen geplant.',
    'cal.event':'Termin','cal.addEvent':'Termin hinzufügen','cal.editEvent':'Termin bearbeiten',
    'cal.link':'Meeting-Link','cal.legend':'Legende',
    'cal.today':'Heute','cal.prev':'Zurück','cal.next':'Weiter',
    'cal.eventsSection':'Termine & Aufgaben',
    'cal.eventsSub':'Alle anstehenden Termine und offenen Aufgaben ab heute',
    'tasks.title':'Aufgaben','tasks.sub':'Aufgaben organisieren, priorisieren und abhaken',
    'tasks.list':'Liste','tasks.kanban':'Kanban',
    'tasks.todo':'Zu erledigen','tasks.doing':'In Arbeit','tasks.done':'Erledigt',
    'tasks.add':'Aufgabe hinzufügen','tasks.edit':'Aufgabe bearbeiten',
    'tasks.deleteConfirm':'Aufgabe löschen?',
    'tasks.priority':'Priorität','tasks.due':'Fällig','tasks.noTasks':'Keine Aufgaben',
    'tasks.search':'Suchen…','tasks.notePlaceholder':'Mehrzeilige Notiz…',
    'tasks.p1':'Hoch','tasks.p2':'Mittel','tasks.p3':'Niedrig',
    'tasks.createMemo':'Auch als Memo anlegen','tasks.memoTime':'Memo-Zeit',
    'tasks.markDone':'Als erledigt markieren','tasks.markTodo':'Als offen markieren',
    'rem.title':'Memo','rem.sub':'Erinnerungen und verknüpfte Aufgaben-Memos',
    'rem.add':'Erinnerung hinzufügen','rem.edit':'Erinnerung bearbeiten',
    'rem.markDone':'Erledigt','rem.noReminders':'Keine Erinnerungen',
    'rem.notify':'Browser-Benachrichtigung erlauben','rem.notifyDenied':'Benachrichtigungen abgelehnt',
    'set.title':'Einstellungen','set.sub':'Arbeitsort, Zeiten, Projekte und Hashtags',
    'set.location':'Arbeitsort / Region','set.city':'Ort / Stadt (optional)',
    'set.locationAT':'Österreich','set.locationCH':'Schweiz','set.locationNone':'Keine automatischen Feiertage',
    'set.cityHint':'z. B. „Augsburg" für Friedensfest oder „Sorben" für Fronleichnam in Sachsen/Thüringen',
    'set.holidays':'Individuelle Feiertage (Checkboxen)',
    'set.holidaysHint':'Regionaltypische Feiertage können hier ab-/anwählt werden.',
    'set.secVacation':'Urlaub',
    'set.secWorkTime':'Arbeitszeit & Gleitzeit',
    'set.vacation':'Jahresurlaub (Tage)','set.vacationCarry':'Resturlaub %s (Tage)','set.netDaily':'Netto-Tagessoll (Min.)',
    'set.hoMax':'HO-Obergrenze (Min.)',
    'set.hoMaxHint':'Homeoffice-Obergrenze: max. Minuten für manuelle HO-Buchungen pro Tag.',
    'set.minBreak':'Mindestpause (Min.)','set.carry':'Übertrag Vorjahr (Min.)',
    'set.projects':'Projektthemen','set.addProject':'Projekt hinzufügen',
    'set.projectName':'Projektname','set.projectNameEn':'Projektname (EN, optional)',
    'set.standardProject':'Standard',
    'set.standardProjectHint':'Das Standard-Projekt kann umbenannt, aber nicht gelöscht werden.',
    'set.hashtags':'Hashtags (#)','set.addHashtag':'Hashtag hinzufügen','set.hashtagName':'Schlagwort',
    'set.hashtagPrefixHint':'#Präfix wird automatisch ergänzt',
    'set.selftest':'Selbsttest','set.selftestBtn':'Selbsttest ausführen',
    'set.danger':'Gefahrenbereich','set.deleteAll':'Alle Daten löschen',
    'set.deleteAllConfirm':'Wirklich ALLE Daten löschen? Arbeitszeiten, Termine, Aufgaben, Erinnerungen, Abwesenheiten und Einstellungen werden unwiderruflich entfernt.',
    'set.deleteAllConfirm2':'Letzte Bestätigung: Alle Daten sind endgültig weg. Fortfahren?',
    'set.dataManagement':'Datenverwaltung','set.csvImport':'CSV-Import','set.csvExport':'CSV-Export',
    'set.jsonExport':'JSON-Backup exportieren','set.jsonImport':'JSON-Backup importieren',
    'set.jsonCopy':'In Zwischenablage kopieren',
    'set.backup':'Backup',
    'set.backupHint':'Speichert alle Daten inklusive Einstellungen als JSON-Datei und lädt sie wieder.',
    'set.createBackup':'Backup erstellen','set.loadBackup':'Backup laden','set.copyBackup':'In Zwischenablage',
    'set.lastBackup':'Letztes Backup','set.never':'noch nie','set.backupDone':'Backup erstellt',
    'set.backupNudgeNever':'Noch kein Backup erstellt – iOS Safari löscht localStorage nach 7 Tagen Inaktivität.',
    'set.backupNudge':'Letztes Backup älter als 7 Tage – iOS Safari löscht localStorage nach 7 Tagen Inaktivität.',
    'set.backupNudgeShort':'Backup empfohlen (iOS: 7 Tage)',
    'set.csvImportHint':'CSV-Datei hier ablegen oder klicken zum Auswählen. Erkannte Spalten: Datum, Start, Ende, Pause, Unterbrechung, Modus, Projekt, Notiz.',
    'set.importPreview':'Vorschau','set.importSave':'Importieren','set.importNetto':'Netto = Ende − Start − Pause − Unterbrechung',
    'set.importDuration':'Direkte Dauerübernahme','set.importCap':'Auf HO-Obergrenze kappen',
    'set.importOverwrite':'Bestehende überschreiben','set.imported':'%s Einträge importiert',
    'set.importSkipped':'%s Zeilen übersprungen (Wochenende/Feiertag/ungültig)',
    'set.validRows':'gültig','set.conflicts':'Konflikte','set.blockedRows':'blockiert','set.invalidRows':'ungültig',
    'set.moreRows':'… %s weitere',
    'set.importMerge':'Zusammenführen','set.importReplace':'Ersetzen','set.importReplacePartial':'Nur diese Bereiche ersetzen','set.applySettings':'Einstellungen übernehmen','set.newItems':'neu',
    'set.jsonImportPreviewTitle':'Backup-Import',
    'set.jsonImportPreviewHint':'Diese Daten werden geladen:',
    'set.partialSettingsNotice':'Teilsicherung: Nur Einstellungen – Arbeitszeiten, Abwesenheiten, Aufgaben, Termine und Memos bleiben erhalten.',
    'set.partialItemsNotice':'Teilsicherung: Enthält nur die aufgeführten Bereiche – Einstellungen und alle anderen Daten bleiben erhalten.',
    'set.settingsWillChange':'Einstellungen werden überschrieben',
    'set.partialExport':'Teilexport',
    'set.partialExportHint':'Sichert gezielt nur Einstellungen oder nur offene Memos, Aufgaben und anstehende Termine als JSON-Datei. Lässt sich über „Backup laden“ wieder einspielen, ohne andere Daten zu überschreiben.',
    'set.exportSettingsBtn':'Nur Einstellungen',
    'set.exportOpenBtn':'Unerledigte Memos, Aufgaben & Termine',
    'set.exportSettingsDone':'Einstellungen exportiert',
    'set.exportOpenDone':'Exportiert: %s Memos, %s Aufgaben, %s Termine',
    'set.exportOpenEmpty':'Keine unerledigten Memos, Aufgaben oder anstehenden Termine vorhanden',
    'set.copyDone':'In Zwischenablage kopiert','set.copyFail':'Kopieren fehlgeschlagen',
    'set.monthExport':'Monatsexport',
    'set.monthExportMonth':'Monat auswählen',
    'set.monthExportBtn':'CSV-Export (Monat)',
    'set.monthExportHint':'Format: Datum;Start;Ende;Unterbrechung;Modus',
    'set.monthExportDone':'%s Einträge exportiert',
    'set.monthExportEmpty':'Keine Einträge in diesem Monat',
    'set.sampleData':'Beispieldaten','set.sampleHint':'Zum Ausprobieren: erzeugt Zeiteinträge für die laufende Woche sowie Beispiel-Aufgaben, Termine und Erinnerungen. Alle Beispieldaten sind markiert und lassen sich gezielt wieder entfernen.',
    'set.loadSample':'Beispieldaten laden','set.deleteSample':'Beispieldaten löschen',
    'set.sampleLoaded':'Beispieldaten geladen','set.sampleDeleted':'Beispieldaten gelöscht',
    'set.sampleExists':'Beispieldaten vorhanden','set.sampleAlready':'Beispieldaten sind bereits geladen',
    'set.noSample':'Keine Beispieldaten vorhanden',
    'set.sampleConfirmDelete':'Alle Beispieldaten löschen? (Normale Daten bleiben erhalten.)',
    'holidays.title':'Feiertage',
    'warn.weekend':'Wochenende – nicht buchbar',
    'warn.holiday':'Feiertag – nicht buchbar',
    'warn.vacation':'Urlaubstag – nicht buchbar',
    'warn.vacationCarry':'Resturlaub (Vorjahr) – nicht buchbar',
    'warn.sick':'Krankheitstag – nicht buchbar',
    'msg.saved':'Gespeichert','msg.deleted':'Gelöscht','msg.added':'Hinzugefügt',
    'msg.error':'Fehler','msg.noFile':'Keine Datei ausgewählt',
    'msg.invalidTime':'Ungültige Zeit','msg.netPositive':'Nettozeit muss größer als 0 sein.',
    'msg.exceedsMidnight':'Buchung würde über Mitternacht hinausgehen.',
    'msg.invalidFormat':'Ungültiges Format','msg.noValidData':'Keine gültigen Daten gefunden',
    'msg.minOneProject':'Mindestens ein Projektthema erforderlich',
    'msg.standardNotDeletable':'Standard-Projekt kann nicht gelöscht werden',
    'msg.saveQuota':'Speicher voll! Die letzte Änderung konnte nicht dauerhaft gespeichert werden – bitte jetzt ein JSON-Backup erstellen.',
    'msg.saveUnavailable':'Lokaler Speicher nicht verfügbar – Änderungen gehen beim Schließen verloren. Bitte JSON-Backup sichern.',
    'msg.saveFailed':'Speichern fehlgeschlagen! Die letzte Änderung wurde nicht dauerhaft gesichert – bitte JSON-Backup erstellen.',
    'set.storageUsed':'Lokale Speichernutzung',
    'set.appUpdate':'App aktualisieren',
    'set.appUpdateHint':'Lädt die neueste Programmversion neu und leert nur den App-Cache. Deine gespeicherten Arbeitszeiten und Einstellungen bleiben unverändert erhalten.',
    'set.checkUpdateBtn':'App neu laden / Cache aktualisieren',
    'msg.updateAvailable':'Neue Version verfügbar',
    'msg.reloadNow':'Neu laden',
    'msg.updatingApp':'Aktualisiere App…',
    'msg.offlineNoUpdate':'Offline – Aktualisierung erfordert Internetverbindung',
    'msg.selftestDone':'Selbsttest abgeschlossen',
    'selftest.storage':'localStorage / Fallback-Speicher',
    'selftest.holiday':'Feiertagsberechnung (Ostern 2024)',
    'selftest.weekend':'Wochenendsperre',
    'selftest.break':'Pausen-/Gleitzeitmathematik',
    'selftest.project':'Projekt- & Hashtag-Verwaltung',
    'selftest.absence':'Urlaubs-DOM-Trennung (ID-Präfixe)',
    'selftest.vacationDays':'Urlaub an Feiertagen und Wochenenden',
    'selftest.vacationDedup':'Urlaubs-Deduplizierung bei Überschneidung',
    'selftest.sickInVacation':'Krankheit im Urlaub (kein Urlaubsabzug)',
    'selftest.vacationCarry':'Resturlaub (Vorjahr) & Jahreswechsel',
    'selftest.stats':'Arbeitszeitstatistik (Soll/Ist, Ø Zeiten, HO)',
    'selftest.xss':'HTML-/Attribut-Escaping (XSS-Schutz)',
    'selftest.dynamicTarget':'Dynamisches Tagessoll & Wochenziel',
    'selftest.tRaw':'Platzhalter-Ersetzung (%s)',
    'selftest.csv':'CSV-Parser',
    'selftest.header':'Fixierte Kopfzeile',
    'selftest.partialExport':'Teilexport & Teilimport (Einstellungen / Offene Einträge)',
    'selftest.missingDays':'Erinnerung für ungebuchte Arbeitstage (7 Tage)',
    'selftest.interruption':'Arbeitszeitunterbrechung & CSV',
    'selftest.ok':'OK','selftest.fail':'FEHLER',
    'stats.title':'Arbeitszeitstatistik','stats.sub':'Auswertung von Arbeitszeit, Gleitzeit, Homeoffice und Abwesenheiten',
    'stats.openBtn':'Statistik',
    'stats.period':'Auswertungszeitraum',
    'stats.month':'Monat','stats.year':'Jahr','stats.all':'Gesamt',
    'stats.allTime':'Alle erfassten Daten',
    'stats.flexBalance':'Gleitzeitsaldo',
    'stats.totalFlexHint':'Gesamtsaldo: %s',
    'stats.workTime':'Arbeitszeit',
    'stats.workDays':'%s Arbeitstage','stats.workDay':'1 Arbeitstag',
    'stats.avgDay':'Durchschnitt pro Tag',
    'stats.targetPerDay':'Soll: %s/Tag',
    'stats.breaksTotal':'Pausen gesamt',
    'stats.avgBreak':'Ø %s Min./Tag',
    'stats.targetVsActual':'Sollzeit gegenüber Istzeit',
    'stats.actual':'Istzeit','stats.target':'Sollzeit (gebuchte Tage)',
    'stats.diff':'Differenz','stats.fulfillment':'Erfüllung',
    'stats.periodWorkdaysHint':'Kalender-Arbeitstage im Zeitraum (ohne Feiertage/Abwesenheiten): %s (%s Soll)',
    'stats.flexTrendMonth':'Gleitzeitentwicklung im Monatsverlauf',
    'stats.flexTrendYear':'Gleitzeitentwicklung im Jahresverlauf',
    'stats.flexTrendAll':'Gleitzeitentwicklung im Gesamtverlauf',
    'stats.trendMin':'Minimum','stats.trendMax':'Maximum','stats.trendEnd':'Stand am Ende',
    'stats.weeklyOvertime':'Überstunden pro Woche',
    'stats.weekPrefix':'KW',
    'stats.avgTimes':'Durchschnittlicher Arbeitsbeginn & Feierabend',
    'stats.avgStart':'Ø Arbeitsbeginn','stats.avgEnd':'Ø Feierabend',
    'stats.avgSpan':'Ø Anwesenheit: %s','stats.earliest':'Frühester Start: %s','stats.latest':'Spätester Feierabend: %s',
    'stats.hoShare':'Homeoffice-Anteil',
    'stats.hoDaysSummary':'%s Büro-Tage · %s HO-Tage · %s Mischtage',
    'stats.absencesTitle':'Urlaub und Krankheitstage',
    'stats.absCarry':'Resturlaub VJ','stats.absHolidays':'Feiertage',
    'stats.absYearQuota':'Jahresurlaub %s: %s von %s Tagen verbraucht (%s übrig)',
    'stats.byProject':'Arbeitszeit nach Projektthema',
    'stats.noData':'Keine Arbeitszeiten im gewählten Zeitraum',
    'stats.noDataHint':'Erfasse Arbeitszeiten unter „Zeiten“ oder wähle einen anderen Auswertungszeitraum.'
  },
  en:{
    appName:'myWorkTime',
    'nav.dashboard':'Dashboard','nav.time':'Work Time','nav.absences':'Absences',
    'nav.calendar':'Calendar','nav.tasks':'Tasks','nav.reminders':'Reminders',
    'nav.settings':'Settings',
    'nav.short.dashboard':'Home','nav.short.time':'Time','nav.short.absences':'Leave',
    'nav.short.calendar':'Calendar','nav.short.tasks':'Tasks','nav.short.reminders':'Memo',
    'header.brand':'myWorkTime – Dashboard','header.theme':'Toggle theme','header.lang':'Switch language',
    'header.info':'Info','header.settings':'Settings','header.stats':'Work Time Statistics',
    'project.general':'Daily Operations','project.training':'Training',
    'project.retreat':'Team Retreat','project.special':'Special Tasks',
    'project.client':'Client Work','project.development':'Development',
    'project.design':'Concept & Design','project.meetings':'Meetings','project.administration':'Administration',
    'hashtag.important':'#important','hashtag.allday':'#ganztag',
    'hashtag.but':'#but','hashtag.school':'#school','hashtag.private':'#private',
    'common.save':'Save','common.cancel':'Cancel','common.delete':'Delete',
    'common.edit':'Edit','common.add':'Add','common.close':'Close',
    'common.confirm':'Confirm','common.today':'Today','common.yes':'Yes','common.no':'No',
    'common.start':'Start','common.end':'End','common.pause':'Break','common.project':'Project',
    'common.note':'Note','common.date':'Date','common.title':'Title','common.time':'Time',
    'common.color':'Color','common.name':'Name','common.filter':'Filter','common.all':'All',
    'common.actions':'Actions','common.mode':'Mode','common.netto':'Net','common.min':'min',
    'common.hours':'h','common.none':'None','common.optional':'optional',
    'common.events':'Events',
    'dash.title':'Dashboard','dash.sub':'Your work week at a glance',
    'dash.gleitzeit':'Flex time','dash.week':'This week','dash.vacation':'Vacation',
    'dash.today':'Today','dash.days':'days left',
    'dash.noWork':'Today is a non-working day',
    'dash.tasks':'Tasks','dash.reminders':'Reminders',
    'dash.open':'open','dash.upcoming':'upcoming',
    'dash.noTasks':'No open tasks','dash.noReminders':'No upcoming reminders',
    'dash.noTasksHint':'Create a task and keep your priorities visible.',
    'dash.noRemindersHint':'Schedule a reminder so important things are not missed.',
    'dash.toTasks':'All tasks','dash.toReminders':'All reminders',
    'dash.missingOne':'No work time logged yet for %s.',
    'dash.missingMany':'%s workdays without an entry (e.g. %s).',
    'dash.missingBtn':'Add entry',
    'time.title':'Work Time','time.office':'Office','time.ho':'Home office',
    'time.weeklyChart':'Weekly hours','time.entries':'Time entries',
    'time.entrySingular':'entry','time.entryPlural':'entries',
    'time.last4Weeks':'Last 4 weeks','time.olderHidden':'%s older hidden',
    'time.showAll':'Show all','time.show4Weeks':'Last 4 weeks only',
    'time.start':'Start','time.end':'End','time.pauseMin':'Break (min)','time.interruptionMin':'Interruption (min)',
    'time.addEntry':'Add entry','time.editEntry':'Edit entry',
    'time.quickBook':'Quick booking','time.quickBookHint':'Enter start time – end and break are calculated automatically.',
    'time.noEntries':'No time entries yet','time.hoursWorked':'Worked',
    'time.noEntriesHint':'Add your work time above or use quick booking.',
    'time.remaining':'Remaining','time.capped':'Capped to remaining',
    'time.limitReached':'Net limit reached.',
    'time.locked':'Limit reached – no further HO booking today.',
    'time.minBreak':'Break below minimum (%s min) – please adjust.',
    'time.weekend':'Weekend – no work time possible.',
    'time.absenceBlock':'Non-working day (%s) – no entry possible.',
    'time.carry':'Carry-over','time.total':'Total balance',
    'time.hoOverflow':'Home office limit exceeded',
    'time.todayIs':"Today's date",'time.workDate':'Work date',
    'time.pastDate':'Retroactive booking for a past date',
    'time.futureDate':'Booking for a future date',
    'time.loadedFromDay':'Existing entry loaded – saving updates it.',
    'time.multipleOnDay':'%s entries present – saving adds a new one.',
    'time.addNewEntry':'Add new entry',
    'quick.title':'Quick start','quick.hint':'One tap logs your standard day – including break.',
    'quick.doneAt':'Done at','quick.inProgress':'Today in progress',
    'quick.remaining':'Remaining','quick.addRemaining':'Book remaining',
    'quick.done':'Day complete','quick.started':'Day started',
    'quick.alreadyFull':'Day already full',
    'abs.title':'Absences','abs.sub':'Vacation, carry-over, sick leave and additional holidays',
    'abs.vacation':'Vacation','abs.vacation_carry':'Carry-over vacation','abs.sick':'Sick','abs.holiday':'Holiday',
    'abs.addVacation':'Add vacation','abs.addSick':'Add sick day',
    'abs.addHoliday':'Add custom holiday',
    'abs.vacationType':'Vacation type',
    'abs.vacationCurrent':'Vacation (current year)',
    'abs.vacationCarry':'Carry-over vacation (previous year)',
    'abs.carryHint':'Carry-over vacation from the previous year is tracked separately and not deducted from the current year allowance.',
    'abs.carryShort':'Carry',
    'abs.carryFromPrev':'Carry-over from %s (days)',
    'abs.sickNote':'Sick days during vacation are automatically not deducted as vacation days.',
    'abs.currentYear':'Current year',
    'abs.from':'From','abs.to':'To','abs.singleDay':'Single day',
    'abs.range':'Range','abs.workdays':'Workdays','abs.dayShort':'d',
    'abs.invalidRange':'End date cannot be earlier than start date.',
    'abs.used':'Used','abs.remaining':'Remaining','abs.entitlement':'Entitlement',
    'abs.noAbsences':'No absences recorded for %s',
    'abs.autoHolidays':'Automatic public holidays',
    'abs.changeLocation':'Change location',
    'cal.title':'Calendar','cal.day':'Day','cal.week':'Week','cal.month':'Month',
    'cal.showWork':'Show work times','cal.noEvents':'No events',
    'cal.noEventsHint':'There are no events or reminders planned for this day.',
    'cal.event':'Event','cal.addEvent':'Add event','cal.editEvent':'Edit event',
    'cal.link':'Meeting link','cal.legend':'Legend',
    'cal.today':'Today','cal.prev':'Prev','cal.next':'Next',
    'cal.eventsSection':'Events & tasks',
    'cal.eventsSub':'All upcoming events and open tasks from today',
    'tasks.title':'Tasks','tasks.sub':'Organize, prioritize and check off your tasks',
    'tasks.list':'List','tasks.kanban':'Kanban',
    'tasks.todo':'To do','tasks.doing':'Doing','tasks.done':'Done',
    'tasks.add':'Add task','tasks.edit':'Edit task',
    'tasks.deleteConfirm':'Delete task?',
    'tasks.priority':'Priority','tasks.due':'Due','tasks.noTasks':'No tasks',
    'tasks.search':'Search…','tasks.notePlaceholder':'Multi-line note…',
    'tasks.p1':'High','tasks.p2':'Medium','tasks.p3':'Low',
    'tasks.createMemo':'Also create as reminder','tasks.memoTime':'Reminder time',
    'tasks.markDone':'Mark as done','tasks.markTodo':'Mark as to do',
    'rem.title':'Reminders','rem.sub':'Reminders and linked task memos',
    'rem.add':'Add reminder','rem.edit':'Edit reminder',
    'rem.markDone':'Done','rem.noReminders':'No reminders',
    'rem.notify':'Allow browser notifications','rem.notifyDenied':'Notifications denied',
    'set.title':'Settings','set.sub':'Location, times, projects and hashtags',
    'set.location':'Work location / region','set.city':'City (optional)',
    'set.locationAT':'Austria','set.locationCH':'Switzerland','set.locationNone':'No automatic holidays',
    'set.cityHint':'e.g. "Augsburg" for Peace Festival or "Sorbs" for Corpus Christi in Saxony/Thuringia',
    'set.holidays':'Custom holidays (checkboxes)',
    'set.holidaysHint':'Region-specific holidays can be toggled here.',
    'set.secVacation':'Vacation',
    'set.secWorkTime':'Work time & flextime',
    'set.vacation':'Annual vacation (days)','set.vacationCarry':'Carry-over %s (days)','set.netDaily':'Net daily target (min)',
    'set.hoMax':'HO limit (min)',
    'set.hoMaxHint':'Home Office cap: max minutes for manual HO entries per day.',
    'set.minBreak':'Minimum break (min)','set.carry':'Carry-over (min)',
    'set.projects':'Project topics','set.addProject':'Add project',
    'set.projectName':'Project name','set.projectNameEn':'Project name (EN, optional)',
    'set.standardProject':'Default',
    'set.standardProjectHint':'The default project can be renamed but not deleted.',
    'set.hashtags':'Hashtags (#)','set.addHashtag':'Add hashtag','set.hashtagName':'Tag',
    'set.hashtagPrefixHint':'# prefix is added automatically',
    'set.selftest':'Self-test','set.selftestBtn':'Run self-test',
    'set.danger':'Danger zone','set.deleteAll':'Delete all data',
    'set.deleteAllConfirm':'Really delete ALL data? Work times, events, tasks, reminders, absences and settings will be removed irrevocably.',
    'set.deleteAllConfirm2':'Final confirmation: all data is gone for good. Continue?',
    'set.dataManagement':'Data management','set.csvImport':'CSV import','set.csvExport':'CSV export',
    'set.jsonExport':'Export JSON backup','set.jsonImport':'Import JSON backup',
    'set.jsonCopy':'Copy to clipboard',
    'set.backup':'Backup',
    'set.backupHint':'Saves all data including settings as JSON file and can be loaded back.',
    'set.createBackup':'Create backup','set.loadBackup':'Load backup','set.copyBackup':'To clipboard',
    'set.lastBackup':'Last backup','set.never':'never','set.backupDone':'Backup created',
    'set.backupNudgeNever':'No backup yet – iOS Safari clears localStorage after 7 days of inactivity.',
    'set.backupNudge':'Last backup older than 7 days – iOS Safari clears localStorage after 7 days of inactivity.',
    'set.backupNudgeShort':'Backup recommended (iOS: 7 days)',
    'set.csvImportHint':'Drop CSV file here or click to select. Recognised columns: Date, Start, End, Break, Interruption, Mode, Project, Note.',
    'set.importPreview':'Preview','set.importSave':'Import','set.importNetto':'Net = End − Start − Break − Interruption',
    'set.importDuration':'Direct duration','set.importCap':'Cap HO at limit',
    'set.importOverwrite':'Overwrite existing','set.imported':'%s entries imported',
    'set.importSkipped':'%s rows skipped (weekend/holiday/invalid)',
    'set.validRows':'valid','set.conflicts':'conflicts','set.blockedRows':'blocked','set.invalidRows':'invalid',
    'set.moreRows':'… %s more',
    'set.importMerge':'Merge','set.importReplace':'Replace','set.importReplacePartial':'Replace these sections','set.applySettings':'Apply settings','set.newItems':'new',
    'set.jsonImportPreviewTitle':'Backup import',
    'set.jsonImportPreviewHint':'This data will be loaded:',
    'set.partialSettingsNotice':'Partial backup: Settings only — work times, absences, tasks, events and memos remain untouched.',
    'set.partialItemsNotice':'Partial backup: Contains only the listed sections — settings and all other data remain untouched.',
    'set.settingsWillChange':'Settings will be overwritten',
    'set.partialExport':'Partial export',
    'set.partialExportHint':'Exports only settings or only open memos, tasks and upcoming events as a JSON file. Can be restored via "Load backup" without overwriting other data.',
    'set.exportSettingsBtn':'Settings only',
    'set.exportOpenBtn':'Open memos, tasks & events',
    'set.exportSettingsDone':'Settings exported',
    'set.exportOpenDone':'Exported: %s memos, %s tasks, %s events',
    'set.exportOpenEmpty':'No open memos, tasks or upcoming events found',
    'set.copyDone':'Copied to clipboard','set.copyFail':'Copy failed',
    'set.monthExport':'Month export',
    'set.monthExportMonth':'Select month',
    'set.monthExportBtn':'CSV export (Month)',
    'set.monthExportHint':'Format: Date;Start;End;Interruption;Mode',
    'set.monthExportDone':'%s entries exported',
    'set.monthExportEmpty':'No entries in this month',
    'set.sampleData':'Sample data','set.sampleHint':'Try it out: creates time entries for the current week plus sample tasks, events and reminders. All sample data is flagged and can be removed selectively.',
    'set.loadSample':'Load sample data','set.deleteSample':'Delete sample data',
    'set.sampleLoaded':'Sample data loaded','set.sampleDeleted':'Sample data deleted',
    'set.sampleExists':'Sample data present','set.sampleAlready':'Sample data already loaded',
    'set.noSample':'No sample data found',
    'set.sampleConfirmDelete':'Delete all sample data? (Your own data stays intact.)',
    'holidays.title':'Holidays',
    'warn.weekend':'Weekend – not bookable',
    'warn.holiday':'Holiday – not bookable',
    'warn.vacation':'Vacation day – not bookable',
    'warn.vacationCarry':'Carry-over vacation – not bookable',
    'warn.sick':'Sick day – not bookable',
    'msg.saved':'Saved','msg.deleted':'Deleted','msg.added':'Added',
    'msg.error':'Error','msg.noFile':'No file selected',
    'msg.invalidTime':'Invalid time','msg.netPositive':'Net time must be greater than 0.',
    'msg.exceedsMidnight':'Entry would extend past midnight.',
    'msg.invalidFormat':'Invalid format','msg.noValidData':'No valid data found',
    'msg.minOneProject':'At least one project topic required',
    'msg.standardNotDeletable':'Default project cannot be deleted',
    'msg.saveQuota':'Storage full! The latest change could not be saved permanently — please create a JSON backup now.',
    'msg.saveUnavailable':'Local storage is unavailable — changes will be lost on close. Please export a JSON backup.',
    'msg.saveFailed':'Saving failed! The latest change was not saved permanently — please create a JSON backup.',
    'set.storageUsed':'Local storage used',
    'set.appUpdate':'App updates',
    'set.appUpdateHint':'Reloads the latest app version and clears only the app cache. Your saved work times and settings remain untouched.',
    'set.checkUpdateBtn':'Reload app / refresh cache',
    'msg.updateAvailable':'New version available',
    'msg.reloadNow':'Reload',
    'msg.updatingApp':'Updating app…',
    'msg.offlineNoUpdate':'Offline — updating requires an internet connection',
    'msg.selftestDone':'Self-test complete',
    'selftest.storage':'localStorage / fallback storage',
    'selftest.holiday':'Holiday calculation (Easter 2024)',
    'selftest.weekend':'Weekend lock',
    'selftest.break':'Break/flex math',
    'selftest.project':'Project & hashtag management',
    'selftest.absence':'Vacation DOM separation (ID prefixes)',
    'selftest.vacationDays':'Vacation on holidays and weekends',
    'selftest.vacationDedup':'Vacation deduplication on overlap',
    'selftest.sickInVacation':'Sick leave during vacation (no deduction)',
    'selftest.vacationCarry':'Carry-over vacation & year boundary',
    'selftest.stats':'Work time statistics (target/actual, avg times, HO)',
    'selftest.xss':'HTML/attribute escaping (XSS protection)',
    'selftest.dynamicTarget':'Dynamic daily & weekly targets',
    'selftest.tRaw':'Placeholder interpolation (%s)',
    'selftest.csv':'CSV parser',
    'selftest.header':'Fixed header',
    'selftest.partialExport':'Partial export & import (settings / open items)',
    'selftest.missingDays':'Unbooked workday reminder (7 days)',
    'selftest.interruption':'Work interruption & CSV',
    'selftest.ok':'OK','selftest.fail':'FAIL',
    'stats.title':'Work Time Statistics','stats.sub':'Analysis of work hours, flextime, home office, and absences',
    'stats.openBtn':'Statistics',
    'stats.period':'Evaluation period',
    'stats.month':'Month','stats.year':'Year','stats.all':'All time',
    'stats.allTime':'All recorded data',
    'stats.flexBalance':'Flextime balance',
    'stats.totalFlexHint':'Total balance: %s',
    'stats.workTime':'Work time',
    'stats.workDays':'%s workdays','stats.workDay':'1 workday',
    'stats.avgDay':'Average per day',
    'stats.targetPerDay':'Target: %s/day',
    'stats.breaksTotal':'Total breaks',
    'stats.avgBreak':'Avg %s min/day',
    'stats.targetVsActual':'Target vs. Actual Time',
    'stats.actual':'Actual time','stats.target':'Target time (logged days)',
    'stats.diff':'Difference','stats.fulfillment':'Completion',
    'stats.periodWorkdaysHint':'Calendar workdays in period (excl. holidays/absences): %s (%s target)',
    'stats.flexTrendMonth':'Flextime Trend Over the Month',
    'stats.flexTrendYear':'Flextime Trend Over the Year',
    'stats.flexTrendAll':'Cumulative Flextime Trend',
    'stats.trendMin':'Minimum','stats.trendMax':'Maximum','stats.trendEnd':'End balance',
    'stats.weeklyOvertime':'Overtime per Week',
    'stats.weekPrefix':'W',
    'stats.avgTimes':'Average Start & Finish Time',
    'stats.avgStart':'Avg Start','stats.avgEnd':'Avg Finish',
    'stats.avgSpan':'Avg presence: %s','stats.earliest':'Earliest start: %s','stats.latest':'Latest finish: %s',
    'stats.hoShare':'Home Office Share',
    'stats.hoDaysSummary':'%s office days · %s HO days · %s mixed days',
    'stats.absencesTitle':'Vacation & Sick Days',
    'stats.absCarry':'Carry-over','stats.absHolidays':'Holidays',
    'stats.absYearQuota':'Annual vacation %s: %s of %s days used (%s left)',
    'stats.byProject':'Work Time by Project Topic',
    'stats.noData':'No work time logged in this period',
    'stats.noDataHint':'Log work times under "Work Time" or select a different evaluation period.'
  }
};

/* ==================== HELPERS ==================== */
const $ = id => document.getElementById(id);
const getVal = (id, def='') => { const el = $(id); return el ? el.value : def; };
const setVal = (id, v) => { const el = $(id); if (el) el.value = v; };
const qs = (sel, root) => (root||document).querySelector(sel);
const qsa = (sel, root) => Array.from((root||document).querySelectorAll(sel));
const pad2 = n => String(n).padStart(2,'0');

function t(key, vars){
  const lang = (state && state.settings && state.settings.lang) || 'de';
  let s = (I18N[lang] && I18N[lang][key]) || I18N.de[key] || key;
  if(vars && typeof vars === 'object') for(const k in vars) s = s.split('{'+k+'}').join(vars[k]);
  return s;
}
function tRaw(key, ...args){
  const lang = (state && state.settings && state.settings.lang) || 'de';
  let s = (I18N[lang] && I18N[lang][key]) || I18N.de[key] || key;
  if(args.length === 1 && args[0] != null){
    const vars = args[0];
    if(typeof vars === 'object'){
      for(const k in vars) s = s.replace('%s', String(vars[k]));
    } else {
      s = s.split('%s').join(String(vars));
    }
  } else if(args.length > 1){
    args.forEach(v => { s = s.replace('%s', String(v == null ? '' : v)); });
  }
  return s;
}
function escapeHtml(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function sanitizeColor(c, fallback){
  const s = String(c||'').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : (fallback || '#4a587a');
}
function fmtEntryCount(n){
  return `${n} ${t(n === 1 ? 'time.entrySingular' : 'time.entryPlural')}`;
}
function updateHeaderLabels(){
  const brand = $('brandLink');
  if(brand) brand.setAttribute('aria-label', t('header.brand'));
  const stBtn = $('statsBtn');
  if(stBtn){ stBtn.setAttribute('title', t('header.stats')); stBtn.setAttribute('aria-label', t('header.stats')); }
  const thBtn = $('themeBtn');
  if(thBtn){ thBtn.setAttribute('title', t('header.theme')); thBtn.setAttribute('aria-label', t('header.theme')); }
  const lBtn = $('langBtn');
  if(lBtn){ lBtn.setAttribute('title', t('header.lang')); lBtn.setAttribute('aria-label', t('header.lang')); }
  const iLink = $('infoLink');
  if(iLink){ iLink.setAttribute('title', t('header.info')); iLink.setAttribute('aria-label', t('header.info')); }
  const sBtn = $('settingsBtn');
  if(sBtn){ sBtn.setAttribute('title', t('header.settings')); sBtn.setAttribute('aria-label', t('header.settings')); }
  const dBtn = $('dismissErrorBtn');
  if(dBtn) dBtn.setAttribute('aria-label', t('common.close'));
}

function dailyTargetMinutes(){
  const v = state && state.settings && state.settings.netDailyMinutes;
  return (v != null && !isNaN(v) && v > 0) ? v : 480;
}
function hoMaxMinutes(){
  const v = state.settings.hoMaxNetMinutes;
  return (v != null && !isNaN(v)) ? v : dailyTargetMinutes();
}

function formatDateTime(ts){
  if(!ts) return '';
  const d = new Date(ts);
  return `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function hasAnyUserData(){
  if(!state) return false;
  return (state.timeEntries && state.timeEntries.length > 0) ||
         (state.tasks && state.tasks.length > 0) ||
         (state.events && state.events.length > 0) ||
         (state.reminders && state.reminders.length > 0) ||
         (state.absences && state.absences.length > 0);
}
function backupNeedsNudge(){
  if(!hasAnyUserData()) return null;
  const ts = state.settings.lastBackupAt;
  if(!ts) return 'never';
  if(Date.now() - ts > 7*24*3600*1000) return 'old';
  return null;
}
function markBackupNow(){
  state.settings.lastBackupAt = Date.now();
  saveState();
}
function backupNudgeHtml(){
  const n = backupNeedsNudge();
  if(n === 'never') return `<div class="field-hint" style="margin-top:4px;color:var(--warning);font-weight:600;font-size:11px">${t('set.backupNudgeNever')}</div>`;
  if(n === 'old') return `<div class="field-hint" style="margin-top:4px;color:var(--warning);font-weight:600;font-size:11px">${t('set.backupNudge')}</div>`;
  return '';
}

function missingWorkDays(daysBack, refToday){
  const entries = (state && state.timeEntries) || [];
  if(entries.length === 0) return [];
  const lookback = daysBack || 7;
  const today = refToday || todayStr();
  let earliest = null;
  for(const e of entries){
    if(e && e.date && (!earliest || e.date < earliest)) earliest = e.date;
  }
  if(!earliest) return [];
  const booked = new Set(entries.map(e => e.date));
  const missing = [];
  for(let i = lookback; i >= 1; i--){
    const d = addDays(today, -i);
    if(d < earliest) continue;
    if(getBlockReason(d)) continue;
    if(!booked.has(d)) missing.push(d);
  }
  return missing;
}

function formatShortDay(ymd){
  const locale = (state && state.settings && state.settings.lang === 'en') ? 'en-GB' : 'de-DE';
  return new Intl.DateTimeFormat(locale, {weekday:'short', day:'2-digit', month:'2-digit'}).format(dateFromYMD(ymd));
}

function renderMissingDaysNudge(){
  if(ui.missingNudgeDismissed) return '';
  const missing = missingWorkDays(7, todayStr());
  if(missing.length === 0) return '';
  const first = missing[0];
  const shortDate = escapeHtml(formatShortDay(first));
  const text = missing.length === 1
    ? escapeHtml(tRaw('dash.missingOne', '__D__')).replace('__D__', `<strong>${shortDate}</strong>`)
    : escapeHtml(tRaw('dash.missingMany', missing.length, '__D__')).replace('__D__', `<strong>${shortDate}</strong>`);
  return `<div class="missing-nudge" role="status">
    <span class="missing-nudge-msg">${ico('info')}<span>${text}</span></span>
    <span class="missing-nudge-actions">
      <button type="button" class="btn" data-action="open-time-date" data-date="${escapeHtml(first)}">${escapeHtml(t('dash.missingBtn'))}</button>
      <button type="button" class="missing-dismiss" data-action="dismiss-missing-nudge" aria-label="${escapeHtml(t('common.close'))}">${ico('close')}</button>
    </span>
  </div>`;
}

/* ==================== DATE HELPERS ==================== */
function todayStr(){ const d=new Date(); return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; }
function parseYMD(s){ const p=String(s).split('-'); return {y:+p[0],m:+p[1],d:+p[2]}; }
function ymdFromDate(d){ return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; }
function dateFromYMD(s){ const {y,m,d}=parseYMD(s); return new Date(y,m-1,d); }
function addDays(s,n){ const d=dateFromYMD(s); d.setDate(d.getDate()+n); return ymdFromDate(d); }
function dow(s){ return dateFromYMD(s).getDay(); }
function weekdayName(s){
  const locale = state.settings.lang === 'de' ? 'de-DE' : 'en-US';
  return new Intl.DateTimeFormat(locale, {weekday:'long'}).format(dateFromYMD(s));
}
function isWeekend(s){ const d=dow(s); return d===0||d===6; }
function formatDateHuman(s){
  if(!s) return '';
  const {y,m,d}=parseYMD(s);
  const lang=state.settings.lang||'de';
  return lang==='de' ? `${pad2(d)}.${pad2(m)}.${y}` : `${y}-${pad2(m)}-${pad2(d)}`;
}
function monthNames(){
  const lang=state.settings.lang||'de';
  return lang==='de' ? ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']
                     : ['January','February','March','April','May','June','July','August','September','October','November','December'];
}
function dowNames(){
  const lang=state.settings.lang||'de';
  return lang==='de' ? ['So','Mo','Di','Mi','Do','Fr','Sa'] : ['Su','Mo','Tu','We','Th','Fr','Sa'];
}
function toMin(hhmm){
  if(!hhmm) return null;
  const m = String(hhmm).match(/^(\d{1,2}):(\d{2})$/);
  if(!m) return null;
  return (+m[1])*60 + (+m[2]);
}
function fromMin(min){
  min = ((min % 1440)+1440)%1440;
  return `${pad2(Math.floor(min/60))}:${pad2(min%60)}`;
}
function fmtHM(min){
  if(min==null || isNaN(min)) return '–';
  const sign = min<0?'-':'';
  min = Math.abs(min);
  const h = Math.floor(min/60), m = min%60;
  return `${sign}${h}h ${pad2(m)}m`;
}
function fmtHoursDec(min){
  return (min/60).toFixed(2).replace('.',',');
}
function nowRoundedTo5(){
  const d = new Date();
  let m = d.getHours()*60 + d.getMinutes();
  m = Math.floor(m/5)*5;
  return fromMin(m);
}

/* ==================== STATE / STORAGE ==================== */
let memStorage = {};
let storageOK = false;
let storageError = null; // null | 'quota' | 'unavailable' | 'failed'
try{
  localStorage.setItem('__t','1');
  localStorage.removeItem('__t');
  storageOK = true;
}catch(e){ storageOK = false; }

function isQuotaError(e){
  if(!e) return false;
  const name = String(e.name || '');
  const code = e.code;
  return name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    code === 22 || code === 1014;
}
function rawGet(k){ try{ return storageOK ? localStorage.getItem(k) : (memStorage[k]||null); }catch(e){ return memStorage[k]||null; } }
function rawSet(k,v){
  if(!storageOK){
    memStorage[k] = v;
    return {ok:false, reason:'unavailable', error:null};
  }
  try{
    localStorage.setItem(k,v);
    return {ok:true, reason:null, error:null};
  }catch(e){
    memStorage[k] = v;
    return {ok:false, reason: isQuotaError(e) ? 'quota' : 'failed', error:e};
  }
}
function rawRemove(k){ try{ if(storageOK) localStorage.removeItem(k); else delete memStorage[k]; }catch(e){ delete memStorage[k]; } }

let state = null;
let ui = {
  view:'dashboard', timeTab:'office', timeDate: todayStr(),
  absencesYear: new Date().getFullYear(),
  statsPeriod:'month', statsYear: new Date().getFullYear(), statsMonth: new Date().getMonth() + 1,
  calendarMode:'month', calendarCursor: todayStr(), calendarSelected: todayStr(),
  showWork:true, filterProject:'all',
  tasksMode:'list', tasksSearch:'', tasksFilterTag:'all',
  remFilterTag:'all',
  officeAddNewForDate: null,
  exportMonth: null,
  showAllEntries: false
};

function defaultState(){
  return {
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
    timeEntries: [],
    absences: [],
    events: [],
    tasks: [],
    reminders: []
  };
}
function normalizeBackupObj(obj){
  const src = (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
  const rawSet = (src.settings && typeof src.settings === 'object' && !Array.isArray(src.settings)) ? src.settings : {};
  const toInt = (v, fb, min) => {
    const n = (typeof v === 'number' || (typeof v === 'string' && /^-?\d+$/.test(v.trim()))) ? parseInt(v, 10) : NaN;
    if(!Number.isFinite(n)) return fb;
    return (min != null && n < min) ? min : n;
  };
  const validLocs = new Set([...STATES_DE.map(s => s.code), 'AT', 'CH', 'NONE']);
  const cleanCarry = {};
  if(rawSet.vacationCarryByYear && typeof rawSet.vacationCarryByYear === 'object' && !Array.isArray(rawSet.vacationCarryByYear)){
    Object.keys(rawSet.vacationCarryByYear).forEach(k => {
      if(/^\d{4}$/.test(k)){
        const d = toInt(rawSet.vacationCarryByYear[k], 0, 0);
        if(d > 0) cleanCarry[k] = d;
      }
    });
  }
  const merged = defaultState();
  merged.settings = {
    lang: rawSet.lang === 'en' ? 'en' : 'de',
    theme: rawSet.theme === 'dark' ? 'dark' : 'light',
    workLocation: validLocs.has(rawSet.workLocation) ? rawSet.workLocation : DEFAULT_SETTINGS.workLocation,
    city: typeof rawSet.city === 'string' ? rawSet.city : '',
    disabledHolidays: Array.isArray(rawSet.disabledHolidays) ? rawSet.disabledHolidays.filter(x => typeof x === 'string') : [],
    vacationDays: toInt(rawSet.vacationDays, DEFAULT_SETTINGS.vacationDays, 0),
    vacationCarryByYear: cleanCarry,
    netDailyMinutes: toInt(rawSet.netDailyMinutes, DEFAULT_SETTINGS.netDailyMinutes, 60),
    hoMaxNetMinutes: toInt(rawSet.hoMaxNetMinutes, DEFAULT_SETTINGS.hoMaxNetMinutes, 60),
    minBreakMinutes: toInt(rawSet.minBreakMinutes, DEFAULT_SETTINGS.minBreakMinutes, 0),
    carryOverMinutes: toInt(rawSet.carryOverMinutes, DEFAULT_SETTINGS.carryOverMinutes, null),
    lastBackupAt: (typeof rawSet.lastBackupAt === 'number' && Number.isFinite(rawSet.lastBackupAt)) ? rawSet.lastBackupAt : null,
    projects: (Array.isArray(rawSet.projects) && rawSet.projects.length > 0)
      ? rawSet.projects.filter(p => p && typeof p === 'object').map(p => Object.assign({}, p, {color: sanitizeColor(p.color, '#64748b')}))
      : JSON.parse(JSON.stringify(DEFAULT_PROJECTS)),
    hashtags: Array.isArray(rawSet.hashtags)
      ? rawSet.hashtags.filter(h => h && typeof h === 'object').map(h => Object.assign({}, h, {color: sanitizeColor(h.color, '#4a587a')}))
      : []
  };
  merged.timeEntries = Array.isArray(src.timeEntries)
    ? src.timeEntries.filter(e => e && typeof e === 'object').map(e => Object.assign({}, e, {
        mode: e.mode === 'ho' ? 'ho' : 'office',
        breakMin: toInt(e.breakMin, 0, 0),
        interruptionMin: toInt(e.interruptionMin, 0, 0),
        netMin: toInt(e.netMin, 0, 0)
      }))
    : [];
  merged.absences = Array.isArray(src.absences)
    ? src.absences.filter(a => a && typeof a === 'object').map(a => Object.assign({}, a, {
        type: (a.type === 'sick' || a.type === 'holiday' || a.type === 'vacation_carry') ? a.type : 'vacation'
      }))
    : [];
  merged.events = Array.isArray(src.events) ? src.events.filter(ev => ev && typeof ev === 'object') : [];
  merged.tasks = Array.isArray(src.tasks)
    ? src.tasks.filter(tk => tk && typeof tk === 'object').map(tk => Object.assign({}, tk, {
        priority: (tk.priority === 'p1' || tk.priority === 'p2' || tk.priority === 'p3') ? tk.priority : 'p3',
        status: (tk.status === 'todo' || tk.status === 'doing' || tk.status === 'done') ? tk.status : 'todo'
      }))
    : [];
  merged.reminders = Array.isArray(src.reminders) ? src.reminders.filter(r => r && typeof r === 'object') : [];
  return merged;
}
function loadState(){
  const raw = rawGet(STORAGE_KEY);
  if(!raw) return defaultState();
  try{
    return normalizeBackupObj(JSON.parse(raw));
  }catch(e){
    return defaultState();
  }
}
function storageErrorMessage(reason){
  if(reason === 'quota') return t('msg.saveQuota');
  if(reason === 'unavailable') return t('msg.saveUnavailable');
  return t('msg.saveFailed');
}
function storageUsageBytes(){
  try{
    const raw = state ? JSON.stringify(state) : (rawGet(STORAGE_KEY) || '');
    return new Blob([raw]).size;
  }catch(e){
    const raw = rawGet(STORAGE_KEY) || '';
    return raw.length * 2;
  }
}
function formatBytesKB(bytes){
  const kb = Math.max(0.1, bytes / 1024);
  const sep = (state && state.settings && state.settings.lang === 'en') ? '.' : ',';
  return (kb >= 100 ? String(Math.round(kb)) : kb.toFixed(1).replace('.', sep)) + ' KB';
}
function syncInlineStorageAlert(){
  const root = $('viewRoot');
  if(!root) return;
  const existing = root.querySelector('.storage-alert');
  if(storageError){
    if(existing) existing.outerHTML = renderStorageAlertHtml();
    else root.insertAdjacentHTML('afterbegin', renderStorageAlertHtml());
  } else if(existing){
    existing.remove();
  }
}
function saveState(){
  let payload;
  try{
    payload = JSON.stringify(state);
  }catch(e){
    storageError = 'failed';
    console.warn('save serialize failed', e);
    showStorageWarning();
    syncInlineStorageAlert();
    return false;
  }
  const res = rawSet(STORAGE_KEY, payload);
  if(!res.ok){
    storageError = res.reason || 'failed';
    console.warn('save failed (' + storageError + ')', res.error);
    showStorageWarning();
    syncInlineStorageAlert();
    return false;
  }
  if(storageError){
    storageError = null;
    clearStorageWarning();
    syncInlineStorageAlert();
  }
  return true;
}
function uid(prefix){
  return prefix+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
}

/* ==================== HOLIDAYS ==================== */
function easterSunday(year){
  const a=year%19, b=Math.floor(year/100), c=year%100;
  const d=Math.floor(b/4), e=b%4, f=Math.floor((b+8)/25);
  const g=Math.floor((b-f+1)/3), h=(19*a+b-d-g+15)%30;
  const i=Math.floor(c/4), k=c%4, l=(32+2*e+2*i-h-k)%7;
  const m=Math.floor((a+11*h+22*l)/451);
  const month=Math.floor((h+l-7*m+114)/31);
  const day=((h+l-7*m+114)%31)+1;
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

const HOLIDAYS_DE_BASE = [
  {code:'neujahr',de:'Neujahr',en:"New Year's Day",get:y=>`${y}-01-01`},
  {code:'karfreitag',de:'Karfreitag',en:'Good Friday',get:y=>addDays(easterSunday(y),-2)},
  {code:'ostermontag',de:'Ostermontag',en:'Easter Monday',get:y=>addDays(easterSunday(y),1)},
  {code:'tagDerArbeit',de:'Tag der Arbeit',en:'Labour Day',get:y=>`${y}-05-01`},
  {code:'himmelfahrt',de:'Christi Himmelfahrt',en:'Ascension Day',get:y=>addDays(easterSunday(y),39)},
  {code:'pfingstmontag',de:'Pfingstmontag',en:'Whit Monday',get:y=>addDays(easterSunday(y),50)},
  {code:'deutscheEinheit',de:'Tag der Deutschen Einheit',en:'German Unity Day',get:y=>`${y}-10-03`},
  {code:'weihnachten1',de:'1. Weihnachtstag',en:'Christmas Day',get:y=>`${y}-12-25`},
  {code:'weihnachten2',de:'2. Weihnachtstag',en:'2nd Christmas Day',get:y=>`${y}-12-26`}
];

const HOLIDAYS_AT = [
  {code:'at_neujahr',de:'Neujahr',en:"New Year's Day",get:y=>`${y}-01-01`},
  {code:'at_heiligeDrei',de:'Heilige Drei Könige',en:'Epiphany',get:y=>`${y}-01-06`},
  {code:'at_ostermontag',de:'Ostermontag',en:'Easter Monday',get:y=>addDays(easterSunday(y),1)},
  {code:'at_staatsfeiertag',de:'Staatsfeiertag',en:'State Holiday',get:y=>`${y}-05-01`},
  {code:'at_himmelfahrt',de:'Christi Himmelfahrt',en:'Ascension Day',get:y=>addDays(easterSunday(y),39)},
  {code:'at_pfingstmontag',de:'Pfingstmontag',en:'Whit Monday',get:y=>addDays(easterSunday(y),50)},
  {code:'at_fronleichnam',de:'Fronleichnam',en:'Corpus Christi',get:y=>addDays(easterSunday(y),60)},
  {code:'at_mariaHimmelfahrt',de:'Mariä Himmelfahrt',en:'Assumption',get:y=>`${y}-08-15`},
  {code:'at_nationalfeiertag',de:'Nationalfeiertag',en:'National Day',get:y=>`${y}-10-26`},
  {code:'at_allerheiligen',de:'Allerheiligen',en:'All Saints',get:y=>`${y}-11-01`},
  {code:'at_mariaEmpfaengnis',de:'Mariä Empfängnis',en:'Immaculate Conception',get:y=>`${y}-12-08`},
  {code:'at_christtag',de:'Christtag',en:'Christmas Day',get:y=>`${y}-12-25`},
  {code:'at_stefanitag',de:'Stefanitag',en:"St. Stephen's Day",get:y=>`${y}-12-26`}
];

const HOLIDAYS_CH = [
  {code:'ch_neujahr',de:'Neujahr',en:"New Year's Day",get:y=>`${y}-01-01`},
  {code:'ch_auffahrt',de:'Auffahrt',en:'Ascension Day',get:y=>addDays(easterSunday(y),39)},
  {code:'ch_bundesfeier',de:'Bundesfeier',en:'Swiss National Day',get:y=>`${y}-08-01`},
  {code:'ch_weihnachten',de:'Weihnachten',en:'Christmas Day',get:y=>`${y}-12-25`}
];

const SPECIFIC_HOLIDAYS = {
  heiligeDreiKoenige:{de:'Heilige Drei Könige',en:'Epiphany',get:y=>`${y}-01-06`},
  fronleichnam:{de:'Fronleichnam',en:'Corpus Christi',get:y=>addDays(easterSunday(y),60)},
  mariaHimmelfahrt:{de:'Mariä Himmelfahrt',en:'Assumption',get:y=>`${y}-08-15`},
  allerheiligen:{de:'Allerheiligen',en:'All Saints',get:y=>`${y}-11-01`},
  frauentag:{de:'Internationaler Frauentag',en:"International Women's Day",get:y=>`${y}-03-08`},
  ostersonntag:{de:'Ostersonntag',en:'Easter Sunday',get:y=>easterSunday(y)},
  pfingstsonntag:{de:'Pfingstsonntag',en:'Whit Sunday',get:y=>addDays(easterSunday(y),49)},
  reformationstag:{de:'Reformationstag',en:'Reformation Day',get:y=>`${y}-10-31`},
  bussbettag:{de:'Buß- und Bettag',en:'Repentance Day',get:y=>{
    const d = new Date(y,10,22);
    while(d.getDay()!==3) d.setDate(d.getDate()-1);
    return ymdFromDate(d);
  }},
  weltkindertag:{de:'Weltkindertag',en:"World Children's Day",get:y=>`${y}-09-20`},
  augsburgerFriedensfest:{de:'Augsburger Hohes Friedensfest',en:'Augsburg High Peace Festival',get:y=>`${y}-08-08`}
};

const STATE_HOLIDAYS = {
  BW:['heiligeDreiKoenige','fronleichnam','allerheiligen'],
  BY:['heiligeDreiKoenige','fronleichnam','mariaHimmelfahrt','allerheiligen'],
  BE:['frauentag'],
  BB:['ostersonntag','pfingstsonntag'],
  HB:['reformationstag'],
  HH:['reformationstag'],
  HE:['fronleichnam'],
  MV:['frauentag','reformationstag'],
  NI:['reformationstag'],
  NW:['fronleichnam','allerheiligen'],
  RP:['fronleichnam','allerheiligen'],
  SL:['fronleichnam','mariaHimmelfahrt','allerheiligen'],
  SN:['reformationstag','bussbettag'],
  ST:['heiligeDreiKoenige','reformationstag'],
  SH:['reformationstag'],
  TH:['weltkindertag','reformationstag']
};

function getHolidaysForYear(year, settingsOverride){
  const s = settingsOverride || state.settings;
  const loc = s.workLocation || 'BE';
  const lang = s.lang || 'de';
  const out = [];
  if(loc === 'NONE') return out;
  const disabled = s.disabledHolidays || [];

  if(loc === 'AT'){
    HOLIDAYS_AT.forEach(h => out.push({date:h.get(year), code:h.code, name: lang==='de'?h.de:h.en}));
  } else if(loc === 'CH'){
    HOLIDAYS_CH.forEach(h => out.push({date:h.get(year), code:h.code, name: lang==='de'?h.de:h.en}));
  } else {
    HOLIDAYS_DE_BASE.forEach(h => out.push({date:h.get(year), code:h.code, name: lang==='de'?h.de:h.en}));
    const specific = STATE_HOLIDAYS[loc] || [];
    specific.forEach(code => {
      if(disabled.indexOf(code) !== -1) return;
      const h = SPECIFIC_HOLIDAYS[code];
      if(h) out.push({date:h.get(year), code, name: lang==='de'?h.de:h.en});
    });
    const city = (s.city||'').toLowerCase();
    if(city.indexOf('augsburg') !== -1){
      if(disabled.indexOf('augsburgerFriedensfest') === -1){
        const h = SPECIFIC_HOLIDAYS.augsburgerFriedensfest;
        out.push({date:h.get(year), code:'augsburgerFriedensfest', name: lang==='de'?h.de:h.en});
      }
    }
    if(city.indexOf('sorb') !== -1){
      if((loc==='SN' || loc==='TH') && disabled.indexOf('fronleichnam') === -1){
        const h = SPECIFIC_HOLIDAYS.fronleichnam;
        out.push({date:h.get(year), code:'fronleichnam', name: lang==='de'?h.de:h.en});
      }
    }
  }
  const seen = {};
  return out.filter(h => {
    const k = h.date+'|'+h.code;
    if(seen[k]) return false;
    seen[k] = true; return true;
  });
}

function expandDateRange(from, to){
  const out = [];
  let cur = from;
  let guard = 0;
  while(cur <= to && guard < 400){
    out.push(cur);
    cur = addDays(cur, 1);
    guard++;
  }
  return out;
}

function absenceMatchesDate(a, dateYmd){
  if(!a || !a.date) return false;
  if(a.date === dateYmd) return true;
  return !!(a.dateTo && a.dateTo >= a.date && dateYmd >= a.date && dateYmd <= a.dateTo);
}

function hasAbsenceTypeOn(dateYmd, type){
  return state.absences.some(a => a.type === type && absenceMatchesDate(a, dateYmd));
}

function getCustomHolidaysOn(dateYmd){
  return state.absences.filter(a => a.type === 'holiday' && absenceMatchesDate(a, dateYmd));
}

function isVacationType(type){
  return type === 'vacation' || type === 'vacation_carry';
}

function getAbsenceTypeOn(dateYmd){
  if(hasAbsenceTypeOn(dateYmd, 'holiday')) return 'holiday';
  if(hasAbsenceTypeOn(dateYmd, 'sick')) return 'sick';
  if(hasAbsenceTypeOn(dateYmd, 'vacation_carry')) return 'vacation_carry';
  if(hasAbsenceTypeOn(dateYmd, 'vacation')) return 'vacation';
  return null;
}

function getBlockReason(dateYmd){
  if(isWeekend(dateYmd)) return {type:'weekend', key:'warn.weekend'};
  const year = parseYMD(dateYmd).y;
  const hol = getHolidaysForYear(year).find(h => h.date === dateYmd);
  if(hol) return {type:'holiday', key:'warn.holiday', name:hol.name};
  const customHol = getCustomHolidaysOn(dateYmd)[0];
  if(customHol) return {type:'holiday', key:'warn.holiday', name:(customHol.note || '').trim()};
  if(hasAbsenceTypeOn(dateYmd, 'sick')) return {type:'sick', key:'warn.sick'};
  if(hasAbsenceTypeOn(dateYmd, 'vacation_carry')) return {type:'vacation_carry', key:'warn.vacationCarry'};
  if(hasAbsenceTypeOn(dateYmd, 'vacation')) return {type:'vacation', key:'warn.vacation'};
  return null;
}

function formatBlockReason(block){
  if(!block) return '';
  const base = t(block.key);
  return block.name ? `${base} (${block.name})` : base;
}

function isNonWorkingDay(dateYmd){
  if(isWeekend(dateYmd)) return true;
  const y = parseYMD(dateYmd).y;
  if(getHolidaysForYear(y).some(h => h.date === dateYmd)) return true;
  if(hasAbsenceTypeOn(dateYmd, 'holiday')) return true;
  return false;
}
function isVacationOn(dateYmd){
  return (hasAbsenceTypeOn(dateYmd, 'vacation') || hasAbsenceTypeOn(dateYmd, 'vacation_carry')) &&
    !isNonWorkingDay(dateYmd) && !hasAbsenceTypeOn(dateYmd, 'sick');
}

/* ==================== PROJECT HELPERS ==================== */
function projectName(p){
  if(!p) return '';
  if(p.custom) return (state.settings.lang==='en' && p.nameEn ? p.nameEn : p.name) || '?';
  return t('project.'+p.key);
}
function getProject(id){
  return state.settings.projects.find(p=>p.id===id) || null;
}
function getStandardProject(){
  if(!state || !state.settings || !Array.isArray(state.settings.projects)) return null;
  return state.settings.projects.find(p=>p.id==='p_general') || state.settings.projects[0] || null;
}
function isStandardProject(p){
  if(!p) return false;
  const std = getStandardProject();
  return !!(std && p.id === std.id);
}
function getProjectDisplayById(id){
  const p = getProject(id);
  if(p) return projectName(p);
  return t('project.general');
}

/* ==================== HASHTAG HELPERS ==================== */
function getHashtag(id){ return state.settings.hashtags.find(h=>h.id===id) || null; }
function hashtagLabel(h){
  if(!h) return '';
  if(h.custom || !h.key) return h.tag || '';
  return t('hashtag.' + h.key);
}
function renderHashtagChips(ids){
  if(!ids || !ids.length) return '';
  return ids.map(id => {
    const h = getHashtag(id);
    if(!h) return '';
    return `<span class="chip" style="background:${sanitizeColor(h.color)};color:#fff">${escapeHtml(hashtagLabel(h))}</span>`;
  }).join(' ');
}

/* ==================== TIME ENTRY HELPERS ==================== */
function getEntriesOnDate(date, mode){
  return state.timeEntries.filter(e => e.date === date && (!mode || e.mode === mode));
}

/* ==================== CALCULATIONS ==================== */
function entryGrossMinutes(e){
  if(!e) return 0;
  const sm = toMin(e.start);
  const em = toMin(e.end);
  if(sm != null && em != null && em > sm) return em - sm;
  return Math.max(0, (e.netMin || 0) + (e.breakMin || 0) + Math.max(0, e.interruptionMin || 0));
}
function otherBreakMinutesOnDate(dateYmd, excludeId){
  return state.timeEntries
    .filter(e => e.date === dateYmd && (!excludeId || e.id !== excludeId))
    .reduce((sum, e) => sum + Math.max(0, e.breakMin || 0), 0);
}
function otherInterruptionMinutesOnDate(dateYmd, excludeId){
  return state.timeEntries
    .filter(e => e.date === dateYmd && (!excludeId || e.id !== excludeId))
    .reduce((sum, e) => sum + Math.max(0, e.interruptionMin || 0), 0);
}
function calcDayWorkSummary(dateYmd){
  if(!dateYmd || getBlockReason(dateYmd)){
    return {blocked:true, entries:[], grossMin:0, breakMin:0, effectiveBreakMin:0, interruptionMin:0, netMin:0, officeNet:0, hoNet:0, startMin:null, endMin:null};
  }
  const entries = state.timeEntries.filter(e => e.date === dateYmd);
  if(!entries.length){
    return {blocked:false, entries:[], grossMin:0, breakMin:0, effectiveBreakMin:0, interruptionMin:0, netMin:0, officeNet:0, hoNet:0, startMin:null, endMin:null};
  }
  let grossMin = 0, breakMin = 0, interruptionMin = 0, rawOfficeNet = 0, rawHoNet = 0;
  let startMin = null, endMin = null;
  entries.forEach(e => {
    const g = entryGrossMinutes(e);
    const br = Math.max(0, e.breakMin || 0);
    const intr = Math.max(0, e.interruptionMin || 0);
    const rawNet = Math.max(0, g - br - intr);
    grossMin += g;
    breakMin += br;
    interruptionMin += intr;
    if(e.mode === 'ho') rawHoNet += rawNet;
    else rawOfficeNet += rawNet;
    const sm = toMin(e.start);
    const em = toMin(e.end);
    if(sm != null && (startMin == null || sm < startMin)) startMin = sm;
    if(em != null && (endMin == null || em > endMin)) endMin = em;
  });
  const minBr = Math.max(0, state.settings.minBreakMinutes || 0);
  const effectiveBreakMin = Math.max(breakMin, minBr);
  const netMin = Math.max(0, grossMin - effectiveBreakMin - interruptionMin);
  const rawTotal = rawOfficeNet + rawHoNet;
  let officeNet = 0, hoNet = 0;
  if(rawTotal > 0){
    if(effectiveBreakMin === breakMin){
      officeNet = rawOfficeNet;
      hoNet = rawHoNet;
    } else {
      officeNet = Math.round(netMin * (rawOfficeNet / rawTotal));
      hoNet = netMin - officeNet;
    }
  }
  return {blocked:false, entries, grossMin, breakMin, effectiveBreakMin, interruptionMin, netMin, officeNet, hoNet, startMin, endMin};
}
function dailyNetByDate(){
  const dates = new Set();
  state.timeEntries.forEach(e => { if(e && e.date) dates.add(e.date); });
  const map = {};
  dates.forEach(dt => {
    const d = calcDayWorkSummary(dt);
    if(!d.blocked && d.entries.length){
      map[dt] = d.netMin;
    }
  });
  return map;
}
function totalGleitzeit(){
  const map = dailyNetByDate();
  const target = dailyTargetMinutes();
  let delta = state.settings.carryOverMinutes || 0;
  for(const date in map){
    delta += map[date] - target;
  }
  return delta;
}
function weekSummary(startDateYmd){
  const days = [];
  let weekNet = 0;
  for(let i=0;i<7;i++){
    const d = addDays(startDateYmd, i);
    const sum = calcDayWorkSummary(d);
    days.push({date:d, officeNet:sum.officeNet, hoNet:sum.hoNet, total:sum.netMin, weekend:isWeekend(d)});
    weekNet += sum.netMin;
  }
  return {days, weekNet};
}
function startOfWeek(dateYmd){
  const d = dow(dateYmd);
  const offset = d===0 ? -6 : 1-d;
  return addDays(dateYmd, offset);
}
function hoNetOnDate(date){
  return getEntriesOnDate(date, 'ho').reduce((s,e)=>s+e.netMin,0);
}
function hoNetToday(){ return hoNetOnDate(todayStr()); }

function vacationCarryEntitlement(year){
  const y = String(year || new Date().getFullYear());
  const map = (state && state.settings && state.settings.vacationCarryByYear) || {};
  return Math.max(0, parseInt(map[y], 10) || 0);
}
function setVacationCarryEntitlement(year, days){
  const y = String(year || new Date().getFullYear());
  if(!state.settings.vacationCarryByYear || typeof state.settings.vacationCarryByYear !== 'object'){
    state.settings.vacationCarryByYear = {};
  }
  const n = Math.max(0, parseInt(days, 10) || 0);
  if(n > 0) state.settings.vacationCarryByYear[y] = n;
  else delete state.settings.vacationCarryByYear[y];
  saveState();
}
function absenceOverlapsYear(a, year){
  if(!a || !a.date) return false;
  const fromY = parseYMD(a.date).y;
  const toY = (a.dateTo && a.dateTo >= a.date) ? parseYMD(a.dateTo).y : fromY;
  return year >= fromY && year <= toY;
}
function absenceCountsDate(type, dt){
  if(isNonWorkingDay(dt)) return false;
  if(isVacationType(type) && hasAbsenceTypeOn(dt, 'sick')) return false;
  if(type === 'vacation' && hasAbsenceTypeOn(dt, 'vacation_carry')) return false;
  return true;
}
function absenceEffectiveDaysInYear(a, year){
  if(!a || !a.date) return 0;
  const from = a.date;
  const to = (a.dateTo && a.dateTo !== a.date) ? a.dateTo : a.date;
  if(to < from) return 0;
  let count = 0;
  expandDateRange(from, to).forEach(dt => {
    if(parseYMD(dt).y !== year) return;
    if(absenceCountsDate(a.type, dt)) count++;
  });
  return count;
}
function absenceDaysUsed(type, year){
  const y = year || new Date().getFullYear();
  const dates = new Set();
  state.absences.forEach(a => {
    if(a.type !== type) return;
    const from = a.date;
    const to = (a.dateTo && a.dateTo !== a.date) ? a.dateTo : a.date;
    if(!from || to < from) return;
    expandDateRange(from, to).forEach(dt => {
      if(parseYMD(dt).y !== y) return;
      if(!absenceCountsDate(type, dt)) return;
      dates.add(dt);
    });
  });
  return dates.size;
}
function vacationUsed(year){ return absenceDaysUsed('vacation', year); }
function vacationCarryUsed(year){ return absenceDaysUsed('vacation_carry', year); }
function sickUsed(year){ return absenceDaysUsed('sick', year); }

/* ==================== STATISTICS ENGINE ==================== */
function fmtSignedHM(min){
  if(min == null || isNaN(min)) return '–';
  if(min > 0) return '+' + fmtHM(min);
  return fmtHM(min);
}
function daysInMonth(year, month){
  return new Date(year, month, 0).getDate();
}
function isoWeekInfo(dateYmd){
  const {y, m, d} = parseYMD(dateYmd);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const isoYear = dt.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const kw = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
  return {kw, isoYear, weekStart: startOfWeek(dateYmd)};
}
function computeStatsForPeriod(period, year, month){
  const targetPerDay = dailyTargetMinutes();
  const y = year || new Date().getFullYear();
  const m = month || (new Date().getMonth() + 1);
  const prefix = period === 'month' ? `${y}-${pad2(m)}` : (period === 'year' ? `${y}-` : '');

  const dateSet = new Set();
  state.timeEntries.forEach(e => {
    if(!e || !e.date) return;
    if(period !== 'all' && !e.date.startsWith(prefix)) return;
    dateSet.add(e.date);
  });

  const byDate = {};
  const projMap = {};
  let totalNetMin = 0;
  let totalBreakMin = 0;
  let officeMin = 0;
  let hoMin = 0;

  Array.from(dateSet).sort().forEach(dt => {
    const sum = calcDayWorkSummary(dt);
    if(sum.blocked || !sum.entries.length) return;
    byDate[dt] = {
      date: dt,
      netMin: sum.netMin,
      breakMin: sum.effectiveBreakMin,
      officeMin: sum.officeNet,
      hoMin: sum.hoNet,
      startMin: sum.startMin,
      endMin: sum.endMin
    };
    totalNetMin += sum.netMin;
    totalBreakMin += sum.effectiveBreakMin;
    officeMin += sum.officeNet;
    hoMin += sum.hoNet;

    const rawDaySum = sum.entries.reduce((acc, e) => acc + Math.max(0, entryGrossMinutes(e) - Math.max(0, e.breakMin || 0) - Math.max(0, e.interruptionMin || 0)), 0);
    let allocated = 0;
    sum.entries.forEach((e, idx) => {
      const pid = e.projectId || (getStandardProject() ? getStandardProject().id : 'p_general');
      const rawNet = Math.max(0, entryGrossMinutes(e) - Math.max(0, e.breakMin || 0) - Math.max(0, e.interruptionMin || 0));
      let pNet = rawNet;
      if(sum.effectiveBreakMin !== sum.breakMin){
        if(idx === sum.entries.length - 1){
          pNet = Math.max(0, sum.netMin - allocated);
        } else {
          pNet = rawDaySum > 0 ? Math.round(sum.netMin * (rawNet / rawDaySum)) : 0;
        }
      }
      allocated += pNet;
      projMap[pid] = (projMap[pid] || 0) + pNet;
    });
  });

  const sortedDates = Object.keys(byDate).sort();
  const workedDays = sortedDates.length;
  const targetBookedMin = workedDays * targetPerDay;
  const carryAll = period === 'all' ? (state.settings.carryOverMinutes || 0) : 0;
  const flexMin = totalNetMin - targetBookedMin + carryAll;
  const avgDayMin = workedDays ? Math.round(totalNetMin / workedDays) : 0;
  const avgBreakMin = workedDays ? Math.round(totalBreakMin / workedDays) : 0;

  let startSum = 0, startCnt = 0, earliestStart = null;
  let endSum = 0, endCnt = 0, latestEnd = null;
  let officeDays = 0, hoDays = 0, mixedDays = 0;
  const weekMap = {};

  sortedDates.forEach(dt => {
    const d = byDate[dt];
    if(d.startMin != null){
      startSum += d.startMin; startCnt++;
      if(earliestStart == null || d.startMin < earliestStart) earliestStart = d.startMin;
    }
    if(d.endMin != null){
      endSum += d.endMin; endCnt++;
      if(latestEnd == null || d.endMin > latestEnd) latestEnd = d.endMin;
    }
    if(d.officeMin > 0 && d.hoMin > 0) mixedDays++;
    else if(d.hoMin > 0) hoDays++;
    else if(d.officeMin > 0) officeDays++;

    const wi = isoWeekInfo(dt);
    const wKey = `${wi.isoYear}-W${pad2(wi.kw)}`;
    if(!weekMap[wKey]){
      weekMap[wKey] = {key:wKey, kw:wi.kw, isoYear:wi.isoYear, weekStart:wi.weekStart, days:0, netMin:0};
    }
    weekMap[wKey].days++;
    weekMap[wKey].netMin += d.netMin;
  });

  const avgStartMin = startCnt ? Math.round(startSum / startCnt) : null;
  const avgEndMin = endCnt ? Math.round(endSum / endCnt) : null;
  const avgSpanMin = (avgStartMin != null && avgEndMin != null && avgEndMin > avgStartMin) ? (avgEndMin - avgStartMin) : null;
  const hoPct = totalNetMin > 0 ? Math.round((hoMin / totalNetMin) * 100) : 0;
  const officePct = totalNetMin > 0 ? (100 - hoPct) : 0;

  const weeks = Object.values(weekMap)
    .sort((a,b) => a.key.localeCompare(b.key))
    .map(w => {
      const targetMin = w.days * targetPerDay;
      return Object.assign({}, w, {targetMin, deltaMin: w.netMin - targetMin});
    });

  /* Flextime cumulative trend */
  const trendPoints = [];
  if(period === 'month'){
    let cum = 0;
    if(sortedDates.length === 1){
      trendPoints.push({label:'0', val:0});
    }
    sortedDates.forEach(dt => {
      cum += byDate[dt].netMin - targetPerDay;
      trendPoints.push({label:`${parseYMD(dt).d}.`, date:dt, val:cum});
    });
  } else if(period === 'year'){
    const mNames = monthNames().map(n => n.slice(0, 3));
    const byM = {};
    sortedDates.forEach(dt => {
      const mm = parseYMD(dt).m;
      byM[mm] = (byM[mm] || 0) + (byDate[dt].netMin - targetPerDay);
    });
    const activeMonths = Object.keys(byM).map(Number).sort((a,b)=>a-b);
    if(activeMonths.length){
      const maxM = activeMonths[activeMonths.length - 1];
      let cum = 0;
      for(let mm = 1; mm <= maxM; mm++){
        cum += byM[mm] || 0;
        trendPoints.push({label:mNames[mm - 1], val:cum});
      }
      if(trendPoints.length === 1) trendPoints.unshift({label:'', val:0});
    }
  } else {
    const byYM = {};
    sortedDates.forEach(dt => {
      const ym = dt.slice(0, 7);
      byYM[ym] = (byYM[ym] || 0) + (byDate[dt].netMin - targetPerDay);
    });
    const yms = Object.keys(byYM).sort();
    let cum = state.settings.carryOverMinutes || 0;
    if(yms.length === 1) trendPoints.push({label:'', val:cum});
    yms.forEach(ym => {
      cum += byYM[ym];
      const {y:yy, m:mm} = parseYMD(ym + '-01');
      trendPoints.push({label:`${pad2(mm)}/${String(yy).slice(2)}`, val:cum});
    });
  }

  /* Absences & calendar workdays in period */
  let vacDays = 0, carryDays = 0, sickDays = 0, holidayDays = 0, periodWorkdays = 0;
  if(period === 'month' || period === 'year'){
    const startDt = period === 'month' ? `${y}-${pad2(m)}-01` : `${y}-01-01`;
    const endDt = period === 'month' ? `${y}-${pad2(m)}-${pad2(daysInMonth(y, m))}` : `${y}-12-31`;
    const holSet = new Set(getHolidaysForYear(y).map(h => h.date));
    const customHolSet = new Set();
    const sickSet = new Set();
    const carrySet = new Set();
    const vacSet = new Set();

    state.absences.forEach(a => {
      if(!a || !a.date) return;
      const to = (a.dateTo && a.dateTo >= a.date) ? a.dateTo : a.date;
      if(to < startDt || a.date > endDt) return;
      const fromClamped = a.date < startDt ? startDt : a.date;
      const toClamped = to > endDt ? endDt : to;
      expandDateRange(fromClamped, toClamped).forEach(dt => {
        if(a.type === 'holiday') customHolSet.add(dt);
        else if(a.type === 'sick') sickSet.add(dt);
        else if(a.type === 'vacation_carry') carrySet.add(dt);
        else if(a.type === 'vacation') vacSet.add(dt);
      });
    });

    expandDateRange(startDt, endDt).forEach(dt => {
      if(isWeekend(dt)) return;
      if(holSet.has(dt) || customHolSet.has(dt)){ holidayDays++; return; }
      if(sickSet.has(dt)){ sickDays++; return; }
      if(carrySet.has(dt)){ carryDays++; return; }
      if(vacSet.has(dt)){ vacDays++; return; }
      periodWorkdays++;
    });
  } else {
    const years = new Set([new Date().getFullYear()]);
    state.absences.forEach(a => {
      if(!a || !a.date) return;
      const fy = parseYMD(a.date).y;
      const ty = (a.dateTo && a.dateTo >= a.date) ? parseYMD(a.dateTo).y : fy;
      for(let yy = fy; yy <= ty; yy++) years.add(yy);
    });
    years.forEach(yy => {
      vacDays += vacationUsed(yy);
      carryDays += vacationCarryUsed(yy);
      sickDays += sickUsed(yy);
    });
  }

  const projects = Object.keys(projMap)
    .map(pid => {
      const p = getProject(pid);
      const net = projMap[pid];
      return {
        id: pid,
        name: p ? projectName(p) : t('project.general'),
        color: sanitizeColor(p && p.color, '#4a587a'),
        netMin: net,
        pct: totalNetMin > 0 ? Math.round((net / totalNetMin) * 100) : 0
      };
    })
    .sort((a,b) => b.netMin - a.netMin);

  return {
    period, year:y, month:m,
    workedDays, totalNetMin, totalBreakMin, targetPerDay, targetBookedMin,
    flexMin, avgDayMin, avgBreakMin,
    officeMin, hoMin, officePct, hoPct, officeDays, hoDays, mixedDays,
    avgStartMin, avgEndMin, earliestStart, latestEnd, avgSpanMin,
    weeks, trendPoints,
    vacDays, carryDays, sickDays, holidayDays, periodWorkdays,
    projects
  };
}

/* ==================== TOAST / ERROR ==================== */
let toastTimer = null;
function toast(msg, iconName){
  if(storageError && (msg === t('msg.saved') || msg === t('msg.added') || msg === t('msg.deleted'))){
    return;
  }
  if(toastTimer) clearTimeout(toastTimer);
  const old = qs('.toast');
  if(old) old.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  if(iconName){
    el.innerHTML = `${ico(iconName)}<span>${escapeHtml(msg)}</span>`;
  } else {
    el.textContent = msg;
  }
  document.body.appendChild(el);
  toastTimer = setTimeout(()=>{ el.remove(); }, 2200);
}

function showError(msg, opts){
  const b = $('errorBanner');
  if(!b) return;
  const textEl = $('errorBannerText');
  const actBtn = $('errorBannerAction');
  if(textEl) textEl.textContent = msg;
  if(actBtn){
    if(opts && opts.actionLabel){
      actBtn.textContent = opts.actionLabel;
      actBtn.hidden = false;
    } else {
      actBtn.hidden = true;
    }
  }
  b.dataset.storageWarning = (opts && opts.storageWarning) ? '1' : '';
  b.hidden = false;
  clearTimeout(showError._t);
  if(!(opts && opts.persistent)){
    showError._t = setTimeout(()=>{ b.hidden = true; }, 5000);
  }
}

function showStorageWarning(){
  if(!storageError) return;
  showError(storageErrorMessage(storageError), {
    persistent: true,
    storageWarning: true,
    actionLabel: t('set.createBackup')
  });
}

function clearStorageWarning(){
  const b = $('errorBanner');
  if(!b) return;
  if(b.dataset.storageWarning === '1'){
    clearTimeout(showError._t);
    b.hidden = true;
    b.dataset.storageWarning = '';
    const actBtn = $('errorBannerAction');
    if(actBtn) actBtn.hidden = true;
  }
}

function renderStorageAlertHtml(){
  if(!storageError) return '';
  return `<div class="storage-alert" role="alert">
    <span class="storage-alert-msg">${ico('alert')}<span>${escapeHtml(storageErrorMessage(storageError))}</span></span>
    <button type="button" class="btn btn-sm" data-action="export-json">${ico('save')} ${escapeHtml(t('set.createBackup'))}</button>
  </div>`;
}

window.addEventListener('error', function(e){
  const msg = (e && e.message) || '';
  if(!msg) return;
  if(msg === 'Script error.') return;
  if(!e.filename || (e.filename.indexOf('app.js') === -1 && e.filename.indexOf('index.html') === -1 && e.filename.indexOf('info.html') === -1)){
    if(!e.filename) return;
  }
  if(e.filename && (e.filename.indexOf('chrome-extension://') !== -1 || e.filename.indexOf('moz-extension://') !== -1)) return;
  const lineLbl = (state && state.settings && state.settings.lang === 'en') ? 'line' : 'Zeile';
  showError(t('msg.error') + ': ' + msg + (e.lineno ? ' (' + lineLbl + ' ' + e.lineno + ')' : ''));
});
window.addEventListener('unhandledrejection', function(e){
  const r = e && e.reason;
  if(!r) return;
  const msg = r.message || String(r);
  if(msg.indexOf('Script error') !== -1) return;
});

/* ==================== THEME ==================== */
function applyTheme(){
  document.body.setAttribute('data-theme', state.settings.theme);
  const tc = $('themeColor');
  if(tc) tc.setAttribute('content', state.settings.theme==='dark' ? '#151a22' : '#4a587a');
  const ic = $('themeIcon');
  if(ic) ic.innerHTML = state.settings.theme==='dark' ? ico('sun') : ico('moon');
}

window.addEventListener('storage', function(e){
  if(e.key !== STORAGE_KEY || !e.newValue || !state) return;
  try{
    const incoming = JSON.parse(e.newValue);
    const settings = incoming && incoming.settings;
    if(!settings) return;
    const nextLang = settings.lang === 'en' || settings.lang === 'de' ? settings.lang : null;
    const nextTheme = settings.theme === 'dark' || settings.theme === 'light' ? settings.theme : null;
    const langChanged = nextLang && nextLang !== state.settings.lang;
    const themeChanged = nextTheme && nextTheme !== state.settings.theme;
    if(!langChanged && !themeChanged) return;
    if(nextLang) state.settings.lang = nextLang;
    if(nextTheme) state.settings.theme = nextTheme;
    if(themeChanged) applyTheme();
    if(langChanged){
      $('langLabel').textContent = state.settings.lang.toUpperCase();
      document.documentElement.lang = state.settings.lang;
      updateHeaderLabels();
      renderView();
      if(storageError) showStorageWarning();
      if(updateBannerActive) showUpdateBanner();
    }
  }catch(err){
    console.warn('Preference sync failed:', err);
  }
});

/* ==================== APPLE TOUCH ICON (prefer icon.png, Canvas fallback) ==================== */
function buildAppleTouchIcon(){
  const link = document.getElementById('appleIcon');
  if(!link) return;
  const renderFallback = () => {
    try{
      const size = 180;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      if(!ctx) return;
      const bg = ctx.createLinearGradient(0, 0, size, size);
      bg.addColorStop(0, '#7b8fb3');
      bg.addColorStop(1, '#4a587a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
      const cx = size/2, cy = size/2, rad = size*0.34;
      ctx.save();
      ctx.shadowColor = 'rgba(15,23,42,0.25)';
      ctx.shadowBlur = size*0.05;
      ctx.shadowOffsetY = size*0.025;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI*2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#4a587a';
      const tw = size*0.038, th = size*0.065;
      const rr = (x,y,w,h,r) => {
        ctx.beginPath();
        ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
        ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
        ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
        ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
      };
      rr(cx - tw/2, cy - rad + size*0.06, tw, th, tw/2); ctx.fill();
      rr(cx + rad - size*0.125, cy - tw/2, th, tw, tw/2); ctx.fill();
      rr(cx - tw/2, cy + rad - size*0.06 - th, tw, th, tw/2); ctx.fill();
      rr(cx - rad + size*0.06, cy - tw/2, th, tw, tw/2); ctx.fill();
      ctx.strokeStyle = '#4a587a';
      ctx.lineWidth = size*0.052;
      ctx.lineCap = 'round';
      const a1 = -Math.PI * 0.75;
      const a2 = -Math.PI * 0.25;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a1)*rad*0.48, cy + Math.sin(a1)*rad*0.48); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a2)*rad*0.58, cy + Math.sin(a2)*rad*0.58); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, size*0.052, 0, Math.PI*2);
      ctx.fillStyle = '#4a587a'; ctx.fill();
      ctx.strokeStyle = '#7b8fb3';
      ctx.lineWidth = size*0.032;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI/2, -Math.PI/2 + Math.PI/3);
      ctx.stroke();
      const ang = -Math.PI/2 + Math.PI/3;
      const bx = cx + Math.cos(ang)*rad;
      const by = cy + Math.sin(ang)*rad;
      ctx.beginPath(); ctx.arc(bx, by, size*0.06, 0, Math.PI*2);
      ctx.fillStyle = '#7b8fb3'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = size*0.022; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - size*0.025, by);
      ctx.lineTo(bx - size*0.006, by + size*0.018);
      ctx.lineTo(bx + size*0.028, by - size*0.018);
      ctx.stroke();
      link.setAttribute('href', c.toDataURL('image/png'));
    }catch(e){ /* ignore */ }
  };
  const probe = new Image();
  probe.onerror = renderFallback;
  probe.src = 'icon-180.png';
}

/* ==================== RENDER: NAV ==================== */
const NAV_ITEMS = [
  {view:'dashboard', icon:'home', key:'nav.dashboard', shortKey:'nav.short.dashboard'},
  {view:'time', icon:'clock', key:'nav.time', shortKey:'nav.short.time'},
  {view:'absences', icon:'plane', key:'nav.absences', shortKey:'nav.short.absences'},
  {view:'calendar', icon:'calendar', key:'nav.calendar', shortKey:'nav.short.calendar'},
  {view:'tasks', icon:'tasks', key:'nav.tasks', shortKey:'nav.short.tasks'},
  {view:'reminders', icon:'bell', key:'nav.reminders', shortKey:'nav.short.reminders'}
];

function renderNav(){
  const activeView = (ui.view === 'settings' || ui.view === 'stats') ? null : ui.view;
  $('sidebarNav').innerHTML = NAV_ITEMS.map(n =>
    `<button data-action="nav" data-view="${n.view}" class="${activeView===n.view?'active':''}"${activeView===n.view?' aria-current="page"':''}>
      ${ico(n.icon)}<span>${escapeHtml(t(n.key))}</span>
    </button>`
  ).join('');
  $('bottomNav').innerHTML = NAV_ITEMS.map(n =>
    `<button data-action="nav" data-view="${n.view}" class="${activeView===n.view?'active':''}"${activeView===n.view?' aria-current="page"':''}>
      <span class="nav-ico">${ico(n.icon)}</span><span class="lbl">${escapeHtml(t(n.shortKey))}</span>
    </button>`
  ).join('');
  const stBtn = $('statsBtn');
  if(stBtn) stBtn.classList.toggle('active', ui.view === 'stats');
  const setBtn = $('settingsBtn');
  if(setBtn) setBtn.classList.toggle('active', ui.view === 'settings');
}

/* ==================== RENDER: VIEW ROUTER ==================== */
const VIEWS = {
  dashboard: renderDashboard,
  time: renderTime,
  stats: renderStats,
  absences: renderAbsences,
  calendar: renderCalendar,
  tasks: renderTasks,
  reminders: renderReminders,
  settings: renderSettings
};

function renderView(){
  const root = $('viewRoot');
  const fn = VIEWS[ui.view] || renderDashboard;
  root.innerHTML = renderStorageAlertHtml() + fn();
  if(ui.view === 'time' && ui.timeTab === 'office') updateOfficePreview();
  if(ui.view === 'time' && ui.timeTab === 'ho') updateHoPreview();
  renderNav();
  ui.officeAddNewForDate = null;
}

function renderDashboard(){
  const today = todayStr();
  const todaySum = calcDayWorkSummary(today);
  const todayEntries = todaySum.entries;
  const todayNet = todaySum.netMin;
  const weekStart = startOfWeek(today);
  const ws = weekSummary(weekStart);
  const weekTarget = dailyTargetMinutes() * 5;
  const curYear = parseYMD(today).y;
  const glz = totalGleitzeit();
  const vUsed = vacationUsed(curYear);
  const vEnt = state.settings.vacationDays;
  const vLeft = vEnt - vUsed;
  const cEnt = vacationCarryEntitlement(curYear);
  const cUsed = vacationCarryUsed(curYear);
  const cLeft = cEnt - cUsed;
  const carrySub = cEnt > 0
    ? ` · ${t('abs.carryShort')}: ${cLeft}/${cEnt}`
    : (cUsed > 0 ? ` · ${t('abs.carryShort')}: ${cUsed}` : '');
  const block = getBlockReason(today);
  const isWE = isWeekend(today);

  let html = `<h1 class="page-title">${t('dash.title')}</h1>
  <p class="page-sub">${weekdayName(today)} · ${formatDateHuman(today)}</p>`;

  html += renderQuickStartCard();

  if(backupNeedsNudge()){
    html += `<div class="backup-nudge">
      <span class="backup-nudge-msg">${ico('alert')} ${escapeHtml(t('set.backupNudgeShort'))}</span>
      <button class="btn" data-action="nav" data-view="settings">${ico('settings')} ${t('set.backup')}</button>
    </div>`;
  }

  html += renderMissingDaysNudge();

  if(block){
    html += `<div class="card" style="border-color:var(--text-muted);text-align:center;padding:20px">
      <div style="margin-bottom:6px;display:flex;justify-content:center;color:var(--text-muted)">${ico('moon')}</div>
      <div style="font-weight:600">${t('dash.noWork')}</div>
      <div class="muted" style="font-size:12px;margin-top:4px">${escapeHtml(formatBlockReason(block))}</div>
    </div>`;
  }

  html += `<div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">${t('dash.gleitzeit')} ${isWE?'<span class="we-badge">WE</span>':''}</div>
      <div class="kpi-value ${glz>0?'pos':(glz<0?'neg':'')}">${fmtHM(glz)}</div>
      <div class="kpi-sub">${t('time.carry')}: <span style="white-space:nowrap">${fmtHM(state.settings.carryOverMinutes||0)}</span></div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('dash.today')}</div>
      <div class="kpi-value">${fmtHM(todayNet)}</div>
      <div class="kpi-sub">${fmtEntryCount(todayEntries.length)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('dash.week')}</div>
      <div class="kpi-value">${fmtHM(ws.weekNet)}</div>
      <div class="kpi-sub">${fmtHM(ws.weekNet)} / ${fmtHM(weekTarget)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('dash.vacation')} ${curYear}</div>
      <div class="kpi-value ${vLeft<0?'neg':''}">${vLeft}</div>
      <div class="kpi-sub">${t('dash.days')} · ${vUsed}/${vEnt}${carrySub}</div>
    </div>
  </div>`;

  html += renderWeekChart(ws);

  html += `<div class="card">
    <h2>${t('cal.today')}</h2>
    ${renderDayEventsList(today)}
  </div>`;

  const openTasks = state.tasks.filter(tk => (tk.status||'todo') !== 'done')
    .sort((a,b) => {
      const pa = a.priority || 'p3', pb = b.priority || 'p3';
      if(pa !== pb) return pa.localeCompare(pb);
      if(a.due && b.due) return a.due.localeCompare(b.due);
      if(a.due) return -1;
      if(b.due) return 1;
      return 0;
    });
  html += `<div class="card">
    <div class="section-hd">
      <div>
        <h2>${t('dash.tasks')}</h2>
        <div class="section-sub">${openTasks.length} ${t('dash.open')}</div>
      </div>
      <button class="btn btn-sm" data-action="nav" data-view="tasks">${t('dash.toTasks')} ${ico('chevronRight')}</button>
    </div>`;
  if(openTasks.length){
    html += openTasks.slice(0,5).map(taskItemHtml).join('');
    if(openTasks.length > 5){
      html += `<div class="muted" style="font-size:12px;text-align:center;padding-top:6px">+${openTasks.length-5} ${t('dash.open')}</div>`;
    }
  } else {
    html += `<div class="empty">
      <div class="em">${ico('checkCircle')}</div>
      <strong class="empty-title">${t('dash.noTasks')}</strong>
      <span class="empty-copy">${t('dash.noTasksHint')}</span>
      <button class="btn btn-sm" data-action="nav" data-view="tasks">${ico('plus')} ${t('tasks.add')}</button>
    </div>`;
  }
  html += `</div>`;

  const upcomingRems = state.reminders.filter(r => !r.done)
    .sort((a,b) => (a.date||'').localeCompare(b.date||'') || (a.time||'').localeCompare(b.time||''));
  html += `<div class="card">
    <div class="section-hd">
      <div>
        <h2>${t('dash.reminders')}</h2>
        <div class="section-sub">${upcomingRems.length} ${t('dash.upcoming')}</div>
      </div>
      <button class="btn btn-sm" data-action="nav" data-view="reminders">${t('dash.toReminders')} ${ico('chevronRight')}</button>
    </div>`;
  if(upcomingRems.length){
    html += upcomingRems.slice(0,5).map(r => {
      return `<div class="mini-row">
        <div class="mini-main">
          <div class="mini-title">${escapeHtml(r.title||'')}</div>
          <div class="mini-meta">
            <span>${ico('calendar')} ${formatDateHuman(r.date)}</span>
            <span>${ico('clock')} ${escapeHtml(r.time||'–')}</span>
            ${renderHashtagChips(r.hashtags)}
          </div>
        </div>
        <button class="btn btn-sm" data-action="rem-done" data-id="${escapeHtml(r.id)}" title="${t('rem.markDone')}" aria-label="${t('rem.markDone')}">${ico('check')}</button>
      </div>`;
    }).join('');
    if(upcomingRems.length > 5){
      html += `<div class="muted" style="font-size:12px;text-align:center;padding-top:6px">+${upcomingRems.length-5} ${t('dash.upcoming')}</div>`;
    }
  } else {
    html += `<div class="empty">
      <div class="em">${ico('bell')}</div>
      <strong class="empty-title">${t('dash.noReminders')}</strong>
      <span class="empty-copy">${t('dash.noRemindersHint')}</span>
      <button class="btn btn-sm" data-action="nav" data-view="reminders">${ico('plus')} ${t('rem.add')}</button>
    </div>`;
  }
  html += `</div>`;

  return html;
}

function renderEventLink(link){
  if(!link) return '';
  let url;
  try{ url = new URL(link); }catch(e){ return ''; }
  if(url.protocol !== 'http:' && url.protocol !== 'https:') return '';
  return ` <a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer" aria-label="${t('cal.link')}">${ico('link')}</a>`;
}

function renderWeekChart(ws){
  const target = dailyTargetMinutes();
  const max = Math.max(Math.round(target * 1.25), ...ws.days.map(d=>d.total), target);
  const dowN = dowNames();
  const linePos = (target/max)*100;
  let bars = '';
  ws.days.forEach((d,i) => {
    const totalH = d.total>0 ? Math.max(3,(d.total/max)*100) : 0;
    const officePct = d.total>0 ? (d.officeNet/d.total)*100 : 0;
    let inner = '';
    if(d.weekend){
      inner = `<div class="bar bar-we"></div>`;
    } else if(d.total>0){
      inner = `<div class="bar" style="height:${totalH}%">
        <div class="bar-seg-ho" style="flex:0 0 ${100-officePct}%;min-height:${d.hoNet>0?2:0}px"></div>
        <div class="bar-seg-office" style="flex:0 0 ${officePct}%;min-height:${d.officeNet>0?2:0}px"></div>
      </div>`;
    } else {
      inner = `<div class="bar" style="height:3px;background:var(--border)"></div>`;
    }
    bars += `<div class="bar-wrap">${inner}
      <div class="bar-label ${d.weekend?'we':''}">${dowN[dow(d.date)]}</div>
    </div>`;
  });
  return `<div class="card">
    <h2>${t('time.weeklyChart')}</h2>
    <div class="bars">
      <div class="bars-line" style="bottom:${linePos}%"><span>${fmtHM(target)}</span></div>
      ${bars}
    </div>
    <div class="legend">
      <div class="legend-item"><div class="legend-dot" style="background:var(--office)"></div>${t('time.office')}</div>
      <div class="legend-item"><div class="legend-dot" style="background:var(--ho)"></div>${t('time.ho')}</div>
    </div>
  </div>`;
}

function isLinkedTaskVisibleOn(r, dateYmd){
  if(!r || !r.taskId) return false;
  return state.tasks.some(tk => tk.id === r.taskId && tk.status !== 'done' && tk.due === dateYmd);
}

function renderDayEventsList(dateYmd){
  const {y} = parseYMD(dateYmd);
  const autoHolidays = getHolidaysForYear(y).filter(h => h.date === dateYmd);
  const customHolidays = getCustomHolidaysOn(dateYmd).map(a => ({
    name: (a.note || '').trim() || t('abs.holiday')
  }));
  const holidays = [...autoHolidays, ...customHolidays];
  const events = state.events.filter(e=>e.date===dateYmd).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
  const rems = state.reminders.filter(r=>r.date===dateYmd && !r.done && !isLinkedTaskVisibleOn(r, dateYmd));
  const hasSick = hasAbsenceTypeOn(dateYmd, 'sick');
  const hasCarry = hasAbsenceTypeOn(dateYmd, 'vacation_carry');
  const abs = state.absences.filter(a =>
    a.type !== 'holiday' &&
    absenceMatchesDate(a, dateYmd) &&
    (!isVacationType(a.type) || (!isNonWorkingDay(dateYmd) && !hasSick)) &&
    (a.type !== 'vacation' || !hasCarry)
  );
  const entries = state.timeEntries.filter(e=>e.date===dateYmd);
  const tasks = state.tasks.filter(tk=>tk.due===dateYmd && tk.status!=='done');
  let html = '';
  if(holidays.length){
    html += holidays.map(h => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:13px">
      <span class="cal-dot" style="width:8px;height:8px;background:var(--holiday)"></span>
      <span><strong>${escapeHtml(h.name)}</strong></span>
    </div>`).join('');
  }
  if(abs.length){
    html += abs.map(a => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:13px">
      <span class="cal-dot" style="width:8px;height:8px;background:var(--${a.type==='sick'?'sick':'vacation'})"></span>
      <span>${t('abs.'+a.type)}${a.note?' – '+escapeHtml(a.note):''}</span>
    </div>`).join('');
  }
  if(tasks.length){
    html += tasks.map(tk => {
      const linkedMemo = state.reminders.find(r => r.taskId === tk.id && !r.done && r.date === dateYmd);
      const timeHtml = linkedMemo && linkedMemo.time ? `<strong>${escapeHtml(linkedMemo.time)}</strong> ` : '';
      const bellHtml = linkedMemo ? ` <span class="muted" title="${escapeHtml(t('rem.title'))}" style="display:inline-flex;align-items:center;vertical-align:middle">${ico('bell', 'ico-sm')}</span>` : '';
      return `<div class="cal-task-row" data-action="edit-task" data-id="${escapeHtml(tk.id)}">
        <span class="cal-dot" style="width:8px;height:8px;background:var(--event)"></span>
        <span>${timeHtml}<strong>${escapeHtml(tk.title)}</strong>${bellHtml} ${renderHashtagChips(tk.hashtags)}</span>
      </div>`;
    }).join('');
  }
  if(entries.length){
    html += entries.map(e => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:13px">
      <span class="cal-dot" style="width:8px;height:8px;background:var(--${e.mode==='office'?'office':'ho'})"></span>
      <span><strong>${escapeHtml(e.start)}–${escapeHtml(e.end)}</strong> (${fmtHM(e.netMin)}) · ${escapeHtml(getProjectDisplayById(e.projectId))}</span>
    </div>`).join('');
  }
  if(events.length){
    html += events.map(e => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:13px">
      <span class="cal-dot" style="width:8px;height:8px;background:var(--event)"></span>
      <span>${e.time?`<strong>${escapeHtml(e.time)}</strong> `:''}${escapeHtml(e.title)} ${renderHashtagChips(e.hashtags)}${renderEventLink(e.link)}</span>
    </div>`).join('');
  }
  if(rems.length){
    html += rems.map(r => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:13px">
      <span class="cal-dot" style="width:8px;height:8px;background:var(--reminder)"></span>
      <span>${r.time?`<strong>${escapeHtml(r.time)}</strong> `:''}${escapeHtml(r.title)} ${renderHashtagChips(r.hashtags)}</span>
    </div>`).join('');
  }
  if(!html) html = `<div class="empty">
    <div class="em">${ico('inbox')}</div>
    <strong class="empty-title">${t('cal.noEvents')}</strong>
    <span class="empty-copy">${t('cal.noEventsHint')}</span>
  </div>`;
  return html;
}

/* ==================== TIME VIEW ==================== */
function renderTime(){
  const today = todayStr();
  const selDate = ui.timeDate || today;
  const isToday = selDate === today;
  const isPast = selDate < today;
  const isFuture = selDate > today;
  const block = getBlockReason(selDate);

  let html = `<div class="section-hd" style="margin-bottom:4px">
    <div>
      <h1 class="page-title">${t('time.title')}</h1>
      <p class="page-sub" style="margin-bottom:0">${weekdayName(today)} · <strong>${formatDateHuman(today)}</strong></p>
    </div>
    <button class="btn btn-sm" data-action="nav" data-view="stats">${ico('chart')} ${t('stats.openBtn')}</button>
  </div>
  <div style="height:10px"></div>`;

  html += `<div class="card" style="padding:12px">
    <div class="field" style="margin:0">
      <label for="time-date">${t('time.workDate')}</label>
      <div class="gap-8">
        <input type="date" id="time-date" data-input="time-date" value="${selDate}"
          style="flex:1;min-width:150px">
        <button class="btn btn-sm ${isToday?'btn-primary':''}" data-action="time-date-today">${t('common.today')}</button>
      </div>
      ${isPast ? `<div class="field-hint" style="color:var(--warning);font-weight:600;display:flex;align-items:center;gap:4px">${ico('chevronLeft', 'ico-sm')} ${t('time.pastDate')}</div>` : ''}
      ${isFuture ? `<div class="field-hint" style="color:var(--primary);font-weight:600;display:flex;align-items:center;gap:4px">${ico('chevronRight', 'ico-sm')} ${t('time.futureDate')}</div>` : ''}
    </div>
  </div>`;

  if(block){
    html += `<div class="card" style="text-align:center;padding:18px">
      <div style="display:flex;justify-content:center;color:var(--text-muted)">${ico('ban')}</div>
      <div style="font-weight:600;margin-top:4px">${escapeHtml(formatBlockReason(block))}</div>
    </div>`;
  } else {
    html += `<div class="tabs">
      <button data-action="time-tab" data-tab="office" class="${ui.timeTab==='office'?'active':''}">${t('time.office')}</button>
      <button data-action="time-tab" data-tab="ho" class="${ui.timeTab==='ho'?'active':''}">${t('time.ho')}</button>
    </div>`;
    if(ui.timeTab === 'office'){
      html += renderOfficeTab(selDate);
    } else {
      html += renderHoTab(selDate);
    }
  }

  html += renderEntriesTable();
  return html;
}

/* ==================== QUICK START ==================== */
function renderQuickStartCard(){
  const today = todayStr();

  const block = getBlockReason(today);
  const entries = state.timeEntries.filter(e => e.date === today);
  const totalNet = entries.reduce((s,e) => s + e.netMin, 0);
  const netTarget = dailyTargetMinutes();
  const remaining = Math.max(0, netTarget - totalNet);

  if(block){
    return '';
  }

  if(entries.length === 0){
    const startDefault = nowRoundedTo5();
    const breakMin = state.settings.minBreakMinutes;
    const endPreview = fromMin(toMin(startDefault) + netTarget + breakMin);
    return `<div class="card" style="border-color:var(--primary)">
      <h2>${ico('clock')} ${t('quick.title')}</h2>
      <p class="muted" style="font-size:12px;margin:0 0 10px">${t('quick.hint')}</p>
      <div class="field" style="margin-bottom:10px">
        <label for="quick-start-time">${t('time.start')}</label>
        <input type="time" id="quick-start-time" data-input="quick-preview" value="${startDefault}">
      </div>
      <div id="quick-target" class="muted" style="font-size:13px;margin-bottom:10px">
        ${t('quick.doneAt')}: <strong style="color:var(--success)">${endPreview}</strong> · ${fmtHM(netTarget)} ${t('common.netto')} · ${breakMin} ${t('common.min')} ${t('common.pause')}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn btn-primary" data-action="quick-start-day" data-mode="office">${ico('play')} ${t('time.office')}</button>
        <button class="btn btn-ho" data-action="quick-start-day" data-mode="ho">${ico('play')} ${t('time.ho')}</button>
      </div>
    </div>`;
  }

  const modeSet = new Set(entries.map(e => e.mode));
  const modeLabel = modeSet.size === 1 ? t(modeSet.has('office')?'time.office':'time.ho') : '';
  const firstStart = entries.map(e => e.start).sort()[0];
  const lastEnd = entries.map(e => e.end).sort().slice(-1)[0];
  const breakSum = entries.reduce((s,e) => s + e.breakMin, 0);
  const targetEnd = fromMin(toMin(firstStart) + netTarget + breakSum);
  const hoUsedToday = hoNetOnDate(today);
  const hoRemain = Math.max(0, hoMaxMinutes() - hoUsedToday);

  if(remaining > 0){
    const officeAdd = remaining;
    const hoAdd = Math.min(remaining, hoRemain);
    return `<div class="card" style="border-color:var(--primary)">
      <h2>${ico('clock')} ${t('quick.inProgress')}</h2>
      <div style="font-size:13px;margin-bottom:6px">
        ${firstStart}–${lastEnd}${modeLabel?' · '+modeLabel:''} · <strong>${fmtHM(totalNet)}</strong> / ${fmtHM(netTarget)}
      </div>
      <div class="muted" style="font-size:12px;margin-bottom:10px">
        ${t('quick.remaining')}: <strong>${fmtHM(remaining)}</strong> · ${t('quick.doneAt')}: <strong>${targetEnd}</strong>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn btn-primary" data-action="quick-add-remaining" data-mode="office">${ico('plus')} ${t('time.office')} (${fmtHM(officeAdd)})</button>
        <button class="btn btn-ho" data-action="quick-add-remaining" data-mode="ho" ${hoAdd<=0?'disabled':''}>${ico('plus')} ${t('time.ho')} (${fmtHM(hoAdd)})</button>
      </div>
    </div>`;
  }

  return `<div class="card" style="border-color:var(--success)">
    <h2 style="color:var(--success)">${ico('checkCircle')} ${t('quick.done')}</h2>
    <div style="font-size:13px">
      ${firstStart}–${lastEnd}${modeLabel?' · '+modeLabel:''} · <strong>${fmtHM(totalNet)}</strong> ${t('common.netto')}
    </div>
    <div class="muted" style="font-size:11px;margin-top:4px">
      ${t('quick.doneAt')}: <strong>${lastEnd}</strong> · ${fmtEntryCount(entries.length)}
    </div>
  </div>`;
}

function updateQuickPreview(){
  const startStr = getVal('quick-start-time');
  if(!startStr) return;
  const startMin = toMin(startStr);
  if(startMin == null) return;
  const netTarget = dailyTargetMinutes();
  const breakMin = state.settings.minBreakMinutes;
  const endMin = startMin + netTarget + breakMin;
  const el = $('quick-target');
  if(!el) return;
  if(endMin >= 1440){
    el.innerHTML = `<span style="color:var(--warning);font-weight:600">${ico('alert')} ${escapeHtml(t('msg.exceedsMidnight'))}</span>`;
    return;
  }
  const endStr = fromMin(endMin);
  el.innerHTML = `${t('quick.doneAt')}: <strong style="color:var(--success)">${endStr}</strong> · ${fmtHM(netTarget)} ${t('common.netto')} · ${breakMin} ${t('common.min')} ${t('common.pause')}`;
}

function quickStartDay(mode){
  const today = todayStr();
  const block = getBlockReason(today);
  if(block){ showError(t(block.key)); return; }

  const startStr = getVal('quick-start-time', nowRoundedTo5());
  const startMin = toMin(startStr);
  if(startMin == null){ showError(t('msg.invalidTime')); return; }

  const netTarget = dailyTargetMinutes();
  const breakMin = state.settings.minBreakMinutes;

  const existing = state.timeEntries.filter(e => e.date === today);
  const totalUsed = existing.reduce((s,e) => s + e.netMin, 0);
  const dayRem = Math.max(0, netTarget - totalUsed);

  let net = Math.min(netTarget, dayRem);
  if(mode === 'ho'){
    const hoRem = Math.max(0, hoMaxMinutes() - hoNetOnDate(today));
    net = Math.min(net, hoRem);
  }
  if(net <= 0){ showError(t('quick.alreadyFull')); return; }

  const endMin = startMin + net + breakMin;
  if(endMin >= 1440){ showError(t('msg.exceedsMidnight')); return; }
  const endStr = fromMin(endMin);
  const std = getStandardProject();

  state.timeEntries.push({
    id: uid('te'),
    date: today,
    mode,
    start: startStr,
    end: endStr,
    breakMin,
    interruptionMin: 0,
    netMin: net,
    projectId: std ? std.id : state.settings.projects[0].id,
    note: ''
  });
  saveState();
  toast(t('quick.started') + ' · ' + t('quick.doneAt') + ': ' + endStr);
  renderView();
}

function quickAddRemaining(mode){
  const today = todayStr();
  const block = getBlockReason(today);
  if(block){ showError(t(block.key)); return; }

  const entries = state.timeEntries.filter(e => e.date === today);
  const totalUsed = entries.reduce((s,e) => s + e.netMin, 0);
  const netTarget = dailyTargetMinutes();
  const remaining = Math.max(0, netTarget - totalUsed);
  if(remaining <= 0){ showError(t('quick.alreadyFull')); return; }

  let net = remaining;
  if(mode === 'ho'){
    const hoRem = Math.max(0, hoMaxMinutes() - hoNetOnDate(today));
    net = Math.min(net, hoRem);
  }
  if(net <= 0){ showError(t('quick.alreadyFull')); return; }

  const minBreak = state.settings.minBreakMinutes;
  const totalBreakToday = entries.reduce((s,e) => s + e.breakMin, 0);
  const breakMin = Math.max(0, minBreak - totalBreakToday);

  let startMin = toMin(nowRoundedTo5());
  if(startMin == null) startMin = 0;
  entries.forEach(e => {
    const em = toMin(e.end);
    if(em != null && em > startMin) startMin = em;
  });
  const endMin = startMin + net + breakMin;
  if(startMin >= 1440 || endMin >= 1440){ showError(t('msg.exceedsMidnight')); return; }

  const startStr = fromMin(startMin);
  const endStr = fromMin(endMin);
  const std = getStandardProject();

  state.timeEntries.push({
    id: uid('te'),
    date: today, mode,
    start: startStr, end: endStr,
    breakMin, interruptionMin: 0, netMin: net,
    projectId: std ? std.id : state.settings.projects[0].id,
    note: ''
  });
  saveState();
  toast(t('msg.saved'));
  renderView();
}

/* ==================== OFFICE / HO TABS ==================== */
function renderOfficeTab(selDate){
  const allEntries = getEntriesOnDate(selDate, 'office');
  const skipPreFill = ui.officeAddNewForDate === selDate;
  const single = allEntries.length === 1 ? allEntries[0] : null;
  const existing = (!skipPreFill && single) ? single : null;
  const editId = existing ? existing.id : '';

  const otherBreak = otherBreakMinutesOnDate(selDate, editId);
  const remMinBreak = Math.max(0, (state.settings.minBreakMinutes || 0) - otherBreak);
  const defaultEndMin = Math.min(1439, 8 * 60 + dailyTargetMinutes() + remMinBreak);
  const startVal = existing ? existing.start : '08:00';
  const endVal = existing ? existing.end : fromMin(defaultEndMin);
  const breakVal = existing ? existing.breakMin : remMinBreak;
  const interruptionVal = existing ? Math.max(0, existing.interruptionMin || 0) : 0;
  const projectVal = existing ? existing.projectId : null;
  const noteVal = existing ? (existing.note || '') : '';

  let hint = '';
  if(allEntries.length === 1 && !skipPreFill){
    hint = `<div class="field-hint" style="margin-bottom:8px;color:var(--primary);font-weight:600">${ico('clipboard')} ${escapeHtml(t('time.loadedFromDay'))}</div>`;
  } else if(allEntries.length > 1){
    hint = `<div class="field-hint" style="margin-bottom:8px;color:var(--primary);font-weight:600">${ico('clipboard')} ${escapeHtml(tRaw('time.multipleOnDay', allEntries.length))}</div>`;
  }

  return `<div class="card">
    <h2>${t('time.office')} – ${formatDateHuman(selDate)}</h2>
    ${hint}
    <input type="hidden" id="office-edit-id" value="${escapeHtml(editId)}">
    <div class="field-row">
      <div class="field"><label for="office-start">${t('time.start')}</label>
        <input type="time" id="office-start" data-input="office-preview" value="${escapeHtml(startVal)}"></div>
      <div class="field"><label for="office-end">${t('time.end')}</label>
        <input type="time" id="office-end" data-input="office-preview" value="${escapeHtml(endVal)}"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="office-break">${t('time.pauseMin')}</label>
        <input type="number" id="office-break" data-input="office-preview" value="${breakVal}" min="0" step="5"></div>
      <div class="field"><label for="office-interruption">${t('time.interruptionMin')}</label>
        <input type="number" id="office-interruption" data-input="office-preview" value="${interruptionVal}" min="0" step="5"></div>
    </div>
    <div class="field"><label for="office-project">${t('common.project')}</label>
      <select id="office-project">${renderProjectOptions(projectVal)}</select></div>
    <div class="field"><label for="office-note">${t('common.note')} (${t('common.optional')})</label>
      <input type="text" id="office-note" placeholder="…" value="${escapeHtml(noteVal)}"></div>
    <div id="office-preview" class="muted" style="font-size:13px;padding:8px 0"></div>
    <button class="btn btn-primary btn-block" data-action="save-office">${t('common.save')}</button>
    ${editId ? `<button class="btn btn-block mt-8" data-action="office-add-new">${ico('plus')} ${t('time.addNewEntry')}</button>` : ''}
  </div>`;
}

function renderHoTab(selDate){
  const maxMin = hoMaxMinutes();
  const hoEntries = getEntriesOnDate(selDate, 'ho');
  const dayNet = hoEntries.reduce((s,e)=>s+e.netMin,0);
  const remaining = Math.max(0, maxMin - dayNet);
  const locked = remaining <= 0;

  let html = '';

  if(hoEntries.length){
    html += `<div class="card" style="padding:10px;background:var(--bg)">
      <div class="field-hint" style="margin:0 0 8px;color:var(--primary);font-weight:600">
        ${ico('clipboard')} ${escapeHtml(tRaw('time.multipleOnDay', hoEntries.length))} ${t('time.remaining')}: ${fmtHM(remaining)}
      </div>
      ${hoEntries.map(e => `<div class="mini-row" style="padding:6px 0">
        <div class="mini-main">
          <div class="mini-title" style="font-size:13px">${escapeHtml(e.start)}–${escapeHtml(e.end)}</div>
          <div class="mini-meta">${fmtHM(e.netMin)}${(e.interruptionMin||0)>0 ? ` · ${escapeHtml(t('time.interruptionMin'))}: ${e.interruptionMin}` : ''} · ${escapeHtml(getProjectDisplayById(e.projectId))}${e.note?' · '+escapeHtml(e.note):''}</div>
        </div>
        <button class="btn btn-sm" data-action="edit-entry" data-id="${escapeHtml(e.id)}" aria-label="${t('common.edit')}">${ico('edit')}</button>
        <button class="btn btn-sm" data-action="delete-entry" data-id="${escapeHtml(e.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </div>`).join('')}
    </div>`;
  }

  if(locked){
    html += `<div class="card" style="padding:10px;background:var(--bg)">
      <div class="muted" style="font-size:12px">${ico('check')} ${escapeHtml(t('time.locked'))}</div>
    </div>`;
  }

  const remHoBreak = Math.max(0, (state.settings.minBreakMinutes || 0) - otherBreakMinutesOnDate(selDate, null));
  const presenceMin = maxMin + remHoBreak;
  const qbHint = state.settings.lang === 'en'
    ? `Enter start time – end and break are calculated automatically (${fmtHM(presenceMin)} presence, ${remHoBreak} min break, ${fmtHM(maxMin)} net).`
    : `Startzeit eingeben – Ende und Pause werden automatisch berechnet (${fmtHM(presenceMin)} Anwesenheit, ${remHoBreak} Min. Pause, ${fmtHM(maxMin)} netto).`;

  html += `<div class="card">
    <h2>${t('time.quickBook')} – ${formatDateHuman(selDate)}</h2>
    <p class="muted" style="font-size:12px;margin:0 0 10px">${escapeHtml(qbHint)}</p>
    <div class="field-row">
      <div class="field"><label for="ho-quick-start">${t('time.start')}</label>
        <input type="time" id="ho-quick-start" data-input="ho-preview" value="08:00"></div>
      <div class="field"><label for="ho-quick-end">${t('time.end')}</label>
        <input type="time" id="ho-quick-end" value="" readonly placeholder="auto"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="ho-quick-break">${t('time.pauseMin')}</label>
        <input type="number" id="ho-quick-break" data-input="ho-preview" value="${remHoBreak}" min="0" step="5"></div>
      <div class="field"><label for="ho-quick-interruption">${t('time.interruptionMin')}</label>
        <input type="number" id="ho-quick-interruption" data-input="ho-preview" value="0" min="0" step="5"></div>
    </div>
    <div class="field"><label for="ho-quick-project">${t('common.project')}</label>
      <select id="ho-quick-project">${renderProjectOptions()}</select></div>
    <div class="field"><label for="ho-quick-note">${t('common.note')} (${t('common.optional')})</label>
      <input type="text" id="ho-quick-note" placeholder="…"></div>
    <div id="ho-quick-preview" class="muted" style="font-size:13px;padding:8px 0"></div>
    <button class="btn btn-primary btn-block" data-action="save-ho-quick" ${locked?'disabled':''}>${t('common.save')}</button>
  </div>`;

  return html;
}

function renderProjectOptions(selectedId){
  const std = getStandardProject();
  const sel = selectedId || (std ? std.id : null);
  return state.settings.projects.map(p =>
    `<option value="${escapeHtml(p.id)}" ${p.id===sel?'selected':''}>${escapeHtml(projectName(p))}</option>`
  ).join('');
}

function renderEntriesTable(){
  const cutoff = addDays(todayStr(), -28);
  const totalAll = state.timeEntries.length;
  let entries = ui.showAllEntries
    ? state.timeEntries.slice()
    : state.timeEntries.filter(e => e.date >= cutoff);
  const hiddenOld = ui.showAllEntries ? 0 : totalAll - entries.length;
  if(ui.filterProject !== 'all'){
    entries = entries.filter(e=>e.projectId===ui.filterProject);
  }
  entries.sort((a,b)=> b.date.localeCompare(a.date) || b.start.localeCompare(a.start));

  let subtitle;
  if(ui.showAllEntries){
    subtitle = totalAll + ' ' + t('time.entries').toLowerCase();
  } else {
    subtitle = t('time.last4Weeks');
    if(hiddenOld) subtitle += ' · ' + tRaw('time.olderHidden', hiddenOld);
  }

  let html = `<div class="card">
    <div class="section-hd">
      <div>
        <h2>${t('time.entries')}</h2>
        <div class="section-sub">${escapeHtml(subtitle)}</div>
      </div>
      <div class="gap-8">
        <button class="btn btn-sm" data-action="time-toggle-all-entries">
          ${ui.showAllEntries ? t('time.show4Weeks') : t('time.showAll')}
        </button>
        <select id="time-filter-project" data-input="filter-project" style="width:auto;min-height:36px;padding:6px 10px;font-size:13px">
          <option value="all">${t('common.all')}</option>
          ${state.settings.projects.map(p=>`<option value="${escapeHtml(p.id)}" ${ui.filterProject===p.id?'selected':''}>${escapeHtml(projectName(p))}</option>`).join('')}
        </select>
      </div>
    </div>`;

  if(!entries.length){
    html += `<div class="empty">
      <div class="em">${ico('document')}</div>
      <strong class="empty-title">${t('time.noEntries')}</strong>
      <span class="empty-copy">${t('time.noEntriesHint')}</span>
    </div></div>`;
    return html;
  }

  html += `<div class="table-wrap"><table><thead><tr>
    <th>${t('common.date')}</th>
    <th>${t('common.mode')}</th>
    <th>${t('time.start')}</th>
    <th>${t('time.end')}</th>
    <th class="num">${t('time.pauseMin')}</th>
    <th class="num">${t('time.interruptionMin')}</th>
    <th class="num">${t('common.netto')}</th>
    <th>${t('common.project')}</th>
    <th>${t('common.actions')}</th>
  </tr></thead><tbody>`;

  entries.forEach(e => {
    const modeChip = e.mode==='office'
      ? `<span class="chip chip-mode-office">${t('time.office')}</span>`
      : `<span class="chip chip-mode-ho">${t('time.ho')}</span>`;
    html += `<tr>
      <td data-label="${t('common.date')}">${formatDateHuman(e.date)}</td>
      <td data-label="${t('common.mode')}">${modeChip}</td>
      <td data-label="${t('time.start')}">${escapeHtml(e.start)}</td>
      <td data-label="${t('time.end')}">${escapeHtml(e.end)}</td>
      <td data-label="${t('time.pauseMin')}" class="num">${e.breakMin}</td>
      <td data-label="${t('time.interruptionMin')}" class="num">${e.interruptionMin || 0}</td>
      <td data-label="${t('common.netto')}" class="num"><strong>${fmtHM(e.netMin)}</strong></td>
      <td data-label="${t('common.project')}">${escapeHtml(getProjectDisplayById(e.projectId))}</td>
      <td data-label="${t('common.actions')}" class="acts">
        <button class="btn btn-sm" data-action="edit-entry" data-id="${escapeHtml(e.id)}" aria-label="${t('common.edit')}">${ico('edit')}</button>
        <button class="btn btn-sm" data-action="delete-entry" data-id="${escapeHtml(e.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </td>
    </tr>`;
  });
  html += `</tbody></table></div></div>`;
  return html;
}

function updateOfficePreview(){
  const selDate = ui.timeDate || todayStr();
  const editId = getVal('office-edit-id');
  const s = toMin(getVal('office-start'));
  const e = toMin(getVal('office-end'));
  const br = Math.max(0, parseInt(getVal('office-break', '0'), 10) || 0);
  const intr = Math.max(0, parseInt(getVal('office-interruption', '0'), 10) || 0);
  const el = $('office-preview');
  if(!el) return;
  if(s==null || e==null || e<=s){
    el.innerHTML = `<span class="muted">${t('time.start')} / ${t('time.end')} …</span>`;
    return;
  }
  const otherEntries = state.timeEntries.filter(x => x.date === selDate && (!editId || x.id !== editId));
  const otherGross = otherEntries.reduce((acc, x) => acc + entryGrossMinutes(x), 0);
  const otherBreak = otherEntries.reduce((acc, x) => acc + Math.max(0, x.breakMin || 0), 0);
  const otherIntr = otherEntries.reduce((acc, x) => acc + Math.max(0, x.interruptionMin || 0), 0);
  const blockNet = Math.max(0, e - s - br - intr);
  const totalBreak = otherBreak + br;
  const totalIntr = otherIntr + intr;
  const minBr = Math.max(0, state.settings.minBreakMinutes || 0);
  const effectiveDayNet = Math.max(0, (otherGross + (e - s)) - Math.max(totalBreak, minBr) - totalIntr);
  const delta = effectiveDayNet - dailyTargetMinutes();
  let warn = '';
  if(totalBreak < minBr){
    warn = `<div style="color:var(--warning);font-weight:600">${ico('alert')} ${tRaw('time.minBreak', minBr)}</div>`;
  }
  el.innerHTML = `<div>${t('common.netto')}: <strong>${fmtHM(blockNet)}</strong> · ${t('dash.gleitzeit')}: 
    <strong style="color:${delta>0?'var(--success)':(delta<0?'var(--danger)':'')}">${fmtSignedHM(delta)}</strong></div>${warn}`;
}

function updateHoPreview(){
  const selDate = ui.timeDate || todayStr();
  const s = toMin(getVal('ho-quick-start'));
  const br = Math.max(0, parseInt(getVal('ho-quick-break', '0'), 10) || 0);
  const intr = Math.max(0, parseInt(getVal('ho-quick-interruption', '0'), 10) || 0);
  const endEl = $('ho-quick-end');
  const previewEl = $('ho-quick-preview');
  if(!previewEl) return;
  if(s==null){
    if(endEl) endEl.value = '';
    previewEl.innerHTML = '';
    return;
  }
  const maxMin = hoMaxMinutes();
  const existing = hoNetOnDate(selDate);
  const remaining = Math.max(0, maxMin - existing);
  let net = maxMin;
  let capped = false;
  if(net > remaining){ net = remaining; capped = true; }
  const end = s + net + br + intr;
  if(end >= 1440){
    if(endEl) endEl.value = '';
    previewEl.innerHTML = `<div style="color:var(--warning);font-weight:600">${ico('alert')} ${escapeHtml(t('msg.exceedsMidnight'))}</div>`;
    return;
  }
  if(endEl) endEl.value = fromMin(end);
  let warn = '';
  if(capped) warn = `<div style="color:var(--warning);font-weight:600">${ico('alert')} ${t('time.capped')}: ${fmtHM(net)}</div>`;
  previewEl.innerHTML = `<div>${t('common.netto')}: <strong>${fmtHM(net)}</strong></div>${warn}`;
}

function playTone(){
  try{
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    const ctx = new AC();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 880;
    g.gain.value = 0.15;
    o.connect(g); g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.35);
    setTimeout(()=>{ try{ ctx.close(); }catch(e){} }, 800);
  }catch(e){ /* ignore */ }
}

/* ==================== STATISTICS VIEW ==================== */
function fmtAxisHours(min){
  if(min === 0) return '0h';
  const sign = min > 0 ? '+' : '-';
  const h = Math.abs(min) / 60;
  return sign + (Number.isInteger(h) ? String(h) : h.toFixed(1)) + 'h';
}

function renderFlexTrendSvg(points){
  if(!points || !points.length){
    return `<div class="empty" style="padding:18px 8px">${t('stats.noData')}</div>`;
  }
  const W = 520, H = 165, padL = 46, padR = 14, padT = 14, padB = 26;
  const vals = points.map(p => p.val);
  let minV = Math.min(0, ...vals);
  let maxV = Math.max(0, ...vals);
  if(minV === maxV){ minV = -60; maxV = 60; }
  else {
    const pad = Math.max(15, Math.round((maxV - minV) * 0.14));
    minV -= pad; maxV += pad;
  }
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xOf = i => padL + (points.length > 1 ? (i / (points.length - 1)) * plotW : plotW / 2);
  const yOf = v => padT + ((maxV - v) / (maxV - minV)) * plotH;
  const y0 = yOf(0);

  const coords = points.map((p, i) => ({x: xOf(i), y: yOf(p.val), p}));
  const polyPts = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPts = `${coords[0].x.toFixed(1)},${y0.toFixed(1)} ${polyPts} ${coords[coords.length - 1].x.toFixed(1)},${y0.toFixed(1)}`;

  const maxTicks = 6;
  const step = Math.max(1, Math.ceil((points.length - 1) / (maxTicks - 1)));
  let xLabels = '';
  for(let i = 0; i < points.length; i += step){
    const c = coords[i];
    if(c.p.label){
      xLabels += `<text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${escapeHtml(c.p.label)}</text>`;
    }
  }
  const lastIdx = points.length - 1;
  if(lastIdx > 0 && lastIdx % step !== 0 && coords[lastIdx].p.label){
    xLabels += `<text x="${coords[lastIdx].x.toFixed(1)}" y="${H - 6}" text-anchor="end" font-size="10" fill="var(--text-muted)">${escapeHtml(coords[lastIdx].p.label)}</text>`;
  }

  const dots = coords.length <= 32 ? coords.map(c => {
    const col = c.p.val > 0 ? 'var(--success)' : (c.p.val < 0 ? 'var(--danger)' : 'var(--primary)');
    return `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.4" fill="${col}" stroke="var(--bg-card)" stroke-width="1.3"><title>${escapeHtml(c.p.label)}: ${fmtSignedHM(c.p.val)}</title></circle>`;
  }).join('') : '';

  return `<div class="stat-svg-wrap">
    <svg class="stat-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(t('stats.flexTrendMonth'))}">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 3"/>
      <line x1="${padL}" y1="${y0.toFixed(1)}" x2="${W - padR}" y2="${y0.toFixed(1)}" stroke="var(--text-muted)" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="4 3"/>
      <line x1="${padL}" y1="${(padT + plotH).toFixed(1)}" x2="${W - padR}" y2="${(padT + plotH).toFixed(1)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 3"/>
      <polygon points="${areaPts}" fill="var(--primary)" fill-opacity="0.14"/>
      <polyline points="${polyPts}" fill="none" stroke="var(--primary)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="10" fill="var(--text-muted)">${fmtAxisHours(maxV)}</text>
      <text x="${padL - 6}" y="${(y0 + 3.5).toFixed(1)}" text-anchor="end" font-size="10" font-weight="600" fill="var(--text-muted)">0h</text>
      <text x="${padL - 6}" y="${(padT + plotH + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--text-muted)">${fmtAxisHours(minV)}</text>
      ${xLabels}
    </svg>
  </div>`;
}

function renderStats(){
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth() + 1;
  const period = ui.statsPeriod || 'month';
  const selY = ui.statsYear || curY;
  const selM = ui.statsMonth || curM;

  const st = computeStatsForPeriod(period, selY, selM);
  const totalGlz = totalGleitzeit();

  const periodLabel = period === 'month'
    ? `${monthNames()[selM - 1]} ${selY}`
    : (period === 'year' ? String(selY) : t('stats.allTime'));
  const isCurrentPeriod = (period === 'month' && selY === curY && selM === curM) ||
                          (period === 'year' && selY === curY);

  let html = `<h1 class="page-title">${t('stats.title')}</h1>
  <p class="page-sub">${t('stats.sub')}</p>`;

  /* Period selector bar */
  html += `<div class="card" style="padding:12px 14px">
    <div class="row-flex" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div class="tabs" style="margin:0;flex:1 1 260px;max-width:340px">
        <button data-action="stats-period" data-period="month" class="${period==='month'?'active':''}">${t('stats.month')}</button>
        <button data-action="stats-period" data-period="year" class="${period==='year'?'active':''}">${t('stats.year')}</button>
        <button data-action="stats-period" data-period="all" class="${period==='all'?'active':''}">${t('stats.all')}</button>
      </div>
      ${period !== 'all' ? `<div class="gap-8" style="align-items:center">
        <button class="btn btn-sm" data-action="stats-prev" aria-label="${t('cal.prev')}">${ico('chevronLeft')}</button>
        <strong style="font-size:15px;min-width:124px;text-align:center">${escapeHtml(periodLabel)}</strong>
        <button class="btn btn-sm" data-action="stats-next" aria-label="${t('cal.next')}">${ico('chevronRight')}</button>
        ${!isCurrentPeriod ? `<button class="btn btn-sm" data-action="stats-current">${t('common.today')}</button>` : ''}
      </div>` : `<strong style="font-size:14px;color:var(--text-muted)">${escapeHtml(periodLabel)}</strong>`}
    </div>
  </div>`;

  /* Top 4 KPI Cards (matching example layout) */
  const flexCls = st.flexMin > 0 ? 'pos' : (st.flexMin < 0 ? 'neg' : '');
  const daysLbl = st.workedDays === 1 ? t('stats.workDay') : tRaw('stats.workDays', st.workedDays);

  html += `<div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">${t('stats.flexBalance')}</div>
      <div class="kpi-value ${flexCls}">${fmtSignedHM(st.flexMin)}</div>
      <div class="kpi-sub">${tRaw('stats.totalFlexHint', fmtSignedHM(totalGlz))}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('stats.workTime')}</div>
      <div class="kpi-value">${fmtHM(st.totalNetMin)}</div>
      <div class="kpi-sub">${escapeHtml(daysLbl)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('stats.avgDay')}</div>
      <div class="kpi-value">${st.workedDays ? fmtHM(st.avgDayMin) : '–'}</div>
      <div class="kpi-sub">${tRaw('stats.targetPerDay', fmtHM(st.targetPerDay))}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('stats.breaksTotal')}</div>
      <div class="kpi-value">${fmtHM(st.totalBreakMin)}</div>
      <div class="kpi-sub">${st.workedDays ? tRaw('stats.avgBreak', st.avgBreakMin) : '–'}</div>
    </div>
  </div>`;

  if(!st.workedDays){
    html += `<div class="card">
      <div class="empty">
        <div class="em">${ico('chart')}</div>
        <strong class="empty-title">${t('stats.noData')}</strong>
        <span class="empty-copy">${t('stats.noDataHint')}</span>
      </div>
    </div>`;
  } else {
    /* 1. Sollzeit gegenüber Istzeit */
    const maxTI = Math.max(st.totalNetMin, st.targetBookedMin, 1);
    const actualBarPct = Math.round((st.totalNetMin / maxTI) * 100);
    const targetBarPct = Math.round((st.targetBookedMin / maxTI) * 100);
    const fulfillPct = st.targetBookedMin > 0 ? Math.round((st.totalNetMin / st.targetBookedMin) * 100) : 0;
    const diffMin = st.totalNetMin - st.targetBookedMin;
    const diffCol = diffMin > 0 ? 'var(--success)' : (diffMin < 0 ? 'var(--danger)' : 'var(--text)');

    html += `<div class="card">
      <div class="section-hd">
        <h2>${ico('clock')} ${t('stats.targetVsActual')}</h2>
        <span class="chip" style="background:var(--primary-soft);color:var(--primary)">${t('stats.fulfillment')}: ${fulfillPct}%</span>
      </div>
      <div class="stat-bar-group">
        <div class="stat-bar-row">
          <div class="stat-bar-head"><span>${t('stats.actual')}</span><strong>${fmtHM(st.totalNetMin)}</strong></div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${actualBarPct}%;background:var(--primary-btn)"></div></div>
        </div>
        <div class="stat-bar-row">
          <div class="stat-bar-head"><span>${t('stats.target')}</span><strong>${fmtHM(st.targetBookedMin)}</strong></div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${targetBarPct}%;background:var(--text-muted);opacity:.55"></div></div>
        </div>
      </div>
      <div class="row-flex" style="justify-content:space-between;margin-top:10px;padding-top:8px;border-top:1px solid var(--border);font-size:13px">
        <span class="muted">${t('stats.diff')}</span>
        <strong style="color:${diffCol}">${fmtSignedHM(diffMin)}</strong>
      </div>
      ${period !== 'all' ? `<div class="muted" style="font-size:11.5px;margin-top:6px">${tRaw('stats.periodWorkdaysHint', st.periodWorkdays, fmtHM(st.periodWorkdays * st.targetPerDay))}</div>` : ''}
    </div>`;

    /* 2. Gleitzeitentwicklung im Verlauf */
    const trendTitle = period === 'month' ? t('stats.flexTrendMonth') : (period === 'year' ? t('stats.flexTrendYear') : t('stats.flexTrendAll'));
    const tVals = st.trendPoints.map(p => p.val);
    const tMin = tVals.length ? Math.min(...tVals) : 0;
    const tMax = tVals.length ? Math.max(...tVals) : 0;
    const tEnd = tVals.length ? tVals[tVals.length - 1] : 0;

    html += `<div class="card">
      <h2>${ico('chart')} ${trendTitle}</h2>
      ${renderFlexTrendSvg(st.trendPoints)}
      <div class="stat-summary-strip">
        <div class="stat-summary-cell">
          <div class="s-lbl">${t('stats.trendMin')}</div>
          <div class="s-val" style="color:${tMin<0?'var(--danger)':(tMin>0?'var(--success)':'')}">${fmtSignedHM(tMin)}</div>
        </div>
        <div class="stat-summary-cell">
          <div class="s-lbl">${t('stats.trendMax')}</div>
          <div class="s-val" style="color:${tMax>0?'var(--success)':(tMax<0?'var(--danger)':'')}">${fmtSignedHM(tMax)}</div>
        </div>
        <div class="stat-summary-cell">
          <div class="s-lbl">${t('stats.trendEnd')}</div>
          <div class="s-val" style="color:${tEnd>0?'var(--success)':(tEnd<0?'var(--danger)':'')}">${fmtSignedHM(tEnd)}</div>
        </div>
      </div>
    </div>`;

    /* Grid: 3. Überstunden pro Woche + 4. Durchschnittlicher Arbeitsbeginn & Feierabend */
    const maxWeekAbs = Math.max(30, ...st.weeks.map(w => Math.abs(w.deltaMin)));
    const weeksHtml = st.weeks.map(w => {
      const pct = Math.min(100, Math.round((Math.abs(w.deltaMin) / maxWeekAbs) * 100));
      const negPct = w.deltaMin < 0 ? pct : 0;
      const posPct = w.deltaMin > 0 ? pct : 0;
      const valCol = w.deltaMin > 0 ? 'var(--success)' : (w.deltaMin < 0 ? 'var(--danger)' : 'var(--text-muted)');
      const yrTag = period === 'all' ? ` '${String(w.isoYear).slice(2)}` : '';
      return `<div class="stat-week-row">
        <div class="stat-week-lbl">${t('stats.weekPrefix')} ${pad2(w.kw)}${yrTag}<small>${fmtHM(w.netMin)}</small></div>
        <div class="stat-diverge">
          <div class="stat-diverge-neg"><div class="stat-diverge-bar" style="width:${negPct}%;background:var(--danger)"></div></div>
          <div class="stat-diverge-zero"></div>
          <div class="stat-diverge-pos"><div class="stat-diverge-bar" style="width:${posPct}%;background:var(--success)"></div></div>
        </div>
        <div class="stat-week-val" style="color:${valCol}">${fmtSignedHM(w.deltaMin)}</div>
      </div>`;
    }).join('');

    /* Timeline span between 06:00 (360) and 20:00 (1200) */
    const tlMin = 360, tlMax = 1200;
    const clampPct = v => Math.max(0, Math.min(100, ((v - tlMin) / (tlMax - tlMin)) * 100));
    const spanLeft = st.avgStartMin != null ? clampPct(st.avgStartMin) : 0;
    const spanRight = st.avgEndMin != null ? clampPct(st.avgEndMin) : 0;
    const spanW = Math.max(2, spanRight - spanLeft);

    html += `<div class="stats-grid-2" style="margin-bottom:12px">
      <div class="card">
        <h2>${ico('calendar')} ${t('stats.weeklyOvertime')}</h2>
        <div class="stat-week-list">${weeksHtml}</div>
      </div>
      <div class="card">
        <h2>${ico('clock')} ${t('stats.avgTimes')}</h2>
        <div class="stat-clock-pair">
          <div class="stat-clock-box">
            <div class="c-lbl">${t('stats.avgStart')}</div>
            <div class="c-val">${st.avgStartMin != null ? fromMin(st.avgStartMin) : '–'}</div>
          </div>
          <div class="stat-clock-box">
            <div class="c-lbl">${t('stats.avgEnd')}</div>
            <div class="c-val">${st.avgEndMin != null ? fromMin(st.avgEndMin) : '–'}</div>
          </div>
        </div>
        ${st.avgStartMin != null && st.avgEndMin != null ? `
          <div class="stat-timeline-track">
            <div class="stat-timeline-span" style="left:${spanLeft.toFixed(1)}%;width:${spanW.toFixed(1)}%"></div>
          </div>
          <div class="stat-timeline-axis"><span>06:00</span><span>10:00</span><span>14:00</span><span>18:00</span><span>20:00</span></div>
        ` : ''}
        <div class="muted" style="font-size:12px;margin-top:10px;display:flex;flex-direction:column;gap:3px">
          ${st.avgSpanMin != null ? `<div>${tRaw('stats.avgSpan', fmtHM(st.avgSpanMin))}</div>` : ''}
          ${st.earliestStart != null ? `<div>${tRaw('stats.earliest', fromMin(st.earliestStart))} · ${tRaw('stats.latest', fromMin(st.latestEnd))}</div>` : ''}
        </div>
      </div>
    </div>`;

    /* Grid: 5. Homeoffice-Anteil + Arbeitszeit nach Projektthema */
    const projBars = st.projects.map(p => `<div class="stat-bar-row">
      <div class="stat-bar-head">
        <span style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
          <span class="legend-dot" style="background:${p.color};width:10px;height:10px;flex-shrink:0"></span>
          ${escapeHtml(p.name)}
        </span>
        <strong style="white-space:nowrap">${fmtHM(p.netMin)} <span class="muted" style="font-weight:500">(${p.pct}%)</span></strong>
      </div>
      <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${p.pct}%;background:${p.color}"></div></div>
    </div>`).join('');

    html += `<div class="stats-grid-2" style="margin-bottom:12px">
      <div class="card">
        <h2>${ico('home')} ${t('stats.hoShare')}</h2>
        <div class="stat-split-track" style="margin:8px 0 10px">
          <div class="stat-split-seg" style="width:${st.officePct}%;background:var(--office)"></div>
          <div class="stat-split-seg" style="width:${st.hoPct}%;background:var(--ho)"></div>
        </div>
        <div class="stat-clock-pair">
          <div class="stat-clock-box">
            <div class="c-lbl" style="color:var(--office)">${t('time.office')}</div>
            <div class="c-val">${st.officePct}%</div>
            <div class="muted" style="font-size:11.5px;margin-top:2px">${fmtHM(st.officeMin)}</div>
          </div>
          <div class="stat-clock-box">
            <div class="c-lbl" style="color:var(--ho)">${t('time.ho')}</div>
            <div class="c-val">${st.hoPct}%</div>
            <div class="muted" style="font-size:11.5px;margin-top:2px">${fmtHM(st.hoMin)}</div>
          </div>
        </div>
        <div class="muted" style="font-size:12px;text-align:center">${tRaw('stats.hoDaysSummary', st.officeDays, st.hoDays, st.mixedDays)}</div>
      </div>
      <div class="card">
        <h2>${ico('tasks')} ${t('stats.byProject')}</h2>
        <div class="stat-bar-group">${projBars}</div>
      </div>
    </div>`;
  }

  /* 6. Urlaub und Krankheitstage (always shown, even if no work entries yet!) */
  const quotaYear = period === 'all' ? curY : selY;
  const yVacUsed = vacationUsed(quotaYear);
  const yVacEnt = state.settings.vacationDays;
  const yVacLeft = yVacEnt - yVacUsed;
  const yVacPct = yVacEnt > 0 ? Math.min(100, Math.round((yVacUsed / yVacEnt) * 100)) : 0;

  html += `<div class="card">
    <div class="section-hd">
      <h2>${ico('plane')} ${t('stats.absencesTitle')}</h2>
      <button class="btn btn-sm" data-action="nav" data-view="absences">${t('nav.absences')}</button>
    </div>
    <div class="stat-abs-grid">
      <div class="stat-abs-box">
        <div class="a-val" style="color:var(--vacation)">${st.vacDays}</div>
        <div class="a-lbl">${t('abs.vacation')}</div>
      </div>
      <div class="stat-abs-box">
        <div class="a-val" style="color:var(--warning)">${st.carryDays}</div>
        <div class="a-lbl">${t('stats.absCarry')}</div>
      </div>
      <div class="stat-abs-box">
        <div class="a-val" style="color:var(--sick)">${st.sickDays}</div>
        <div class="a-lbl">${t('abs.sick')}</div>
      </div>
    </div>
    <div class="stat-bar-row">
      <div class="stat-bar-head">
        <span class="muted" style="font-size:12px">${tRaw('stats.absYearQuota', quotaYear, yVacUsed, yVacEnt, yVacLeft)}</span>
        <strong style="font-size:12px">${yVacPct}%</strong>
      </div>
      <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${yVacPct}%;background:var(--vacation)"></div></div>
    </div>
    ${period !== 'all' ? `<div class="muted" style="font-size:11.5px;margin-top:8px">${t('stats.absHolidays')}: <strong>${st.holidayDays}</strong></div>` : ''}
  </div>`;

  return html;
}

/* ==================== ABSENCES ==================== */
function renderAbsencesKpis(selYear){
  const vUsed = vacationUsed(selYear);
  const vEnt = state.settings.vacationDays;
  const vLeft = vEnt - vUsed;
  const cEnt = vacationCarryEntitlement(selYear);
  const cUsed = vacationCarryUsed(selYear);
  const cLeft = cEnt - cUsed;
  const usedSick = sickUsed(selYear);

  const vCls = vLeft > 0 ? 'pos' : (vLeft < 0 ? 'neg' : '');
  const cCls = cEnt > 0 ? (cLeft > 0 ? 'pos' : (cLeft < 0 ? 'neg' : '')) : '';
  const cVal = cEnt > 0 ? cLeft : cUsed;
  const cSub = cEnt > 0
    ? `${cUsed}/${cEnt} ${t('abs.used')}`
    : (cUsed > 0 ? t('abs.used') : `${t('abs.entitlement')}: 0`);

  return `<div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">${t('abs.vacation')} ${selYear}</div>
      <div class="kpi-value ${vCls}">${vLeft}</div>
      <div class="kpi-sub">${vUsed}/${vEnt} ${t('abs.used')}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('abs.vacation_carry')}</div>
      <div class="kpi-value ${cCls}">${cVal}</div>
      <div class="kpi-sub">${cSub}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('abs.used')} ${selYear}</div>
      <div class="kpi-value">${vUsed}</div>
      <div class="kpi-sub">${cUsed > 0 ? `+ ${cUsed} ${t('abs.carryShort')}` : `${t('abs.entitlement')}: ${vEnt}`}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${t('abs.sick')} ${selYear}</div>
      <div class="kpi-value">${usedSick}</div>
      <div class="kpi-sub">${t('abs.workdays')}</div>
    </div>
  </div>`;
}

function renderAbsences(){
  const curYear = new Date().getFullYear();
  const selYear = ui.absencesYear || curYear;

  let html = `<h1 class="page-title">${t('abs.title')}</h1>
  <p class="page-sub">${t('abs.sub')}</p>`;

  html += `<div class="card" style="padding:10px 14px">
    <div class="row-flex" style="justify-content:center;align-items:center;gap:12px">
      <button class="btn btn-sm" data-action="abs-year-prev" aria-label="${t('cal.prev')}">${ico('chevronLeft')}</button>
      <strong style="font-size:16px;min-width:56px;text-align:center">${selYear}</strong>
      <button class="btn btn-sm" data-action="abs-year-next" aria-label="${t('cal.next')}">${ico('chevronRight')}</button>
    </div>
  </div>`;

  html += `<div id="abs-kpi-wrap">${renderAbsencesKpis(selYear)}</div>`;

  html += `<div class="card">
    <div class="section-hd">
      <h2>${t('abs.vacation')} / ${t('abs.sick')} (${selYear})</h2>
      <div class="gap-8">
        <button class="btn btn-sm btn-primary" data-action="open-absence" data-abs="vacation">${ico('plus')} ${t('abs.addVacation')}</button>
        <button class="btn btn-sm" data-action="open-absence" data-abs="sick">${ico('plus')} ${t('abs.addSick')}</button>
      </div>
    </div>
    ${renderAbsencesList(selYear)}
  </div>`;

  html += renderAutoHolidaysCard(selYear);
  return html;
}

function renderAbsencesList(selYear){
  const y = selYear || new Date().getFullYear();
  const items = state.absences.filter(a=>a.type!=='holiday' && absenceOverlapsYear(a, y))
    .sort((a,b)=> b.date.localeCompare(a.date));
  if(!items.length) return `<div class="empty"><div class="em">${ico('plane')}</div>${tRaw('abs.noAbsences', y)}</div>`;
  let html = `<div class="table-wrap"><table><thead><tr>
    <th>${t('common.date')}</th><th>${t('common.title')}</th><th>${t('common.note')}</th><th>${t('common.actions')}</th>
  </tr></thead><tbody>`;
  items.forEach(a => {
    const typeChip = a.type==='sick'
      ? `<span class="chip" style="background:#be123c;color:#fff">${t('abs.sick')}</span>`
      : (a.type==='vacation_carry'
        ? `<span class="chip" style="background:#b45309;color:#fff">${t('abs.vacation_carry')}</span>`
        : `<span class="chip" style="background:#047857;color:#fff">${t('abs.vacation')}</span>`);
    const range = a.dateTo && a.dateTo !== a.date
      ? `${formatDateHuman(a.date)} – ${formatDateHuman(a.dateTo)}`
      : formatDateHuman(a.date);
    const effDays = absenceEffectiveDaysInYear(a, y);
    html += `<tr>
      <td data-label="${t('common.date')}">${range} <span class="muted" style="font-size:12px">(${effDays} ${t('abs.dayShort')})</span></td>
      <td data-label="${t('common.title')}">${typeChip}</td>
      <td data-label="${t('common.note')}">${escapeHtml(a.note||'')}</td>
      <td data-label="${t('common.actions')}" class="acts">
        <button class="btn btn-sm" data-action="delete-absence" data-id="${escapeHtml(a.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </td>
    </tr>`;
  });
  html += `</tbody></table></div>`;
  return html;
}

function renderAutoHolidaysCard(selYear){
  const y = selYear || new Date().getFullYear();
  const hol = getHolidaysForYear(y).sort((a,b)=>a.date.localeCompare(b.date));
  const stMatch = STATES_DE.find(s=>s.code===state.settings.workLocation);
  const locName = state.settings.workLocation === 'AT' ? t('set.locationAT') :
    state.settings.workLocation === 'CH' ? t('set.locationCH') :
    state.settings.workLocation === 'NONE' ? '–' :
    (stMatch ? (state.settings.lang === 'en' ? stMatch.en : stMatch.de) : state.settings.workLocation);

  let html = `<div class="card">
    <div class="section-hd">
      <h2>${t('abs.autoHolidays')} (${y})</h2>
      <button class="btn btn-sm" data-action="nav" data-view="settings">${ico('settings')} ${t('abs.changeLocation')}</button>
    </div>
    <div class="muted" style="font-size:12px;margin-bottom:8px">${escapeHtml(locName)}${state.settings.city?' · '+escapeHtml(state.settings.city):''}</div>`;
  if(!hol.length){
    html += `<div class="empty">${t('common.none')}</div>`;
  } else {
    html += hol.map(h => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px">
      <span>${escapeHtml(h.name)}</span>
      <span class="muted">${formatDateHuman(h.date)}</span>
    </div>`).join('');
  }
  html += `</div>`;

  const custom = state.absences.filter(a=>a.type==='holiday' && absenceOverlapsYear(a, y)).sort((a,b)=>a.date.localeCompare(b.date));
  html += `<div class="card">
    <div class="section-hd">
      <h2>${t('abs.addHoliday')} (${y})</h2>
      <button class="btn btn-sm btn-primary" data-action="open-absence" data-abs="holiday">${ico('plus')} ${t('common.add')}</button>
    </div>`;
  if(!custom.length){
    html += `<div class="empty">${t('common.none')}</div>`;
  } else {
    html += `<div class="table-wrap"><table><thead><tr>
      <th>${t('common.date')}</th><th>${t('common.note')}</th><th>${t('common.actions')}</th>
    </tr></thead><tbody>`;
    custom.forEach(a => {
      const range = a.dateTo && a.dateTo !== a.date
        ? `${formatDateHuman(a.date)} – ${formatDateHuman(a.dateTo)}`
        : formatDateHuman(a.date);
      html += `<tr>
        <td data-label="${t('common.date')}">${range}</td>
        <td data-label="${t('common.note')}">${escapeHtml(a.note||'')}</td>
        <td data-label="${t('common.actions')}" class="acts">
          <button class="btn btn-sm" data-action="delete-absence" data-id="${escapeHtml(a.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>
        </td></tr>`;
    });
    html += `</tbody></table></div>`;
  }
  html += `</div>`;
  return html;
}

/* ==================== CALENDAR ==================== */
function getCalendarDots(dateYmd){
  const dots = [];
  if(ui.showWork){
    const entries = state.timeEntries.filter(e=>e.date===dateYmd);
    if(entries.some(e=>e.mode==='office')) dots.push('var(--office)');
    if(entries.some(e=>e.mode==='ho')) dots.push('var(--ho)');
  }
  if(state.events.some(e=>e.date===dateYmd) || state.tasks.some(tk=>tk.due===dateYmd && tk.status!=='done')) dots.push('var(--event)');
  if(state.reminders.some(r=>r.date===dateYmd && !r.done && !isLinkedTaskVisibleOn(r, dateYmd))) dots.push('var(--reminder)');
  if(isVacationOn(dateYmd)) dots.push('var(--vacation)');
  if(hasAbsenceTypeOn(dateYmd, 'sick')) dots.push('var(--sick)');
  const isCustomHol = hasAbsenceTypeOn(dateYmd, 'holiday');
  const isAutoHol = getHolidaysForYear(parseYMD(dateYmd).y).some(h=>h.date===dateYmd);
  if(isCustomHol || isAutoHol) dots.push('var(--holiday)');
  return dots;
}

function renderCalendar(){
  const today = todayStr();
  const upcomingEvents = state.events.filter(e=>e.date >= today).length;
  const upcomingTasks = state.tasks.filter(tk=>tk.due && tk.due >= today && tk.status !== 'done').length;
  const upcomingCount = upcomingEvents + upcomingTasks;

  let html = `<h1 class="page-title">${t('cal.title')}</h1>
  <p class="page-sub">${weekdayName(today)} · ${formatDateHuman(today)}</p>
  <div class="tabs">
    <button data-action="cal-mode" data-mode="day" class="${ui.calendarMode==='day'?'active':''}">${t('cal.day')}</button>
    <button data-action="cal-mode" data-mode="week" class="${ui.calendarMode==='week'?'active':''}">${t('cal.week')}</button>
    <button data-action="cal-mode" data-mode="month" class="${ui.calendarMode==='month'?'active':''}">${t('cal.month')}</button>
  </div>
  <div class="card" style="padding:10px">
    <div class="row-flex" style="margin-bottom:8px">
      <div class="gap-8">
        <button class="btn btn-sm" data-action="cal-nav" data-dir="-1" aria-label="${t('cal.prev')}">${ico('chevronLeft')}</button>
        <button class="btn btn-sm" data-action="cal-nav" data-dir="0">${t('cal.today')}</button>
        <button class="btn btn-sm" data-action="cal-nav" data-dir="1" aria-label="${t('cal.next')}">${ico('chevronRight')}</button>
      </div>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;cursor:pointer">
        <input type="checkbox" data-action="cal-toggle-work" ${ui.showWork?'checked':''}> ${t('cal.showWork')}
      </label>
    </div>
    <div class="muted" style="font-size:12px;margin-bottom:8px;font-weight:600" id="cal-period-label"></div>
    ${ui.calendarMode==='month' ? renderCalendarMonth() : (ui.calendarMode==='week' ? renderCalendarWeek() : renderCalendarDay())}
    ${renderCalendarLegend()}
  </div>`;

  html += `<div class="card">
    <div class="section-hd">
      <div>
        <h2>${t('cal.eventsSection')}</h2>
        <div class="section-sub">${t('cal.eventsSub')} · ${upcomingCount}</div>
      </div>
      <button class="btn btn-sm btn-primary" data-action="open-event">${ico('plus')} ${t('cal.addEvent')}</button>
    </div>
    ${renderCalendarAgenda()}
  </div>`;

  return html;
}

function renderCalendarMonth(){
  const cur = ui.calendarCursor;
  const {y,m} = parseYMD(cur);
  const first = `${y}-${pad2(m)}-01`;
  const firstDow = dow(first);
  const offset = firstDow===0 ? 6 : firstDow-1;
  const gridStart = addDays(first, -offset);
  const lastDayOfMonth = new Date(y, m, 0).getDate();
  const lastDate = `${y}-${pad2(m)}-${pad2(lastDayOfMonth)}`;
  const lastDow = dow(lastDate);
  const tailOffset = lastDow===0 ? 6 : lastDow-1;
  const gridEnd = addDays(lastDate, 6-tailOffset);

  const dowN = dowNames();
  const order = [1,2,3,4,5,6,0];
  const monthName = monthNames()[m-1];

  setTimeout(()=>{
    const lbl = $('cal-period-label');
    if(lbl) lbl.textContent = `${monthName} ${y}`;
  },0);

  let html = `<div class="cal-grid">`;
  order.forEach(d => { html += `<div class="cal-dow">${dowN[d]}</div>`; });

  let curD = gridStart;
  const today = todayStr();
  let guard = 0;
  while(curD <= gridEnd && guard < 50){
    const {m:cm} = parseYMD(curD);
    const inMonth = cm === m;
    const we = isWeekend(curD);
    const isToday = curD === today;
    const isSel = curD === ui.calendarSelected;
    const dots = getCalendarDots(curD);

    html += `<div class="cal-cell ${inMonth?'':'other-month'} ${we?'we':''} ${isToday?'today':''} ${isSel?'selected':''}"
      data-action="cal-select" data-date="${curD}">
      <span class="num">${parseYMD(curD).d}</span>
      <div class="cal-dots">${dots.map(c=>`<span class="cal-dot" style="background:${c}"></span>`).join('')}</div>
    </div>`;
    curD = addDays(curD, 1);
    guard++;
  }
  html += `</div>`;

  html += `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
    <div style="font-weight:700;margin-bottom:6px">${formatDateHuman(ui.calendarSelected)}</div>
    ${renderDayEventsList(ui.calendarSelected)}
  </div>`;

  return html;
}

function renderCalendarWeek(){
  const cur = ui.calendarCursor;
  const ws = startOfWeek(cur);
  const dowN = dowNames();
  const order = [1,2,3,4,5,6,0];
  setTimeout(()=>{
    const lbl = $('cal-period-label');
    if(lbl) lbl.textContent = `${formatDateHuman(ws)} – ${formatDateHuman(addDays(ws,6))}`;
  },0);

  let html = `<div class="cal-grid">`;
  order.forEach(d => { html += `<div class="cal-dow">${dowN[d]}</div>`; });
  for(let i=0;i<7;i++){
    const d = addDays(ws, i);
    const we = isWeekend(d);
    const isToday = d === todayStr();
    const dots = getCalendarDots(d);
    html += `<div class="cal-cell ${we?'we':''} ${isToday?'today':''} ${d===ui.calendarSelected?'selected':''}"
      data-action="cal-select" data-date="${d}">
      <span class="num">${parseYMD(d).d}</span>
      <div class="cal-dots">${dots.map(c=>`<span class="cal-dot" style="background:${c}"></span>`).join('')}</div>
    </div>`;
  }
  html += `</div>`;

  html += `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
    <div style="font-weight:700;margin-bottom:6px">${formatDateHuman(ui.calendarSelected)}</div>
    ${renderDayEventsList(ui.calendarSelected)}
  </div>`;
  return html;
}

function renderCalendarDay(){
  const d = ui.calendarSelected;
  setTimeout(()=>{
    const lbl = $('cal-period-label');
    if(lbl) lbl.textContent = formatDateHuman(d);
  },0);
  return `<div>${renderDayEventsList(d)}</div>`;
}

function renderCalendarLegend(){
  return `<div class="legend">
    <div class="legend-item"><div class="legend-dot" style="background:var(--office)"></div>${t('time.office')}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--ho)"></div>${t('time.ho')}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--event)"></div>${t('cal.event')} / ${t('tasks.title')}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--reminder)"></div>${t('rem.title')}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--vacation)"></div>${t('abs.vacation')}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--holiday)"></div>${t('abs.holiday')}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--sick)"></div>${t('abs.sick')}</div>
  </div>`;
}

function renderCalendarAgenda(){
  const startYmd = todayStr();
  const events = state.events.slice()
    .filter(e => e.date >= startYmd)
    .sort((a,b)=> a.date.localeCompare(b.date) || (a.time||'').localeCompare(b.time||''));
  const tasks = state.tasks.slice()
    .filter(tk => tk.due && tk.due >= startYmd && tk.status !== 'done')
    .sort((a,b) => a.due.localeCompare(b.due));

  const combined = [
    ...events.map(e => ({type:'event', ...e})),
    ...tasks.map(tk => ({type:'task', ...tk}))
  ].sort((a,b) => {
    const dateA = a.type === 'event' ? a.date : a.due;
    const dateB = b.type === 'event' ? b.date : b.due;
    if(dateA !== dateB) return dateA.localeCompare(dateB);
    const timeA = a.type === 'event' ? (a.time || '') : '';
    const timeB = b.type === 'event' ? (b.time || '') : '';
    return timeA.localeCompare(timeB);
  });

  if(!combined.length) return `<div class="empty"><div class="em">${ico('calendar')}</div>${t('cal.noEvents')}</div>`;
  let html = '';
  combined.slice(0,30).forEach(item => {
    if(item.type === 'event'){
      html += `<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
        <div style="min-width:92px;font-weight:600">${formatDateHuman(item.date)}</div>
        <div style="min-width:52px;color:var(--text-muted)">${escapeHtml(item.time||'–')}</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.title)}</div>
          <div>${renderHashtagChips(item.hashtags)}${renderEventLink(item.link)}</div>
        </div>
        <button class="btn btn-sm" data-action="edit-event" data-id="${escapeHtml(item.id)}" aria-label="${t('common.edit')}">${ico('edit')}</button>
        <button class="btn btn-sm" data-action="delete-event" data-id="${escapeHtml(item.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </div>`;
    } else {
      const linkedMemo = state.reminders.find(r => r.taskId === item.id && !r.done && r.date === item.due);
      const timeSlot = linkedMemo && linkedMemo.time
        ? `<span style="color:var(--text-muted)">${escapeHtml(linkedMemo.time)}</span>`
        : `<span style="color:var(--event);display:inline-flex;align-items:center" title="${t('tasks.title')}">${ico('tasks', 'ico-sm')}</span>`;
      const bellHtml = linkedMemo ? ` <span class="muted" title="${escapeHtml(t('rem.title'))}" style="display:inline-flex;align-items:center;vertical-align:middle">${ico('bell', 'ico-sm')}</span>` : '';
      html += `<div class="agenda-task-row" data-action="edit-task" data-id="${escapeHtml(item.id)}">
        <div style="min-width:92px;font-weight:600">${formatDateHuman(item.due)}</div>
        <div style="min-width:52px;display:flex;align-items:center">${timeSlot}</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.title)}${bellHtml}</div>
          <div>${renderHashtagChips(item.hashtags)}</div>
        </div>
      </div>`;
    }
  });
  return html;
}

/* ==================== TASKS ==================== */
function renderTasksResults(){
  let tasks = state.tasks.slice();
  if(ui.tasksSearch){
    const q = ui.tasksSearch.toLowerCase();
    tasks = tasks.filter(tk => (tk.title||'').toLowerCase().includes(q) || (tk.note||'').toLowerCase().includes(q));
  }
  if(ui.tasksFilterTag !== 'all'){
    tasks = tasks.filter(tk => (tk.hashtags||[]).indexOf(ui.tasksFilterTag) !== -1);
  }
  return ui.tasksMode === 'kanban' ? renderTasksKanban(tasks) : renderTasksList(tasks);
}

function renderTasks(){
  let html = `<h1 class="page-title">${t('tasks.title')}</h1>
  <p class="page-sub">${t('tasks.sub')}</p>`;

  html += `<div class="card">
    <div class="row-flex" style="margin-bottom:10px">
      <div class="tabs" style="flex:1;margin:0">
        <button data-action="tasks-mode" data-mode="list" class="${ui.tasksMode==='list'?'active':''}">${t('tasks.list')}</button>
        <button data-action="tasks-mode" data-mode="kanban" class="${ui.tasksMode==='kanban'?'active':''}">${t('tasks.kanban')}</button>
      </div>
      <button class="btn btn-sm btn-primary" data-action="open-task">${ico('plus')} ${t('tasks.add')}</button>
    </div>
    <div class="field-row">
      <div class="field" style="margin:0">
        <input type="text" id="tasks-search" data-input="tasks-search" value="${escapeHtml(ui.tasksSearch)}" placeholder="${t('tasks.search')}" aria-label="${t('tasks.search')}">
      </div>
      <div class="field" style="margin:0">
        <select id="tasks-filter-tag" data-input="tasks-filter-tag" aria-label="${t('set.hashtags')}">
          <option value="all">${t('common.all')} ${t('set.hashtags')}</option>
          ${state.settings.hashtags.map(h=>`<option value="${escapeHtml(h.id)}" ${ui.tasksFilterTag===h.id?'selected':''}>${escapeHtml(hashtagLabel(h))}</option>`).join('')}
        </select>
      </div>
    </div>
  </div>`;

  html += `<div id="tasks-results">${renderTasksResults()}</div>`;
  return html;
}

function taskItemHtml(tk){
  const isDone = tk.status === 'done';
  const prio = (tk.priority === 'p1' || tk.priority === 'p2' || tk.priority === 'p3') ? tk.priority : 'p3';
  const safeId = escapeHtml(tk.id);
  const pBadge = `<span class="badge badge-${prio}">${t('tasks.'+prio)}</span>`;
  const due = tk.due ? `<span class="muted">${ico('calendar')} ${formatDateHuman(tk.due)}</span>` : '';
  const toggleLbl = t(isDone ? 'tasks.markTodo' : 'tasks.markDone');
  return `<div class="task-item ${isDone?'done':''}" data-action="edit-task" data-id="${safeId}">
    <button type="button" class="task-check-btn ${isDone?'checked':''}" data-action="toggle-task-done" data-id="${safeId}" aria-label="${toggleLbl}" title="${toggleLbl}" aria-pressed="${isDone}">${ico('check')}</button>
    <div class="task-body">
      <div class="task-title">${escapeHtml(tk.title||'')}</div>
      <div class="task-meta">${pBadge} ${due} ${renderHashtagChips(tk.hashtags)}
        <button type="button" class="btn btn-sm task-del-btn" data-action="delete-task" data-id="${safeId}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </div>
    </div>
  </div>`;
}

function renderTasksList(tasks){
  if(!tasks.length) return `<div class="card"><div class="empty"><div class="em">${ico('checkCircle')}</div>${t('tasks.noTasks')}</div></div>`;
  const groups = {todo:[],doing:[],done:[]};
  tasks.forEach(tk => { (groups[tk.status||'todo']||groups.todo).push(tk); });
  let html = '';
  ['todo','doing','done'].forEach(st => {
    if(!groups[st].length) return;
    html += `<div class="card">
      <h2>${t('tasks.'+st)} (${groups[st].length})</h2>
      ${groups[st].map(taskItemHtml).join('')}
    </div>`;
  });
  return html;
}

function renderTasksKanban(tasks){
  const groups = {todo:[],doing:[],done:[]};
  tasks.forEach(tk => { (groups[tk.status||'todo']||groups.todo).push(tk); });
  let html = `<div class="kanban">`;
  ['todo','doing','done'].forEach(st => {
    html += `<div class="kanban-col">
      <h3>${t('tasks.'+st)} (${groups[st].length})</h3>
      ${groups[st].map(taskItemHtml).join('') || `<div class="muted" style="font-size:12px;text-align:center;padding:8px">–</div>`}
    </div>`;
  });
  html += `</div>`;
  return html;
}

/* ==================== REMINDERS ==================== */
function renderReminders(){
  let html = `<h1 class="page-title">${t('rem.title')}</h1>
  <p class="page-sub">${t('rem.sub')}</p>`;
  html += `<div class="card">
    <div class="section-hd">
      <div class="gap-8">
        <select id="rem-filter-tag" data-input="rem-filter-tag" aria-label="${t('set.hashtags')}" style="min-width:180px;min-height:36px;padding:6px 10px;font-size:13px">
          <option value="all">${t('common.all')} ${t('set.hashtags')}</option>
          ${state.settings.hashtags.map(h=>`<option value="${escapeHtml(h.id)}" ${ui.remFilterTag===h.id?'selected':''}>${escapeHtml(hashtagLabel(h))}</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-sm btn-primary" data-action="open-reminder">${ico('plus')} ${t('rem.add')}</button>
    </div>`;

  let rems = state.reminders.slice();
  if(ui.remFilterTag !== 'all'){
    rems = rems.filter(r => (r.hashtags||[]).indexOf(ui.remFilterTag) !== -1);
  }
  rems.sort((a,b)=> (a.date||'').localeCompare(b.date||'') || (a.time||'').localeCompare(b.time||''));

  if(!rems.length){
    html += `<div class="empty"><div class="em">${ico('bell')}</div>${t('rem.noReminders')}</div>`;
  } else {
    rems.forEach(r => {
      const safeId = escapeHtml(r.id);
      html += `<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);${r.done?'opacity:.55':''}">
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;${r.done?'text-decoration:line-through':''}">${escapeHtml(r.title||'')}</div>
          <div class="muted" style="font-size:12px">${formatDateHuman(r.date)} · ${escapeHtml(r.time||'–')} ${renderHashtagChips(r.hashtags)}</div>
        </div>
        <button class="btn btn-sm" data-action="edit-reminder" data-id="${safeId}" aria-label="${t('common.edit')}">${ico('edit')}</button>
        ${!r.done ? `<button class="btn btn-sm" data-action="rem-done" data-id="${safeId}" aria-label="${t('rem.markDone')}">${ico('check')}</button>` : ''}
        <button class="btn btn-sm" data-action="delete-reminder" data-id="${safeId}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </div>`;
    });
  }
  html += `</div>`;

  if('Notification' in window && Notification.permission === 'default'){
    html += `<div class="row-flex card" style="padding:10px 14px">
      <span class="muted" style="font-size:13px">${t('rem.notify')}</span>
      <button class="btn btn-sm" data-action="request-notify">${ico('bell')} ${t('common.confirm')}</button>
    </div>`;
  }

  return html;
}

/* ==================== SETTINGS ==================== */
function renderSettings(){
  const s = state.settings;

  if(!ui.exportMonth){
    const now = new Date();
    ui.exportMonth = `${now.getFullYear()}-${pad2(now.getMonth()+1)}`;
  }

  let html = `<h1 class="page-title">${t('set.title')}</h1>
  <p class="page-sub">${t('set.sub')}</p>`;

  html += `<div class="card">
    <div class="settings-section">
      <h3>${t('set.location')}</h3>
      <div class="field">
        <label for="settings-location">${t('set.location')}</label>
        <select id="settings-location" data-input="settings-location">
          ${STATES_DE.map(st=>`<option value="${st.code}" ${s.workLocation===st.code?'selected':''}>${escapeHtml(s.lang==='en'?st.en:st.de)}</option>`).join('')}
          <option value="AT" ${s.workLocation==='AT'?'selected':''}>${t('set.locationAT')}</option>
          <option value="CH" ${s.workLocation==='CH'?'selected':''}>${t('set.locationCH')}</option>
          <option value="NONE" ${s.workLocation==='NONE'?'selected':''}>${t('set.locationNone')}</option>
        </select>
      </div>
      <div class="field">
        <label for="settings-city">${t('set.city')}</label>
        <input type="text" id="settings-city" data-input="settings-city" value="${escapeHtml(s.city||'')}" placeholder="Augsburg">
        <div class="field-hint">${t('set.cityHint')}</div>
      </div>
    </div>`;

  if(s.workLocation && s.workLocation !== 'AT' && s.workLocation !== 'CH' && s.workLocation !== 'NONE'){
    const specific = STATE_HOLIDAYS[s.workLocation] || [];
    if(specific.length){
      html += `<div class="settings-section">
        <h3>${t('set.holidays')}</h3>
        <div class="field-hint" style="margin-bottom:8px">${t('set.holidaysHint')}</div>
        ${specific.map(code => {
          const h = SPECIFIC_HOLIDAYS[code];
          if(!h) return '';
          const disabled = (s.disabledHolidays||[]).indexOf(code) !== -1;
          return `<label style="display:flex;align-items:center;gap:8px;padding:6px 0;font-size:14px;cursor:pointer">
            <input type="checkbox" data-action="toggle-holiday" data-code="${escapeHtml(code)}" ${!disabled?'checked':''}>
            <span>${escapeHtml(s.lang==='de'?h.de:h.en)}</span>
          </label>`;
        }).join('')}
      </div>`;
    }
  }
  html += `</div>`;

  const curYear = new Date().getFullYear();
  html += `<div class="card">
    <div class="settings-section">
      <h3>${t('set.secVacation')}</h3>
      <div class="field-row">
        <div class="field"><label for="settings-vacation">${t('set.vacation')}</label>
          <input type="number" id="settings-vacation" data-input="settings-vacation" value="${s.vacationDays}" min="0" step="1"></div>
        <div class="field"><label for="settings-vacation-carry">${tRaw('set.vacationCarry', curYear - 1)}</label>
          <input type="number" id="settings-vacation-carry" data-input="settings-vacation-carry" data-year="${curYear}" value="${vacationCarryEntitlement(curYear)}" min="0" step="1"></div>
      </div>
      <div class="field-hint">${t('abs.carryHint')}</div>
    </div>
    <div class="settings-section">
      <h3>${t('set.secWorkTime')}</h3>
      <div class="field-row">
        <div class="field"><label for="settings-netDaily">${t('set.netDaily')}</label>
          <input type="number" id="settings-netDaily" data-input="settings-netDaily" value="${s.netDailyMinutes}" min="60" step="15"></div>
        <div class="field"><label for="settings-minBreak">${t('set.minBreak')}</label>
          <input type="number" id="settings-minBreak" data-input="settings-minBreak" value="${s.minBreakMinutes}" min="0" step="5"></div>
      </div>
      <div class="field-row" style="margin-bottom:4px">
        <div class="field"><label for="settings-carry">${t('set.carry')}</label>
          <input type="number" id="settings-carry" data-input="settings-carry" value="${s.carryOverMinutes}" step="15"></div>
        <div class="field"><label for="settings-hoMax">${t('set.hoMax')}</label>
          <input type="number" id="settings-hoMax" data-input="settings-hoMax" value="${hoMaxMinutes()}" min="60" step="15"></div>
      </div>
      <div class="field-hint">${t('set.hoMaxHint')}</div>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="settings-section">
      <div class="section-hd">
        <h3 style="margin:0">${t('set.projects')}</h3>
        <button class="btn btn-sm btn-primary" data-action="add-project">${ico('plus')} ${t('set.addProject')}</button>
      </div>
      <div class="field-hint" style="margin-bottom:8px">${t('set.standardProjectHint')}</div>
      ${s.projects.map(p => {
        const std = isStandardProject(p);
        return `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)">
          <span class="legend-dot" style="background:${sanitizeColor(p.color,'#64748b')};width:14px;height:14px;border-radius:4px;flex-shrink:0"></span>
          <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${escapeHtml(projectName(p))}
            ${std ? `<span class="chip" style="background:var(--primary-soft);color:var(--primary);margin-left:6px;font-size:10px;padding:1px 6px">${t('set.standardProject')}</span>` : ''}
          </span>
          <button class="btn btn-sm" data-action="edit-project" data-id="${escapeHtml(p.id)}" aria-label="${t('common.edit')}">${ico('edit')}</button>
          ${std ? '' : `<button class="btn btn-sm" data-action="delete-project" data-id="${escapeHtml(p.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>`}
        </div>`;
      }).join('')}
    </div>
  </div>`;

  html += `<div class="card">
    <div class="settings-section">
      <div class="section-hd">
        <h3 style="margin:0">${t('set.hashtags')}</h3>
        <button class="btn btn-sm btn-primary" data-action="add-hashtag">${ico('plus')} ${t('set.addHashtag')}</button>
      </div>
      ${s.hashtags.length ? s.hashtags.map(h => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)">
        <span class="chip" style="background:${sanitizeColor(h.color)};color:#fff">${escapeHtml(hashtagLabel(h))}</span>
        <span style="flex:1"></span>
        <button class="btn btn-sm" data-action="edit-hashtag" data-id="${escapeHtml(h.id)}" aria-label="${t('common.edit')}">${ico('edit')}</button>
        <button class="btn btn-sm" data-action="delete-hashtag" data-id="${escapeHtml(h.id)}" aria-label="${t('common.delete')}">${ico('trash')}</button>
      </div>`).join('') : `<div class="muted" style="font-size:13px">${t('common.none')}</div>`}
    </div>
  </div>`;

  html += `<div class="card">
    <div class="settings-section">
      <div class="sample-zone">
        <h3 style="margin-top:0">${t('set.sampleData')}</h3>
        <p class="muted" style="font-size:13px;margin:0 0 10px">${t('set.sampleHint')}</p>
        <div class="btn-row">
          <button class="btn btn-primary" data-action="load-sample">${ico('upload')} ${t('set.loadSample')}</button>
          <button class="btn" data-action="delete-sample">${ico('trash')} ${t('set.deleteSample')}</button>
        </div>
        ${hasSampleData() ? `<div class="field-hint" style="margin-top:8px;color:var(--primary);font-weight:600">${ico('check')} ${t('set.sampleExists')}</div>` : ''}
      </div>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="settings-section">
      <h3>${t('set.backup')}</h3>
      <p class="muted" style="font-size:13px;margin:0 0 10px">${t('set.backupHint')}</p>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="export-json">${ico('save')} ${t('set.createBackup')}</button>
        <button class="btn" data-action="import-json-click">${ico('upload')} ${t('set.loadBackup')}</button>
        <button class="btn" data-action="copy-json">${ico('copy')} ${t('set.copyBackup')}</button>
      </div>
      <input type="file" id="settings-json-file" accept=".json,application/json" data-input="json-file" hidden>
      <div style="margin-top:6px;font-size:11px">
        <span class="muted">${t('set.lastBackup')}: </span>
        <strong>${state.settings.lastBackupAt ? formatDateTime(state.settings.lastBackupAt) : t('set.never')}</strong>
        <span class="muted"> · ${t('set.storageUsed')}: </span>
        <strong>~${escapeHtml(formatBytesKB(storageUsageBytes()))}</strong>
      </div>
      ${backupNudgeHtml()}
    </div>

    <div class="settings-section">
      <h3>${t('set.partialExport')}</h3>
      <p class="muted" style="font-size:13px;margin:0 0 10px">${t('set.partialExportHint')}</p>
      <div class="btn-row">
        <button class="btn" data-action="export-settings-json">${ico('settings')} ${t('set.exportSettingsBtn')}</button>
        <button class="btn" data-action="export-open-json">${ico('tasks')} ${t('set.exportOpenBtn')}</button>
      </div>
    </div>

    <div class="settings-section">
      <h3>${t('set.monthExport')}</h3>
      <div class="field">
        <label for="settings-export-month">${t('set.monthExportMonth')}</label>
        <input type="month" id="settings-export-month" data-input="settings-export-month" value="${escapeHtml(ui.exportMonth||'')}">
      </div>
      <div class="btn-row">
        <button class="btn" data-action="export-month-csv">${ico('download')} ${t('set.monthExportBtn')}</button>
        <button class="btn" data-action="export-csv">${ico('download')} ${t('set.csvExport')} (${t('common.all')})</button>
      </div>
      <p class="muted" style="font-size:11px;margin:6px 0 0">${t('set.monthExportHint')}</p>
    </div>

    <div class="settings-section">
      <h3>${t('set.csvImport')}</h3>
      <div class="dropzone" id="settings-csv-drop" data-action="import-csv-click" role="button" tabindex="0">
        ${ico('upload')}
        <span>${t('set.csvImportHint')}</span>
      </div>
      <input type="file" id="settings-csv-file" accept=".csv,text/csv,text/comma-separated-values,*/*" data-input="csv-file" hidden>
      <div id="settings-csv-preview" class="mt-8"></div>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="settings-section">
      <h3>${t('set.appUpdate')}</h3>
      <p class="muted" style="font-size:13px;margin:0 0 10px">${t('set.appUpdateHint')}</p>
      <button class="btn" data-action="force-refresh-app">${ico('refresh')} ${t('set.checkUpdateBtn')}</button>
    </div>

    <div class="settings-section">
      <h3>${t('set.selftest')}</h3>
      <button class="btn" data-action="run-selftest">${ico('search')} ${t('set.selftestBtn')}</button>
      <div id="settings-selftest-result" class="selftest-result"></div>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="danger-zone">
      <h3>${t('set.danger')}</h3>
      <p class="muted" style="font-size:13px;margin:0 0 10px">${t('set.deleteAllConfirm')}</p>
      <button class="btn btn-danger" data-action="delete-all">${ico('trash')} ${t('set.deleteAll')}</button>
    </div>
  </div>`;

  return html;
}

/* ==================== MODALS ==================== */
let modalPrevFocus = null;
function openModal(html, title){
  const mr = $('modalRoot');
  if(mr.hidden) modalPrevFocus = document.activeElement;
  mr.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-header">
      <h2 id="modalTitle">${escapeHtml(title||'')}</h2>
      <button type="button" class="icon-btn" data-action="close-modal" aria-label="${t('common.close')}">${ico('close')}</button>
    </div>
    <div class="modal-body">${html}</div>
  </div>`;
  mr.hidden = false;
  document.body.style.overflow = 'hidden';
  const focusable = mr.querySelector('input:not([type=hidden]), select, textarea, button[data-action=close-modal]');
  if(focusable) setTimeout(()=>focusable.focus(), 0);
}
function closeModal(){
  const mr = $('modalRoot');
  if(mr.hidden) return;
  mr.hidden = true;
  mr.innerHTML = '';
  document.body.style.overflow = '';
  if(modalPrevFocus && typeof modalPrevFocus.focus === 'function' && document.contains(modalPrevFocus)){
    modalPrevFocus.focus();
  }
  modalPrevFocus = null;
}

function openAbsenceModal(type){
  const isVac = isVacationType(type);
  const title = type==='sick' ? t('abs.addSick') : (type==='holiday' ? t('abs.addHoliday') : t('abs.addVacation'));
  const curYear = new Date().getFullYear();
  const selYear = ui.absencesYear || curYear;
  const defaultDate = selYear === curYear ? todayStr() : `${selYear}-01-01`;
  const vacTypeField = isVac ? `<div class="field">
      <label for="abs-vac-type">${t('abs.vacationType')}</label>
      <select id="abs-vac-type" name="vacType">
        <option value="vacation" ${type!=='vacation_carry'?'selected':''}>${t('abs.vacationCurrent')}</option>
        <option value="vacation_carry" ${type==='vacation_carry'?'selected':''}>${t('abs.vacationCarry')}</option>
      </select>
      <div class="field-hint">${t('abs.carryHint')}</div>
    </div>` : '';
  const sickHint = type==='sick' ? `<div class="field-hint" style="margin-bottom:10px">${t('abs.sickNote')}</div>` : '';
  const html = `<form data-action="save-absence" data-type="${type}">
    ${vacTypeField}
    <div class="field-row">
      <div class="field"><label for="abs-date">${t('abs.from')}</label>
        <input id="abs-date" type="date" name="date" value="${defaultDate}" required></div>
      <div class="field"><label for="abs-dateTo">${t('abs.to')} (${t('common.optional')})</label>
        <input id="abs-dateTo" type="date" name="dateTo"></div>
    </div>
    ${sickHint}
    <div class="field"><label for="abs-note">${t('common.note')} (${t('common.optional')})</label>
      <input id="abs-note" type="text" name="note" placeholder="…"></div>
    <div class="btn-row" style="justify-content:flex-end">
      <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
      <button type="submit" class="btn btn-primary">${t('common.save')}</button>
    </div>
  </form>`;
  openModal(html, title);
}

function openEventModal(editId){
  const ev = editId ? state.events.find(e=>e.id===editId) : null;
  const title = ev ? t('cal.editEvent') : t('cal.addEvent');
  const html = `<form data-action="save-event" data-id="${ev?escapeHtml(ev.id):''}">
    <div class="field"><label for="ev-title">${t('common.title')}</label>
      <input id="ev-title" type="text" name="title" value="${ev?escapeHtml(ev.title):''}" required></div>
    <div class="field-row">
      <div class="field"><label for="ev-date">${t('common.date')}</label>
        <input id="ev-date" type="date" name="date" value="${ev?escapeHtml(ev.date):todayStr()}" required></div>
      <div class="field"><label for="ev-time">${t('common.time')} (${t('common.optional')})</label>
        <input id="ev-time" type="time" name="time" value="${ev?escapeHtml(ev.time||''):''}"></div>
    </div>
    <div class="field"><label for="ev-note">${t('common.note')} (${t('common.optional')})</label>
      <textarea id="ev-note" name="note" placeholder="${t('common.note')}">${ev?escapeHtml(ev.note||''):''}</textarea></div>
    <div class="field"><label for="ev-link">${t('cal.link')} (${t('common.optional')})</label>
      <input id="ev-link" type="url" name="link" value="${ev?escapeHtml(ev.link||''):''}" placeholder="https://…"></div>
    <div class="field"><label>${t('set.hashtags')}</label>
      <div class="gap-8">${renderHashtagPicker(ev?ev.hashtags:[])}</div>
      <div class="field-hint">${t('common.optional')}</div></div>
    <div class="btn-row" style="justify-content:flex-end">
      <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
      <button type="submit" class="btn btn-primary">${t('common.save')}</button>
    </div>
  </form>`;
  openModal(html, title);
}

function renderHashtagPicker(selectedIds){
  selectedIds = selectedIds || [];
  return state.settings.hashtags.map(h => {
    const sel = selectedIds.indexOf(h.id) !== -1;
    return `<button type="button" class="chip ${sel?'chip-selected':''}" 
      data-action="toggle-hashtag-picker" data-id="${escapeHtml(h.id)}" aria-pressed="${sel}"
      style="background:${sanitizeColor(h.color)};color:#fff;cursor:pointer;font-size:12px;padding:5px 10px;min-height:32px">
      ${escapeHtml(hashtagLabel(h))}</button>`;
  }).join('');
}

function openTaskModal(editId){
  const tk = editId ? state.tasks.find(x=>x.id===editId) : null;
  const linkedMemo = tk ? state.reminders.find(r => r.taskId === tk.id) : null;
  const title = tk ? t('tasks.edit') : t('tasks.add');
  const hasMemo = !!linkedMemo;
  const memoTime = linkedMemo ? linkedMemo.time : '09:00';
  const safeTkId = tk ? escapeHtml(tk.id) : '';
  const html = `<form data-action="save-task" data-id="${safeTkId}" data-task-id="${safeTkId}">
    <div class="field"><label for="tk-title">${t('common.title')}</label>
      <input id="tk-title" type="text" name="title" value="${tk?escapeHtml(tk.title):''}" required></div>
    <div class="field-row">
      <div class="field"><label for="tk-priority">${t('tasks.priority')}</label>
        <select id="tk-priority" name="priority">
          <option value="p1" ${tk&&tk.priority==='p1'?'selected':''}>${t('tasks.p1')}</option>
          <option value="p2" ${!tk||tk.priority==='p2'?'selected':''}>${t('tasks.p2')}</option>
          <option value="p3" ${tk&&tk.priority==='p3'?'selected':''}>${t('tasks.p3')}</option>
        </select></div>
      <div class="field"><label for="tk-status">Status</label>
        <select id="tk-status" name="status">
          <option value="todo" ${!tk||tk.status==='todo'?'selected':''}>${t('tasks.todo')}</option>
          <option value="doing" ${tk&&tk.status==='doing'?'selected':''}>${t('tasks.doing')}</option>
          <option value="done" ${tk&&tk.status==='done'?'selected':''}>${t('tasks.done')}</option>
        </select></div>
    </div>
    <div class="field"><label for="tk-due">${t('tasks.due')} (${t('common.optional')})</label>
      <input id="tk-due" type="date" name="due" value="${tk&&tk.due?escapeHtml(tk.due):''}"></div>
    <div class="field"><label for="tk-note">${t('common.note')}</label>
      <textarea id="tk-note" name="note" placeholder="${t('tasks.notePlaceholder')}" style="min-height:110px">${tk?escapeHtml(tk.note||''):''}</textarea></div>
    <div class="field"><label>${t('set.hashtags')}</label>
      <div class="gap-8">${renderHashtagPicker(tk?tk.hashtags:[])}</div></div>
    <div class="field" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
        <input type="checkbox" name="createMemo" ${hasMemo?'checked':''} data-action="toggle-task-memo">
        ${t('tasks.createMemo')}
      </label>
    </div>
    <div class="field" id="memoTimeField" style="display:${hasMemo?'block':'none'}">
      <label for="tk-memoTime">${t('tasks.memoTime')}</label>
      <input id="tk-memoTime" type="time" name="memoTime" value="${escapeHtml(memoTime)}">
    </div>
    <div class="btn-row" style="justify-content:space-between">
      ${tk ? `<button type="button" class="btn btn-danger" data-action="delete-task" data-id="${safeTkId}">${ico('trash')} ${t('common.delete')}</button>` : `<span></span>`}
      <div class="gap-8">
        <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
        <button type="submit" class="btn btn-primary">${t('common.save')}</button>
      </div>
    </div>
  </form>`;
  openModal(html, title);
}

function openReminderModal(editId){
  const r = editId ? state.reminders.find(x=>x.id===editId) : null;
  const title = r ? t('rem.edit') : t('rem.add');
  const html = `<form data-action="save-reminder" data-id="${r?escapeHtml(r.id):''}">
    <div class="field"><label for="rem-title">${t('common.title')}</label>
      <input id="rem-title" type="text" name="title" value="${r?escapeHtml(r.title):''}" required></div>
    <div class="field-row">
      <div class="field"><label for="rem-date">${t('common.date')}</label>
        <input id="rem-date" type="date" name="date" value="${r?escapeHtml(r.date):todayStr()}" required></div>
      <div class="field"><label for="rem-time">${t('common.time')}</label>
        <input id="rem-time" type="time" name="time" value="${r?escapeHtml(r.time||'09:00'):'09:00'}"></div>
    </div>
    <div class="field"><label for="rem-note">${t('common.note')} (${t('common.optional')})</label>
      <textarea id="rem-note" name="note">${r?escapeHtml(r.note||''):''}</textarea></div>
    <div class="field"><label>${t('set.hashtags')}</label>
      <div class="gap-8">${renderHashtagPicker(r?r.hashtags:[])}</div></div>
    <div class="btn-row" style="justify-content:flex-end">
      <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
      <button type="submit" class="btn btn-primary">${t('common.save')}</button>
    </div>
  </form>`;
  openModal(html, title);
}

function openProjectModal(editId){
  const p = editId ? state.settings.projects.find(x=>x.id===editId) : null;
  const isCustom = p && p.custom;
  const title = p ? t('set.projects') + ' – ' + t('common.edit') : t('set.addProject');
  const html = `<form data-action="save-project" data-id="${p?escapeHtml(p.id):''}">
    ${isCustom ? `
    <div class="field"><label for="pj-name">${t('set.projectName')}</label>
      <input id="pj-name" type="text" name="name" value="${escapeHtml(p.name||'')}" required></div>
    <div class="field"><label for="pj-nameEn">${t('set.projectNameEn')}</label>
      <input id="pj-nameEn" type="text" name="nameEn" value="${escapeHtml(p.nameEn||'')}"></div>
    ` : `<div class="field"><label for="pj-name">${t('common.name')}</label>
      <input id="pj-name" type="text" name="name" value="${escapeHtml(p?projectName(p):'')}" required>
      <div class="field-hint">${t('common.name')}</div></div>`}
    <div class="field"><label for="pj-color">${t('common.color')}</label>
      <input id="pj-color" type="color" name="color" value="${sanitizeColor(p?p.color:'#64748b','#64748b')}" style="width:80px;min-height:44px"></div>
    <div class="btn-row" style="justify-content:flex-end">
      <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
      <button type="submit" class="btn btn-primary">${t('common.save')}</button>
    </div>
  </form>`;
  openModal(html, title);
}

function openHashtagModal(editId){
  const h = editId ? state.settings.hashtags.find(x=>x.id===editId) : null;
  const title = h ? t('set.hashtags') + ' – ' + t('common.edit') : t('set.addHashtag');
  const tagVal = h ? hashtagLabel(h) : '#';
  const html = `<form data-action="save-hashtag" data-id="${h?escapeHtml(h.id):''}">
    <div class="field"><label for="ht-tag">${t('set.hashtagName')}</label>
      <input id="ht-tag" type="text" name="tag" value="${escapeHtml(tagVal)}" required>
      <div class="field-hint">${t('set.hashtagPrefixHint')}</div></div>
    <div class="field"><label for="ht-color">${t('common.color')}</label>
      <input id="ht-color" type="color" name="color" value="${sanitizeColor(h?h.color:'#4a587a')}" style="width:80px;min-height:44px"></div>
    <div class="btn-row" style="justify-content:flex-end">
      <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
      <button type="submit" class="btn btn-primary">${t('common.save')}</button>
    </div>
  </form>`;
  openModal(html, title);
}

function openEntryModal(editId){
  const e = editId ? state.timeEntries.find(x=>x.id===editId) : null;
  const title = e ? t('time.editEntry') : t('time.addEntry');
  const defaultEndMin = Math.min(1439, 8 * 60 + dailyTargetMinutes() + (state.settings.minBreakMinutes || 0));
  const html = `<form data-action="save-entry" data-id="${e?escapeHtml(e.id):''}">
    <div class="field-row">
      <div class="field"><label for="te-date">${t('common.date')}</label>
        <input id="te-date" type="date" name="date" value="${e?escapeHtml(e.date):todayStr()}" required></div>
      <div class="field"><label for="te-mode">${t('common.mode')}</label>
        <select id="te-mode" name="mode">
          <option value="office" ${!e||e.mode==='office'?'selected':''}>${t('time.office')}</option>
          <option value="ho" ${e&&e.mode==='ho'?'selected':''}>${t('time.ho')}</option>
        </select></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="te-start">${t('time.start')}</label>
        <input id="te-start" type="time" name="start" value="${e?escapeHtml(e.start):'08:00'}" required></div>
      <div class="field"><label for="te-end">${t('time.end')}</label>
        <input id="te-end" type="time" name="end" value="${e?escapeHtml(e.end):fromMin(defaultEndMin)}" required></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="te-break">${t('time.pauseMin')}</label>
        <input id="te-break" type="number" name="breakMin" value="${e?e.breakMin:state.settings.minBreakMinutes}" min="0" step="5"></div>
      <div class="field"><label for="te-interruption">${t('time.interruptionMin')}</label>
        <input id="te-interruption" type="number" name="interruptionMin" value="${e?Math.max(0,e.interruptionMin||0):0}" min="0" step="5"></div>
    </div>
    <div class="field"><label for="te-project">${t('common.project')}</label>
      <select id="te-project" name="projectId">${renderProjectOptions(e?e.projectId:null)}</select></div>
    <div class="field"><label for="te-note">${t('common.note')}</label>
      <input id="te-note" type="text" name="note" value="${e?escapeHtml(e.note||''):''}"></div>
    <div class="btn-row" style="justify-content:flex-end">
      <button type="button" class="btn" data-action="close-modal">${t('common.cancel')}</button>
      <button type="submit" class="btn btn-primary">${t('common.save')}</button>
    </div>
  </form>`;
  openModal(html, title);
}

/* ==================== SAMPLE DATA ==================== */
function hasSampleData(){
  return state.timeEntries.some(x=>x.sample) ||
         state.tasks.some(x=>x.sample) ||
         state.events.some(x=>x.sample) ||
         state.reminders.some(x=>x.sample);
}

function buildSampleData(){
  const today = todayStr();
  const ws = startOfWeek(today);
  const en = state.settings.lang === 'en';
  const data = { timeEntries:[], tasks:[], events:[], reminders:[] };

  const plan = [
    {date:addDays(ws,0), mode:'office', start:'08:00', end:'16:20', breakMin:20},
    {date:addDays(ws,1), mode:'office', start:'08:15', end:'16:35', breakMin:20},
    {date:addDays(ws,2), mode:'ho',     start:'08:00', end:'16:20', breakMin:20},
    {date:addDays(ws,3), mode:'office', start:'08:00', end:'16:40', breakMin:20},
    {date:addDays(ws,4), mode:'ho',     start:'08:00', end:'15:00', breakMin:20}
  ];
  plan.forEach(pl => {
    if(pl.date > today) return;
    if(getBlockReason(pl.date)) return;
    const s = toMin(pl.start), e = toMin(pl.end);
    const netMin = e - s - pl.breakMin;
    if(netMin <= 0) return;
    const std = getStandardProject();
    data.timeEntries.push({
      id: uid('te_sample'), sample:true,
      date: pl.date, mode: pl.mode,
      start: pl.start, end: pl.end,
      breakMin: pl.breakMin, interruptionMin: 0, netMin,
      projectId: std ? std.id : state.settings.projects[0].id,
      note: en ? 'Sample entry' : 'Beispiel-Buchung'
    });
  });

  const hids = (state.settings.hashtags||[]).map(h=>h.id);
  const tagAll = hids.length ? [hids[0]] : [];
  const tag2 = hids.length > 1 ? [hids[1]] : tagAll;
  const tag2plus = hids.length > 1 ? [hids[0], hids[1]] : tagAll;

  data.tasks.push({
    id: uid('tk_sample'), sample:true,
    title: en ? 'Review project plan' : 'Projektplan überprüfen',
    priority:'p1', status:'todo',
    due: addDays(today, 3),
    note: en ? 'Check milestones and deadlines.' : 'Meilensteine und Fristen prüfen.',
    hashtags: tagAll
  });
  data.tasks.push({
    id: uid('tk_sample'), sample:true,
    title: en ? 'Update documentation' : 'Dokumentation aktualisieren',
    priority:'p2', status:'doing',
    due: addDays(today, 5),
    note: '', hashtags: tag2
  });
  data.tasks.push({
    id: uid('tk_sample'), sample:true,
    title: en ? 'Prepare client meeting' : 'Kundentermin vorbereiten',
    priority:'p2', status:'todo',
    due: addDays(today, 7),
    note: '', hashtags: tag2plus
  });
  data.tasks.push({
    id: uid('tk_sample'), sample:true,
    title: en ? 'Clean up inbox' : 'Posteingang aufräumen',
    priority:'p3', status:'done',
    due: today, note:'', hashtags: tagAll
  });

  data.events.push({
    id: uid('ev_sample'), sample:true,
    title: en ? 'Team meeting' : 'Team-Meeting',
    date: addDays(today, 1), time:'10:00',
    note:'', link:'', hashtags: tagAll
  });
  data.events.push({
    id: uid('ev_sample'), sample:true,
    title: en ? 'Project review' : 'Projekt-Review',
    date: addDays(today, 4), time:'14:00',
    note:'', link:'', hashtags: tag2
  });

  data.reminders.push({
    id: uid('rm_sample'), sample:true,
    title: en ? 'Submit report' : 'Bericht einreichen',
    date: addDays(today, 2), time:'15:00',
    note:'', hashtags: tagAll,
    done:false, notified:false
  });

  return data;
}

function loadSampleData(){
  if(hasSampleData()){
    toast(t('set.sampleAlready'));
    return;
  }
  const d = buildSampleData();
  state.timeEntries.push(...d.timeEntries);
  state.tasks.push(...d.tasks);
  state.events.push(...d.events);
  state.reminders.push(...d.reminders);
  saveState();
  toast(t('set.sampleLoaded'));
  renderView();
}

function deleteSampleData(){
  if(!hasSampleData()){
    toast(t('set.noSample'));
    return;
  }
  if(!confirm(t('set.sampleConfirmDelete'))) return;
  state.timeEntries = state.timeEntries.filter(x=>!x.sample);
  state.tasks = state.tasks.filter(x=>!x.sample);
  state.events = state.events.filter(x=>!x.sample);
  state.reminders = state.reminders.filter(x=>!x.sample);
  saveState();
  toast(t('set.sampleDeleted'));
  renderView();
}

/* ==================== CSV ==================== */
function parseCSV(text){
  if(text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  const firstLine = text.split(/\r?\n/)[0] || '';
  let delim = ';';
  if(firstLine.indexOf('\t') !== -1) delim = '\t';
  else if(firstLine.indexOf(';') !== -1) delim = ';';
  else if(firstLine.indexOf(',') !== -1) delim = ',';

  const rows = [];
  let cur = '', row = [], inQ = false;
  for(let i=0; i<text.length; i++){
    const c = text[i];
    if(inQ){
      if(c === '"' && text[i+1] === '"'){ cur += '"'; i++; }
      else if(c === '"') inQ = false;
      else cur += c;
    } else {
      if(c === '"') inQ = true;
      else if(c === delim){ row.push(cur); cur = ''; }
      else if(c === '\n'){ row.push(cur); rows.push(row); row=[]; cur=''; }
      else if(c === '\r'){ /* skip */ }
      else cur += c;
    }
  }
  if(cur !== '' || row.length){ row.push(cur); rows.push(row); }
  return rows.filter(r => r.length > 0 && !r.every(x => x === ''));
}

function parseDateFlexible(s){
  if(!s) return null;
  s = String(s).trim();
  let m;
  if((m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if((m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/))) return `${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;
  if((m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2})$/))) return `20${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;
  if((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) return `${m[3]}-${pad2(m[1])}-${pad2(m[2])}`;
  if((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/))) return `20${m[3]}-${pad2(m[1])}-${pad2(m[2])}`;
  return null;
}
function parseTimeFlexible(s){
  if(!s) return null;
  s = String(s).trim();
  let m;
  if((m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/))) return (+m[1])*60 + (+m[2]);
  if((m = s.match(/^(\d{1,2})h\s*(\d{1,2})m?$/i))) return (+m[1])*60 + (+m[2]);
  if((m = s.match(/^(\d{1,2})h$/i))) return (+m[1])*60;
  if((m = s.match(/^(\d{1,2})\.(\d{2})$/))) return (+m[1])*60 + (+m[2]);
  if((m = s.match(/^(\d+(?:[.,]\d+)?)$/))){
    const n = parseFloat(m[1].replace(',','.'));
    if(n < 24) return Math.round(n * 60);
  }
  return null;
}

function buildCsvImportPreview(text){
  const rows = parseCSV(text);
  if(!rows.length) return {header:[], items:[], skipped:0, blocked:0, conflicts:0, valid:0};
  const header = rows[0].map(h => h.toLowerCase().trim());
  const idx = {
    date: header.findIndex(h => /datum|date/.test(h)),
    start: header.findIndex(h => /start|von|begin/.test(h)),
    end: header.findIndex(h => /ende|end|bis/.test(h)),
    breakMin: header.findIndex(h => /pause|break/.test(h)),
    interruptionMin: header.findIndex(h => /unterbrech|interrupt|auszeit/.test(h)),
    netMin: header.findIndex(h => /netto|net/.test(h)),
    project: header.findIndex(h => /projekt|project/.test(h)),
    note: header.findIndex(h => /notiz|note|bemerk/.test(h)),
    mode: header.findIndex(h => /\b(modus|mode|art)\b/.test(h))
  };
  const hasNamedExtra = idx.interruptionMin !== -1 || idx.mode !== -1 || idx.breakMin !== -1 || idx.project !== -1 || idx.note !== -1;
  if(idx.date === -1) idx.date = 0;
  if(idx.start === -1) idx.start = 1;
  if(idx.end === -1) idx.end = 2;
  if(!hasNamedExtra){
    idx.breakMin = 3;
    idx.project = 4;
    idx.note = 5;
  }

  const items = [];
  let skipped = 0;
  for(let i=1; i<rows.length; i++){
    const r = rows[i];
    const date = parseDateFlexible(r[idx.date]);
    const start = parseTimeFlexible(r[idx.start]);
    const end = parseTimeFlexible(r[idx.end]);
    if(!date || start == null || end == null || end <= start){ skipped++; continue; }
    const brk = idx.breakMin >= 0 ? Math.max(0, parseInt(String(r[idx.breakMin]||'0').replace(',','.'), 10) || 0) : 0;
    const interruptionMin = idx.interruptionMin >= 0 ? Math.max(0, parseInt(String(r[idx.interruptionMin]||'0').replace(',','.'), 10) || 0) : 0;
    const projectName = (idx.project >= 0 && r[idx.project] ? String(r[idx.project]).trim() : '');
    const note = idx.note >= 0 ? String(r[idx.note]||'').trim() : '';
    const modeRaw = idx.mode >= 0 && r[idx.mode] ? String(r[idx.mode]).toLowerCase() : '';
    let mode = 'office';
    if(/home|ho|teletrab|remote/.test(modeRaw)) mode = 'ho';
    items.push({date, start, end, breakMin: brk, interruptionMin, projectName, note, mode});
  }

  let blocked = 0, conflicts = 0;
  items.forEach(it => {
    if(getBlockReason(it.date)){ blocked++; return; }
    if(state.timeEntries.some(e => e.date===it.date && e.start===fromMin(it.start))){
      conflicts++;
    }
  });

  return {items, skipped, blocked, conflicts, valid: items.length - blocked};
}

function processCsvImport(items, opts){
  let imported = 0, skipped = 0;
  items.forEach(it => {
    const block = getBlockReason(it.date);
    if(block){ skipped++; return; }
    const existingDayBreak = state.timeEntries
      .filter(e => e.date === it.date && !(opts.overwrite && e.start === fromMin(it.start)))
      .reduce((acc, e) => acc + Math.max(0, e.breakMin || 0), 0);
    const minNeeded = Math.max(0, (state.settings.minBreakMinutes || 0) - existingDayBreak);
    let breakMin = opts.nettoMode ? Math.max(it.breakMin || 0, minNeeded) : minNeeded;
    const interruptionMin = Math.max(0, it.interruptionMin || 0);
    let netMin = it.end - it.start - breakMin - interruptionMin;
    if(netMin <= 0){ skipped++; return; }
    if(it.mode === 'ho' && opts.capHo){
      const existing = state.timeEntries.filter(e => e.date===it.date && e.mode==='ho').reduce((s,e)=>s+e.netMin,0);
      const remain = Math.max(0, hoMaxMinutes() - existing);
      if(netMin > remain){
        netMin = remain;
        it.end = it.start + netMin + breakMin + interruptionMin;
      }
      if(netMin <= 0){ skipped++; return; }
    }
    if(opts.overwrite){
      state.timeEntries = state.timeEntries.filter(e => !(e.date===it.date && e.start===fromMin(it.start)));
    } else {
      if(state.timeEntries.some(e => e.date===it.date && e.start===fromMin(it.start))){
        skipped++; return;
      }
    }
    let projectId = (getStandardProject() || state.settings.projects[0]).id;
    if(it.projectName){
      const p = state.settings.projects.find(pp => pp.id === it.projectName || projectName(pp).toLowerCase() === it.projectName.toLowerCase());
      if(p) projectId = p.id;
    }
    state.timeEntries.push({
      id: uid('te'),
      date: it.date,
      mode: it.mode,
      start: fromMin(it.start),
      end: fromMin(it.end),
      breakMin,
      interruptionMin,
      netMin,
      projectId,
      note: it.note || ''
    });
    imported++;
  });
  saveState();
  return {imported, skipped};
}

function csvSafeCell(v){
  let s = String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').replace(/;/g, ',');
  if(/^[=+\-@\t]/.test(s)) s = "'" + s;
  return s;
}

function exportCSV(){
  const rows = [];
  const header = state.settings.lang==='en'
    ? ['Date','Mode','Start','End','Break(min)','Interruption(min)','Net(h)','Project','Note']
    : ['Datum','Modus','Start','Ende','Pause (Min)','Unterbrechung (Min)','Netto (h)','Projekt','Notiz'];
  rows.push(header.join(';'));
  const entries = state.timeEntries.slice().sort((a,b)=> a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  entries.forEach(e => {
    const mode = e.mode==='ho'
      ? (state.settings.lang==='en'?'Home office':'Homeoffice')
      : (state.settings.lang==='en'?'Office':'Büro');
    rows.push([
      csvSafeCell(e.date),
      mode,
      csvSafeCell(e.start),
      csvSafeCell(e.end),
      e.breakMin,
      e.interruptionMin || 0,
      fmtHoursDec(e.netMin),
      csvSafeCell(getProjectDisplayById(e.projectId)),
      csvSafeCell(e.note||'')
    ].join(';'));
  });
  const csv = '\uFEFF' + rows.join('\r\n');
  downloadBlob(csv, 'myWorkTime_export_'+todayStr()+'.csv', 'text/csv;charset=utf-8');
}

function exportMonthCSV(){
  const month = getVal('settings-export-month') || ui.exportMonth;
  if(!month || !/^\d{4}-\d{2}$/.test(month)){
    showError(t('msg.error'));
    return;
  }
  const entries = state.timeEntries
    .filter(e => e.date && e.date.startsWith(month))
    .sort((a,b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  if(!entries.length){
    toast(t('set.monthExportEmpty'));
    return;
  }
  const en = state.settings.lang === 'en';
  const header = en ? ['Date','Start','End','Interruption','Mode'] : ['Datum','Start','Ende','Unterbrechung','Modus'];
  const rows = [header.join(';')];
  entries.forEach(e => {
    const mode = e.mode === 'ho'
      ? (en ? 'Home office' : 'Homeoffice')
      : (en ? 'Office' : 'Büro');
    rows.push([csvSafeCell(e.date), csvSafeCell(e.start), csvSafeCell(e.end), e.interruptionMin || 0, mode].join(';'));
  });
  const csv = '\uFEFF' + rows.join('\r\n');
  downloadBlob(csv, 'myWorkTime_'+month+'.csv', 'text/csv;charset=utf-8');
  toast(tRaw('set.monthExportDone', entries.length));
}

function downloadBlob(content, filename, mime){
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}

function exportJSON(){
  const data = JSON.stringify(state, null, 2);
  downloadBlob(data, 'myWorkTime_backup_'+todayStr()+'.json', 'application/json');
  markBackupNow();
  toast(t('set.backupDone'));
  renderView();
}

function buildSettingsExportPayload(){
  return {
    exportType: 'settings',
    exportedAt: new Date().toISOString(),
    settings: JSON.parse(JSON.stringify(state.settings))
  };
}

function exportSettingsJSON(){
  const payload = buildSettingsExportPayload();
  downloadBlob(JSON.stringify(payload, null, 2), 'myWorkTime_settings_'+todayStr()+'.json', 'application/json');
  toast(t('set.exportSettingsDone'));
}

function buildOpenItemsExportPayload(refDate){
  const today = refDate || todayStr();
  const openReminders = (state.reminders || []).filter(r => !r.done);
  const openTasks = (state.tasks || []).filter(tk => tk.status !== 'done');
  const openEvents = (state.events || []).filter(ev => !ev.date || ev.date >= today);
  return {
    exportType: 'open_items',
    exportedAt: new Date().toISOString(),
    reminders: JSON.parse(JSON.stringify(openReminders)),
    tasks: JSON.parse(JSON.stringify(openTasks)),
    events: JSON.parse(JSON.stringify(openEvents))
  };
}

function exportOpenItemsJSON(){
  const payload = buildOpenItemsExportPayload(todayStr());
  const total = payload.reminders.length + payload.tasks.length + payload.events.length;
  if(total === 0){
    toast(t('set.exportOpenEmpty'));
    return;
  }
  downloadBlob(JSON.stringify(payload, null, 2), 'myWorkTime_open_items_'+todayStr()+'.json', 'application/json');
  toast(tRaw('set.exportOpenDone', payload.reminders.length, payload.tasks.length, payload.events.length));
}

function copyJSON(){
  const data = JSON.stringify(state, null, 2);
  const done = () => {
    markBackupNow();
    toast(t('set.copyDone'));
    renderView();
  };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(data).then(done).catch(()=>{
      if(fallbackCopy(data)) done();
      else toast(t('set.copyFail'));
    });
  } else {
    if(fallbackCopy(data)) done();
    else toast(t('set.copyFail'));
  }
}
function fallbackCopy(text){
  try{
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  }catch(e){ return false; }
}

/* ==================== JSON IMPORT WITH DIFF ==================== */
let pendingJsonBackup = null;

function inspectJsonImportPayload(obj){
  const allCollections = ['timeEntries','tasks','events','reminders','absences'];
  const hasSettings = !!(obj.settings && typeof obj.settings === 'object' && !Array.isArray(obj.settings));
  const includedCollections = allCollections.filter(c => Array.isArray(obj[c]));
  const isPartial = obj.exportType === 'settings' || obj.exportType === 'open_items' ||
    !hasSettings || includedCollections.length < allCollections.length;
  return {
    normalized: normalizeBackupObj(obj),
    hasSettings,
    includedCollections,
    isPartial
  };
}

function previewJsonImport(text){
  try{
    const obj = JSON.parse(text);
    if(!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error(t('msg.invalidFormat'));
    const info = inspectJsonImportPayload(obj);
    if(!info.hasSettings && info.includedCollections.length === 0){
      throw new Error(t('msg.noValidData'));
    }
    const { normalized, hasSettings, includedCollections, isPartial } = info;
    const labels = {
      timeEntries: t('time.entries'),
      tasks: t('nav.tasks'),
      events: t('cal.eventsSection'),
      reminders: t('nav.reminders'),
      absences: t('nav.absences')
    };
    const stats = {};
    includedCollections.forEach(c => {
      const bkArr = normalized[c] || [];
      const curArr = state[c] || [];
      const curIds = new Set(curArr.map(x=>x.id));
      const newCount = bkArr.filter(x=>!curIds.has(x.id)).length;
      const conflictCount = bkArr.filter(x=>curIds.has(x.id)).length;
      stats[c] = {backup: bkArr.length, current: curArr.length, newCount, conflictCount};
    });
    const settingsChanged = hasSettings && JSON.stringify(state.settings) !== JSON.stringify(normalized.settings);
    const settingsOnly = hasSettings && includedCollections.length === 0;

    let noticeHtml = '';
    if(settingsOnly){
      noticeHtml = `<p style="margin:0 0 10px;padding:8px 10px;border-radius:8px;background:var(--primary-soft);color:var(--primary);font-weight:600">${escapeHtml(t('set.partialSettingsNotice'))}</p>`;
    } else if(isPartial){
      noticeHtml = `<p style="margin:0 0 10px;padding:8px 10px;border-radius:8px;background:var(--primary-soft);color:var(--primary);font-weight:600">${escapeHtml(t('set.partialItemsNotice'))}</p>`;
    }

    let html = `<div style="font-size:13px">
      ${noticeHtml}
      <p class="muted" style="margin:0 0 10px">${escapeHtml(t('set.jsonImportPreviewHint'))}</p>
      <table style="width:100%;font-size:13px;border-collapse:collapse">`;
    includedCollections.forEach(c => {
      const s = stats[c];
      if(!isPartial && s.backup === 0 && s.current === 0) return;
      html += `<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:8px 0"><strong>${labels[c]}</strong></td>
        <td style="padding:8px 0;text-align:right;font-variant-numeric:tabular-nums;font-size:12px">
          <strong>${s.backup}</strong>
          ${s.newCount ? `<span style="color:var(--success)"> · +${s.newCount} ${escapeHtml(t('set.newItems'))}</span>` : ''}
          ${s.conflictCount ? `<span style="color:var(--warning)"> · ${s.conflictCount} ${escapeHtml(t('set.conflicts'))}</span>` : ''}
        </td>
      </tr>`;
    });
    if(settingsChanged || settingsOnly){
      html += `<tr><td colspan="2" style="padding:8px 0;color:var(--warning);font-weight:600">${ico('settings')} ${escapeHtml(t('set.settingsWillChange'))}</td></tr>`;
    }
    html += `</table>
      <div class="btn-row" style="justify-content:flex-end;margin-top:14px">
        <button type="button" class="btn" data-action="close-modal">${escapeHtml(t('common.cancel'))}</button>
        ${settingsOnly ? '' : `<button type="button" class="btn" data-action="json-import-replace">${escapeHtml(t(isPartial ? 'set.importReplacePartial' : 'set.importReplace'))}</button>`}
        <button type="button" class="btn btn-primary" data-action="json-import-merge">${escapeHtml(t(settingsOnly ? 'set.applySettings' : 'set.importMerge'))}</button>
      </div>
    </div>`;

    pendingJsonBackup = info;
    openModal(html, t('set.jsonImportPreviewTitle'));
  }catch(e){
    showError(t('msg.error') + ': ' + e.message);
  }
}

function applyJsonImport(mode){
  if(!pendingJsonBackup){ showError(t('msg.error')); return; }
  const { normalized, hasSettings, includedCollections, isPartial } = pendingJsonBackup;
  pendingJsonBackup = null;

  if(mode === 'replace'){
    if(!isPartial){
      state = normalized;
    } else {
      includedCollections.forEach(c => {
        state[c] = normalized[c] || [];
      });
      if(hasSettings) state.settings = normalized.settings;
    }
  } else {
    includedCollections.forEach(c => {
      const map = new Map(state[c].map(x => [x.id, x]));
      (normalized[c] || []).forEach(x => { map.set(x.id, x); });
      state[c] = Array.from(map.values());
    });
    if(hasSettings) state.settings = normalized.settings;
  }

  saveState();
  applyTheme();
  $('langLabel').textContent = (state.settings.lang||'de').toUpperCase();
  document.documentElement.lang = state.settings.lang || 'de';
  updateHeaderLabels();
  closeModal();
  renderView();
  toast(t('msg.saved'));
}

/* ==================== SELF-TEST ==================== */
function runSelfTest(){
  const results = [];
  const test = (name, fn) => {
    try{ const r = fn(); results.push({name, ok: !!r, detail: r===true?'':String(r)}); }
    catch(e){ results.push({name, ok:false, detail:e.message}); }
  };

  test(t('selftest.storage'), ()=>{
    const key = '__selftest_'+Date.now();
    const wr = rawSet(key, 'testvalue');
    const got = rawGet(key);
    rawRemove(key);
    const basicOk = got === 'testvalue' && wr && wr.ok === storageOK;
    const quotaOk = isQuotaError({name:'QuotaExceededError'}) &&
      isQuotaError({name:'NS_ERROR_DOM_QUOTA_REACHED'}) &&
      isQuotaError({code:22}) &&
      !isQuotaError(new Error('other'));
    const origOK = storageOK;
    const origErr = storageError;
    const b = $('errorBanner');
    const act = $('errorBannerAction');
    const hadAlert = !!($('viewRoot') && $('viewRoot').querySelector('.storage-alert'));
    let failOk = false;
    let recoverOk = true;
    try{
      storageOK = false;
      const savedFalse = saveState();
      failOk = savedFalse === false &&
        storageError === 'unavailable' &&
        b && b.hidden === false &&
        act && act.hidden === false;
      if(origOK){
        storageOK = true;
        const savedTrue = saveState();
        recoverOk = savedTrue === true && storageError === null && b && b.hidden === true;
      }
    } finally {
      storageOK = origOK;
      storageError = origErr;
      if(!origErr){
        clearStorageWarning();
        if(!hadAlert && $('viewRoot')){
          const al = $('viewRoot').querySelector('.storage-alert');
          if(al) al.remove();
        }
      } else {
        showStorageWarning();
      }
    }
    return basicOk && quotaOk && failOk && recoverOk;
  });

  test(t('selftest.holiday'), ()=>{
    return easterSunday(2024) === '2024-03-31' && easterSunday(2025) === '2025-04-20';
  });

  test(t('selftest.weekend'), ()=>{
    return isWeekend('2024-01-06') && isWeekend('2024-01-07') && !isWeekend('2024-01-08');
  });

  test(t('selftest.vacationDays'), ()=>{
    const originalAbsences = state.absences;
    const originalLocation = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.absences = [
        {type:'vacation', date:'2024-01-01', dateTo:'2024-01-08'},
        {type:'holiday', date:'2024-01-02', note:'Zusatzfeiertag'}
      ];
      const bAuto = getBlockReason('2024-01-01');
      const bCustom = getBlockReason('2024-01-02');
      const dotsCustom = getCalendarDots('2024-01-02');
      return !isVacationOn('2024-01-01') &&
        !isVacationOn('2024-01-02') &&
        !isVacationOn('2024-01-06') &&
        isVacationOn('2024-01-08') &&
        bAuto && bAuto.type === 'holiday' && bAuto.key === 'warn.holiday' &&
        bCustom && bCustom.type === 'holiday' && bCustom.key === 'warn.holiday' &&
        dotsCustom.includes('var(--holiday)') && !dotsCustom.includes('var(--vacation)');
    } finally {
      state.absences = originalAbsences;
      state.settings.workLocation = originalLocation;
    }
  });

  test(t('selftest.vacationDedup'), ()=>{
    const originalAbsences = state.absences;
    const originalLocation = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.absences = [
        {type:'vacation', date:'2024-01-08', dateTo:'2024-01-10'},
        {type:'vacation', date:'2024-01-09', dateTo:'2024-01-11'}
      ];
      return vacationUsed(2024) === 4;
    } finally {
      state.absences = originalAbsences;
      state.settings.workLocation = originalLocation;
    }
  });

  test(t('selftest.sickInVacation'), ()=>{
    const originalAbsences = state.absences;
    const originalLocation = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.absences = [
        {type:'vacation', date:'2024-01-08', dateTo:'2024-01-12'},
        {type:'sick', date:'2024-01-10', dateTo:'2024-01-11'}
      ];
      const bSick = getBlockReason('2024-01-10');
      const dotsSick = getCalendarDots('2024-01-10');
      return vacationUsed(2024) === 3 &&
        sickUsed(2024) === 2 &&
        !isVacationOn('2024-01-10') &&
        isVacationOn('2024-01-08') &&
        bSick && bSick.type === 'sick' &&
        dotsSick.includes('var(--sick)') && !dotsSick.includes('var(--vacation)');
    } finally {
      state.absences = originalAbsences;
      state.settings.workLocation = originalLocation;
    }
  });

  test(t('selftest.vacationCarry'), ()=>{
    const originalAbsences = state.absences;
    const originalLocation = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.absences = [
        {type:'vacation_carry', date:'2026-01-05', dateTo:'2026-01-07'},
        {type:'sick', date:'2026-01-06', dateTo:'2026-01-06'},
        {type:'vacation', date:'2026-12-28', dateTo:'2027-01-04'}
      ];
      const bCarry = getBlockReason('2026-01-05');
      return vacationCarryUsed(2026) === 2 &&
        vacationUsed(2026) === 4 &&
        vacationUsed(2027) === 1 &&
        bCarry && bCarry.type === 'vacation_carry' && bCarry.key === 'warn.vacationCarry';
    } finally {
      state.absences = originalAbsences;
      state.settings.workLocation = originalLocation;
    }
  });

  test(t('selftest.stats'), ()=>{
    const origEntries = state.timeEntries;
    const origTarget = state.settings.netDailyMinutes;
    try{
      state.settings.netDailyMinutes = 480;
      state.timeEntries = [
        {id:'t1', date:'2026-03-02', mode:'office', start:'08:00', end:'17:00', breakMin:30, netMin:510, projectId:'p_general'},
        {id:'t2', date:'2026-03-03', mode:'ho', start:'08:30', end:'17:00', breakMin:30, netMin:480, projectId:'p_training'}
      ];
      const st = computeStatsForPeriod('month', 2026, 3);
      return st.workedDays === 2 &&
        st.totalNetMin === 990 &&
        st.totalBreakMin === 60 &&
        st.targetBookedMin === 960 &&
        st.flexMin === 30 &&
        st.avgStartMin === 495 &&
        st.avgEndMin === 1020 &&
        st.hoDays === 1 && st.officeDays === 1 &&
        st.weeks.length === 1 && st.weeks[0].deltaMin === 30 &&
        st.trendPoints.length === 2;
    } finally {
      state.timeEntries = origEntries;
      state.settings.netDailyMinutes = origTarget;
    }
  });

  test(t('selftest.xss'), ()=>{
    const html = taskItemHtml({
      id: '" onmouseover="alert(1)',
      priority: '" onclick="alert(2)',
      status: 'todo',
      title: '<img src=x onerror=alert(3)>'
    });
    const wrap = document.createElement('div');
    wrap.innerHTML = html;
    const item = wrap.querySelector('.task-item');
    const norm = normalizeBackupObj({
      extraBadKey: 'nope',
      settings: {vacationDays: '" onfocus="x', lang: 'fr', workLocation: 'XX', vacationCarryByYear: {'2026': '5', '__bad': '9'}},
      timeEntries: [{id:'e1', date:'2026-03-02', start:'08:00', end:'16:20', breakMin:'"bad', netMin:480}]
    });
    const safeCsv = csvSafeCell('=SUM(A1:A2)\nnext;col');
    return !html.includes('onmouseover="alert') &&
      !html.includes('onclick="alert') &&
      !wrap.querySelector('img') &&
      item && item.dataset.id === '" onmouseover="alert(1)' &&
      !item.hasAttribute('onmouseover') &&
      wrap.querySelector('.badge-p3') !== null &&
      !('extraBadKey' in norm) &&
      norm.settings.vacationDays === 30 &&
      norm.settings.lang === 'de' &&
      norm.settings.workLocation === 'BE' &&
      norm.settings.vacationCarryByYear['2026'] === 5 &&
      !('__bad' in norm.settings.vacationCarryByYear) &&
      norm.timeEntries[0].breakMin === 0 &&
      safeCsv === "'=SUM(A1:A2) next,col";
  });

  test(t('selftest.dynamicTarget'), ()=>{
    const origTarget = state.settings.netDailyMinutes;
    try{
      state.settings.netDailyMinutes = 360;
      const chartHtml = renderWeekChart({days:[], weekNet:0});
      return dailyTargetMinutes() === 360 && chartHtml.includes(fmtHM(360));
    } finally {
      state.settings.netDailyMinutes = origTarget;
    }
  });

  test(t('selftest.tRaw'), ()=>{
    const single = tRaw('time.minBreak', 30);
    const multi = tRaw('stats.hoDaysSummary', 3, 1, 0);
    return single.includes('30') && !single.includes('%s') &&
      multi.includes('3') && multi.includes('1') && multi.includes('0') && !multi.includes('%s');
  });

  test(t('selftest.break'), ()=>{
    const origEntries = state.timeEntries;
    const origAbsences = state.absences;
    const origTarget = state.settings.netDailyMinutes;
    const origBreak = state.settings.minBreakMinutes;
    const origCarry = state.settings.carryOverMinutes;
    const origLoc = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.settings.netDailyMinutes = 480;
      state.settings.minBreakMinutes = 20;
      state.settings.carryOverMinutes = 0;
      state.absences = [
        {type:'holiday', date:'2026-03-04', note:'Zusatzfeiertag'},
        {type:'sick', date:'2026-03-05'},
        {type:'vacation', date:'2026-03-06'},
        {type:'vacation_carry', date:'2026-03-09'}
      ];
      state.timeEntries = [
        /* Gross 500m with 0 break -> minBreak 20m auto-deducted -> 480m net (0 flex) */
        {id:'b1', date:'2026-03-02', mode:'office', start:'08:00', end:'16:20', breakMin:0, netMin:500},
        /* Two blocks on one day: 240m (20m break) + 240m (0m break) -> 460m net (-20m flex, no double break) */
        {id:'b2a', date:'2026-03-03', mode:'office', start:'08:00', end:'12:00', breakMin:20, netMin:220},
        {id:'b2b', date:'2026-03-03', mode:'ho', start:'13:00', end:'17:00', breakMin:0, netMin:240},
        /* Blocked days that MUST be ignored in flextime & stats */
        {id:'bHol', date:'2026-01-01', mode:'office', start:'08:00', end:'18:00', breakMin:20, netMin:580},
        {id:'bCHol', date:'2026-03-04', mode:'office', start:'08:00', end:'18:00', breakMin:20, netMin:580},
        {id:'bSick', date:'2026-03-05', mode:'office', start:'08:00', end:'18:00', breakMin:20, netMin:580},
        {id:'bVac', date:'2026-03-06', mode:'office', start:'08:00', end:'18:00', breakMin:20, netMin:580},
        {id:'bWE', date:'2026-03-07', mode:'office', start:'08:00', end:'18:00', breakMin:20, netMin:580},
        {id:'bCarry', date:'2026-03-09', mode:'office', start:'08:00', end:'18:00', breakMin:20, netMin:580}
      ];
      const d1 = calcDayWorkSummary('2026-03-02');
      const d2 = calcDayWorkSummary('2026-03-03');
      const glz = totalGleitzeit();
      const st = computeStatsForPeriod('month', 2026, 3);
      return d1.netMin === 480 && d1.effectiveBreakMin === 20 &&
        d2.netMin === 460 && d2.effectiveBreakMin === 20 &&
        glz === -20 &&
        st.workedDays === 2 && st.totalNetMin === 940 && st.totalBreakMin === 40 && st.flexMin === -20;
    } finally {
      state.timeEntries = origEntries;
      state.absences = origAbsences;
      state.settings.netDailyMinutes = origTarget;
      state.settings.minBreakMinutes = origBreak;
      state.settings.carryOverMinutes = origCarry;
      state.settings.workLocation = origLoc;
    }
  });

  test(t('selftest.project'), ()=>{
    return Array.isArray(state.settings.projects) && state.settings.projects.length > 0 &&
           Array.isArray(state.settings.hashtags);
  });

  test(t('selftest.absence'), ()=>{
    renderView();
    const ids = {};
    let dup = false;
    qsa('[id]').forEach(el => {
      if(ids[el.id]) dup = true;
      ids[el.id] = true;
    });
    return !dup;
  });

  test(t('selftest.csv'), ()=>{
    const sample = 'Datum;Start;Ende;Pause;Projekt;Notiz\n15.01.2024;08:00;16:20;20;Allgemein;Test';
    const r = parseCSV(sample);
    if(r.length !== 2) return false;
    const d = parseDateFlexible('15.01.2024');
    const s = parseTimeFlexible('08:00');
    const e = parseTimeFlexible('16:20');
    return d === '2024-01-15' && s === 480 && e === 980;
  });

  test(t('selftest.header'), ()=>{
    const hdr = document.querySelector('.app-header');
    if(!hdr) return false;
    const cs = getComputedStyle(hdr);
    return cs.position === 'fixed';
  });

  test(t('selftest.partialExport'), ()=>{
    const origTasks = state.tasks;
    const origRems = state.reminders;
    const origEvents = state.events;
    try{
      state.tasks = [
        {id:'tk_open', title:'Open', status:'todo'},
        {id:'tk_doing', title:'Doing', status:'doing'},
        {id:'tk_done', title:'Done', status:'done'}
      ];
      state.reminders = [
        {id:'rem_over', title:'Overdue open', date:'2026-06-10', done:false},
        {id:'rem_done', title:'Done memo', date:'2026-06-20', done:true}
      ];
      state.events = [
        {id:'ev_past', title:'Past', date:'2026-06-14'},
        {id:'ev_today', title:'Today', date:'2026-06-15'},
        {id:'ev_future', title:'Future', date:'2026-06-20'}
      ];
      const sp = buildSettingsExportPayload();
      const op = buildOpenItemsExportPayload('2026-06-15');
      const spInfo = inspectJsonImportPayload(sp);
      const opInfo = inspectJsonImportPayload(op);
      return sp.exportType === 'settings' && !!sp.settings && !sp.timeEntries && !sp.tasks &&
        op.exportType === 'open_items' && !op.settings && !op.timeEntries &&
        op.tasks.length === 2 && op.tasks.every(x => x.status !== 'done') &&
        op.reminders.length === 1 && op.reminders[0].id === 'rem_over' &&
        op.events.length === 2 && op.events.every(x => x.date >= '2026-06-15') &&
        spInfo.isPartial && spInfo.hasSettings && spInfo.includedCollections.length === 0 &&
        opInfo.isPartial && !opInfo.hasSettings && opInfo.includedCollections.length === 3;
    } finally {
      state.tasks = origTasks;
      state.reminders = origRems;
      state.events = origEvents;
    }
  });

  test(t('selftest.missingDays'), ()=>{
    const origEntries = state.timeEntries;
    const origAbsences = state.absences;
    const origLoc = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.timeEntries = [];
      state.absences = [];
      if(missingWorkDays(7, '2026-06-15').length !== 0) return false;
      state.timeEntries = [
        {id:'t1', date:'2026-06-09', mode:'office', netMin:480},
        {id:'t2', date:'2026-06-10', mode:'office', netMin:480}
      ];
      // 2026-06-15 is Monday; last 7 days are 2026-06-08..2026-06-14
      // 06-08 is before earliest entry (06-09) -> skip
      // 06-09, 06-10 booked -> skip
      // 06-11 vacation -> skip
      // 06-12 missing workday -> include
      // 06-13, 06-14 weekend -> skip
      state.absences = [{id:'a1', type:'vacation', date:'2026-06-11', dateTo:'2026-06-11'}];
      const res = missingWorkDays(7, '2026-06-15');
      return res.length === 1 && res[0] === '2026-06-12';
    } finally {
      state.timeEntries = origEntries;
      state.absences = origAbsences;
      state.settings.workLocation = origLoc;
    }
  });

  test(t('selftest.interruption'), ()=>{
    const origEntries = state.timeEntries;
    const origAbsences = state.absences;
    const origBreak = state.settings.minBreakMinutes;
    const origLoc = state.settings.workLocation;
    try{
      state.settings.workLocation = 'BE';
      state.settings.minBreakMinutes = 20;
      state.absences = [];
      state.timeEntries = [
        {id:'i1', date:'2026-06-15', mode:'office', start:'08:00', end:'17:00', breakMin:0, interruptionMin:30, netMin:490}
      ];
      const d = calcDayWorkSummary('2026-06-15');
      const normMissing = normalizeBackupObj({timeEntries:[{id:'old', date:'2026-06-15', start:'08:00', end:'16:20', breakMin:20, netMin:480}]});
      const csvRes = buildCsvImportPreview('Datum;Start;Ende;Unterbrechung;Modus\n2026-06-16;08:00;17:00;30;Homeoffice');
      const csvItem = csvRes.items[0];
      return d.grossMin === 540 &&
        d.effectiveBreakMin === 20 &&
        d.interruptionMin === 30 &&
        d.netMin === 490 &&
        normMissing.timeEntries[0].interruptionMin === 0 &&
        csvRes.items.length === 1 &&
        csvItem.breakMin === 0 &&
        csvItem.interruptionMin === 30 &&
        csvItem.mode === 'ho';
    } finally {
      state.timeEntries = origEntries;
      state.absences = origAbsences;
      state.settings.minBreakMinutes = origBreak;
      state.settings.workLocation = origLoc;
    }
  });

  const okCount = results.filter(r=>r.ok).length;
  const html = `<div style="margin-bottom:8px;font-weight:700">${okCount}/${results.length} ${t('selftest.ok')}</div>` +
    results.map(r => `<div class="selftest-row">
      <span class="${r.ok?'st-ok':'st-fail'}">${r.ok?'✓':'✗'}</span>
      <span style="flex:1">${escapeHtml(r.name)}</span>
      <span class="muted" style="font-size:11px">${escapeHtml(r.detail||'')}</span>
    </div>`).join('');
  const el = $('settings-selftest-result');
  if(el) el.innerHTML = html;
  toast(t('msg.selftestDone'));
}

/* ==================== REMINDER CHECK ==================== */
let reminderInterval = null;
function startReminderCheck(){
  if(reminderInterval) clearInterval(reminderInterval);
  reminderInterval = setInterval(checkReminders, 30000);
  checkReminders();
}
function checkReminders(){
  if(!state) return;
  const now = new Date();
  const nowDate = todayStr();
  const nowMin = now.getHours()*60 + now.getMinutes();
  state.reminders.forEach(r => {
    if(r.done || r.notified) return;
    if(r.date !== nowDate) return;
    const rMin = toMin(r.time || '00:00');
    if(rMin != null && rMin <= nowMin){
      r.notified = true;
      playTone();
      toast(r.title, 'bell');
      if('Notification' in window && Notification.permission === 'granted'){
        try{ new Notification('myWorkTime', {body: r.title}); }catch(e){}
      }
      saveState();
    }
  });
}

/* ==================== ACTION HANDLERS ==================== */
function handleAction(action, el, e){
  switch(action){
    case 'nav':
      ui.view = el.dataset.view;
      if(ui.view === 'calendar') ui.calendarCursor = ui.calendarSelected;
      closeModal();
      renderView();
      window.scrollTo(0,0);
      break;
    case 'toggle-theme':
      state.settings.theme = state.settings.theme==='dark'?'light':'dark';
      saveState(); applyTheme();
      break;
    case 'toggle-lang':
      state.settings.lang = state.settings.lang==='de'?'en':'de';
      saveState();
      $('langLabel').textContent = state.settings.lang.toUpperCase();
      document.documentElement.lang = state.settings.lang;
      updateHeaderLabels();
      renderView();
      if(storageError) showStorageWarning();
      if(updateBannerActive) showUpdateBanner();
      break;
    case 'dismiss-error':
      $('errorBanner').hidden = true;
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'time-tab':
      ui.timeTab = el.dataset.tab;
      renderView();
      break;
    case 'time-date-today':
      ui.timeDate = todayStr();
      renderView();
      break;
    case 'open-time-date':
      if(el.dataset.date) ui.timeDate = el.dataset.date;
      ui.officeAddNewForDate = null;
      ui.view = 'time';
      location.hash = 'time';
      renderView();
      break;
    case 'dismiss-missing-nudge':
      ui.missingNudgeDismissed = true;
      renderView();
      break;
    case 'time-toggle-all-entries':
      ui.showAllEntries = !ui.showAllEntries;
      renderView();
      break;
    case 'office-add-new':
      ui.officeAddNewForDate = ui.timeDate || todayStr();
      renderView();
      break;
    case 'quick-start-day':
      quickStartDay(el.dataset.mode || 'office');
      break;
    case 'quick-add-remaining':
      quickAddRemaining(el.dataset.mode || 'office');
      break;
    case 'save-office':
      saveOfficeEntry();
      break;
    case 'save-ho-quick':
      saveHoQuick();
      break;
    case 'edit-entry':
      openEntryModal(el.dataset.id);
      break;
    case 'delete-entry':
      if(confirm(t('common.delete')+'?')){
        state.timeEntries = state.timeEntries.filter(x=>x.id!==el.dataset.id);
        saveState(); toast(t('msg.deleted')); renderView();
      }
      break;
    case 'stats-period':
      ui.statsPeriod = el.dataset.period || 'month';
      renderView();
      break;
    case 'stats-prev':
      if(ui.statsPeriod === 'year'){
        ui.statsYear = (ui.statsYear || new Date().getFullYear()) - 1;
      } else {
        let y = ui.statsYear || new Date().getFullYear();
        let m = (ui.statsMonth || (new Date().getMonth() + 1)) - 1;
        if(m < 1){ m = 12; y--; }
        ui.statsYear = y; ui.statsMonth = m;
      }
      renderView();
      break;
    case 'stats-next':
      if(ui.statsPeriod === 'year'){
        ui.statsYear = (ui.statsYear || new Date().getFullYear()) + 1;
      } else {
        let y = ui.statsYear || new Date().getFullYear();
        let m = (ui.statsMonth || (new Date().getMonth() + 1)) + 1;
        if(m > 12){ m = 1; y++; }
        ui.statsYear = y; ui.statsMonth = m;
      }
      renderView();
      break;
    case 'stats-current': {
      const now = new Date();
      ui.statsYear = now.getFullYear();
      ui.statsMonth = now.getMonth() + 1;
      renderView();
      break;
    }
    case 'abs-year-prev':
      ui.absencesYear = (ui.absencesYear || new Date().getFullYear()) - 1;
      renderView();
      break;
    case 'abs-year-next':
      ui.absencesYear = (ui.absencesYear || new Date().getFullYear()) + 1;
      renderView();
      break;
    case 'open-absence':
      openAbsenceModal(el.dataset.abs);
      break;
    case 'delete-absence':
      if(confirm(t('common.delete')+'?')){
        state.absences = state.absences.filter(x=>x.id!==el.dataset.id);
        saveState(); toast(t('msg.deleted')); renderView();
      }
      break;
    case 'open-event':
      openEventModal(null);
      break;
    case 'edit-event':
      openEventModal(el.dataset.id);
      break;
    case 'delete-event':
      if(confirm(t('common.delete')+'?')){
        state.events = state.events.filter(x=>x.id!==el.dataset.id);
        saveState(); toast(t('msg.deleted')); renderView();
      }
      break;
    case 'cal-mode':
      ui.calendarMode = el.dataset.mode;
      renderView();
      break;
    case 'cal-nav': {
      const dir = parseInt(el.dataset.dir,10);
      if(dir === 0){ ui.calendarSelected = todayStr(); ui.calendarCursor = todayStr(); }
      else if(ui.calendarMode === 'month'){
        const {y,m} = parseYMD(ui.calendarCursor);
        const d = new Date(y, m - 1 + dir, 1);
        ui.calendarCursor = `${d.getFullYear()}-${pad2(d.getMonth()+1)}-01`;
      }
      else if(ui.calendarMode === 'week'){ ui.calendarCursor = addDays(ui.calendarCursor, dir*7); ui.calendarSelected = ui.calendarCursor; }
      else { ui.calendarCursor = addDays(ui.calendarCursor, dir); ui.calendarSelected = ui.calendarCursor; }
      renderView();
      break;
    }
    case 'cal-select':
      ui.calendarSelected = el.dataset.date;
      ui.calendarCursor = el.dataset.date;
      renderView();
      break;
    case 'open-task':
      openTaskModal(null);
      break;
    case 'edit-task':
      openTaskModal(el.dataset.id);
      break;
    case 'toggle-task-done': {
      const id = el.dataset.id;
      const tk = state.tasks.find(x => x.id === id);
      if(!tk) break;
      const nextStatus = tk.status === 'done' ? 'todo' : 'done';
      state.tasks = state.tasks.map(x => x.id === id ? Object.assign({}, x, {status: nextStatus}) : x);
      state.reminders = state.reminders.map(r => r.taskId === id ? Object.assign({}, r, {done: nextStatus === 'done'}) : r);
      saveState();
      if(ui.view === 'tasks' && $('tasks-results')){
        $('tasks-results').innerHTML = renderTasksResults();
      } else {
        renderView();
      }
      break;
    }
    case 'delete-task': {
      if(!confirm(t('tasks.deleteConfirm'))) break;
      const id = el.dataset.id;
      state.tasks = state.tasks.filter(x => x.id !== id);
      state.reminders = state.reminders.filter(x => x.taskId !== id);
      saveState();
      closeModal();
      toast(t('msg.deleted'));
      renderView();
      break;
    }
    case 'toggle-task-memo': {
      const checkbox = el;
      const memoTimeField = checkbox.closest('form').querySelector('#memoTimeField');
      if(memoTimeField){
        memoTimeField.style.display = checkbox.checked ? 'block' : 'none';
      }
      break;
    }
    case 'tasks-mode':
      ui.tasksMode = el.dataset.mode;
      renderView();
      break;
    case 'open-reminder':
      openReminderModal(null);
      break;
    case 'edit-reminder':
      openReminderModal(el.dataset.id);
      break;
    case 'delete-reminder':
      if(confirm(t('common.delete')+'?')){
        state.reminders = state.reminders.filter(x=>x.id!==el.dataset.id);
        saveState(); toast(t('msg.deleted')); renderView();
      }
      break;
    case 'rem-done':
      state.reminders = state.reminders.map(x => x.id===el.dataset.id ? Object.assign({},x,{done:true}) : x);
      saveState(); renderView();
      break;
    case 'request-notify':
      if('Notification' in window){
        Notification.requestPermission().then(()=>{ renderView(); });
      }
      break;
    case 'add-project':
      openProjectModal(null);
      break;
    case 'edit-project':
      openProjectModal(el.dataset.id);
      break;
    case 'delete-project': {
      const delId = el.dataset.id;
      const p = getProject(delId);
      if(isStandardProject(p)){ toast(t('msg.standardNotDeletable')); break; }
      if(state.settings.projects.length <= 1){ toast(t('msg.minOneProject')); break; }
      if(!confirm(t('common.delete')+'?')) break;
      state.settings.projects = state.settings.projects.filter(x=>x.id!==delId);
      const std = getStandardProject();
      if(std){
        state.timeEntries.forEach(e => { if(e.projectId === delId) e.projectId = std.id; });
      }
      saveState();
      renderView();
      break;
    }
    case 'add-hashtag':
      openHashtagModal(null);
      break;
    case 'edit-hashtag':
      openHashtagModal(el.dataset.id);
      break;
    case 'delete-hashtag': {
      if(confirm(t('common.delete')+'?')){
        const id = el.dataset.id;
        state.settings.hashtags = state.settings.hashtags.filter(x=>x.id!==id);
        state.tasks.forEach(x => { if(x.hashtags) x.hashtags = x.hashtags.filter(h=>h!==id); });
        state.events.forEach(x => { if(x.hashtags) x.hashtags = x.hashtags.filter(h=>h!==id); });
        state.reminders.forEach(x => { if(x.hashtags) x.hashtags = x.hashtags.filter(h=>h!==id); });
        saveState(); renderView();
      }
      break;
    }
    case 'toggle-hashtag-picker':
      el.classList.toggle('chip-selected');
      el.setAttribute('aria-pressed', String(el.classList.contains('chip-selected')));
      break;
    case 'load-sample':
      loadSampleData();
      break;
    case 'delete-sample':
      deleteSampleData();
      break;
    case 'export-csv':
      exportCSV();
      break;
    case 'export-month-csv':
      exportMonthCSV();
      break;
    case 'export-json':
      exportJSON();
      break;
    case 'export-settings-json':
      exportSettingsJSON();
      break;
    case 'export-open-json':
      exportOpenItemsJSON();
      break;
    case 'copy-json':
      copyJSON();
      break;
    case 'import-json-click':
      $('settings-json-file').click();
      break;
    case 'import-csv-click':
      $('settings-csv-file').click();
      break;
    case 'json-import-merge':
      applyJsonImport('merge');
      break;
    case 'json-import-replace':
      applyJsonImport('replace');
      break;
    case 'run-selftest':
      runSelfTest();
      break;
    case 'force-refresh-app':
    case 'apply-update':
      forceRefreshApp();
      break;
    case 'dismiss-update':
      hideUpdateBanner();
      break;
    case 'delete-all':
      deleteAllData();
      break;
    case 'toggle-holiday': {
      const code = el.dataset.code;
      if(!Array.isArray(state.settings.disabledHolidays)) state.settings.disabledHolidays = [];
      const idx = state.settings.disabledHolidays.indexOf(code);
      if(el.checked){
        if(idx !== -1) state.settings.disabledHolidays.splice(idx,1);
      } else {
        if(idx === -1) state.settings.disabledHolidays.push(code);
      }
      saveState();
      break;
    }
  }
}

function handleInput(input, el, e){
  switch(input){
    case 'office-preview':
      updateOfficePreview();
      break;
    case 'ho-preview':
      updateHoPreview();
      break;
    case 'quick-preview':
      updateQuickPreview();
      break;
    case 'time-date':
      ui.timeDate = el.value || todayStr();
      renderView();
      break;
    case 'filter-project':
      ui.filterProject = el.value;
      renderView();
      break;
    case 'tasks-search':
      ui.tasksSearch = el.value;
      clearTimeout(handleInput._t);
      handleInput._t = setTimeout(()=>{
        const box = $('tasks-results');
        if(box) box.innerHTML = renderTasksResults();
      }, 150);
      break;
    case 'tasks-filter-tag':
      ui.tasksFilterTag = el.value;
      if($('tasks-results')) $('tasks-results').innerHTML = renderTasksResults();
      else renderView();
      break;
    case 'rem-filter-tag':
      ui.remFilterTag = el.value;
      renderView();
      break;
    case 'settings-location':
      state.settings.workLocation = el.value;
      saveState();
      renderView();
      break;
    case 'settings-city':
      state.settings.city = el.value;
      saveState();
      break;
    case 'settings-vacation':
      state.settings.vacationDays = Math.max(0, parseInt(el.value,10)||0);
      saveState();
      break;
    case 'settings-vacation-carry': {
      const y = parseInt(el.dataset.year, 10) || new Date().getFullYear();
      setVacationCarryEntitlement(y, el.value);
      break;
    }
    case 'settings-netDaily':
      state.settings.netDailyMinutes = parseInt(el.value,10)||480;
      saveState();
      break;
    case 'settings-hoMax':
      state.settings.hoMaxNetMinutes = parseInt(el.value,10)||480;
      saveState();
      break;
    case 'settings-minBreak':
      state.settings.minBreakMinutes = parseInt(el.value,10)||0;
      saveState();
      break;
    case 'settings-carry':
      state.settings.carryOverMinutes = parseInt(el.value,10)||0;
      saveState();
      break;
    case 'settings-export-month':
      ui.exportMonth = el.value;
      break;
    case 'json-file': {
      const f = el.files && el.files[0];
      if(!f){ toast(t('msg.noFile')); break; }
      const reader = new FileReader();
      reader.onload = () => previewJsonImport(String(reader.result));
      reader.readAsText(f);
      el.value = '';
      break;
    }
    case 'csv-file': {
      const f = el.files && el.files[0];
      if(!f){ toast(t('msg.noFile')); break; }
      const reader = new FileReader();
      reader.onload = () => showCsvPreview(String(reader.result));
      reader.readAsText(f);
      el.value = '';
      break;
    }
  }
}

function handleSubmit(form, e){
  const action = form.dataset.action;
  switch(action){
    case 'save-absence':
      saveAbsenceForm(form);
      break;
    case 'save-event':
      saveEventForm(form);
      break;
    case 'save-task':
      saveTaskForm(form);
      break;
    case 'save-reminder':
      saveReminderForm(form);
      break;
    case 'save-project':
      saveProjectForm(form);
      break;
    case 'save-hashtag':
      saveHashtagForm(form);
      break;
    case 'save-entry':
      saveEntryForm(form);
      break;
  }
}

/* ==================== FORM SAVERS ==================== */
function saveAbsenceForm(form){
  const vacSel = form.querySelector('[name=vacType]');
  const type = vacSel ? vacSel.value : form.dataset.type;
  const date = form.querySelector('[name=date]').value;
  const dateTo = form.querySelector('[name=dateTo]').value || null;
  const note = form.querySelector('[name=note]').value;
  if(!date){ showError(t('msg.error')); return; }
  if(dateTo && dateTo < date){ showError(t('abs.invalidRange')); return; }
  state.absences.push({id:uid('ab'), type, date, dateTo, note});
  ui.absencesYear = parseYMD(date).y;
  saveState();
  closeModal();
  toast(t('msg.added'));
  renderView();
}

function saveEventForm(form){
  const editId = form.dataset.id;
  const title = form.querySelector('[name=title]').value;
  const date = form.querySelector('[name=date]').value;
  const time = form.querySelector('[name=time]').value;
  const note = form.querySelector('[name=note]').value;
  const link = form.querySelector('[name=link]').value;
  const hashtags = Array.from(form.querySelectorAll('.chip-selected[data-action=toggle-hashtag-picker]')).map(x=>x.dataset.id);
  if(!title || !date){ showError(t('msg.error')); return; }
  if(editId){
    state.events = state.events.map(ev => ev.id===editId ? Object.assign({}, ev, {title, date, time, note, link, hashtags}) : ev);
  } else {
    state.events.push({id:uid('ev'), title, date, time, note, link, hashtags});
  }
  saveState();
  closeModal();
  toast(t('msg.saved'));
  renderView();
}

function saveTaskForm(form){
  const editId = form.dataset.id;
  const title = form.querySelector('[name=title]').value.trim();
  const priority = form.querySelector('[name=priority]').value;
  const status = form.querySelector('[name=status]').value;
  const due = form.querySelector('[name=due]').value;
  const note = form.querySelector('[name=note]').value;
  const hashtags = Array.from(form.querySelectorAll('.chip-selected[data-action=toggle-hashtag-picker]')).map(x=>x.dataset.id);
  const createMemo = form.querySelector('[name=createMemo]').checked;
  const memoTime = form.querySelector('[name=memoTime]').value || '09:00';

  if(!title){ showError(t('msg.error')); return; }
  if(createMemo && !due){
    showError(t('msg.error') + ': ' + t('tasks.due'));
    return;
  }

  const taskId = editId || uid('tk');
  const isDone = status === 'done';

  if(editId){
    state.tasks = state.tasks.map(tk => tk.id===editId ? Object.assign({}, tk, {title, priority, status, due, note, hashtags}) : tk);
    const linkedMemo = state.reminders.find(r => r.taskId === editId);
    if(createMemo && !linkedMemo){
      state.reminders.push({id:uid('rm'), taskId: editId, title, date: due, time: memoTime, note, hashtags, done: isDone, notified:false});
    } else if(createMemo && linkedMemo){
      state.reminders = state.reminders.map(r =>
        r.id === linkedMemo.id
          ? Object.assign({}, r, {title, date: due, time: memoTime, note, hashtags, notified:false, done: isDone})
          : r
      );
    } else if(!createMemo && linkedMemo){
      state.reminders = state.reminders.filter(r => r.id !== linkedMemo.id);
    }
  } else {
    state.tasks.push({id: taskId, title, priority, status, due, note, hashtags});
    if(createMemo){
      state.reminders.push({id:uid('rm'), taskId, title, date: due, time: memoTime, note, hashtags, done: isDone, notified:false});
    }
  }

  saveState();
  closeModal();
  toast(t('msg.saved'));
  renderView();
}

function saveReminderForm(form){
  const editId = form.dataset.id;
  const title = form.querySelector('[name=title]').value;
  const date = form.querySelector('[name=date]').value;
  const time = form.querySelector('[name=time]').value;
  const note = form.querySelector('[name=note]').value;
  const hashtags = Array.from(form.querySelectorAll('.chip-selected[data-action=toggle-hashtag-picker]')).map(x=>x.dataset.id);
  if(!title || !date){ showError(t('msg.error')); return; }
  if(editId){
    state.reminders = state.reminders.map(r => r.id===editId ? Object.assign({}, r, {title, date, time, note, hashtags, notified:false}) : r);
  } else {
    state.reminders.push({id:uid('rm'), title, date, time, note, hashtags, done:false, notified:false});
  }
  saveState();
  closeModal();
  toast(t('msg.saved'));
  renderView();
}

function saveProjectForm(form){
  const editId = form.dataset.id;
  const name = form.querySelector('[name=name]').value.trim();
  const nameEn = form.querySelector('[name=nameEn]') ? form.querySelector('[name=nameEn]').value.trim() : '';
  const color = sanitizeColor(form.querySelector('[name=color]').value, '#64748b');
  if(!name){ showError(t('msg.error')); return; }
  if(editId){
    const p = getProject(editId);
    if(p && p.custom){
      p.name = name; p.nameEn = nameEn; p.color = color;
    } else if(p){
      p.color = color;
      const orig = t('project.'+p.key);
      if(name && name !== orig){
        p.custom = true; p.name = name; p.nameEn = nameEn || name;
      }
    }
  } else {
    state.settings.projects.push({id:uid('pj'), name, nameEn:nameEn||name, color, custom:true});
  }
  saveState();
  closeModal();
  toast(t('msg.saved'));
  renderView();
}

function saveHashtagForm(form){
  const editId = form.dataset.id;
  let tag = form.querySelector('[name=tag]').value.trim();
  const color = sanitizeColor(form.querySelector('[name=color]').value, '#4a587a');
  if(!tag){ showError(t('msg.error')); return; }
  if(tag.charAt(0) !== '#') tag = '#' + tag;
  if(editId){
    state.settings.hashtags = state.settings.hashtags.map(h => {
      if(h.id !== editId) return h;
      const renamed = tag !== hashtagLabel(h);
      return Object.assign({}, h, {tag, color, custom: h.custom || !h.key || renamed});
    });
  } else {
    state.settings.hashtags.push({id:uid('ht'), tag, color, custom:true});
  }
  saveState();
  closeModal();
  toast(t('msg.saved'));
  renderView();
}

function saveEntryForm(form){
  const editId = form.dataset.id;
  const date = form.querySelector('[name=date]').value;
  const mode = form.querySelector('[name=mode]').value;
  const start = form.querySelector('[name=start]').value;
  const end = form.querySelector('[name=end]').value;
  const breakMin = Math.max(0, parseInt(form.querySelector('[name=breakMin]').value,10)||0);
  const interruptionEl = form.querySelector('[name=interruptionMin]');
  const interruptionMin = Math.max(0, parseInt(interruptionEl ? interruptionEl.value : '0',10)||0);
  const projectId = form.querySelector('[name=projectId]').value;
  const note = form.querySelector('[name=note]').value;

  const s = toMin(start), e = toMin(end);
  if(s==null || e==null || e<=s){ showError(t('msg.invalidTime')); return; }
  const block = getBlockReason(date);
  if(block){ showError(t(block.key)); return; }
  const dayBreak = otherBreakMinutesOnDate(date, editId) + breakMin;
  if(dayBreak < state.settings.minBreakMinutes){
    showError(tRaw('time.minBreak', state.settings.minBreakMinutes));
    return;
  }
  const netMin = e - s - breakMin - interruptionMin;
  if(netMin <= 0){ showError(t('msg.netPositive')); return; }
  if(mode === 'ho'){
    const existing = state.timeEntries
      .filter(x => x.date===date && x.mode==='ho' && x.id !== (editId || ''))
      .reduce((a,b)=>a+b.netMin,0);
    if(existing + netMin > hoMaxMinutes()){
      showError(t('time.hoOverflow') + ' (' + fmtHM(hoMaxMinutes()) + ')');
      return;
    }
  }
  if(editId){
    state.timeEntries = state.timeEntries.map(x => x.id===editId ? Object.assign({},x,{date,mode,start,end,breakMin,interruptionMin,netMin,projectId,note}) : x);
  } else {
    state.timeEntries.push({id:uid('te'), date, mode, start, end, breakMin, interruptionMin, netMin, projectId, note});
  }
  saveState();
  closeModal();
  toast(t('msg.saved'));
  renderView();
}

/* ==================== OFFICE / HO SAVE ==================== */
function saveOfficeEntry(){
  const selDate = ui.timeDate || todayStr();
  const block = getBlockReason(selDate);
  if(block){ showError(t(block.key)); return; }
  const editId = getVal('office-edit-id');
  const start = getVal('office-start'), end = getVal('office-end');
  const breakMin = Math.max(0, parseInt(getVal('office-break','0'),10)||0);
  const interruptionMin = Math.max(0, parseInt(getVal('office-interruption','0'),10)||0);
  const projectId = getVal('office-project');
  const note = getVal('office-note');
  const s = toMin(start), e = toMin(end);
  if(s==null || e==null || e<=s){ showError(t('msg.invalidTime')); return; }
  const dayBreak = otherBreakMinutesOnDate(selDate, editId) + breakMin;
  if(dayBreak < state.settings.minBreakMinutes){
    showError(tRaw('time.minBreak', state.settings.minBreakMinutes)); return;
  }
  const netMin = e - s - breakMin - interruptionMin;
  if(netMin <= 0){ showError(t('msg.netPositive')); return; }
  if(editId){
    state.timeEntries = state.timeEntries.map(x => x.id===editId ? Object.assign({}, x, {date:selDate, mode:'office', start, end, breakMin, interruptionMin, netMin, projectId, note}) : x);
  } else {
    state.timeEntries.push({id:uid('te'), date:selDate, mode:'office', start, end, breakMin, interruptionMin, netMin, projectId, note});
  }
  saveState();
  toast(t('msg.saved'));
  renderView();
}

function saveHoQuick(){
  const selDate = ui.timeDate || todayStr();
  const block = getBlockReason(selDate);
  if(block){ showError(t(block.key)); return; }
  const start = getVal('ho-quick-start');
  const breakMin = Math.max(0, parseInt(getVal('ho-quick-break','0'),10)||0);
  const interruptionMin = Math.max(0, parseInt(getVal('ho-quick-interruption','0'),10)||0);
  const projectId = getVal('ho-quick-project');
  const note = getVal('ho-quick-note');
  const s = toMin(start);
  if(s==null){ showError(t('msg.invalidTime')); return; }
  const dayBreak = otherBreakMinutesOnDate(selDate, null) + breakMin;
  if(dayBreak < state.settings.minBreakMinutes){
    showError(tRaw('time.minBreak', state.settings.minBreakMinutes)); return;
  }
  const maxMin = hoMaxMinutes();
  const existing = hoNetOnDate(selDate);
  const remain = Math.max(0, maxMin - existing);
  if(remain <= 0){ showError(t('time.locked')); return; }
  let netMin = maxMin;
  if(netMin > remain) netMin = remain;
  const endMin = s + netMin + breakMin + interruptionMin;
  if(endMin >= 1440){ showError(t('msg.exceedsMidnight')); return; }
  const end = fromMin(endMin);
  state.timeEntries.push({id:uid('te'), date:selDate, mode:'ho', start, end, breakMin, interruptionMin, netMin, projectId, note});
  saveState();
  toast(t('msg.saved'));
  renderView();
}

/* ==================== DELETE ALL ==================== */
function deleteAllData(){
  if(!confirm(t('set.deleteAllConfirm'))) return;
  if(!confirm(t('set.deleteAllConfirm2'))) return;
  rawRemove(STORAGE_KEY);
  state = defaultState();
  const now = new Date();
  ui = {
    view:'dashboard', timeTab:'office', timeDate: todayStr(),
    absencesYear: now.getFullYear(),
    statsPeriod:'month', statsYear: now.getFullYear(), statsMonth: now.getMonth() + 1,
    calendarMode:'month', calendarCursor: todayStr(), calendarSelected: todayStr(),
    showWork:true, filterProject:'all',
    tasksMode:'list', tasksSearch:'', tasksFilterTag:'all',
    remFilterTag:'all',
    officeAddNewForDate: null,
    exportMonth: null,
    showAllEntries: false
  };
  saveState();
  applyTheme();
  $('langLabel').textContent = state.settings.lang.toUpperCase();
  document.documentElement.lang = state.settings.lang;
  updateHeaderLabels();
  renderView();
  toast(t('msg.deleted'));
}

/* ==================== CSV PREVIEW ==================== */
let csvPendingData = null;
function showCsvPreview(text){
  const res = buildCsvImportPreview(text);
  csvPendingData = text;
  const preview = $('settings-csv-preview');
  if(!preview) return;
  if(!res.items.length){
    preview.innerHTML = `<div class="empty">${ico('calendar')}</div>`;
    return;
  }

  let html = `<div class="card" style="margin:8px 0;background:var(--bg)">
    <h3 style="margin:0 0 8px">${t('set.importPreview')}</h3>
    <div style="font-size:13px;margin-bottom:10px;display:flex;flex-wrap:wrap;gap:8px">
      <span><strong style="color:var(--success)">${res.valid}</strong> ${escapeHtml(t('set.validRows'))}</span>
      ${res.conflicts ? `<span><strong style="color:var(--warning)">${res.conflicts}</strong> ${escapeHtml(t('set.conflicts'))}</span>` : ''}
      ${res.blocked ? `<span><strong class="muted">${res.blocked}</strong> ${escapeHtml(t('set.blockedRows'))}</span>` : ''}
      ${res.skipped ? `<span><strong style="color:var(--danger)">${res.skipped}</strong> ${escapeHtml(t('set.invalidRows'))}</span>` : ''}
    </div>
    <div class="table-wrap"><table><thead><tr>
      <th>${t('common.date')}</th><th>${t('time.start')}</th><th>${t('time.end')}</th>
      <th>${t('time.pauseMin')}</th><th>${t('time.interruptionMin')}</th><th>${t('common.project')}</th>
    </tr></thead><tbody>`;
  res.items.slice(0,20).forEach(it => {
    html += `<tr>
      <td data-label="${t('common.date')}">${formatDateHuman(it.date)}</td>
      <td data-label="${t('time.start')}">${fromMin(it.start)}</td>
      <td data-label="${t('time.end')}">${fromMin(it.end)}</td>
      <td data-label="${t('time.pauseMin')}">${it.breakMin}</td>
      <td data-label="${t('time.interruptionMin')}">${it.interruptionMin || 0}</td>
      <td data-label="${t('common.project')}">${escapeHtml(it.projectName)}</td>
    </tr>`;
  });
  if(res.items.length > 20) html += `<tr><td colspan="6" class="muted">${escapeHtml(tRaw('set.moreRows', res.items.length - 20))}</td></tr>`;
  html += `</tbody></table></div>`;
  html += `<div class="gap-8" style="margin-top:10px">
    <label style="display:flex;align-items:center;gap:6px;font-size:13px">
      <input type="checkbox" id="csv-opt-netto" checked> ${t('set.importNetto')}</label>
    <label style="display:flex;align-items:center;gap:6px;font-size:13px">
      <input type="checkbox" id="csv-opt-cap" checked> ${t('set.importCap')}</label>
  </div>
  <div class="btn-row" style="margin-top:10px;justify-content:flex-end">
    <button class="btn" data-action="csv-do-import" data-mode="merge">${t('set.importMerge')}</button>
    <button class="btn btn-primary" data-action="csv-do-import" data-mode="replace">${t('set.importReplace')}</button>
  </div>
  </div>`;
  preview.innerHTML = html;
}

function doCsvImport(mode){
  if(!csvPendingData) return;
  const res = buildCsvImportPreview(csvPendingData);
  const opts = {
    nettoMode: $('csv-opt-netto') ? $('csv-opt-netto').checked : true,
    capHo: $('csv-opt-cap') ? $('csv-opt-cap').checked : true,
    overwrite: mode === 'replace'
  };
  const r = processCsvImport(res.items, opts);
  csvPendingData = null;
  const preview = $('settings-csv-preview');
  if(preview) preview.innerHTML = '';
  toast(tRaw('set.imported', r.imported) + (r.skipped ? ' · ' + tRaw('set.importSkipped', r.skipped) : ''));
  renderView();
}

/* ==================== GLOBAL EVENT DELEGATION ==================== */
document.addEventListener('click', function(e){
  if(e.target === $('modalRoot')){
    closeModal();
    return;
  }
  const tgt = e.target.closest('[data-action]');
  if(!tgt) return;
  const action = tgt.dataset.action;
  if(action === 'csv-do-import'){ doCsvImport(tgt.dataset.mode || 'merge'); return; }
  if(action === 'cal-toggle-work'){
    ui.showWork = tgt.checked;
    renderView();
    return;
  }
  handleAction(action, tgt, e);
});

document.addEventListener('keydown', function(e){
  const mr = $('modalRoot');
  if(!mr.hidden){
    if(e.key === 'Escape'){
      e.preventDefault();
      closeModal();
      return;
    }
    if(e.key === 'Tab'){
      const focusables = qsa('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', mr);
      if(focusables.length){
        const first = focusables[0], last = focusables[focusables.length - 1];
        if(e.shiftKey && document.activeElement === first){
          e.preventDefault(); last.focus();
        } else if(!e.shiftKey && document.activeElement === last){
          e.preventDefault(); first.focus();
        }
      }
      return;
    }
  }
  if((e.key === 'Enter' || e.key === ' ') && e.target && e.target.id === 'settings-csv-drop'){
    e.preventDefault();
    const fileInput = $('settings-csv-file');
    if(fileInput) fileInput.click();
  }
});

document.addEventListener('submit', function(e){
  const form = e.target.closest('form[data-action]');
  if(!form) return;
  e.preventDefault();
  handleSubmit(form, e);
});

document.addEventListener('input', function(e){
  const el = e.target.closest('[data-input]');
  if(!el) return;
  handleInput(el.dataset.input, el, e);
});

document.addEventListener('change', function(e){
  const el = e.target.closest('[data-input]');
  if(!el) return;
  if(el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'file' || el.type === 'date' || el.type === 'time' || el.type === 'number'){
    handleInput(el.dataset.input, el, e);
  }
});

document.addEventListener('dragover', function(e){
  const dz = e.target.closest('#settings-csv-drop');
  if(!dz) return;
  e.preventDefault();
  dz.classList.add('drag');
});
document.addEventListener('dragleave', function(e){
  const dz = e.target.closest('#settings-csv-drop');
  if(!dz) return;
  dz.classList.remove('drag');
});
document.addEventListener('drop', function(e){
  const dz = e.target.closest('#settings-csv-drop');
  if(!dz) return;
  e.preventDefault();
  dz.classList.remove('drag');
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if(!f){ toast(t('msg.noFile')); return; }
  const reader = new FileReader();
  reader.onload = () => showCsvPreview(String(reader.result));
  reader.readAsText(f);
});

window.addEventListener('beforeunload', function(e){
  if(storageError){
    e.preventDefault();
    e.returnValue = '';
  }
});

/* ==================== PWA UPDATE / CACHE REFRESH ==================== */
let swRegistration = null;
let updateBannerActive = false;
let lastSwCheckAt = 0;

function showUpdateBanner(){
  const b = $('updateBanner');
  if(!b) return;
  const txt = $('updateBannerText');
  const act = $('updateBannerAction');
  if(txt) txt.textContent = t('msg.updateAvailable');
  if(act) act.textContent = t('msg.reloadNow');
  b.hidden = false;
  updateBannerActive = true;
}

function hideUpdateBanner(){
  const b = $('updateBanner');
  if(b) b.hidden = true;
  updateBannerActive = false;
}

async function forceRefreshApp(){
  if(typeof navigator !== 'undefined' && navigator.onLine === false){
    toast(t('msg.offlineNoUpdate'));
    return;
  }
  toast(t('msg.updatingApp'));
  try{
    if('caches' in window){
      const keys = await caches.keys();
      await Promise.all(
        keys.filter(k => k.startsWith('myworktime-')).map(k => caches.delete(k))
      );
    }
  }catch(e){
    console.warn('Cache cleanup failed:', e);
  }
  try{
    if(swRegistration && typeof swRegistration.update === 'function'){
      await swRegistration.update();
    }
  }catch(e){
    console.warn('SW update check failed:', e);
  }
  window.location.reload();
}

function initServiceWorker(){
  if(!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    swRegistration = reg;
    if(reg.waiting && hadController){
      showUpdateBanner();
    }
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if(!nw) return;
      nw.addEventListener('statechange', () => {
        if(nw.state === 'installed' && navigator.serviceWorker.controller){
          showUpdateBanner();
        }
      });
    });
  }).catch(err => {
    console.warn('SW registration failed:', err);
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if(hadController) showUpdateBanner();
  });

  document.addEventListener('visibilitychange', () => {
    if(document.visibilityState !== 'visible') return;
    if(!swRegistration || navigator.onLine === false) return;
    const now = Date.now();
    if(now - lastSwCheckAt < 15000) return;
    lastSwCheckAt = now;
    swRegistration.update().catch(() => {});
  });
}

/* ==================== INIT ==================== */
function init(){
  state = loadState();
  applyTheme();
  populateIcons();
  $('langLabel').textContent = (state.settings.lang||'de').toUpperCase();
  document.documentElement.lang = state.settings.lang || 'de';
  updateHeaderLabels();

  buildAppleTouchIcon();

  const hash = (location.hash || '').replace(/^#/, '');
  if(hash && VIEWS[hash]) ui.view = hash;

  initServiceWorker();

  if(!storageOK){
    storageError = 'unavailable';
  }
  renderView();
  if(storageError) showStorageWarning();
  startReminderCheck();
}

init();

})();
