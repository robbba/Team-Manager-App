'use strict';

// ═══ CONSTANTS ══════════════════════════════════════════════════════════════
const PALETTE = [
  '#2563eb','#3b82f6','#4f46e5','#6366f1','#7c3aed','#8b5cf6',
  '#a855f7','#c026d3','#db2777','#ec4899','#f43f5e','#e11d48',
  '#ef4444','#dc2626','#f97316','#ea580c','#f59e0b','#d97706',
  '#eab308','#65a30d','#10b981','#059669','#14b8a6','#0d9488',
  '#06b6d4','#0ea5e9','#0284c7','#64748b','#475569'
];
const SHIFT_PRESETS = ['0000-0800','0800-1600','1600-0000','0600-1800','0700-1900'];
const DEPT_BG_LIGHT = ['#f0fdf4','#eff6ff','#fdf4ff','#fff7ed','#f0f9ff','#fefce8','#fdf2f8','#f7fee7','#fff1f2','#f5f3ff','#ecfdf5','#e0f2fe'];
const DEPT_ACC_LIGHT = ['#86efac','#93c5fd','#d8b4fe','#fdba74','#7dd3fc','#fde047','#f9a8d4','#a3e635','#fda4af','#c4b5fd','#6ee7b7','#7dd3fc'];
const DEPT_BG_DARK = ['#052e16','#1e3a5f','#2e1065','#431407','#082f49','#422006','#500724','#1a2e05','#4c0519','#1e1b4b','#064e3b','#0c2340'];
const DEPT_ACC_DARK = ['#166534','#1d4ed8','#6d28d9','#c2410c','#0369a1','#a16207','#be185d','#4d7c0f','#be123c','#4c1d95','#065f46','#0e7490'];
const SETTINGS_KEY = 'team-manager-app-settings';
const LEGACY_SETTINGS_KEY = 'team-status-app-settings';
const LEGACY_THEME_KEY = 'team-status-theme';
const LOCAL_STATE_KEY = 'team-manager-local-state';
const LOCAL_FILE_META_KEY = 'team-manager-file-meta';
const LOCAL_BACKUP_HANDLE_DB = 'team-manager-file-handles';
const LOCAL_BACKUP_HANDLE_STORE = 'handles';
const LOCAL_BACKUP_HANDLE_KEY = 'local-backup-json';
const LOCAL_PLANNER_DIRECTORY_KEY = 'local-planner-directory';
const LAST_BACKUP_TIMESTAMP_KEY = 'last-backup-timestamp';
const PORTABLE_DEFAULT_JSON_URL = './data.json';
const PORTABLE_DEFAULT_JSON_NAME = 'data.json';
const AUTO_SYNC_INTERVAL_MS = 30000;
const AUTO_BACKUP_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;
let localBackupFileHandle = null;
let localPlannerDirectoryHandle = null;
let activeFileName = '';
let remoteUpdateSource = 'none';
let portableDefaultLoadIssue = '';
let preferBrowserJsonFileInput = false;
function lsRemove(key) { try { window.localStorage.removeItem(key); } catch (err) { } }
function svgIcon(name, title = '') {
  const paths = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5z"/>',
    evening: '<path d="M4 15a8 8 0 0 1 16 0"/><path d="M4 15h16"/><path d="M8 8.5 6.5 7M16 8.5 17.5 7M12 6V4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="m4 16-.8 4.8L8 20l11.5-11.5a2.1 2.1 0 0 0-3-3z"/><path d="m14.5 6.5 3 3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    cornerDownRight: '<path d="M7 5v5a7 7 0 0 0 7 7h3"/><path d="m14 14 3 3-3 3"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 2"/>',
    sort: '<path d="m8 7 4-4 4 4M16 17l-4 4-4-4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    report: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    teamSchedule: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h3M8 17h6"/>',
    cake: '<path d="M4 12h16v8H4z"/><path d="M4 16h16M8 12V9a2 2 0 0 1 4 0v3M12 12V8a2 2 0 0 1 4 0v4M7 5v2M12 4v2M17 5v2"/>',
    save: '<path d="M5 4h12l3 3v13H4V4z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/>',
    sync: '<path d="M20 4v6h-6"/><path d="M4 20v-6h6"/><path d="M6.5 9.5A7 7 0 0 1 19 10"/><path d="M17.5 14.5A7 7 0 0 1 5 14"/>',
  };
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="${title ? 'false' : 'true'}"${title ? ` role="img"><title>${esc(title)}</title>` : '>'}${paths[name] || ''}</svg>`;
}
function shiftChangeIcon(title = 'Turnaround') {
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="${title ? 'false' : 'true'}"${title ? ` role="img"><title>${esc(title)}</title>` : '>'}<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/><path d="M5 4 3 7l3 1"/><path d="M3 7a9 9 0 0 1 15-2"/></svg>`;
}

// ═══ SAFE STORAGE ════════════════════════════════════════════════════════════
function lsGet(key) { try { return window.localStorage.getItem(key); } catch (err) { return null; } }
function lsSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.warn(`Browser storage write failed for ${key}:`, err);
    return false;
  }
}

// ═══ APP SETTINGS ════════════════════════════════════════════════════════════
const APP_VERSION = '0.3.3';
const DATA_VERSION = 11;
const DEFAULT_WORK_CODES = [
  { id: 'wc1', name: 'Øvelse Dag', abbreviation: 'ØV D', staffingImpact: 'available', aggregationMode: 'hours', color: '#3b82f6' },
  { id: 'wc2', name: 'Turnusfri', abbreviation: 'TF', staffingImpact: 'available', aggregationMode: 'hours', color: '#64748b' },
];
const DEFAULT_SHIFT_TEMPLATES = [
  { id: 'shift-normal', name: 'Normal Working Hours', start: '0730', end: '1500', category: 'normal', color: '#64748b', hours: 7.5 },
  { id: 'shift-day', name: 'Day', start: '0730', end: '2400', category: 'day', color: '#f59e0b', hours: 16.5 },
  { id: 'shift-night', name: 'Night', start: '0000', end: '0730', category: 'night', color: '#3b82f6', hours: 7.5 },
];
const LOCAL_ONLY_APP_SETTING_KEYS = [
  'darkMode', 'autoSaveEnabled', 'autoSyncEnabled', 'showOnlyConfirmedActivities',
  'activityStatusFilter', 'jumpToTodayOnGridChange', 'autoActivityPageOnHorizontalScroll', 'specialDaysVisible',
];
let appSettings = {
  appName: 'ATLAS', personnelOrganisationName: 'Organisation', showWorkwheelCellMarkers: true, showMeetingCellMarkers: true,
  darkMode: false, autoSaveEnabled: true, autoSyncEnabled: true, showOnlyConfirmedActivities: false,
  activityStatusFilter: 'all', jumpToTodayOnGridChange: true, autoActivityPageOnHorizontalScroll: true,
  showLevelRankInSchedule: true, dutyPlannerEnabled: true, coreHoursPerDay: 7.5, coreWorkdayRange: '0730-1500',
  lightMax: 70, normalMax: 100, highMax: 120, planningHorizonDays: 14, planningHorizonColor: '#ef4444',
  holidays: [], specialDays: { recurring: [], oneOff: [] }, importantDates: [], specialDaysVisible: true, adminPasswordHash: '',
  departmentColors: {}, subdepartmentColors: {}, sectionColors: {}, processColors: {}, activityTypes: [],
  workCodes: DEFAULT_WORK_CODES.map(code => ({ ...code })), shiftTemplates: DEFAULT_SHIFT_TEMPLATES.map(shift => ({ ...shift })),
  summaryColumns: null, securityLabel: { enabled: false, text: 'BEGRENSET', color: '#16a34a' },
  billableWorkLockEnabled: true, showBillableLockIndicator: false, meetingLookaheadDays: 14, shiftRotationEnabled: false,
  shiftRotationRanges: { normal: '0730-1500', day: '0730-2400', evening: '1200-2000', night: '0000-0730' },
  shiftRotationColors: { normal: '#64748b', day: '#f59e0b', evening: '#14b8a6', night: '#3b82f6', turn: '#8b5cf6', leave: '#b45309', overtime: '#dc2626' },
  shiftTeams: [], dutyTypes: [], workwheelEnabled: false, workwheelUpcomingDays: 14, bugReportEnabled: false, bugTracker: [],
};
function normalizeHexColor(color, fallback = '#3b82f6') {
  if (typeof color !== 'string') return fallback;
  const value = color.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(value) ? value : fallback;
}
function normalizeBugTracker(value) {
  return (Array.isArray(value) ? value : []).map((item, index) => ({
    id: String(item?.id || `bug-${Date.now()}-${index}`),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(item?.date || '')) ? String(item.date) : todayStr(),
    poc: String(item?.poc || '').trim().slice(0, 120),
    description: String(item?.description || '').trim().slice(0, 4000),
    createdAt: String(item?.createdAt || ''),
  })).filter(item => item.poc || item.description);
}
function normalizeShiftTemplates(value) {
  const source = Array.isArray(value) && value.length ? value : DEFAULT_SHIFT_TEMPLATES;
  return source.map((shift, index) => {
    const start = String(shift.start || '').replace(':', '').padStart(4, '0');
    const end = String(shift.end || '').replace(':', '').padStart(4, '0');
    const calculatedHours = timeRangeHours(`${start}-${end}`);
    return { id: String(shift.id || `shift-${index + 1}`), name: String(shift.name || 'Shift'), start: /^\d{4}$/.test(start) ? start : '0700', end: /^\d{4}$/.test(end) ? end : '1500', category: String(shift.category || 'other'), color: normalizeHexColor(shift.color, '#3b82f6'), hours: Number.isFinite(Number(shift.hours)) ? Number(shift.hours) : (calculatedHours || 0) };
  });
}
function normalizeSummaryColumns(value) {
  if (!value || typeof value !== 'object' || value.configured !== true) return null;
  return {
    configured: true,
    statusKeys: [...new Set((Array.isArray(value.statusKeys) ? value.statusKeys : []).map(String))],
    showAbsence: value.showAbsence === true,
    showOoo: value.showOoo === true,
    workCodeIds: [...new Set((Array.isArray(value.workCodeIds) ? value.workCodeIds : []).map(String))],
  };
}

function loadSettings() {
  try {
    const raw = lsGet(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appSettings.appName = typeof parsed.appName === 'string' && parsed.appName.trim() ? (parsed.appName === 'Team Manager' || parsed.appName === 'ATLAS' ? 'Organisation' : parsed.appName) : 'Organisation';
      appSettings.darkMode = parsed.darkMode === true;
      appSettings.autoSaveEnabled = parsed.autoSaveEnabled !== false;
      appSettings.autoSyncEnabled = parsed.autoSyncEnabled !== false;
      appSettings.showOnlyConfirmedActivities = parsed.showOnlyConfirmedActivities === true;
      appSettings.activityStatusFilter = normalizeActivityStatusFilter(parsed.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
      appSettings.jumpToTodayOnGridChange = parsed.jumpToTodayOnGridChange !== false;
      appSettings.autoActivityPageOnHorizontalScroll = parsed.autoActivityPageOnHorizontalScroll !== false;
      appSettings.personnelOrganisationName = String(parsed.personnelOrganisationName || parsed.defaultPersonnelOrganisation || '').trim().slice(0, 120) || 'Organisation';
      appSettings.showWorkwheelCellMarkers = parsed.showWorkwheelCellMarkers !== false;
      appSettings.showMeetingCellMarkers = parsed.showMeetingCellMarkers !== false;
      appSettings.coreWorkdayRange = normalizeCoreWorkdayRange(parsed.coreWorkdayRange, '0730-1500');
      appSettings.coreHoursPerDay = timeRangeHours(appSettings.coreWorkdayRange) || (typeof parsed.coreHoursPerDay === 'number' && parsed.coreHoursPerDay > 0 ? parsed.coreHoursPerDay : 7.5);
      appSettings.lightMax = typeof parsed.lightMax === 'number' ? parsed.lightMax : 70;
      appSettings.normalMax = typeof parsed.normalMax === 'number' ? parsed.normalMax : 100;
      appSettings.highMax = typeof parsed.highMax === 'number' ? parsed.highMax : 120;
      appSettings.planningHorizonDays = Number.isFinite(Number(parsed.planningHorizonDays)) ? Math.max(0, Math.min(365, Math.round(Number(parsed.planningHorizonDays)))) : 14;
      appSettings.billableWorkLockEnabled = parsed.billableWorkLockEnabled !== false;
      appSettings.meetingLookaheadDays = [3, 7, 14, 30].includes(Number(parsed.meetingLookaheadDays)) ? Number(parsed.meetingLookaheadDays) : 14;
      appSettings.planningHorizonColor = normalizeHexColor(parsed.planningHorizonColor, '#ef4444');
      appSettings.holidays = Array.isArray(parsed.holidays) ? parsed.holidays : [];
      appSettings.specialDays = normalizeSpecialDays(parsed.specialDays);
      appSettings.specialDaysVisible = parsed.specialDaysVisible !== false;
      appSettings.importantDates = normalizeImportantDates(parsed.importantDates);
      appSettings.adminPasswordHash = String(parsed.adminPasswordHash || '');
      appSettings.showLevelRankInSchedule = parsed.showLevelRankInSchedule !== false;
      appSettings.showBillableLockIndicator = parsed.showBillableLockIndicator === true;
      appSettings.dutyPlannerEnabled = parsed.dutyPlannerEnabled !== false;
      appSettings.activityTypes = normalizeActivityTypes(parsed.activityTypes);
      appSettings.workCodes = normalizeWorkCodes(parsed.workCodes);
      appSettings.shiftTemplates = normalizeShiftTemplates(parsed.shiftTemplates);
      appSettings.summaryColumns = normalizeSummaryColumns(parsed.summaryColumns);
      appSettings.workwheelEnabled = parsed.workwheelEnabled === true;
      appSettings.workwheelUpcomingDays = Number.isFinite(Number(parsed.workwheelUpcomingDays)) ? Math.max(1, Math.min(365, Math.round(Number(parsed.workwheelUpcomingDays)))) : 14;
      appSettings.departmentColors = parsed.departmentColors && typeof parsed.departmentColors === 'object'
        ? Object.fromEntries(Object.entries(parsed.departmentColors).map(([dept, value]) => [String(dept), normalizeHexColor(value)]))
        : {};
      appSettings.subdepartmentColors = parsed.subdepartmentColors && typeof parsed.subdepartmentColors === 'object'
        ? Object.fromEntries(Object.entries(parsed.subdepartmentColors).map(([key, value]) => [String(key), normalizeHexColor(value)]))
        : {};
      appSettings.sectionColors = parsed.sectionColors && typeof parsed.sectionColors === 'object'
        ? Object.fromEntries(Object.entries(parsed.sectionColors).map(([key, value]) => [String(key), normalizeHexColor(value)]))
        : {};
      appSettings.processColors = parsed.processColors && typeof parsed.processColors === 'object'
        ? Object.fromEntries(Object.entries(parsed.processColors).map(([key, value]) => [String(key), normalizeHexColor(value)]))
        : {};
      appSettings.securityLabel = normalizeSecurityLabel(parsed.securityLabel);
      appSettings.shiftRotationEnabled = parsed.shiftRotationEnabled === true;
      appSettings.shiftRotationRanges = normalizeShiftRotationRanges(parsed.shiftRotationRanges);
      appSettings.shiftRotationColors = normalizeShiftRotationColors(parsed.shiftRotationColors);
      appSettings.shiftTeams = normalizeShiftTeams(parsed.shiftTeams);
      appSettings.dutyTypes = normalizeDutyTypes(parsed.dutyTypes);
      appSettings.bugReportEnabled = parsed.bugReportEnabled === true;
      appSettings.bugTracker = normalizeBugTracker(parsed.bugTracker);
      return;
    }
    appSettings.darkMode = lsGet(LEGACY_THEME_KEY) === 'dark';
  } catch (err) { }
}
function persistSettings() { return lsSet(SETTINGS_KEY, JSON.stringify(appSettings)); }
function normalizeSecurityLabel(value) {
  const fallback = { enabled: false, text: 'BEGRENSET', color: '#16a34a' };
  if (!value || typeof value !== 'object') return { ...fallback };
  return {
    enabled: value.enabled === true,
    text: typeof value.text === 'string' && value.text.trim() ? value.text.trim().slice(0, 32) : fallback.text,
    color: normalizeHexColor(value.color, fallback.color),
  };
}
function renderSecurityLabel(extraClass = '') {
  const cfg = normalizeSecurityLabel(appSettings.securityLabel);
  if (!cfg.enabled) return '';
  const cls = extraClass ? `security-label ${extraClass}` : 'security-label';
  return `<span class="${cls}" style="--security-label-color:${esc(cfg.color)}" aria-label="Security classification ${esc(cfg.text)}">${esc(cfg.text)}</span>`;
}
function normalizeCoreWorkdayRange(value, fallback = '0730-1500') {
  const normalized = String(value || '').trim().replace(/\s+/g, '').replace('–', '-');
  const m = normalized.match(/^(\d{1,2}):?(\d{2})-(\d{1,2}):?(\d{2})$/);
  if (!m) return fallback;
  const startHour = +m[1];
  const startMinute = +m[2];
  const endHour = +m[3];
  const endMinute = +m[4];
  if (startHour > 23 || endHour > 23 || startMinute > 59 || endMinute > 59) return fallback;
  const canonical = `${String(startHour).padStart(2, '0')}${String(startMinute).padStart(2, '0')}-${String(endHour).padStart(2, '0')}${String(endMinute).padStart(2, '0')}`;
  return timeRangeHours(canonical) ? canonical : fallback;
}
function planningHorizonDate() {
  const days = Number(appSettings.planningHorizonDays);
  if (!Number.isFinite(days) || days <= 0) return '';
  const date = new Date(`${todayStr()}T00:00:00`);
  date.setDate(date.getDate() + Math.round(days));
  return fmt(date);
}
function planningHorizonStyle(date) {
  return date === planningHorizonDate() ? `;box-shadow:inset 2px 0 0 ${normalizeHexColor(appSettings.planningHorizonColor, '#ef4444')} !important;` : '';
}
function normalizeShiftRotationRanges(value) {
  const source = value && typeof value === 'object' ? value : {};
  return { normal: normalizeShiftRotationRange(source.normal, '0730-1500'), day: normalizeShiftRotationRange(source.day, '0730-2400'), evening: normalizeShiftRotationRange(source.evening, '1200-2000'), night: normalizeShiftRotationRange(source.night, '0000-0730') };
}
function normalizeShiftRotationColors(value) {
  const source = value && typeof value === 'object' ? value : {};
  const defaults = appSettings?.shiftRotationColors || { normal: '#64748b', day: '#f59e0b', evening: '#14b8a6', night: '#3b82f6', turn: '#8b5cf6', leave: '#b45309', overtime: '#dc2626' };
  return Object.fromEntries(Object.keys(defaults).map(key => [key, normalizeHexColor(source[key], defaults[key])]));
}
function normalizeShiftTeams(value) {
  return (Array.isArray(value) ? value : []).map((team, index) => ({ id: String(team?.id || `shift-team-${index + 1}`), name: String(team?.name || '').trim(), color: normalizeHexColor(team?.color, PALETTE[index % PALETTE.length]), order: Number.isFinite(Number(team?.order)) ? Number(team.order) : (index + 1) * 10 })).filter(team => team.name).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
function normalizeShiftRotationRange(value, fallback = '') {
  const normalized = String(value || '').trim().replace(/\s+/g, '').replace('–', '-');
  const match = normalized.match(/^(\d{1,2}):?(\d{2})-(\d{1,2}):?(\d{2})$/);
  if (!match) return fallback;
  const startHour = Number(match[1]), startMinute = Number(match[2]), endHour = Number(match[3]), endMinute = Number(match[4]);
  if (startHour > 23 || startMinute > 59 || endHour > 24 || endMinute > 59 || (endHour === 24 && endMinute !== 0)) return fallback;
  const canonical = `${String(startHour).padStart(2, '0')}${String(startMinute).padStart(2, '0')}-${String(endHour).padStart(2, '0')}${String(endMinute).padStart(2, '0')}`;
  return timeRangeHours(canonical) ? canonical : fallback;
}
function cleanShiftRotationMap(map, employeeList = employees) {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return {};
  const employeeIds = new Set((employeeList || []).map(employee => Number(employee?.id)).filter(Number.isFinite));
  return Object.fromEntries(Object.entries(map).filter(([key, value]) => {
    const parts = String(key).split('_'), shift = typeof value === 'string' ? value : value?.shift;
    return parts.length === 2 && employeeIds.has(Number(parts[0])) && isValidIsoDate(parts[1]) && ['normal', 'day', 'evening', 'night', 'turn', 'leave', 'overtime'].includes(shift) && (shift !== 'overtime' || Boolean(timeRangeHours(value?.time)));
  }).map(([key, value]) => [key, typeof value === 'string' ? { shift: value } : { ...value, shift: value.shift }]));
}
function normalizeDutyTypes(value) {
  return (Array.isArray(value) ? value : []).map((type, index) => ({
    id: String(type?.id || `duty-type-${index + 1}`), name: String(type?.name || '').trim(),
    color: normalizeHexColor(type?.color, PALETTE[index % PALETTE.length]),
    order: Number.isFinite(Number(type?.order)) ? Number(type.order) : (index + 1) * 10,
    eligibleEmployeeIds: [...new Set((Array.isArray(type?.eligibleEmployeeIds) ? type.eligibleEmployeeIds : []).map(Number).filter(Number.isFinite))],
    workCodeId: type?.workCodeId == null || type.workCodeId === '' ? '' : String(type.workCodeId),
    defaultStartTime: normalizeDutyTime(type?.defaultStartTime || type?.defaultEndTime || '07:00', '07:00'),
    defaultEndTime: normalizeDutyTime(type?.defaultStartTime || '07:00', '07:00'),
    weekdayHours: Number.isFinite(Number(type?.weekdayHours)) ? Math.max(0, Math.min(48, Number(type.weekdayHours))) : 12,
    nonWorkingHours: Number.isFinite(Number(type?.nonWorkingHours)) ? Math.max(0, Math.min(48, Number(type.nonWorkingHours))) : 24,
    showInSchedule: type?.showInSchedule !== false, retired: type?.retired === true,
  })).filter(type => type.name).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'nb'));
}
function normalizeDutyTime(value, fallback) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ''));
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return fallback;
  return `${String(Number(match[1])).padStart(2, '0')}:${match[2]}`;
}
function normalizeDutyAssignments(value, employeeList = employees, dutyTypes = appSettings.dutyTypes) {
  if (!Array.isArray(value)) return [];
  const employeeIds = new Set((employeeList || []).map(employee => Number(employee.id)));
  const typeIds = new Set((dutyTypes || []).map(type => String(type.id)));
  const seen = new Set();
  return value.map((item, index) => {
    const id = String(item?.id || `duty-${index + 1}`).trim().slice(0, 100);
    const dutyTypeId = String(item?.dutyTypeId || ''), employeeId = Number(item?.employeeId), date = String(item?.date || '');
    if (!id || seen.has(id) || !typeIds.has(dutyTypeId) || !employeeIds.has(employeeId) || !isValidIsoDate(date)) return null;
    seen.add(id);
    const dutyType = (dutyTypes || []).find(type => String(type.id) === dutyTypeId);
    const startTime = normalizeDutyTime(dutyType?.defaultStartTime, '07:00');
    const endTime = startTime;
    const intervalHours = timeRangeHours(`${startTime.replace(':', '')}-${endTime.replace(':', '')}`);
    if (!Number.isFinite(intervalHours) || intervalHours <= 0 || intervalHours > 24) return null;
    return { id, dutyTypeId, employeeId, date, startTime, endTime, status: item?.status === 'confirmed' ? 'confirmed' : 'planned' };
  });
}
function normalizeActivityTypes(value) {
  return (Array.isArray(value) ? value : []).map((type, index) => ({ id: String(type.id || `at${index + 1}`), key: String(type.key || type.name || type.label || `activity_type_${index + 1}`).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''), name: String(type.name || type.label || 'Activity Type').trim(), abbreviation: String(type.abbreviation || type.abbr || type.initial || type.code || '').trim().toUpperCase().slice(0, 8), color: normalizeHexColor(type.color), isAbsence: type.isAbsence === true || type.absence === true || type.isLeave === true, isOutOfOffice: type.isOutOfOffice === true || type.outOfOffice === true || type.isUnavailable === true }));
}
function legacyDailyStatusDefinitions(data) {
  const candidates = [data?.statuses, data?.statusTypes, data?.dailyStatuses, data?.absenceCodes, data?.absenceTypes, data?.dailyStatusTypes, data?.workCodes, data?.workTimeCodes, data?.appSettings?.dailyStatuses, data?.appSettings?.absenceCodes, data?.appSettings?.absenceTypes, data?.appSettings?.workCodes, data?.appSettings?.workTimeCodes];
  const definitions = candidates.find(value => Array.isArray(value) && value.length);
  if (definitions) {
    if ([data?.absenceCodes, data?.absenceTypes, data?.appSettings?.absenceCodes, data?.appSettings?.absenceTypes].includes(definitions)) {
      return definitions.map(status => ({ ...status, isAbsence: true }));
    }
    return definitions;
  }
  if (data?.dailyStatusesSeparated !== true) {
    const legacyTypes = data?.activityTypes?.length ? data.activityTypes : data?.appSettings?.activityTypes;
    if (Array.isArray(legacyTypes)) return legacyTypes;
  }
  return candidates.find(Array.isArray) || null;
}
function normalizeLegacyDailyStatuses(value) {
  const usedKeys = new Set();
  return (Array.isArray(value) ? value : []).map((status, index) => {
    const label = String(status?.label || status?.name || status?.description || status?.title || status?.code || status?.id || `Status ${index + 1}`).trim();
    const abbreviation = String(status?.abbr || status?.initial || status?.abbreviation || status?.shortName || status?.code || label).trim().toUpperCase().slice(0, 3);
    const baseKey = String(status?.key || status?.code || status?.name || status?.label || status?.id || `status_${index + 1}`).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || `status_${index + 1}`;
    let key = baseKey;
    let suffix = 2;
    while (usedKeys.has(key)) key = `${baseKey}_${suffix++}`;
    usedKeys.add(key);
    return { ...status, id: Number.isFinite(Number(status?.id)) ? Number(status.id) : index + 1, key, label, abbr: abbreviation, color: normalizeHexColor(status?.color || status?.colour, PALETTE[index % PALETTE.length]), isAbsence: status?.isAbsence === true || status?.absence === true || status?.isLeave === true, isOutOfOffice: status?.isOutOfOffice === true || status?.outOfOffice === true || status?.isUnavailable === true };
  });
}
function isLegacyAbsenceStatus(status) {
  const classification = [status?.category, status?.type, status?.kind].map(value => String(value || '').toLowerCase());
  return status?.isAbsence === true || status?.absence === true || status?.isLeave === true
    || status?.isOutOfOffice === true || status?.outOfOffice === true || status?.isUnavailable === true
    || status?.staffingImpact === 'unavailable'
    || classification.some(value => /absence|absent|leave|ooo|unavailable|sick/.test(value));
}
function normalizeActivityRelevance(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const values = item => [...new Set((Array.isArray(item) ? item : []).map(value => String(value || '').trim()).filter(Boolean))];
  return { departments: values(source.departments), sections: values(source.sections), processes: values(source.processes) };
}
function activityRelevance(activity) { return normalizeActivityRelevance(activity?.relevance || { departments: activity?.departments, sections: activity?.sections, processes: activity?.processes }); }
function employeeSection(employee) { return String(employee?.section || employee?.subdepartment || '').trim(); }
function activityRelevantToEmployee(activity, employee) {
  if (!activity || !employee) return false;
  const relevance = activityRelevance(activity);
  return (!relevance.departments.length || relevance.departments.includes(String(employee.department || '').trim())) && (!relevance.sections.length || relevance.sections.includes(employeeSection(employee))) && (!relevance.processes.length || relevance.processes.includes(String(employee.process || '').trim()));
}
function hierarchyLevelLabel(level) {
  return ({ department: 'Department', section: 'Section', process: 'Process', team: 'Team' })[level] || level;
}
function hierarchyTargetForEmployee(employee, level) {
  const path = hierarchyParentPath(employee, level);
  return path.every(Boolean) && !path.some(value => /^Unassigned /.test(value)) ? { level, path } : null;
}
function hierarchyTargetLabel(target) {
  return `${hierarchyLevelLabel(target.level)}: ${target.path.at(-1)}`;
}
function employeeMatchesHierarchyTarget(employee, target) {
  return JSON.stringify(hierarchyParentPath(employee, target.level)) === JSON.stringify(target.path);
}
function scheduleScopeParts() {
  const match = /^(department|section|team)::([\s\S]+)$/.exec(scheduleSectionFilter);
  return match ? { level: match[1], value: match[2] } : scheduleSectionFilter ? { level: 'section', value: scheduleSectionFilter } : { level: '', value: '' };
}
function scheduleScopeValue(level, value) { return value ? `${level}::${value}` : ''; }
function isScheduleScopeValue(value) { return /^(department|section|team)::/.test(String(value || '')); }
function scheduleEmployeeMatchesScope(employee) {
  const scope = scheduleScopeParts();
  if (!scope.level) return true;
  if (scope.level === 'department') return scope.value === 'Independent sections'
    ? !String(employee?.department || '').trim() && Boolean(employeeSection(employee))
    : String(employee?.department || '').trim() === scope.value;
  if (scope.level === 'team') return String(employee?.team || '').trim() === scope.value;
  return employeeSection(employee) === scope.value;
}
function meetingMatchesScope(meeting, scope) {
  if (!scope?.level) return true;
  const participantIds = [...new Set([...(meeting?.participantIds || []), ...(meeting?.responsibleId ? [Number(meeting.responsibleId)] : [])])];
  return participantIds.some(id => {
    const employee = employees.find(item => Number(item.id) === Number(id));
    if (!employee) return false;
    return scheduleEmployeeMatchesScopeFor(employee, scope);
  });
}
function meetingsViewScopeParts() {
  return parseMeetingsScopeFilter(meetingsScopeFilter);
}
function parseMeetingsScopeFilter(value) {
  const match = /^(department|section|team)::([\s\S]+)$/.exec(String(value || ''));
  return match ? { level: match[1], value: match[2] } : { level: '', value: '' };
}
function validateMeetingsViewScopeFilter(value, employeeList = employees) {
  const filter = String(value || '');
  if (!filter) return '';
  const scope = parseMeetingsScopeFilter(filter);
  if (!scope.level) return '';
  return employeeList.some(employee => scheduleEmployeeMatchesScopeFor(employee, scope)) ? filter : '';
}
function scheduleEmployeeMatchesScopeFor(employee, scope) {
  if (!scope?.level) return true;
  if (scope.level === 'department') return scope.value === 'Independent sections'
    ? !String(employee?.department || '').trim() && Boolean(employeeSection(employee))
    : String(employee?.department || '').trim() === scope.value;
  if (scope.level === 'team') return String(employee?.team || '').trim() === scope.value;
  return employeeSection(employee) === scope.value;
}
function activityVisibleForScheduleSection(activity) {
  const scope = scheduleScopeParts();
  if (!scope.level) return true;
  const relevance = activityRelevance(activity), matchingEmployees = employees.filter(scheduleEmployeeMatchesScope);
  const hasTargets = relevance.departments.length || relevance.sections.length || relevance.processes.length;
  return !hasTargets || matchingEmployees.some(employee => activityRelevantToEmployee(activity, employee));
}
function syncActivityRelevanceScope() { buildParticipantPicker(); }
function clearActivityRelevanceScope() {
  ['af-relevance-departments', 'af-relevance-sections', 'af-relevance-processes'].forEach(id => {
    const select = document.getElementById(id);
    if (!select) return;
    [...select.options].forEach(option => { option.selected = false; });
  });
  buildParticipantPicker();
}
function normalizeWorkCodes(value) {
  const source = Array.isArray(value) && value.length ? value : DEFAULT_WORK_CODES;
  return source.map((code, index) => {
    const name = String(code.name || 'Work Code').trim(), abbreviation = String(code.abbreviation || code.abbr || '').trim().toUpperCase().slice(0, 12);
    const legacyFixedDayCode = !code.durationMode && ['ATF', 'VAKT'].includes(abbreviation), durationMode = code.durationMode === 'fixed' || legacyFixedDayCode ? 'fixed' : 'entered';
    return { id: String(code.id || `wc${index + 1}`), name, abbreviation, staffingImpact: code.staffingImpact === 'unavailable' ? 'unavailable' : 'available', aggregationMode: code.aggregationMode === 'units' || code.aggregationMode === 'days' ? 'days' : 'hours', durationMode, fixedHours: durationMode === 'fixed' ? (Number(code.fixedHours) > 0 ? Number(code.fixedHours) : 24) : null, color: normalizeHexColor(code.color, '#3b82f6') };
  });
}
function migrateLegacyDailyStatuses(activityTypes) {
  let migrated = 0;
  activityTypes.forEach(type => {
    const exists = statuses.some(status => status.key === type.key || status.label.toLowerCase() === type.name.toLowerCase());
    if (exists) return;
    statuses.push({ id: nextStatusId++, key: type.key, label: type.name, abbr: type.abbreviation, color: type.color, isAbsence: false, isOutOfOffice: false });
    migrated++;
  });
  return migrated;
}
function dailyDeviationLabel(empId, date) {
  const entry = getEntryObj(`${empId}_${date}`);
  const status = entry ? siFor(entry.status) : null;
  if (!entry || !status) return '';
  if (entry.durationType === 'time' && entry.time) return `${status.label} (${entry.time})`;
  if (entry.durationType === '24hours') return `${status.label} (24 hours)`;
  return status.label;
}
function sortDailyStatuses() {
  statuses.sort((a, b) => a.label.localeCompare(b.label, 'nb', { sensitivity: 'base' }));
}
function sortedPlanningItems(items) {
  return [...(items || [])].sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'nb', { sensitivity: 'base' }));
}
function updateCoreHoursDisplayFromRangeInput() {
  const input = document.getElementById('set-core-time');
  const output = document.getElementById('set-core-hours-display');
  if (!output || !input) return;
  const normalized = normalizeCoreWorkdayRange(input.value, '');
  if (!normalized) {
    output.textContent = 'Invalid range';
    return;
  }
  const hours = timeRangeHours(normalized);
  output.textContent = hours ? `= ${hours} h/day` : 'Invalid range';
}

function normalizeStateVersion(data) {
  const raw = data && typeof data === 'object' ? data : {};
  const normalized = { ...raw };
  if (Array.isArray(raw.statuses) && raw.statuses.length === 0) normalized.statuses = null;
  const detectedVersion = Number(raw.dataVersion ?? raw.version ?? 1);
  normalized.dataVersion = Math.max(DATA_VERSION, detectedVersion);
  normalized.appVersion = raw.appVersion || APP_VERSION;
  normalized.appSettings = raw.appSettings && typeof raw.appSettings === 'object' ? { ...raw.appSettings } : null;
  const activityTypes = [raw.activityTypes, raw.appSettings?.activityTypes].find(value => Array.isArray(value) && value.length)
    || [raw.activityTypes, raw.appSettings?.activityTypes].find(Array.isArray)
    || [];
  normalized.activityTypes = normalizeActivityTypes(activityTypes);
  normalized.meetingTypes = normalizeMeetingTypes(raw.meetingTypes || raw.appSettings?.meetingTypes || [
    { id: 'meeting', name: 'Meeting', color: '#2563eb' },
    { id: 'briefing', name: 'Briefing', color: '#0f766e' },
    { id: 'orientation', name: 'Orientation', color: '#7c3aed' },
    { id: 'other', name: 'Other', color: '#64748b' },
  ]);
  normalized.meetings = normalizeMeetings(raw.meetings || []);
  normalized.dutyAssignments = Array.isArray(raw.dutyAssignments) ? raw.dutyAssignments : [];
  normalized.workScheduleHistory = normalizeWorkScheduleHistory(raw.workScheduleHistory || {});
  normalized.changeLog = normalizeChangeLog(raw.changeLog || []);
  const workCodes = [raw.workCodes, raw.appSettings?.workCodes, raw.workTimeCodes, raw.appSettings?.workTimeCodes].find(value => Array.isArray(value) && value.length);
  normalized.workCodes = normalizeWorkCodes(workCodes);
  normalized.legacyDailyStatuses = legacyDailyStatusDefinitions(raw);
  normalized.absenceCodes = raw.absenceCodes || raw.absenceTypes || raw.appSettings?.absenceCodes || raw.appSettings?.absenceTypes || [];
  normalized.appSettings = { ...(normalized.appSettings || {}), workCodes: normalized.workCodes };
  normalized.shiftTemplates = normalizeShiftTemplates(raw.shiftTemplates || raw.appSettings?.shiftTemplates);
  normalized.summaryColumns = normalizeSummaryColumns(raw.summaryColumns ?? raw.appSettings?.summaryColumns);
  const annualRequirements = normalizeAnnualRequirements(raw);
  normalized.requirements = annualRequirements.requirements;
  normalized.requirementRecords = annualRequirements.requirementRecords;
  if (!normalized.departmentColors || typeof normalized.departmentColors !== 'object') normalized.departmentColors = {};
  normalized.departmentColors = Object.fromEntries(Object.entries(normalized.departmentColors || {}).map(([dept, value]) => [String(dept), normalizeHexColor(value)]));
  if (!normalized.subdepartmentColors || typeof normalized.subdepartmentColors !== 'object') normalized.subdepartmentColors = {};
  normalized.subdepartmentColors = Object.fromEntries(Object.entries(normalized.subdepartmentColors || {}).map(([key, value]) => [String(key), normalizeHexColor(value)]));
  if (!normalized.sectionColors || typeof normalized.sectionColors !== 'object') normalized.sectionColors = {};
  normalized.sectionColors = Object.fromEntries(Object.entries(normalized.sectionColors || {}).map(([key, value]) => [String(key), normalizeHexColor(value)]));
  if (!normalized.processColors || typeof normalized.processColors !== 'object') normalized.processColors = {};
  normalized.processColors = Object.fromEntries(Object.entries(normalized.processColors || {}).map(([key, value]) => [String(key), normalizeHexColor(value)]));
  normalized.departmentOrder = normalizeHierarchyOrder(raw.departmentOrder);
  normalized.subdepartmentOrder = normalizeHierarchyOrder(raw.subdepartmentOrder || raw.subteamOrder);
  normalized.hierarchyOrder = normalizeHierarchyOrderTree(raw.hierarchyOrder);
  return normalized;
}
function normalizeAnnualRequirements(raw) {
  const existingRequirements = Array.isArray(raw.requirements)
    ? raw.requirements.map((requirement, index) => ({
        id: Number.isFinite(Number(requirement.id)) ? Number(requirement.id) : index + 1,
        name: String(requirement.name || `Requirement ${index + 1}`).trim(),
        kind: requirement.kind === 'test' ? 'test' : 'requirement',
        section: String(requirement.section || '').trim(),
      }))
    : null;
  if (existingRequirements) {
    return {
      requirements: existingRequirements,
      requirementRecords: raw.requirementRecords && typeof raw.requirementRecords === 'object' ? { ...raw.requirementRecords } : {},
    };
  }
  const legacy = raw.fitnessTests && typeof raw.fitnessTests === 'object' ? raw.fitnessTests : null;
  if (!legacy) return { requirements: [], requirementRecords: {} };
  const requirements = [{ id: 1, name: 'Condition', kind: 'test', section: '' }, { id: 2, name: 'Strength', kind: 'test', section: '' }];
  const requirementRecords = {};
  Object.entries(legacy).forEach(([key, record]) => {
    const match = key.match(/^(\d+)_(condition|strength)$/);
    if (!match || !record || typeof record !== 'object') return;
    const employeeId = Number(match[1]);
    const requirementId = match[2] === 'condition' ? 1 : 2;
    const completedDate = /^\d{4}-\d{2}-\d{2}$/.test(record.date || '') ? record.date : '';
    const year = completedDate ? Number(completedDate.slice(0, 4)) : new Date().getFullYear();
    requirementRecords[`${requirementId}_${employeeId}_${year}`] = { completedDate, dueDate: '', result: record.grade ? `Grade ${record.grade}` : '', required: record.required !== false };
  });
  return { requirements, requirementRecords };
}

function normalizeHierarchyOrder(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value)
    .map(([key, order]) => [String(key), Number(order)])
    .filter(([, order]) => Number.isInteger(order) && order > 0 && order <= 9999));
}
function normalizeHierarchyOrderTree(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const result = {};
  for (const level of ['department', 'section', 'process', 'team']) {
    result[level] = normalizeHierarchyOrder(source[level]);
  }
  return result;
}
function normalizeWorkScheduleHistory(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([activityId, revisions]) => [
    String(activityId),
    (Array.isArray(revisions) ? revisions : []).filter(revision => revision && typeof revision === 'object' && revision.snapshot && typeof revision.snapshot === 'object')
      .map(revision => ({
        id: String(revision.id || `work-schedule-revision-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
        printedAt: String(revision.printedAt || ''),
        activityName: String(revision.activityName || revision.snapshot.activity?.name || ''),
        reportOptions: revision.reportOptions && typeof revision.reportOptions === 'object' ? { hideInactiveByWeek: revision.reportOptions.hideInactiveByWeek === true } : { hideInactiveByWeek: false },
        diffFromPrevious: revision.diffFromPrevious && typeof revision.diffFromPrevious === 'object' ? revision.diffFromPrevious : null,
        snapshot: revision.snapshot,
      }))
      .slice(-20),
  ]).filter(([, revisions]) => revisions.length));
}
function normalizeChangeLog(value) {
  return (Array.isArray(value) ? value : []).filter(entry => entry && typeof entry === 'object')
    .map(entry => ({
      id: String(entry.id || `change-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
      timestamp: String(entry.timestamp || ''),
      category: String(entry.category || 'cell'),
      summary: String(entry.summary || 'Planner change'),
      employeeId: Number.isFinite(Number(entry.employeeId)) ? Number(entry.employeeId) : null,
      employeeName: String(entry.employeeName || ''),
      date: entry.date && isValidIsoDate(entry.date) ? entry.date : '',
      activityId: entry.activityId != null && Number.isFinite(Number(entry.activityId)) ? Number(entry.activityId) : null,
      activityName: String(entry.activityName || ''),
      changeType: ['added', 'removed', 'changed'].includes(entry.changeType) ? entry.changeType : '',
    }))
    .slice(-1000);
}
function normalizeMeetingTypes(value) {
  const source = Array.isArray(value) ? value : meetingTypes;
  const seen = new Set();
  const normalized = source.map((item, index) => {
    const id = String(item?.id || `meeting-type-${index + 1}`).trim().slice(0, 64);
    const name = String(item?.name || '').trim().slice(0, 48);
    if (!id || !name || seen.has(id)) return null;
    seen.add(id);
    return { id, name, color: normalizeHexColor(item?.color, '#64748b') };
  }).filter(Boolean);
  return normalized.length ? normalized : [
    { id: 'meeting', name: 'Meeting', color: '#2563eb' },
    { id: 'briefing', name: 'Briefing', color: '#0f766e' },
    { id: 'orientation', name: 'Orientation', color: '#7c3aed' },
    { id: 'other', name: 'Other', color: '#64748b' },
  ];
}
function normalizeMeetings(value, typeDefinitions = meetingTypes) {
  if (!Array.isArray(value)) return [];
  const typeColors = new Map((Array.isArray(typeDefinitions) ? typeDefinitions : []).map(type => [String(type.id), type.color]));
  const seen = new Set();
  return value.map((item, index) => {
    const id = String(item?.id || `meeting-${index + 1}`).trim().slice(0, 80);
    const title = String(item?.title || '').trim().slice(0, 120);
    const date = String(item?.date || '');
    if (!id || !title || !isValidIsoDate(date) || seen.has(id)) return null;
    seen.add(id);
    const participants = [...new Set((Array.isArray(item.participantIds) ? item.participantIds : []).map(Number).filter(Number.isFinite))];
    const recurrence = ['none', 'daily', 'weekly', 'fortnightly', 'monthly'].includes(item.recurrence) ? item.recurrence : 'none';
    const rawAttendees = item.externalAttendees ?? item.attendees;
    const externalAttendees = Array.isArray(rawAttendees)
      ? rawAttendees.map(attendee => typeof attendee === 'string' ? attendee : attendee?.name).filter(Boolean).join(', ')
      : String(rawAttendees || '').trim();
    return {
      id,
      title,
      typeId: String(item.typeId || 'meeting').slice(0, 64),
      date,
      endDate: recurrence === 'none' ? (isValidIsoDate(item.endDate) && item.endDate >= date ? item.endDate : date) : (isValidIsoDate(item.endDate) && item.endDate > date ? item.endDate : ''),
      startTime: String(item.startTime || '').trim().slice(0, 5),
      endTime: String(item.endTime || '').trim().slice(0, 5),
      allDay: item.allDay === true,
      location: String(item.location || '').trim().slice(0, 160),
      notes: String(item.notes || '').trim().slice(0, 1000),
      status: ['planned', 'confirmed', 'cancelled'].includes(item.status) ? item.status : 'planned',
      showInEmployeeGrid: item.showInEmployeeGrid !== false,
      participantIds: participants,
      responsibleId: Number.isFinite(Number(item.responsibleId)) ? Number(item.responsibleId) : null,
      externalAttendees: externalAttendees.slice(0, 500),
      recurrence,
      weekday: Number.isInteger(Number(item.weekday)) ? Number(item.weekday) : new Date(`${date}T00:00:00`).getDay(),
      color: normalizeHexColor(typeColors.get(String(item.typeId)) || item.color, '#2563eb'),
    };
  }).filter(Boolean);
}

function loadSettings() {
  try {
    const newRaw = lsGet(SETTINGS_KEY);
    const legacyRaw = newRaw ? null : lsGet(LEGACY_SETTINGS_KEY);
    const raw = newRaw || legacyRaw;
    if (raw) {
      const parsed = JSON.parse(raw);
      appSettings.appName = typeof parsed.appName === 'string' && parsed.appName.trim() ? (parsed.appName === 'Team Manager' || parsed.appName === 'ATLAS' ? 'Organisation' : parsed.appName) : 'Organisation';
      appSettings.darkMode = parsed.darkMode === true;
      appSettings.autoSaveEnabled = parsed.autoSaveEnabled !== false;
      appSettings.autoSyncEnabled = parsed.autoSyncEnabled !== false;
      appSettings.showOnlyConfirmedActivities = parsed.showOnlyConfirmedActivities === true;
      appSettings.activityStatusFilter = normalizeActivityStatusFilter(parsed.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
      appSettings.jumpToTodayOnGridChange = parsed.jumpToTodayOnGridChange !== false;
      appSettings.autoActivityPageOnHorizontalScroll = parsed.autoActivityPageOnHorizontalScroll !== false;
      appSettings.showWorkwheelCellMarkers = parsed.showWorkwheelCellMarkers !== false;
      appSettings.showMeetingCellMarkers = parsed.showMeetingCellMarkers !== false;
      appSettings.coreWorkdayRange = normalizeCoreWorkdayRange(parsed.coreWorkdayRange, '0730-1500');
      appSettings.coreHoursPerDay = timeRangeHours(appSettings.coreWorkdayRange) || (typeof parsed.coreHoursPerDay === 'number' && parsed.coreHoursPerDay > 0 ? parsed.coreHoursPerDay : 7.5);
      appSettings.lightMax = typeof parsed.lightMax === 'number' ? parsed.lightMax : 70;
      appSettings.normalMax = typeof parsed.normalMax === 'number' ? parsed.normalMax : 100;
      appSettings.highMax = typeof parsed.highMax === 'number' ? parsed.highMax : 120;
      appSettings.planningHorizonDays = Number.isFinite(Number(parsed.planningHorizonDays)) ? Math.max(0, Math.min(365, Math.round(Number(parsed.planningHorizonDays)))) : 14;
      appSettings.billableWorkLockEnabled = parsed.billableWorkLockEnabled !== false;
      appSettings.meetingLookaheadDays = [3, 7, 14, 30].includes(Number(parsed.meetingLookaheadDays)) ? Number(parsed.meetingLookaheadDays) : 14;
      appSettings.planningHorizonColor = normalizeHexColor(parsed.planningHorizonColor, '#ef4444');
      appSettings.holidays = Array.isArray(parsed.holidays) ? parsed.holidays : [];
      appSettings.specialDays = normalizeSpecialDays(parsed.specialDays);
      appSettings.specialDaysVisible = parsed.specialDaysVisible !== false;
      appSettings.importantDates = normalizeImportantDates(parsed.importantDates);
      appSettings.adminPasswordHash = String(parsed.adminPasswordHash || '');
      appSettings.departmentColors = parsed.departmentColors && typeof parsed.departmentColors === 'object'
        ? Object.fromEntries(Object.entries(parsed.departmentColors).map(([dept, value]) => [String(dept), normalizeHexColor(value)]))
        : {};
      appSettings.activityTypes = normalizeActivityTypes(parsed.activityTypes);
      appSettings.workCodes = normalizeWorkCodes(parsed.workCodes);
      appSettings.securityLabel = normalizeSecurityLabel(parsed.securityLabel);
      appSettings.shiftRotationEnabled = parsed.shiftRotationEnabled === true;
      appSettings.shiftRotationRanges = normalizeShiftRotationRanges(parsed.shiftRotationRanges);
      appSettings.shiftRotationColors = normalizeShiftRotationColors(parsed.shiftRotationColors);
      appSettings.shiftTeams = normalizeShiftTeams(parsed.shiftTeams);
      appSettings.dutyTypes = normalizeDutyTypes(parsed.dutyTypes);
      if (legacyRaw) {
        lsSet(SETTINGS_KEY, JSON.stringify(appSettings));
        lsRemove(LEGACY_SETTINGS_KEY);
      }
      return;
    }
    appSettings.darkMode = lsGet(LEGACY_THEME_KEY) === 'dark';
  } catch (err) { }
}
function persistSettings() {
  const saved = lsSet(SETTINGS_KEY, JSON.stringify(appSettings));
  if (saved) lsRemove(LEGACY_SETTINGS_KEY);
  return saved;
}
function plannerAppSettingsSnapshot() {
  const settings = JSON.parse(JSON.stringify(appSettings));
  settings.importantDates = normalizeImportantDates(settings.importantDates);
  LOCAL_ONLY_APP_SETTING_KEYS.forEach(key => delete settings[key]);
  return settings;
}
function normalizeSpecialDays(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const recurring = Array.isArray(source.recurring) ? source.recurring : [];
  const oneOff = Array.isArray(source.oneOff) ? source.oneOff : [];
  return {
    recurring: recurring.filter(item => /^(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(String(item?.monthDay || ''))).map(item => ({
      id: String(item.id || `special-recurring-${Date.now()}-${Math.random()}`),
      monthDay: String(item.monthDay), name: String(item.name || 'Special day'), nonWorking: item.nonWorking !== false, color: normalizeHexColor(item.color, '#ef4444'),
    })),
    oneOff: oneOff.filter(item => /^\d{4}-\d{2}-\d{2}$/.test(String(item?.date || ''))).map(item => ({
      id: String(item.id || `special-oneoff-${Date.now()}-${Math.random()}`),
      date: String(item.date), name: String(item.name || 'Special day'), nonWorking: item.nonWorking !== false, color: normalizeHexColor(item.color, '#ef4444'),
    })),
  };
}
function normalizeImportantDates(value) {
  return (Array.isArray(value) ? value : []).filter(item => isValidIsoDate(item?.date) && String(item?.name || '').trim()).map((item, index) => ({
    id: String(item.id || `important-date-${Date.now()}-${index}`),
    date: String(item.date),
    name: String(item.name).trim().slice(0, 120),
    color: normalizeHexColor(item.color, '#7c3aed'),
    targets: (Array.isArray(item.targets) ? item.targets : []).filter(target => ['department', 'section', 'process', 'team'].includes(target?.level)
      && Array.isArray(target.path) && target.path.length === ({ department: 2, section: 3, process: 4, team: 5 }[target.level])
      && target.path.every(part => typeof part === 'string' && part.trim()))
      .map(target => ({ level: target.level, path: target.path.map(part => part.trim()) })),
  }));
}
const GRID_YEAR_KEY = 'teamManagerGridYear';
const GRID_PERIOD_KEY = 'teamManagerGridPeriod';
const APP_ZOOM_KEY = 'teamManagerAppZoom';
const GRID_HIDDEN_EMPLOYEES_KEY = 'teamManagerGridHiddenEmployees';
const GRID_INACTIVE_DISPLAY_MODE_KEY = 'teamManagerGridInactiveDisplayMode';
const GRID_VIEW_MODE_KEY = 'teamManagerGridViewMode';
const GRID_SECTION_COLLAPSE_KEY = 'teamManagerGridCollapsedSections';
const GRID_SECTION_FILTER_KEY = 'teamManagerGridSectionFilter';
function normalizeGridViewMode(value) {
  return ['all', 'timeline', 'employees'].includes(value) ? value : 'all';
}
function normalizeInactiveEmployeeDisplayMode(value) {
  return value === 'hidden' ? 'hidden' : 'greyed';
}
function normalizeGridPeriod(value) {
  return ['year', 'month', 'week'].includes(value) ? value : 'year';
}
function normalizeAppZoom(value) {
  const zoom = Number(value);
  return [80, 90, 100, 110, 125, 150, 175].includes(zoom) ? zoom : 100;
}
function applyAppZoom(value = appZoom) {
  appZoom = normalizeAppZoom(value);
  document.documentElement.style.setProperty('--app-zoom', `${appZoom / 100}`);
  document.documentElement.dataset.appZoom = String(appZoom);
  lsSet(APP_ZOOM_KEY, String(appZoom));
}
function loadAppZoom() {
  appZoom = normalizeAppZoom(lsGet(APP_ZOOM_KEY));
  applyAppZoom(appZoom);
}
function normalizeGridCollapsedSections(value) {
  const defaults = { activities: false, holidays: false, employees: false };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  return {
    activities: value.activities === true,
    holidays: value.holidays === true,
    employees: value.employees === true,
  };
}
function applyGridPreferences(preferences, options = {}) {
  const resetMissing = options.resetMissing === true;
  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) return;
  const prefYear = Number(preferences.year);
  if (Number.isInteger(prefYear)) gridYear = prefYear;
  if (Object.prototype.hasOwnProperty.call(preferences, 'hiddenEmployeeIds')) {
    hiddenEmployees = Array.isArray(preferences.hiddenEmployeeIds)
      ? new Set(preferences.hiddenEmployeeIds.map(Number).filter(Number.isFinite))
      : new Set();
  } else if (resetMissing) hiddenEmployees = new Set();
  if (Object.prototype.hasOwnProperty.call(preferences, 'inactiveDisplayMode')) {
    inactiveEmployeeDisplayMode = normalizeInactiveEmployeeDisplayMode(preferences.inactiveDisplayMode);
  } else if (resetMissing) inactiveEmployeeDisplayMode = 'greyed';
  if (Object.prototype.hasOwnProperty.call(preferences, 'viewMode')) {
    gridViewMode = normalizeGridViewMode(preferences.viewMode);
  } else if (resetMissing) gridViewMode = 'all';
  if (Object.prototype.hasOwnProperty.call(preferences, 'period')) {
    gridPeriod = normalizeGridPeriod(preferences.period);
  } else if (resetMissing) gridPeriod = 'year';
  if (Object.prototype.hasOwnProperty.call(preferences, 'collapsedSections')) {
    collapsedGridSections = normalizeGridCollapsedSections(preferences.collapsedSections);
  } else if (resetMissing) collapsedGridSections = { activities: false, holidays: false, employees: false };
}
function loadGridPreferences() {
  let savedHidden = [];
  let savedCollapsed = {};
  try {
    const parsed = JSON.parse(lsGet(GRID_HIDDEN_EMPLOYEES_KEY) || '[]');
    savedHidden = Array.isArray(parsed) ? parsed : [];
  } catch (err) { savedHidden = []; }
  try {
    savedCollapsed = JSON.parse(lsGet(GRID_SECTION_COLLAPSE_KEY) || '{}');
  } catch (err) { savedCollapsed = {}; }
  applyGridPreferences({
    year: parseInt(lsGet(GRID_YEAR_KEY), 10) || new Date().getFullYear(),
    hiddenEmployeeIds: savedHidden.length ? savedHidden : [],
    inactiveDisplayMode: lsGet(GRID_INACTIVE_DISPLAY_MODE_KEY) || 'greyed',
    viewMode: lsGet(GRID_VIEW_MODE_KEY) || 'all',
    period: lsGet(GRID_PERIOD_KEY) || 'year',
    collapsedSections: savedCollapsed || {},
  }, { resetMissing: true });
  const savedScope = lsGet(GRID_SECTION_FILTER_KEY) || '';
  scheduleSectionFilter = isScheduleScopeValue(savedScope) ? savedScope : savedScope ? scheduleScopeValue('section', savedScope) : '';
}
function saveGridPreferences() {
  lsSet(GRID_YEAR_KEY, String(gridYear));
  lsSet(GRID_HIDDEN_EMPLOYEES_KEY, JSON.stringify([...hiddenEmployees]));
  lsSet(GRID_INACTIVE_DISPLAY_MODE_KEY, inactiveEmployeeDisplayMode);
  lsSet(GRID_VIEW_MODE_KEY, gridViewMode);
  lsSet(GRID_PERIOD_KEY, gridPeriod);
  lsSet(GRID_SECTION_COLLAPSE_KEY, JSON.stringify(collapsedGridSections));
  lsSet(GRID_SECTION_FILTER_KEY, scheduleSectionFilter);
}
function applyTheme() {
  document.body.classList.toggle('dark', appSettings.darkMode);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const action = appSettings.darkMode ? 'Light mode' : 'Dark mode';
    toggle.innerHTML = `${svgIcon(appSettings.darkMode ? 'sun' : 'moon')}<span class="sidebar-item-label">${action}</span>`;
    toggle.setAttribute?.('aria-label', `Switch to ${action.toLowerCase()}`);
  }
}
const SIDEBAR_MODE_KEY = 'team-manager-sidebar-mode';
let sidebarMode = 'pinned';
function loadSidebarMode() {
  sidebarMode = lsGet(SIDEBAR_MODE_KEY) === 'autohide' ? 'autohide' : 'pinned';
}
function applySidebarMode() {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('sidebar-pin-toggle');
  if (!sidebar || !toggle) return;
  const autoHide = sidebarMode === 'autohide';
  sidebar.classList.toggle('autohide', autoHide);
  toggle.setAttribute('aria-pressed', String(!autoHide));
  toggle.setAttribute('aria-label', autoHide ? 'Pin sidebar open' : 'Use sidebar auto-hide');
  toggle.title = autoHide ? 'Sidebar auto-hide. Select to pin.' : 'Sidebar pinned. Select for auto-hide.';
  const label = toggle.querySelector('.sidebar-pin-label');
  if (label) label.textContent = autoHide ? 'Auto-hide' : 'Pinned';
  document.querySelectorAll('#sidebar .nav-btn, #sidebar .sb-link').forEach(button => {
    if (!button.dataset.sidebarTitle) button.dataset.sidebarTitle = button.getAttribute('aria-label') || button.textContent.trim();
    button.title = autoHide ? button.dataset.sidebarTitle : '';
  });
}
function toggleSidebarMode() {
  sidebarMode = sidebarMode === 'pinned' ? 'autohide' : 'pinned';
  lsSet(SIDEBAR_MODE_KEY, sidebarMode);
  applySidebarMode();
}
function toggleTheme() { appSettings.darkMode = !appSettings.darkMode; persistSettings(); applyTheme(); renderPage(); }
function setSyncStatusState(state) {
  syncStatusState = state || 'updated';
  updateSbStatus();
}
function updateAutoSyncButton() {
  const button = document.getElementById('auto-sync-btn');
  if (!button) return;
  const enabled = appSettings.autoSyncEnabled !== false;
  const label = `Auto-update: ${enabled ? 'On' : 'Off'}`;
  button.innerHTML = `${svgIcon('sync')}<span class="sidebar-item-label">${label}</span>`;
  button.setAttribute?.('aria-label', label);
  if (button.dataset) button.dataset.sidebarTitle = label;
  if (sidebarMode === 'autohide') button.title = label;
}
function updateSyncButton() {
  const button = document.getElementById('sync-btn');
  if (!button) return;
  button.disabled = remoteUpdateSource === 'none' || remoteUpdateCheckInFlight;
}
function toggleAutoSync() {
  appSettings.autoSyncEnabled = appSettings.autoSyncEnabled === false;
  persistSettings();
  updateAutoSyncButton();
  if (appSettings.autoSyncEnabled !== false && syncStatusState === 'out-of-sync') setSyncStatusState('updated');
  updateSyncButton();
}
function applyAppName() {
  const organisationName = appSettings.appName || 'Organisation';
  document.getElementById('sb-app-name').textContent = 'ATLAS';
  document.title = `ATLAS — ${organisationName}`;
  document.querySelectorAll('.organisation-name-header').forEach((element) => {
    element.textContent = organisationName;
  });
}

function openSettings() {
  document.getElementById('set-app-name').value = appSettings.appName;
  document.getElementById('set-workwheel-cell-markers').checked = appSettings.showWorkwheelCellMarkers !== false;
  document.getElementById('set-meeting-cell-markers').checked = appSettings.showMeetingCellMarkers !== false;
  document.getElementById('set-meeting-lookahead-days').value = String(appSettings.meetingLookaheadDays || 14);
  const secLabel = normalizeSecurityLabel(appSettings.securityLabel);
  document.getElementById('set-security-label-enabled').checked = secLabel.enabled === true;
  document.getElementById('set-security-label-text').value = secLabel.text;
  document.getElementById('set-security-label-color').value = secLabel.color;
  document.getElementById('set-workwheel-enabled').checked = appSettings.workwheelEnabled === true;
  document.getElementById('set-duty-planner-enabled').checked = appSettings.dutyPlannerEnabled !== false;
  document.getElementById('set-workwheel-upcoming-days').value = String(appSettings.workwheelUpcomingDays || 14);
  renderHolidaySettings();
  updateDefaultJsonStatus();
  const about = document.getElementById('set-about-version');
  if (about) about.textContent = `ATLAS v${APP_VERSION} · Adaptive Timeline, Load & Allocation System · Data format v${DATA_VERSION}`;
  document.querySelectorAll('[data-copyright-year]').forEach(element => { element.textContent = String(new Date().getFullYear()); });
  document.getElementById('settings-modal').classList.add('open');
}
function openAdministrationSettings() {
  closeModal('settings-modal');
  document.getElementById('set-admin-password').value = '';
  document.getElementById('boss-session-status').textContent = bossSessionActive ? 'Boss View is unlocked.' : 'Boss View is locked.';
  const info = document.getElementById('admin-audit-info');
  document.getElementById('set-bug-report-enabled').checked = appSettings.bugReportEnabled === true;
  if (info) info.innerHTML = `Active file: <b>${esc(activeFileName || 'None')}</b><br>Source: <b>${esc(remoteUpdateSource)}</b><br>Status: <b>${hasUnsavedChanges ? 'Unsaved changes' : 'Saved'}</b><br>App version: <b>${esc(APP_VERSION)}</b><br>Data format: <b>v${DATA_VERSION}</b>`;
  document.getElementById('administration-settings-modal').classList.add('open');
}
async function saveAdministrationSettings() {
  await mutateState('saveAdministrationSettings', () => {
    appSettings.bugReportEnabled = document.getElementById('set-bug-report-enabled').checked === true;
    persistSettings();
  });
  if (!appSettings.bugReportEnabled && currentPage === 'bug-report') currentPage = 'grid';
  closeModal('administration-settings-modal');
  renderPage();
}
function openScheduleSettings() {
  closeModal('settings-modal');
  const lockToggle = document.getElementById('set-billable-work-lock-enabled');
  if (lockToggle) {
    lockToggle.disabled = !unlockedBossView();
    lockToggle.title = unlockedBossView() ? 'Boss View can enable or disable this planner lock.' : 'Unlock Boss View to change this planner-wide lock.';
  }
  document.getElementById('set-core-time').value = appSettings.coreWorkdayRange || '0730-1500';
  document.getElementById('set-show-level-rank').checked = appSettings.showLevelRankInSchedule !== false;
  document.getElementById('set-jump-to-today').checked = appSettings.jumpToTodayOnGridChange !== false;
  document.getElementById('set-auto-activity-page-scroll').checked = appSettings.autoActivityPageOnHorizontalScroll !== false;
  document.getElementById('set-planning-horizon-days').value = String(appSettings.planningHorizonDays ?? 14);
  document.getElementById('set-planning-horizon-color').value = normalizeHexColor(appSettings.planningHorizonColor, '#ef4444');
  document.getElementById('set-billable-work-lock-enabled').checked = appSettings.billableWorkLockEnabled !== false;
  document.getElementById('set-billable-lock-indicator').checked = appSettings.showBillableLockIndicator === true;
  document.getElementById('set-core-time').oninput = updateCoreHoursDisplayFromRangeInput;
  updateCoreHoursDisplayFromRangeInput();
  document.getElementById('schedule-settings-modal').classList.add('open');
}
function openDataBackupSettings() {
  closeModal('settings-modal');
  updateDefaultJsonStatus();
  const importButton = document.getElementById('data-import-open-btn');
  if (importButton) importButton.textContent = startupFileSelectionRequired ? 'Open planner file…' : 'Open another planner…';
  const saveAsButton = document.getElementById('save-local-as-btn');
  if (saveAsButton) saveAsButton.textContent = 'Save current planner as…';
  document.getElementById('data-backup-settings-modal').classList.add('open');
}
function openOrganisationStructure() {
  closeModal('settings-modal');
  renderOrganisationStructure();
  document.getElementById('organisation-structure-modal').classList.add('open');
}
function openPersonnelSettings() {
  closeModal('settings-modal');
  document.getElementById('personnel-light-max').value = String(appSettings.lightMax);
  document.getElementById('personnel-normal-max').value = String(appSettings.normalMax);
  document.getElementById('personnel-high-max').value = String(appSettings.highMax);
  document.getElementById('personnel-settings-modal').classList.add('open');
}
async function savePersonnelSettings() {
  const lightMax = parseFloat(document.getElementById('personnel-light-max').value);
  const normalMax = parseFloat(document.getElementById('personnel-normal-max').value);
  const highMax = parseFloat(document.getElementById('personnel-high-max').value);
  if (![lightMax, normalMax, highMax].every(Number.isFinite) || !(lightMax < normalMax && normalMax < highMax)) {
    alert('Staffing-load thresholds must increase from Light to High.');
    return;
  }
  await mutateState('savePersonnelSettings', () => {
    appSettings.lightMax = lightMax;
    appSettings.normalMax = normalMax;
    appSettings.highMax = highMax;
    persistSettings();
  });
  closeModal('personnel-settings-modal');
  renderPage();
}
async function savePersonnelOrganisationName() {
  const input = document.getElementById('personnel-organisation-name');
  const personnelOrganisationName = String(input?.value || '').trim().slice(0, 120) || 'Organisation';
  await mutateState('savePersonnelOrganisationName', () => {
    appSettings.personnelOrganisationName = personnelOrganisationName;
    employees.forEach(employee => { employee.organisation = personnelOrganisationName; });
  }, { saveDisk: true });
  renderEmployees();
  showToast(`Organisation set to ${personnelOrganisationName}.`, 3500);
}
function renderOrganisationStructure() {
  const list = document.getElementById('organisation-structure-list');
  if (!list) return;
  const nodeKey = (level, parent, value) => JSON.stringify({ level, parent, value });
  const valuesFor = (level, parent) => {
    const members = employees.filter(employee => {
      const path = hierarchyParentPath(employee, level);
      return path.slice(0, -1).join('\u0000') === parent.join('\u0000');
    });
    return [...new Set(members.map(employee => hierarchyValue(employee, level)))].filter(value => level !== 'team' || value !== 'Unassigned team').sort((a, b) => hierarchyOrderFor(level, parent, a) - hierarchyOrderFor(level, parent, b) || a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  };
  const membersFor = (level, parent, value) => employees.filter(employee => hierarchyParentPath(employee, level).slice(0, -1).join('\u0000') === parent.join('\u0000') && hierarchyValue(employee, level) === value);
  const children = (level, parent) => {
    const next = { department: 'section', section: 'process', process: 'team' }[level];
    return next ? valuesFor(next, [...parent]) : [];
  };
  const renderNode = (level, parent, value, depth) => {
    const members = membersFor(level, parent, value);
    const next = { department: 'section', section: 'process', process: 'team' }[level];
    const key = nodeKey(level, parent, value);
    const color = level === 'department' ? (resolveDeptColor(value) || '#64748b') : level === 'section' ? (resolveSectionColor(parent[1], value) || '#64748b') : level === 'process' ? (resolveProcessColor(parent[1], parent[2], value) || '#64748b') : (resolveSubdepartmentColor(parent[1], value) || '#64748b');
    const childMarkup = next ? valuesFor(next, [...parent, value]).map(child => renderNode(next, [...parent, value], child, depth + 1)).join('') : '';
    const siblingValues = valuesFor(level, parent);
    const index = siblingValues.indexOf(value);
    const moveButton = (direction, icon, label) => `<button class="org-tree-action" type="button" aria-label="${label} ${esc(value)}" title="${label}" ${direction < 0 && index === 0 || direction > 0 && index === siblingValues.length - 1 ? 'disabled' : ''} onclick="moveStructureNode(${esc(JSON.stringify(key))},${direction})">${svgIcon(icon)}</button>`;
    return `<div class="org-tree-node" data-depth="${depth}" data-node='${esc(key)}' ondragover="allowStructureDrop(event)" ondrop="dropStructure(event)" ondragleave="clearStructureDrop(event)">
      <div class="org-tree-row" draggable="true" ondragstart="startStructureDrag(event)" ondragend="endStructureDrag(event)">
        <button class="org-tree-handle" type="button" draggable="true" aria-label="Drag ${esc(value)}" title="Drag to reorder">⋮⋮</button>
        <span class="org-tree-swatch" style="background:${color}"></span><span class="org-tree-label">${esc(value)}</span><span class="org-tree-level">${level}</span><span class="org-tree-count">${members.length}</span>
        <span class="org-tree-actions">${moveButton(-1, 'chevronUp', 'Move up')}${moveButton(1, 'chevronDown', 'Move down')}</span>
      </div>${childMarkup ? `<div class="org-tree-children">${childMarkup}</div>` : ''}
    </div>`;
  };
  const organisations = [...new Set(employees.map(employee => employee.organisation || 'Unassigned organisation'))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  list.innerHTML = `<div class="org-tree-intro"><span class="org-tree-intro-icon">↕</span><div><strong>Drag the handle to reorder</strong><span>Only items with the same parent can be reordered. Use the arrow buttons for precise keyboard control.</span></div></div>${organisations.map(organisation => `<section class="org-tree-organisation"><header><span>${esc(organisation)}</span><span>${employees.filter(employee => (employee.organisation || 'Unassigned organisation') === organisation).length} people</span></header>${valuesFor('department', [organisation]).map(department => renderNode('department', [organisation], department, 0)).join('')}</section>`).join('') || '<div class="empty-note">No personnel hierarchy data yet.</div>'}`;
}
let structureDrag = null;
function startStructureDrag(event) {
  const node = event.currentTarget.closest('.org-tree-node');
  if (!node) return;
  structureDrag = JSON.parse(node.dataset.node);
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', JSON.stringify(structureDrag));
  node.classList.add('org-tree-dragging');
}
function allowStructureDrop(event) {
  event.preventDefault();
  const node = event.currentTarget.closest('.org-tree-node');
  const target = node ? JSON.parse(node.dataset.node) : null;
  if (!structureDrag || !target || structureDrag.level !== target.level || JSON.stringify(structureDrag.parent) !== JSON.stringify(target.parent) || JSON.stringify(structureDrag) === JSON.stringify(target)) return;
  event.dataTransfer.dropEffect = 'move';
  node.classList.add('org-tree-drop-target');
}
function clearStructureDrop(event) { event.currentTarget.closest('.org-tree-node')?.classList.remove('org-tree-drop-target'); }
function endStructureDrag() { document.querySelectorAll('.org-tree-dragging,.org-tree-drop-target').forEach(node => node.classList.remove('org-tree-dragging', 'org-tree-drop-target')); structureDrag = null; }
async function dropStructure(event) {
  event.preventDefault();
  const targetNode = event.currentTarget.closest('.org-tree-node');
  const target = targetNode ? JSON.parse(targetNode.dataset.node) : null;
  if (!structureDrag || !target || structureDrag.level !== target.level || JSON.stringify(structureDrag.parent) !== JSON.stringify(target.parent) || structureDrag.value === target.value) return endStructureDrag();
  await reorderStructureNodes(structureDrag, target, false);
  endStructureDrag();
  renderOrganisationStructure();
}
async function reorderStructureNodes(source, target, after = false) {
  const values = [...new Set(employees.filter(employee => hierarchyParentPath(employee, source.level).slice(0, -1).join('\u0000') === source.parent.join('\u0000')).map(employee => hierarchyValue(employee, source.level)))].sort((a, b) => hierarchyOrderFor(source.level, source.parent, a) - hierarchyOrderFor(source.level, source.parent, b) || a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const sourceIndex = values.indexOf(source.value), targetIndex = values.indexOf(target.value);
  if (sourceIndex < 0 || targetIndex < 0) return;
  values.splice(sourceIndex, 1); values.splice(values.indexOf(target.value) + (after ? 1 : 0), 0, source.value);
  await mutateState('reorderStructure', () => { values.forEach((value, index) => { hierarchyOrder[source.level][hierarchyOrderKey(...source.parent, value)] = (index + 1) * 10; }); }, { saveDisk: true });
  showToast(`${source.level[0].toUpperCase() + source.level.slice(1)} order updated.`, 2500);
}
async function moveStructureNode(nodeJson, direction) {
  const source = typeof nodeJson === 'string' ? JSON.parse(nodeJson) : nodeJson;
  const values = [...new Set(employees.filter(employee => hierarchyParentPath(employee, source.level).slice(0, -1).join('\u0000') === source.parent.join('\u0000')).map(employee => hierarchyValue(employee, source.level)))].sort((a, b) => hierarchyOrderFor(source.level, source.parent, a) - hierarchyOrderFor(source.level, source.parent, b) || a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const index = values.indexOf(source.value), targetValue = values[index + Number(direction)];
  if (!targetValue) return;
  await reorderStructureNodes(source, { ...source, value: targetValue }, direction > 0);
  renderOrganisationStructure();
}
async function moveStandaloneSection(section, direction) {
  const organisation = employees.find(employee => !employee.department && employeeSection(employee) === section)?.organisation || 'Unassigned organisation';
  const parent = [organisation, 'Independent sections'];
  const sections = [...new Set(employees.filter(employee => !employee.department && employeeSection(employee)).map(employeeSection))]
    .sort((left, right) => compareAssignedHierarchyValues('section', parent, left, right));
  const fromIndex = sections.indexOf(section);
  const toIndex = fromIndex + Number(direction);
  if (fromIndex < 0 || toIndex < 0 || toIndex >= sections.length) return;
  await mutateState('moveStandaloneSection', () => {
    const reordered = [...sections];
    [reordered[fromIndex], reordered[toIndex]] = [reordered[toIndex], reordered[fromIndex]];
    reordered.forEach((value, index) => {
      hierarchyOrder.section[hierarchyOrderKey(...parent, value)] = (index + 1) * 10;
    });
  }, { saveDisk: true });
  renderEmployees();
}
function openShiftRotationSettings() {
  const enabled = document.getElementById('set-shift-rotation-enabled');
  if (enabled) enabled.checked = appSettings.shiftRotationEnabled === true;
  const ranges = normalizeShiftRotationRanges(appSettings.shiftRotationRanges);
  ['normal', 'day', 'evening', 'night'].forEach(key => {
    const input = document.getElementById(`set-rotation-${key}`);
    if (input) input.value = ranges[key];
  });
  const colors = normalizeShiftRotationColors(appSettings.shiftRotationColors);
  ['normal', 'day', 'evening', 'night', 'turn', 'leave', 'overtime'].forEach(key => {
    const input = document.getElementById(`set-rotation-color-${key}`);
    if (input) input.value = colors[key];
  });
  document.getElementById('shift-rotation-settings-modal').classList.add('open');
  renderShiftTeamSettings();
}
function renderShiftTeamSettings() {
  const list = document.getElementById('set-shift-team-list');
  if (!list) return;
  const teams = normalizeShiftTeams(appSettings.shiftTeams);
  list.innerHTML = teams.length ? teams.map(team => `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:8px"><span class="chip-dot" style="background:${team.color};width:9px;height:9px;border-radius:50%"></span><span style="flex:1">${esc(team.name)}</span><button class="icon-btn danger" type="button" onclick="removeShiftTeamSetting('${esc(team.id)}')">${svgIcon('trash')}</button></div>`).join('') : '<div class="form-hint">No Shift Teams configured.</div>';
}
function addShiftTeamSetting() {
  const name = document.getElementById('set-shift-team-name').value.trim();
  if (!name) return;
  const teams = normalizeShiftTeams(appSettings.shiftTeams);
  if (teams.some(team => team.name.toLowerCase() === name.toLowerCase())) { alert('A Shift Team with that name already exists.'); return; }
  teams.push({ id: `shift-team-${Date.now()}`, name, color: document.getElementById('set-shift-team-color').value, order: (teams.length + 1) * 10 });
  appSettings.shiftTeams = teams;
  document.getElementById('set-shift-team-name').value = '';
  renderShiftTeamSettings();
}
function removeShiftTeamSetting(id) {
  appSettings.shiftTeams = normalizeShiftTeams(appSettings.shiftTeams).filter(team => team.id !== id);
  employees.forEach(employee => { if (employee.shiftTeamId === id) employee.shiftTeamId = ''; });
  renderShiftTeamSettings();
}
async function saveShiftRotationSettings() {
  const rotationRanges = {};
  for (const key of ['normal', 'day', 'evening', 'night']) {
    const value = normalizeShiftRotationRange(document.getElementById(`set-rotation-${key}`)?.value, '');
    if (!value) { alert('Shift Rotation ranges must be valid, for example 0730-1500.'); return; }
    rotationRanges[key] = value;
  }
  const shiftRotationColors = normalizeShiftRotationColors(Object.fromEntries(
    ['normal', 'day', 'evening', 'night', 'turn', 'leave', 'overtime']
      .map(key => [key, document.getElementById(`set-rotation-color-${key}`)?.value]),
  ));
  const shiftRotationEnabled = document.getElementById('set-shift-rotation-enabled')?.checked === true;
  await mutateState('saveShiftRotationSettings', () => {
    appSettings.shiftRotationEnabled = shiftRotationEnabled;
    appSettings.shiftRotationRanges = rotationRanges;
    appSettings.shiftRotationColors = shiftRotationColors;
    appSettings.shiftTeams = normalizeShiftTeams(appSettings.shiftTeams);
    persistSettings();
  });
  closeModal('shift-rotation-settings-modal');
  updateSaveButton();
  updateSbStatus();
  renderPage();
}
async function hashAdminPassword(password) {
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }
  let hash = 2166136261;
  for (const character of String(password)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}
async function setBossPassword() {
  const field = document.getElementById('set-admin-password');
  const password = field?.value || '';
  if (password.length < 1) { alert('Enter a boss password first.'); return; }
  try {
    const passwordHash = await hashAdminPassword(password);
    await mutateState('setBossPassword', () => {
      appSettings.adminPasswordHash = passwordHash;
      persistSettings();
    });
    field.value = '';
    document.getElementById('boss-session-status').textContent = 'Password saved. Boss view is locked.';
    alert('Boss password saved. Use Unlock boss view to activate it.');
  } catch (error) {
    console.error('Boss password setup failed:', error);
    alert('The boss password could not be saved.');
  }
}
async function unlockBossSession() {
  try {
    if (!appSettings.adminPasswordHash) { alert('Set a boss password and save Application settings first.'); return; }
    const field = document.getElementById('set-admin-password');
    const password = field?.value || '';
    if (!password) { alert('Enter the boss password in the password field first.'); return; }
    if (await hashAdminPassword(password) !== appSettings.adminPasswordHash) { alert('Incorrect boss password.'); return; }
    bossSessionActive = true;
    field.value = '';
    closeModal('settings-modal');
    renderPage();
  } catch (error) {
    console.error('Boss view unlock failed:', error);
    alert('Boss view could not be unlocked. Set the password again and save settings.');
  }
}
function lockBossSession() {
  bossSessionActive = false;
  closeModal('settings-modal');
  renderPage();
}
function renderHolidaySettings() {
  const list = document.getElementById('set-holiday-list');
  if (!list) return;
  list.innerHTML = appSettings.holidays.length ? appSettings.holidays.map((holiday, index) => `<div class="flex items-center justify-between" style="padding:5px 8px;background:var(--muted-bg);border-radius:5px;font-size:12px"><span><b>${esc(fmtMed(holiday.date))}</b> · ${esc(holiday.name || 'Holiday')} <span class="muted">(${holiday.nonWorking === false ? 'highlight only' : 'non-working'})</span></span><button class="icon-btn danger" type="button" title="Remove" onclick="removeHolidaySetting(${index})">&times;</button></div>`).join('') : '<div class="muted text-sm">No red dates added.</div>';
}
async function addHolidaySetting() {
  const date = document.getElementById('set-holiday-date').value;
  const endDate = document.getElementById('set-holiday-end').value || date;
  const name = document.getElementById('set-holiday-name').value.trim();
  const nonWorking = document.getElementById('set-holiday-nonworking').checked;
  if (!date || endDate < date) return;
  await mutateState('addHolidaySetting', () => {
    for (const day = new Date(`${date}T00:00:00`); fmt(day) <= endDate; day.setDate(day.getDate() + 1)) {
      const holidayDate = fmt(day);
      if (!appSettings.holidays.some(holiday => holiday.date === holidayDate)) appSettings.holidays.push({ date: holidayDate, name, nonWorking });
    }
    persistSettings();
  });
  document.getElementById('set-holiday-date').value = '';
  document.getElementById('set-holiday-end').value = '';
  document.getElementById('set-holiday-name').value = '';
  renderHolidaySettings();
}
async function removeHolidaySetting(index) {
  await mutateState('removeHolidaySetting', () => {
    appSettings.holidays.splice(index, 1);
    persistSettings();
  });
  renderHolidaySettings();
}
function openSpecialDaysModal() {
  appSettings.specialDays = normalizeSpecialDays(appSettings.specialDays);
  resetSpecialDayForm();
  toggleSpecialDayFields();
  document.getElementById('special-days-visible').checked = appSettings.specialDaysVisible !== false;
  renderSpecialDaysList();
  document.getElementById('special-days-modal').classList.add('open');
}
function openSpecialDayForDate(date) {
  if (!isValidIsoDate(date)) return;
  openSpecialDaysModal();
  document.getElementById('special-day-kind').value = 'oneOff';
  document.getElementById('special-day-date').value = date;
  document.getElementById('special-day-name').value = '';
  toggleSpecialDayFields();
  setTimeout(() => document.getElementById('special-day-name')?.focus(), 50);
}
function openImportantDateForDate(date) {
  if (!isValidIsoDate(date)) return;
  openImportantDatesModal();
  document.getElementById('important-date-date').value = date;
  renderImportantDateTargets([]);
  document.getElementById('important-date-name').focus();
}
function closeSpecialDaysModal() { document.getElementById('special-days-modal')?.classList.remove('open'); }
function resetSpecialDayForm() {
  editingSpecialDay = null;
  document.getElementById('special-day-name').value = '';
  document.getElementById('special-day-kind').value = 'recurring';
  document.getElementById('special-day-month-day').value = '';
  document.getElementById('special-day-date').value = '';
  document.getElementById('special-day-color').value = '#ef4444';
  document.getElementById('special-day-nonworking').checked = true;
  document.getElementById('special-day-save').textContent = 'Add special day';
  document.getElementById('special-day-cancel-edit').style.display = 'none';
  toggleSpecialDayFields();
}
function setSpecialDaysVisibility(visible) {
  appSettings.specialDaysVisible = visible === true;
  persistSettings();
  renderPage();
}
function toggleSpecialDayFields() {
  const recurring = document.getElementById('special-day-kind')?.value !== 'oneOff';
  document.getElementById('special-day-recurring-fields').style.display = recurring ? 'grid' : 'none';
  document.getElementById('special-day-oneoff-fields').style.display = recurring ? 'none' : 'block';
}
function renderSpecialDaysList() {
  const list = document.getElementById('special-days-list');
  if (!list) return;
  const specialDays = normalizeSpecialDays(appSettings.specialDays);
  const rows = [
    ...specialDays.recurring.map((item, index) => ({ ...item, kind: 'recurring', value: item.monthDay, index })),
    ...specialDays.oneOff.map((item, index) => ({ ...item, kind: 'oneOff', value: item.date, index })),
  ];
  list.innerHTML = rows.length ? rows.map(item => `<div class="flex items-center justify-between" style="padding:7px 9px;background:var(--muted-bg);border-radius:6px;font-size:12px"><span class="flex items-center gap-2"><span style="width:9px;height:9px;border-radius:50%;background:${item.color};flex:0 0 auto"></span><span><b>${esc(item.name)}</b> · ${esc(item.kind === 'recurring' ? specialDayDisplayValue(item.value) : item.value)} <span class="muted">(${item.kind === 'recurring' ? 'recurring' : 'one-off'}${item.nonWorking ? ', non-working' : ', highlight only'})</span></span></span><span class="flex gap-2"><button class="icon-btn" type="button" title="Edit" onclick="startEditSpecialDay('${item.kind}',${item.index})">${svgIcon('edit')}</button><button class="icon-btn danger" type="button" title="Remove" onclick="removeSpecialDay('${item.kind}',${item.index})">&times;</button></span></div>`).join('') : '<div class="muted text-sm">No holidays or special days added.</div>';
}
let editingImportantDateId = '';
function openImportantDatesModal() {
  appSettings.importantDates = normalizeImportantDates(appSettings.importantDates);
  resetImportantDateForm();
  renderImportantDatesList();
  document.getElementById('important-dates-modal').classList.add('open');
}
function closeImportantDatesModal() { document.getElementById('important-dates-modal')?.classList.remove('open'); }
function resetImportantDateForm() {
  editingImportantDateId = '';
  document.getElementById('important-date-name').value = '';
  document.getElementById('important-date-date').value = '';
  document.getElementById('important-date-color').value = '#7c3aed';
  document.getElementById('important-date-save').textContent = 'Add important date';
  document.getElementById('important-date-cancel-edit').style.display = 'none';
  renderImportantDateTargets([]);
}
function renderImportantDateTargets(selectedTargets) {
  const container = document.getElementById('important-date-targets');
  if (!container) return;
  const targets = importantDateTargets();
  if (!targets.length) { container.innerHTML = '<div class="form-hint">Add personnel with hierarchy details before creating a scoped date.</div>'; return; }
  const selected = new Set(selectedTargets.map(target => JSON.stringify(target)));
  container.innerHTML = targets.map(target => `<label class="important-date-target"><input type="checkbox" value="${esc(JSON.stringify(target))}" ${selected.has(JSON.stringify(target)) ? 'checked' : ''}><span>${esc(hierarchyTargetLabel(target))}<small>${esc(target.path.join(' › '))}</small></span></label>`).join('');
}
function renderImportantDatesList() {
  const list = document.getElementById('important-dates-list');
  if (!list) return;
  const dates = normalizeImportantDates(appSettings.importantDates).sort((left, right) => left.date.localeCompare(right.date) || left.name.localeCompare(right.name, 'nb'));
  list.innerHTML = dates.length ? dates.map(item => `<div class="important-date-row"><span class="important-date-swatch" style="background:${esc(item.color)}"></span><span class="important-date-row-label"><strong>${esc(item.name)}</strong><small>${fmtMed(item.date)} · ${item.targets.length ? item.targets.map(hierarchyTargetLabel).map(esc).join(', ') : 'Everyone'}</small></span><button class="icon-btn" type="button" title="Edit" onclick="editImportantDate('${esc(item.id)}')">${svgIcon('edit')}</button><button class="icon-btn danger" type="button" title="Remove" onclick="removeImportantDate('${esc(item.id)}')">&times;</button></div>`).join('') : '<div class="muted text-sm">No important dates added.</div>';
}
function editImportantDate(id) {
  const item = normalizeImportantDates(appSettings.importantDates).find(date => date.id === id);
  if (!item) return;
  editingImportantDateId = item.id;
  document.getElementById('important-date-name').value = item.name;
  document.getElementById('important-date-date').value = item.date;
  document.getElementById('important-date-color').value = item.color;
  document.getElementById('important-date-save').textContent = 'Save changes';
  document.getElementById('important-date-cancel-edit').style.display = '';
  renderImportantDateTargets(item.targets);
}
async function saveImportantDate() {
  const name = document.getElementById('important-date-name').value.trim();
  const date = document.getElementById('important-date-date').value;
  const targets = [...document.querySelectorAll('#important-date-targets input:checked')].map(input => {
    try { return JSON.parse(input.value); } catch { return null; }
  }).filter(Boolean);
  if (!name || !isValidIsoDate(date) || !targets.length) { alert('Enter a name and valid date, then select at least one hierarchy unit.'); return; }
  const item = { id: editingImportantDateId || `important-date-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, date, color: normalizeHexColor(document.getElementById('important-date-color').value, '#7c3aed'), targets };
  await mutateState(editingImportantDateId ? 'updateImportantDate' : 'addImportantDate', () => {
    appSettings.importantDates = normalizeImportantDates([...(appSettings.importantDates || []).filter(existing => existing.id !== item.id), item]);
    persistSettings();
  });
  resetImportantDateForm();
  renderImportantDatesList();
  renderPage();
}
async function removeImportantDate(id) {
  await mutateState('removeImportantDate', () => {
    appSettings.importantDates = normalizeImportantDates(appSettings.importantDates).filter(item => item.id !== String(id));
    persistSettings();
  });
  if (editingImportantDateId === id) resetImportantDateForm();
  renderImportantDatesList();
  renderPage();
}
function specialDayDisplayValue(monthDay) {
  const [month, day] = String(monthDay || '').split('-');
  return day && month ? `${day}-${month}` : String(monthDay || '');
}
function startEditSpecialDay(kind, index) {
  const specialDays = normalizeSpecialDays(appSettings.specialDays);
  const item = specialDays[kind]?.[index];
  if (!item) return;
  editingSpecialDay = { kind, index };
  document.getElementById('special-day-name').value = item.name;
  document.getElementById('special-day-kind').value = kind;
  document.getElementById('special-day-month-day').value = kind === 'recurring' ? specialDayDisplayValue(item.monthDay) : '';
  document.getElementById('special-day-date').value = kind === 'oneOff' ? item.date : '';
  document.getElementById('special-day-color').value = item.color;
  document.getElementById('special-day-nonworking').checked = item.nonWorking;
  document.getElementById('special-day-save').textContent = 'Save changes';
  document.getElementById('special-day-cancel-edit').style.display = '';
  toggleSpecialDayFields();
}
async function addSpecialDay() {
  const name = document.getElementById('special-day-name').value.trim();
  const kind = document.getElementById('special-day-kind').value;
  const value = kind === 'oneOff' ? document.getElementById('special-day-date').value : document.getElementById('special-day-month-day').value.trim();
  const validMonthDay = /^(0[1-9]|[12]\d|3[01])-(0[1-9]|1[0-2])$/.test(value);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!name || (kind === 'recurring' && !validMonthDay) || (kind === 'oneOff' && !validDate)) { alert(kind === 'recurring' ? 'Enter a name and month-day in DD-MM format.' : 'Enter a name and valid date.'); return; }
  if (kind === 'recurring') {
    const [day, month] = value.split('-').map(Number);
    if (day > new Date(2024, month, 0).getDate()) { alert('That month-day is not valid.'); return; }
  }
  const specialDays = normalizeSpecialDays(appSettings.specialDays);
  const record = { id: `special-${Date.now()}`, name, color: normalizeHexColor(document.getElementById('special-day-color').value, '#ef4444'), nonWorking: document.getElementById('special-day-nonworking').checked };
  if (kind === 'recurring') { const [day, month] = value.split('-'); record.monthDay = `${month}-${day}`; specialDays.recurring.push(record); }
  else { record.date = value; specialDays.oneOff.push(record); }
  if (editingSpecialDay) {
    const existing = specialDays[editingSpecialDay.kind]?.[editingSpecialDay.index];
    record.id = existing?.id || record.id;
    specialDays[editingSpecialDay.kind].splice(editingSpecialDay.index, 1);
    if (editingSpecialDay.kind === 'recurring') specialDays.recurring.push(record);
    else specialDays.oneOff.push(record);
  }
  await mutateState('addSpecialDay', () => {
    appSettings.specialDays = specialDays;
    persistSettings();
  });
  document.getElementById('special-day-name').value = '';
  document.getElementById('special-day-month-day').value = '';
  document.getElementById('special-day-date').value = '';
  document.getElementById('special-day-color').value = '#ef4444';
  resetSpecialDayForm();
  renderSpecialDaysList();
  renderPage();
}
async function removeSpecialDay(kind, index) {
  const specialDays = normalizeSpecialDays(appSettings.specialDays);
  specialDays[kind].splice(index, 1);
  await mutateState('removeSpecialDay', () => {
    appSettings.specialDays = specialDays;
    persistSettings();
  });
  renderSpecialDaysList();
  renderPage();
}
function specialDayFor(date) {
  const specialDays = normalizeSpecialDays(appSettings.specialDays);
  const oneOff = specialDays.oneOff.find(item => item.date === date);
  if (oneOff) return { ...oneOff, isSpecialDay: true };
  const recurring = specialDays.recurring.find(item => item.monthDay === date.slice(5));
  return recurring ? { ...recurring, date, startDate: date, endDate: date, isSpecialDay: true } : null;
}
function importantDateTargets() {
  const levels = ['department', 'section', 'process', 'team'];
  const targets = new Map();
  employees.forEach(employee => levels.forEach(level => {
    const target = hierarchyTargetForEmployee(employee, level);
    if (target) targets.set(JSON.stringify(target), target);
  }));
  return [...targets.values()].sort((left, right) => left.path.join(' › ').localeCompare(right.path.join(' › '), 'nb', { sensitivity: 'base' }) || levels.indexOf(left.level) - levels.indexOf(right.level));
}
function importantDateMatchesEmployee(item, employee) {
  return item.targets.some(target => employeeMatchesHierarchyTarget(employee, target));
}
function importantDateForEmployee(employee, date) {
  return normalizeImportantDates(appSettings.importantDates).find(item => item.date === date && importantDateMatchesEmployee(item, employee)) || null;
}
function displayedSpecialDayFor(date) {
  return appSettings.specialDaysVisible === false ? null : specialDayFor(date);
}
function holidayFor(date) {
  const holiday = appSettings.holidays.find(holiday => {
    if (holiday.startDate && holiday.endDate) return date >= holiday.startDate && date <= holiday.endDate;
    return holiday.date === date;
  });
  return holiday || specialDayFor(date);
}
function displayedHolidayFor(date) {
  if (!showHolidays) return displayedSpecialDayFor(date);
  const holiday = appSettings.holidays.find(item => {
    if (item.startDate && item.endDate) return date >= item.startDate && date <= item.endDate;
    return item.date === date;
  });
  return holiday || displayedSpecialDayFor(date);
}
function scheduleDayHeaderImportantDate(date) {
  const visibleEmployees = employees.filter(scheduleEmployeeMatchesScope);
  return normalizeImportantDates(appSettings.importantDates).find(item => item.date === date
    && visibleEmployees.some(employee => importantDateMatchesEmployee(item, employee))) || null;
}
function scheduleImportantDateForCell(date, rowKey) {
  const match = /^emp-(\d+)$/.exec(String(rowKey || ''));
  const employee = match ? empById(Number(match[1])) : null;
  return employee ? importantDateForEmployee(employee, date) : scheduleDayHeaderImportantDate(date);
}
function addImportantDateClasses(className, date, rowKey = '') {
  const item = scheduleImportantDateForCell(date, rowKey);
  return item ? `${className} important-date-head` : className;
}
function importantDateColorStyle(date, rowKey = '') {
  const item = scheduleImportantDateForCell(date, rowKey);
  return item ? `--important-date-color:${esc(item.color)};` : '';
}
function holidayPeriodsForYear(year) {
  const periods = [];
  const records = appSettings.holidays.map((holiday, index) => ({
    ...holiday,
    sourceIndex: index,
    startDate: holiday.startDate || holiday.date,
    endDate: holiday.endDate || holiday.date,
  })).sort((a, b) => a.startDate.localeCompare(b.startDate));
  records.forEach(record => {
    const previous = periods[periods.length - 1];
    const nextDay = previous ? new Date(`${previous.endDate}T00:00:00`) : null;
    if (previous && previous.name === record.name && previous.nonWorking === record.nonWorking && previous.color === record.color && nextDay && (nextDay.setDate(nextDay.getDate() + 1), fmt(nextDay) >= record.startDate)) {
      if (record.endDate > previous.endDate) previous.endDate = record.endDate;
      previous.sourceIndexes.push(record.sourceIndex);
    } else periods.push({ ...record, sourceIndexes: [record.sourceIndex] });
  });
  return periods.filter(period => period.endDate >= `${year}-01-01` && period.startDate <= `${year}-12-31`);
}
function holidayPeriodsForRange(start, end) {
  return holidayPeriodsForYear(new Date(`${start}T00:00:00`).getFullYear())
    .concat(holidayPeriodsForYear(new Date(`${end}T00:00:00`).getFullYear()))
    .filter((period, index, all) => period.endDate >= start && period.startDate <= end && all.findIndex(item => item.sourceIndexes?.join(',') === period.sourceIndexes?.join(',')) === index);
}
let editingHolidayIndex = null;
let editingHolidayIndexes = [];
let editingSpecialDay = null;
let selectedHolidayColor = '#ef4444';
let pastHolidaysExpanded = false;
let showHolidays = true;
function openHolidayModal(index = null, indexes = null) {
  editingHolidayIndex = index;
  editingHolidayIndexes = indexes || (index === null ? [] : [index]);
  const holiday = index === null ? null : appSettings.holidays[index];
  const range = index === null ? pendingHolidayRange : null;
  pendingHolidayRange = null;
  document.getElementById('holiday-modal-title').textContent = holiday ? 'Edit Holiday' : 'Add Holiday';
  document.getElementById('hf-delete-btn').style.display = holiday ? 'inline-block' : 'none';
  document.getElementById('hf-name').value = holiday?.name || '';
  document.getElementById('hf-start').value = range?.startDate || holiday?.startDate || holiday?.date || `${gridYear}-01-01`;
  document.getElementById('hf-end').value = range?.endDate || holiday?.endDate || holiday?.date || `${gridYear}-01-01`;
  document.getElementById('hf-nonworking').checked = holiday?.nonWorking === true;
  selectedHolidayColor = holiday?.color || '#ef4444';
  buildSwatchRow('hf-swatches', selectedHolidayColor, color => { selectedHolidayColor = color; markSwatch('hf-swatches', color); });
  document.getElementById('holiday-modal').classList.add('open');
}
async function saveHolidayFromModal() {
  const name = document.getElementById('hf-name').value.trim();
  const startDate = document.getElementById('hf-start').value;
  const endDate = document.getElementById('hf-end').value;
  if (!name || !startDate || !endDate || endDate < startDate) { alert('Enter a name and a valid date range.'); return; }

  await mutateState('saveHolidayFromModal', () => {
    const holiday = {
      id: editingHolidayIndex === null ? Date.now() : appSettings.holidays[editingHolidayIndex].id,
      name, startDate, endDate,
      nonWorking: document.getElementById('hf-nonworking').checked,
      color: selectedHolidayColor
    };
    if (editingHolidayIndex === null) {
      appSettings.holidays.push(holiday);
    } else {
      appSettings.holidays = appSettings.holidays.filter((_, index) => !editingHolidayIndexes.includes(index));
      appSettings.holidays.push(holiday);
    }
    persistSettings();
  }, { saveDisk: true });

  closeModal('holiday-modal');
  renderPage();
}

async function deleteHolidayFromModal() {
  if (editingHolidayIndex === null) return;
  await mutateState('deleteHolidayFromModal', () => {
    appSettings.holidays = appSettings.holidays.filter((_, index) => !editingHolidayIndexes.includes(index));
    persistSettings();
  }, { saveDisk: true });
  closeModal('holiday-modal');
  renderPage();
}

let importedHolidayEvents = [];

function parseIcsDateValue(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  if (/^\d{8}$/i.test(raw)) {
    const yyyy = raw.slice(0, 4), mm = raw.slice(4, 6), dd = raw.slice(6, 8);
    return `${yyyy}-${mm}-${dd}`;
  }
  const matched = raw.match(/^(\d{4})(\d{2})(\d{2})T?\d{0,6}Z?$/i);
  if (matched) return `${matched[1]}-${matched[2]}-${matched[3]}`;
  const iso = raw.replace(/Z$/i, '');
  const dt = new Date(iso);
  if (!Number.isNaN(dt.getTime())) return fmt(dt);
  return null;
}
function parseHolidayIcsFile(fileText) {
  const blocks = String(fileText || '').split(/BEGIN:VEVENT/i).filter(Boolean);
  const valid = [];
  for (const block of blocks) {
    const section = block.split(/END:VEVENT/i)[0] || block;
    const match = section.match(/DTSTART[^:]*:(.+)/i);
    const endMatch = section.match(/DTEND[^:]*:(.+)/i);
    if (!match) continue;
    const startDate = parseIcsDateValue(match[1]);
    if (!startDate) continue;
    const endDate = parseIcsDateValue(endMatch ? endMatch[1] : match[1]);
    const summaryLine = (section.match(/SUMMARY(?:;[^\r\n]*)?:([^\r\n]+)/i) || [])[1];
    const summary = summaryLine ? summaryLine.replace(/\\,|\\;/g, c => c === '\\,' ? ',' : ';').replace(/\\n/g, ' ').trim() : 'Holiday';
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${(endDate || startDate)}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) continue;
    valid.push({
      id: `${startDate}-${summary}`,
      name: summary || 'Holiday',
      startDate,
      endDate: endDate || startDate,
      selected: true,
      color: '#ef4444',
    });
  }
  const yearStart = `${gridYear}-01-01`;
  const yearEnd = `${gridYear}-12-31`;
  return valid.filter(item => item.startDate <= yearEnd && item.endDate >= yearStart).map(item => ({
    ...item,
    endDate: item.endDate < item.startDate ? item.startDate : item.endDate,
  }));
}
async function handleHolidayImportFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    importedHolidayEvents = parseHolidayIcsFile(text);
    renderHolidayImportModal();
  } catch (err) {
    console.warn('Holiday ICS import failed:', err);
    importedHolidayEvents = [];
    renderHolidayImportModal('No supported holiday events were found in the selected file.');
  }
  event.target.value = '';
}
function renderHolidayImportModal(message = '') {
  const list = document.getElementById('holiday-import-list');
  const modal = document.getElementById('holiday-import-modal');
  if (!list || !modal) return;
  if (!importedHolidayEvents.length) {
    list.innerHTML = message ? `<div class="muted text-sm">${esc(message)}</div>` : '<div class="muted text-sm">No holiday events found yet. Select an .ics file to review holiday entries.</div>';
    return;
  }
  list.innerHTML = importedHolidayEvents.map((item, index) => `
    <label style="display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface)">
      <input type="checkbox" ${item.selected ? 'checked' : ''} onchange="importedHolidayEvents[${index}].selected = this.checked; renderHolidayImportModal();">
      <span style="flex:1">
        <span style="display:block;font-weight:600">${esc(item.name)}</span>
        <span class="muted text-sm">${esc(item.startDate)}${item.startDate !== item.endDate ? ` → ${esc(item.endDate)}` : ''}</span>
      </span>
    </label>
  `).join('');
}
function openHolidayImportModal() {
  const modal = document.getElementById('holiday-import-modal');
  if (!modal) return;
  importedHolidayEvents = [];
  renderHolidayImportModal();
  modal.classList.add('open');
}
function closeHolidayAddMenu() {
  const menu = document.getElementById('holiday-add-menu');
  if (menu) menu.classList.remove('open');
  const popover = document.getElementById('holiday-add-popover');
  if (!popover) return;
  popover.classList.remove('open');
  popover.style.left = '';
  popover.style.top = '';
}
function positionHolidayAddMenu(trigger, popover) {
  if (!trigger || !popover) return;
  const rect = trigger.getBoundingClientRect();
  const margin = 8;
  const menuWidth = Math.max(214, popover.offsetWidth || 214);
  let left = rect.right - menuWidth;
  let top = rect.bottom + 6;
  left = Math.max(margin, Math.min(left, window.innerWidth - menuWidth - margin));
  const menuHeight = popover.offsetHeight || 80;
  if (top + menuHeight > window.innerHeight - margin) top = Math.max(margin, rect.top - menuHeight - 6);
  popover.style.left = `${Math.round(left)}px`;
  popover.style.top = `${Math.round(top)}px`;
}
function toggleHolidayAddMenu(event) {
  event.stopPropagation();
  const menu = document.getElementById('holiday-add-menu');
  const popover = document.getElementById('holiday-add-popover');
  const trigger = menu ? menu.querySelector('button.icon-btn') : null;
  if (!menu || !popover || !trigger) return;
  const nextOpen = !popover.classList.contains('open');
  closeHolidayAddMenu();
  if (nextOpen) {
    menu.classList.add('open');
    popover.classList.add('open');
    positionHolidayAddMenu(trigger, popover);
  }
}
function holidayPopoverContains(target) {
  const popover = document.getElementById('holiday-add-popover');
  return !!(popover && popover.contains(target));
}
function holidayTriggerContains(target) {
  const menu = document.getElementById('holiday-add-menu');
  return !!(menu && menu.contains(target));
}
window.addEventListener('resize', () => {
  if (currentPage === 'grid') renderGridBody(scheduleDays(), todayStr());
  const popover = document.getElementById('holiday-add-popover');
  if (!popover || !popover.classList.contains('open')) return;
  const trigger = document.querySelector('#holiday-add-menu button.icon-btn');
  if (trigger) {
    positionHolidayAddMenu(trigger, popover);
  } else {
    closeHolidayAddMenu();
  }
});
document.addEventListener('toggle', event => {
  const details = event.target;
  if (!(details instanceof HTMLDetailsElement) || !details.matches('.hierarchy-color-panel details[data-color-group]')) return;
  if (details.open) openPersonnelColorGroups.add(details.dataset.colorGroup);
  else openPersonnelColorGroups.delete(details.dataset.colorGroup);
}, true);
window.addEventListener('scroll', () => {
  const popover = document.getElementById('holiday-add-popover');
  if (!popover || !popover.classList.contains('open')) return;
  const trigger = document.querySelector('#holiday-add-menu button.icon-btn');
  if (trigger) {
    positionHolidayAddMenu(trigger, popover);
  } else {
    closeHolidayAddMenu();
  }
}, true);
function openHolidayAddAction(action) {
  closeHolidayAddMenu();
  if (action === 'import') openHolidayImportModal();
  else openHolidayModal();
}
function closeHolidayImportModal() {
  const modal = document.getElementById('holiday-import-modal');
  if (modal) modal.classList.remove('open');
}
function setHolidayImportSelection(mode) {
  if (!importedHolidayEvents.length) return;
  if (mode === 'all') importedHolidayEvents.forEach(item => item.selected = true);
  else if (mode === 'future') importedHolidayEvents.forEach(item => item.selected = item.startDate >= todayStr());
  else importedHolidayEvents.forEach(item => item.selected = false);
  renderHolidayImportModal();
}
async function confirmHolidayImport() {
  if (!importedHolidayEvents.length) return;
  const selected = importedHolidayEvents.filter(item => item.selected);
  await mutateState('confirmHolidayImport', () => {
    const existingMap = new Map();
    appSettings.holidays.forEach((holiday, index) => {
      const key = `${holiday.startDate}|${holiday.endDate}|${holiday.name || 'Holiday'}`;
      if (!existingMap.has(key)) existingMap.set(key, index);
    });
    for (const item of selected) {
      const key = `${item.startDate}|${item.endDate}|${item.name}`;
      const matchIndex = existingMap.get(key);
      const holiday = { name: item.name, startDate: item.startDate, endDate: item.endDate, nonWorking: true, color: item.color || '#ef4444' };
      if (matchIndex !== undefined) appSettings.holidays[matchIndex] = { ...appSettings.holidays[matchIndex], ...holiday };
      else appSettings.holidays.push(holiday);
    }
    appSettings.holidays.sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name));
    persistSettings();
  });
  closeHolidayImportModal();
  renderPage();
}
async function saveSettings() {
  const lockToggle = document.getElementById('set-billable-work-lock-enabled');
  const billableWorkLockEnabled = unlockedBossView()
    ? lockToggle?.checked !== false
    : appSettings.billableWorkLockEnabled !== false;
  const name = document.getElementById('set-app-name').value.trim();
  const showWorkwheelCellMarkers = document.getElementById('set-workwheel-cell-markers')?.checked === true;
  const showMeetingCellMarkers = document.getElementById('set-meeting-cell-markers')?.checked === true;
  const meetingLookaheadDays = [3, 7, 14, 30].includes(Number(document.getElementById('set-meeting-lookahead-days')?.value)) ? Number(document.getElementById('set-meeting-lookahead-days').value) : 14;
  const securityLabel = normalizeSecurityLabel({
    enabled: document.getElementById('set-security-label-enabled')?.checked === true,
    text: document.getElementById('set-security-label-text')?.value || '',
    color: document.getElementById('set-security-label-color')?.value || '#16a34a',
  });
  const workwheelEnabled = document.getElementById('set-workwheel-enabled')?.checked === true;
  const dutyPlannerEnabled = document.getElementById('set-duty-planner-enabled')?.checked === true;
  const scheduleSettingsOpen = document.getElementById('schedule-settings-modal')?.classList.contains('open') === true;
  const gridSettings = scheduleSettingsOpen ? {
    coreWorkdayRange: normalizeCoreWorkdayRange(document.getElementById('set-core-time')?.value, appSettings.coreWorkdayRange),
    jumpToTodayOnGridChange: document.getElementById('set-jump-to-today')?.checked === true,
    autoActivityPageOnHorizontalScroll: document.getElementById('set-auto-activity-page-scroll')?.checked === true,
    showLevelRankInSchedule: document.getElementById('set-show-level-rank')?.checked === true,
    planningHorizonDays: Math.max(0, Math.min(365, Math.round(Number(document.getElementById('set-planning-horizon-days')?.value) || 0))),
    planningHorizonColor: normalizeHexColor(document.getElementById('set-planning-horizon-color')?.value, appSettings.planningHorizonColor),
    showBillableLockIndicator: document.getElementById('set-billable-lock-indicator')?.checked === true,
  } : null;
  const workwheelUpcomingDays = Math.max(1, Math.min(365, Math.round(Number(document.getElementById('set-workwheel-upcoming-days')?.value) || 14)));

  await mutateState('saveSettings', () => {
    if (name) appSettings.appName = name;
    appSettings.showWorkwheelCellMarkers = showWorkwheelCellMarkers;
    appSettings.showMeetingCellMarkers = showMeetingCellMarkers;
    appSettings.meetingLookaheadDays = meetingLookaheadDays;
    appSettings.billableWorkLockEnabled = billableWorkLockEnabled;
    appSettings.securityLabel = securityLabel;
    if (gridSettings) {
      Object.assign(appSettings, gridSettings);
      appSettings.coreHoursPerDay = timeRangeHours(appSettings.coreWorkdayRange) || 7.5;
    }
    appSettings.workwheelEnabled = workwheelEnabled;
    appSettings.dutyPlannerEnabled = dutyPlannerEnabled;
    appSettings.workwheelUpcomingDays = workwheelUpcomingDays;
    persistSettings();
  });
  applyAppName();
  updateWorkwheelNavigation();
  updateDutyPlannerNavigation();
  if (!appSettings.dutyPlannerEnabled && currentPage === 'duty-planner') currentPage = 'grid';
  updateSaveButton();
  updateSbStatus();
  closeModal('settings-modal');
  renderPage();
}

function canUseFileSystemSave() {
  return typeof window.showSaveFilePicker === 'function';
}
async function plannerHandlesReferToSameFile(left, right) {
  if (!left || !right) return false;
  if (left === right) return true;
  if (typeof left.isSameEntry === 'function') {
    try { return await left.isSameEntry(right); } catch (error) { return false; }
  }
  return false;
}

function isDownloadFallbackResult(value) {
  return typeof value === 'string' && value.toLowerCase().includes('.json');
}

function openLocalBackupHandleDb() {
  if (!window.indexedDB) return Promise.resolve(null);
  return new Promise(resolve => {
    try {
      const request = window.indexedDB.open(LOCAL_BACKUP_HANDLE_DB, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(LOCAL_BACKUP_HANDLE_STORE)) db.createObjectStore(LOCAL_BACKUP_HANDLE_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch (err) {
      resolve(null);
    }
  });
}

async function storeLocalBackupHandle(handle) {
  localBackupFileHandle = handle || null;
  activeFileName = handle?.name || activeFileName;
  setRemoteUpdateSource(localBackupFileHandle ? 'file-handle' : 'none');
  const db = await openLocalBackupHandleDb();
  if (!db) return;
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(LOCAL_BACKUP_HANDLE_STORE, 'readwrite');
      tx.objectStore(LOCAL_BACKUP_HANDLE_STORE).put(handle || null, LOCAL_BACKUP_HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to store file handle'));
      tx.onabort = () => reject(tx.error || new Error('Failed to store file handle'));
    });
  } catch (err) {
    console.warn('Could not store local backup file handle:', err.message);
  } finally {
    db.close();
  }
}

async function storePlannerDirectoryHandle(handle) {
  localPlannerDirectoryHandle = handle || null;
  const db = await openLocalBackupHandleDb();
  if (!db) return;
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(LOCAL_BACKUP_HANDLE_STORE, 'readwrite');
      tx.objectStore(LOCAL_BACKUP_HANDLE_STORE).put(handle || null, LOCAL_PLANNER_DIRECTORY_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to store planner directory handle'));
      tx.onabort = () => reject(tx.error || new Error('Failed to store planner directory handle'));
    });
  } catch (err) {
    console.warn('Could not store planner directory handle:', err.message);
  } finally {
    db.close();
  }
}

async function clearStoredPlannerDirectoryHandle() {
  localPlannerDirectoryHandle = null;
  const db = await openLocalBackupHandleDb();
  if (!db) return;
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(LOCAL_BACKUP_HANDLE_STORE, 'readwrite');
      tx.objectStore(LOCAL_BACKUP_HANDLE_STORE).delete(LOCAL_PLANNER_DIRECTORY_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to clear planner directory handle'));
      tx.onabort = () => reject(tx.error || new Error('Failed to clear planner directory handle'));
    });
  } catch (err) {
    console.warn('Could not clear planner directory handle:', err.message);
  } finally {
    db.close();
  }
}

async function clearStoredLocalBackupHandle() {
  localBackupFileHandle = null;
  setRemoteUpdateSource('none');
  const db = await openLocalBackupHandleDb();
  if (!db) return;
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(LOCAL_BACKUP_HANDLE_STORE, 'readwrite');
      tx.objectStore(LOCAL_BACKUP_HANDLE_STORE).delete(LOCAL_BACKUP_HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to clear file handle'));
      tx.onabort = () => reject(tx.error || new Error('Failed to clear file handle'));
    });
  } catch (err) {
    console.warn('Could not clear local backup file handle:', err.message);
  } finally {
    db.close();
  }
}

async function loadStoredLocalBackupHandle() {
  if (localBackupFileHandle) return localBackupFileHandle;
  const db = await openLocalBackupHandleDb();
  if (!db) return null;
  try {
    const handle = await new Promise(resolve => {
      const tx = db.transaction(LOCAL_BACKUP_HANDLE_STORE, 'readonly');
      const req = tx.objectStore(LOCAL_BACKUP_HANDLE_STORE).get(LOCAL_BACKUP_HANDLE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    localBackupFileHandle = handle || null;
    return localBackupFileHandle;
  } finally {
    db.close();
  }
}

async function loadStoredPlannerDirectoryHandle() {
  if (localPlannerDirectoryHandle) return localPlannerDirectoryHandle;
  const db = await openLocalBackupHandleDb();
  if (!db) return null;
  try {
    const handle = await new Promise(resolve => {
      const tx = db.transaction(LOCAL_BACKUP_HANDLE_STORE, 'readonly');
      const req = tx.objectStore(LOCAL_BACKUP_HANDLE_STORE).get(LOCAL_PLANNER_DIRECTORY_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    localPlannerDirectoryHandle = handle || null;
    return localPlannerDirectoryHandle;
  } finally {
    db.close();
  }
}

async function ensureLocalBackupPermission(handle) {
  if (!handle) return false;
  if (typeof handle.queryPermission !== 'function') return true;
  let permission = await handle.queryPermission({ mode: 'readwrite' });
  if (permission !== 'granted' && typeof handle.requestPermission === 'function') {
    permission = await handle.requestPermission({ mode: 'readwrite' });
  }
  return permission === 'granted';
}

async function capturePlannerDirectoryHandle(fileHandle) {
  if (!fileHandle || typeof window.showDirectoryPicker !== 'function') return null;
  const storedDirectoryHandle = await loadStoredPlannerDirectoryHandle();
  if (storedDirectoryHandle && typeof storedDirectoryHandle.resolve === 'function') {
    try {
      const relativePath = await storedDirectoryHandle.resolve(fileHandle);
      if (Array.isArray(relativePath) && relativePath.length === 1) return storedDirectoryHandle;
    } catch (err) {
      console.warn('Stored planner directory handle no longer matches the selected file:', err?.message || err);
    }
  }
  try {
    const directoryHandle = await window.showDirectoryPicker({ id: 'team-manager-json-directory', mode: 'readwrite', startIn: fileHandle });
    if (typeof directoryHandle?.resolve === 'function') {
      const relativePath = await directoryHandle.resolve(fileHandle);
      if (!Array.isArray(relativePath) || relativePath.length !== 1) return null;
    }
    await storePlannerDirectoryHandle(directoryHandle);
    return directoryHandle;
  } catch (err) {
    if (err?.name !== 'AbortError') console.warn('Could not capture planner directory for backups:', err?.message || err);
    return null;
  }
}

function showToast(message, duration = 5000, action = null) {
  let el = document.getElementById('app-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'app-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.innerHTML = '';
  const text = document.createElement('span');
  text.className = 'toast-message';
  text.textContent = message;
  el.appendChild(text);
  if (action && action.label && typeof action.onClick === 'function') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toast-action';
    button.textContent = action.label;
    button.onclick = () => {
      el.classList.remove('show');
      el.classList.remove('interactive');
      Promise.resolve(action.onClick()).catch(err => console.warn('Toast action failed:', err?.message || err));
    };
    el.appendChild(button);
    el.classList.add('interactive');
  } else {
    el.classList.remove('interactive');
  }
  el.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.classList.remove('show');
    el.classList.remove('interactive');
  }, duration);
}

function canPersistDefaultJsonFile() {
  return typeof window.showOpenFilePicker === 'function' && !!window.indexedDB;
}

function setRemoteUpdateSource(source) {
  remoteUpdateSource = source || 'none';
  if (remoteUpdateSource === 'none') stopRemoteUpdatePolling();
  else startRemoteUpdatePolling();
  if (remoteUpdateSource === 'none') setSyncStatusState('out-of-sync');
  else if (syncStatusState !== 'syncing') setSyncStatusState('updated');
  updateDefaultJsonStatus();
  updateSyncButton();
}

function updateDefaultJsonStatus() {
  const el = document.getElementById('default-json-status');
  if (!el) return;
  if (remoteUpdateSource === 'file-handle' && localBackupFileHandle?.name) {
    el.textContent = `Current data file: ${localBackupFileHandle.name}. External-change checks stay on for this file.`;
    return;
  }
  if (portableDefaultLoadIssue) {
    el.textContent = `${portableDefaultLoadIssue} Choose your data file to continue.`;
    return;
  }
  el.textContent = remoteUpdateSource === 'none'
    ? 'No active data file selected.'
    : 'Data file selected. External changes will sync in this session.';
}

function startRemoteUpdatePolling() {
  stopRemoteUpdatePolling();
  remoteUpdatePollTimer = setInterval(() => { checkForRemoteFileUpdate().catch(() => {}); }, AUTO_SYNC_INTERVAL_MS);
}
function stopRemoteUpdatePolling() {
  if (remoteUpdatePollTimer) clearInterval(remoteUpdatePollTimer);
  remoteUpdatePollTimer = null;
}
function applyRemotePlannerData(parsedDiskData) {
  pendingRemoteRefreshData = null;
  pendingRemoteRefreshSavedAt = null;
  loadFromData(parsedDiskData);
  applyTheme();
  applyAppName();
  renderPage();
  updateSbStatus();
}
// Detects a colleague's save while this tab is open; auto-syncs when enabled, keeps persistent out-of-sync status when disabled
async function checkForRemoteFileUpdate(options = {}) {
  const forced = options.force === true;
  if (remoteUpdateSource === 'none' || remoteUpdateCheckInFlight) return false;
  if (!forced && document.hidden) return false;
  if (!forced && document.querySelector('.modal-bg.open')) return false;
  remoteUpdateCheckInFlight = true;
  setSyncStatusState('syncing');
  updateSyncButton();
  try {
    let parsedDiskData = null;
    let parsedDiskSignature = null;
    if (remoteUpdateSource === 'file-handle') {
      if (!localBackupFileHandle) {
        setSyncStatusState('out-of-sync');
        return false;
      }
      if (typeof localBackupFileHandle.queryPermission === 'function') {
        const permission = await localBackupFileHandle.queryPermission({ mode: 'read' });
        if (permission !== 'granted') {
          setSyncStatusState('out-of-sync');
          return false;
        }
      }
      const diskFile = await localBackupFileHandle.getFile();
      const diskText = await diskFile.text();
      parsedDiskSignature = plannerFileSignature(diskText);
      if (!diskText || !diskText.trim()) {
        setSyncStatusState('out-of-sync');
        return false;
      }
      parsedDiskData = JSON.parse(diskText);
    } else if (remoteUpdateSource === 'portable-default') {
      parsedDiskData = await fetchPortableDefaultPlannerData();
    } else {
      return false;
    }
    if (remoteUpdateSource === 'file-handle' && parsedDiskSignature && lastLoadedFileHandle === localBackupFileHandle
      && (pendingRemoteSignatureNeedsCheck || (lastLoadedFileSignature && parsedDiskSignature !== lastLoadedFileSignature))) {
      pendingRemoteSignatureNeedsCheck = false;
      validatePlannerData(parsedDiskData);
      if (hasUnsavedChanges && baseSnapshot) {
        const baseMaps = baseSnapshot.plannerMaps || {};
        const mergedEntriesMap = mergePlannerMap(baseMaps.entriesMap, entriesMap, parsedDiskData.entriesMap);
        const mergedOvertimeMap = mergePlannerMap(baseMaps.overtimeMap, overtimeMap, parsedDiskData.overtimeMap);
        const mergedActivityShiftsMap = mergePlannerMap(baseMaps.activityShiftsMap, activityShiftsMap, parsedDiskData.activityShiftsMap);
        const mergedUnavailableMap = mergePlannerMap(baseMaps.unavailableMap, unavailableMap, parsedDiskData.unavailableMap);
        const mergedShiftRotationMap = mergePlannerMap(baseMaps.shiftRotationMap, shiftRotationMap, parsedDiskData.shiftRotationMap);
        const mergedCellNotesMap = mergePlannerMap(baseMaps.cellNotesMap, cellNotesMap, parsedDiskData.cellNotesMap);
        const mergedWorkScheduleChecksMap = mergePlannerMap(baseMaps.workScheduleChecksMap, workScheduleChecksMap, parsedDiskData.workScheduleChecksMap);
        let diskShiftRotationMap = mergedShiftRotationMap;
        const allocateId = makeIdAllocator(employees, parsedDiskData.employees, activities, parsedDiskData.activities);
        const employeeMerge = mergeEntityArray(baseSnapshot.employees, employees, parsedDiskData.employees, 'id', allocateId);
        const activityMerge = mergeEntityArray(baseSnapshot.activities, activities, parsedDiskData.activities, 'id', allocateId);
        diskShiftRotationMap = remapLeadingRelationIds(diskShiftRotationMap, employeeMerge.theirsIdRemap);
        const merged = {
          entriesMap: withoutNullMap(mergedEntriesMap),
          overtimeMap: withoutNullMap(mergedOvertimeMap),
          activityShiftsMap: withoutNullMap(mergedActivityShiftsMap),
          unavailableMap: withoutNullMap(mergedUnavailableMap),
          shiftRotationMap: withoutNullMap(diskShiftRotationMap),
          cellNotesMap: withoutNullMap(mergedCellNotesMap),
          workScheduleChecksMap: withoutNullMap(mergedWorkScheduleChecksMap),
          employees: employeeMerge.merged.sort((left, right) => left.name.localeCompare(right.name)),
          activities: activityMerge.merged.sort((left, right) => left.startDate.localeCompare(right.startDate)),
        };
        const changed = stableJson({ entriesMap, overtimeMap, activityShiftsMap, unavailableMap, shiftRotationMap, cellNotesMap, workScheduleChecksMap, employees, activities })
          !== stableJson(merged);
        entriesMap = merged.entriesMap;
        overtimeMap = merged.overtimeMap;
        activityShiftsMap = merged.activityShiftsMap;
        unavailableMap = merged.unavailableMap;
        shiftRotationMap = merged.shiftRotationMap;
        cellNotesMap = merged.cellNotesMap;
        workScheduleChecksMap = merged.workScheduleChecksMap;
        employees = merged.employees;
        activities = merged.activities;
        nextEmpId = Math.max(nextEmpId, ...employees.map(employee => employee.id || 0)) + 1;
        nextActId = Math.max(nextActId, ...activities.map(activity => activity.id || 0)) + 1;
        baseSnapshot = { employees: JSON.parse(JSON.stringify(parsedDiskData.employees)), activities: JSON.parse(JSON.stringify(parsedDiskData.activities || parsedDiskData.projects || [])), plannerMaps: plannerMapsFrom(parsedDiskData) };
        lastLoadedFileSignature = parsedDiskSignature;
        lastSyncTime = parsedDiskData.savedAt || lastSyncTime;
        pendingRemoteRefreshData = null;
        pendingRemoteRefreshSavedAt = null;
        if (changed) {
          markUnsaved();
          saveConflictRequiresManualSave = true;
          renderPage();
          setSyncStatusState('out-of-sync');
          showToast('The shared file changed while you were viewing it. Latest colleague changes are merged. Review them before saving.', 12000);
        } else {
          saveConflictRequiresManualSave = false;
          applyRemotePlannerData(parsedDiskData);
          lastLoadedFileHandle = localBackupFileHandle;
          lastLoadedFileSignature = parsedDiskSignature;
          baseSnapshot = { employees: JSON.parse(JSON.stringify(parsedDiskData.employees)), activities: JSON.parse(JSON.stringify(parsedDiskData.activities || parsedDiskData.projects || [])), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
          setSyncStatusState('updated');
          showToast('Colleague changes detected and loaded.', 8000);
        }
        return true;
      }
      if (hasUnsavedChanges) {
        if (!baseSnapshot) {
          pendingRemoteRefreshData = parsedDiskData;
          pendingRemoteRefreshSavedAt = parsedDiskData.savedAt || null;
          setSyncStatusState('out-of-sync');
          showToast('The shared file changed. Reload the latest data before saving.', 10000);
          return false;
        }
        const baseMaps = baseSnapshot.plannerMaps || {};
        const mergedEntriesMap = mergePlannerMap(baseMaps.entriesMap, entriesMap, parsedDiskData.entriesMap);
        const mergedOvertimeMap = mergePlannerMap(baseMaps.overtimeMap, overtimeMap, parsedDiskData.overtimeMap);
        const mergedActivityShiftsMap = mergePlannerMap(baseMaps.activityShiftsMap, activityShiftsMap, parsedDiskData.activityShiftsMap);
        const mergedUnavailableMap = mergePlannerMap(baseMaps.unavailableMap, unavailableMap, parsedDiskData.unavailableMap);
        const mergedCellNotesMap = mergePlannerMap(baseMaps.cellNotesMap, cellNotesMap, parsedDiskData.cellNotesMap);
        const mergedWorkScheduleChecksMap = mergePlannerMap(baseMaps.workScheduleChecksMap, workScheduleChecksMap, parsedDiskData.workScheduleChecksMap);
        let mergedShiftRotationMap = mergePlannerMap(baseMaps.shiftRotationMap, shiftRotationMap, parsedDiskData.shiftRotationMap);
        for (const map of [mergedEntriesMap, mergedOvertimeMap, mergedActivityShiftsMap, mergedUnavailableMap, mergedCellNotesMap, mergedWorkScheduleChecksMap, mergedShiftRotationMap]) {
          for (const key of Object.keys(map)) if (map[key] === null) delete map[key];
        }
        const allocateId = makeIdAllocator(employees, parsedDiskData.employees, activities, parsedDiskData.activities);
        const employeeMerge = mergeEntityArray(baseSnapshot.employees, employees, parsedDiskData.employees, 'id', allocateId);
        const activityMerge = mergeEntityArray(baseSnapshot.activities, activities, parsedDiskData.activities, 'id', allocateId);
        mergedShiftRotationMap = remapLeadingRelationIds(mergedShiftRotationMap, employeeMerge.theirsIdRemap);
        const merged = {
          entriesMap: withoutNullMap(mergedEntriesMap), overtimeMap: withoutNullMap(mergedOvertimeMap),
          activityShiftsMap: withoutNullMap(mergedActivityShiftsMap), unavailableMap: withoutNullMap(mergedUnavailableMap),
          shiftRotationMap: withoutNullMap(mergedShiftRotationMap), cellNotesMap: withoutNullMap(mergedCellNotesMap),
          workScheduleChecksMap: withoutNullMap(mergedWorkScheduleChecksMap),
          employees: employeeMerge.merged.sort((left, right) => left.name.localeCompare(right.name)),
          activities: activityMerge.merged.sort((left, right) => left.startDate.localeCompare(right.startDate)),
        };
        const changed = stableJson({ entriesMap, overtimeMap, activityShiftsMap, unavailableMap, shiftRotationMap, cellNotesMap, workScheduleChecksMap, employees, activities }) !== stableJson(merged);
        entriesMap = merged.entriesMap;
        overtimeMap = merged.overtimeMap;
        activityShiftsMap = merged.activityShiftsMap;
        unavailableMap = merged.unavailableMap;
        shiftRotationMap = merged.shiftRotationMap;
        cellNotesMap = merged.cellNotesMap;
        workScheduleChecksMap = merged.workScheduleChecksMap;
        employees = merged.employees;
        activities = merged.activities;
        nextEmpId = Math.max(nextEmpId, ...employees.map(employee => employee.id || 0)) + 1;
        nextActId = Math.max(nextActId, ...activities.map(activity => activity.id || 0)) + 1;
        lastSyncTime = parsedDiskData.savedAt || lastSyncTime;
        baseSnapshot = { employees: JSON.parse(JSON.stringify(parsedDiskData.employees)), activities: JSON.parse(JSON.stringify(parsedDiskData.activities || parsedDiskData.projects || [])), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
        lastLoadedFileSignature = parsedDiskSignature;
        pendingRemoteRefreshData = null;
        pendingRemoteRefreshSavedAt = null;
        if (changed) {
          markUnsaved();
          saveConflictRequiresManualSave = true;
          renderPage();
          setSyncStatusState('out-of-sync');
          showToast('Shared data changed. Your edits and colleague changes are merged; review before saving.', 12000);
        } else {
          saveConflictRequiresManualSave = false;
          applyRemotePlannerData(parsedDiskData);
          lastLoadedFileHandle = localBackupFileHandle;
          lastLoadedFileSignature = parsedDiskSignature;
          baseSnapshot = { employees: JSON.parse(JSON.stringify(parsedDiskData.employees)), activities: JSON.parse(JSON.stringify(parsedDiskData.activities || parsedDiskData.projects || [])), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
          setSyncStatusState('updated');
        }
        return true;
      }
      applyRemotePlannerData(parsedDiskData);
      lastLoadedFileHandle = localBackupFileHandle;
      lastLoadedFileSignature = parsedDiskSignature;
      baseSnapshot = { employees: JSON.parse(JSON.stringify(parsedDiskData.employees)), activities: JSON.parse(JSON.stringify(parsedDiskData.activities || parsedDiskData.projects || [])), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
      setSyncStatusState('updated');
      showToast('Colleague changes detected and loaded.', 8000);
      return true;
    }
    if (!parsedDiskData.savedAt || !lastSyncTime || !(parsedDiskData.savedAt > lastSyncTime)) {
      setSyncStatusState('updated');
      return false;
    }
    validatePlannerData(parsedDiskData);
    if (!forced && pendingRemoteRefreshSavedAt && pendingRemoteRefreshSavedAt === parsedDiskData.savedAt) {
      setSyncStatusState(appSettings.autoSyncEnabled === false ? 'out-of-sync' : 'updated');
      return false;
    }
    if (!hasUnsavedChanges) {
      if (appSettings.autoSyncEnabled === false && !forced) {
        pendingRemoteRefreshData = parsedDiskData;
        pendingRemoteRefreshSavedAt = parsedDiskData.savedAt;
        setSyncStatusState('out-of-sync');
        showToast('Colleague changes detected in the JSON file.', 12000, {
          label: 'Apply',
          onClick: refreshPendingRemoteData
        });
        return false;
      }
      applyRemotePlannerData(parsedDiskData);
      setSyncStatusState('updated');
      showToast('Colleague changes detected and loaded.', 8000, {
        label: 'Dismiss',
        onClick: () => {}
      });
      return true;
    }
    if (appSettings.autoSyncEnabled === false && !forced) {
      pendingRemoteRefreshData = parsedDiskData;
      pendingRemoteRefreshSavedAt = parsedDiskData.savedAt;
      setSyncStatusState('out-of-sync');
      return false;
    }
    pendingRemoteRefreshData = null;
    pendingRemoteRefreshSavedAt = null;
    const baseMaps = baseSnapshot?.plannerMaps || {};
    const mergedEntriesMap = mergePlannerMap(baseMaps.entriesMap, entriesMap, parsedDiskData.entriesMap);
    const mergedOvertimeMap = mergePlannerMap(baseMaps.overtimeMap, overtimeMap, parsedDiskData.overtimeMap);
    const mergedActivityShiftsMap = mergePlannerMap(baseMaps.activityShiftsMap, activityShiftsMap, parsedDiskData.activityShiftsMap);
    const mergedUnavailableMap = mergePlannerMap(baseMaps.unavailableMap, unavailableMap, parsedDiskData.unavailableMap);
    const mergedShiftRotationMap = mergePlannerMap(baseMaps.shiftRotationMap, shiftRotationMap, parsedDiskData.shiftRotationMap);
    const mergedCellNotesMap = mergePlannerMap(baseMaps.cellNotesMap, cellNotesMap, parsedDiskData.cellNotesMap);
    const mergedWorkScheduleChecksMap = mergePlannerMap(baseMaps.workScheduleChecksMap, workScheduleChecksMap, parsedDiskData.workScheduleChecksMap);

    const allocateId = makeIdAllocator(employees, parsedDiskData.employees, activities, parsedDiskData.activities);
    const employeeMerge = mergeEntityArray(baseSnapshot?.employees, employees, parsedDiskData.employees, 'id', allocateId);
    const activityMerge = mergeEntityArray(baseSnapshot?.activities, activities, parsedDiskData.activities, 'id', allocateId);
    const remappedShiftRotationMap = remapLeadingRelationIds(mergedShiftRotationMap, employeeMerge.theirsIdRemap);

    for (const map of [mergedEntriesMap, mergedOvertimeMap, mergedActivityShiftsMap, mergedUnavailableMap, mergedShiftRotationMap, mergedCellNotesMap, mergedWorkScheduleChecksMap]) {
      for (const key of Object.keys(map)) if (map[key] === null) delete map[key];
    }
    const before = stableJson({ entriesMap: isObjectMap(entriesMap), overtimeMap: isObjectMap(overtimeMap), activityShiftsMap: isObjectMap(activityShiftsMap), unavailableMap: isObjectMap(unavailableMap), shiftRotationMap: isObjectMap(shiftRotationMap), cellNotesMap: isObjectMap(cellNotesMap), workScheduleChecksMap: isObjectMap(workScheduleChecksMap), employees, activities });
    const after = stableJson({ entriesMap: mergedEntriesMap, overtimeMap: mergedOvertimeMap, activityShiftsMap: mergedActivityShiftsMap, unavailableMap: mergedUnavailableMap, shiftRotationMap: remappedShiftRotationMap, cellNotesMap: mergedCellNotesMap, workScheduleChecksMap: mergedWorkScheduleChecksMap, employees: employeeMerge.merged, activities: activityMerge.merged });
    if (before === after) {
      lastSyncTime = parsedDiskData.savedAt;
      setSyncStatusState('updated');
      return false;
    }

    entriesMap = mergedEntriesMap;
    overtimeMap = mergedOvertimeMap;
    activityShiftsMap = mergedActivityShiftsMap;
    unavailableMap = mergedUnavailableMap;
    shiftRotationMap = remappedShiftRotationMap;
    cellNotesMap = mergedCellNotesMap;
    workScheduleChecksMap = mergedWorkScheduleChecksMap;
    employees = employeeMerge.merged.sort((a, b) => a.name.localeCompare(b.name));
    activities = activityMerge.merged.sort((a, b) => a.startDate.localeCompare(b.startDate));
    nextEmpId = Math.max(nextEmpId, ...employees.map(e => e.id || 0)) + 1;
    nextActId = Math.max(nextActId, ...activities.map(a => a.id || 0)) + 1;
    lastSyncTime = parsedDiskData.savedAt;
    baseSnapshot = { employees: JSON.parse(JSON.stringify(employees)), activities: JSON.parse(JSON.stringify(activities)), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
    lastLoadedFileSignature = parsedDiskSignature || lastLoadedFileSignature;
    renderPage();
    const conflicts = [...employeeMerge.conflicts, ...activityMerge.conflicts];
    const conflictNote = conflicts.length ? ` ${conflicts.length} record(s) had conflicting edits — yours were kept.` : '';
    showToast(`Colleague updates were merged into your unsaved work.${conflictNote} Save when ready.`, 8000);
    setSyncStatusState('updated');
    return true;
  } catch (err) {
    setSyncStatusState('out-of-sync');
    if (!['NotFoundError', 'AbortError'].includes(err?.name)) {
      console.warn('Remote update check failed:', err?.message);
      showToast('Sync failed. The data file may be out of sync.', 7000);
    }
    return false;
  } finally {
    remoteUpdateCheckInFlight = false;
    updateSyncButton();
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForRemoteFileUpdate(); });

function refreshPendingRemoteData() {
  if (!pendingRemoteRefreshData) return;
  const pendingData = pendingRemoteRefreshData;
  applyRemotePlannerData(pendingData);
  if (remoteUpdateSource === 'file-handle' && localBackupFileHandle) {
    lastLoadedFileHandle = localBackupFileHandle;
    lastLoadedFileSignature = null;
    saveConflictRequiresManualSave = true;
    pendingRemoteSignatureNeedsCheck = true;
  }
  setSyncStatusState('updated');
  showToast('Updated to the latest JSON file changes.');
}

async function syncNow() {
  if (startupFileSelectionRequired) return;
  if (remoteUpdateSource === 'none') {
    showToast('No active planner file is connected. Open a planner file to sync it.', 6000);
    return;
  }
  await checkForRemoteFileUpdate({ force: true });
}

async function requestLocalBackupHandle(suggestedName = '', options = {}) {
  const pickerOptions = {
    id: options.newFile ? 'team-manager-new-year-json-file' : 'team-manager-json-file',
    suggestedName: suggestedName || activeFileName || `${new Date().getFullYear()}.json`,
    types: [{
      description: 'JSON backup',
      accept: { 'application/json': ['.json'] },
    }],
  };
  const handle = await window.showSaveFilePicker(pickerOptions);
  await storeLocalBackupHandle(handle);
  saveConflictRequiresManualSave = false;
  return handle;
}

function openJsonFilePicker() {
  return window.showOpenFilePicker({
    id: 'team-manager-json-file',
    multiple: false,
    mode: 'readwrite',
    types: [{ description: 'Team Manager JSON', accept: { 'application/json': ['.json'] } }],
  });
}

function openJsonFileInput(options = {}) {
  const input = document.getElementById('import-json-file');
  if (!input) {
    alert('Could not open a JSON file chooser in this browser.');
    return false;
  }
  input.dataset.requiredOpen = options.required ? 'true' : 'false';
  input.click();
  return false;
}

async function importDataWithPicker(options = {}) {
  let handles;
  try {
    handles = await openJsonFilePicker();
  } catch (err) {
    if (err?.name === 'AbortError') return false;
    const firstFallback = !preferBrowserJsonFileInput;
    preferBrowserJsonFileInput = true;
    console.error('Native JSON picker failed:', err);
    if (firstFallback) showToast('Could not open the native JSON picker. Using the browser file chooser instead.', 7000);
    return openJsonFileInput(options);
  }
  const handle = Array.isArray(handles) ? handles[0] : null;
  if (!handle) return false;
  preferBrowserJsonFileInput = false;
  try {
    const file = await handle.getFile();
    await loadDataFile(file, handle);
    if (options.required && startupFileSelectionRequired) completeStartupFileSelection();
    document.querySelectorAll('.modal-bg.open').forEach(modal => closeModal(modal.id));
    if (!options.required) showToast(`Opened JSON: ${handle.name}.`, 5000);
    return true;
  } catch (err) {
    if (err?.name === 'AbortError') return false;
    preferBrowserJsonFileInput = true;
    showToast('That file handle is no longer available. Choose the JSON file again.', 7000);
    return openJsonFileInput(options);
  }
}

function isObjectMap(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
function mergePlannerValue(base, local, disk) {
  const equal = (left, right) => stableJson(left) === stableJson(right);
  if (equal(local, base)) return disk;
  if (equal(disk, base) || equal(local, disk)) return local;
  if (base && local && disk && [base, local, disk].every(value => typeof value === 'object' && !Array.isArray(value))) {
    const merged = {};
    for (const key of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(disk)])) {
      const value = mergePlannerValue(base[key], local[key], disk[key]);
      if (value !== undefined) merged[key] = value;
    }
    return merged;
  }
  return local;
}
function mergePlannerMap(baseValue, localValue, diskValue) {
  const base = isObjectMap(baseValue);
  const local = isObjectMap(localValue);
  const disk = isObjectMap(diskValue);
  const merged = {};
  for (const key of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(disk)])) {
    const value = mergePlannerValue(base[key], local[key], disk[key]);
    if (value !== undefined) merged[key] = value;
  }
  return merged;
}
function plannerMapsFrom(data) {
  return Object.fromEntries(['entriesMap', 'overtimeMap', 'activityShiftsMap', 'unavailableMap', 'shiftRotationMap', 'cellNotesMap', 'workScheduleChecksMap']
    .map(key => [key, JSON.parse(JSON.stringify(isObjectMap(data?.[key])))]));
}
function withoutNullMap(value) {
  return Object.fromEntries(Object.entries(isObjectMap(value)).filter(([, entry]) => entry !== null));
}

function plannerFileSignature(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${text.length}:${hash >>> 0}`;
}

function stableJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`;
}

function entityMapById(list, idKey) {
  const map = {};
  for (const item of list || []) map[item[idKey]] = item;
  return map;
}
function makeIdAllocator(...lists) {
  let max = 0;
  for (const list of lists) for (const item of list || []) if (Number.isFinite(item?.id) && item.id > max) max = item.id;
  return () => ++max;
}
// 3-way merge (base = last synced, mine = in-memory, theirs = on disk) so unrelated concurrent edits/deletes/adds all survive
function mergeEntityArray(base, mine, theirs, idKey, allocateId) {
  const baseById = entityMapById(base, idKey), mineById = entityMapById(mine, idKey), theirsById = entityMapById(theirs, idKey);
  const ids = [...new Set([...Object.keys(mineById), ...Object.keys(theirsById)])];
  const merged = [];
  const conflicts = [];
  const theirsIdRemap = {};
  for (const id of ids) {
    const b = baseById[id], m = mineById[id], t = theirsById[id];
    const label = (m || t)?.name || (m || t)?.label || String(id);
    if (!b) {
      if (m && t && stableJson(m) !== stableJson(t)) {
        const newId = allocateId();
        merged.push(m, { ...t, [idKey]: newId });
        theirsIdRemap[id] = newId;
        conflicts.push({ label, type: 'duplicate-id', detail: `A colleague also added a new record with the same id; it was kept and reassigned id ${newId}.` });
      } else {
        merged.push(m || t);
      }
      continue;
    }
    const bJson = stableJson(b);
    const mChanged = m ? stableJson(m) !== bJson : null;
    const tChanged = t ? stableJson(t) !== bJson : null;
    if (m && t) {
      if (stableJson(m) === stableJson(t)) { merged.push(m); continue; }
      if (!mChanged) { merged.push(t); continue; }
      if (!tChanged) { merged.push(m); continue; }
      merged.push(m);
      conflicts.push({ label, type: 'edit-conflict', detail: 'Both you and a colleague edited this; your version was kept.' });
      continue;
    }
    if (!m) { if (tChanged) { merged.push(t); conflicts.push({ label, type: 'delete-edit', detail: 'You deleted this, but a colleague edited it; their edit was kept.' }); } continue; }
    if (!t) { if (mChanged) { merged.push(m); conflicts.push({ label, type: 'edit-delete', detail: 'A colleague deleted this, but you edited it; your edit was kept.' }); } continue; }
  }
  return { merged, conflicts, theirsIdRemap };
}
function remapLeadingRelationIds(map, idRemap) {
  if (!idRemap || !Object.keys(idRemap).length) return map;
  return Object.fromEntries(Object.entries(map).map(([key, value]) => {
    const separator = key.indexOf('_');
    if (separator < 1) return [key, value];
    const oldId = key.slice(0, separator);
    return [`${idRemap[oldId] || oldId}${key.slice(separator)}`, value];
  }));
}

function validatedPlannerPayload(payloadData) {
  validatePlannerData(payloadData);
  const payload = JSON.stringify(payloadData, null, 2);
  if (!payload.trim()) throw new Error('Refusing to save an empty planner file.');
  const parsed = JSON.parse(payload);
  validatePlannerData(parsed);
  return payload;
}
async function replacePlannerFileContents(handle, payload) {
  const blob = new Blob([payload], { type: 'application/json' });
  const writable = await handle.createWritable({ keepExistingData: true });
  try {
    await writable.write({ type: 'write', position: 0, data: blob });
    await writable.write({ type: 'truncate', size: blob.size });
    await writable.close();
  } catch (err) {
    try { await writable.abort(); } catch (abortErr) { }
    throw err;
  }
}
async function verifyPlannerFileContents(handle, expectedPayload) {
  const savedFile = await handle.getFile();
  const savedText = await savedFile.text();
  if (!savedText.trim()) throw new Error('Save verification failed: the planner file is empty.');
  const parsed = JSON.parse(savedText);
  validatePlannerData(parsed);
  if (savedText !== expectedPayload) throw new Error('Save verification failed: the planner file does not match the data written.');
}
async function preserveLastKnownGoodPlanner(handle, originalText) {
  if (!originalText?.trim()) return false;
  const originalData = JSON.parse(originalText);
  validatePlannerData(originalData);
  const directoryHandle = await loadStoredPlannerDirectoryHandle();
  if (!directoryHandle || typeof directoryHandle.getDirectoryHandle !== 'function') return false;
  if (typeof directoryHandle.queryPermission === 'function') {
    const permission = await directoryHandle.queryPermission({ mode: 'readwrite' });
    if (permission !== 'granted') return false;
  }
  if (typeof directoryHandle.resolve === 'function') {
    const relativePath = await directoryHandle.resolve(handle);
    if (!Array.isArray(relativePath) || relativePath.length !== 1) return false;
  }
  const backupsDirectory = await directoryHandle.getDirectoryHandle('backups', { create: true });
  const safeName = String(handle.name || 'planner.json').replace(/[^A-Za-z0-9._-]/g, '_');
  const backupHandle = await backupsDirectory.getFileHandle(`last-known-good-${safeName}`, { create: true });
  await replacePlannerFileContents(backupHandle, originalText);
  await verifyPlannerFileContents(backupHandle, originalText);
  return true;
}

async function writeLocalBackupFile(handle) {
  if (saveConflictRequiresManualSave && !manualSaveInProgress) {
    throw new Error('The shared file changed since it was opened. Review the merged updates and use Save Changes to write again.');
  }
  const localSnapshot = snapshotData();
  let mergedWithDisk = false;
  let entityConflicts = [];
  let originalText = '';
  let originalSignature = null;
  let writeStarted = false;
  let preserveExternalChanges = manualSaveInProgress && saveConflictRequiresManualSave && lastLoadedFileHandle === handle;
  try {
    const diskFile = await handle.getFile();
    const diskText = await diskFile.text();
    originalText = diskText;
    originalSignature = plannerFileSignature(diskText);
    if (diskText && diskText.trim()) {
      const parsedDiskData = JSON.parse(diskText);
      validatePlannerData(parsedDiskData);
      const diskSignature = plannerFileSignature(diskText);
      const externalFileChanged = !preserveExternalChanges && lastLoadedFileHandle === handle && lastLoadedFileSignature && diskSignature !== lastLoadedFileSignature;
      if (externalFileChanged && !hasUnsavedChanges && !saveConflictRequiresManualSave) {
        applyRemotePlannerData(parsedDiskData);
        lastLoadedFileHandle = handle;
        lastLoadedFileSignature = diskSignature;
        lastSyncTime = parsedDiskData.savedAt || lastSyncTime;
        const savedText = await handle.getFile().then(file => file.text());
        lastLoadedFileSignature = plannerFileSignature(savedText);
        baseSnapshot = { employees: JSON.parse(JSON.stringify(parsedDiskData.employees)), activities: JSON.parse(JSON.stringify(parsedDiskData.activities || parsedDiskData.projects || [])), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
        return;
      }
      if (externalFileChanged) {
        if (!baseSnapshot) {
          saveConflictRequiresManualSave = true;
          throw new Error('The shared file changed since it was opened. Reload the latest file before saving.');
        }
        const baseMaps = baseSnapshot.plannerMaps || {};
        const mergedEntriesMap = mergePlannerMap(baseMaps.entriesMap, entriesMap, parsedDiskData.entriesMap);
        const mergedOvertimeMap = mergePlannerMap(baseMaps.overtimeMap, overtimeMap, parsedDiskData.overtimeMap);
        const mergedActivityShiftsMap = mergePlannerMap(baseMaps.activityShiftsMap, activityShiftsMap, parsedDiskData.activityShiftsMap);
        const mergedUnavailableMap = mergePlannerMap(baseMaps.unavailableMap, unavailableMap, parsedDiskData.unavailableMap);
        const mergedCellNotesMap = mergePlannerMap(baseMaps.cellNotesMap, cellNotesMap, parsedDiskData.cellNotesMap);
        const mergedWorkScheduleChecksMap = mergePlannerMap(baseMaps.workScheduleChecksMap, workScheduleChecksMap, parsedDiskData.workScheduleChecksMap);
        let diskShiftRotationMap = mergePlannerMap(baseMaps.shiftRotationMap, shiftRotationMap, parsedDiskData.shiftRotationMap);
        for (const map of [mergedEntriesMap, mergedOvertimeMap, mergedActivityShiftsMap, mergedUnavailableMap, mergedCellNotesMap, mergedWorkScheduleChecksMap, diskShiftRotationMap]) {
          for (const key of Object.keys(map)) if (map[key] === null) delete map[key];
        }
        const allocateId = makeIdAllocator(employees, parsedDiskData.employees, activities, parsedDiskData.activities);
        const employeeMerge = mergeEntityArray(baseSnapshot?.employees, employees, parsedDiskData.employees, 'id', allocateId);
        const activityMerge = mergeEntityArray(baseSnapshot?.activities, activities, parsedDiskData.activities, 'id', allocateId);
        diskShiftRotationMap = remapLeadingRelationIds(diskShiftRotationMap, employeeMerge.theirsIdRemap);
        entriesMap = mergedEntriesMap;
        overtimeMap = mergedOvertimeMap;
        activityShiftsMap = mergedActivityShiftsMap;
        unavailableMap = mergedUnavailableMap;
        cellNotesMap = mergedCellNotesMap;
        workScheduleChecksMap = mergedWorkScheduleChecksMap;
        shiftRotationMap = diskShiftRotationMap;
        employees = employeeMerge.merged.sort((a, b) => a.name.localeCompare(b.name));
        activities = activityMerge.merged.sort((a, b) => a.startDate.localeCompare(b.startDate));
        nextEmpId = Math.max(nextEmpId, ...employees.map(employee => employee.id || 0)) + 1;
        nextActId = Math.max(nextActId, ...activities.map(activity => activity.id || 0)) + 1;
        lastSyncTime = parsedDiskData.savedAt || lastSyncTime;
        baseSnapshot = { employees: JSON.parse(JSON.stringify(employees)), activities: JSON.parse(JSON.stringify(activities)), plannerMaps: plannerMapsFrom(parsedDiskData), data: JSON.parse(JSON.stringify(parsedDiskData)) };
        lastLoadedFileSignature = diskSignature;
        pendingRemoteRefreshData = null;
        pendingRemoteRefreshSavedAt = null;
        saveConflictRequiresManualSave = true;
        preserveExternalChanges = false;
        markUnsaved();
        renderPage();
        setSyncStatusState('out-of-sync');
        const conflicts = [...employeeMerge.conflicts, ...activityMerge.conflicts];
        const conflictNote = conflicts.length ? ` ${conflicts.length} personnel/activity conflict(s) were resolved in favor of your local edits.` : '';
        showToast(`The file changed since you opened it. Latest data has been merged with your edits. Review the result, then save again to write it.${conflictNote}`, 12000);
        throw new Error('The shared file changed since it was opened. Latest data was loaded and merged with your edits; review it and save again.');
      }
      validatePlannerData(parsedDiskData);
      if (parsedDiskData.savedAt && lastSyncTime && parsedDiskData.savedAt > lastSyncTime) {
        if (!baseSnapshot) {
          pendingRemoteRefreshData = parsedDiskData;
          pendingRemoteRefreshSavedAt = parsedDiskData.savedAt || null;
          setSyncStatusState('out-of-sync');
          return false;
        }
        const baseMaps = baseSnapshot.plannerMaps || {};
        const mergedEntriesMap = mergePlannerMap(baseMaps.entriesMap, entriesMap, parsedDiskData.entriesMap);
        const mergedOvertimeMap = mergePlannerMap(baseMaps.overtimeMap, overtimeMap, parsedDiskData.overtimeMap);
        const mergedActivityShiftsMap = mergePlannerMap(baseMaps.activityShiftsMap, activityShiftsMap, parsedDiskData.activityShiftsMap);
        const mergedUnavailableMap = mergePlannerMap(baseMaps.unavailableMap, unavailableMap, parsedDiskData.unavailableMap);
        let mergedShiftRotationMap = mergePlannerMap(baseMaps.shiftRotationMap, shiftRotationMap, parsedDiskData.shiftRotationMap);
        const mergedCellNotesMap = mergePlannerMap(baseMaps.cellNotesMap, cellNotesMap, parsedDiskData.cellNotesMap);
        const mergedWorkScheduleChecksMap = mergePlannerMap(baseMaps.workScheduleChecksMap, workScheduleChecksMap, parsedDiskData.workScheduleChecksMap);
        for (const map of [mergedEntriesMap, mergedOvertimeMap, mergedActivityShiftsMap, mergedUnavailableMap, mergedShiftRotationMap, mergedCellNotesMap, mergedWorkScheduleChecksMap]) {
          for (const key of Object.keys(map)) if (map[key] === null) delete map[key];
        }

        const allocateId = makeIdAllocator(employees, parsedDiskData.employees, activities, parsedDiskData.activities);
        const employeeMerge = mergeEntityArray(baseSnapshot?.employees, employees, parsedDiskData.employees, 'id', allocateId);
        const activityMerge = mergeEntityArray(baseSnapshot?.activities, activities, parsedDiskData.activities, 'id', allocateId);
        mergedShiftRotationMap = remapLeadingRelationIds(mergedShiftRotationMap, employeeMerge.theirsIdRemap);
        entityConflicts = [...employeeMerge.conflicts, ...activityMerge.conflicts];

        const localBeforeMerge = {
          entriesMap: isObjectMap(entriesMap),
          overtimeMap: isObjectMap(overtimeMap),
          activityShiftsMap: isObjectMap(activityShiftsMap),
          unavailableMap: isObjectMap(unavailableMap),
          shiftRotationMap: isObjectMap(shiftRotationMap),
          cellNotesMap: isObjectMap(cellNotesMap),
          workScheduleChecksMap: isObjectMap(workScheduleChecksMap),
          employees, activities,
        };
        const localAfterMerge = {
          entriesMap: withoutNullMap(mergedEntriesMap),
          overtimeMap: withoutNullMap(mergedOvertimeMap),
          activityShiftsMap: withoutNullMap(mergedActivityShiftsMap),
          unavailableMap: withoutNullMap(mergedUnavailableMap),
          shiftRotationMap: withoutNullMap(mergedShiftRotationMap),
          cellNotesMap: withoutNullMap(mergedCellNotesMap),
          workScheduleChecksMap: withoutNullMap(mergedWorkScheduleChecksMap),
          employees: employeeMerge.merged, activities: activityMerge.merged,
        };
        mergedWithDisk = stableJson(localBeforeMerge) !== stableJson(localAfterMerge);
        if (mergedWithDisk) {
          entriesMap = mergedEntriesMap;
          overtimeMap = mergedOvertimeMap;
          activityShiftsMap = mergedActivityShiftsMap;
          unavailableMap = mergedUnavailableMap;
          shiftRotationMap = mergedShiftRotationMap;
          cellNotesMap = mergedCellNotesMap;
          workScheduleChecksMap = mergedWorkScheduleChecksMap;
          employees = employeeMerge.merged.sort((a, b) => a.name.localeCompare(b.name));
          activities = activityMerge.merged.sort((a, b) => a.startDate.localeCompare(b.startDate));
          nextEmpId = Math.max(nextEmpId, ...employees.map(e => e.id || 0)) + 1;
          nextActId = Math.max(nextActId, ...activities.map(a => a.id || 0)) + 1;
        }
      }
    }
  } catch (readError) {
    if (!['NotFoundError', 'AbortError'].includes(readError?.name)) throw readError;
  }
  for (const key of Object.keys(entriesMap)) if (entriesMap[key] === null) delete entriesMap[key];
  for (const key of Object.keys(overtimeMap)) if (overtimeMap[key] === null) delete overtimeMap[key];
  for (const key of Object.keys(activityShiftsMap)) if (activityShiftsMap[key] === null) delete activityShiftsMap[key];
  for (const key of Object.keys(unavailableMap)) if (unavailableMap[key] === null) delete unavailableMap[key];
  const persistedShiftRotationMap = withoutNullMap(shiftRotationMap);

  let saveTimestamp = new Date().toISOString();
  localSnapshot.savedAt = saveTimestamp;
  const payloadData = {
    ...localSnapshot,
    employees, activities,
    entriesMap: isObjectMap(entriesMap),
    overtimeMap: isObjectMap(overtimeMap),
    activityShiftsMap: isObjectMap(activityShiftsMap),
    unavailableMap: isObjectMap(unavailableMap),
    shiftRotationMap: persistedShiftRotationMap,
    cellNotesMap: isObjectMap(cellNotesMap),
    workScheduleChecksMap: isObjectMap(workScheduleChecksMap),
  };
  const payload = validatedPlannerPayload(payloadData);
  if (preserveExternalChanges) {
    const confirmation = await handle.getFile();
    if (plannerFileSignature(await confirmation.text()) !== originalSignature) {
      throw new Error('The shared file changed again. Review the latest version and save again.');
    }
  }
  try {
    await preserveLastKnownGoodPlanner(handle, originalText);
  } catch (backupError) {
    console.warn('Could not create the last-known-good backup before saving:', backupError?.message || backupError);
  }
  try {
    if (preserveExternalChanges) {
      const currentFile = await handle.getFile();
      const currentText = await currentFile.text();
      if (plannerFileSignature(currentText) !== originalSignature) throw new Error('The shared file changed again. Review the latest version and save again.');
      const currentData = JSON.parse(currentText);
      const savedPayload = JSON.parse(payload);
      for (const [key, value] of Object.entries(currentData)) {
        if (!['employees', 'activities', 'entriesMap', 'overtimeMap', 'activityShiftsMap', 'unavailableMap', 'shiftRotationMap', 'savedAt', 'nextEmpId', 'nextActId'].includes(key)) {
          savedPayload[key] = value;
        }
      }
      const protectedPayload = validatedPlannerPayload(savedPayload);
      writeStarted = true;
      await replacePlannerFileContents(handle, protectedPayload);
      await verifyPlannerFileContents(handle, protectedPayload);
      saveTimestamp = savedPayload.savedAt;
      localSnapshot.savedAt = saveTimestamp;
    } else {
      writeStarted = true;
      await replacePlannerFileContents(handle, payload);
      await verifyPlannerFileContents(handle, payload);
    }
    const savedText = await (await handle.getFile()).text();
    if (lastLoadedFileHandle === handle) {
      lastLoadedFileSignature = plannerFileSignature(savedText);
      const savedData = JSON.parse(savedText);
      baseSnapshot = { employees: JSON.parse(JSON.stringify(employees)), activities: JSON.parse(JSON.stringify(activities)), plannerMaps: plannerMapsFrom(savedData) };
      if (preserveExternalChanges) saveConflictRequiresManualSave = false;
    }
    lastSyncTime = saveTimestamp;
    localSnapshot.savedAt = saveTimestamp;
    for (const key of Object.keys(shiftRotationMap)) if (shiftRotationMap[key] === null) delete shiftRotationMap[key];
    baseSnapshot = {
      employees: JSON.parse(JSON.stringify(employees)),
      activities: JSON.parse(JSON.stringify(activities)),
      plannerMaps: plannerMapsFrom({ ...payloadData, ...JSON.parse(savedText) }),
      data: JSON.parse(savedText),
    };
    if (mergedWithDisk) {
      renderPage();
      const conflictNote = entityConflicts.length
        ? `\n\n${entityConflicts.length} record(s) had conflicting changes and were kept as follows:\n${entityConflicts.map(c => `- ${c.label}: ${c.detail}`).join('\n')}`
        : '';
      setTimeout(() => alert(`Your changes were saved along with new updates from your colleagues.${conflictNote}`), 0);
    }
  } catch (err) {
    if (writeStarted && originalText?.trim()) {
      try {
        await replacePlannerFileContents(handle, originalText);
        await verifyPlannerFileContents(handle, originalText);
      } catch (restoreError) {
        console.error('Could not restore the previous planner file after a failed save:', restoreError);
      }
    }
    throw err;
  }
}

function downloadDataFile() {
  const payload = JSON.stringify(persistableSnapshotData(), null, 2);
  validatePlannerData(JSON.parse(payload));
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const fileName = activeFileName || `${new Date().getFullYear()}.json`;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  activeFileName = fileName;
  return fileName;
}

async function saveLocalBackupFile(forcePrompt = false, suggestedName = '', options = {}) {
  if (!canUseFileSystemSave()) {
    const downloadName = suggestedName || activeFileName || `${new Date().getFullYear()}.json`;
    const payload = JSON.stringify(persistableSnapshotData(), null, 2);
    validatePlannerData(JSON.parse(payload));
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    activeFileName = downloadName;
    return downloadName;
  }
  if (startupFileSelectionRequired && options.allowStartup !== true) throw new Error('Choose a planner file before saving changes.');
  let handle = null;
  const mustChooseSaveTarget = forcePrompt;
  if (!forcePrompt) {
    handle = localBackupFileHandle;
    if (handle) {
      try {
        const hasPermission = await ensureLocalBackupPermission(handle);
        if (!hasPermission) handle = null;
      } catch (err) {
        console.warn('Permission check failed for existing handle:', err);
        handle = null;
      }
    }
  }
  if (!handle || mustChooseSaveTarget) {
    try {
      handle = await requestLocalBackupHandle(suggestedName, options);
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      throw new Error('No JSON file selected. Please select a JSON file to save your data.');
    }
    if (!handle) {
      throw new Error('No JSON file selected. Please select a JSON file to save your data.');
    }
    try {
      const hasPermission = await ensureLocalBackupPermission(handle);
      if (!hasPermission) {
        localBackupFileHandle = null;
        if (remoteUpdateSource === 'file-handle') setRemoteUpdateSource('none');
        const downloadedFileName = downloadDataFile();
        showToast(`Saved a downloaded copy as ${downloadedFileName}. The selected file could not be updated directly.`, 7000);
        return downloadedFileName;
      }
    } catch (err) {
      localBackupFileHandle = null;
      if (remoteUpdateSource === 'file-handle') setRemoteUpdateSource('none');
      if (['NotAllowedError', 'NoModificationAllowedError', 'SecurityError'].includes(err?.name)) {
        const downloadedFileName = downloadDataFile();
        showToast(`Saved a downloaded copy as ${downloadedFileName}. The selected file could not be updated directly.`, 7000);
        return downloadedFileName;
      }
      throw err;
    }
  }
  try {
    const isSameLoadedFile = lastLoadedFileHandle && await plannerHandlesReferToSameFile(handle, lastLoadedFileHandle);
    const hasActiveFileNameMatch = !!activeFileName && String(handle.name || '').toLocaleLowerCase() === activeFileName.toLocaleLowerCase();
    if ((isSameLoadedFile || hasActiveFileNameMatch) && options.saveAs) {
      throw new Error('Choose a different file to create a separate copy.');
    }
    if (!isSameLoadedFile && !hasActiveFileNameMatch && options.saveAs) {
      const targetText = await handle.getFile().then(file => file.text());
      if (targetText.trim() && !confirm(`Replace the existing data in ${handle.name}? The current planner file will remain unchanged.`)) {
        const cancelled = new Error('Save As cancelled.');
        cancelled.name = 'AbortError';
        throw cancelled;
      }
      lastLoadedFileHandle = null;
      lastLoadedFileSignature = null;
      baseSnapshot = null;
    } else if (isSameLoadedFile) {
      lastLoadedFileHandle = handle;
    }
    if (lastLoadedFileHandle && !await plannerHandlesReferToSameFile(handle, lastLoadedFileHandle)) {
      const selectedFile = await handle.getFile();
      const selectedText = await selectedFile.text();
      if (selectedText.trim()) {
        const selectedData = JSON.parse(selectedText);
        validatePlannerData(selectedData);
        applyRemotePlannerData(selectedData);
        lastLoadedFileHandle = handle;
        lastLoadedFileSignature = plannerFileSignature(selectedText);
        lastSyncTime = selectedData.savedAt || lastSyncTime;
        baseSnapshot = { employees: JSON.parse(JSON.stringify(selectedData.employees)), activities: JSON.parse(JSON.stringify(selectedData.activities || selectedData.projects || [])), plannerMaps: plannerMapsFrom(selectedData), data: JSON.parse(JSON.stringify(selectedData)) };
        throw new Error('The selected file contained planner data. It has been reloaded—review it before saving.');
      }
      lastLoadedFileHandle = handle;
      lastLoadedFileSignature = plannerFileSignature(selectedText);
      baseSnapshot = null;
    }
    await writeLocalBackupFile(handle);
    activeFileName = handle.name || activeFileName;
    if (!lastLoadedFileHandle) {
      const savedText = await handle.getFile().then(file => file.text());
      lastLoadedFileHandle = handle;
      lastLoadedFileSignature = plannerFileSignature(savedText);
      const savedData = JSON.parse(savedText);
      baseSnapshot = { employees: JSON.parse(JSON.stringify(savedData.employees || [])), activities: JSON.parse(JSON.stringify(savedData.activities || savedData.projects || [])), plannerMaps: plannerMapsFrom(savedData) };
    }
    return activeFileName;
  } catch (err) {
    const shouldRePrompt = !forcePrompt && (err?.name === 'NotAllowedError' || err?.name === 'NotFoundError' || err?.name === 'SecurityError');
    if (shouldRePrompt) {
      localBackupFileHandle = null;
      if (remoteUpdateSource === 'file-handle') setRemoteUpdateSource('none');
      await saveLocalBackupFile(true);
      return;
    }
    if (['NotAllowedError', 'NoModificationAllowedError', 'SecurityError'].includes(err?.name)) {
      localBackupFileHandle = null;
      if (remoteUpdateSource === 'file-handle') setRemoteUpdateSource('none');
      const downloadedFileName = downloadDataFile();
      showToast(`Saved a downloaded copy as ${downloadedFileName}. The selected file could not be updated directly.`, 7000);
      return downloadedFileName;
    }
    throw err;
  }
}

async function saveDataAs(options = {}) {
  if (startupFileSelectionRequired) {
    showToast('Choose a planner JSON file to start viewing or editing.', 6000);
    return false;
  }
  if (options.saveAs && !options.newFile) options.suggestedName = activeFileName || `${new Date().getFullYear()}.json`;
  const btn = document.getElementById('save-btn');
  const originalText = btn ? btn.innerHTML : '';
  try {
    if (btn) btn.innerHTML = 'Saving...';
    if (autoSaveTimer) { clearTimeout(autoSaveTimer); autoSaveTimer = null; }
    try {
      await saveState(true);
    } catch (recoveryError) {
      console.warn('Browser recovery error:', recoveryError);
      alert('Browser recovery is unavailable. The JSON file will still be saved.');
    }
    const savedFileName = await saveLocalBackupFile(true, options.suggestedName || '', { newFile: options.newFile === true, saveAs: options.saveAs === true || options.newFile === true });
    if (!savedFileName) return false;
    if (options.suggestedName && localBackupFileHandle) {
      const savedText = await localBackupFileHandle.getFile().then(file => file.text());
      lastLoadedFileHandle = localBackupFileHandle;
      lastLoadedFileSignature = plannerFileSignature(savedText);
      const savedData = JSON.parse(savedText);
      baseSnapshot = { employees: JSON.parse(JSON.stringify(savedData.employees || [])), activities: JSON.parse(JSON.stringify(savedData.activities || [])), plannerMaps: plannerMapsFrom(savedData), data: savedData };
    }
    markFileSaved();
      if (localBackupFileHandle?.name) showToast(`Using JSON file: ${localBackupFileHandle.name}.`, 5000);
    updateSaveButton();
    updateSbStatus();
    return true;
  } catch (err) {
    if (err && err.name === 'AbortError') return false;
    alert(`Could not save JSON file: ${err?.message || 'Unknown error occurred.'}`);
    updateSaveButton();
    return false;
  } finally {
    if (btn) btn.innerHTML = originalText;
  }
}

let pendingPlannerImport = null;
function plannerImportIdentity(value) {
  return String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('nb-NO');
}
function plannerImportEmployeeKey(employee) {
  const email = plannerImportIdentity(employee?.email);
  if (email) return `email:${email}`;
  const profile = [employee?.name, employee?.department, employeeSection(employee), employee?.role].map(plannerImportIdentity);
  return profile.some(Boolean) ? `profile:${profile.join('|')}` : '';
}
function plannerImportActivityKey(activity) {
  const relevance = activityRelevance(activity);
  const name = plannerImportIdentity(activity?.name);
  if (!name || !isValidIsoDate(activity?.startDate) || !isValidIsoDate(activity?.endDate)) return '';
  return [name, activity.startDate, activity.endDate, plannerImportIdentity(activity.project),
    ...['departments', 'sections', 'processes'].map(key => [...relevance[key]].map(plannerImportIdentity).sort().join(','))].join('\u0000');
}
function buildPlannerImportPlan(source, options = {}) {
  const includePersonnel = options.includePersonnel === true;
  const includeActivities = options.includeActivities === true;
  const onlyUnassignedDates = options.onlyUnassignedDates === true;
  const from = String(options.from || '').trim();
  const to = String(options.to || '').trim();
  if (!isValidIsoDate(from) || (to && !isValidIsoDate(to)) || (to && to < from)) throw new Error('Choose a valid activity date range.');
  let employeeId = nextEmpId;
  let categoryId = nextCatId;
  let activityId = nextActId;
  const employeeIdMap = new Map();
  const existingEmployeesByKey = new Map();
  employees.forEach(employee => {
    const key = plannerImportEmployeeKey(employee);
    if (key && !existingEmployeesByKey.has(key)) existingEmployeesByKey.set(key, employee);
  });
  const categoryIdMap = new Map();
  const existingCategoriesByKey = new Map();
  const sourceCategoriesByEmployee = new Map();
  (source.employeeCategories || []).forEach(link => {
    const sourceEmployeeId = Number(link?.employeeId);
    const sourceCategoryId = Number(link?.categoryId);
    if (Number.isFinite(sourceEmployeeId) && Number.isFinite(sourceCategoryId)) {
      const values = sourceCategoriesByEmployee.get(sourceEmployeeId) || [];
      values.push(sourceCategoryId);
      sourceCategoriesByEmployee.set(sourceEmployeeId, values);
    }
  });
  categories.forEach(category => {
    const key = plannerImportIdentity(category.name || category.label);
    if (key && !existingCategoriesByKey.has(key)) existingCategoriesByKey.set(key, category);
  });
  const newCategories = [];
  if (includePersonnel) (source.categories || []).forEach(category => {
    const key = plannerImportIdentity(category?.name || category?.label);
    if (!key) return;
    let destination = existingCategoriesByKey.get(key);
    if (!destination) {
      destination = { ...category, id: categoryId++ };
      newCategories.push(destination);
      existingCategoriesByKey.set(key, destination);
    }
    if (Number.isFinite(Number(category.id))) categoryIdMap.set(Number(category.id), destination.id);
  });
  const newEmployees = [];
  let skippedPersonnel = 0;
  (source.employees || []).forEach(employee => {
    const sourceId = Number(employee.id);
    const key = plannerImportEmployeeKey(employee);
    const match = key ? existingEmployeesByKey.get(key) : null;
    if (match) {
      employeeIdMap.set(sourceId, Number(match.id));
      skippedPersonnel++;
      return;
    }
    if (!includePersonnel || !key) return;
    const sourceCategoryIds = Array.isArray(employee.categoryIds) && employee.categoryIds.length
      ? employee.categoryIds
      : (sourceCategoriesByEmployee.get(sourceId) || []);
    const mappedCategories = sourceCategoryIds.map(id => categoryIdMap.get(Number(id))).filter(Number.isFinite);
    const sourceShiftTeam = (source.appSettings?.shiftTeams || []).find(team => String(team.id) === String(employee.shiftTeamId));
    const targetShiftTeam = sourceShiftTeam && (appSettings.shiftTeams || []).find(team => plannerImportIdentity(team.name) === plannerImportIdentity(sourceShiftTeam.name));
    const importedEmployee = { ...employee, id: employeeId++, organisation: appSettings.personnelOrganisationName || appSettings.appName || 'Organisation', categoryIds: mappedCategories, shiftTeamId: targetShiftTeam?.id || '' };
    newEmployees.push(importedEmployee);
    employeeIdMap.set(sourceId, importedEmployee.id);
    existingEmployeesByKey.set(key, importedEmployee);
  });

  const activityIdMap = new Map();
  const existingActivitiesByKey = new Map();
  activities.forEach(activity => {
    const key = plannerImportActivityKey(activity);
    if (key && !existingActivitiesByKey.has(key)) existingActivitiesByKey.set(key, activity);
  });
  const newActivities = [];
  const importableActivitySourceIds = new Set();
  let skippedActivities = 0, outsideDateRange = 0, invalidActivities = 0, unmatchedParticipants = 0;
  if (includeActivities) (source.activities || source.projects || []).forEach(activity => {
    if (!isValidIsoDate(activity.startDate) || !isValidIsoDate(activity.endDate) || activity.endDate < activity.startDate) { invalidActivities++; return; }
    if (activity.endDate < from || (to && activity.startDate > to)) { outsideDateRange++; return; }
    const key = plannerImportActivityKey(activity);
    const match = key ? existingActivitiesByKey.get(key) : null;
    if (match) { activityIdMap.set(Number(activity.id), Number(match.id)); skippedActivities++; importableActivitySourceIds.add(Number(activity.id)); return; }
    const sourceParticipants = Array.isArray(activity.participants) ? activity.participants : (activity.employeeIds || []).map(id => ({ id }));
    const mappedParticipants = [];
    const participantIds = new Set();
    sourceParticipants.forEach(participant => {
      const mappedId = employeeIdMap.get(Number(participant?.id));
      if (mappedId === undefined) { unmatchedParticipants++; return; }
      if (!participantIds.has(mappedId)) { participantIds.add(mappedId); mappedParticipants.push({ id: mappedId }); }
    });
    const importedActivity = { ...activity, id: activityId++, participants: mappedParticipants,
      relevance: normalizeActivityRelevance(activity.relevance || { departments: activity.departments, sections: activity.sections, processes: activity.processes }) };
    newActivities.push(importedActivity);
    importableActivitySourceIds.add(Number(activity.id));
    activityIdMap.set(Number(activity.id), importedActivity.id);
    if (key) existingActivitiesByKey.set(key, importedActivity);
  });

  const destinationWorkCodes = [...(appSettings.workCodes || [])];
  const sourceWorkCodes = source.workCodes || source.appSettings?.workCodes || [];
  const newWorkCodes = [];
  const sourceWorkCodeMap = new Map();
  let unmappedWorkCodes = 0;
  const mapWorkCode = sourceId => {
    const sourceKey = String(sourceId || '');
    if (!sourceKey) return null;
    if (sourceWorkCodeMap.has(sourceKey)) return sourceWorkCodeMap.get(sourceKey);
    const sourceCode = sourceWorkCodes.find(code => String(code.id) === sourceKey);
    if (!sourceCode) { unmappedWorkCodes++; sourceWorkCodeMap.set(sourceKey, null); return null; }
    const existing = destinationWorkCodes.find(code => plannerImportIdentity(code.name) === plannerImportIdentity(sourceCode.name));
    if (existing) { sourceWorkCodeMap.set(sourceKey, existing.id); return existing.id; }
    const normalized = normalizeWorkCodes([sourceCode])[0];
    const usedIds = new Set(destinationWorkCodes.map(code => String(code.id)));
    const baseId = String(normalized.id || 'imported');
    let importedId = baseId, suffix = 2;
    while (usedIds.has(importedId)) importedId = `import-${baseId}-${suffix++}`;
    const imported = { ...normalized, id: importedId };
    destinationWorkCodes.push(imported);
    newWorkCodes.push(imported);
    sourceWorkCodeMap.set(sourceKey, importedId);
    return importedId;
  };
  const sourceAssignments = source.activityShiftsMap && typeof source.activityShiftsMap === 'object'
    ? source.activityShiftsMap
    : Object.fromEntries((source.activityShifts || []).filter(assignment => assignment?.date).map(assignment => [`${Number(assignment.employeeId)}_${assignment.date}_${Number(assignment.activityId ?? assignment.projectId)}`, {
      shift: assignment.shift || 'normal', workCodeId: assignment.workCodeId || null, administrativeTime: String(assignment.administrativeTime || ''),
      assigned: assignment.excluded === true ? false : assignment.assigned !== false, excluded: assignment.excluded === true,
    }]));
  const newAssignments = {};
  let skippedAssignments = 0;
  Object.entries(sourceAssignments).forEach(([key, value]) => {
    if (value == null) return;
    const [sourceEmployeeId, date, sourceActivityId] = key.split('_');
    const sourceActivityNumber = Number(sourceActivityId);
    if (!importableActivitySourceIds.has(sourceActivityNumber) || !isValidIsoDate(date) || date < from || (to && date > to)) return;
    const mappedEmployeeId = employeeIdMap.get(Number(sourceEmployeeId));
    const mappedActivityId = activityIdMap.get(sourceActivityNumber);
    if (mappedEmployeeId === undefined || mappedActivityId === undefined) { skippedAssignments++; return; }
    const destinationKey = `${mappedEmployeeId}_${date}_${mappedActivityId}`;
    const hasImportedAssignmentForDate = Object.values(newAssignments).some(assignment =>
      Number(assignment.employeeId) === Number(mappedEmployeeId) && assignment.date === date);
    const destinationHasWork = hasImportedAssignmentForDate || Object.keys(activityShiftsMap).some(existingKey => {
      const [existingEmployeeId, existingDate] = existingKey.split('_', 3);
      if (Number(existingEmployeeId) !== Number(mappedEmployeeId) || existingDate !== date) return false;
      const existingAssignment = activityAssignment(existingKey);
      return existingAssignment.assigned === true && existingAssignment.excluded !== true && Boolean(existingAssignment.shift);
    });
    const importedStatusForDate = Object.values(newAssignments).some(assignment =>
      Number(assignment.employeeId) === Number(mappedEmployeeId) && assignment.date === date && assignment.status);
    const destinationHasStatus = Boolean(getEntryObj(`${mappedEmployeeId}_${date}`)) || importedStatusForDate;
    const destinationHasRotation = Boolean(rotationRecord(mappedEmployeeId, date));
    const destinationUnavailable = Boolean(cellUnavailable(mappedEmployeeId, date));
    if ((onlyUnassignedDates && (destinationHasWork || destinationHasStatus || destinationHasRotation || destinationUnavailable))
      || (Object.prototype.hasOwnProperty.call(activityShiftsMap, destinationKey) && activityShiftsMap[destinationKey] != null)) {
      skippedAssignments++;
      return;
    }
    const assignment = typeof value === 'string' ? { shift: value } : { ...value };
    assignment.workCodeId = mapWorkCode(assignment.workCodeId);
    newAssignments[destinationKey] = { ...assignment, employeeId: Number(mappedEmployeeId), date };
  });
  const activityTypeKeys = new Set((appSettings.activityTypes || []).map(type => String(type.key || '')));
  const usedActivityTypeKeys = new Set(newActivities.map(activity => String(activity.type || '')).filter(Boolean));
  const newActivityTypes = normalizeActivityTypes(source.activityTypes || source.appSettings?.activityTypes)
    .filter(type => usedActivityTypeKeys.has(type.key) && !activityTypeKeys.has(type.key));
  return { newCategories, newEmployees, newActivities, newAssignments, newWorkCodes, newActivityTypes,
    skippedPersonnel, skippedActivities, outsideDateRange, invalidActivities, unmatchedParticipants, skippedAssignments, unmappedWorkCodes,
    nextEmpId: employeeId, nextCatId: categoryId, nextActId: activityId };
}
function updatePlannerImportPreview() {
  const preview = document.getElementById('planner-import-preview');
  const submit = document.getElementById('planner-import-submit');
  const selectiveSubmit = document.getElementById('planner-selective-submit');
  const selection = document.getElementById('planner-import-selection');
  const activitiesEnabled = document.getElementById('planner-import-activities').checked;
  const selectable = unlockedBossView() && selection?.style.display !== 'none';
  document.getElementById('planner-import-from').disabled = !activitiesEnabled;
  document.getElementById('planner-import-to').disabled = !activitiesEnabled;
  if (!pendingPlannerImport) { preview.textContent = 'Choose a planner file to preview the import.'; submit.disabled = true; if (selectiveSubmit) selectiveSubmit.disabled = true; return; }
  try {
    const includePersonnel = document.getElementById('planner-import-personnel').checked;
    const plan = buildPlannerImportPlan(pendingPlannerImport.data, { includePersonnel, includeActivities: activitiesEnabled, onlyUnassignedDates: selectable, from: document.getElementById('planner-import-from').value, to: document.getElementById('planner-import-to').value });
    const rows = [];
    if (includePersonnel) rows.push(`Personnel: ${plan.newEmployees.length} to add; ${plan.skippedPersonnel} matching records skipped; ${plan.newCategories.length} categories added.`);
    if (activitiesEnabled) rows.push(`Activities: ${plan.newActivities.length} to add; ${plan.skippedActivities} duplicates skipped; ${plan.outsideDateRange} outside the date range; ${plan.invalidActivities} invalid dates skipped.`);
    if (activitiesEnabled) rows.push(`Dependencies: ${plan.newActivityTypes.length} activity types and ${plan.newWorkCodes.length} work codes added. Activity cell assignments: ${Object.keys(plan.newAssignments).length} to add; ${plan.unmatchedParticipants} participant links, ${plan.skippedAssignments} assignments, and ${plan.unmappedWorkCodes} unknown work-code references skipped.`);
    preview.textContent = rows.join(' ') || 'Select Personnel or Activities to import.';
    submit.disabled = !pendingPlannerImport;
    if (selectiveSubmit) selectiveSubmit.disabled = !selectable || (!plan.newEmployees.length && !plan.newActivities.length && !Object.keys(plan.newAssignments).length);
    if (selectiveSubmit) selectiveSubmit.textContent = `Merge ${plan.newEmployees.length} personnel, ${plan.newActivities.length} activities, ${Object.keys(plan.newAssignments).length} assignments`;
  } catch (error) { preview.textContent = error.message; submit.disabled = !pendingPlannerImport; if (selectiveSubmit) { selectiveSubmit.disabled = true; selectiveSubmit.textContent = 'Import selected data'; } }
}
function openDataImportFlow() {
  if (startupFileSelectionRequired) {
    beginStartupFileSelection();
    return;
  }
  closeModal('data-backup-settings-modal');
  importData({ replace: true });
}
function openSelectivePlannerImport() {
  if (!unlockedBossView()) {
    showToast('Unlock Boss View to selectively merge planner data.', 5000);
    return;
  }
  openPlannerImport();
}
function openNewPlanner() {
  if (startupFileSelectionRequired) {
    showToast('Open a planner before creating a new planner.', 5000);
    return;
  }
  document.getElementById('new-planner-filename-input').value = '';
  document.getElementById('new-planner-error').textContent = '';
  document.getElementById('new-planner-modal').classList.add('open');
}
function buildNewYearPlannerSnapshot(options = {}) {
  const selected = snapshotData();
  const sections = { personnel: options.personnel === true, configuration: options.configuration === true,
    activities: options.activities === true, calendar: options.calendar === true, meetings: options.meetings === true,
    duties: options.duties === true, history: options.history === true };
  const source = JSON.parse(JSON.stringify(selected));
  source.departmentColors = source.departmentColors || source.appSettings?.departmentColors || {};
  source.subdepartmentColors = source.subdepartmentColors || source.appSettings?.subdepartmentColors || {};
  source.sectionColors = source.sectionColors || source.appSettings?.sectionColors || {};
  source.processColors = source.processColors || source.appSettings?.processColors || {};
  source.categories = source.categories || [];
  source.statuses = source.statuses || [];
  source.workCodes = source.workCodes || source.appSettings?.workCodes || [];
  source.shiftTemplates = source.shiftTemplates || source.appSettings?.shiftTemplates || [];
  const clean = JSON.parse(JSON.stringify(source));
  if (!sections.personnel) {
    clean.employees = [];
    clean.nextEmpId = 1;
    clean.departmentOrder = {};
    clean.subdepartmentOrder = {};
    clean.hierarchyOrder = normalizeHierarchyOrderTree();
    clean.appSettings.personnelOrganisationName = 'Organisation';
  } else {
    clean.employees = source.employees || [];
    clean.nextEmpId = source.nextEmpId || 1;
    clean.departmentOrder = source.departmentOrder || {};
    clean.subdepartmentOrder = source.subdepartmentOrder || {};
    clean.hierarchyOrder = source.hierarchyOrder || normalizeHierarchyOrderTree();
  }
  if (!sections.configuration) {
    clean.categories = [];
    clean.nextCatId = 1;
    clean.statuses = [];
    clean.dailyStatusesSeparated = true;
    clean.legacyDailyStatuses = [];
    clean.activityTypes = [];
    clean.appSettings = { ...clean.appSettings, activityTypes: [], workCodes: [], shiftTemplates: [], dutyTypes: [], shiftTeams: [], holidays: [], specialDays: { recurring: [], oneOff: [] }, importantDates: [], summaryColumns: null };
    clean.workCodes = [];
    clean.shiftTemplates = [];
    clean.departmentColors = {};
    clean.subdepartmentColors = {};
    clean.sectionColors = {};
    clean.processColors = {};
  } else {
    clean.appSettings = { ...source.appSettings, departmentColors: source.departmentColors, subdepartmentColors: source.subdepartmentColors, sectionColors: source.sectionColors, processColors: source.processColors };
    clean.categories = source.categories;
    clean.statuses = source.statuses;
    clean.activityTypes = source.activityTypes || [];
    clean.workCodes = source.workCodes;
    clean.shiftTemplates = source.shiftTemplates;
    clean.departmentColors = source.departmentColors;
    clean.subdepartmentColors = source.subdepartmentColors;
    clean.sectionColors = source.sectionColors;
    clean.processColors = source.processColors;
  }
  if (!sections.activities) {
    clean.activities = [];
    clean.projects = [];
    clean.entriesMap = {};
    clean.activityShiftsMap = {};
    clean.shiftRotationMap = {};
    clean.overtimeMap = {};
    clean.cellNotesMap = {};
    clean.unavailableMap = {};
    clean.workScheduleChecksMap = {};
    clean.nextActId = 1;
  } else {
    clean.activities = source.activities || [];
    clean.entriesMap = source.entriesMap || {};
    clean.activityShiftsMap = source.activityShiftsMap || {};
    clean.shiftRotationMap = source.shiftRotationMap || {};
    clean.overtimeMap = source.overtimeMap || {};
    clean.cellNotesMap = source.cellNotesMap || {};
    clean.unavailableMap = source.unavailableMap || {};
    clean.workScheduleChecksMap = source.workScheduleChecksMap || {};
  }
  if (!sections.calendar) {
    clean.appSettings.holidays = [];
    clean.appSettings.specialDays = { recurring: [], oneOff: [] };
    clean.appSettings.importantDates = [];
  } else {
    clean.appSettings.holidays = source.appSettings.holidays || [];
    clean.appSettings.specialDays = source.appSettings.specialDays || { recurring: [], oneOff: [] };
    clean.appSettings.importantDates = source.appSettings.importantDates || [];
  }
  if (!sections.meetings) {
    clean.meetings = [];
    clean.meetingTypes = [];
    clean.workwheelData = { version: 1, wheels: [], activities: [], availableActivities: [] };
  } else {
    clean.meetings = source.meetings || [];
    clean.meetingTypes = source.meetingTypes || [];
    clean.workwheelData = source.workwheelData || { version: 1, wheels: [], activities: [], availableActivities: [] };
  }
  if (!sections.duties) {
    clean.dutyAssignments = [];
    clean.appSettings.dutyTypes = [];
  } else if (!sections.personnel) {
    clean.dutyAssignments = [];
    clean.appSettings.dutyTypes = (clean.appSettings.dutyTypes || []).map(type => ({ ...type, eligibleEmployeeIds: [] }));
  } else {
    clean.dutyAssignments = source.dutyAssignments || [];
    clean.appSettings.dutyTypes = source.appSettings.dutyTypes || [];
  }
  if (!sections.history) {
    clean.workScheduleHistory = {};
    clean.changeLog = [];
  } else {
    clean.workScheduleHistory = source.workScheduleHistory || {};
    clean.changeLog = source.changeLog || [];
  }
  if (!sections.personnel) {
    clean.employees = [];
    clean.nextEmpId = 1;
    clean.departmentOrder = {};
    clean.subdepartmentOrder = {};
    clean.hierarchyOrder = normalizeHierarchyOrderTree();
    clean.requirements = [];
    clean.requirementRecords = {};
    clean.courses = [];
    clean.courseStatuses = {};
  }
  if (sections.configuration) {
    clean.requirements = source.requirements || [];
    clean.courses = source.courses || [];
    clean.courseStatuses = source.courseStatuses || {};
  }
  if (!sections.history && sections.activities) {
    clean.workScheduleHistory = {};
    clean.changeLog = [];
  }
  clean.savedAt = new Date().toISOString();
  return clean;
}
async function createNewPlanner() {
  const rawFileName = document.getElementById('new-planner-filename-input').value.trim();
  const normalizedFileName = rawFileName || `${new Date().getFullYear() + 1}.json`;
  const fileName = /\.json$/i.test(normalizedFileName) ? normalizedFileName : `${normalizedFileName}.json`;
  const error = document.getElementById('new-planner-error');
  if (fileName.length > 120 || /[\\/:*?"<>|\u0000-\u001f]/.test(fileName)) {
    error.textContent = 'Enter a file name without path separators or reserved characters.';
    return false;
  }
  const originalState = snapshotData();
  const originalSettings = JSON.parse(JSON.stringify(appSettings));
  const originalFileState = {
    localBackupFileHandle, activeFileName, remoteUpdateSource, lastLoadedFileHandle, lastLoadedFileSignature,
    baseSnapshot, lastSyncTime, saveConflictRequiresManualSave, hasUnsavedChanges,
    gridYear, gridPeriod, summaryYear, summaryPeriod, boardYear, scheduleAnchorDate, summaryMonthValue, summaryWeekValue,
  };
  let plannerStateChanged = false;
  try {
    const selections = {
      personnel: document.getElementById('new-planner-personnel').checked,
      configuration: document.getElementById('new-planner-configuration').checked,
      activities: document.getElementById('new-planner-activities').checked,
      calendar: document.getElementById('new-planner-calendar').checked,
      meetings: document.getElementById('new-planner-meetings').checked,
      duties: document.getElementById('new-planner-duties').checked,
      history: document.getElementById('new-planner-history').checked,
    };
    if (!selections.personnel && (selections.activities || selections.meetings || selections.duties || selections.history)) {
      throw new Error('Copy Personnel and organisation when retaining activities, meetings, duties, or history.');
    }
    if (!selections.configuration && (selections.activities || selections.duties)) {
      throw new Error('Copy Planning configuration when retaining activities or duties.');
    }
    const payload = buildNewYearPlannerSnapshot(selections);
    payload.savedAt = new Date().toISOString();
    const serialized = validatedPlannerPayload(payload);
    let handle = null;
    let downloadedFallback = false;
    const downloadPlanner = () => {
      const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      downloadedFallback = true;
    };
    if (canUseFileSystemSave()) {
      handle = await window.showSaveFilePicker({
        id: 'atlas-new-planner',
        suggestedName: fileName,
        types: [{ description: 'ATLAS planner JSON', accept: { 'application/json': ['.json'] } }],
      });
      if (lastLoadedFileHandle && await plannerHandlesReferToSameFile(handle, lastLoadedFileHandle)) {
        throw new Error('Choose a new file name so the active planner is not overwritten.');
      }
      try {
        await replacePlannerFileContents(handle, serialized);
      } catch (writeError) {
        if (!['NotAllowedError', 'NoModificationAllowedError', 'SecurityError'].includes(writeError?.name)) throw writeError;
        console.warn('Could not write directly to the selected planner file; downloading a copy instead.', writeError);
        handle = null;
        downloadPlanner();
      }
    } else {
      downloadPlanner();
    }
    plannerStateChanged = true;
    loadFromData(payload);
    gridYear = year;
    gridPeriod = 'year';
    summaryYear = year;
    summaryPeriod = 'year';
    boardYear = year;
    scheduleAnchorDate = `${year}-01-01`;
    summaryMonthValue = `${year}-01`;
    summaryWeekValue = isoWeekStringFromDate(new Date(`${year}-01-01T00:00:00`));
    saveGridPreferences();
    if (handle && !downloadedFallback) {
      activeFileName = handle.name || fileName;
      lastLoadedFileHandle = handle;
      lastLoadedFileSignature = null;
      baseSnapshot = { employees: JSON.parse(JSON.stringify(payload.employees || [])), activities: JSON.parse(JSON.stringify(payload.activities || [])), plannerMaps: plannerMapsFrom(payload), data: payload };
      try {
        await storeLocalBackupHandle(handle);
        setRemoteUpdateSource('file-handle');
        await loadStoredPlannerDirectoryHandle();
      } catch (storageError) {
        console.warn('New planner was created, but its file handle could not be remembered:', storageError?.message || storageError);
        localBackupFileHandle = handle;
        setRemoteUpdateSource('file-handle');
      }
    } else {
      localBackupFileHandle = null;
      lastLoadedFileHandle = null;
      lastLoadedFileSignature = null;
      activeFileName = fileName;
      setRemoteUpdateSource('none');
      try { await saveState(true); } catch (recoveryError) { console.warn('Could not store new planner browser recovery:', recoveryError); }
    }
    const settingsModal = document.getElementById('data-backup-settings-modal');
    const wasSettingsOpen = settingsModal?.classList.contains('open');
    closeModal('new-planner-modal');
    if (wasSettingsOpen) closeModal('data-backup-settings-modal');
    if (downloadedFallback && originalState && !lsSet(LOCAL_STATE_KEY, JSON.stringify(originalState))) {
      console.warn('New planner was downloaded, but previous browser recovery data could not be restored.');
    }
    markFileSaved();
    renderPage();
    showToast(handle && !downloadedFallback ? `Created ${fileName}. The previous planner file was not changed.` : `Downloaded ${fileName}. Choose that file when opening the app.`, 7000);
  } catch (err) {
    if (plannerStateChanged) {
      try {
        loadFromData(originalState);
        Object.assign(appSettings, originalSettings);
        localBackupFileHandle = originalFileState.localBackupFileHandle;
        activeFileName = originalFileState.activeFileName;
        lastLoadedFileHandle = originalFileState.lastLoadedFileHandle;
        lastLoadedFileSignature = originalFileState.lastLoadedFileSignature;
        baseSnapshot = originalFileState.baseSnapshot;
        lastSyncTime = originalFileState.lastSyncTime;
        saveConflictRequiresManualSave = originalFileState.saveConflictRequiresManualSave;
        hasUnsavedChanges = originalFileState.hasUnsavedChanges;
        gridYear = originalFileState.gridYear;
        gridPeriod = originalFileState.gridPeriod;
        summaryYear = originalFileState.summaryYear;
        summaryPeriod = originalFileState.summaryPeriod;
        boardYear = originalFileState.boardYear;
        scheduleAnchorDate = originalFileState.scheduleAnchorDate;
        summaryMonthValue = originalFileState.summaryMonthValue;
        summaryWeekValue = originalFileState.summaryWeekValue;
        await storeLocalBackupHandle(originalFileState.localBackupFileHandle);
        setRemoteUpdateSource(originalFileState.remoteUpdateSource);
        persistSettings();
        if (!lsSet(LOCAL_STATE_KEY, JSON.stringify(originalState))) throw new Error('Browser recovery state could not be restored.');
        persistFileMeta();
        saveGridPreferences();
        renderPage();
      } catch (restoreError) {
        console.error('Could not restore active planner after failed year creation:', restoreError);
        error.textContent = `Could not create planner: ${err?.message || 'Unknown error.'} The previous browser recovery state could not be restored automatically; use Undo or the original planner file.`;
        document.getElementById('new-planner-modal').classList.add('open');
        return false;
      }
    }
    if (err?.name === 'AbortError') return false;
    error.textContent = `Could not create planner: ${err?.message || 'Unknown error.'}`;
    document.getElementById('new-planner-modal').classList.add('open');
    return false;
  }
  return true;
}
async function handleDataImportChoiceFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    validatePlannerData(data);
    pendingPlannerImport = { data, fileName: file.name };
    const fileLabel = document.getElementById('planner-import-file-name');
    if (fileLabel) fileLabel.textContent = file.name;
    const error = document.getElementById('planner-import-error');
    if (error) error.textContent = '';
    document.getElementById('planner-import-personnel').checked = true;
    document.getElementById('planner-import-activities').checked = true;
    document.getElementById('planner-import-from').value = todayStr();
    document.getElementById('planner-import-to').value = '';
    updatePlannerImportPreview();
    const isAdmin = unlockedBossView();
    document.getElementById('planner-import-choices').style.display = isAdmin ? '' : 'none';
    document.getElementById('planner-import-selection').style.display = 'none';
    document.getElementById('planner-import-submit').style.display = '';
    document.getElementById('planner-import-submit').textContent = 'Load everything';
    document.getElementById('data-import-modal').classList.add('open');
  } catch (error) {
    showToast(`Could not open planner JSON: ${error?.message || 'Check the file format.'}`, 7000);
  } finally {
    event.target.value = '';
  }
}
async function loadSelectedPlannerFile() {
  if (!pendingPlannerImport?.data) return;
  const data = pendingPlannerImport.data;
  const fileName = pendingPlannerImport.fileName || '';
  try {
    if (!startupFileSelectionRequired && !confirm(`Load ${fileName || 'this planner'} as the active planner? This replaces the data currently open in this browser.`)) return;
    document.getElementById('planner-import-submit').disabled = true;
    document.getElementById('planner-import-choices').style.display = 'none';
    await applyLoadedPlannerData(data, { fileName, remoteUpdateSource: 'none', closeSettings: false });
    closePlannerImport();
    completeStartupFileSelection();
    showToast(`Loaded planner: ${fileName || 'selected file'}.`, 5000);
  } catch (error) {
    document.getElementById('planner-import-error').textContent = `Could not load planner: ${error?.message || 'Unknown error.'}`;
    document.getElementById('planner-import-choices').style.display = unlockedBossView() ? '' : 'none';
    document.getElementById('planner-import-submit').disabled = false;
  }
}
function continuePlannerImport() {
  if (!unlockedBossView() || !pendingPlannerImport) return;
  document.getElementById('planner-import-selection').style.display = '';
  document.getElementById('planner-import-advanced-button').style.display = 'none';
  updatePlannerImportPreview();
}
function openPlannerImport() {
  if (!unlockedBossView()) {
    showToast('Unlock Boss View to selectively merge planner data.', 5000);
    return;
  }
  if (startupFileSelectionRequired) {
    showToast('Open a planner file before importing selected data.', 5000);
    return;
  }
  document.getElementById('planner-import-modal-title').textContent = 'Import selected data';
  document.getElementById('planner-import-modal-description').textContent = 'Choose a source planner file and select the data to merge into the active planner.';
  pendingPlannerImport = null;
  document.getElementById('data-import-json-file').value = '';
  document.getElementById('planner-import-json-file').value = '';
  document.getElementById('planner-import-selection').style.display = 'none';
  document.getElementById('planner-import-advanced-button').style.display = '';
  document.getElementById('planner-import-file-name').textContent = 'No file selected';
  document.getElementById('planner-import-error').textContent = '';
  document.getElementById('planner-import-choices').style.display = 'none';
  document.getElementById('planner-import-submit').style.display = '';
  document.getElementById('planner-selective-submit').style.display = 'none';
  document.getElementById('planner-import-personnel').checked = true;
  document.getElementById('planner-import-activities').checked = true;
  document.getElementById('planner-import-from').value = todayStr();
  document.getElementById('planner-import-to').value = '';
  updatePlannerImportPreview();
  document.querySelectorAll('.modal-bg.open').forEach(modal => closeModal(modal.id));
  document.getElementById('data-import-modal').classList.add('open');
}
function closePlannerImport() { pendingPlannerImport = null; closeModal('data-import-modal'); }
async function handlePlannerImportFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const error = document.getElementById('planner-import-error');
  error.textContent = '';
  try {
    const source = JSON.parse(await file.text());
    validatePlannerData(source);
    pendingPlannerImport = { data: source, fileName: file.name };
    document.getElementById('planner-import-file-name').textContent = file.name;
    updatePlannerImportPreview();
    document.getElementById('planner-import-submit').disabled = false;
    document.getElementById('planner-import-selection').style.display = 'none';
    document.getElementById('planner-import-advanced-button').style.display = '';
    document.getElementById('planner-import-choices').style.display = unlockedBossView() ? '' : 'none';
    document.getElementById('data-import-modal').classList.add('open');
  } catch (err) {
    pendingPlannerImport = null;
    error.textContent = `Could not read planner file: ${err?.message || 'Check the JSON format.'}`;
    updatePlannerImportPreview();
  } finally { event.target.value = ''; }
}
async function commitPlannerImport() {
  if (!pendingPlannerImport) return;
  let plan;
  try {
    if (!unlockedBossView()) throw new Error('Unlock Boss View to selectively merge planner data.');
    plan = buildPlannerImportPlan(pendingPlannerImport.data, {
      includePersonnel: document.getElementById('planner-import-personnel').checked,
      includeActivities: document.getElementById('planner-import-activities').checked,
      onlyUnassignedDates: true,
      from: document.getElementById('planner-import-from').value,
      to: document.getElementById('planner-import-to').value,
    });
    if (!plan.newEmployees.length && !plan.newActivities.length && !Object.keys(plan.newAssignments).length) return;
    await mutateState('importSelectedPlannerData', () => {
      categories.push(...plan.newCategories);
      employees.push(...plan.newEmployees);
      activities.push(...plan.newActivities);
      appSettings.workCodes = normalizeWorkCodes([...(appSettings.workCodes || []), ...plan.newWorkCodes]);
      appSettings.activityTypes = normalizeActivityTypes([...(appSettings.activityTypes || []), ...plan.newActivityTypes]);
      activityShiftsMap = { ...activityShiftsMap, ...plan.newAssignments };
      nextEmpId = plan.nextEmpId; nextCatId = plan.nextCatId; nextActId = plan.nextActId;
      ensureEmployeeSortOrders(employees); ensureDepartmentOrders(); ensureSubdepartmentOrders();
      employees.sort((a, b) => a.name.localeCompare(b.name, 'nb', { sensitivity: 'base' }));
      activities.sort((a, b) => a.startDate.localeCompare(b.startDate));
      saveGridPreferences();
    }, { saveDisk: true });
  } catch (err) {
    document.getElementById('planner-import-error').textContent = `Import failed: ${err?.message || 'The planner could not be saved.'}`;
    return;
  }
  const addedPersonnel = plan.newEmployees.length, addedActivities = plan.newActivities.length;
  const addedAssignments = Object.keys(plan.newAssignments).length;
  closePlannerImport(); renderPage();
  showToast(`Imported ${addedPersonnel} personnel, ${addedActivities} activities, and ${addedAssignments} work assignments. Existing planner data was kept.`, 7000);
}
function importData(options = {}) {
  if (!options.replace && !options.required) { openPlannerImport(); return false; }
  if (options.replace && !confirm('Replace all active planner data with the selected full planner file? This cannot be undone from this import dialog.')) return false;
  document.querySelectorAll('.modal-bg.open').forEach(modal => closeModal(modal.id));
  if (!preferBrowserJsonFileInput && typeof window.showOpenFilePicker === 'function') {
    void importDataWithPicker(options);
    return false;
  }
  if (!preferBrowserJsonFileInput) showToast('Native file access is unavailable here. Using the browser file chooser instead.', 7000);
  return openJsonFileInput(options);
}

async function handleImportDataFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const requiredOpen = event.target.dataset.requiredOpen === 'true';
  try {
    await loadDataFile(file, null);
    if (!requiredOpen) showToast(`Opened JSON: ${file.name}.`, 5000);
    if (startupFileSelectionRequired) completeStartupFileSelection();
    document.querySelectorAll('.modal-bg.open').forEach(modal => closeModal(modal.id));
  } catch (err) {
    alert(`Could not open JSON planner: ${err?.message || 'Verify the file format and try again.'}`);
  } finally {
    delete event.target.dataset.requiredOpen;
    event.target.value = '';
  }
}

async function applyLoadedPlannerData(parsed, options = {}) {
  const handle = options.handle || null;
  const fileName = options.fileName || '';
  const source = options.remoteUpdateSource || 'none';
  const shouldCloseSettings = options.closeSettings !== false;
  loadFromData(parsed);
  pastActivitiesExpanded = false;
  activityPageOffset = 0;
  scheduleSectionFilter = '';
  hiddenEmployees = new Set();
  portableDefaultLoadIssue = '';
  if (handle) {
    await storeLocalBackupHandle(handle);
    if (lastLoadedFileHandle === handle && pendingRemoteSignatureNeedsCheck) {
      saveConflictRequiresManualSave = true;
    }
  } else {
    localBackupFileHandle = null;
    activeFileName = fileName || activeFileName;
    setRemoteUpdateSource(source);
  }
  saveGridPreferences();
  persistSettings();
  markFileSaved();
  applyTheme();
  applyAppName();
  try {
    await saveState(true);
  } catch (recoveryError) {
    alert('The planner is open, but browser recovery could not be updated. Save the JSON file after changes.');
  }
  if (shouldCloseSettings) closeModal('settings-modal');
  renderPage();
}

async function loadDataFile(file, handle, options = {}) {
  const text = await file.text();
  if (!text.trim()) {
    throw new Error('The selected JSON file is empty. Choose a valid planner backup instead of opening it as a blank planner.');
  }
  const parsed = JSON.parse(text);
  validatePlannerData(parsed);
  lastLoadedFileHandle = handle || null;
  lastLoadedFileSignature = handle ? plannerFileSignature(text) : null;
  saveConflictRequiresManualSave = false;
  if (handle) {
    lastSyncTime = parsed.savedAt || lastSyncTime;
    baseSnapshot = {
      employees: JSON.parse(JSON.stringify(parsed.employees || [])),
      activities: JSON.parse(JSON.stringify(parsed.activities || parsed.projects || [])),
      plannerMaps: plannerMapsFrom(parsed),
      data: JSON.parse(JSON.stringify(parsed)),
    };
  }
  await applyLoadedPlannerData(parsed, {
    handle,
    fileText: text,
    fileName: file.name || '',
    remoteUpdateSource: handle ? 'file-handle' : 'none',
  });
  if (handle) {
    await createBackupIfNeeded({ notifyOnly: true });
  }
}

function validatePlannerData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid JSON payload');
  const employeeList = data.employees;
  const activityList = data.activities || data.projects;
  const rawStatusCandidates = [data.statuses, data.statusTypes, data.dailyStatuses, data.absenceCodes, data.absenceTypes, data.dailyStatusTypes, data.workCodes, data.workTimeCodes, data.appSettings?.dailyStatuses, data.appSettings?.absenceCodes, data.appSettings?.absenceTypes, data.appSettings?.workCodes, data.appSettings?.workTimeCodes];
  const statusDefinitions = rawStatusCandidates.find(value => Array.isArray(value) && value.length);
  const legacyStatusList = statusDefinitions
    || (data.dailyStatusesSeparated !== true ? (data.activityTypes?.length ? data.activityTypes : data.appSettings?.activityTypes) : null)
    || (data.workCodes?.length || data.workTimeCodes?.length || data.appSettings?.workCodes?.length || data.appSettings?.workTimeCodes?.length ? [] : null);
  const statusList = Array.isArray(legacyStatusList) ? normalizeLegacyDailyStatuses(legacyStatusList) : legacyStatusList;
  if (!Array.isArray(employeeList) || !Array.isArray(activityList) || !Array.isArray(statusList)) {
    throw new Error('Planner JSON is missing employees, activities, or statuses');
  }
  statusList.forEach(status => {
    if (!status || typeof status !== 'object' || Array.isArray(status)) throw new Error('Invalid daily status definition');
    if (!String(status.key || status.code || status.name || status.label || status.id || '').trim()) throw new Error('Daily status is missing key');
    if (status.isAbsence != null && typeof status.isAbsence !== 'boolean') throw new Error('Daily status absence flag is invalid');
    if (status.isOutOfOffice != null && typeof status.isOutOfOffice !== 'boolean') throw new Error('Daily status out-of-office flag is invalid');
  });
  const uniqueIds = (items, label) => {
    const ids = items.map(item => Number(item?.id));
    if (ids.some(id => !Number.isFinite(id)) || new Set(ids).size !== ids.length) throw new Error(`Invalid or duplicate ${label} IDs`);
    return new Set(ids);
  };
  const employeeIds = uniqueIds(employeeList, 'employee');
  const activityIds = uniqueIds(activityList, 'activity');
  const dutyTypes = normalizeDutyTypes(data.appSettings?.dutyTypes || []);
  const dutyTypeIds = new Set(dutyTypes.map(type => type.id));
  if (data.dutyAssignments != null && !Array.isArray(data.dutyAssignments)) throw new Error('Invalid duty assignments');
  const dutyAssignmentIds = new Set();
  const dutySlotKeys = new Set();
  for (const assignment of data.dutyAssignments || []) {
    const id = String(assignment?.id || '');
    const dutyTypeId = String(assignment?.dutyTypeId || '');
    const employeeId = Number(assignment?.employeeId);
    if (!id || dutyAssignmentIds.has(id) || !dutyTypeIds.has(dutyTypeId) || !employeeIds.has(employeeId) || !isValidIsoDate(assignment?.date)) throw new Error(`Invalid duty assignment "${id || '(missing ID)'}"`);
    dutyAssignmentIds.add(id);
    const slotKey = `${dutyTypeId}_${assignment.date}`;
    if (dutySlotKeys.has(slotKey)) throw new Error(`Duplicate duty assignment for type/date "${slotKey}"`);
    dutySlotKeys.add(slotKey);
    const startTime = normalizeDutyTime(assignment.startTime, '07:00');
    const endTime = normalizeDutyTime(assignment.endTime, '07:00');
    const intervalHours = timeRangeHours(`${startTime.replace(':', '')}-${endTime.replace(':', '')}`);
    if (!Number.isFinite(intervalHours) || intervalHours <= 0 || intervalHours > 24) throw new Error(`Duty assignment "${id}" has an invalid interval`);
    if (assignment.status != null && !['planned', 'confirmed'].includes(assignment.status)) throw new Error(`Duty assignment "${id}" has an invalid status`);
  }
  const meetingIds = new Set();
  if (data.meetings != null && !Array.isArray(data.meetings)) throw new Error('Invalid meetings');
  for (const meeting of data.meetings || []) {
    const meetingId = String(meeting?.id || '');
    if (!meetingId || meetingIds.has(meetingId)) throw new Error('Invalid or duplicate meeting IDs');
    meetingIds.add(meetingId);
    if (!isValidIsoDate(meeting.date)) throw new Error(`Meeting "${meetingId}" has an invalid date`);
    if (meeting.endDate && (!isValidIsoDate(meeting.endDate) || meeting.endDate < meeting.date)) throw new Error(`Meeting "${meetingId}" has an invalid end date`);
    if ((meeting.participantIds || []).some(id => !employeeIds.has(Number(id))) || (meeting.responsibleId != null && !employeeIds.has(Number(meeting.responsibleId)))) throw new Error(`Meeting "${meetingId}" contains an unknown employee`);
  }
  if (data.meetingTypes != null && (!Array.isArray(data.meetingTypes) || data.meetingTypes.some(type => !type || typeof type.id !== 'string' || typeof type.name !== 'string'))) throw new Error('Invalid meeting types');
  const statusKeys = new Set();
  statusList.forEach(status => {
    if (!status || typeof status !== 'object' || Array.isArray(status)) throw new Error('Daily status contains invalid data');
    const statusKey = String(status.key || '').trim();
    const statusLabel = String(status.label || status.name || '').trim();
    const statusAbbr = String(status.abbr || status.initial || '').trim();
    const statusColor = String(status.color || '').trim();
    if (!Number.isFinite(Number(status.id)) || !statusKey || !statusLabel || !statusAbbr) {
      throw new Error('Daily status is missing required fields');
    }
    if (statusKeys.has(statusKey)) throw new Error('Daily status keys must be unique');
    statusKeys.add(statusKey);
    if (!/^#[0-9a-fA-F]{3,8}$/.test(statusColor)) throw new Error('Daily status has an invalid color');
    if (status.isAbsence != null && typeof status.isAbsence !== 'boolean') throw new Error('Daily status has an invalid absence flag');
    if (status.isOutOfOffice != null && typeof status.isOutOfOffice !== 'boolean') throw new Error('Daily status has an invalid out-of-office flag');
  });
  const legacyCodeStatuses = [data.absenceCodes, data.absenceTypes, data.workCodes, data.workTimeCodes, data.appSettings?.absenceCodes, data.appSettings?.absenceTypes, data.appSettings?.workCodes, data.appSettings?.workTimeCodes]
    .flatMap(value => Array.isArray(value) ? value : [])
    .flatMap(code => {
      const identifiers = [code.key, code.code, code.id, code.name, code.label].map(value => String(value || '').trim()).filter(Boolean);
      return isLegacyAbsenceStatus(code) ? identifiers : identifiers.filter(value => /^\d+$/.test(value) || /^[A-Z][A-Z0-9_-]{1,11}$/.test(value));
    });
  const validEntryStatuses = new Set(['at_work', ...statusKeys, ...legacyCodeStatuses]);
  activityList.forEach(activity => {
    const participants = Array.isArray(activity.participants) ? activity.participants : (activity.employeeIds || []).map(id => ({ id }));
    if (!Array.isArray(participants) || participants.some(participant => !employeeIds.has(Number(participant?.id)))) {
      throw new Error('Activity contains an unknown employee');
    }
  });
  if (data.entriesMap != null && (typeof data.entriesMap !== 'object' || Array.isArray(data.entriesMap))) throw new Error('Invalid daily entries');
  // Auto-clean orphaned daily entries (employee no longer exists)
  if (data.entriesMap) {
    Object.entries(data.entriesMap).forEach(([key, value]) => {
      const separator = key.indexOf('_');
      if (separator < 1 || !employeeIds.has(Number(key.slice(0, separator)))) {
        data.entriesMap[key] = null;
        return;
      }
      if (value === null) return;
      if (typeof value === 'string') {
        if (!validEntryStatuses.has(value)) data.entriesMap[key] = null;
        return;
      }
      if (!value || typeof value !== 'object' || Array.isArray(value)) { data.entriesMap[key] = null; return; }
      const statusKey = String(value.status || 'at_work').trim() || 'at_work';
      if (!validEntryStatuses.has(statusKey)) data.entriesMap[key] = null;
      else if (value.durationType != null && !['fullday', '24hours', 'time'].includes(value.durationType)) data.entriesMap[key] = null;
      else if (value.durationType === 'time' && (typeof value.time !== 'string' || !timeRangeHours(value.time))) data.entriesMap[key] = null;
    });
  }
  if (data.overtimeMap != null && (typeof data.overtimeMap !== 'object' || Array.isArray(data.overtimeMap))) throw new Error('Invalid overtime entries');
  // Auto-clean orphaned overtime entries (employee no longer exists)
  if (data.overtimeMap) {
    Object.entries(data.overtimeMap).forEach(([key, value]) => {
      if (value === null) return;
      const separator = key.indexOf('_');
      const date = key.slice(separator + 1);
      const hours = Number(value?.hours);
      if (separator < 1 || !employeeIds.has(Number(key.slice(0, separator))) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(hours) || hours < 0 || hours > 24) {
        data.overtimeMap[key] = null;
      }
    });
  }
  if (data.unavailableMap != null && (typeof data.unavailableMap !== 'object' || Array.isArray(data.unavailableMap))) throw new Error('Invalid unavailability entries');
  if (data.unavailableMap) {
    Object.entries(data.unavailableMap).forEach(([key, value]) => {
      const separator = key.indexOf('_');
      const date = key.slice(separator + 1);
      if (separator < 1 || !employeeIds.has(Number(key.slice(0, separator))) || !isValidIsoDate(date)) {
        delete data.unavailableMap[key];
        return;
      }
      if (value === null) return;
      if (typeof value === 'string') data.unavailableMap[key] = { reason: value.trim().slice(0, 240) };
      else if (!value || typeof value !== 'object' || Array.isArray(value)) data.unavailableMap[key] = { reason: '' };
      else data.unavailableMap[key] = { reason: String(value.reason || '').trim().slice(0, 240) };
    });
  }
  if (data.activityShiftsMap != null && (typeof data.activityShiftsMap !== 'object' || Array.isArray(data.activityShiftsMap))) throw new Error('Invalid activity assignments');
  // Auto-clean orphaned activity assignments (employee or activity no longer exists)
  if (data.activityShiftsMap) {
    Object.keys(data.activityShiftsMap).forEach(key => {
      const parts = key.split('_');
      if (parts.length !== 3 || !employeeIds.has(Number(parts[0])) || !activityIds.has(Number(parts[2])) || !/^\d{4}-\d{2}-\d{2}$/.test(parts[1])) {
        delete data.activityShiftsMap[key];
      } else if (data.activityShiftsMap[key] && typeof data.activityShiftsMap[key] === 'object') {
        data.activityShiftsMap[key].lifecycle = data.activityShiftsMap[key].lifecycle === 'planned' ? 'planned' : 'confirmed';
      }
    });
  }
  if (data.unavailableMap) {
    Object.keys(data.unavailableMap).forEach(key => {
      const separator = key.indexOf('_');
      const date = key.slice(separator + 1);
      if (separator < 1 || !employeeIds.has(Number(key.slice(0, separator))) || !isValidIsoDate(date)) delete data.unavailableMap[key];
    });
  }
  if (data.shiftRotationMap != null && (typeof data.shiftRotationMap !== 'object' || Array.isArray(data.shiftRotationMap))) throw new Error('Invalid shift rotation assignments');
  // Auto-clean orphaned shift rotation assignments (employee no longer exists)
  if (data.shiftRotationMap) {
    Object.entries(data.shiftRotationMap).forEach(([key, value]) => {
      const parts = key.split('_');
      if (parts.length !== 2 || !employeeIds.has(Number(parts[0])) || !isValidIsoDate(parts[1])) {
        data.shiftRotationMap[key] = null;
      } else if (value !== null && !['normal', 'day', 'evening', 'night', 'turn', 'leave', 'overtime'].includes(typeof value === 'string' ? value : value?.shift)) {
        data.shiftRotationMap[key] = null;
      } else if (value?.shift === 'overtime' && !timeRangeHours(value.time)) {
        data.shiftRotationMap[key] = null;
      }
    });
  }
}

// ═══ DATA STATE ══════════════════════════════════════════════════════════════
let currentPage = 'grid';
let gridYear = new Date().getFullYear();
let summaryYear = new Date().getFullYear();
let summaryPeriod = 'year';
let summaryMonthValue = `${summaryYear}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
let summaryWeekValue = isoWeekStringFromDate(new Date());
let workloadPeriod = 'year';
let workloadAnchorDate = fmt(new Date());
let dashboardRosterSort = 'department';
let dashboardScopeFilter = lsGet('teamManagerDashboardScope') || '';
let boardYear = new Date().getFullYear();
let boardFilters = { dept: '', section: '', status: 'all', search: '' };
let statusBoardSubview = 'training';
let summarySortKey = 'people', summarySortDir = 'asc';
let summaryViewMode = 'table';
let summarySelectedEmployeeIds = null;
let summaryGraphMetric = 'total';
let summaryGraphMeasure = 'hours';
let summaryGraphDir = 'desc';
let summaryColumnsDraft = null;
let collapsedSummaryTeams = new Set();
let summaryGlobalRankingCollapsed = false;
let empSearch = '', empFilterDept = '', empFilterCatId = null;
let inactivePersonnelCollapsed = true;
let scheduleSectionFilter = '';
let deptColorsExpanded = false;
let collapsedPersonnelSections = new Set();
let collapsedPersonnelDepartments = new Set();
let openPersonnelColorGroups = new Set();
let draggedPersonnelId = null;
let hierarchyOrderExpanded = false;
let hiddenEmployees = new Set();
let hiddenEmployeesDraft = null;
let inactiveEmployeeDisplayMode = 'greyed';
let pastActivitiesExpanded = false;
let activityPageOffset = 0;

function activityPageCapacity() {
  // Cap the activity panel at 12 rows, scaling down for shorter viewports.
  return Math.max(6, Math.min(12, Math.floor((window.innerHeight - 420) / 42)));
}
function setScheduleActivityCount() {
  const yearStart = `${gridYear}-01-01`;
  const yearEnd = `${gridYear}-12-31`;
  const filter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  return activities.filter(activity => activity.startDate <= yearEnd && activity.endDate >= yearStart && activityVisibleForScheduleSection(activity)
    && (filter === 'all' || activityStatus(activity) === filter)
    && (pastActivitiesExpanded || activity.endDate >= todayStr())).length;
}
function scheduleActivityWindow() {
  const { start, end } = scheduleRange();
  const today = todayStr();
  const filter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  const candidates = activities
    .filter(activity => activity.startDate <= end && activity.endDate >= start && activityVisibleForScheduleSection(activity))
    .filter(activity => (filter === 'all' || activityStatus(activity) === filter)
      && (pastActivitiesExpanded || activity.endDate >= today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate) || a.name.localeCompare(b.name));
  const pageSize = activityPageCapacity();
  const maxOffset = Math.max(0, candidates.length - pageSize);
  activityPageOffset = Math.min(Math.max(0, activityPageOffset), maxOffset);
  const visible = gridViewMode === 'timeline'
    ? candidates
    : candidates.slice(activityPageOffset, activityPageOffset + pageSize);
  return { candidates, pageSize, maxOffset, visible };
}
function setActivityWindowForId(activityId, alignEnd = false) {
  const { candidates, pageSize, maxOffset } = scheduleActivityWindow();
  const index = candidates.findIndex(activity => Number(activity.id) === Number(activityId));
  if (index < 0) return false;
  activityPageOffset = Math.min(Math.max(0, index - (alignEnd ? pageSize - 1 : Math.floor(pageSize / 3))), maxOffset);
  return true;
}

function activityPageOffsetFor(direction) {
  const { pageSize, maxOffset } = scheduleActivityWindow();
  return Math.min(Math.max(0, activityPageOffset + direction), maxOffset);
}

function changeActivityPage(direction) {
  const nextOffset = activityPageOffsetFor(direction);
  if (nextOffset === activityPageOffset) return false;
  activityPageOffset = nextOffset;
  const scroll = document.getElementById('grid-scroll');
  const horizontalPosition = scroll?.scrollLeft || 0;
  renderGridBody(scheduleDays(), todayStr());
  requestAnimationFrame(() => {
    const updatedScroll = document.getElementById('grid-scroll');
    if (updatedScroll) updatedScroll.scrollLeft = horizontalPosition;
  });
  return true;
}
let highlightedScheduleEmployeeId = null;
let gridViewMode = 'all';
let scheduleSubview = 'activities';
let scheduleSubViewDates = { month: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`, selected: todayStr() };
let meetingsScopeFilter = '';
let meetingsViewMode = 'month';
let meetingsWeekAnchor = todayStr();
let meetings = [];
let dutyAssignments = [];
let selectedDutyTypeId = '';
let workScheduleHistory = {};
let changeLog = [];
let meetingParticipantFilter = '';
let meetingParticipantSearch = '';
let meetingParticipantSelection = new Set();
const meetingParticipantHierarchyFilters = { department: '', section: '', process: '', team: '' };
const meetingParticipantResponsibleFilters = { search: '', department: '', section: '', process: '', team: '' };
let meetingTypes = [
  { id: 'meeting', name: 'Meeting', color: '#2563eb' },
  { id: 'briefing', name: 'Briefing', color: '#0f766e' },
  { id: 'orientation', name: 'Orientation', color: '#7c3aed' },
  { id: 'other', name: 'Other', color: '#64748b' },
];
let gridPeriod = 'year';
let scheduleAnchorDate = todayStr();
let dutySelectedTypeId = '';
let dutySelection = new Set();
let dutySelectionAnchor = null;
let suppressDutyCellClick = false;
let dutyPlannerInitialScrollPending = true;
let dutyEligibilityDraftIds = new Set();
let dutyEligibilityOriginalIds = new Set();
let dutyEligibilityForTypeId = '';
const dutyEligibilityFilters = { search: '', department: '', section: '', process: '', team: '' };
let appZoom = 100;
let collapsedGridSections = { activities: false, holidays: false, employees: false };

let employees = [], categories = [], statuses = [], activities = [], courses = [], courseStatuses = {}, requirements = [], requirementRecords = {};
let departmentOrder = {}, subdepartmentOrder = {}, hierarchyOrder = normalizeHierarchyOrderTree();
let entriesMap = {}, activityShiftsMap = {}, shiftRotationMap = {}, overtimeMap = {}, cellNotesMap = {}, unavailableMap = {}, workScheduleChecksMap = {};
let rotationDragSelection = null;
let nextEmpId = 1, nextActId = 1, nextStatusId = 1, nextCatId = 1;

let pickerEmpId = null, pickerDate = null, pickerSelectedStatus = null;
let pickerStatusLifecycle = 'confirmed';
let pickerWorkTimeLifecycles = {};
let pickerDates = [];
let pickerOvertimeExpanded = false;
let pendingActivityPreset = null;
let quickActivityTypeReturn = false;
let cellSelection = { active: false, empId: null, startDate: null, endDate: null, dates: [] };
let activityRangeSelection = { active: false, rowKey: null, startDate: null, endDate: null, dates: [] };
let holidayRangeSelection = { active: false, startDate: null, endDate: null, dates: [] };
let pendingHolidayRange = null;
let suppressCellClick = false;
let suppressActivityCellClick = false;
let pendingRangeSelection = null;
let editingEmpId = null, editingActId = null, editingStatusId = null, editingDailyStatusId = null, editingCatId = null, editingShiftTemplateId = null;
let selectedActColor = PALETTE[0], selectedParticipants = [], selectedStatusColor = PALETTE[0], selectedDailyStatusColor = PALETTE[0], selectedWorkCodeColor = '#3b82f6', selectedCatColor = PALETTE[7], selectedEmpCatIds = [];
let selectedPersonnelIds = new Set();
let hasUnsavedChanges = false;
let undoStack = [];
let autoSaveTimer = null;
let workwheelDiskSaveTimer = null;
let lastSyncTime = null;
let baseSnapshot = null;
let lastLoadedFileSignature = null;
let lastLoadedFileHandle = null;
let saveConflictRequiresManualSave = false;
let manualSaveInProgress = false;
let pendingRemoteSignatureNeedsCheck = false;
let remoteUpdatePollTimer = null;
let remoteUpdateCheckInFlight = false;
let pendingRemoteRefreshData = null;
let pendingRemoteRefreshSavedAt = null;
let syncStatusState = 'updated';
let startupFileSelectionRequired = false;
let bossSessionActive = false;
let teamReportSelectedActivityIds = null;

// ═══ STATE MUTATION ENGINE ═══════════════════════════════════════════════════
function changeLogSnapshot() {
  return {
    entriesMap: JSON.parse(JSON.stringify(entriesMap || {})),
    activityShiftsMap: JSON.parse(JSON.stringify(activityShiftsMap || {})),
    overtimeMap: JSON.parse(JSON.stringify(overtimeMap || {})),
    cellNotesMap: JSON.parse(JSON.stringify(cellNotesMap || {})),
    unavailableMap: JSON.parse(JSON.stringify(unavailableMap || {})),
    activities: JSON.parse(JSON.stringify(activities || [])),
  };
}
function changeLogEqual(left, right) { return JSON.stringify(left ?? null) === JSON.stringify(right ?? null); }
function changeLogEmployeeName(id, snapshot) {
  return employees.find(employee => Number(employee.id) === Number(id))?.name
    || snapshot?.activities?.flatMap(activity => activity.participants || []).find(participant => Number(participant.id) === Number(id))?.name
    || `Employee ${id}`;
}
function changeLogValuePresent(mapName, value) {
  if (value == null || value === false || value === '') return false;
  if (mapName === 'activityShiftsMap') return value.assigned !== false && value.excluded !== true;
  return true;
}
function changeLogKind(entry) {
  if (['added', 'removed', 'changed'].includes(entry.changeType)) return entry.changeType;
  const summary = String(entry.summary || '').toLocaleLowerCase('nb-NO');
  if (/\b(updated|changed|edited)\b/.test(summary) || summary.includes('added or updated')) return 'changed';
  if (/\b(removed|cleared|deleted)\b/.test(summary)) return 'removed';
  if (/\b(added|created)\b/.test(summary)) return 'added';
  return 'changed';
}
function appendPlannerChangeLog(before, actionName) {
  const entries = [];
  let entryIndex = 0;
  const addEntry = data => entries.push({ id: `change-${Date.now()}-${entryIndex++}-${Math.random().toString(36).slice(2, 8)}`, timestamp: new Date().toISOString(), ...data });
  const readCellKey = key => {
    const match = /^(\d+)_(\d{4}-\d{2}-\d{2})(?:_(\d+))?$/.exec(key);
    return match ? { employeeId: Number(match[1]), date: match[2], activityId: match[3] ? Number(match[3]) : null } : {};
  };
  const maps = [
    ['entriesMap', 'Daily status'], ['activityShiftsMap', 'Activity assignment'],
    ['overtimeMap', 'Overtime'], ['cellNotesMap', 'Cell note'], ['unavailableMap', 'Unavailable'],
  ];
  const currentMaps = { entriesMap, activityShiftsMap, overtimeMap, cellNotesMap, unavailableMap };
  maps.forEach(([mapName, label]) => {
    const oldMap = before[mapName] || {};
    const newMap = currentMaps[mapName] || {};
    const keys = new Set([...Object.keys(oldMap), ...Object.keys(newMap)]);
    keys.forEach(key => {
      if (changeLogEqual(oldMap[key], newMap[key])) return;
      const previousPresent = changeLogValuePresent(mapName, oldMap[key]);
      const currentPresent = changeLogValuePresent(mapName, newMap[key]);
      const changeType = !previousPresent && currentPresent ? 'added' : (previousPresent && !currentPresent ? 'removed' : 'changed');
      const { employeeId, date, activityId } = readCellKey(key);
      if (!employeeId || !date) return;
      const employeeName = changeLogEmployeeName(employeeId, before);
      const activity = activityId == null ? null : activities.find(item => Number(item.id) === activityId) || before.activities.find(item => Number(item.id) === activityId);
      const activityName = activity?.name || '';
      let detail = label;
      if (mapName === 'entriesMap') {
        const value = newMap[key];
        const status = value ? siFor(value.status) : null;
        detail = value ? `Daily status set${status ? ` to ${status.label}` : ''}` : 'Daily status cleared';
      } else if (mapName === 'activityShiftsMap') {
        const value = newMap[key];
        const assignment = value ? activityAssignment(key) : null;
        const code = assignment?.workCodeId ? (appSettings.workCodes || []).find(item => String(item.id) === String(assignment.workCodeId)) : null;
        detail = value && assignment?.assigned && !assignment.excluded
          ? `Work assignment set${code ? ` · ${code.abbreviation}` : ''}${assignment.shift ? ` · ${assignment.shift}` : ''}`
          : 'Work assignment cleared';
      } else if (mapName === 'overtimeMap') detail = newMap[key] ? `Overtime set · ${formatHoursNumber(newMap[key].hours)}h` : 'Overtime cleared';
      else if (mapName === 'cellNotesMap') detail = newMap[key] ? 'Cell note added or updated' : 'Cell note cleared';
      else if (mapName === 'unavailableMap') detail = newMap[key] ? 'Marked unavailable' : 'Unavailable cleared';
      addEntry({ category: 'cell', changeType, summary: `${employeeName} · ${date}${activityName ? ` · ${activityName}` : ''}: ${detail}`, employeeId, employeeName, date, activityId, activityName });
    });
  });
  const beforeActivities = new Map((before.activities || []).map(activity => [Number(activity.id), activity]));
  const afterActivities = new Map((activities || []).map(activity => [Number(activity.id), activity]));
  for (const [id, activity] of afterActivities) {
    const previous = beforeActivities.get(id);
    if (!previous) {
      addEntry({ category: 'activity', changeType: 'added', summary: `Activity created: ${activity.name}`, date: activity.startDate, activityId: id, activityName: activity.name });
      continue;
    }
    const oldIds = new Set((previous.participants || []).map(participant => Number(participant.id)));
    const newIds = new Set((activity.participants || []).map(participant => Number(participant.id)));
    [...newIds].filter(employeeId => !oldIds.has(employeeId)).forEach(employeeId => {
      const name = changeLogEmployeeName(employeeId, before);
      addEntry({ category: 'activity', changeType: 'added', summary: `${name} added to activity: ${activity.name}`, employeeId, employeeName: name, date: activity.startDate, activityId: id, activityName: activity.name });
    });
    [...oldIds].filter(employeeId => !newIds.has(employeeId)).forEach(employeeId => {
      const name = changeLogEmployeeName(employeeId, before);
      addEntry({ category: 'activity', changeType: 'removed', summary: `${name} removed from activity: ${activity.name}`, employeeId, employeeName: name, date: activity.startDate, activityId: id, activityName: activity.name });
    });
    const metadataChanged = ['name','startDate','endDate','project','order','billing'].some(key => String(previous[key] || '') !== String(activity[key] || ''));
    if (metadataChanged) addEntry({ category: 'activity', changeType: 'changed', summary: `Activity details updated: ${activity.name}`, date: activity.startDate, activityId: id, activityName: activity.name });
  }
  for (const [id, activity] of beforeActivities) if (!afterActivities.has(id)) addEntry({ category: 'activity', changeType: 'removed', summary: `Activity deleted: ${activity.name}`, date: activity.startDate, activityId: id, activityName: activity.name });
  if (!entries.length) return;
  changeLog = normalizeChangeLog([...changeLog, ...entries]);
  if (currentPage === 'grid' && scheduleSubview === 'activities') renderChangeLogPreview();
}
async function mutateState(actionName, updateFn, options = { saveDisk: true }) {
  const before = changeLogSnapshot();
  recordUndo();
  try {
    await updateFn();
  } catch (err) {
    console.error(`Mutation failed: ${actionName}`, err);
    showToast(`Could not save ${actionName.replace(/([A-Z])/g, ' $1').toLowerCase()}: ${err instanceof Error ? err.message : String(err)}`, 7000);
    return false;
  }
  appendPlannerChangeLog(before, actionName);
  markUnsaved();
  try {
    await saveState();
  } catch (err) {
    console.error(`Could not persist mutation: ${actionName}`, err);
    showToast(`Change applied in memory, but could not be saved to browser recovery: ${err instanceof Error ? err.message : String(err)}`, 8000);
    updateSbStatus();
    return true;
  }

  if ((options.saveDisk || appSettings.autoSaveEnabled !== false) && canUseFileSystemSave() && !localBackupFileHandle && appSettings.autoSaveEnabled !== false) {
    try {
      await saveLocalBackupFile(false);
      markFileSaved();
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.warn(`Could not select a JSON file for ${actionName}:`, err?.message || err);
        showToast('Your change is in browser recovery only. Choose the shared data.json file to save it.', 9000);
      }
    }
  } else if (options.saveDisk || appSettings.autoSaveEnabled !== false) {
    if (canUseFileSystemSave() && localBackupFileHandle) {
      try {
        await writeLocalBackupFile(localBackupFileHandle);
        markFileSaved();
      } catch (err) {
        console.warn(`Direct disk write skipped (${actionName}):`, err.message);
        if (saveConflictRequiresManualSave) showToast('The shared file changed. Your edits are retained; use Save Changes to review the merged data before writing.', 10000);
      }
    }
    updateSbStatus();
  }
  return true;
}

function updateUndoButton() {
  const button = document.getElementById('undo-btn');
  if (!button) return;
  button.disabled = undoStack.length === 0;
  button.style.opacity = button.disabled ? '.5' : '';
}
function recordUndo() {
  undoStack.push(JSON.parse(JSON.stringify({
    appSettings: { ...appSettings, departmentColors: { ...(appSettings.departmentColors || {}) }, dutyTypes: normalizeDutyTypes(appSettings.dutyTypes) },
    employees, departmentOrder, subdepartmentOrder, hierarchyOrder, categories, statuses, activities, meetings, dutyAssignments, meetingTypes, workScheduleHistory, changeLog, courses, courseStatuses, requirements, requirementRecords, entriesMap, activityShiftsMap, shiftRotationMap, overtimeMap, cellNotesMap, unavailableMap, workScheduleChecksMap,
    nextEmpId, nextActId, nextStatusId, nextCatId,
  })));
  if (undoStack.length > 20) undoStack.shift();
  updateUndoButton();
}
async function undoLastChange() {
  const previous = undoStack.pop();
  if (!previous) return;
  ({ appSettings, employees, departmentOrder = {}, subdepartmentOrder = {}, hierarchyOrder = normalizeHierarchyOrderTree(), categories, statuses, activities, meetings, dutyAssignments = [], meetingTypes, workScheduleHistory = {}, changeLog = [], courses, courseStatuses, requirements, requirementRecords, entriesMap, activityShiftsMap, shiftRotationMap, overtimeMap, cellNotesMap, unavailableMap, workScheduleChecksMap, nextEmpId, nextActId, nextStatusId, nextCatId } = previous);
  shiftRotationMap ||= {};
  overtimeMap ||= {};
  meetings = normalizeMeetings(meetings || []);
  appSettings.dutyTypes = normalizeDutyTypes(appSettings.dutyTypes);
  dutyAssignments = normalizeDutyAssignments(dutyAssignments, employees, appSettings.dutyTypes);
  meetingTypes = normalizeMeetingTypes(meetingTypes || []);
  workScheduleHistory = normalizeWorkScheduleHistory(workScheduleHistory);
  changeLog = normalizeChangeLog(changeLog);
  if (appSettings && typeof appSettings === 'object') {
    const merged = { ...appSettings, departmentColors: { ...(appSettings.departmentColors || {}) } };
    Object.assign(appSettings, merged);
  }
  markUnsaved();
  await saveState();
  if (canUseFileSystemSave() && !localBackupFileHandle && appSettings.autoSaveEnabled !== false) {
    try {
      await saveLocalBackupFile(false);
      markFileSaved();
    } catch (err) {
      if (err?.name !== 'AbortError') showToast('Undo is in browser recovery only. Choose the shared data.json file to save it.', 8000);
    }
  } else if (canUseFileSystemSave() && localBackupFileHandle && appSettings.autoSaveEnabled !== false) {
    try {
      await writeLocalBackupFile(localBackupFileHandle);
      markFileSaved();
    } catch (err) {
      console.warn('Direct disk write skipped (undoLastChange):', err.message);
    }
  }
  updateUndoButton();
  updateSbStatus();
  renderPage();
}

function updateSaveButton() {
  const button = document.getElementById('save-btn');
  if (!button) return;
  button.style.display = '';
  button.disabled = startupFileSelectionRequired || (!hasUnsavedChanges && !!activeFileName);
  const label = hasUnsavedChanges ? 'Save Changes' : 'Save';
  button.innerHTML = `${svgIcon('save')}<span class="sidebar-item-label">${label}</span>`;
  button.setAttribute?.('aria-label', label);
  if (button.dataset) button.dataset.sidebarTitle = label;
  if (sidebarMode === 'autohide') button.title = label;
  button.classList.toggle('unsaved-action', hasUnsavedChanges && !startupFileSelectionRequired);
  updateSyncButton();
}
function markUnsaved() {
  hasUnsavedChanges = true;
  persistFileMeta();
  updateSaveButton();
  updateSbStatus();
}
function scheduleAutoSave() {
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  markUnsaved();
  if (appSettings.autoSaveEnabled === false) return;
  autoSaveTimer = setTimeout(() => {
    saveState(true).catch(err => console.warn('Auto-save failed:', err.message));
  }, 800);
}
function scheduleWorkwheelAutoSave() {
  scheduleAutoSave();
  if (workwheelDiskSaveTimer) clearTimeout(workwheelDiskSaveTimer);
  if (appSettings.autoSaveEnabled === false || !canUseFileSystemSave() || !localBackupFileHandle) return;
  workwheelDiskSaveTimer = setTimeout(async () => {
    workwheelDiskSaveTimer = null;
    try {
      await writeLocalBackupFile(localBackupFileHandle);
      markFileSaved();
      updateSbStatus();
    } catch (error) {
      console.warn('Workwheel planner-file auto-save failed:', error?.message || error);
      markUnsaved();
      updateSbStatus();
      showToast(`Workwheel changes are in browser recovery, but could not be written to the planner file: ${error?.message || 'save failed'}`, 8000);
    }
  }, 800);
}
window.addEventListener('beforeunload', event => {
  if (!hasUnsavedChanges) return;
  event.preventDefault();
  event.returnValue = 'You have unsaved changes.';
});

function safeColor(c) { return /^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) ? c : PALETTE[0]; }
function loadFromData(data) {
  const normalized = normalizeStateVersion(data || {});
  meetingTypes = normalizeMeetingTypes(normalized.meetingTypes);
  meetings = normalizeMeetings(normalized.meetings, meetingTypes);
  appSettings.dutyTypes = normalizeDutyTypes(normalized.appSettings?.dutyTypes || appSettings.dutyTypes);
  workScheduleHistory = normalizeWorkScheduleHistory(normalized.workScheduleHistory);
  changeLog = normalizeChangeLog(normalized.changeLog);
  pendingRemoteRefreshData = null;
  pendingRemoteRefreshSavedAt = null;
  lastSyncTime = normalized.savedAt || new Date().toISOString();
  undoStack = [];
  updateUndoButton();
  if (typeof loadWorkwheelFromPlanner === 'function') loadWorkwheelFromPlanner(normalized.workwheelData);
  if (normalized.appSettings) {
    const localSettings = Object.fromEntries(LOCAL_ONLY_APP_SETTING_KEYS.map(key => [key, appSettings[key]]));
    appSettings = { ...appSettings, ...normalized.appSettings, ...localSettings };
    if (appSettings.appName === 'Team Manager' || appSettings.appName === 'ATLAS') appSettings.appName = 'Organisation';
    appSettings.coreWorkdayRange = normalizeCoreWorkdayRange(appSettings.coreWorkdayRange, '0730-1500');
    appSettings.coreHoursPerDay = timeRangeHours(appSettings.coreWorkdayRange) || 7.5;
    appSettings.shiftRotationEnabled = appSettings.shiftRotationEnabled === true;
    appSettings.shiftRotationRanges = normalizeShiftRotationRanges(appSettings.shiftRotationRanges);
    appSettings.dutyTypes = normalizeDutyTypes(appSettings.dutyTypes);
    appSettings.holidays = Array.isArray(appSettings.holidays) ? appSettings.holidays : [];
    appSettings.specialDays = normalizeSpecialDays(appSettings.specialDays);
    appSettings.importantDates = normalizeImportantDates(appSettings.importantDates);
  }
  appSettings.departmentColors = normalized.departmentColors && typeof normalized.departmentColors === 'object'
    ? Object.fromEntries(Object.entries(normalized.departmentColors).map(([dept, value]) => [String(dept), normalizeHexColor(value)]))
    : {};
  appSettings.subdepartmentColors = normalized.subdepartmentColors && typeof normalized.subdepartmentColors === 'object'
    ? Object.fromEntries(Object.entries(normalized.subdepartmentColors).map(([key, value]) => [String(key), normalizeHexColor(value)]))
    : {};
  appSettings.sectionColors = normalized.sectionColors && typeof normalized.sectionColors === 'object'
    ? Object.fromEntries(Object.entries(normalized.sectionColors).map(([key, value]) => [String(key), normalizeHexColor(value)]))
    : {};
  appSettings.processColors = normalized.processColors && typeof normalized.processColors === 'object'
    ? Object.fromEntries(Object.entries(normalized.processColors).map(([key, value]) => [String(key), normalizeHexColor(value)]))
    : {};
  departmentOrder = normalizeHierarchyOrder(normalized.departmentOrder);
  subdepartmentOrder = normalizeHierarchyOrder(normalized.subdepartmentOrder);
  hierarchyOrder = normalizeHierarchyOrderTree(normalized.hierarchyOrder);
  migrateHierarchyOrderTree();
  appSettings.workCodes = normalizeWorkCodes(normalized.workCodes);
  appSettings.shiftTemplates = normalizeShiftTemplates(normalized.shiftTemplates);
  appSettings.summaryColumns = normalizeSummaryColumns(normalized.summaryColumns ?? appSettings.summaryColumns);
  courses = (normalized.courses || []).map(course => ({ ...course, id: +course.id }));
  courseStatuses = normalized.courseStatuses && typeof normalized.courseStatuses === 'object' ? { ...normalized.courseStatuses } : {};
  requirements = normalized.requirements;
  requirementRecords = normalized.requirementRecords;
  const joinCatIds = {};
  if (Array.isArray(normalized.employeeCategories)) {
    for (const ec of normalized.employeeCategories) {
      const eid = +ec.employeeId, cid = +ec.categoryId;
      if (Number.isFinite(eid) && Number.isFinite(cid)) (joinCatIds[eid] = joinCatIds[eid] || []).push(cid);
    }
  }
  const configuredPersonnelOrganisation = String(normalized.appSettings?.personnelOrganisationName || normalized.appSettings?.defaultPersonnelOrganisation || '').trim();
  const legacyOrganisation = (normalized.employees || []).map(employee => String(employee.organisation || employee.organization || '').trim()).find(Boolean);
  const legacyPlannerName = String(normalized.appSettings?.appName || '').trim();
  appSettings.personnelOrganisationName = String(configuredPersonnelOrganisation || legacyOrganisation || legacyPlannerName || 'Organisation').trim().slice(0, 120) || 'Organisation';
  employees = (normalized.employees || []).map(e => ({
    ...e,
    id: +e.id,
    organisation: appSettings.personnelOrganisationName,
    section: String(e.section || e.subdepartment || '').trim(),
    process: String(e.process || '').trim(),
    team: String(e.team || '').trim(),
    shiftTeamId: String(e.shiftTeamId || '').trim(),
    email: e.email || '',
    phoneWork: e.phoneWork || '',
    phonePrivate: e.phonePrivate || '',
    birthday: e.birthday || '',
    homeAddress: e.homeAddress || '',
    level: String(e.level || e.rank || '').trim(),
    subdepartment: e.subdepartment || e.team || '',
    categoryIds: Array.isArray(e.categoryIds) && e.categoryIds.length
      ? e.categoryIds.map(Number).filter(Number.isFinite)
      : (joinCatIds[+e.id] || []),
    sortOrder: normalizeEmployeeSortOrder(e.sortOrder),
    inactive: e.inactive === true,
    inactiveReason: String(e.inactiveReason || '').trim().slice(0, 240),
  }));
  const employeeIds = new Set(employees.map(employee => Number(employee.id)));
  appSettings.dutyTypes = normalizeDutyTypes(appSettings.dutyTypes).map(type => ({
    ...type,
    eligibleEmployeeIds: type.eligibleEmployeeIds.filter(id => employeeIds.has(Number(id))),
  }));
  dutyAssignments = normalizeDutyAssignments(normalized.dutyAssignments, employees, appSettings.dutyTypes);
  appSettings.dutyTypes = normalizeDutyTypes(appSettings.dutyTypes);
  meetings = meetings.map(meeting => ({
    ...meeting,
    participantIds: meeting.participantIds.filter(id => employeeIds.has(Number(id))),
    responsibleId: employeeIds.has(Number(meeting.responsibleId)) ? Number(meeting.responsibleId) : null,
  }));
  const knownMeetingTypeIds = new Set(meetingTypes.map(type => type.id));
  meetings = meetings.map(meeting => knownMeetingTypeIds.has(meeting.typeId) ? meeting : { ...meeting, typeId: '' });
  // Inactive status is stored with each employee; the display mode is local.
  ensureEmployeeSortOrders(employees);
  ensureDepartmentOrders();
  ensureSubdepartmentOrders();
  categories = (normalized.categories || []).map(c => ({ ...c, id: +c.id, color: safeColor(c.color) }));
  activities = (normalized.activities || normalized.projects || []).map(act => {
    const a = { ...act, id: +act.id, color: safeColor(act.color) };
    if ((!Array.isArray(a.participants) || !a.participants.length) && Array.isArray(a.employeeIds)) {
      a.participants = a.employeeIds.map(id => ({ id, shift: '' }));
    }
    a.participants = (a.participants || []).map(p => ({ id: +p.id })).filter(p => Number.isFinite(p.id));
    a.abbreviation = String(a.abbreviation || '').trim().toUpperCase().slice(0, 6);
    a.project = a.project || '';
    a.order = a.order || '';
    a.billing = a.billing || '';
    a.type = a.type || '';
    a.relevance = normalizeActivityRelevance(a.relevance || { departments: a.departments, sections: a.sections });
    a.eveningShift = a.eveningShift || '1200-2000';
    a.status = activityStatus(a);
    return a;
  });
  if (normalized.entriesMap && typeof normalized.entriesMap === 'object' && !Array.isArray(normalized.entriesMap)) {
    entriesMap = { ...normalized.entriesMap };
  } else if (Array.isArray(normalized.entries) && normalized.entries.length) {
    entriesMap = {}; normalized.entries.forEach(e => { entriesMap[e.key] = e.status; });
  } else if (Array.isArray(normalized.statusEntries) && normalized.statusEntries.length) {
    entriesMap = {};
    normalized.statusEntries.forEach(e => {
      entriesMap[`${+e.employeeId}_${e.date}`] = {
        status: e.status,
        durationType: e.durationType || 'fullday',
        time: e.time || null,
      };
    });
  } else entriesMap = {};
  overtimeMap = normalized.overtimeMap && typeof normalized.overtimeMap === 'object' && !Array.isArray(normalized.overtimeMap)
    ? Object.fromEntries(Object.entries(normalized.overtimeMap).map(([key, value]) => [key, {
        hours: formatHoursNumber(Number(value?.hours) || 0),
        note: String(value?.note || '').trim(),
      }]).filter(([, value]) => value.hours > 0 && value.hours <= 24))
    : {};
  cellNotesMap = normalized.cellNotesMap && typeof normalized.cellNotesMap === 'object' && !Array.isArray(normalized.cellNotesMap)
    ? Object.fromEntries(Object.entries(normalized.cellNotesMap).map(([key, value]) => [key, String(value || '').trim().slice(0, 240)]).filter(([, value]) => value))
    : {};
  unavailableMap = normalized.unavailableMap && typeof normalized.unavailableMap === 'object' && !Array.isArray(normalized.unavailableMap)
    ? Object.fromEntries(Object.entries(normalized.unavailableMap).filter(([, value]) => value !== null).map(([key, value]) => [key, { reason: String(value?.reason ?? value ?? '').trim().slice(0, 240) }]))
    : {};
  workScheduleChecksMap = normalized.workScheduleChecksMap && typeof normalized.workScheduleChecksMap === 'object' && !Array.isArray(normalized.workScheduleChecksMap)
    ? Object.fromEntries(Object.entries(normalized.workScheduleChecksMap).filter(([, value]) => value === true))
    : {};
  if (normalized.activityShiftsMap && typeof normalized.activityShiftsMap === 'object' && !Array.isArray(normalized.activityShiftsMap)) {
    activityShiftsMap = Object.fromEntries(Object.entries(normalized.activityShiftsMap).map(([key, value]) => [key,
      typeof value === 'string' ? { shift: value || 'normal', workCodeId: null, administrativeTime: '', staffingImpactOverride: null, lifecycle: 'confirmed', assigned: true, excluded: false } : { shift: value?.shift || (value?.assigned !== false && value?.excluded !== true ? 'normal' : ''), workCodeId: value?.workCodeId || null, administrativeTime: String(value?.administrativeTime || ''), staffingImpactOverride: null, lifecycle: value?.lifecycle === 'planned' ? 'planned' : 'confirmed', assigned: value?.excluded === true ? false : value?.assigned !== false, excluded: value?.excluded === true }
    ]));
  } else if (Array.isArray(normalized.activityShifts)) {
    activityShiftsMap = {};
    normalized.activityShifts.forEach(s => {
      const eid = +s.employeeId, pid = +(s.activityId ?? s.projectId);
      if (Number.isFinite(eid) && Number.isFinite(pid) && s.date) activityShiftsMap[`${eid}_${s.date}_${pid}`] = { shift: s.shift || (s.assigned !== false && s.excluded !== true ? 'normal' : ''), workCodeId: s.workCodeId || null, administrativeTime: String(s.administrativeTime || ''), staffingImpactOverride: null, lifecycle: s.lifecycle === 'planned' ? 'planned' : 'confirmed', assigned: s.excluded === true ? false : s.assigned !== false, excluded: s.excluded === true };
    });
  } else activityShiftsMap = {};
  shiftRotationMap = cleanShiftRotationMap(normalized.shiftRotationMap, employees);
  const rawStatuses = normalizeLegacyDailyStatuses(normalized.legacyDailyStatuses || []);
  const statusKeys = new Set(rawStatuses.map(status => status.key));
  const statusIds = new Set(rawStatuses.map(status => Number(status.id)));
  const sourceLegacyAbsenceCodes = [...new Map([
    ...[normalized.absenceCodes, normalized.appSettings?.absenceCodes, normalized.appSettings?.absenceTypes]
      .flatMap(value => Array.isArray(value) ? value.map(code => ({ ...code, isAbsence: true })) : []),
    ...(normalized.legacyDailyStatuses || []).filter(isLegacyAbsenceStatus),
    ...(normalized.workCodes || []).filter(code => code.staffingImpact === 'unavailable'),
    ...(normalized.appSettings?.workTimeCodes || []).filter(isLegacyAbsenceStatus),
  ].map(code => [String(code.key || code.code || code.id || code.name || code.label || ''), code])).values()];
  const statusLabels = new Set(rawStatuses.map(status => status.label.toLocaleLowerCase()));
  const legacyCodesAsStatuses = sourceLegacyAbsenceCodes
    .filter(code => !statusKeys.has(String(code.key || code.code || code.name || code.label || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')) && !statusLabels.has(String(code.label || code.name || code.description || '').trim().toLocaleLowerCase()) && !(Number.isFinite(Number(code.id)) && statusIds.has(Number(code.id))))
    .map((code, index) => ({ id: Number.isFinite(Number(code.id)) ? Number(code.id) : rawStatuses.length + index + 1, key: String(code.key || code.code || `legacy_absence_${index + 1}`).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'), label: String(code.label || code.name || code.description || code.code || `Absence ${index + 1}`), abbr: String(code.abbr || code.initial || code.abbreviation || code.code || code.name || 'ABS').toUpperCase().slice(0, 3), color: normalizeHexColor(code.color, PALETTE[(rawStatuses.length + index) % PALETTE.length]), isAbsence: true, isOutOfOffice: code.isOutOfOffice === true || code.outOfOffice === true || code.isUnavailable === true }));
  statuses = [...rawStatuses, ...legacyCodesAsStatuses].map(s => ({
    ...s, id: +s.id, color: safeColor(s.color),
    abbr: String(s.abbr || '?').slice(0, 3),
    isAbsence: s.isAbsence === true, isOutOfOffice: s.isOutOfOffice === true,
  }));
  appSettings.activityTypes = normalizeActivityTypes(normalized.activityTypes.length ? normalized.activityTypes : (normalized.appSettings?.activityTypes?.length ? normalized.appSettings.activityTypes : rawStatuses));
  const maxId = arr => arr.length ? Math.max(...arr.map(x => x.id || 0)) : 0;
  nextEmpId    = Math.max(normalized.nextEmpId    || 1, maxId(employees) + 1);
  nextActId    = Math.max(normalized.nextActId    || 1, maxId(activities) + 1);
  nextStatusId = Math.max(normalized.nextStatusId || 1, maxId(statuses) + 1);
  nextCatId    = Math.max(normalized.nextCatId    || 1, maxId(categories) + 1);
  if (normalized.dailyStatusesSeparated !== true && !normalized.legacyDailyStatuses) migrateLegacyDailyStatuses(appSettings.activityTypes);
  const legacyCodeByIdentifier = new Map();
  [...(normalized.legacyDailyStatuses || []), ...sourceLegacyAbsenceCodes].forEach(code => {
    [code.key, code.code, code.id, code.name, code.label, code.description].forEach(identifier => {
      if (identifier != null && String(identifier).trim()) legacyCodeByIdentifier.set(String(identifier).trim(), code);
    });
  });
  Object.entries(entriesMap).forEach(([cellKey, value]) => {
    if (value == null) return;
    const currentStatusKey = typeof value === 'string' ? value : String(value.status || '');
    if (!currentStatusKey || currentStatusKey === 'at_work' || statuses.some(status => status.key === currentStatusKey)) return;
    const legacyDefinition = legacyCodeByIdentifier.get(currentStatusKey);
    if (!legacyDefinition) return;
    const migrated = normalizeLegacyDailyStatuses([{ ...legacyDefinition, id: nextStatusId++, isAbsence: true }])[0];
    if (!statuses.some(status => status.key === migrated.key)) statuses.push(migrated);
    const entry = typeof value === 'string' ? { status: value, durationType: 'fullday', time: null } : value;
    entriesMap[cellKey] = { ...entry, status: migrated.key };
  });
  sortDailyStatuses();
  pruneImplicitDefaultActivityShifts();
  employees.sort((a, b) => a.name.localeCompare(b.name));
  activities.sort((a, b) => a.startDate.localeCompare(b.startDate));
  baseSnapshot = { employees: JSON.parse(JSON.stringify(employees)), activities: JSON.parse(JSON.stringify(activities)), plannerMaps: plannerMapsFrom({ ...normalized, entriesMap, activityShiftsMap, overtimeMap, cellNotesMap, unavailableMap, workScheduleChecksMap, shiftRotationMap }), data: JSON.parse(JSON.stringify(normalized)) };
}


function updateSbStatus() {
  const dot = document.getElementById('db-dot');
  const text = document.getElementById('db-status-text');
  const status = document.getElementById('file-status');
  let label = 'Updated';
  if (syncStatusState === 'syncing') {
    dot.className = 'db-indicator syncing';
    label = 'Syncing…';
  } else if (syncStatusState === 'out-of-sync') {
    dot.className = 'db-indicator';
    label = 'Out of sync';
  } else {
    dot.className = 'db-indicator connected';
  }
  if (text) {
    text.textContent = hasUnsavedChanges ? `${label} • Unsaved changes` : label;
  }
  if (status) {
    const unsavedHint = hasUnsavedChanges ? ' • Unsaved local changes' : '';
    status.title = `${activeFileName || 'No active JSON file'}${unsavedHint}`;
  }
  renderSbToday();
}
function renderSbToday() {
  const el = document.getElementById('sb-today');
  const now = new Date();
  el.innerHTML = `
    <div class="today-date">${now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
    <div style="display:flex;align-items:baseline;gap:6px;margin-top:2px">
      <span class="today-count">${employees.length}</span>
      <span class="today-sub">total personnel</span>
    </div>`;
}

// ═══ LOCAL PERSISTENCE ═══════════════════════════════════════════════════════
function snapshotData() {
  const snapshotStatuses = statuses.map(status => ({
    ...status,
    isAbsence: status.isAbsence === true,
    isOutOfOffice: status.isOutOfOffice === true,
  }));
  return {
    appVersion: APP_VERSION,
    dataVersion: DATA_VERSION,
    version: DATA_VERSION,
    savedAt: new Date().toISOString(),
    dailyStatusesSeparated: true,
    appSettings: { ...plannerAppSettingsSnapshot(), dutyTypes: normalizeDutyTypes(appSettings.dutyTypes) },
    departmentColors: appSettings.departmentColors || {},
    subdepartmentColors: appSettings.subdepartmentColors || {},
    sectionColors: appSettings.sectionColors || {},
    processColors: appSettings.processColors || {},
    departmentOrder,
    subdepartmentOrder,
    hierarchyOrder,
    activityTypes: appSettings.activityTypes || [],
    meetingTypes,
    workScheduleHistory: normalizeWorkScheduleHistory(workScheduleHistory),
    changeLog: normalizeChangeLog(changeLog),
    workCodes: appSettings.workCodes || [],
    shiftTemplates: appSettings.shiftTemplates || [],
    summaryColumns: appSettings.summaryColumns,
    employees, categories, statuses: snapshotStatuses, activities, meetings, dutyAssignments: normalizeDutyAssignments(dutyAssignments, employees, appSettings.dutyTypes), courses, courseStatuses, requirements, requirementRecords, entriesMap, activityShiftsMap, shiftRotationMap, overtimeMap, cellNotesMap, unavailableMap, workScheduleChecksMap,
      bugTracker: normalizeBugTracker(appSettings.bugTracker),
    nextEmpId, nextActId, nextStatusId, nextCatId,
    workwheelData: typeof workwheelPlannerSnapshot === 'function' ? workwheelPlannerSnapshot() : undefined,
  };
}
function persistableSnapshotData() {
  const snapshot = snapshotData();
  snapshot.shiftRotationMap = withoutNullMap(snapshot.shiftRotationMap);
  return snapshot;
}

async function saveState(force = false) {
  if (!force && appSettings.autoSaveEnabled === false) {
    markUnsaved();
    return;
  }
  try {
    if (!lsSet(LOCAL_STATE_KEY, JSON.stringify(snapshotData()))) {
      throw new Error('Browser recovery storage is unavailable.');
    }
    updateSaveButton();
    updateSbStatus();
    if (autoSaveTimer) { clearTimeout(autoSaveTimer); autoSaveTimer = null; }
  } catch (err) {
    console.warn('Local JSON save failed:', err.message);
    throw err;
  }
}

async function saveData() {
  const btn = document.getElementById('save-btn');
  const originalText = btn ? btn.innerHTML : '';
  try {
    if (btn) btn.innerHTML = 'Saving...';
    if (autoSaveTimer) { clearTimeout(autoSaveTimer); autoSaveTimer = null; }
    manualSaveInProgress = true;
    let saveResult;
    try {
      saveResult = await saveLocalBackupFile(false);
    } finally {
      manualSaveInProgress = false;
    }
    try {
      await saveState(true);
    } catch (recoveryError) {
      console.warn('Browser recovery error:', recoveryError);
    }
    markFileSaved();
    if (isDownloadFallbackResult(saveResult)) showToast(`Saved downloaded copy: ${saveResult}.`, 5000);
    updateSaveButton();
    updateSbStatus();
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    let message = err?.message || 'Could not save the JSON file.';
    if (message.includes('permission') || message.includes('Permission')) {
      message += ' Try using "Save As..." from settings to select a different file.';
    } else if (!message.includes('selected')) {
      message += ' Please ensure a JSON file is selected.';
    }
    console.error('Save failed:', err);
    alert(message);
    updateSaveButton();
  } finally {
    if (btn) btn.innerHTML = originalText;
  }
}

function persistFileMeta() {
  lsSet(LOCAL_FILE_META_KEY, JSON.stringify({
    dirty: hasUnsavedChanges,
    fileName: activeFileName,
    source: remoteUpdateSource,
  }));
}

function formatPortableDefaultLoadIssue(err) {
  if (err?.name === 'SyntaxError') return 'Could not load the JSON file because it is not valid JSON.';
  if (typeof err?.message === 'string') {
    if (err.message.includes('404')) return 'Could not find the JSON file next to the app files.';
    if (err.message.includes('empty')) return 'Could not load the JSON file because it is empty.';
  }
  return 'Could not load the JSON file automatically. In Edge, serve the folder on localhost or choose a different JSON file.';
}

function plannerDataHasContent(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const listFields = ['employees', 'activities', 'projects', 'statuses', 'statusTypes', 'categories', 'courses', 'requirements'];
  if (listFields.some(field => Array.isArray(data[field]) && data[field].length > 0)) return true;
  const mapFields = ['entriesMap', 'overtimeMap', 'activityShiftsMap', 'shiftRotationMap', 'requirementRecords', 'courseStatuses'];
  return mapFields.some(field => {
    const value = data[field];
    return value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0;
  });
}

async function fetchPortableDefaultPlannerData() {
  const response = await fetch(PORTABLE_DEFAULT_JSON_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not load portable default JSON (${response.status}).`);
  const text = await response.text();
  if (!text || !text.trim()) throw new Error('Portable default JSON is empty.');
  const parsed = JSON.parse(text);
  validatePlannerData(parsed);
  return parsed;
}

async function loadPortableDefaultPlannerData(options = {}) {
  const parsed = await fetchPortableDefaultPlannerData();
  if (plannerDataHasContent(options.fallbackData) && !plannerDataHasContent(parsed)) {
    throw new Error('Portable default JSON is empty compared with recovered local planner data.');
  }
  await applyLoadedPlannerData(parsed, {
    fileName: PORTABLE_DEFAULT_JSON_NAME,
    remoteUpdateSource: 'portable-default',
    closeSettings: options.closeSettings,
  });
}

async function createBackupIfNeeded(options = {}) {
  if (remoteUpdateSource !== 'file-handle' || !localBackupFileHandle) return false;
  const notifyOnly = options.notifyOnly === true;
  const lastBackupTimestamp = lsGet(LAST_BACKUP_TIMESTAMP_KEY);
  const lastBackupMs = lastBackupTimestamp ? new Date(lastBackupTimestamp).getTime() : 0;

  let directoryHandle = await loadStoredPlannerDirectoryHandle();
  if (!directoryHandle && !notifyOnly) {
    directoryHandle = await capturePlannerDirectoryHandle(localBackupFileHandle);
  }
  if (!directoryHandle || typeof directoryHandle.getDirectoryHandle !== 'function') {
    if (notifyOnly) return false;
    return false;
  }
  if (typeof directoryHandle.queryPermission === 'function') {
    const permission = await directoryHandle.queryPermission({ mode: notifyOnly ? 'read' : 'readwrite' });
    if (permission !== 'granted') return false;
  }
  if (typeof directoryHandle.resolve === 'function') {
    try {
      const relativePath = await directoryHandle.resolve(localBackupFileHandle);
      if (!Array.isArray(relativePath) || relativePath.length !== 1) return false;
    } catch (err) {
      console.warn('Stored planner directory is not available for weekly backups:', err?.message || err);
      return false;
    }
  }
  let newestBackupMs = 0;
  try {
    const backupsDirectoryHandle = await directoryHandle.getDirectoryHandle('backups', { create: false });
    if (backupsDirectoryHandle?.values) {
      for await (const entry of backupsDirectoryHandle.values()) {
        if (entry.kind !== 'file') continue;
        const match = /^backup-(\d{4}-\d{2}-\d{2})\.json$/.exec(entry.name);
        if (!match) continue;
        const timestamp = new Date(`${match[1]}T23:59:59`).getTime();
        if (Number.isFinite(timestamp)) newestBackupMs = Math.max(newestBackupMs, timestamp);
      }
    }
  } catch (err) {
    if (err?.name !== 'NotFoundError') console.warn('Could not inspect weekly backups:', err?.message || err);
  }
  const effectiveLastBackupMs = Math.max(newestBackupMs, Number.isFinite(lastBackupMs) ? lastBackupMs : 0);
  const backupDue = !effectiveLastBackupMs || (Date.now() - effectiveLastBackupMs) >= AUTO_BACKUP_INTERVAL_MS;
  if (!backupDue) return false;
  if (notifyOnly) {
    showToast('Your weekly backup is more than 7 days old.', 12000, {
      label: 'Create backup',
      onClick: () => createBackupIfNeeded(),
    });
    return false;
  }
  const payloadData = persistableSnapshotData();
  payloadData.savedAt = new Date().toISOString();
  const payload = validatedPlannerPayload(payloadData);
  try {
    const backupsDirectoryHandle = await directoryHandle.getDirectoryHandle('backups', { create: true });
    const backupFileHandle = await backupsDirectoryHandle.getFileHandle(`backup-${todayStr()}.json`, { create: true });
    await replacePlannerFileContents(backupFileHandle, payload);
    await verifyPlannerFileContents(backupFileHandle, payload);
    lsSet(LAST_BACKUP_TIMESTAMP_KEY, payloadData.savedAt);
    return true;
  } catch (err) {
    console.warn('Weekly backup failed:', err?.message || err);
    return false;
  }
}

function markFileSaved() {
  hasUnsavedChanges = false;
  pendingRemoteRefreshData = null;
  pendingRemoteRefreshSavedAt = null;
  persistFileMeta();
  if (!startupFileSelectionRequired) setSyncStatusState('updated');
  updateSaveButton();
  updateSbStatus();
}

// ═══ HELPERS ═════════════════════════════════════════════════════════════════
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }
function cleanHtml(markup) { return String(markup).replace(/\u00a0/g, ' '); }
function fmt(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function todayStr() { return fmt(new Date()); }
function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && fmt(date) === value;
}
function dateBeforeIso(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateString || ''))) return '';
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() - 1);
  return fmt(date);
}
function fmtShort(ds) { return new Date(ds + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function fmtMed(ds) { return new Date(ds + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
function daysOfYear(y) { const days = [], d = new Date(y, 0, 1); while (d.getFullYear() === y) { days.push(new Date(d)); d.setDate(d.getDate()+1); } return days; }
function scheduleRange() {
  const anchor = new Date();
  if (gridPeriod === 'year') return { start: `${gridYear}-01-01`, end: `${gridYear}-12-31`, days: daysOfYear(gridYear), label: String(gridYear) };
  const stored = new Date(`${scheduleAnchorDate}T00:00:00`);
  if (gridPeriod === 'month') {
    const startDate = new Date(stored.getFullYear(), stored.getMonth(), 1);
    const endDate = new Date(stored.getFullYear(), stored.getMonth() + 1, 0);
    return { start: fmt(startDate), end: fmt(endDate), days: datesBetween(fmt(startDate), fmt(endDate)).map(ds => new Date(`${ds}T00:00:00`)), label: startDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) };
  }
  const startDate = new Date(stored);
  const day = (startDate.getDay() + 6) % 7;
  startDate.setDate(startDate.getDate() - day);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);
  return { start: fmt(startDate), end: fmt(endDate), days: datesBetween(fmt(startDate), fmt(endDate)).map(ds => new Date(`${ds}T00:00:00`)), label: `Week ${isoWeek(startDate)}, ${startDate.getFullYear()}` };
}
function scheduleDays() { return scheduleRange().days; }
function scheduleStartEnd() { const range = scheduleRange(); return { start: range.start, end: range.end }; }
function isWknd(d) { const g = d.getDay(); return g === 0 || g === 6; }
function isoWeekInfo(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const year = t.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
  return { year, week };
}
function isoWeek(d) {
  return isoWeekInfo(d).week;
}
function isoWeekStringFromDate(date) {
  const info = isoWeekInfo(date);
  return `${info.year}-W${String(info.week).padStart(2, '0')}`;
}
function isoWeekStartDate(weekValue) {
  const match = /^(\d{4})-W(\d{2})$/.exec(String(weekValue || ''));
  if (!match) return null;
  const year = +match[1];
  const week = +match[2];
  const simple = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
  const dow = simple.getUTCDay() || 7;
  if (dow <= 4) simple.setUTCDate(simple.getUTCDate() - dow + 1);
  else simple.setUTCDate(simple.getUTCDate() + 8 - dow);
  return new Date(simple.getUTCFullYear(), simple.getUTCMonth(), simple.getUTCDate());
}
function siFor(key) { return statuses.find(s => s.key === key) || null; }
function catById(id) { return categories.find(c => c.id === id) || null; }
function empById(id) { return employees.find(e => e.id === id) || null; }
function getEntryObj(key) {
  const v = entriesMap[key];
  if (!v) return null;
  if (typeof v === 'string') return { status: v, durationType: 'fullday', time: null, lifecycle: 'confirmed' };
  return {
    ...v,
    durationType: v.durationType || (String(v.time || '').trim() ? 'time' : 'fullday'),
    time: v.time || null,
    lifecycle: v.lifecycle === 'planned' ? 'planned' : 'confirmed',
  };
}
function statusEntryIsPlanned(entry) { return entry?.lifecycle === 'planned'; }
function statusStyle(color) { return `background:${color}20;color:${color};border-color:${color}50`; }
function chipStyle(color) { return `background:${color}20;border-color:${color}60;color:${color}`; }
function friendlyStatusLabel(key) {
  const normalized = String(key ?? '').trim();
  if (!normalized) return 'At Work';
  if (normalized === 'at_work' || normalized === 'present' || normalized === 'At Work' || normalized === 'Present') return 'At Work';
  const st = siFor(normalized);
  if (st) return st.label;
  return normalized.replace(/[_-]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
}
function actParticipantIds(act) { return (act.participants || []).map(p => p.id); }
function participantFor(act, empId) { return (act.participants || []).find(p => p.id === empId) || null; }
function timeRangeHours(str) {
  const m = String(str || '').trim().match(/^(\d{1,2}):?(\d{2})\s*[-–]\s*(\d{1,2}):?(\d{2})$/);
  if (!m) return null;
  const start = (+m[1]) + (+m[2]) / 60, end = (+m[3]) + (+m[4]) / 60;
  let diff = end - start;
  if (diff <= 0) diff += 24;
  return diff;
}
function timeRangeInterval(str) {
  const m = String(str || '').trim().match(/^(\d{1,2}):?(\d{2})\s*[-–]\s*(\d{1,2}):?(\d{2})$/);
  if (!m) return null;
  const start = (+m[1]) + (+m[2]) / 60;
  let end = (+m[3]) + (+m[4]) / 60;
  if (end <= start) end += 24;
  return { start, end };
}
function intervalOverlapHours(a, b) {
  const start = Math.max(a.start, b.start);
  const end = Math.min(a.end, b.end);
  return Math.max(0, end - start);
}
function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    const prev = merged[merged.length - 1];
    if (cur.start <= prev.end) prev.end = Math.max(prev.end, cur.end);
    else merged.push({ ...cur });
  }
  return merged;
}
function activityExtraHoursOutsideBaseline(shiftIntervals, baselineShift) {
  if (!shiftIntervals.length) return 0;
  const merged = mergeIntervals(shiftIntervals);
  const activityHours = merged.reduce((sum, intv) => sum + Math.max(0, intv.end - intv.start), 0);
  return Math.max(0, activityHours - appSettings.coreHoursPerDay);
}
function shiftHours(shift) {
  if (!shift || shift === 'fullday') return appSettings.coreHoursPerDay;
  return timeRangeHours(shift) ?? appSettings.coreHoursPerDay;
}
function activityDefaultShift(shiftType, act = null) {
  if (shiftType === 'normal') return act?.normalShift || appSettings.coreWorkdayRange || '0730-1500';
  if (shiftType === 'night') return act?.nightShift || '0000-0730';
  if (shiftType === 'evening') return act?.eveningShift || '1200-2000';
  return act?.dayShift || '0730-2400';
}
function activityWorkTimeLifecycle(act, empId, date) {
  return activityAssignment(`${empId}_${date}_${act.id}`).lifecycle || 'confirmed';
}
function activityShiftHours(act, empId, date) {
  if (activityStatus(act) !== 'confirmed') return 0;
  const assignment = activityAssignment(`${empId}_${date}_${act.id}`);
  if (!assignment.assigned || assignment.excluded || !assignment.shift || workTimeIsPlanned(assignment)) return 0;
  const shiftStr = assignment.shift || 'normal';
  if (shiftStr === 'turn') return 24;
  if (['normal', 'day', 'evening', 'night'].includes(shiftStr)) {
    return timeRangeHours(activityDefaultShift(shiftStr, act)) ?? 0;
  }
  return timeRangeHours(shiftStr) ?? 0;
}
function activityShiftMeta(act, shift) {
  if (shift === 'normal') return { key: 'normal', label: 'Normal Working Hours', range: activityDefaultShift('normal', act), icon: '' };
  if (shift === 'day') return { key: 'day', label: 'Day', range: activityDefaultShift('day', act), icon: svgIcon('sun', 'Day') };
  if (shift === 'night') return { key: 'night', label: 'Night', range: activityDefaultShift('night', act), icon: svgIcon('moon', 'Night') };
  if (shift === 'evening') return { key: 'evening', label: 'Mid-day / Evening', range: activityDefaultShift('evening', act), icon: svgIcon('evening', 'Mid-day / Evening') };
  if (shift === 'turn') return { key: 'turn', label: 'Turnaround', range: '', icon: shiftChangeIcon('Turnaround') };
  return shift ? { key: shift, label: 'Custom', range: shift, icon: '' } : null;
}
function activityPhysicalShift(act, assignment) {
  const shift = activityShiftMeta(act, assignment?.shift);
  if (!shift) return '';
  return `${shift.label}${shift.range ? ` (${shift.range})` : ''}`;
}
function activityAssignmentInfo(act, empId, date, includeTentative = false) {
  if (activityStatus(act) !== 'confirmed' && !(includeTentative && activityStatus(act) === 'tentative')) return null;
  const assignment = activityAssignment(`${empId}_${date}_${act.id}`);
  if (workTimeIsPlanned(assignment)) return null;
  const workCode = (appSettings.workCodes || []).find(code => code.id === assignment.workCodeId)
    || (assignment.shift === 'normal' ? { id: null, name: 'Normal Working Hours', abbreviation: 'NA', color: act.color } : null);
  if (!assignment.assigned || assignment.excluded || !assignment.shift || !workCode) return null;
  const physicalShift = ['normal', 'day', 'evening', 'night', 'turn'].includes(assignment.shift)
    ? activityPhysicalShift(act, assignment)
    : (assignment.shift || 'Not specified');
  const administrativeMeasure = activityAdministrativeMeasure(act, empId, date);
  const administrativeValue = formatCompactMeasure(administrativeMeasure.units, administrativeMeasure.hours);
  return { assignment, workCode, physicalShift, physicalHours: activityShiftHours(act, empId, date), administrativeMeasure, administrativeValue, workTimeLifecycle: assignment.lifecycle || 'confirmed' };
}
function assignmentShiftType(shift, participant = null) {
  if (shift === 'normal' || shift === 'day' || shift === 'evening' || shift === 'night' || shift === 'turn') return shift;
  return participant?.shiftType === 'night' ? 'night' : (participant?.shiftType === 'evening' ? 'evening' : (participant?.shiftType === 'normal' ? 'normal' : 'day'));
}
function activityCountsTowardLoad(act) {
  return act?.countsTowardLoad !== false;
}
function workTimeIsPlanned(assignment) {
  return assignment?.lifecycle === 'planned';
}
function cellUnavailable(empId, date) {
  return unavailableMap[`${empId}_${date}`] || null;
}
function effectiveStaffingImpact(assignment) {
  const workCode = (appSettings.workCodes || []).find(code => code.id === assignment?.workCodeId);
  return workCode?.staffingImpact === 'unavailable' ? 'unavailable' : 'available';
}
function assignmentMakesUnavailable(act, empId, date) {
  if (!act || activityStatus(act) !== 'confirmed' || date < act.startDate || date > act.endDate) return false;
  const assignment = activityAssignment(`${empId}_${date}_${act.id}`);
  return assignment.assigned === true && !assignment.excluded && !workTimeIsPlanned(assignment) && Boolean(assignment.workCodeId) && effectiveStaffingImpact(assignment) === 'unavailable';
}
function unavailableActivityFor(empId, date) {
  return activities.find(act => assignmentMakesUnavailable(act, empId, date)) || null;
}
function activityStatus(act) {
  return ['tentative', 'confirmed', 'cancelled'].includes(act?.status) ? act.status : 'confirmed';
}
function activityStatusMeta(act) {
  const status = activityStatus(act);
  if (status === 'tentative') return { status, label: 'Planned', className: 'planned' };
  if (status === 'cancelled') return { status, label: 'Cancelled', className: 'cancelled' };
  return { status, label: 'Confirmed', className: 'confirmed' };
}
function activityTypeMeta(act) {
  const typeKey = (act?.type || '').trim();
  if (!typeKey) return null;
  const type = (appSettings.activityTypes || []).find(item => item.key === typeKey);
  return type ? { ...type, label: type.name, abbr: type.abbreviation } : (siFor(typeKey) || null);
}
function activityDisplayColor(activity) {
  return activity?.color || '#3b82f6';
}
function activityAssignment(key) {
  const value = activityShiftsMap[key];
  if (!value) return { shift: '', workCodeId: null, staffingImpactOverride: null, lifecycle: 'confirmed', assigned: false, excluded: false };
  return typeof value === 'string'
    ? { shift: value, workCodeId: null, administrativeTime: '', staffingImpactOverride: null, lifecycle: 'confirmed', assigned: true, excluded: false }
    : { shift: value.shift || (value.assigned !== false && value.excluded !== true ? 'normal' : ''), workCodeId: value.workCodeId || null, administrativeTime: String(value.administrativeTime || ''), staffingImpactOverride: null, lifecycle: value.lifecycle === 'planned' ? 'planned' : 'confirmed', assigned: value.excluded === true ? false : value.assigned !== false, excluded: value.excluded === true };
}
function activityAssignmentShift(key) {
  return activityAssignment(key).shift;
}
function excludeActivityAssignment(key) {
  activityShiftsMap[key] = { shift: '', workCodeId: null, administrativeTime: '', staffingImpactOverride: null, assigned: false, excluded: true };
}
function participantActivityShift(act, empId, dateString) {
  const participant = participantFor(act, empId);
  if (!participant) return '';
  return dateString ? activityAssignmentShift(`${empId}_${dateString}_${act.id}`) : '';
}
function activityHasScheduledShift(act, empId, start, end) {
  if (activityStatus(act) === 'cancelled') return false;
  const prefix = `${empId}_`;
  const suffix = `_${act.id}`;
  return Object.keys(activityShiftsMap).some(key => {
    if (!key.startsWith(prefix) || !key.endsWith(suffix)) return false;
    const [, date] = key.split('_', 3);
    if (date < start || date > end) return false;
    // Respect includeWeekends flag: if activity is weekday-only, skip weekend shifts
    if (!act.includeWeekends && isWknd(new Date(`${date}T00:00:00`))) return false;
    const assignment = activityAssignment(key);
    return assignment.assigned === true && assignment.excluded !== true && Boolean(assignment.shift) && !workTimeIsPlanned(assignment);
  });
}
function pruneImplicitDefaultActivityShifts() {
  for (const act of activities) {
    for (const participant of act.participants || []) {
      if (participant.hasScheduledShifts === true) continue;
      if ((participant.shift || '').trim()) continue;
      const prefix = `${participant.id}_`;
      const suffix = `_${act.id}`;
      const participantShiftKeys = Object.keys(activityShiftsMap).filter(key => key.startsWith(prefix) && key.endsWith(suffix));
      if (!participantShiftKeys.length) continue;
      const hasOnlyFulldayEntries = participantShiftKeys.every(key => activityAssignmentShift(key) === 'fullday');
      if (!hasOnlyFulldayEntries) continue;
      participantShiftKeys.forEach(key => activityShiftsMap[key] = null);
    }
  }
}
function entryHours(entry) {
  if (!entry) return 0;
  if (entry.durationType === '24hours') return 24;
  if (entry.durationType === 'time' && entry.time) return timeRangeHours(entry.time) ?? appSettings.coreHoursPerDay;
  return appSettings.coreHoursPerDay;
}
function fmtDaysHours(totalHours) {
  const per = appSettings.coreHoursPerDay;
  if (!totalHours) return '0h';
  const days = Math.floor(totalHours / per);
  const remH = Math.round((totalHours % per) * 10) / 10;
  if (days > 0 && remH > 0) return `${days}d ${remH}h`;
  if (days > 0) return `${days}d`;
  return `${remH}h`;
}
function fmtFIF(totalHours) {
  if (!totalHours) return '0t';
  const days = Math.floor(totalHours / 24);
  const hours = Math.round((totalHours % 24) * 10) / 10;
  if (days > 0 && hours > 0) return `${days} days ${hours}h`;
  if (days > 0) return `${days} days`;
  return `${hours}t`;
}
function deptPalettes() {
  const dark = appSettings.darkMode;
  return { bg: dark ? DEPT_BG_DARK : DEPT_BG_LIGHT, accent: dark ? DEPT_ACC_DARK : DEPT_ACC_LIGHT };
}
function resolveDeptColor(dept) {
  if (!dept) return null;
  if (appSettings.departmentColors && appSettings.departmentColors[dept]) {
    return normalizeHexColor(appSettings.departmentColors[dept]);
  }
  const departments = [...new Set(employees.map(employee => employee.department).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
  const index = Math.max(0, departments.indexOf(dept));
  return PALETTE[index % PALETTE.length];
}
function subdepartmentColorKey(dept, subdept) { return `${dept}\u0000${subdept}`; }
function sectionColorKey(dept, section) { return `${dept}\u0000${section}`; }
function processColorKey(dept, section, process) { return `${dept}\u0000${section}\u0000${process}`; }
function subdepartmentOrderKey(dept, subdept) { return `${dept}\u0000${subdept}`; }
function hierarchyOrderKey(...parts) { return parts.map(value => String(value || '')).join('\u0000'); }
function hierarchyValue(employee, level) {
  if (level === 'department') return employee.department || (employeeSection(employee) ? 'Independent sections' : 'Unassigned department');
  if (level === 'section') return employee.section || employee.subdepartment || 'Unassigned section';
  if (level === 'process') return employee.process || 'Unassigned process';
  return employee.team || 'Unassigned team';
}
function hierarchyParentPath(employee, level) {
  const organisation = employee.organisation || 'Unassigned organisation';
  const hasDepartment = String(employee.department || '').trim() !== '';
  const department = hierarchyValue(employee, 'department');
  const section = hierarchyValue(employee, 'section');
  const process = hierarchyValue(employee, 'process');
  const sectionParentDepartment = !hasDepartment && employeeSection(employee) ? 'Independent sections' : department;
  if (level === 'department') return [organisation, department];
  if (level === 'section') return [organisation, sectionParentDepartment, section];
  if (level === 'process') return [organisation, sectionParentDepartment, section, process];
  return [organisation, sectionParentDepartment, section, process, hierarchyValue(employee, 'team')];
}
function hierarchyOrderFor(level, parentPath, value) {
  return Number(hierarchyOrder[level]?.[hierarchyOrderKey(...parentPath, value)]) || 9999;
}
function compareHierarchyAssignment(left, right) {
  const leftUnassigned = !String(left || '').trim() || /^unassigned(?:\s|$)/i.test(String(left).trim());
  const rightUnassigned = !String(right || '').trim() || /^unassigned(?:\s|$)/i.test(String(right).trim());
  return leftUnassigned === rightUnassigned ? 0 : leftUnassigned ? -1 : 1;
}
function compareAssignedHierarchyValues(level, parentPath, left, right) {
  const unassignedLabel = `Unassigned ${level}`;
  const leftValue = String(left || '').trim() || unassignedLabel;
  const rightValue = String(right || '').trim() || unassignedLabel;
  return compareHierarchyAssignment(leftValue, rightValue) ||
    hierarchyOrderFor(level, parentPath, leftValue) - hierarchyOrderFor(level, parentPath, rightValue) ||
    leftValue.localeCompare(rightValue, 'nb', { sensitivity: 'base' });
}
function migrateHierarchyOrderTree() {
  hierarchyOrder = normalizeHierarchyOrderTree(hierarchyOrder);
  const levels = ['department', 'section', 'process', 'team'];
  for (const level of levels) {
    const groups = new Map();
    for (const employee of employees) {
      const parent = hierarchyParentPath(employee, level).slice(0, -1);
      const value = hierarchyValue(employee, level);
      const key = hierarchyOrderKey(...parent);
      if (!groups.has(key)) groups.set(key, { parent, values: new Set() });
      groups.get(key).values.add(value);
    }
    for (const { parent, values } of groups.values()) {
      const ordered = [...values].sort((a, b) => {
        if (level === 'department' && !hierarchyOrder[level][hierarchyOrderKey(...parent, a)]) return (departmentOrder[a] ?? 9999) - (departmentOrder[b] ?? 9999);
        if (level === 'section') return compareAssignedHierarchyValues('section', parent, a, b) ||
          ((subdepartmentOrder[subdepartmentOrderKey(parent[1], a)] ?? 9999) - (subdepartmentOrder[subdepartmentOrderKey(parent[1], b)] ?? 9999));
        if (level === 'process') return (Math.min(...employees.filter(e => hierarchyValue(e, level) === a).map(e => Number(e.processOrder) || Number(e.sortOrder) || 9999))) - (Math.min(...employees.filter(e => hierarchyValue(e, level) === b).map(e => Number(e.processOrder) || Number(e.sortOrder) || 9999)));
        return a.localeCompare(b, 'nb', { sensitivity: 'base' });
      });
      ordered.forEach((value, index) => {
        const key = hierarchyOrderKey(...parent, value);
        if (!hierarchyOrder[level][key]) hierarchyOrder[level][key] = (index + 1) * 10;
      });
    }
  }
}
function normalizeEmployeeSortOrder(value) {
  const order = Number(value);
  return Number.isInteger(order) && order > 0 && order <= 9999 ? order : undefined;
}
function nextAvailableEmployeeSortOrder(list = employees, excludeId = null) {
  const used = new Set(list
    .filter(employee => employee.id !== excludeId)
    .map(employee => normalizeEmployeeSortOrder(employee.sortOrder))
    .filter(Boolean));
  const maxOrder = Math.max(0, ...used);
  const nextTen = Math.ceil((maxOrder + 1) / 10) * 10;
  if (nextTen <= 9999 && !used.has(nextTen)) return nextTen;
  for (let order = 1; order <= 9999; order++) {
    if (!used.has(order)) return order;
  }
  return 9999;
}
function ensureEmployeeSortOrders(list = employees) {
  for (const employee of list) {
    const normalized = normalizeEmployeeSortOrder(employee.sortOrder);
    employee.sortOrder = normalized ?? nextAvailableEmployeeSortOrder(list, employee.id);
  }
}
function inferredDepartments() {
  const minimumEmployeeOrder = new Map();
  for (const employee of employees) {
    const department = employee.department || 'Unassigned';
    minimumEmployeeOrder.set(department, Math.min(
      minimumEmployeeOrder.get(department) ?? Infinity,
      normalizeEmployeeSortOrder(employee.sortOrder) ?? 9999,
    ));
  }
  return [...minimumEmployeeOrder.keys()].sort((left, right) =>
    ((minimumEmployeeOrder.get(left) ?? 9999) - (minimumEmployeeOrder.get(right) ?? 9999)) ||
    left.localeCompare(right, 'nb', { sensitivity: 'base' }));
}
function orderedDepartments() {
  return inferredDepartments().sort((left, right) =>
    (hierarchyOrderFor('department', ['Unassigned organisation'], left) - hierarchyOrderFor('department', ['Unassigned organisation'], right)) ||
    ((departmentOrder[left] ?? 9999) - (departmentOrder[right] ?? 9999)) ||
    left.localeCompare(right, 'nb', { sensitivity: 'base' }));
}
function ensureDepartmentOrders() {
  const departments = inferredDepartments();
  let nextOrder = Math.max(0, ...departments.map(department => departmentOrder[department] || 0));
  for (const department of departments) {
    if (!departmentOrder[department]) {
      nextOrder = Math.ceil((nextOrder + 1) / 10) * 10;
      departmentOrder[department] = Math.min(nextOrder, 9999);
    }
  }
}
function compareDepartments(left, right) {
  return compareAssignedHierarchyValues('department', ['Unassigned organisation'], left, right) ||
    ((departmentOrder[left] ?? 9999) - (departmentOrder[right] ?? 9999)) ||
    left.localeCompare(right, 'nb', { sensitivity: 'base' });
}
function orderedSubdepartmentsFor(dept) {
  return [...new Set(employees
    .filter(employee => (employee.department || 'Unassigned') === dept && employee.subdepartment)
    .map(employee => employee.subdepartment))]
    .sort((left, right) =>
      ((subdepartmentOrder[subdepartmentOrderKey(dept, left)] ?? 9999) -
       (subdepartmentOrder[subdepartmentOrderKey(dept, right)] ?? 9999)) ||
      left.localeCompare(right, 'nb', { sensitivity: 'base' }));
}
function ensureSubdepartmentOrders() {
  const departments = [...new Set(employees.map(employee => employee.department || 'Unassigned'))];
  for (const department of departments) {
    const teams = [...new Set(employees
      .filter(employee => (employee.department || 'Unassigned') === department && employee.subdepartment)
      .map(employee => employee.subdepartment))]
      .sort((left, right) => left.localeCompare(right, 'nb', { sensitivity: 'base' }));
    let nextOrder = Math.max(0, ...teams.map(team => subdepartmentOrder[subdepartmentOrderKey(department, team)] || 0));
    for (const team of teams) {
      const key = subdepartmentOrderKey(department, team);
      if (!subdepartmentOrder[key]) {
        nextOrder = Math.ceil((nextOrder + 1) / 10) * 10;
        subdepartmentOrder[key] = Math.min(nextOrder, 9999);
      }
    }
  }
}
function compareSubdepartments(dept, left, right) {
  if (!left && right) return -1;
  if (left && !right) return 1;
  return (hierarchyOrderFor('section', ['Unassigned organisation', dept], left) - hierarchyOrderFor('section', ['Unassigned organisation', dept], right)) ||
    ((subdepartmentOrder[subdepartmentOrderKey(dept, left)] ?? 9999) -
    (subdepartmentOrder[subdepartmentOrderKey(dept, right)] ?? 9999)) ||
    left.localeCompare(right, 'nb', { sensitivity: 'base' });
}
function comparePersonnelGroupLeaves(dept, left, right) {
  const leftParts = String(left || '').split(' / ');
  const rightParts = String(right || '').split(' / ');
  const section = compareAssignedHierarchyValues('section', ['Unassigned organisation', dept], leftParts[0], rightParts[0]);
  if (section) return section;
  const process = compareAssignedHierarchyValues('process', ['Unassigned organisation', dept, leftParts[0]], leftParts[1], rightParts[1]);
  if (process) return process;
  const team = compareAssignedHierarchyValues('team', ['Unassigned organisation', dept, leftParts[0], leftParts[1] || 'Unassigned process'], leftParts[2], rightParts[2]);
  return team ||
    String(left || '').localeCompare(String(right || ''), 'nb', { sensitivity: 'base' });
}
function compareScheduleGroups(left, right) {
  const leftEmp = left.emps?.[0] || {};
  const rightEmp = right.emps?.[0] || {};
  const organisationComparison = compareHierarchyAssignment(leftEmp.organisation, rightEmp.organisation) || String(leftEmp.organisation || '').localeCompare(String(rightEmp.organisation || ''), 'nb', { sensitivity: 'base' });
  if (organisationComparison) return organisationComparison;
  const leftDepartment = hierarchyValue(leftEmp, 'department');
  const rightDepartment = hierarchyValue(rightEmp, 'department');
  const departmentComparison = compareAssignedHierarchyValues('department', [leftEmp.organisation || 'Unassigned organisation'], leftDepartment, rightDepartment);
  if (departmentComparison) return departmentComparison;
  const leftSection = hierarchyValue(leftEmp, 'section');
  const rightSection = hierarchyValue(rightEmp, 'section');
  const sectionComparison = compareAssignedHierarchyValues('section', [leftEmp.organisation || 'Unassigned organisation', leftDepartment], leftSection, rightSection);
  if (sectionComparison) return sectionComparison;
  const leftProcess = hierarchyValue(leftEmp, 'process');
  const rightProcess = hierarchyValue(rightEmp, 'process');
  const processComparison = compareAssignedHierarchyValues('process', [leftEmp.organisation || 'Unassigned organisation', leftDepartment, leftSection], leftProcess, rightProcess);
  if (processComparison) return processComparison;
  const leftTeam = hierarchyValue(leftEmp, 'team');
  const rightTeam = hierarchyValue(rightEmp, 'team');
  const teamComparison = compareAssignedHierarchyValues('team', [leftEmp.organisation || 'Unassigned organisation', leftDepartment, leftSection, leftProcess], leftTeam, rightTeam);
  if (teamComparison) return teamComparison;
  const leftPersonnelOrder = Math.min(...(left.emps || []).map(employee => Number(employee.sortOrder) || 9999));
  const rightPersonnelOrder = Math.min(...(right.emps || []).map(employee => Number(employee.sortOrder) || 9999));
  return leftPersonnelOrder - rightPersonnelOrder || String(leftEmp.team || '').localeCompare(String(rightEmp.team || ''), 'nb', { sensitivity: 'base' });
}
function resolveSubdepartmentColor(dept, subdept) {
  const key = subdepartmentColorKey(dept, subdept);
  return appSettings.subdepartmentColors?.[key]
    ? normalizeHexColor(appSettings.subdepartmentColors[key])
    : null;
}
function resolveSectionColor(dept, section) {
  if (!section) return null;
  const key = sectionColorKey(dept, section);
  return appSettings.sectionColors?.[key] ? normalizeHexColor(appSettings.sectionColors[key]) : null;
}
async function setSectionColor(dept, section, color) {
  if (!section) return;
  await mutateState('setSectionColor', () => {
    appSettings.sectionColors = appSettings.sectionColors || {};
    appSettings.sectionColors[sectionColorKey(dept, section)] = normalizeHexColor(color);
    persistSettings();
  }, { saveDisk: true });
  renderPage();
}
function resolveProcessColor(dept, section, process) {
  if (!process) return null;
  const key = processColorKey(dept, section, process);
  return appSettings.processColors?.[key] ? normalizeHexColor(appSettings.processColors[key]) : null;
}
async function setProcessColor(dept, section, process, color) {
  if (!process) return;
  const safe = normalizeHexColor(color);
  await mutateState('setProcessColor', () => {
    appSettings.processColors = appSettings.processColors || {};
    appSettings.processColors[processColorKey(dept, section, process)] = safe;
    persistSettings();
  }, { saveDisk: true });
  renderPage();
}
function deptColorMap() {
  const { bg, accent } = deptPalettes();
  const map = {};
  [...new Set(employees.map(e => e.department))].filter(Boolean).sort().forEach((dept, i) => {
    const custom = resolveDeptColor(dept);
    const index = i % bg.length;
    map[dept] = custom
      ? { bg: `${custom}22`, accent: custom }
      : { bg: bg[index], accent: accent[index] };
  });
  return map;
}
// Colors for a department/subdepartment row group. If a subteam has its own
// color selected, it is used for both the background tint and accent border;
// otherwise the group falls back to the parent department's colors.
function groupColorsFor(dept, subdept, deptColors) {
  const teamColor = resolveSubdepartmentColor(dept, subdept);
  if (!teamColor) return deptColors;
  return { bg: `${teamColor}22`, accent: teamColor };
}
function employeeGroupColor(employee, deptColors) {
  const dept = employee.department || 'Unassigned';
  const section = employee.section || employee.subdepartment || '';
  const process = resolveProcessColor(dept, section, employee.process);
  const sectionColor = resolveSubdepartmentColor(dept, section);
  const color = process || sectionColor;
  return color ? { bg: `${color}22`, accent: color } : deptColors;
}
function sectionGroupColor(group, deptColors) {
  const employee = group.emps?.[0];
  const section = employee?.section || employee?.subdepartment || '';
  const standaloneSections = [...new Set(employees.filter(item => !item.department && employeeSection(item)).map(item => employeeSection(item)))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const standaloneFallback = PALETTE[Math.max(0, standaloneSections.indexOf(section)) % PALETTE.length];
  const department = employee?.department || '';
  const sectionColor = resolveSectionColor(department, section) || (department ? resolveDeptColor(department) : standaloneFallback);
  return sectionColor ? { bg: `${sectionColor}22`, accent: sectionColor } : deptColors;
}
function employeeHierarchyPath(employee, options = {}) {
  const includeDepartment = options.includeDepartment !== false;
  return [
    employee?.organisation,
    includeDepartment ? employee?.department : '',
    employee?.section || employee?.subdepartment,
    employee?.process,
    employee?.team,
  ].filter(Boolean).join(' / ');
}
function employeeProcessPath(employee) {
  return [employee?.organisation, employee?.department, employee?.section || employee?.subdepartment, employee?.process].filter(Boolean).join('\u0000');
}
function employeeNameForDisplay(employee, maxLength = 30) {
  const name = String(employee?.name || '').trim();
  const characters = Array.from(name);
  if (characters.length <= maxLength) return name;
  return `${characters.slice(0, Math.max(1, maxLength - 1)).join('')}…`;
}
function displayEmployeeName(employee) {
  const rank = appSettings.showLevelRankInSchedule !== false ? String(employee?.level || employee?.rank || '').trim() : '';
  return [rank, employeeNameForDisplay(employee)].filter(Boolean).join(' ');
}
function displayEmployeeNameMarkup(employee) {
  const fullName = String(employee?.name || '').trim();
  const name = esc(employeeNameForDisplay(employee));
  const rank = appSettings.showLevelRankInSchedule !== false ? String(employee?.level || employee?.rank || '').trim() : '';
  const content = rank ? `<strong class="employee-rank">${esc(rank)}</strong> ${name}` : name;
  return `<span title="${esc(fullName)}">${content}</span>`;
}
function employeeHierarchyLeaf(employee) {
  return [employee?.section || employee?.subdepartment, employee?.process, employee?.team].filter(Boolean).join(' / ');
}
function comparePersonnelHierarchy(left, right) {
  const organisationComparison = compareHierarchyAssignment(left?.organisation, right?.organisation) || String(left?.organisation || '').localeCompare(String(right?.organisation || ''), 'nb', { sensitivity: 'base' });
  if (organisationComparison) return organisationComparison;
  const leftDepartment = left?.department || 'Unassigned department';
  const rightDepartment = right?.department || 'Unassigned department';
  const departmentComparison = compareAssignedHierarchyValues('department', [left?.organisation || 'Unassigned organisation'], leftDepartment, rightDepartment);
  if (departmentComparison) return departmentComparison;
  const leftSection = left?.section || left?.subdepartment || 'Unassigned section';
  const rightSection = right?.section || right?.subdepartment || 'Unassigned section';
  const sectionComparison = compareAssignedHierarchyValues('section', [left?.organisation || 'Unassigned organisation', leftDepartment], leftSection, rightSection);
  if (sectionComparison) return sectionComparison;
  const processComparison = compareAssignedHierarchyValues('process', [left?.organisation || 'Unassigned organisation', leftDepartment, leftSection], left?.process, right?.process);
  if (processComparison) return processComparison;
  const teamComparison = compareAssignedHierarchyValues('team', [left?.organisation || 'Unassigned organisation', leftDepartment, leftSection, left?.process || 'Unassigned process'], left?.team, right?.team);
  if (teamComparison) return teamComparison;
  return ((left?.sortOrder ?? 9999) - (right?.sortOrder ?? 9999)) ||
    String(left?.name || '').localeCompare(String(right?.name || ''), 'nb', { sensitivity: 'base' });
}
function sortedEmployees() {
  return [...employees].filter(scheduleEmployeeMatchesScope).sort(comparePersonnelHierarchy);
}
function deptGroups(employeeList = employees, applyScheduleFilters = true) {
  const byDept = new Map();
  for (const emp of employeeList) {
    if (applyScheduleFilters && (hiddenEmployees.has(emp.id) || !scheduleEmployeeMatchesScope(emp) || (emp.inactive === true && inactiveEmployeeDisplayMode === 'hidden'))) continue;
    const department = emp.department || (employeeSection(emp) ? 'Independent sections' : 'Unassigned');
    const subdepartment = employeeHierarchyLeaf(emp);
    const key = `${department}\u0000${subdepartment}`;
    if (!byDept.has(key)) byDept.set(key, { department, subdepartment, emps: [] });
    byDept.get(key).emps.push(emp);
  }
  const groups = [...byDept.values()]
    .map(group => ({ ...group, groupOrder: Math.min(...group.emps.map(employee => Number(employee.sortOrder) || 9999)) }))
    .sort((left, right) => {
      const leftEmployee = left.emps[0] || {};
      const rightEmployee = right.emps[0] || {};
      const organisationComparison = compareHierarchyAssignment(leftEmployee.organisation, rightEmployee.organisation)
        || String(leftEmployee.organisation || '').localeCompare(String(rightEmployee.organisation || ''), 'nb', { sensitivity: 'base' });
      if (organisationComparison) return organisationComparison;
      return compareAssignedHierarchyValues(
        'department',
        [leftEmployee.organisation || 'Unassigned organisation'],
        left.department,
        right.department,
      ) || comparePersonnelGroupLeaves(left.department, left.subdepartment, right.subdepartment)
        || (left.groupOrder - right.groupOrder);
    })
    .map(group => ({
      dept: group.department,
      subdept: group.subdepartment,
      emps: group.emps.sort((left, right) =>
        ((left.sortOrder ?? 9999) - (right.sortOrder ?? 9999)) ||
        left.name.localeCompare(right.name)),
    }));
  return groups;
}
function normalizeDepartmentName(value) {
  return String(value || '').trim().toLowerCase();
}
async function toggleEmployeeVisibility(empId, forceState) {
  await mutateState('toggleEmployeeVisibility', () => {
    const targetSet = hiddenEmployeesDraft || hiddenEmployees;
    if (typeof forceState === 'boolean') {
      if (forceState) targetSet.delete(empId); else targetSet.add(empId);
    } else if (targetSet.has(empId)) {
      targetSet.delete(empId);
    } else {
      targetSet.add(empId);
    }
  });
  if (hiddenEmployeesDraft) { rebuildEmployeePicker(); return; }
  saveGridPreferences();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function toggleEmployeeDepartment(deptName, forceState) {
  const targetSet = hiddenEmployeesDraft || hiddenEmployees;
  const normalizedDept = normalizeDepartmentName(deptName);
  const deptEmployees = employees
    .filter(emp => normalizeDepartmentName(emp.department) === normalizedDept)
    .map(emp => emp.id);
  if (!deptEmployees.length) return;
  if (typeof forceState === 'boolean') {
    deptEmployees.forEach(id => forceState ? targetSet.delete(id) : targetSet.add(id));
  } else {
    const deptVisible = deptEmployees.some(id => !targetSet.has(id));
    deptEmployees.forEach(id => {
      if (deptVisible) targetSet.add(id);
      else targetSet.delete(id);
    });
  }
  if (hiddenEmployeesDraft) { setTimeout(rebuildEmployeePicker, 0); return; }
  saveGridPreferences();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function setEmployeeDepartmentVisibility(deptName, shouldShow) {
  toggleEmployeeDepartment(deptName, shouldShow === true);
}
function toggleEmployeeSubdepartment(subdeptKey, shouldShow) {
  const [deptName, subdeptName] = String(subdeptKey).split('\u0000');
  const targetSet = hiddenEmployeesDraft || hiddenEmployees;
  employees.filter(emp => normalizeDepartmentName(emp.department) === normalizeDepartmentName(deptName) && (emp.section || emp.subdepartment || '') === subdeptName)
    .forEach(emp => shouldShow ? targetSet.delete(emp.id) : targetSet.add(emp.id));
  if (hiddenEmployeesDraft) rebuildEmployeePicker(); else { saveGridPreferences(); if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport(); else renderPage(); }
}
function rebuildEmployeePicker() {
  const picker = document.getElementById('employee-picker');
  if (!picker) return;
  const hiddenSet = hiddenEmployeesDraft || hiddenEmployees;
  const departmentMap = new Map();
  employees.forEach(emp => {
    const key = normalizeDepartmentName(emp.department);
    if (!key) return;
    if (!departmentMap.has(key)) departmentMap.set(key, String(emp.department || '').trim());
  });
  const departments = [...departmentMap.entries()].sort((a, b) => compareDepartments(a[1], b[1]));
  const deptMarkup = departments.length ? departments.map(([deptKey, deptLabel]) => {
    const deptEmployees = employees.filter(emp => normalizeDepartmentName(emp.department) === deptKey);
    const visible = deptEmployees.filter(emp => !hiddenSet.has(emp.id)).length;
    const allChecked = deptEmployees.length && visible === deptEmployees.length;
    const someChecked = visible > 0 && visible < deptEmployees.length;
    const subgroups = [...new Set(deptEmployees.map(emp => emp.section || emp.subdepartment || ''))].sort((a, b) => compareSubdepartments(deptLabel, a, b));
    const employeeMarkup = subgroups.map(subdept => {
      const sectionEmployees = deptEmployees.filter(emp => (emp.section || emp.subdepartment || '') === subdept);
      const sectionKey = `${deptLabel}\u0000${subdept}`;
      const sectionVisible = sectionEmployees.filter(emp => !hiddenSet.has(emp.id)).length;
      const processMap = new Map();
      sectionEmployees.forEach(emp => {
        const process = emp.process || '';
        if (!processMap.has(process)) processMap.set(process, []);
        processMap.get(process).push(emp);
      });
      const processMarkup = [...processMap.entries()].sort((a, b) => {
        const left = a[1][0], right = b[1][0];
        return hierarchyOrderFor('process', [left.organisation || 'Unassigned organisation', left.department || 'Unassigned department', left.section || left.subdepartment || 'Unassigned section'], a[0] || 'Unassigned process') - hierarchyOrderFor('process', [right.organisation || 'Unassigned organisation', right.department || 'Unassigned department', right.section || right.subdepartment || 'Unassigned section'], b[0] || 'Unassigned process') || String(a[0]).localeCompare(String(b[0]), 'nb', { sensitivity: 'base' });
      }).map(([process, processEmployees]) => {
        const sortedProcessEmployees = processEmployees.slice().sort(comparePersonnelHierarchy);
        const teamMap = new Map();
        sortedProcessEmployees.forEach(emp => { const team = emp.team || ''; if (!teamMap.has(team)) teamMap.set(team, []); teamMap.get(team).push(emp); });
        const teamMarkup = [...teamMap.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'nb', { sensitivity: 'base' })).map(([team, teamEmployees]) => `${team ? `<div class="employee-picker-team-label">${esc(team)}</div>` : ''}${teamEmployees.sort(comparePersonnelHierarchy).map(emp => `
      <label class="picker-row" style="display:flex;align-items:center;gap:8px;padding:5px 0">
        <input type="checkbox" ${hiddenSet.has(emp.id) ? '' : 'checked'} onchange="toggleEmployeeVisibility(${emp.id}, this.checked); return false;">
        <span>${esc(emp.name)}${emp.inactive === true ? ' · inactive' : ''}</span>
      </label>`).join('')}`).join('');
        return `<div class="employee-picker-process">${process ? `<div class="employee-picker-process-label">${esc(process)}</div>` : ''}${teamMarkup}</div>`;
      }).join('');
      return `${subdept ? `<div style="margin:4px 0 2px 18px;font-weight:600;color:var(--muted)"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" ${sectionVisible === sectionEmployees.length ? 'checked' : ''} onchange="toggleEmployeeSubdepartment(${esc(JSON.stringify(sectionKey))}, this.checked); return false;"><span>${esc(subdept)}</span></label></div>` : ''}${processMarkup}`;
    }).join('');
    return `
      <div style="border:1px solid var(--border);border-radius:8px;padding:8px;background:var(--surface)">
        <label class="picker-row" style="display:flex;align-items:center;gap:8px;padding:0 0 6px;font-weight:600;color:var(--text)">
          <input type="checkbox" ${allChecked ? 'checked' : ''} ${someChecked ? 'data-indeterminate="true"' : ''} onchange="setEmployeeDepartmentVisibility(${esc(JSON.stringify(deptKey))}, this.checked); return false;">
          <span>${esc(deptLabel)}</span>
        </label>
        <div style="display:flex;flex-direction:column;gap:2px;margin-left:18px">${employeeMarkup}</div>
      </div>`;
  }).join('') : '<div class="muted text-sm">No departments available.</div>';
  picker.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px">
      <strong style="font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)">Select employees</strong>
      <button class="icon-btn" type="button" onclick="closeEmployeePicker()" aria-label="Close">&times;</button>
    </div>
    <div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 8px;border:1px solid var(--border);border-radius:7px"><label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="radio" name="inactive-employee-display" value="greyed" ${inactiveEmployeeDisplayMode === 'greyed' ? 'checked' : ''} onchange="setInactiveEmployeeDisplayMode('greyed')">Inactive: greyed out</label><label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="radio" name="inactive-employee-display" value="hidden" ${inactiveEmployeeDisplayMode === 'hidden' ? 'checked' : ''} onchange="setInactiveEmployeeDisplayMode('hidden')">Inactive: hidden</label></div>
    <div style="display:flex;flex-direction:column;gap:8px;max-height:min(68vh,620px);overflow:auto">${deptMarkup}</div>
    <div style="display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px;margin-top:12px">
      <button class="btn btn-sm" type="button" onclick="resetEmployeePickerSelection()">All</button>
      <button class="btn btn-sm" type="button" onclick="selectNoneEmployeePickerSelection()">None</button>
      <button class="btn btn-sm" type="button" onclick="closeEmployeePicker()">Cancel</button>
      <button class="btn btn-sm btn-primary" type="button" onclick="applyEmployeePickerSelection()">Apply</button>
    </div>`;
  picker.querySelectorAll('input[data-indeterminate="true"]').forEach(input => { input.indeterminate = true; });
}
function resetEmployeePickerSelection() {
  if (!hiddenEmployeesDraft) hiddenEmployeesDraft = new Set(hiddenEmployees);
  hiddenEmployeesDraft.clear();
  rebuildEmployeePicker();
}
function setInactiveEmployeeDisplayMode(mode) {
  const nextMode = normalizeInactiveEmployeeDisplayMode(mode);
  const scroll = document.getElementById(currentPage === 'duty-planner' ? 'duty-scroll' : 'grid-scroll');
  const scrollLeft = scroll?.scrollLeft || 0;
  const scrollTop = scroll?.scrollTop || 0;
  inactiveEmployeeDisplayMode = nextMode;
  saveGridPreferences();
  rebuildEmployeePicker();
  if (currentPage === 'duty-planner') renderDutyPlanner();
  else renderPage();
  const updatedScroll = document.getElementById(currentPage === 'duty-planner' ? 'duty-scroll' : 'grid-scroll');
  if (updatedScroll) { updatedScroll.scrollLeft = scrollLeft; updatedScroll.scrollTop = scrollTop; }
}
function selectNoneEmployeePickerSelection() {
  hiddenEmployeesDraft = new Set(employees.map(emp => emp.id));
  rebuildEmployeePicker();
}
function applyEmployeePickerSelection() {
  if (hiddenEmployeesDraft) {
    hiddenEmployees = new Set(hiddenEmployeesDraft);
    hiddenEmployeesDraft = null;
    saveGridPreferences();
  }
  closeEmployeePicker();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function openEmployeePicker(button) {
  const picker = document.getElementById('employee-picker');
  const scroll = document.getElementById(currentPage === 'duty-planner' ? 'duty-scroll' : 'grid-scroll') || document.getElementById('content');
  if (!picker) return;
  if (!scroll) return;
  hiddenEmployeesDraft = new Set(hiddenEmployees);
  rebuildEmployeePicker();
  picker.style.display = 'block';
  const rect = button.getBoundingClientRect();
  const scrollRect = scroll.getBoundingClientRect();
  const gap = 8;
  picker.style.position = 'absolute';
  const desiredLeft = scroll.scrollLeft + (rect.left - scrollRect.left) + rect.width + gap;
  const maxLeft = scroll.scrollLeft + Math.max(0, scroll.clientWidth - 290);
  const pickerHeight = Math.min(620, Math.max(320, window.innerHeight * 0.68));
  const triggerTop = scroll.scrollTop + (rect.top - scrollRect.top);
  const spaceBelow = scroll.clientHeight - (rect.top - scrollRect.top) - rect.height;
  const spaceAbove = rect.top - scrollRect.top;
  const desiredTop = spaceBelow >= Math.min(pickerHeight, scroll.clientHeight * 0.72)
    ? triggerTop + rect.height + gap
    : Math.max(scroll.scrollTop + 8, triggerTop - pickerHeight - gap);
  picker.style.left = `${Math.min(maxLeft, Math.max(scroll.scrollLeft + 8, desiredLeft))}px`;
  picker.style.top = `${Math.max(scroll.scrollTop + 8, desiredTop)}px`;
  picker.style.zIndex = '120';
  picker.style.width = 'min(520px, calc(100vw - 24px))';
  picker.style.maxWidth = 'calc(100vw - 24px)';
  picker.style.maxHeight = 'min(68vh, 620px)';
  picker.style.background = 'var(--surface)';
  picker.style.border = '1px solid var(--border)';
  picker.style.borderRadius = '10px';
  picker.style.padding = '10px';
  picker.style.boxShadow = '0 12px 32px rgba(0,0,0,.15)';
}
function closeEmployeePicker() {
  const picker = document.getElementById('employee-picker');
  if (picker) picker.style.display = 'none';
  hiddenEmployeesDraft = null;
}

// ═══ NAVIGATION ══════════════════════════════════════════════════════════════
function setStartupFileSelectionRequired(required) {
  startupFileSelectionRequired = required === true;
  if (startupFileSelectionRequired) {
    document.querySelectorAll('#save-btn, #sync-btn, #auto-sync-btn, #undo-btn').forEach(button => {
      if (button) button.disabled = true;
    });
  } else {
    updateSaveButton();
    updateAutoSyncButton();
    updateUndoButton();
    document.querySelectorAll('.nav-btn').forEach(button => { if (button) button.disabled = false; });
  }
  if (startupFileSelectionRequired) {
    const content = document.getElementById('content');
    if (content) {
      content.style.cssText = 'flex:1;overflow:auto;padding:24px;display:flex;align-items:center;justify-content:center';
      content.innerHTML = `
        <div class="card" style="width:min(520px,100%);padding:20px">
          <div style="width:min(460px,100%);margin:0 auto 18px;padding:10px;background:#000;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.24)">
            <img src="assets/atlas-logo.jpg" alt="ATLAS — Adaptive Timeline, Load and Allocation System" style="display:block;width:100%;height:auto;object-fit:contain;border-radius:6px">
          </div>
          <h3 style="margin-bottom:8px;text-align:center">Choose your data file</h3>
          <p class="muted" style="line-height:1.5;text-align:center">Select the planner JSON file to open.</p>
          <div style="margin-top:14px;display:flex;justify-content:center">
            <button class="btn btn-primary" type="button" onclick="beginStartupFileSelection()">Choose JSON file</button>
          </div>
        </div>`;
    }
  }
}
function completeStartupFileSelection() {
  setStartupFileSelectionRequired(false);
  nav(currentPage || 'grid');
  setSyncStatusState('updated');
}
function beginStartupFileSelection() {
  importData({ required: true });
}
async function createBlankPlanner() {
  try {
    const fileName = await saveLocalBackupFile(true, '', { allowStartup: true });
    if (!fileName) return false;
    completeStartupFileSelection();
    markFileSaved();
    showToast(`Created blank planner: ${fileName}.`, 5000);
    return true;
  } catch (err) {
    if (err?.name !== 'AbortError') alert(`Could not create planner: ${err?.message || 'Unknown error occurred.'}`);
    return false;
  }
}
async function createBlankPlannerFromSettings() {
  const previousHandle = localBackupFileHandle;
  const previousFileName = activeFileName;
  const previousRemoteSource = remoteUpdateSource;
  const previousLoadedHandle = lastLoadedFileHandle;
  const previousLoadedSignature = lastLoadedFileSignature;
  const previousBaseSnapshot = baseSnapshot;
  const previousLastSyncTime = lastSyncTime;
  const previousSaveConflict = saveConflictRequiresManualSave;
  const previousRecovery = lsGet(LOCAL_STATE_KEY);
  const previousGridYear = gridYear;
  const previousGridPeriod = gridPeriod;
  const previousScheduleAnchor = scheduleAnchorDate;
  loadFromData({});
  activeFileName = '';
  localBackupFileHandle = null;
  lastLoadedFileHandle = null;
  lastLoadedFileSignature = null;
  baseSnapshot = null;
  lastSyncTime = null;
  saveConflictRequiresManualSave = false;
  gridYear = new Date().getFullYear();
  gridPeriod = 'year';
  scheduleAnchorDate = todayStr();
  try {
    closeModal('data-backup-settings-modal');
    const created = await createBlankPlanner();
    if (created) return true;
  } finally {
    if (hasUnsavedChanges || activeFileName !== previousFileName || localBackupFileHandle !== previousHandle) {
      loadFromData(previousRecovery ? JSON.parse(previousRecovery) : {});
      activeFileName = previousFileName;
      localBackupFileHandle = previousHandle;
      lastLoadedFileHandle = previousLoadedHandle;
      lastLoadedFileSignature = previousLoadedSignature;
      baseSnapshot = previousBaseSnapshot;
      lastSyncTime = previousLastSyncTime;
      saveConflictRequiresManualSave = previousSaveConflict;
      gridYear = previousGridYear;
      gridPeriod = previousGridPeriod;
      scheduleAnchorDate = previousScheduleAnchor;
      setRemoteUpdateSource(previousRemoteSource);
      if (previousRecovery) lsSet(LOCAL_STATE_KEY, previousRecovery);
      markFileSaved();
      saveGridPreferences();
      renderPage();
    }
  }
  return false;
}
// Adds a couple of sample employees/activities for local testing; not part of the release data model.
async function loadExampleTestData() {
  const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return fmt(d); };
  await mutateState('loadExampleTestData', () => {
  const empA = { id: nextEmpId++, name: 'Alex Morgan', email: '', role: 'Planner', department: 'Operations', level: '', birthday: '', homeAddress: '', phoneWork: '', phonePrivate: '', categoryIds: [] };
  const empB = { id: nextEmpId++, name: 'Jamie Lee', email: '', role: 'Team Lead', department: 'Operations', level: '', birthday: '', homeAddress: '', phoneWork: '', phonePrivate: '', categoryIds: [] };
  const empC = { id: nextEmpId++, name: 'Taylor Smith', email: '', role: 'Specialist', department: 'Support', level: '', birthday: '', homeAddress: '', phoneWork: '', phonePrivate: '', categoryIds: [] };
  employees.push(empA, empB, empC);
  ensureEmployeeSortOrders(employees);
  ensureDepartmentOrders();
  ensureSubdepartmentOrders();
  employees.sort((a, b) => a.name.localeCompare(b.name));

  const makeActivity = (name, abbr, startOffset, endOffset, color, status, participantIds) => {
    const act = {
      id: nextActId++, name, abbreviation: abbr, project: '', order: '', billing: '', type: '', status,
      countsTowardLoad: true, dayShift: '0730-2400', nightShift: '0000-0730', includeWeekends: false,
      color, startDate: addDays(startOffset), endDate: addDays(endOffset),
      participants: participantIds.map(id => ({ id })), notes: '',
    };
    activities.push(act);
    for (const id of participantIds) {
      for (const day = new Date(`${act.startDate}T00:00:00`); fmt(day) <= act.endDate; day.setDate(day.getDate() + 1)) {
        activityShiftsMap[`${id}_${fmt(day)}_${act.id}`] = { shift: 'normal', workCodeId: null, administrativeTime: '', staffingImpactOverride: null, assigned: true, excluded: false };
      }
    }
    return act;
  };
  makeActivity('Initial Planning Workshop', 'PLAN', -10, -8, '#64748b', 'confirmed', [empA.id, empB.id]);
  makeActivity('Current Operations Brief', 'OPS', -1, 2, '#3b82f6', 'confirmed', [empA.id, empC.id]);
  makeActivity('Future Coordination Exercise', 'COORD', 14, 16, '#22c55e', 'tentative', [empB.id, empC.id]);
  activities.sort((a, b) => a.startDate.localeCompare(b.startDate));
  });
  closeModal('settings-modal');
  renderPage();
  showToast('Example test data added (3 employees, 3 activities).', 5000);
}
function nav(page) {
  if (page === 'duty-planner' && appSettings.dutyPlannerEnabled === false) page = 'grid';
  if (page === 'duty-planner' && currentPage !== 'duty-planner') {
    dutyPlannerInitialScrollPending = true;
    highlightedScheduleEmployeeId = null;
    if (gridPeriod === 'year' && gridYear !== new Date().getFullYear()) gridYear = new Date().getFullYear();
    else if (gridPeriod !== 'year') scheduleAnchorDate = todayStr();
    saveGridPreferences();
  }
  if (page === 'shift-rotation' && appSettings.shiftRotationEnabled !== true) page = 'grid';
  if (page === 'duty-types' && !unlockedBossView()) {
    showToast('Unlock Boss View to manage duty types.', 4000);
    openSettings();
    setTimeout(() => openAdministrationSettings(), 0);
    return;
  }
  if (page === 'duty-planner') dutyPlannerInitialScrollPending = true;
  if (page === 'workwheel' && appSettings.workwheelEnabled !== true) page = 'grid';
  if (page === 'bug-report' && appSettings.bugReportEnabled !== true) page = 'grid';
  if (page === 'grid' && currentPage !== 'grid') scheduleSubview = 'activities';
  if (page === 'change-log') scheduleSubview = 'activities';
  if (page === 'shift-rotation' && currentPage !== 'shift-rotation') shiftRotationInitialScrollPending = true;
  currentPage = page;
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.page === page));
  closePicker();
  renderPage();
}
function updateShiftRotationNavigation() {
  document.querySelectorAll('.shift-rotation-nav').forEach(btn => {
    btn.style.display = appSettings.shiftRotationEnabled === true ? '' : 'none';
    btn.classList.toggle('active', currentPage === 'shift-rotation');
  });
}
function updateDutyPlannerNavigation() {
  document.querySelectorAll('.duty-planner-nav').forEach(button => {
    button.style.display = appSettings.dutyPlannerEnabled !== false ? '' : 'none';
    button.classList.toggle('active', currentPage === 'duty-planner');
  });
}
function updateWorkwheelNavigation() {
  document.querySelectorAll('.workwheel-nav').forEach(btn => {
    btn.style.display = appSettings.workwheelEnabled === true ? '' : 'none';
    btn.classList.toggle('active', currentPage === 'workwheel');
  });
}
function updateBugReportNavigation() {
  document.querySelectorAll('.bug-report-nav').forEach(btn => {
    btn.style.display = appSettings.bugReportEnabled === true ? '' : 'none';
    btn.classList.toggle('active', currentPage === 'bug-report');
  });
}
function renderPage() {
  renderSbToday();
  updateShiftRotationNavigation();
  updateDutyPlannerNavigation();
  updateWorkwheelNavigation();
  updateBugReportNavigation();
  const content = document.getElementById('content');
  if (currentPage === 'grid' || currentPage === 'shift-rotation' || currentPage === 'duty-planner') {
    content.style.cssText = 'padding:0;overflow:hidden;display:flex;flex-direction:column;height:100%';
  }
  else { content.style.cssText = 'flex:1;overflow:auto;padding:24px'; }
  if (currentPage === 'grid') renderGrid();
  else if (currentPage === 'dashboard') renderDashboard();
  else if (currentPage === 'employees') renderEmployees();
  else if (currentPage === 'summary') renderSummary();
  else if (currentPage === 'change-log') renderChangeLogPage();
  else if (currentPage === 'work-schedule-history') renderWorkScheduleHistoryPage();
  else if (currentPage === 'shift-rotation') renderShiftRotation();
  else if (currentPage === 'duty-planner') renderDutyPlanner();
  else if (currentPage === 'duty-types') renderDutyTypeSettingsPage();
  else if (currentPage === 'workwheel') renderWorkwheel();
  else if (currentPage === 'status-board') renderStatusBoard();
  else if (currentPage === 'bug-report') renderBugReport();
}
function renderBugReport() {
  const content = document.getElementById('content');
  const bugs = normalizeBugTracker(appSettings.bugTracker).sort((a, b) => b.date.localeCompare(a.date));
  const rows = bugs.length ? bugs.map(bug => '<tr><td>' + esc(bug.date) + '</td><td>' + esc(bug.poc) + '</td><td style="white-space:pre-wrap;min-width:360px">' + esc(bug.description) + '</td><td style="white-space:nowrap"><button class="btn btn-sm" onclick="editBugTrackerEntry(\'' + esc(bug.id) + '\')">Edit</button><button class="btn btn-sm btn-danger" style="margin-left:5px" onclick="deleteBugTrackerEntry(\'' + esc(bug.id) + '\')">Delete</button></td></tr>').join('') : '<tr><td colspan="4" class="empty-note">No bug reports recorded.</td></tr>';
  content.innerHTML = `<div class="page-title">Bug Tracker</div><div class="page-sub">Record software issues for follow-up.</div><div class="card" style="max-width:1000px;margin-top:20px"><div class="form-row-2"><div class="form-row" style="margin:0"><label>Date *</label><input id="bug-report-date" type="date" value="${todayStr()}"></div><div class="form-row" style="margin:0"><label>POC *</label><input id="bug-report-poc" placeholder="Person responsible"></div></div><div class="form-row"><label>Bug description *</label><textarea id="bug-report-description" rows="5" placeholder="Describe the issue and expected behavior."></textarea></div><div class="modal-actions"><button class="btn btn-primary" onclick="saveBugTrackerEntry()">Save</button><button class="btn" onclick="clearBugTrackerForm()">Cancel</button></div></div><div class="card" style="max-width:1000px;margin-top:16px;padding:0;overflow:hidden"><div style="overflow:auto"><table class="list-table"><thead><tr><th>Date</th><th>POC</th><th>Bug description</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
let changeLogPreviewOpen = false;
function toggleChangeLogPreview() {
  changeLogPreviewOpen = !changeLogPreviewOpen;
  renderGrid();
  if (changeLogPreviewOpen) document.getElementById('change-log-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function openChangeLogFromActivities() { nav('change-log'); }
function renderChangeLogPreview() {
  const panel = document.getElementById('change-log-panel');
  if (!panel) return;
  panel.hidden = !changeLogPreviewOpen;
  const toggle = document.getElementById('change-log-preview-toggle');
  if (toggle) {
    toggle.setAttribute('aria-expanded', String(changeLogPreviewOpen));
    toggle.textContent = changeLogPreviewOpen ? 'Hide recent changes' : 'Recent changes';
  }
  if (!changeLogPreviewOpen) return;
  const latest = [...changeLog].reverse().slice(0, 5);
  panel.innerHTML = `<header class="change-log-preview-header"><div><div class="eyebrow">RECENT ACTIVITY</div><strong>Latest changes</strong><span class="change-log-count">${changeLog.length} total · keeps latest 1,000</span></div><button type="button" class="btn btn-sm btn-primary" onclick="nav('change-log')">View full audit</button></header>${latest.length ? `<div class="change-log-preview-list">${latest.map(changeLogPreviewRowMarkup).join('')}</div>` : '<div class="change-log-preview-empty">No planner changes recorded yet.</div>'}`;
}
function changeLogMarkerMarkup(entry) {
  const kind = changeLogKind(entry);
  const symbol = kind === 'added' ? '+' : (kind === 'removed' ? '−' : '↔');
  const label = kind === 'added' ? 'Added' : (kind === 'removed' ? 'Removed' : 'Changed');
  return `<span class="change-log-marker ${kind}" aria-label="${label}" title="${label}">${symbol}</span>`;
}
function changeLogRowMarkup(entry) {
  const hasCellTarget = Boolean(entry.employeeId && entry.date && empById(entry.employeeId));
  const hasActivityTarget = Boolean(entry.activityId && entry.date && activities.some(activity => Number(activity.id) === Number(entry.activityId)));
  const clickable = hasCellTarget || hasActivityTarget;
  const clickAttrs = clickable ? `class="change-log-entry-clickable" role="link" tabindex="0" onclick="openChangeLogEntry('${esc(entry.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openChangeLogEntry('${esc(entry.id)}')}" title="Show this change in the schedule"` : '';
  return `<tr ${clickAttrs}><td class="change-log-marker-cell">${changeLogMarkerMarkup(entry)}</td><td class="change-log-time">${new Date(entry.timestamp).toLocaleString('en-GB')}</td><td><span class="change-log-category ${entry.category === 'activity' ? 'activity' : 'cell'}">${entry.category === 'activity' ? 'Activity' : 'Cell'}</span></td><td>${esc(entry.summary)}</td><td>${entry.date ? fmtMed(entry.date) : '—'}</td></tr>`;
}
function changeLogPreviewRowMarkup(entry) {
  const hasCellTarget = Boolean(entry.employeeId && entry.date && empById(entry.employeeId));
  const hasActivityTarget = Boolean(entry.activityId && entry.date && activities.some(activity => Number(activity.id) === Number(entry.activityId)));
  const clickable = hasCellTarget || hasActivityTarget;
  const content = `<span class="change-log-marker-cell">${changeLogMarkerMarkup(entry)}</span><span class="change-log-preview-time">${new Date(entry.timestamp).toLocaleString('en-GB')}</span><span class="change-log-preview-summary">${esc(entry.summary)}</span>`;
  return clickable ? `<button type="button" class="change-log-preview-row" onclick="openChangeLogEntry('${esc(entry.id)}')">${content}</button>` : `<div class="change-log-preview-row static">${content}</div>`;
}
function renderChangeLogPage() {
  const needle = changeLogSearch.trim().toLocaleLowerCase('nb-NO');
  const filtered = [...changeLog].reverse().filter(entry => {
    if (changeLogCategoryFilter && entry.category !== changeLogCategoryFilter) return false;
    const day = entry.timestamp.slice(0, 10);
    if (changeLogFromDate && day < changeLogFromDate) return false;
    if (changeLogToDate && day > changeLogToDate) return false;
    return !needle || `${entry.summary} ${entry.employeeName} ${entry.activityName} ${entry.date}`.toLocaleLowerCase('nb-NO').includes(needle);
  });
  const rows = filtered.map(changeLogRowMarkup).join('');
  const content = document.getElementById('content');
  content.innerHTML = `<div class="change-log-page"><header class="change-log-header"><div><div class="eyebrow">PLANNER / AUDIT TRAIL</div><h1 class="page-title">Change Log</h1><p class="page-sub">Cell updates and activity participant/detail changes recorded in this planner. No individual user identity is recorded.</p></div><div class="change-log-header-actions"><button type="button" class="btn" onclick="nav('grid')">Back to Activities</button>${unlockedBossView() ? '<button type="button" class="btn btn-danger" onclick="clearChangeLog()">Clear log</button>' : ''}</div></header><section class="card change-log-filters"><label>Search<input type="search" value="${esc(changeLogSearch)}" placeholder="Employee, activity, or change" oninput="setChangeLogSearch(this.value)"></label><label>Type<select class="plain-select" onchange="setChangeLogCategory(this.value)"><option value="" ${!changeLogCategoryFilter ? 'selected' : ''}>All changes</option><option value="cell" ${changeLogCategoryFilter === 'cell' ? 'selected' : ''}>Cell changes</option><option value="activity" ${changeLogCategoryFilter === 'activity' ? 'selected' : ''}>Activity changes</option></select></label><label>From<input type="date" value="${esc(changeLogFromDate)}" onchange="setChangeLogDateRange(this.value, 'from')"></label><label>To<input type="date" value="${esc(changeLogToDate)}" onchange="setChangeLogDateRange(this.value, 'to')"></label><span class="change-log-count">${filtered.length} of ${changeLog.length} entries · keeps latest 1,000</span></section><section class="card change-log-table-wrap"><table class="list-table change-log-table"><thead><tr><th></th><th>Time</th><th>Type</th><th>Change</th><th>Date</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="empty-note">No changes match these filters yet.</td></tr>'}</tbody></table></section></div>`;
}
function setChangeLogSearch(value) {
  changeLogSearch = String(value || '');
  renderChangeLogPage();
  const input = document.querySelector('.change-log-filters input[type="search"]');
  if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
}
function setChangeLogCategory(value) { changeLogCategoryFilter = String(value || ''); renderChangeLogPage(); }
function setChangeLogDateRange(value, edge) {
  if (edge === 'from') changeLogFromDate = value;
  else changeLogToDate = value;
  renderChangeLogPage();
}
const CHANGE_LOG_CELL_HIGHLIGHT_MS = 5000;
let highlightedChangeLogTarget = null;
let highlightedChangeLogTargetSelector = '';
let changeLogCellHighlightTimer = null;
function applyChangeLogCellHighlight(cell) {
  if (!cell) return;
  clearTimeout(changeLogCellHighlightTimer);
  document.querySelectorAll('.change-log-target-highlight').forEach(target => target.classList.remove('change-log-target-highlight'));
  const employeeId = cell.dataset.empid;
  const date = cell.dataset.date;
  const rowKey = cell.dataset.rowKey;
  highlightedChangeLogTargetSelector = employeeId
    ? `td.status-cell[data-empid="${Number(employeeId)}"][data-date="${CSS.escape(date || '')}"]`
    : (rowKey && date ? `td.activity-select-cell[data-row-key="${CSS.escape(rowKey)}"][data-date="${CSS.escape(date)}"]` : '');
  cell.classList.add('change-log-target-highlight');
  highlightedChangeLogTarget = cell;
  changeLogCellHighlightTimer = setTimeout(() => {
    document.querySelectorAll('.change-log-target-highlight').forEach(target => target.classList.remove('change-log-target-highlight'));
    highlightedChangeLogTarget = null;
    highlightedChangeLogTargetSelector = '';
    changeLogCellHighlightTimer = null;
  }, CHANGE_LOG_CELL_HIGHLIGHT_MS);
}
function reapplyChangeLogCellHighlight() {
  if (!highlightedChangeLogTargetSelector) return;
  const refreshedTarget = document.querySelector(highlightedChangeLogTargetSelector);
  if (!refreshedTarget) return;
  highlightedChangeLogTarget = refreshedTarget;
  refreshedTarget.classList.add('change-log-target-highlight');
}
function preserveOrRevealScheduleScopeForEmployee(employeeId) {
  const employee = empById(employeeId);
  if (!employee || scheduleEmployeeMatchesScope(employee)) return;
  const scope = scheduleScopeParts();
  if (scope.level === 'department') {
    const department = String(employee.department || (employeeSection(employee) ? 'Independent sections' : '')).trim();
    scheduleSectionFilter = department ? scheduleScopeValue('department', department) : '';
    return;
  }
  const section = employeeSection(employee);
  if (section) {
    scheduleSectionFilter = scheduleScopeValue('section', section);
    return;
  }
  const department = String(employee.department || '').trim();
  scheduleSectionFilter = department ? scheduleScopeValue('department', department) : '';
}
function openChangeLogEntry(entryId) {
  const entry = changeLog.find(item => item.id === String(entryId));
  if (!entry) return;
  const targetDate = entry.date && isValidIsoDate(entry.date) ? entry.date : '';
  const targetEmployeeId = entry.employeeId || (targetDate ? employees.find(employee => employee.name === entry.employeeName)?.id : null);
  if (entry.activityId) {
    const activity = activities.find(item => Number(item.id) === Number(entry.activityId));
    if (activity) {
      const start = targetDate || activity.startDate;
      setScheduleAnchorToDate(start);
      if (targetEmployeeId) preserveOrRevealScheduleScopeForEmployee(targetEmployeeId);
      collapsedGridSections.activities = false;
      pastActivitiesExpanded = true;
      saveGridPreferences();
      nav('grid');
      setTimeout(() => {
        const barCell = document.querySelector(`td.activity-select-cell[data-row-key="act-${Number(entry.activityId)}"][data-date="${CSS.escape(start)}"]`);
        const fallbackCell = document.querySelector(`td.activity-select-cell[data-row-key="act-${Number(entry.activityId)}"]`);
          const cell = targetEmployeeId && targetDate
            ? document.querySelector(`td.status-cell[data-empid="${Number(targetEmployeeId)}"][data-date="${CSS.escape(targetDate)}"]`) || barCell || fallbackCell
            : barCell || fallbackCell;
        if (cell) {
          cell.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
          applyChangeLogCellHighlight(cell);
        }
      }, 100);
      return;
    }
  }
  if (targetEmployeeId && targetDate) {
    setScheduleAnchorToDate(targetDate);
    preserveOrRevealScheduleScopeForEmployee(targetEmployeeId);
    hiddenEmployees.delete(Number(targetEmployeeId));
    collapsedGridSections.employees = false;
    pastActivitiesExpanded = true;
    saveGridPreferences();
    nav('grid');
    setTimeout(() => highlightScheduleEmployeeCell(targetEmployeeId, targetDate), 100);
  }
}
function highlightScheduleEmployeeCell(employeeId, date) {
  const cell = document.querySelector(`td.status-cell[data-empid="${Number(employeeId)}"][data-date="${CSS.escape(date)}"]`);
  if (!cell) return;
  cell.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  applyChangeLogCellHighlight(cell);
}
function setScheduleAnchorToDate(date) {
  const target = new Date(`${date}T00:00:00`);
  if (gridPeriod === 'year') {
    gridYear = target.getFullYear();
    return;
  }
  if (gridPeriod === 'month') {
    scheduleAnchorDate = `${date.slice(0, 7)}-01`;
    return;
  }
  const weekStart = new Date(target);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  scheduleAnchorDate = fmt(weekStart);
}
async function clearChangeLog() {
  if (!unlockedBossView()) { showToast('Unlock Boss View to clear the planner change log.', 4000); return; }
  if (!changeLog.length || !confirm('Clear all change-log entries from this planner? This cannot be undone after the planner is saved.')) return;
  await mutateState('clearChangeLog', () => { changeLog = []; });
  renderChangeLogPage();
}
function renderWorkScheduleHistoryPage() {
  const content = document.getElementById('content');
  const availableActivities = activities
    .filter(activity => (workScheduleHistory[String(activity.id)] || []).length || activityStatus(activity) !== 'cancelled')
    .sort((left, right) => left.startDate.localeCompare(right.startDate) || left.endDate.localeCompare(right.endDate) || left.name.localeCompare(right.name, 'nb'));
  if (!historySelectedActivityId || !availableActivities.some(activity => Number(activity.id) === Number(historySelectedActivityId))) {
    historySelectedActivityId = availableActivities[0]?.id ?? null;
    historySelectedRevisionId = '';
  }
  const selectedActivity = availableActivities.find(activity => Number(activity.id) === Number(historySelectedActivityId)) || null;
  const revisions = selectedActivity ? [...(workScheduleHistory[String(selectedActivity.id)] || [])].reverse() : [];
  const latestId = revisions[0]?.id || '';
  const selectedRevision = revisions.find(revision => revision.id === historySelectedRevisionId) || revisions[0] || null;
  const currentState = selectedActivity ? currentWorkScheduleChanges(selectedActivity.id) : null;
  const latestCurrentDiff = currentState?.diff;
  const revisionCapturedDiff = revision => {
    if (revision?.diffFromPrevious) return revision.diffFromPrevious;
    const index = revisions.findIndex(item => item.id === revision?.id);
    if (index < 0) return null;
    if (revisions[index + 1]) return workScheduleRevisionDiff(revisions[index + 1], revision.snapshot);
    return { initial: true, added: revision.snapshot.rows.filter(row => row.assigned).length, removed: 0, changed: 0, metadata: [], addedParticipants: [], removedParticipants: [] };
  };
  const latestCapturedDiff = revisions[0] ? revisionCapturedDiff(revisions[0]) : null;
  const today = todayStr();
  const pastActivities = availableActivities.filter(activity => activity.endDate < today);
  const currentActivities = availableActivities.filter(activity => activity.endDate >= today);
  const activityOption = activity => `<option class="${activity.endDate < today ? 'work-schedule-past-option' : ''}" value="${activity.id}" ${Number(selectedActivity?.id) === Number(activity.id) ? 'selected' : ''}>${esc(activity.name)}${activityStatus(activity) === 'tentative' ? ' · Planned' : ''}${activity.endDate < today ? ' · Past' : ''}</option>`;
  const activityOptions = `${pastActivities.length ? `<optgroup label="Past">${pastActivities.map(activityOption).join('')}</optgroup>` : ''}${currentActivities.length ? `<optgroup label="Current & upcoming">${currentActivities.map(activityOption).join('')}</optgroup>` : ''}`;
  const diffSummary = diff => diff?.initial ? '<span class="ws-diff-initial">Initial export — no earlier PDF baseline.</span>' : diff ? `<span class="ws-diff-count">${diff.added} added</span><span class="ws-diff-count">${diff.removed} removed</span><span class="ws-diff-count">${diff.changed} changed</span>${diff.metadata.length ? `<span class="ws-diff-metadata">Details: ${diff.metadata.map(esc).join(', ')}</span>` : ''}${diff.addedParticipants?.length ? `<span class="ws-diff-metadata">Added participants: ${diff.addedParticipants.map(esc).join(', ')}</span>` : ''}${diff.removedParticipants?.length ? `<span class="ws-diff-metadata">Removed participants: ${diff.removedParticipants.map(esc).join(', ')}</span>` : ''}` : '<span>No exported baseline yet.</span>';
  const snapshotRows = selectedRevision?.snapshot?.rows || [];
  const assignedRows = snapshotRows.filter(row => row.assigned);
  const previousRevision = selectedRevision ? revisions[revisions.findIndex(revision => revision.id === selectedRevision.id) + 1] || null : null;
  const previousRowsByKey = new Map((previousRevision?.snapshot.rows || []).map(row => [`${row.employeeId}\u0000${row.date}`, row]));
  const selectedRowsByKey = new Map(snapshotRows.map(row => [`${row.employeeId}\u0000${row.date}`, row]));
  const addedRowKeys = new Set();
  const changedRowKeys = new Set();
  const removedRows = [];
  if (previousRevision) {
    for (const [key, row] of selectedRowsByKey) {
      const previous = previousRowsByKey.get(key);
      if (row.assigned && (!previous || !previous.assigned)) addedRowKeys.add(key);
      else if (row.assigned && previous?.assigned && JSON.stringify([row.workCodeId, row.workCode, row.administrativeValue, row.physicalShift, row.deviation]) !== JSON.stringify([previous.workCodeId, previous.workCode, previous.administrativeValue, previous.physicalShift, previous.deviation])) changedRowKeys.add(key);
    }
    for (const [key, row] of previousRowsByKey) {
      const current = selectedRowsByKey.get(key);
      if (row.assigned && (!current || !current.assigned)) removedRows.push(row);
    }
  }
  const currentChangedIds = new Set();
  if (selectedActivity && selectedRevision?.id === latestId && latestCurrentDiff && !latestCurrentDiff.initial) {
    const latestRows = new Map((selectedRevision.snapshot.rows || []).map(row => [`${row.employeeId}\u0000${row.date}`, row]));
    const nowRows = new Map((currentState?.current.rows || []).map(row => [`${row.employeeId}\u0000${row.date}`, row]));
    for (const [key, row] of nowRows) {
      const prior = latestRows.get(key);
      if (!prior || JSON.stringify([prior.assigned, prior.workCodeId, prior.workCode, prior.administrativeValue, prior.physicalShift, prior.deviation]) !== JSON.stringify([row.assigned, row.workCodeId, row.workCode, row.administrativeValue, row.physicalShift, row.deviation])) currentChangedIds.add(key);
    }
    for (const key of latestRows.keys()) if (!nowRows.has(key)) currentChangedIds.add(key);
  }
  content.innerHTML = `<div class="work-schedule-history-page">
    <header class="work-schedule-history-header"><div><div class="eyebrow">PLANNING / REVISIONS</div><h1 class="page-title">Work Schedule History</h1><p class="page-sub">Each revision is captured when a PDF print is requested. The browser cannot confirm whether the PDF was saved or emailed.</p></div><button class="btn" type="button" onclick="nav('grid')">Back to Schedule</button></header>
    ${availableActivities.length ? `<div class="work-schedule-history-layout">
      <aside class="work-schedule-history-list card"><label class="form-row"><span>Activity</span><select class="plain-select" onchange="selectHistoryActivity(this.value)">${activityOptions}</select></label>
        ${revisions.length ? `<div class="work-schedule-revisions">${revisions.map((revision,index) => {const revisionDiff=index===0?latestCurrentDiff:workScheduleRevisionDiff(revisions[index+1],revision.snapshot);return `<button type="button" class="work-schedule-revision${selectedRevision?.id===revision.id?' selected':''}" onclick="selectHistoryRevision('${esc(revision.id)}')"><strong>${new Date(revision.printedAt).toLocaleString('en-GB')}</strong><small>Print requested · ${revision.snapshot.rows.filter(row=>row.assigned).length} assigned cells</small><span class="work-schedule-revision-state">${index===0?`Current: ${latestCurrentDiff?.initial?'No baseline changes':(latestCurrentDiff?.added||0)+(latestCurrentDiff?.removed||0)+(latestCurrentDiff?.changed||0)+((latestCurrentDiff?.metadata||[]).length)} change(s)`:'Archived revision'}</span></button>`;}).join('')}</div>`:'<div class="work-schedule-history-empty">No PDF print requests recorded for this activity yet. Open its Work Schedule and select <b>Print / Save PDF</b> to create the first baseline.</div>'}
      </aside>
      <section class="work-schedule-history-detail card">${selectedRevision?`<div class="work-schedule-detail-heading"><div><span class="eyebrow">REVISION DETAILS</span><h2>${esc(selectedRevision.activityName || selectedRevision.snapshot.activity.name)}</h2><p class="page-sub">Print requested ${new Date(selectedRevision.printedAt).toLocaleString('en-GB')} · ${fmtMed(selectedRevision.snapshot.activity.startDate)} – ${fmtMed(selectedRevision.snapshot.activity.endDate)}</p></div><button class="btn btn-primary" type="button" onclick="printStoredWorkScheduleRevision('${esc(selectedActivity.id)}','${esc(selectedRevision.id)}')">Reprint this revision</button></div>
        <div class="work-schedule-revision-metadata"><span><b>Cost center:</b> ${esc(selectedRevision.snapshot.activity.costCenter || 'Not specified')}</span><span><b>Order:</b> ${esc(selectedRevision.snapshot.activity.order || 'Not specified')}</span><span><b>Billing:</b> ${esc(selectedRevision.snapshot.activity.billing || 'No note')}</span><span><b>Report filter:</b> ${selectedRevision.reportOptions.hideInactiveByWeek?'Hide inactive each week':'Show all participants'}</span></div>
        ${selectedRevision.id===latestId?`<div class="work-schedule-diff"><strong>Changes captured in this PDF vs previous PDF</strong><div>${diffSummary(latestCapturedDiff)}</div></div><div class="work-schedule-diff"><strong>Unexported changes since this PDF</strong><div>${diffSummary(latestCurrentDiff)}</div></div>`:`<div class="work-schedule-diff"><strong>Revision comparison</strong><div>${diffSummary(revisionCapturedDiff(selectedRevision))}</div><small>Historical reprints do not change the latest comparison baseline.</small></div>`}
        <div class="work-schedule-snapshot-table-wrap"><table class="work-schedule-snapshot-table"><thead><tr><th>Change</th><th>Employee</th><th>Date</th><th>Work code</th><th>Administrative value</th><th>Physical shift</th><th>Daily deviation</th></tr></thead><tbody>${[...assignedRows.map(row=>{const key=`${row.employeeId}\u0000${row.date}`;const added=addedRowKeys.has(key);const changed=changedRowKeys.has(key)||currentChangedIds.has(key);return `<tr class="${added?'added':changed?'changed':''}"><td>${added?'<span class="ws-change-marker ws-added" aria-label="Added">+</span>':changed?'<span class="ws-change-marker ws-changed" aria-label="Changed">~</span>':''}</td><td>${esc(row.employee)}</td><td>${fmtMed(row.date)}</td><td>${esc(row.workCode||'—')}</td><td>${esc(row.administrativeValue||'—')}</td><td>${esc(row.physicalShift||'—')}</td><td>${esc(row.deviation||'—')}</td></tr>`;}),...removedRows.map(row=>`<tr class="removed"><td><span class="ws-change-marker ws-removed" aria-label="Removed">−</span></td><td>${esc(row.employee)}</td><td>${fmtMed(row.date)}</td><td>${esc(row.workCode||'—')}</td><td>${esc(row.administrativeValue||'—')}</td><td>${esc(row.physicalShift||'—')}</td><td>${esc(row.deviation||'—')}</td></tr>`)].join('')||'<tr><td colspan="7" class="empty-note">No assigned employee dates in this revision.</td></tr>'}</tbody></table></div>`:'<div class="work-schedule-history-empty">Select an activity with a printed work schedule to inspect its revision history.</div>'}</section>
    </div>` : '<div class="work-schedule-history-empty">No activities are available.</div>'}
  </div>`;
}
function selectHistoryActivity(value) {
  historySelectedActivityId = Number(value) || null;
  historySelectedRevisionId = '';
  renderWorkScheduleHistoryPage();
}
function selectHistoryRevision(value) {
  historySelectedRevisionId = String(value || '');
  renderWorkScheduleHistoryPage();
}
function openWorkScheduleHistoryForActivity(activityId) {
  historySelectedActivityId = Number(activityId) || null;
  historySelectedRevisionId = '';
  closeModal('activity-report-modal');
  nav('work-schedule-history');
}
function printStoredWorkScheduleRevision(activityId, revisionId) {
  const revision = (workScheduleHistory[String(activityId)] || []).find(item => item.id === String(revisionId));
  if (!revision) return;
  const printWindow = window.open('', '_blank', 'width=1400,height=900');
  if (!printWindow) { alert('Please allow pop-ups to print the archived work schedule.'); return; }
  printWindow.document.write(workScheduleSnapshotHtml(revision.snapshot, { historical: true }));
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}
async function saveBugTrackerEntry() {
  const date = document.getElementById('bug-report-date')?.value || '';
  const poc = document.getElementById('bug-report-poc')?.value.trim() || '';
  const description = document.getElementById('bug-report-description')?.value.trim() || '';
  if (!date || !poc || !description) { alert('Date, POC, and bug description are required.'); return; }
  await mutateState('saveBugTrackerEntry', () => { appSettings.bugTracker = [...normalizeBugTracker(appSettings.bugTracker), { id: `bug-${Date.now()}`, date, poc, description, createdAt: new Date().toISOString() }]; persistSettings(); });
  renderBugReport();
}
function clearBugTrackerForm() { renderBugReport(); }
function editBugTrackerEntry(id) {
  const bug = normalizeBugTracker(appSettings.bugTracker).find(item => item.id === id);
  if (!bug) return;
  const date = prompt('Date (YYYY-MM-DD):', bug.date); if (date === null) return;
  const poc = prompt('POC:', bug.poc); if (poc === null) return;
  const description = prompt('Bug description:', bug.description); if (description === null) return;
  if (!date.trim() || !poc.trim() || !description.trim()) return;
  mutateState('editBugTrackerEntry', () => { appSettings.bugTracker = normalizeBugTracker(appSettings.bugTracker).map(item => item.id === id ? { ...item, date: date.trim(), poc: poc.trim(), description: description.trim() } : item); persistSettings(); }).then(renderBugReport);
}
function deleteBugTrackerEntry(id) {
  if (!confirm('Delete this bug report?')) return;
  mutateState('deleteBugTrackerEntry', () => { appSettings.bugTracker = normalizeBugTracker(appSettings.bugTracker).filter(item => item.id !== id); persistSettings(); }).then(renderBugReport);
}
function downloadBugReport() {
  const description = document.getElementById('bug-report-description')?.value.trim() || '';
  const steps = document.getElementById('bug-report-steps')?.value.trim() || '';
  if (!description) { alert('Please describe the problem first.'); return; }
  const report = `# ATLAS Bug Report\n\n## Description\n${description}\n\n## Reproduction steps\n${steps || 'Not provided'}\n\n## Diagnostics\n- Time: ${new Date().toISOString()}\n- App version: ${APP_VERSION}\n- Data format: ${DATA_VERSION}\n- Active page: ${currentPage}\n- Browser: ${navigator.userAgent}\n- Active file: ${activeFileName || 'None'}\n`;
  const url = URL.createObjectURL(new Blob([report], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = `atlas-bug-report-${fmt(new Date())}.md`; link.click(); URL.revokeObjectURL(url);
}

function rotationShiftMeta(shift) {
  const ranges = normalizeShiftRotationRanges(appSettings.shiftRotationRanges);
  const colors = normalizeShiftRotationColors(appSettings.shiftRotationColors);
  const defs = {
    normal: { label: 'Normal Hours', range: ranges.normal, color: colors.normal, icon: svgIcon('sun', 'Normal Hours') },
    day: { label: 'Day', range: ranges.day, color: colors.day, icon: svgIcon('sun', 'Day shift') },
    evening: { label: 'Mid-day / Evening', range: ranges.evening, color: colors.evening, icon: svgIcon('evening', 'Mid-day / Evening shift') },
    night: { label: 'Night', range: ranges.night, color: colors.night, icon: svgIcon('moon', 'Night shift') },
    turn: { label: 'Turnaround', range: '', color: colors.turn, icon: shiftChangeIcon('Turnaround') },
    leave: { label: 'Leave', range: 'Off work', color: colors.leave, icon: '<span class="rotation-leave-icon" aria-hidden="true">OFF</span>' },
    overtime: { label: 'Overtime', range: 'Extra hours', color: colors.overtime, icon: '<span class="rotation-overtime-icon" aria-hidden="true">OT</span>' },
  };
  return defs[shift] || null;
}
function rotationRecord(empId, date) {
  if (appSettings.shiftRotationEnabled !== true) return null;
  const value = shiftRotationMap[`${empId}_${date}`];
  return value ? (typeof value === 'string' ? { shift: value } : value) : null;
}
function rotationRecordRange(record) {
  if (!record) return '';
  if (record.shift === 'overtime') return record.time || 'Specific time not entered';
  return rotationShiftMeta(record.shift)?.range || '';
}
async function setRotationFromPicker(shift) {
  if (pickerEmpId == null || !pickerDates.length) return;
  let time = '';
  if (shift === 'overtime') {
    time = prompt('Enter overtime time, for example 1000-1130:', '');
    if (time === null) return;
    time = time.trim().replace(/\s+/g, '').replace('–', '-');
    if (!timeRangeHours(time)) { alert('Enter a valid overtime range, for example 1000-1130.'); return; }
  }
  await mutateState('setRotationFromPicker', () => {
    pickerDates.forEach(date => {
      const key = `${pickerEmpId}_${date}`;
      shiftRotationMap[key] = shift ? { shift, ...(shift === 'overtime' ? { time } : {}) } : null;
    });
  });
  closePicker();
  renderShiftRotationPreservingViewport();
}
function employeeHasRotation(empId, date) { return Boolean(rotationRecord(empId, date)?.shift); }
function rotationConflictActivities(empId, date) {
  return activities.filter(act => date >= act.startDate && date <= act.endDate && participantFor(act, empId))
    .filter(act => {
      const a = activityAssignment(`${empId}_${date}_${act.id}`);
      return a.assigned === true && a.excluded !== true;
    });
}
function excludeRotationConflicts(empId, date) {
  rotationConflictActivities(empId, date).forEach(act => excludeActivityAssignment(`${empId}_${date}_${act.id}`));
}
function rotationDatesForEmployee(empId) {
  return Object.keys(shiftRotationMap).filter(key => key.startsWith(`${empId}_`)).map(key => key.slice(String(empId).length + 1));
}
function removeEmployeeRotationRelations(empId) {
  for (const key of Object.keys(shiftRotationMap)) {
    if (key.startsWith(`${empId}_`)) shiftRotationMap[key] = null;
  }
}
async function setShiftRotation(empId, date, shift) {
  if (!appSettings.shiftRotationEnabled) return;
  let time = '';
  if (shift === 'overtime') {
    time = prompt('Enter overtime time, for example 1000-1130:', '');
    if (time === null) return;
    time = time.trim().replace(/\s+/g, '').replace('–', '-');
    if (!timeRangeHours(time)) {
      alert('Enter a valid overtime range, for example 1000-1130.');
      return;
    }
  }
  const conflicts = rotationConflictActivities(empId, date);
  if (shift && conflicts.length) {
    const employee = empById(empId);
    const detail = conflicts.map(act => act.name).join(', ');
    if (!confirm(`${employee?.name || 'This employee'} has activity assignment(s) on ${fmtMed(date)}: ${detail}.\n\nReplace only those assignments with Shift Rotation?`)) return;
  }
  await mutateState('setShiftRotation', () => {
    if (shift) {
      excludeRotationConflicts(empId, date);
      shiftRotationMap[`${empId}_${date}`] = { shift, ...(shift === 'overtime' ? { time } : {}) };
    } else shiftRotationMap[`${empId}_${date}`] = null;
  });
  renderShiftRotationPreservingViewport();
}
let rotationSelectedCells = new Set();
let rotationSelectionAnchor = null;
let suppressRotationCellClick = false;
let shiftRotationInitialScrollPending = true;
function scrollRotationDateIntoView(date) {
  const viewport = document.querySelector('.rotation-scroll');
  const target = viewport?.querySelector(`.rotation-day-head[data-date="${date}"]`);
  if (!viewport || !target) return;
  const viewportRect = viewport.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const stickyColumnWidth = viewport.querySelector('.rotation-table .rotation-employee')?.getBoundingClientRect().width || 0;
  const targetCenter = viewport.scrollLeft + targetRect.left - viewportRect.left + targetRect.width / 2;
  const visibleCenter = (viewport.clientWidth + stickyColumnWidth) / 2;
  viewport.scrollLeft = Math.max(0, Math.min(viewport.scrollWidth - viewport.clientWidth, targetCenter - visibleCenter));
}
function syncShiftRotationScrollbar() {
  const viewport = document.getElementById('rotation-scroll');
  const control = document.getElementById('rotation-horizontal-scroll');
  if (!viewport || !control) return;
  const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  control.max = String(maxScroll);
  control.value = String(Math.min(maxScroll, viewport.scrollLeft));
  control.disabled = maxScroll === 0;
  const visibleRatio = viewport.clientWidth / Math.max(1, viewport.scrollWidth);
  control.style.setProperty('--rotation-thumb-width', `${Math.max(32, control.clientWidth * visibleRatio)}px`);
}
function setShiftRotationScroll(value) {
  const viewport = document.getElementById('rotation-scroll');
  if (viewport) viewport.scrollLeft = Number(value);
}
function syncDutyPlannerScrollbar() {
  const viewport = document.getElementById('duty-scroll');
  const control = document.querySelector('.duty-planner-wrap .rotation-horizontal-scroll');
  if (!viewport || !control) return;
  const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  control.max = String(maxScroll);
  control.value = String(Math.min(maxScroll, viewport.scrollLeft));
  control.disabled = maxScroll === 0;
  control.style.setProperty('--rotation-thumb-width', `${Math.max(32, control.clientWidth * viewport.clientWidth / Math.max(1, viewport.scrollWidth))}px`);
}
function setDutyPlannerPeriodControls() {
  document.querySelectorAll('.duty-period-controls button').forEach(button => {
    const period = button.dataset.period;
    if (period) button.classList.toggle('btn-primary', period === gridPeriod);
  });
  const label = document.querySelector('.duty-period-controls .rotation-year');
  if (label) label.textContent = scheduleRange().label;
}
function setDutyPlannerScroll(value) {
  const viewport = document.getElementById('duty-scroll');
  if (viewport) viewport.scrollLeft = Number(value);
}
window.addEventListener('resize', syncShiftRotationScrollbar, { passive: true });
window.addEventListener('resize', syncDutyPlannerScrollbar, { passive: true });
function renderShiftRotationPreservingViewport() {
  const viewport = document.querySelector('.rotation-scroll');
  if (!viewport) { renderPage(); return; }
  const scrollLeft = viewport.scrollLeft;
  const scrollTop = viewport.scrollTop;
  renderPage();
  requestAnimationFrame(() => {
    const updatedViewport = document.querySelector('.rotation-scroll');
    if (!updatedViewport) return;
    updatedViewport.scrollLeft = scrollLeft;
    updatedViewport.scrollTop = scrollTop;
  });
}
function rotationCellKey(empId, date) { return `${empId}_${date}`; }
function updateRotationSelectionVisuals() {
  document.querySelectorAll('.rotation-cell[data-empid][data-date]').forEach(cell => {
    cell.classList.toggle('rotation-selected-cell', rotationSelectedCells.has(rotationCellKey(cell.dataset.empid, cell.dataset.date)));
  });
}
function startRotationCellSelection(event, empId, date) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  event.currentTarget.setPointerCapture?.(event.pointerId);
  rotationSelectionAnchor = { empId: Number(empId), date };
  rotationSelectedCells = new Set([rotationCellKey(empId, date)]);
  document.querySelectorAll('.rotation-cell').forEach(cell => cell.classList.add('rotation-dragging'));
  updateRotationSelectionVisuals();
  document.addEventListener('pointermove', onRotationSelectionMove);
  document.addEventListener('pointerup', finishRotationCellSelection, { once: true });
  document.addEventListener('pointercancel', finishRotationCellSelection, { once: true });
}
function onRotationSelectionMove(event) {
  if (!rotationSelectionAnchor) return;
  const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.rotation-cell[data-empid][data-date]');
  if (!cell) return;
  extendRotationCellSelection(cell.dataset.empid, cell.dataset.date);
}
function extendRotationCellSelection(empId, date) {
  if (!rotationSelectionAnchor) return;
  if (Number(empId) !== rotationSelectionAnchor.empId) return;
  const start = new Date(`${rotationSelectionAnchor.date}T00:00:00`);
  const end = new Date(`${date}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;
  const direction = start <= end ? 1 : -1;
  const cursor = new Date(start);
  rotationSelectedCells.clear();
  while ((direction > 0 && cursor <= end) || (direction < 0 && cursor >= end)) {
    rotationSelectedCells.add(rotationCellKey(empId, fmt(cursor)));
    cursor.setDate(cursor.getDate() + direction);
  }
  updateRotationSelectionVisuals();
}
function finishRotationCellSelection() {
  document.removeEventListener('pointermove', onRotationSelectionMove);
  document.removeEventListener('pointercancel', finishRotationCellSelection);
  rotationSelectionAnchor = null;
  document.querySelectorAll('.rotation-cell').forEach(cell => cell.classList.remove('rotation-dragging'));
  if (rotationSelectedCells.size >= 1) {
    const cells = [...rotationSelectedCells].map(key => key.split('_'));
    const empId = Number(cells[0][0]);
    const dates = cells.filter(([id]) => Number(id) === empId).map(([, date]) => date).sort();
    rotationSelectedCells.clear();
    updateRotationSelectionVisuals();
    suppressRotationCellClick = true;
    _showPicker(event, empId, dates);
  }
}
function openRotationCellPicker(event, empId, date) {
  if (suppressRotationCellClick) {
    suppressRotationCellClick = false;
    event?.stopPropagation?.();
    return;
  }
  event?.stopPropagation?.();
  _showPicker(event, Number(empId), [date]);
}
async function applyRotationSelection(shift) {
  const cells = [...rotationSelectedCells].map(key => key.split('_'));
  if (!cells.length) return;
  let time = '';
  if (shift === 'overtime') {
    time = prompt('Enter overtime time, for example 1000-1130:', '');
    if (time === null) return;
    time = time.trim().replace(/\s+/g, '').replace('–', '-');
    if (!timeRangeHours(time)) { alert('Enter a valid overtime range, for example 1000-1130.'); return; }
  }
  await mutateState('applyRotationSelection', () => {
    cells.forEach(([empId, date]) => {
      if (shift) shiftRotationMap[`${empId}_${date}`] = { shift, ...(shift === 'overtime' ? { time } : {}) };
      else shiftRotationMap[`${empId}_${date}`] = null;
    });
  });
  renderShiftRotationPreservingViewport();
  rotationSelectedCells.clear();
  updateRotationSelectionVisuals();
}
function rotationDateHeader(date) {
  const d = date instanceof Date ? new Date(date) : new Date(`${date}T00:00:00`);
  const dateValue = fmt(d);
  const today = dateValue === todayStr();
  return `<th class="rotation-day-head${isWknd(d) ? ' weekend' : ''}${today ? ' today-col' : ''}" data-date="${dateValue}" title="${today ? 'Today' : ''}"><span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span><b>${d.getDate()}</b></th>`;
}
function rotationPeriodHeaderCells(days, period) {
  const groups = [];
  for (const date of days) {
    const week = isoWeek(date);
    const key = period === 'month' ? `${date.getFullYear()}-${date.getMonth()}` : isoWeekStringFromDate(date);
    const label = period === 'month' ? date.toLocaleDateString('en-US', { month: 'short' }) : `W${week}`;
    const group = groups[groups.length - 1];
    if (group?.key === key) group.span++;
    else groups.push({ key, label, span: 1, alternate: period === 'month' ? date.getMonth() % 2 === 1 : week % 2 === 0 });
  }
  const className = period === 'month' ? 'rotation-month-head' : 'rotation-week-head';
  return groups.map(group => `<th class="${className}${group.alternate ? ' period-alt' : ''}" colspan="${group.span}">${esc(group.label)}</th>`).join('');
}
function renderShiftRotation() {
  if (appSettings.shiftRotationEnabled !== true) { nav('grid'); return; }
  shiftRotationMap = cleanShiftRotationMap(shiftRotationMap);
  const range = scheduleRange();
  const days = range.days;
  const rotationDayWidth = gridPeriod === 'week'
    ? Math.min(180, Math.max(72, Math.floor((window.innerWidth - 300) / Math.max(1, days.length))))
    : gridPeriod === 'month'
      ? Math.min(96, Math.max(48, Math.floor((window.innerWidth - 300) / Math.max(1, days.length))))
      : 36;
  const shiftTeams = normalizeShiftTeams(appSettings.shiftTeams);
  const shiftTeamById = new Map(shiftTeams.map(team => [team.id, team]));
  const eligible = employees.filter(emp => emp.includeInShiftRotation === true && emp.inactive !== true).sort((a, b) => {
    const left = shiftTeamById.get(a.shiftTeamId) || { order: 9999, name: 'Unassigned Shift Team' };
    const right = shiftTeamById.get(b.shiftTeamId) || { order: 9999, name: 'Unassigned Shift Team' };
    return left.order - right.order || left.name.localeCompare(right.name) || a.name.localeCompare(b.name);
  });
  const content = document.getElementById('content');
  let renderedShiftTeamId = null;
  let rows = eligible.map(emp => {
    const shiftTeam = shiftTeamById.get(emp.shiftTeamId) || { id: '', name: 'Unassigned Shift Team', color: '#64748b' };
    const shiftTeamHeader = shiftTeam.id !== renderedShiftTeamId ? (renderedShiftTeamId = shiftTeam.id, `<tr class="rotation-team-row"><th class="rotation-employee sticky-left" style="background:${shiftTeam.color}22;border-left:4px solid ${shiftTeam.color};color:${shiftTeam.color}">${esc(shiftTeam.name)}</th><td colspan="${days.length}" style="background:${shiftTeam.color}16;border-bottom:1px solid ${shiftTeam.color}"></td></tr>`) : '';
    const teamColor = resolveSubdepartmentColor(emp.department || 'Unassigned', emp.team || '')
      || resolveProcessColor(emp.department || 'Unassigned', emp.section || emp.subdepartment || '', emp.process || '')
      || resolveSectionColor(emp.department || 'Unassigned', emp.section || emp.subdepartment || '')
      || resolveDeptColor(emp.department || '')
      || 'var(--muted)';
    const cells = days.map(dateObj => {
      const date = fmt(dateObj), rec = rotationRecord(emp.id, date), meta = rotationShiftMeta(rec?.shift), range = rotationRecordRange(rec);
      const options = ['normal', 'day', 'evening', 'night', 'turn', 'leave', 'overtime'].map(shift => {
        const m = rotationShiftMeta(shift);
        return `<option value="${shift}" ${rec?.shift === shift ? 'selected' : ''}>${esc(m.label)}${shift === 'overtime' && rec?.shift === 'overtime' && rec.time ? ` (${esc(rec.time)})` : (m.range ? ` (${esc(m.range)})` : '')}</option>`;
      }).join('');
      const label = `${emp.name}, ${fmtMed(date)}: ${rec ? `${meta.label}${range ? ` (${range})` : ''}` : 'No rotation'}`;
      return `<td class="rotation-cell${rec ? ' assigned' : ''}${isWknd(dateObj) ? ' weekend' : ''}${date === todayStr() ? ' today-col' : ''}" data-empid="${emp.id}" data-date="${date}" style="--rotation-day-width:${rotationDayWidth}px;--rotation-color:${meta?.color || 'var(--accent-blue)'}" title="${esc(label)}" onclick="openRotationCellPicker(event,${emp.id},'${date}')" onpointerdown="startRotationCellSelection(event,${emp.id},'${date}')">
        <div class="rotation-cell-content">${rec ? meta.icon : '<span class="rotation-empty">+</span>'}</div>
        <select class="rotation-cell-select" aria-label="${esc(label)}" tabindex="-1" onchange="setShiftRotation(${emp.id},'${date}',this.value); rotationSelectedCells.clear(); updateRotationSelectionVisuals();">
          <option value="" ${rec ? '' : 'selected'}>Clear rotation</option>${options}
        </select>
      </td>`;
    }).join('');
    const organisationPath = [emp.department, emp.section || emp.subdepartment, emp.process, emp.team].filter(Boolean).join(' / ');
    return `${shiftTeamHeader}<tr><th class="rotation-employee sticky-left" style="border-left:4px solid ${teamColor};background:color-mix(in srgb,${teamColor} 14%,var(--surface));"><b>${displayEmployeeNameMarkup(emp)}</b><small>${esc(emp.role || '')}</small></th>${cells}</tr>`;
  }).join('');
  content.innerHTML = `<div class="rotation-wrap" style="--rotation-day-width:${rotationDayWidth}px"><div class="rotation-topbar"><div><h1 class="page-title">Shift Rotation</h1><p class="page-sub">Plan eligible employees. Every rotation date counts as normal working hours.</p></div><div class="flex items-center gap-1"><button class="btn btn-sm${gridPeriod === 'week' ? ' btn-primary' : ''}" onclick="setGridPeriod('week')">Week</button><button class="btn btn-sm${gridPeriod === 'month' ? ' btn-primary' : ''}" onclick="setGridPeriod('month')">Month</button><button class="btn btn-sm${gridPeriod === 'year' ? ' btn-primary' : ''}" onclick="setGridPeriod('year')">Year</button><button class="btn btn-sm" onclick="changeGridPeriod(-1)" aria-label="Previous period">‹</button><strong class="rotation-year">${esc(range.label)}</strong><button class="btn btn-sm" onclick="changeGridPeriod(1)" aria-label="Next period">›</button><button class="btn btn-sm" onclick="goToday()">Today</button><button class="btn btn-sm" onclick="openShiftRotationPrintDialog()">Print / PDF</button></div></div>${eligible.length ? `<div class="rotation-scroll" id="rotation-scroll" onscroll="syncShiftRotationScrollbar()"><table class="rotation-table"><thead><tr><th class="rotation-employee sticky-left" rowspan="3">Employee</th>${rotationPeriodHeaderCells(days, 'month')}</tr><tr>${rotationPeriodHeaderCells(days, 'week')}</tr><tr>${days.map(rotationDateHeader).join('')}</tr></thead><tbody>${rows}</tbody></table></div><div class="rotation-scroll-control"><input class="rotation-horizontal-scroll" id="rotation-horizontal-scroll" type="range" min="0" max="0" value="0" step="1" aria-label="Scroll Shift Rotation dates" oninput="setShiftRotationScroll(this.value)"></div>` : '<div class="card rotation-empty-state">No employees are included in Shift Rotation. Enable employees from People.</div>'}</div>`;
  requestAnimationFrame(syncShiftRotationScrollbar);
  if (shiftRotationInitialScrollPending) {
    shiftRotationInitialScrollPending = false;
    if (appSettings.jumpToTodayOnGridChange !== false) requestAnimationFrame(() => scrollRotationDateIntoView(todayStr()));
  }
}
function openShiftRotationPrintDialog() {
  const range = scheduleRange();
  document.getElementById('rotation-print-start').value = range.start;
  document.getElementById('rotation-print-end').value = range.end;
  document.getElementById('shift-rotation-print-modal').classList.add('open');
}
function printShiftRotation() {
  const start = document.getElementById('rotation-print-start')?.value, end = document.getElementById('rotation-print-end')?.value;
  if (!isValidIsoDate(start) || !isValidIsoDate(end) || start > end) { alert('Enter a valid timeframe.'); return; }
  const days = datesBetween(start, end), eligible = employees.filter(emp => emp.includeInShiftRotation === true).sort((a, b) => a.name.localeCompare(b.name));
  const headers = days.map(date => { const d = new Date(`${date}T00:00:00`); return `<th class="${isWknd(d) ? 'weekend' : ''}">${d.toLocaleDateString('en-US', { weekday: 'short' })}<br>${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}</th>`; }).join('');
  const rows = eligible.map(emp => `<tr><th>${displayEmployeeNameMarkup(emp)}<small>${esc(emp.role || '')}</small></th>${days.map(date => { const record = rotationRecord(emp.id, date), meta = rotationShiftMeta(record?.shift), label = record ? `${meta.label}${rotationRecordRange(record) ? ` (${rotationRecordRange(record)})` : ''}` : '—'; return `<td class="${isWknd(new Date(`${date}T00:00:00`)) ? 'weekend' : ''}">${esc(label)}</td>`; }).join('')}</tr>`).join('');
  const printWindow = window.open('', '_blank', 'width=1400,height=900');
  if (!printWindow) { alert('Please allow pop-ups to print the Shift Rotation plan.'); return; }
  printWindow.document.write(`<!doctype html><html><head><title>Shift Rotation ${start} to ${end}</title><style>@page{size:landscape;margin:8mm}body{font:11px system-ui;color:#111}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 10px;color:#555}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:5px;text-align:center}th:first-child,td:first-child{text-align:left;min-width:160px}th{background:#e5e7eb}.weekend{background:#fff7ed!important;color:#9a3412}small{display:block;font-weight:400;color:#666}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><h1>Shift Rotation</h1><p>${esc(start)} – ${esc(end)}</p><table><thead><tr><th>Employee</th>${headers}</tr></thead><tbody>${rows}</tbody></table></body></html>`);
  printWindow.document.close(); printWindow.focus(); printWindow.print(); closeModal('shift-rotation-print-modal');
}
function dutyWorkCode(workCodeId) {
  return (appSettings.workCodes || []).find(code => String(code.id) === String(workCodeId)) || null;
}
function openDutyWorkScheduleForType(typeId) {
  dutySelectedTypeId = String(typeId || dutySelectedTypeId);
  openDutyWorkSchedule();
}
function renderDutyTypeSettingsPage() {
  if (!unlockedBossView()) { document.getElementById('content').innerHTML = '<div class="duty-types-page"><h1 class="page-title">Duty Types</h1><div class="card duty-types-locked">Unlock Boss View to configure duty types.</div><button class="btn" onclick="nav(\'duty-planner\')">Back to Duty Planner</button></div>'; return; }
  const types = normalizeDutyTypes(appSettings.dutyTypes);
  const rows = types.map(type => `<tr><td><span class="duty-type-swatch" style="--duty-color:${esc(type.color)}"></span>${esc(type.name)}</td><td>${type.eligibleEmployeeIds.length} eligible</td><td>${type.defaultStartTime}–${type.defaultEndTime} (+24h)</td><td>${esc(dutyWorkCode(type.workCodeId)?.abbreviation || '—')}</td><td>${formatHoursNumber(type.weekdayHours)}h / ${formatHoursNumber(type.nonWorkingHours)}h</td><td>${type.showInSchedule ? 'Shown' : 'Hidden'}</td><td>${type.retired ? 'Retired' : 'Active'}</td><td><div class="flex gap-2"><button class="btn btn-sm" type="button" onclick="openDutyWorkScheduleForType('${esc(type.id)}')">Schedule</button><button class="btn btn-sm" type="button" onclick="openDutyTypeEditor('${esc(type.id)}')">Edit</button></div></td></tr>`).join('');
  const content = document.getElementById('content');
  content.innerHTML = `<div class="duty-types-page"><header class="duty-types-header"><div><div class="eyebrow">DUTY PLANNING</div><h1 class="page-title">Duty Types</h1><p class="page-sub">Configure eligible personnel, duty interval, work time code, workload credits, and main Schedule display.</p></div><div class="flex gap-2"><button type="button" class="btn" onclick="nav('duty-planner')">Open Duty Planner</button>${unlockedBossView() ? '<button type="button" class="btn btn-primary" onclick="openDutyTypeEditor()">Add duty type</button>' : ''}</div></header>${unlockedBossView() ? '' : '<div class="card duty-types-locked">Unlock Boss View to manage duty types.</div>'}<section class="card duty-types-table-wrap"><table class="list-table duty-types-table"><thead><tr><th>Duty type</th><th>Eligibility</th><th>Fixed interval</th><th>Work time code</th><th>Workload credit (weekday / non-working)</th><th>Main Schedule</th><th>Status</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="8" class="empty-note">No duty types configured yet. Unlock Boss View to add a type.</td></tr>'}</tbody></table></section></div>`;
}
function openDutyTypeEditor(typeId = '') {
  if (!unlockedBossView()) { showToast('Unlock Boss View to manage duty types.', 4000); return; }
  const type = normalizeDutyTypes(appSettings.dutyTypes).find(item => item.id === String(typeId)) || null;
  document.getElementById('duty-type-id').value = type?.id || '';
  document.getElementById('duty-type-name').value = type?.name || '';
  document.getElementById('duty-type-color').value = type?.color || '#2563eb';
  document.getElementById('duty-type-start').value = type?.defaultStartTime || '07:00';
  const dutyCodeSelect = document.getElementById('duty-type-work-code');
  dutyCodeSelect.innerHTML = `<option value="">Select work time code</option>${(appSettings.workCodes || []).map(code => `<option value="${esc(code.id)}">${esc([code.abbreviation, code.name].filter(Boolean).join(' · '))}</option>`).join('')}`;
  dutyCodeSelect.value = type?.workCodeId || '';
  document.getElementById('duty-type-weekday-hours').value = String(type?.weekdayHours ?? 12);
  document.getElementById('duty-type-nonworking-hours').value = String(type?.nonWorkingHours ?? 24);
  document.getElementById('duty-type-show-schedule').checked = type?.showInSchedule !== false;
  document.getElementById('duty-type-retired').checked = type?.retired === true;
  const eligible = new Set(type?.eligibleEmployeeIds || []);
  dutyEligibilityForTypeId = type?.id || '';
  dutyEligibilityDraftIds = new Set(eligible);
  dutyEligibilityOriginalIds = new Set(eligible);
  renderDutyEligibilitySummary();
  document.getElementById('duty-type-modal-title').textContent = type ? 'Edit duty type' : 'Add duty type';
  document.getElementById('duty-type-modal').classList.add('open');
}
function editDutyType(typeId) { openDutyTypeEditor(typeId); }
async function saveDutyType() {
  if (!unlockedBossView()) { showToast('Unlock Boss View to manage duty types.', 4000); return; }
  const id = document.getElementById('duty-type-id').value;
  const name = document.getElementById('duty-type-name').value.trim();
  const startTime = document.getElementById('duty-type-start').value;
  const workCodeId = document.getElementById('duty-type-work-code').value;
  if (!workCodeId || !dutyWorkCode(workCodeId)) { alert('Select a work time code for the Duty Work Schedule.'); return; }
  const normalizedStartTime = normalizeDutyTime(startTime, '07:00');
  const endTime = normalizedStartTime;
  const interval = timeRangeHours(`${normalizedStartTime.replace(':', '')}-${endTime.replace(':', '')}`);
  const weekdayHours = Number(document.getElementById('duty-type-weekday-hours').value);
  const nonWorkingHours = Number(document.getElementById('duty-type-nonworking-hours').value);
  if (!name) { alert('Enter a duty type name.'); return; }
  if (interval !== 24) { alert('Enter a valid duty start time. Duties last exactly 24 hours.'); return; }
  if (![weekdayHours, nonWorkingHours].every(hours => Number.isFinite(hours) && hours >= 0 && hours <= 48)) { alert('Workload credits must be between 0 and 48 hours.'); return; }
  const types = normalizeDutyTypes(appSettings.dutyTypes);
  if (types.some(type => type.id !== id && type.name.toLocaleLowerCase('nb-NO') === name.toLocaleLowerCase('nb-NO'))) { alert('A duty type with that name already exists.'); return; }
  const prior = types.find(type => type.id === id);
  const eligibleEmployeeIds = [...dutyEligibilityDraftIds].map(Number).filter(Number.isFinite);
  const type = { id: id || `duty-type-${globalThis.crypto?.randomUUID?.() || Date.now()}`, name, color: normalizeHexColor(document.getElementById('duty-type-color').value, '#2563eb'), order: prior?.order || (types.length + 1) * 10, eligibleEmployeeIds, workCodeId, defaultStartTime: normalizedStartTime, defaultEndTime: endTime, weekdayHours, nonWorkingHours, showInSchedule: document.getElementById('duty-type-show-schedule').checked, retired: document.getElementById('duty-type-retired').checked };
  await mutateState('saveDutyType', () => {
    appSettings.dutyTypes = normalizeDutyTypes(prior ? types.map(item => item.id === id ? type : item) : [...types, type]);
    persistSettings();
  });
  closeModal('duty-type-modal');
  renderDutyTypeSettingsPage();
}
function dutyEligibilityOptionValues(field) {
  const values = new Map();
  employees.forEach(employee => {
    const value = field === 'department' ? activityParticipantDepartment(employee)
      : field === 'section' ? employeeSection(employee)
        : String(employee[field] || '').trim();
    if (!value) return;
    const parent = field === 'department' ? '' : [employee.department || 'Unassigned department', ...(field === 'process' || field === 'team' ? [employeeSection(employee) || 'Unassigned section'] : []), ...(field === 'team' ? [employee.process || 'Unassigned process'] : [])].join(' / ');
    const key = `${parent}\u0000${value}`;
    if (!values.has(key)) values.set(key, { value, parent });
  });
  return [...values.values()].sort((a, b) => a.parent.localeCompare(b.parent, 'nb') || a.value.localeCompare(b.value, 'nb'));
}
function openDutyEligibilityPicker() {
  dutyEligibilityForTypeId = document.getElementById('duty-type-id').value;
  dutyEligibilityOriginalIds = new Set(dutyEligibilityDraftIds);
  dutyEligibilityFilters.search = '';
  for (const field of ['department', 'section', 'process', 'team']) {
    dutyEligibilityFilters[field] = '';
    dutyEligibilityScopeOptions[field] = '';
  }
  populatePersonnelPickerFilters('duty-eligibility', employees, dutyEligibilityFilters);
  document.getElementById('duty-eligibility-search').value = '';
  renderDutyEligibilityPicker();
  const modal = document.getElementById('duty-eligibility-picker-modal');
  modal.classList.add('open');
  modal.style.zIndex = '140';
  document.getElementById('duty-type-modal').style.zIndex = '110';
  modal.querySelector('.duty-eligibility-picker-dialog')?.scrollTo(0, 0);
  setTimeout(() => document.getElementById('duty-eligibility-search')?.focus(), 30);
}
function filteredDutyEligibilityEmployees() {
  dutyEligibilityFilters.search = String(document.getElementById('duty-eligibility-search')?.value || '');
  for (const field of ['department', 'section', 'process', 'team']) dutyEligibilityFilters[field] = dutyEligibilityScopeOptions[field] || document.getElementById(`duty-eligibility-${field}`)?.value || '';
  return [...employees].sort(comparePersonnelHierarchy).filter(employee => personnelPickerMatches(employee, dutyEligibilityFilters));
}
function renderDutyEligibilitySummary() {
  const host = document.getElementById('duty-type-eligible-list');
  if (!host) return;
  const selected = employees.filter(employee => dutyEligibilityDraftIds.has(Number(employee.id))).sort(comparePersonnelHierarchy);
  const count = document.getElementById('duty-eligible-count');
  if (count) count.textContent = `${selected.length} personnel selected`;
  host.innerHTML = selected.length ? selected.map(employee => `<span class="duty-eligible-chip">${esc(employee.name)}<small>${esc([employee.department, employeeSection(employee), employee.process, employee.team].filter(Boolean).join(' · '))}</small></span>`).join('') : '<span class="empty-note">No eligible personnel selected.</span>';
}
function renderDutyEligibilityPicker() {
  const container = document.getElementById('duty-eligibility-picker-list');
  if (!container) return;
  dutyEligibilityFilters.search = String(document.getElementById('duty-eligibility-search')?.value || '');
  for (const field of ['department', 'section', 'process', 'team']) {
    const select = document.getElementById(`duty-eligibility-${field}`);
    if (select?.value) dutyEligibilityFilters[field] = select.value;
  }
  const visible = filteredDutyEligibilityEmployees();
  const count = document.getElementById('duty-eligibility-picker-count');
  if (count) count.textContent = `Showing ${visible.length} of ${employees.length} · ${dutyEligibilityDraftIds.size} selected`;
  container.innerHTML = visible.length ? visible.map(employee => {
    const selected = dutyEligibilityDraftIds.has(Number(employee.id));
    const path = [employee.department || 'Unassigned department', employeeSection(employee), employee.process, employee.team].filter(Boolean).join(' · ');
    return `<label class="participant-option${selected ? ' sel' : ''}"><span class="participant-head"><input type="checkbox" ${selected ? 'checked' : ''} onchange="toggleDutyEligibility(${employee.id},this.checked)"><span><b>${esc(employee.name)}</b><small>${esc([employee.role, path].filter(Boolean).join(' · '))}</small></span></span></label>`;
  }).join('') : '<div class="muted text-sm" style="padding:12px">No personnel match these filters.</div>';
}
const dutyEligibilityScopeOptions = { department: '', section: '', process: '', team: '' };
function setDutyEligibilityFilter(field, value) {
  if (!['department','section','process','team'].includes(field)) return;
  dutyEligibilityScopeOptions[field] = String(value || '');
  dutyEligibilityFilters[field] = dutyEligibilityScopeOptions[field];
  renderDutyEligibilityPicker();
}
function toggleDutyEligibility(employeeId, selected) {
  if (selected) dutyEligibilityDraftIds.add(Number(employeeId));
  else dutyEligibilityDraftIds.delete(Number(employeeId));
  renderDutyEligibilityPicker();
}
function setDutyEligibilityVisible(selected) {
  const ids = filteredDutyEligibilityEmployees().map(employee => Number(employee.id));
  ids.forEach(id => selected ? dutyEligibilityDraftIds.add(id) : dutyEligibilityDraftIds.delete(id));
  renderDutyEligibilityPicker();
}
function clearDutyEligibilitySelection() {
  dutyEligibilityDraftIds.clear();
  renderDutyEligibilityPicker();
}
function closeDutyEligibilityPicker(apply = false) {
  if (!apply) dutyEligibilityDraftIds = new Set(dutyEligibilityOriginalIds);
  else renderDutyEligibilitySummary();
  document.getElementById('duty-eligibility-picker-modal')?.classList.remove('open');
  document.getElementById('duty-eligibility-picker-modal')?.style.removeProperty('z-index');
  document.getElementById('duty-type-modal')?.style.removeProperty('z-index');
  if (document.getElementById('duty-type-modal')?.classList.contains('open')) setTimeout(() => document.querySelector('#duty-type-modal input:not([type="hidden"])')?.focus(), 0);
}
function dutyPlannerRange() {
  const range = scheduleRange();
  return { ...range, days: range.days || datesBetween(range.start, range.end) };
}
function dutyStatusLabel(status) { return status === 'confirmed' ? 'Confirmed' : 'Planned'; }
function dutyTypeInterval(type) {
  const startTime = normalizeDutyTime(type?.defaultStartTime, '07:00');
  return { startTime, endTime: startTime };
}
function dutyAssignmentInterval(assignment) {
  const type = appSettings.dutyTypes.find(item => item.id === assignment?.dutyTypeId);
  const fallback = dutyTypeInterval(type);
  return { startTime: normalizeDutyTime(assignment?.startTime, fallback.startTime), endTime: normalizeDutyTime(assignment?.endTime, fallback.endTime) };
}
function dutyCellExistingWorkCodes(employeeId, date) {
  const matches = [];
  for (const [key, value] of Object.entries(activityShiftsMap || {})) {
    const [assignedEmployeeId, assignedDate, activityId] = key.split('_');
    if (Number(assignedEmployeeId) !== Number(employeeId) || assignedDate !== date) continue;
    const assignment = activityAssignment(key);
    if (!assignment.assigned || assignment.excluded || !assignment.workCodeId) continue;
    if (assignment.lifecycle === 'planned') continue;
    const activity = activities.find(item => Number(item.id) === Number(activityId));
    const activityInfo = activity ? activityAssignmentInfo(activity, employeeId, date, true) : null;
    const code = activityInfo?.workCode || (appSettings.workCodes || []).find(item => String(item.id) === String(assignment.workCodeId));
    const shift = activityInfo?.physicalShift || (['normal', 'day', 'evening', 'night'].includes(assignment.shift)
      ? activityDefaultShift(assignment.shift, activity)
      : String(assignment.shift || ''));
    matches.push({
      activityName: activity?.name || 'Activity',
      codeName: code?.name || code?.abbreviation || 'Work Time Code',
      codeAbbreviation: String(code?.abbreviation || code?.name || 'CODE').trim().slice(0, 5),
      shift,
      administrativeTime: assignment.administrativeTime || '',
    });
  }
  return matches;
}
function dutyScheduleRecords(typeId, startDate, endDate) {
  return dutyAssignments.filter(assignment => assignment.dutyTypeId === String(typeId) && assignment.date >= startDate && assignment.date <= endDate)
    .map(assignment => {
      const type = appSettings.dutyTypes.find(item => item.id === assignment.dutyTypeId);
      const employee = empById(assignment.employeeId);
      const interval = dutyAssignmentInterval(assignment);
      const code = dutyWorkCode(type?.workCodeId);
      return { assignment, type, employee, interval, code };
    })
    .filter(record => record.type && record.employee)
    .sort((left, right) => left.assignment.date.localeCompare(right.assignment.date) || comparePersonnelHierarchy(left.employee, right.employee));
}
function openDutyWorkSchedule() {
  const range = dutyPlannerRange();
  document.getElementById('duty-report-type').value = dutySelectedTypeId;
  document.getElementById('duty-report-start').value = range.start;
  document.getElementById('duty-report-end').value = range.end;
  document.getElementById('duty-work-schedule-modal').classList.add('open');
  renderDutyWorkSchedulePreview();
}
function renderDutyWorkSchedulePreview() {
  const selectedTypeId = document.getElementById('duty-report-type')?.value || dutySelectedTypeId;
  const start = document.getElementById('duty-report-start')?.value || '';
  const end = document.getElementById('duty-report-end')?.value || '';
  const container = document.getElementById('duty-work-schedule-preview');
  if (!container) return;
  if (!isValidIsoDate(start) || !isValidIsoDate(end) || start > end) { container.innerHTML = '<div class="empty-note">Choose a valid date range.</div>'; return; }
  const rows = dutyScheduleRecords(selectedTypeId, start, end);
  container.innerHTML = rows.length ? `<div class="duty-report-table-wrap"><table class="list-table duty-report-table"><thead><tr><th>Date</th><th>Personnel</th><th>Duty</th><th>Status</th><th>Work time code</th><th>Fixed interval</th></tr></thead><tbody>${rows.map(({ assignment, type, employee, interval, code }) => `<tr><td>${fmtMed(assignment.date)}</td><td>${esc(employee.name)}</td><td>${esc(type.name)}</td><td><span class="duty-status-label ${assignment.status}">${esc(dutyStatusLabel(assignment.status))}</span></td><td>${esc(code ? `${code.abbreviation || ''}${code.abbreviation && code.name ? ' · ' : ''}${code.name || ''}` : '—')}</td><td>${esc(interval.startTime)}–${esc(interval.endTime)} (+24h)</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-note">No duty assignments in this date range.</div>';
}
function printDutyWorkSchedule() {
  const selectedTypeId = document.getElementById('duty-report-type')?.value || dutySelectedTypeId;
  const start = document.getElementById('duty-report-start')?.value || '', end = document.getElementById('duty-report-end')?.value || '';
  if (!isValidIsoDate(start) || !isValidIsoDate(end) || start > end) { alert('Choose a valid date range.'); return; }
  const type = appSettings.dutyTypes.find(item => item.id === selectedTypeId);
  const rows = dutyScheduleRecords(selectedTypeId, start, end);
  const printWindow = window.open('', '_blank', 'width=1100,height=850');
  if (!printWindow) { alert('Please allow pop-ups to print the Duty Work Schedule.'); return; }
  const tableRows = rows.map(({ assignment, employee, interval, code }) => `<tr><td>${fmtMed(assignment.date)}</td><td>${esc(employee.name)}</td><td>${esc(dutyStatusLabel(assignment.status))}</td><td>${esc(code ? `${code.abbreviation || ''}${code.abbreviation && code.name ? ' · ' : ''}${code.name || ''}` : '—')}</td><td>${esc(interval.startTime)}–${esc(interval.endTime)} (+24h)</td></tr>`).join('');
  printWindow.document.write(`<!doctype html><html><head><title>Duty Work Schedule · ${esc(type?.name || '')}</title><style>@page{size:landscape;margin:12mm}body{font:12px system-ui;color:#172033}h1{margin:0 0 5px;font-size:20px}p{margin:0 0 14px;color:#596579}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd2dc;padding:7px;text-align:left}th{background:#e9eef5}tr:nth-child(even){background:#f7f9fc}</style></head><body><h1>Duty Work Schedule · ${esc(type?.name || '')}</h1><p>${esc(fmtMed(start))} – ${esc(fmtMed(end))}</p><table><thead><tr><th>Date</th><th>Personnel</th><th>Status</th><th>Work time code</th><th>Fixed interval</th></tr></thead><tbody>${tableRows || '<tr><td colspan="5">No duty assignments in this date range.</td></tr>'}</tbody></table></body></html>`);
  printWindow.document.close(); printWindow.focus(); printWindow.print();
}
function dutyLoadCredit(type, date) {
  return isNormalWorkDate(date)
    ? Math.max(0, Number(type?.weekdayHours || 0) - (Number(appSettings.coreHoursPerDay) || 0))
    : Math.max(0, Number(type?.nonWorkingHours || 0));
}
function renderDutyPlannerPreservingViewport() {
  const viewport = document.getElementById('duty-scroll');
  const left = viewport?.scrollLeft || 0, top = viewport?.scrollTop || 0;
  renderDutyPlanner();
  requestAnimationFrame(() => {
    const updated = document.getElementById('duty-scroll');
    if (updated) { updated.scrollLeft = left; updated.scrollTop = top; }
  });
}
function scrollDutyDateIntoView(date, behavior = 'auto') {
  const viewport = document.getElementById('duty-scroll');
  const target = viewport?.querySelector(`.duty-day-head[data-date="${date}"]`);
  if (!viewport || !target) return false;
  const stickyWidth = viewport.querySelector('.duty-employee')?.getBoundingClientRect().width || 0;
  const viewportRect = viewport.getBoundingClientRect(), targetRect = target.getBoundingClientRect();
  const targetCenter = viewport.scrollLeft + targetRect.left - viewportRect.left + targetRect.width / 2;
  const left = Math.max(0, Math.min(viewport.scrollWidth - viewport.clientWidth, targetCenter - (viewport.clientWidth + stickyWidth) / 2));
  viewport.scrollTo({ left, behavior });
  return true;
}
function openDutyDatePicker() {
  const input = document.getElementById('duty-date-jump-input');
  if (!input) return;
  input.value = todayStr();
  if (typeof input.showPicker === 'function') input.showPicker(); else input.click();
}
function jumpToDutyDate(value) {
  if (!isValidIsoDate(value)) return;
  const target = new Date(`${value}T00:00:00`);
  if (gridPeriod === 'year') gridYear = target.getFullYear();
  else scheduleAnchorDate = value;
  dutyPlannerInitialScrollPending = false;
  saveGridPreferences();
  renderDutyPlanner();
  setTimeout(() => {
    scrollDutyDateIntoView(value, 'smooth');
    document.querySelectorAll('.jump-date-highlight').forEach(element => element.classList.remove('jump-date-highlight'));
    document.querySelectorAll(`.duty-day-head[data-date="${value}"],.duty-cell[data-date="${value}"]`).forEach(element => element.classList.add('jump-date-highlight'));
    setTimeout(() => document.querySelectorAll('.jump-date-highlight').forEach(element => element.classList.remove('jump-date-highlight')), 5000);
  }, 80);
}
function renderDutyPlanner() {
  const content = document.getElementById('content');
  const types = normalizeDutyTypes(appSettings.dutyTypes);
  if (!dutySelectedTypeId || !types.some(type => type.id === dutySelectedTypeId)) dutySelectedTypeId = types.find(type => !type.retired)?.id || types[0]?.id || '';
  const type = types.find(item => item.id === dutySelectedTypeId);
  if (!type) {
    content.innerHTML = `<div class="duty-planner-wrap"><header class="duty-planner-header"><h1 class="page-title">Duty Planner</h1>${unlockedBossView() ? '<button class="btn btn-primary" onclick="nav(\'duty-types\')">Configure duty types</button>' : '<span class="form-hint">Unlock Boss View to configure duty types.</span>'}</header><section class="card duty-empty-state">Add a duty type in Boss View before assigning personnel.</section></div>`;
    return;
  }
  const range = dutyPlannerRange(), days = range.days;
  const visibleToday = days.some(day => fmt(day) === todayStr());
  const deadlineDate = planningDeadlineEnabled() ? planningHorizonDate() : '';
  const eligible = employees.filter(employee => type.eligibleEmployeeIds.includes(Number(employee.id))
      && employee.id != null)
    .sort(comparePersonnelHierarchy);
  const dayWidth = gridPeriod === 'week' ? Math.min(180, Math.max(72, Math.floor((window.innerWidth - 300) / Math.max(1, days.length)))) : gridPeriod === 'month' ? Math.min(96, Math.max(48, Math.floor((window.innerWidth - 300) / Math.max(1, days.length)))) : 36;
  const typeOptions = types.map(item => `<option value="${esc(item.id)}" ${item.id === type.id ? 'selected' : ''}>${esc(item.name)}${item.retired ? ' · Retired' : ''}</option>`).join('');
  let lastDutyGroup = '';
  const rows = eligible.map(employee => {
    const dutyGroup = [employee.department || 'Unassigned department', employeeSection(employee) || ''].join('\u0000');
    const groupHeader = dutyGroup !== lastDutyGroup ? (lastDutyGroup = dutyGroup, `<tr class="duty-group-row"><th class="duty-employee sticky-left">${esc([employee.department || 'Unassigned department', employeeSection(employee)].filter(Boolean).join(' · '))}</th><td colspan="${days.length}"></td></tr>`) : '';
    const personColor = resolveSubdepartmentColor(employee.department || 'Unassigned', employee.team || '') || resolveProcessColor(employee.department || 'Unassigned', employeeSection(employee), employee.process || '') || resolveSectionColor(employee.department || 'Unassigned', employeeSection(employee)) || resolveDeptColor(employee.department || '') || 'var(--muted)';
    const cells = days.map(day => {
      const date = fmt(day), assignment = dutyAssignmentFor(employee.id, date, type.id), locked = workDateIsLocked(date) && !unlockedBossView();
      const dayMarker = holidayFor(date);
      const nonWorking = !isNormalWorkDate(date);
      const existingWorkCodes = dutyCellExistingWorkCodes(employee.id, date);
      const dayClass = `${isWknd(day) ? ' weekend' : ''}${nonWorking ? ' duty-non-working' : ''}${dayMarker ? ` ${dayMarker.isSpecialDay ? 'duty-special-day-col' : 'duty-holiday-col'}` : ''}${date === todayStr() ? ' today-col' : ''}${date === deadlineDate ? ' duty-deadline-col' : ''}${locked ? ' duty-locked' : ''}${existingWorkCodes.length ? ' duty-work-coded' : ''}`;
      const status = assignment ? `<span class="duty-assignment-chip ${assignment.status}" style="--duty-color:${esc(type.color)}"><b>${esc(type.name)}</b></span>` : '<span class="duty-empty-cell">+</span>';
      const workCodeNote = existingWorkCodes.length ? ` · Existing work: ${[...new Set(existingWorkCodes.map(item => `${item.codeName}${item.administrativeTime ? ` ${item.administrativeTime}` : ''}${item.shift ? ` · ${item.shift}` : ''} (${item.activityName})`))].join(', ')}` : '';
      const workCodeLabel = existingWorkCodes.length
        ? `<span class="duty-existing-code" aria-hidden="true">${esc(existingWorkCodes[0].codeAbbreviation)}${existingWorkCodes.length > 1 ? `<small>+${existingWorkCodes.length - 1}</small>` : ''}</span>`
        : '';
      const dayNote = dayMarker ? `${dayMarker.name || (dayMarker.isSpecialDay ? 'Special day' : 'Holiday')}${dayMarker.nonWorking === false ? ' · highlight only' : ' · non-working'}` : (isWknd(day) ? 'Weekend · non-working' : '');
      const title = `${employee.name}, ${fmtMed(date)}: ${assignment ? `${type.name} · ${dutyStatusLabel(assignment.status)}` : 'No duty assigned'}${dayNote ? ` · ${dayNote}` : ''}${workCodeNote}${locked ? ' · Locked by planning deadline' : ''}`;
      return `<td class="duty-cell${assignment ? ' assigned' : ''}${dayClass}" data-empid="${employee.id}" data-date="${date}" style="--duty-day-width:${dayWidth}px;--duty-color:${esc(type.color)};--duty-day-color:${esc(normalizeHexColor(dayMarker?.color, dayMarker?.isSpecialDay ? '#ef4444' : '#dc2626'))}" title="${esc(title)}" onclick="openDutyCell(event,${employee.id},'${date}')" onpointerdown="startDutyCellSelection(event,${employee.id},'${date}')">${status}${workCodeLabel}</td>`;
    }).join('');
    const highlighted = Number(employee.id) === Number(highlightedScheduleEmployeeId);
    return `${groupHeader}<tr class="duty-employee-row schedule-employee-row${highlighted ? ' employee-row-highlight' : ''}" data-employee-id="${employee.id}"><th class="duty-employee rotation-employee sticky-left" style="--employee-color:${personColor};border-left:4px solid ${personColor};background:color-mix(in srgb,${personColor} 14%,var(--surface))"><b class="duty-employee-name emp-name" role="button" tabindex="0" aria-pressed="${highlighted}" onclick="toggleDutyEmployeeHighlight(${employee.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleDutyEmployeeHighlight(${employee.id})}">${displayEmployeeNameMarkup(employee)}</b><small>${esc(employee.role || '')}</small></th>${cells}</tr>`;
  }).join('');
  const headers = days.map(day => {
    const date = fmt(day), today = date === todayStr(), deadline = date === deadlineDate;
    const dayMarker = holidayFor(date), nonWorking = !isNormalWorkDate(date);
    const dayNote = dayMarker ? `${dayMarker.name || (dayMarker.isSpecialDay ? 'Special day' : 'Holiday')} · ${dayMarker.nonWorking === false ? 'highlight only' : 'non-working'}` : (isWknd(day) ? 'Weekend · non-working' : '');
    const title = [dayNote, deadline ? `Planning deadline · ${fmtMed(date)}` : '', today ? 'Today' : ''].filter(Boolean).join(' · ');
    return `<th class="rotation-day-head duty-day-head${isWknd(day) ? ' weekend' : ''}${nonWorking ? ' duty-non-working' : ''}${dayMarker ? ` ${dayMarker.isSpecialDay ? 'duty-special-day-col' : 'duty-holiday-col'}` : ''}${today ? ' today-col' : ''}${deadline ? ' duty-deadline-col' : ''}" data-date="${date}" style="--duty-day-color:${esc(normalizeHexColor(dayMarker?.color, dayMarker?.isSpecialDay ? '#ef4444' : '#dc2626'))}" title="${esc(title)}"><span>${day.toLocaleDateString('en-US', { weekday: 'short' })}</span><b>${day.getDate()}</b>${nonWorking ? '<small class="duty-non-working-mark">NW</small>' : ''}</th>`;
  }).join('');
  const rosterDates = days.map(fmt);
  const confirmedCount = dutyAssignments.filter(item => item.dutyTypeId === type.id && rosterDates.includes(item.date) && item.status === 'confirmed').length;
  const plannedCount = dutyAssignments.filter(item => item.dutyTypeId === type.id && rosterDates.includes(item.date) && item.status === 'planned').length;
  content.innerHTML = `<div class="duty-planner-wrap rotation-wrap" style="--duty-day-width:${dayWidth}px;--rotation-day-width:${dayWidth}px"><header class="duty-planner-header rotation-topbar"><h1 class="page-title">Duty Planner</h1><div class="duty-planner-actions"><label class="duty-type-select-label">Duty type<select class="plain-select" onchange="setDutyPlannerType(this.value)">${typeOptions}</select></label><button class="btn" onclick="openDutyWorkSchedule()">Duty Work Schedule</button><button class="btn" onclick="nav('duty-types')">${unlockedBossView() ? 'Duty Types' : 'Type settings'}</button><div class="duty-calendar-tools"></div></div></header><div class="duty-planner-summary"><span><i style="--duty-color:${esc(type.color)}"></i>${esc(type.name)} · ${fmtMed(range.start)} – ${fmtMed(range.end)}</span><span>${eligible.length} eligible · ${confirmedCount} confirmed · ${plannedCount} planned</span>${deadlineDate ? `<span class="duty-deadline-legend"><i></i>Planning deadline · ${fmtMed(deadlineDate)}</span>` : '<span>Planning deadline disabled</span>'}</div>${eligible.length ? `<div class="duty-scroll rotation-scroll" id="duty-scroll"><table class="duty-table rotation-table"><thead><tr><th class="duty-employee rotation-employee sticky-left" rowspan="3">Eligible personnel</th>${rotationPeriodHeaderCells(days, 'month')}</tr><tr>${rotationPeriodHeaderCells(days, 'week')}</tr><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div><div class="rotation-scroll-control"><input class="rotation-horizontal-scroll" type="range" min="0" max="0" value="0" step="1" aria-label="Scroll Duty Planner dates" oninput="setDutyPlannerScroll(this.value)"></div>` : '<section class="card duty-empty-state">No eligible personnel are configured for this duty type. Configure eligibility in Duty Types.</section>'}</div>`;
    const dutyActions = content.querySelector('.duty-calendar-tools');
    if (dutyActions) {
      const calendarTools = document.createElement('div');
      calendarTools.className = 'duty-calendar-inner-tools';
      calendarTools.innerHTML = `<div class="duty-calendar-utility-tools"><button class="btn btn-sm" type="button" onclick="goToday()">Today</button><button class="btn btn-sm schedule-date-jump-button duty-date-jump-button" type="button" title="Jump to a specific date" onclick="openScheduleDatePicker()"><span>Jump…</span>${svgIcon('teamSchedule')}<input id="duty-date-jump-input" class="schedule-date-jump-input" type="date" value="${scheduleAnchorDate}" onchange="jumpToScheduleDate(this.value)" aria-label="Jump to date" tabindex="-1"></button><select class="plain-select duty-zoom-select" style="height:32px;padding:5px 7px;width:76px" onchange="applyAppZoom(this.value)" aria-label="Application zoom" title="Local application zoom">${[80,90,100,110,125,150,175].map(value => `<option value="${value}" ${appZoom === value ? 'selected' : ''}>${value}%</option>`).join('')}</select><button class="btn btn-sm" type="button" onclick="openDutyWorkSchedule()">Duty Work Schedule</button></div><div class="flex items-center gap-1 duty-period-controls" role="group" aria-label="Schedule period">${['week', 'month', 'year'].map(period => `<button class="btn btn-sm${gridPeriod === period ? ' btn-primary' : ''}" data-period="${period}" onclick="setGridPeriod('${period}')">${period[0].toUpperCase()}${period.slice(1)}</button>`).join('')}<button class="btn btn-icon" onclick="changeGridPeriod(-1)" aria-label="Previous period">${svgIcon('chevronLeft')}</button><span class="rotation-year">${esc(range.label)}</span><button class="btn btn-icon" onclick="changeGridPeriod(1)" aria-label="Next period">${svgIcon('chevronRight')}</button></div>`;
    dutyActions.append(calendarTools);
    requestAnimationFrame(() => setDutyPlannerPeriodControls());
  }
  requestAnimationFrame(syncDutyPlannerScrollbar);
  if (dutyPlannerInitialScrollPending) {
    dutyPlannerInitialScrollPending = false;
    if (appSettings.jumpToTodayOnGridChange !== false && visibleToday) requestAnimationFrame(() => scrollDutyDateIntoView(todayStr()));
  }
}
function openDutyCell(event, employeeId, date) {
  if (suppressDutyCellClick) { suppressDutyCellClick = false; event?.stopPropagation?.(); return; }
  event?.stopPropagation?.();
  if (dutySelection.size > 1) return;
  dutySelection = new Set([dutyCellKey(employeeId, date)]);
  openDutyAssignmentEditor(employeeId, date);
}
function removeEmployeeDutyRelations(employeeId) {
  dutyAssignments = dutyAssignments.filter(assignment => Number(assignment.employeeId) !== Number(employeeId));
}
function openDutyTypeSettingsEntry() { nav(unlockedBossView() ? 'duty-types' : 'duty-planner'); }
function setDutyPlannerType(value) { dutySelectedTypeId = String(value || ''); dutySelection.clear(); renderDutyPlanner(); }
function toggleDutyEmployeeHighlight(employeeId) { toggleScheduleEmployeeHighlight(employeeId); }
function dutyAssignmentFor(employeeId, date, typeId = dutySelectedTypeId) { return dutyAssignments.find(assignment => assignment.employeeId === Number(employeeId) && assignment.date === date && assignment.dutyTypeId === String(typeId)) || null; }
function dutyIntervalFor(assignment) {
  if (!assignment) return null;
  const start = Date.parse(`${assignment.date}T${assignment.startTime}:00`);
  const endDate = assignment.endTime <= assignment.startTime ? new Date(`${assignment.date}T00:00:00`) : null;
  if (endDate) endDate.setDate(endDate.getDate() + 1);
  const end = Date.parse(`${fmt(endDate || new Date(`${assignment.date}T00:00:00`))}T${assignment.endTime}:00`);
  return { start, end };
}
function activityIntervalForDutyConflict(employeeId, activity, date, dutyStartDate) {
  const assignment = activityAssignment(`${employeeId}_${date}_${activity.id}`);
  if (!assignment?.assigned || assignment.excluded || workTimeIsPlanned(assignment)) return null;
  const range = assignment.shift ? activityDefaultShift(assignment.shift, activity) : '';
  const interval = timeRangeInterval(range);
  if (!interval) return { start: 0, end: 24 };
  const dateStart = Date.parse(`${date}T00:00:00`);
  const dutyStart = Date.parse(`${dutyStartDate}T00:00:00`);
  const dayOffset = Math.round((dateStart - dutyStart) / 86400000);
  let start = interval.start + dayOffset * 24;
  let end = interval.end + dayOffset * 24;
  if (end <= start) end += 24;
  return { start, end };
}
function dutyDateIntervalOverlap(left, right) {
  const a = dutyIntervalFor(left), b = dutyIntervalFor(right);
  return Boolean(a && b && a.start < b.end && b.start < a.end);
}
function dutyAssignmentConflicts(employeeId, date, startTime, endTime, excludeId = '') {
  const candidate = { employeeId: Number(employeeId), date, startTime, endTime };
  const dutyConflicts = dutyAssignments.filter(assignment => assignment.id !== excludeId && assignment.employeeId === Number(employeeId) && dutyDateIntervalOverlap(candidate, assignment));
  const startHour = Number(startTime.slice(0, 2)) + Number(startTime.slice(3, 5)) / 60;
  const endHour = startHour + 24;
  const endDate = (() => { const d = new Date(`${date}T00:00:00`); d.setDate(d.getDate() + 1); return fmt(d); })();
  const activityConflicts = activities.filter(activity => activityStatus(activity) === 'confirmed' && activity.participants.some(participant => Number(participant.id) === Number(employeeId)) && activity.startDate <= endDate && activity.endDate >= date && datesBetween(date, endDate).some(day => {
    const interval = activityIntervalForDutyConflict(employeeId, activity, day, date);
    if (!interval) return false;
    return startHour < interval.end && interval.start < endHour;
  }));
  return { dutyConflicts, activityConflicts };
}
function dutyCellKey(employeeId, date) { return `${Number(employeeId)}_${date}`; }
function updateDutySelectionVisuals() {
  document.querySelectorAll('.duty-cell[data-empid][data-date]').forEach(cell => cell.classList.toggle('duty-selected-cell', dutySelection.has(dutyCellKey(cell.dataset.empid, cell.dataset.date))));
}
function startDutyCellSelection(event, employeeId, date) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  event.currentTarget.setPointerCapture?.(event.pointerId);
  dutySelectionAnchor = { employeeId: Number(employeeId), date };
  dutySelection = new Set([dutyCellKey(employeeId, date)]);
  document.addEventListener('pointermove', onDutySelectionMove);
  document.addEventListener('pointerup', finishDutyCellSelection, { once: true });
  document.addEventListener('pointercancel', finishDutyCellSelection, { once: true });
  updateDutySelectionVisuals();
}
function onDutySelectionMove(event) {
  if (!dutySelectionAnchor) return;
  const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.duty-cell[data-empid][data-date]');
  if (cell && Number(cell.dataset.empid) === dutySelectionAnchor.employeeId) extendDutyCellSelection(cell.dataset.empid, cell.dataset.date);
}
function extendDutyCellSelection(employeeId, date) {
  if (!dutySelectionAnchor || Number(employeeId) !== dutySelectionAnchor.employeeId) return;
  const start = new Date(`${dutySelectionAnchor.date}T00:00:00`), end = new Date(`${date}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;
  const direction = start <= end ? 1 : -1;
  dutySelection.clear();
  const cursor = new Date(start);
  while ((direction > 0 && cursor <= end) || (direction < 0 && cursor >= end)) {
    dutySelection.add(dutyCellKey(employeeId, fmt(cursor)));
    cursor.setDate(cursor.getDate() + direction);
  }
  updateDutySelectionVisuals();
}
function finishDutyCellSelection() {
  document.removeEventListener('pointermove', onDutySelectionMove);
  document.removeEventListener('pointercancel', finishDutyCellSelection);
  dutySelectionAnchor = null;
  if (dutySelection.size > 1) suppressDutyCellClick = true;
  updateDutySelectionVisuals();
}
function openDutyAssignmentEditor(employeeId, date) {
  const selectedKeys = dutySelection.size ? [...dutySelection] : [dutyCellKey(employeeId, date)];
  const [firstEmployeeId, firstDate] = selectedKeys[0].split('_');
  const type = appSettings.dutyTypes.find(item => item.id === dutySelectedTypeId);
  const existing = selectedKeys.length === 1 ? dutyAssignmentFor(firstEmployeeId, firstDate) : null;
  const fixedInterval = dutyTypeInterval(type);
  if (selectedKeys.some(key => workDateIsLocked(key.slice(key.indexOf('_') + 1))) && !unlockedBossView()) { showToast('Unlock Boss View to edit duties on or before the planning deadline.', 5000); return; }
  if (!existing && !type?.eligibleEmployeeIds.includes(Number(firstEmployeeId))) { showToast('This employee is not eligible for the selected duty type.', 4500); return; }
  document.getElementById('duty-assignment-id').value = existing?.id || '';
  document.getElementById('duty-assignment-type').textContent = type?.name || 'Duty';
  document.getElementById('duty-assignment-dates').value = selectedKeys.map(key => key.slice(key.indexOf('_') + 1)).join(', ');
  document.getElementById('duty-assignment-dates').dataset.dates = JSON.stringify(selectedKeys.map(key => key.slice(key.indexOf('_') + 1)));
  document.getElementById('duty-assignment-dates').dataset.keys = JSON.stringify(selectedKeys);
  document.getElementById('duty-assignment-employee').textContent = empById(existing?.employeeId || firstEmployeeId)?.name || 'Selected personnel';
  document.getElementById('duty-assignment-interval').textContent = `${fixedInterval.startTime}–${fixedInterval.endTime}`;
  document.getElementById('duty-assignment-status').value = existing?.status || 'planned';
  document.getElementById('duty-assignment-heading').textContent = selectedKeys.length > 1 ? `${type?.name || 'Duty'} · ${selectedKeys.length} dates` : `${type?.name || 'Duty'} · ${fmtMed(firstDate)}`;
  document.getElementById('duty-assignment-delete').style.display = existing ? '' : 'none';
  document.getElementById('duty-assignment-modal').classList.add('open');
}
async function saveDutyAssignment() {
  const id = document.getElementById('duty-assignment-id').value;
  const selectedKeys = JSON.parse(document.getElementById('duty-assignment-dates').dataset.keys || '[]');
  const [firstEmployeeId] = String(selectedKeys[0] || '').split('_');
  const employeeId = Number(firstEmployeeId);
  const currentAssignment = dutyAssignments.find(item => item.id === id);
  const type = appSettings.dutyTypes.find(item => item.id === dutySelectedTypeId);
  const interval = dutyTypeInterval(type);
  const startTime = interval.startTime, endTime = interval.endTime;
  const status = document.getElementById('duty-assignment-status').value === 'confirmed' ? 'confirmed' : 'planned';
  const dates = JSON.parse(document.getElementById('duty-assignment-dates').dataset.dates || '[]');
  if (!type || !dates.length || !employeeId) return;
  if (!type.eligibleEmployeeIds.includes(employeeId) && !(currentAssignment && currentAssignment.employeeId === employeeId)) { showToast('This employee is no longer eligible for new assignments.', 4500); return; }
  const duration = timeRangeHours(`${startTime.replace(':', '')}-${endTime.replace(':', '')}`);
  if (!Number.isFinite(duration) || duration <= 0 || duration > 24) { alert('This duty type has an invalid fixed interval. Edit the duty type before assigning it.'); return; }
  if (dates.some(date => workDateIsLocked(date)) && !unlockedBossView()) { showToast('Unlock Boss View to edit duties on or before the planning deadline.', 5000); return; }
  const proposed = dates.map(date => ({ id: id && dates.length === 1 ? id : '', dutyTypeId: type.id, employeeId, date, startTime, endTime, status }));
  const conflicts = proposed.flatMap(item => { const result = dutyAssignmentConflicts(employeeId, item.date, startTime, endTime, id); return [...result.dutyConflicts.map(conflict => `Overlaps ${appSettings.dutyTypes.find(value => value.id === conflict.dutyTypeId)?.name || 'another duty'} on ${fmtMed(conflict.date)}`), ...result.activityConflicts.map(activity => `Overlaps activity work: ${activity.name}`)]; });
  if (conflicts.length && !confirm(`This assignment overlaps:\n${[...new Set(conflicts)].join('\n')}\n\nKeep both assignments?`)) return;
  await mutateState('saveDutyAssignment', () => {
    if (id) dutyAssignments = dutyAssignments.filter(item => item.id !== id);
    for (const item of proposed) dutyAssignments.push({ ...item, id: item.id || `duty-${globalThis.crypto?.randomUUID?.() || `local-${Date.now()}-${Math.random().toString(16).slice(2)}`}` });
    dutyAssignments = normalizeDutyAssignments(dutyAssignments, employees, appSettings.dutyTypes);
  });
  dutySelection.clear();
  closeModal('duty-assignment-modal');
  renderDutyPlannerPreservingViewport();
}
async function deleteDutyAssignmentFromEditor() {
  const id = document.getElementById('duty-assignment-id').value;
  const assignment = dutyAssignments.find(item => item.id === id);
  if (!assignment) return;
  if (workDateIsLocked(assignment.date) && !unlockedBossView()) { showToast('Unlock Boss View to edit duties on or before the planning deadline.', 5000); return; }
  await mutateState('deleteDutyAssignment', () => { dutyAssignments = dutyAssignments.filter(item => item.id !== id); });
  dutySelection.clear();
  closeModal('duty-assignment-modal');
  renderDutyPlannerPreservingViewport();
}
function unlockedBossView() {
  return bossSessionActive === true;
}
function planningDeadlineEnabled() { return appSettings.billableWorkLockEnabled !== false; }
function workDateIsLocked(date) {
  const deadline = planningHorizonDate();
  return Boolean(deadline) && isValidIsoDate(date) && date <= deadline;
}
function workAssignmentIsBillable(assignment) {
  if (!assignment?.assigned || assignment.excluded || assignment.lifecycle === 'planned' || !assignment.workCodeId) return false;
  const workCode = (appSettings.workCodes || []).find(code => String(code.id) === String(assignment.workCodeId));
  return Boolean(workCode && workCode.staffingImpact !== 'unavailable' && workCode.aggregationMode !== 'none' && workCode.aggregationMode !== 'informational');
}
function guardLockedBillableWorkMapDates(dates, empId, operation, proposedAssignments) {
  const uniqueDates = [...new Set((dates || []).filter(isValidIsoDate))];
  if (unlockedBossView() || !planningDeadlineEnabled()) return { allowedDates: uniqueDates, lockedDates: [] };
  const lockedDates = uniqueDates.filter(workDateIsLocked);
  const affectedDates = lockedDates.filter(date => {
    const proposed = proposedAssignments?.[date];
    if (proposed) {
      if (proposed.remove) return billableActivityAssignment(empId, date, proposed.activityId);
      const existingIsBillable = billableActivityAssignment(empId, date, proposed.activityId);
      if (proposed.editingExisting && existingIsBillable) return true;
      return existingIsBillable || (workAssignmentIsBillable({ ...proposed.assignment, assigned: true, excluded: false })
          && !assignmentIsAbsenceActivity(activities.find(item => Number(item.id) === Number(proposed.activityId)), proposed.assignment));
    }
    return Object.entries(activityShiftsMap).some(([key]) => {
      const [assignedEmpId, assignedDate, activityId] = key.split('_');
      return Number(assignedEmpId) === Number(empId) && assignedDate === date && billableActivityAssignment(empId, date, Number(activityId));
    });
  });
  const allowedDates = uniqueDates.filter(date => !affectedDates.includes(date));
  if (affectedDates.length && !allowedDates.length) showToast(`Boss View is required to ${operation} billable work time on or before the planning deadline (${fmtMed(planningHorizonDate())}).`, 6000);
  else if (affectedDates.length) showToast(`Changed unlocked dates only. ${affectedDates.length} locked billable work date${affectedDates.length === 1 ? ' was' : 's were'} skipped.`, 5500);
  return { allowedDates, lockedDates: affectedDates };
}
function assignmentIsAbsenceActivity(activity, assignment) {
  if (!activity) return false;
  const workCode = assignment?.workCodeId ? (appSettings.workCodes || []).find(code => String(code.id) === String(assignment.workCodeId)) : null;
  if (workCode?.staffingImpact === 'unavailable') return true;
  const activityType = activityTypeMeta(activity);
  const labels = [activity.name, activity.type, activityType?.name, activityType?.label]
    .map(value => String(value || '').trim().toLocaleLowerCase());
  return labels.some(value => /(^|[\s_-])(absence|absent|leave|ooo|out of office|sick)([\s_-]|$)/.test(value));
}
function billableActivityAssignment(empId, date, activityId) {
  const assignment = activityAssignment(`${empId}_${date}_${activityId}`);
  const activity = activities.find(item => Number(item.id) === Number(activityId));
  return workAssignmentIsBillable(assignment) && !assignmentIsAbsenceActivity(activity, assignment);
}
function assignmentWorkCodeIsLocked(empId, date, activityId) {
  return planningDeadlineEnabled() && workDateIsLocked(date) && billableActivityAssignment(empId, date, activityId) && !unlockedBossView();
}
function planningHorizonHeaderStyle(date) {
  const horizonDate = planningHorizonDate();
  if (!horizonDate) return '';
  if (date === horizonDate) return `${planningHorizonStyle(date)}color:var(--muted) !important;`;
  return '';
}
function dateBeforeIso(isoDate) {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T00:00:00`);
  date.setDate(date.getDate() - 1);
  return fmt(date);
}
function gridSpanLabelWidth(startIndex, endIndex) {
  const spanColumns = startIndex >= 0 && endIndex >= startIndex ? endIndex - startIndex + 1 : 1;
  const columnWidth = gridPeriod === 'week'
    ? Math.min(180, Math.max(72, Math.floor((window.innerWidth - 300) / 7)))
    : gridPeriod === 'month'
      ? Math.min(96, Math.max(48, Math.floor((window.innerWidth - 300) / 31)))
      : 36;
  return Math.min(420, Math.max(68, spanColumns * columnWidth - 8));
}
function normalizeActivityStatusFilter(value, legacyConfirmedOnly = false) {
  const filter = String(value || '').toLowerCase();
  if (filter === 'confirmed' || filter === 'cancelled' || filter === 'tentative' || filter === 'all') return filter;
  return legacyConfirmedOnly ? 'confirmed' : 'all';
}
function setActivityStatusFilter(value) {
  appSettings.activityStatusFilter = normalizeActivityStatusFilter(value);
  appSettings.showOnlyConfirmedActivities = appSettings.activityStatusFilter === 'confirmed';
  persistSettings();
  renderPage();
  if (appSettings.jumpToTodayOnGridChange !== false && appSettings.activityStatusFilter !== 'all') {
    setTimeout(jumpToFirstVisibleActivity, 120);
  }
}
function toggleShowOnlyConfirmedActivities(checked) {
  setActivityStatusFilter(checked === true ? 'confirmed' : 'all');
}
function setGridViewMode(mode) {
  gridViewMode = normalizeGridViewMode(mode);
  saveGridPreferences();
  renderPage();
}
function setScheduleSectionFilter(value) {
  scheduleSectionFilter = String(value || '');
  hiddenEmployees = new Set([...hiddenEmployees].filter(id => sortedEmployees().some(employee => employee.id === id)));
  saveGridPreferences();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function toggleScheduleEmployeeHighlight(employeeId) {
  highlightedScheduleEmployeeId = highlightedScheduleEmployeeId === Number(employeeId) ? null : Number(employeeId);
  document.querySelectorAll('.schedule-employee-row, .duty-employee-row').forEach(row => {
    const highlighted = Number(row.dataset.employeeId) === highlightedScheduleEmployeeId;
    row.classList.toggle('employee-row-highlight', highlighted);
    const name = row.querySelector('.emp-name, .duty-employee-name');
    if (name) name.setAttribute('aria-pressed', String(highlighted));
  });
}
function toggleGridSection(section) {
  if (!Object.prototype.hasOwnProperty.call(collapsedGridSections, section)) return;
  collapsedGridSections[section] = !collapsedGridSections[section];
  saveGridPreferences();
  renderGridBody(scheduleDays(), todayStr());
  if (appSettings.jumpToTodayOnGridChange !== false) setTimeout(scrollToToday, 60);
}
function jumpToFirstVisibleActivity() {
  const cell = [...document.querySelectorAll('td.activity-select-cell[data-row-key^="act-"][data-date]')]
    .find(candidate => candidate.querySelector('.act-bar'));
  if (!cell) {
    const filter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
    if (filter === 'all' || pastActivitiesExpanded) return;
    const today = todayStr();
    const { start, end } = scheduleRange();
    const yearActs = activities.filter(activity => activity.startDate <= end && activity.endDate >= start);
    const pastMatches = yearActs
      .filter(activity => activityStatus(activity) === filter && activity.endDate < today)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || left.startDate.localeCompare(right.startDate));
    const latestPast = pastMatches.at(-1);
    if (!latestPast) return;
    pastActivitiesExpanded = true;
    renderPage();
    setTimeout(() => jumpToActivity(latestPast.id), 120);
    return;
  }
  const match = String(cell.dataset.rowKey || '').match(/^act-(\d+)$/);
  if (!match) return;
  scrollToActivityCell(Number(match[1]), cell.dataset.date);
}

function renderGrid() {
  if (scheduleSubview === 'meetings') {
    renderMeetingsView();
    return;
  }
  const scheduleDateJump = document.getElementById('schedule-date-jump-input');
  if (scheduleDateJump) scheduleDateJump.value = todayStr();
  const range = scheduleRange();
  const activeScope = scheduleScopeParts();
  if (activeScope.level && !(activeScope.level === 'department'
    ? employees.some(employee => String(employee.department || '').trim() === activeScope.value)
    : employees.some(employee => employeeSection(employee) === activeScope.value))) {
    scheduleSectionFilter = '';
    saveGridPreferences();
  }
  const days = range.days;
  const dayColumnWidth = gridPeriod === 'week'
    ? Math.min(180, Math.max(72, Math.floor((window.innerWidth - 300) / Math.max(1, days.length))))
    : gridPeriod === 'month'
      ? Math.min(96, Math.max(48, Math.floor((window.innerWidth - 300) / Math.max(1, days.length))))
      : 36;
  const today = todayStr();
  const scheduleSections = [...new Set(employees.map(employeeSection).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const scheduleDepartments = [...new Set(employees.map(employee => String(employee.department || (employeeSection(employee) ? 'Independent sections' : '')).trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));

  let monthCells = '', weekCells = '', dayCells = '';
  let mLabel = '', mCount = 0, mIndex = 0;
  const flushMonth = () => { if (mCount) monthCells += `<th class="gh-month${mIndex % 2 ? ' period-alt' : ''}" colspan="${mCount}" style="top:0;height:${gridPeriod === 'year' ? 25 : 0}px;padding:${gridPeriod === 'year' ? '2px 0' : '0'};border:0">${mLabel}</th>`; };
  let wLabel = -1, wCount = 0;
  const flushWeek = () => { if (wCount) weekCells += `<th class="gh-week${wLabel % 2 === 0 ? ' period-alt' : ''}" colspan="${wCount}" style="top:${gridPeriod === 'year' ? 25 : 0}px;height:${gridPeriod === 'year' ? 16 : 0}px;padding:${gridPeriod === 'year' ? '1px 0' : '0'};border:0;${gridPeriod === 'year' ? '' : 'visibility:hidden'}">W${wLabel}</th>`; };
  for (const d of days) {
    const lbl = d.toLocaleDateString('en-US', { month: 'short' });
    if (lbl !== mLabel) { flushMonth(); mLabel = lbl; mIndex = d.getMonth(); mCount = 0; }
    mCount++;
    const wk = isoWeek(d);
    if (wk !== wLabel) { flushWeek(); wLabel = wk; wCount = 0; }
    wCount++;
    const ds = fmt(d);
    const holiday = displayedHolidayFor(ds);
    const importantDatesForDay = [scheduleDayHeaderImportantDate(ds)].filter(Boolean);
    const holidayIntensity = holiday?.isSpecialDay ? '41%' : '16%';
    const holidayStyle = holiday ? `background:color-mix(in srgb,${holiday.color || '#ef4444'} ${holidayIntensity},var(--surface)) !important;color:${holiday.color || '#ef4444'} !important;${isWknd(d) ? 'filter:brightness(.86);' : ''}` : '';
    dayCells += `<th class="gh-day${isWknd(d) ? ' weekend' : ''}${ds === today ? ' today-col' : ''}${holiday ? ' holiday-col' : ''}${importantDatesForDay.length ? ' important-date-head' : ''}" data-date="${ds}" title="${[holiday?.name, ...importantDatesForDay.map(item => item.name)].filter(Boolean).map(esc).join(' · ') || 'Click to add a special day'}" style="--grid-day-width:${dayColumnWidth}px;${importantDatesForDay[0] ? `--important-date-color:${esc(importantDatesForDay[0].color) };` : ''}${holidayStyle}${planningHorizonStyle(ds)}${planningHorizonHeaderStyle(ds)}top:${gridPeriod === 'year' ? 41 : 0}px" onclick="openSpecialDayForDate('${ds}')"><span class="dow">${'SMTWTFS'[d.getDay()]}</span>${d.getDate()}</th>`;
  }
  flushMonth(); flushWeek();
  const topbarActivityFilter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  const topbarYearActivities = activities.filter(activity => activity.startDate <= range.end && activity.endDate >= range.start && activityVisibleForScheduleSection(activity));
  const topbarFilteredActivities = topbarActivityFilter === 'all'
    ? topbarYearActivities
    : topbarYearActivities.filter(activity => activityStatus(activity) === topbarActivityFilter);
  const topbarPastActivities = topbarFilteredActivities.filter(activity => activity.endDate < today);
  const toolbarActivityWindow = scheduleSubview === 'activities' ? scheduleActivityWindow() : null;
  const toolbarPaginateActivities = gridViewMode !== 'timeline' && toolbarActivityWindow?.candidates.length > toolbarActivityWindow.pageSize;
  const scheduleHeaderHeight = gridPeriod === 'year' ? 25 + 16 + 28 : 28;
  document.getElementById('content').innerHTML = cleanHtml(`
    <div id="grid-wrap" class="schedule-period-${gridPeriod}" style="min-height:0;--grid-day-width:${dayColumnWidth}px;--schedule-header-height:${scheduleHeaderHeight}px">
      <div class="grid-topbar">
        <div>
          <div class="page-title organisation-name-header">${esc(appSettings.appName || 'Organisation')}</div>
          ${selectedPersonnelIds.size ? `<button class="btn" type="button" onclick="openBulkPersonnelEdit()">Edit ${selectedPersonnelIds.size} selected</button><button class="btn" type="button" onclick="selectedPersonnelIds.clear();renderEmployees()">Clear selection</button>` : ''}
          <div class="atlas-full-name">ATLAS - Adaptive Timeline, Load &amp; Allocation System</div>
          <div class="schedule-subview-toolbar"><div class="schedule-subview-switch" role="group" aria-label="Schedule content">
            <button type="button" class="${scheduleSubview === 'activities' ? 'active' : ''}" aria-pressed="${scheduleSubview === 'activities'}" onclick="setScheduleSubview('activities')">Activities</button>
            <button type="button" class="${scheduleSubview === 'meetings' ? 'active' : ''}" aria-pressed="${scheduleSubview === 'meetings'}" onclick="setScheduleSubview('meetings')">Meetings</button>
          </div>${scheduleSubview === 'activities' ? `<button id="change-log-preview-toggle" type="button" class="btn btn-sm change-log-open-button" aria-expanded="${changeLogPreviewOpen}" onclick="toggleChangeLogPreview()">${changeLogPreviewOpen ? 'Hide recent changes' : 'Recent changes'}</button>${toolbarPaginateActivities ? `<span class="schedule-section-controls schedule-topbar-activity-controls"><button class="icon-btn" title="Show earlier activities" aria-label="Show earlier activities" ${activityPageOffset === 0 ? 'disabled' : ''} onclick="changeActivityPage(-1)">${svgIcon('chevronUp')}</button><button class="icon-btn" title="Show later activities" aria-label="Show later activities" ${activityPageOffset >= toolbarActivityWindow.maxOffset ? 'disabled' : ''} onclick="changeActivityPage(1)">${svgIcon('chevronDown')}</button></span>` : ''}          <button class="btn btn-sm schedule-team-report-button" type="button" title="Team Work Schedule" aria-label="Team Work Schedule" onclick="openTeamScheduleReport()">${svgIcon('teamSchedule')}<span>Team Work Schedule</span></button>` : ''}</div>
        </div>
        <div class="flex items-center gap-2 schedule-topbar-controls">
          <button class="btn btn-sm" onclick="goToday()">Today</button>
          <button class="btn btn-sm schedule-date-jump-button" type="button" title="Jump to a specific date" onclick="openScheduleDatePicker()"><span>Jump…</span>${svgIcon('teamSchedule')}<input id="schedule-date-jump-input" class="schedule-date-jump-input" type="date" value="${todayStr()}" onchange="jumpToScheduleDate(this.value)" aria-label="Jump to date" tabindex="-1"></button>
          <select class="plain-select" style="height:32px;padding:5px 7px;width:76px" onchange="applyAppZoom(this.value)" aria-label="Application zoom" title="Local application zoom">
            ${[80,90,100,110,125,150,175].map(value => `<option value="${value}" ${appZoom === value ? 'selected' : ''}>${value}%</option>`).join('')}
          </select>
          ${scheduleSubview === 'activities' ? `<select class="plain-select" style="height:32px;padding:5px 9px" onchange="setGridViewMode(this.value)" aria-label="View schedule layout" title="Choose which schedule sections to display">
            <option value="all" ${gridViewMode === 'all' ? 'selected' : ''}>View: All</option>
            <option value="timeline" ${gridViewMode === 'timeline' ? 'selected' : ''}>View: Timeline only</option>
            <option value="employees" ${gridViewMode === 'employees' ? 'selected' : ''}>View: Employees only</option>
          </select>` : ''}
          ${scheduleSubview === 'activities' ? `<select class="plain-select" style="height:32px;padding:5px 9px;max-width:200px" onchange="setScheduleSectionFilter(this.value)" aria-label="Show department or section" title="Filter personnel and activities by explicit organizational scope">
            <option value="">Show: All</option>
            <optgroup label="Departments">${scheduleDepartments.map(department => { const value = scheduleScopeValue('department', department); return `<option value="${esc(value)}" ${scheduleSectionFilter === value ? 'selected' : ''}>${esc(department)} (Department)</option>`; }).join('')}</optgroup>
            <optgroup label="Sections">${scheduleSections.map(section => { const value = scheduleScopeValue('section', section); return `<option value="${esc(value)}" ${scheduleSectionFilter === value || (!isScheduleScopeValue(scheduleSectionFilter) && scheduleSectionFilter === section) ? 'selected' : ''}>${esc(section)} (Section)</option>`; }).join('')}</optgroup>
          </select>` : ''}
          ${scheduleSubview === 'activities' ? `<div class="flex items-center gap-1" role="group" aria-label="Schedule period">
            ${['week', 'month', 'year'].map(period => `<button class="btn btn-sm${gridPeriod === period ? ' btn-primary' : ''}" onclick="setGridPeriod('${period}')">${period[0].toUpperCase()}${period.slice(1)}</button>`).join('')}
          </div>
          <div class="year-nav" aria-label="Schedule period navigation">
            <button class="btn btn-icon" onclick="changeGridPeriod(-1)" aria-label="Previous period">${svgIcon('chevronLeft')}</button>
            <span class="year-label">${esc(range.label)}</span>
            <button class="btn btn-icon" onclick="changeGridPeriod(1)" aria-label="Next period">${svgIcon('chevronRight')}</button>
          </div>` : ''}
          ${renderSecurityLabel('security-label-inline')}
          ${hiddenEmployees.size ? `<button class="btn btn-sm" onclick="showAllEmployees()">Show all employees</button>` : ''}

          <!-- Holiday modal -->
          <div class="modal-bg" id="holiday-modal">
            <div class="modal" style="width:520px">
              <h3 id="holiday-modal-title">Add Holiday</h3>
              <p class="modal-desc">Highlight a holiday or calendar period in the grid. Capacity is only reduced when selected.</p>
              <div class="form-row"><label>Name *</label><input id="hf-name" placeholder="Summer vacation period"></div>
              <div class="form-row-2">
                <div class="form-row" style="margin:0"><label>From *</label><input id="hf-start" type="date"></div>
                <div class="form-row" style="margin:0"><label>To *</label><input id="hf-end" type="date"></div>
              </div>
              <label style="display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;margin-top:12px"><input id="hf-nonworking" type="checkbox"> Subtract from normal capacity</label>
              <div class="form-row" style="margin-top:12px"><label>Color</label><div class="swatches" id="hf-swatches"></div></div>
              <div class="modal-actions">
                <button class="btn btn-danger" id="hf-delete-btn" style="margin-right:auto;display:none" onclick="deleteHolidayFromModal()">Delete</button>
                <button class="btn" onclick="closeModal('holiday-modal')">Cancel</button>
                <button class="btn btn-primary" onclick="saveHolidayFromModal()">Save</button>
              </div>
            </div>
          </div>

          <!-- Team work schedule report modal -->
          <div class="modal-bg" id="team-report-modal">
            <div class="modal" style="width:min(1100px, calc(100vw - 32px));max-height:92vh;display:flex;flex-direction:column">
              <div class="flex items-center justify-between" style="gap:12px">
                <h3 style="margin:0">Team Work Schedule</h3>
                <button class="icon-btn" title="Close" onclick="closeModal('team-report-modal')">&times;</button>
              </div>
              <div class="form-row-2" style="margin-top:14px">
                <div class="form-row" style="margin:0"><label>From</label><input id="team-report-start" type="date"></div>
                <div class="form-row" style="margin:0"><label>To</label><input id="team-report-end" type="date"></div>
              </div>
              <div id="team-report-content" style="overflow:auto;margin-top:14px"></div>
              <div class="modal-actions">
                <button class="btn" onclick="renderTeamScheduleReport()">Update report</button>
                <button class="btn btn-primary" onclick="printTeamScheduleReport()">Print / Save PDF</button>
              </div>
            </div>
          </div>

          <!-- Activity schedule report modal -->
          <div class="modal-bg" id="activity-schedule-modal">
            <div class="modal" style="width:min(1100px, calc(100vw - 32px));max-height:92vh;display:flex;flex-direction:column">
              <div class="flex items-center justify-between" style="gap:12px">
                <h3 style="margin:0">Activity Schedule</h3>
                <button class="icon-btn" title="Close" onclick="closeModal('activity-schedule-modal')">&times;</button>
              </div>
              <div class="form-row-2" style="margin-top:14px">
                <div class="form-row" style="margin:0"><label>From</label><input id="as-start" type="date"></div>
                <div class="form-row" style="margin:0"><label>To</label><input id="as-end" type="date"></div>
              </div>
              <div class="flex items-center" style="gap:16px;margin-top:4px">
                <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;margin:0"><input id="as-filter-tentative" type="checkbox" checked> Planned</label>
                <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;margin:0"><input id="as-filter-confirmed" type="checkbox" checked> Confirmed</label>
                <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;margin:0"><input id="as-filter-cancelled" type="checkbox" checked> Cancelled</label>
              </div>
              <div id="activity-schedule-content" style="overflow:auto;margin-top:14px"></div>
              <div class="modal-actions">
                <button class="btn" onclick="renderActivityScheduleReport()">Update report</button>
                <button class="btn btn-primary" onclick="printActivityScheduleReport()">Print / Save PDF</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${scheduleSubview === 'activities' ? `<section id="change-log-panel" class="change-log-panel card"${changeLogPreviewOpen ? '' : ' hidden'}></section>` : ''}
      <div id="grid-scroll" style="position:relative;min-height:0;overflow:auto" onwheel="handleActivityListWheel(event)" onscroll="syncActivitiesToHorizontalViewport(event)">
        <div id="employee-picker" style="display:none"></div>
        <table class="gtable">
          <thead>
            <tr><th class="gh-emp sticky-left" rowspan="3" style="width:240px;min-width:240px;top:0">
              <div class="schedule-corner-header">
                <div class="schedule-corner-title-row">
                  <span class="schedule-corner-title">Activities</span>
                </div>
                <div class="schedule-corner-controls">
                  <button class="icon-btn activity-past-toggle${pastActivitiesExpanded ? ' active' : ''}" type="button" style="${pastActivitiesExpanded ? 'background:var(--accent-blue);color:#fff;box-shadow:0 0 0 1px color-mix(in srgb,var(--accent-blue) 80%,#000)' : ''}" title="${topbarPastActivities.length ? (pastActivitiesExpanded ? 'Hide past activities' : `Show past activities (${topbarPastActivities.length})`) : 'No past activities in this period'}" aria-label="${pastActivitiesExpanded ? 'Hide past activities' : 'Show past activities'}" aria-pressed="${pastActivitiesExpanded}" ${topbarPastActivities.length ? '' : 'disabled'} onclick="togglePastActivities()">${svgIcon('history')}</button>
                  <label class="schedule-compact-filter" title="Filter activities"><span>Show:</span><span class="schedule-filter-value">${topbarActivityFilter === 'tentative' ? 'Planned' : topbarActivityFilter === 'confirmed' ? 'Confirmed' : topbarActivityFilter === 'cancelled' ? 'Cancelled' : 'All'}</span><select id="activity-status-filter" class="plain-select" onchange="setActivityStatusFilter(this.value)" aria-label="Show activities"><option value="all" ${topbarActivityFilter === 'all' ? 'selected' : ''}>All</option><option value="tentative" ${topbarActivityFilter === 'tentative' ? 'selected' : ''}>Planned</option><option value="confirmed" ${topbarActivityFilter === 'confirmed' ? 'selected' : ''}>Confirmed</option><option value="cancelled" ${topbarActivityFilter === 'cancelled' ? 'selected' : ''}>Cancelled</option></select></label>
                  <button class="btn btn-sm schedule-select-button" type="button" onclick="openEmployeePicker(this)">Select...</button>
                </div>
              </div>
            </th>${monthCells}</tr>
            <tr>${weekCells}</tr>
            <tr>${dayCells}</tr>
          </thead>
          <tbody id="gtbody"></tbody>
        </table>
      </div>
      <div id="holiday-add-popover" class="holiday-add-popover">
        <button class="holiday-add-option" type="button" onclick="openHolidayAddAction('add')">Add holiday period</button>
        <button class="holiday-add-option" type="button" onclick="openHolidayAddAction('import')">Import .ics holidays</button>
      </div>
      <div style="padding:6px 24px;border-top:1px solid var(--border);flex-shrink:0;display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:11px;color:var(--muted)">
        <span style="font-weight:600">Legend:</span>
        ${statuses.map(s => `<span class="flex items-center" style="gap:4px"><span class="badge-status" style="${statusStyle(s.color)};padding:0 6px;font-size:10px">${esc(s.abbr)}</span> ${esc(s.label)}</span>`).join('')}
        <span class="flex items-center" style="gap:4px">${svgIcon('sun')} Day shift</span>
        <span class="flex items-center" style="gap:4px">${svgIcon('evening')} Mid-day / Evening shift</span>
        <span class="flex items-center" style="gap:4px">${shiftChangeIcon('Night shift change')} Night shift</span>
      </div>
    </div>`);
  renderGridBody(days, today);
  reapplyChangeLogCellHighlight();
  renderChangeLogPreview();
  if (appSettings.jumpToTodayOnGridChange !== false) setTimeout(scrollToToday, 60);
}

function renderGridBody(days, today) {
  const tbody = document.getElementById('gtbody');
  if (!tbody) return;
  const gridScroll = document.getElementById('grid-scroll');
  const previousScrollTop = gridScroll?.scrollTop || 0;
  const previousScrollLeft = gridScroll?.scrollLeft || 0;
  const range = scheduleRange();
  let html = '';
  const showTimelineSections = gridViewMode !== 'employees';
  const showEmployeeSection = gridViewMode !== 'timeline';
  const yearActs = activities.filter(a => a.startDate <= range.end && a.endDate >= range.start && activityVisibleForScheduleSection(a));
  const activityFilter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  const statusFilteredYearActs = activityFilter === 'all'
    ? yearActs
    : yearActs.filter(a => activityStatus(a) === activityFilter);
  const filteredYearActs = statusFilteredYearActs.filter(activity => pastActivitiesExpanded || activity.endDate >= today);
  const currentActs = filteredYearActs.filter(a => a.endDate >= today);
  const pastActs = filteredYearActs.filter(a => a.endDate < today);
  const activityWindow = scheduleActivityWindow();
  const allVisibleActivities = activityWindow.candidates;
  const visibleActivities = activityWindow.visible;
  const plannerYearStart = `${gridYear}-01-01`;
  const plannerYearEnd = `${gridYear}-12-31`;
  const plannerYearActs = activities.filter(activity => activity.startDate <= plannerYearEnd && activity.endDate >= plannerYearStart && activityVisibleForScheduleSection(activity)
    && (pastActivitiesExpanded || activity.endDate >= today));
  const totalFilteredActivities = activityFilter === 'all'
    ? plannerYearActs
    : plannerYearActs.filter(activity => activityStatus(activity) === activityFilter);
  const activityHeadingText = gridPeriod === 'year'
    ? `${setScheduleActivityCount()}`
    : `${setScheduleActivityCount()} total · ${filteredYearActs.length} shown`;
  const hasAnyActivities = (currentActs.length + pastActs.length) > 0;

  // ── Activities section ────────────────────────────────────────
  if (showTimelineSections) {
    const pageEnd = Math.min(activityPageOffset + activityWindow.pageSize, allVisibleActivities.length);
    const paginateActivities = gridViewMode !== 'timeline' && allVisibleActivities.length > activityWindow.pageSize;
    html += `<tr class="sect-row schedule-activities-header-row"><td class="sticky-left schedule-activities-header" style="z-index:60">
        <span class="schedule-section-header">
          <span class="flex items-center" style="gap:5px;font-size:10px"><button class="icon-btn" title="${collapsedGridSections.activities ? 'Expand activities' : 'Collapse activities'}" aria-label="${collapsedGridSections.activities ? 'Expand activities section' : 'Collapse activities section'}" aria-expanded="${collapsedGridSections.activities ? 'false' : 'true'}" onclick="toggleGridSection('activities')">${svgIcon(collapsedGridSections.activities ? 'chevronRight' : 'chevronDown')}</button>Activities <span class="schedule-activity-count">(${activityHeadingText})</span></span>
          <span class="schedule-section-controls" style="gap:6px">
            ${paginateActivities ? `<button class="icon-btn" title="Show earlier activities" aria-label="Show earlier activities" ${activityPageOffset === 0 ? 'disabled' : ''} onclick="changeActivityPage(-1)">${svgIcon('chevronUp')}</button>
            <button class="icon-btn" title="Show later activities" aria-label="Show later activities" ${pageEnd >= allVisibleActivities.length ? 'disabled' : ''} onclick="changeActivityPage(1)">${svgIcon('chevronDown')}</button>` : ''}
            <button class="icon-btn" title="Team Work Schedule" aria-label="Team Work Schedule" onclick="openTeamScheduleReport()">${svgIcon('teamSchedule')}</button>
            <button class="icon-btn" title="Activity Schedule" aria-label="Activity Schedule" onclick="openActivityScheduleReport()">${svgIcon('report')}</button>
            <button class="icon-btn" title="Add activity" aria-label="Add activity" onclick="openActModal()">${svgIcon('plus')}</button>
          </span>
        </span>
      </td><td colspan="${days.length}"></td></tr>`;

    if (collapsedGridSections.activities) {
      html += `<tr><td class="gempl sticky-left" style="font-size:12px;color:var(--muted);height:30px">Activities collapsed.</td><td colspan="${days.length}"></td></tr>`;
    } else if (!hasAnyActivities) {
      const emptyActivityText = activityFilter === 'tentative' ? 'No planned activities to show.' : (activityFilter === 'confirmed' ? 'No confirmed activities to show.' : (activityFilter === 'cancelled' ? 'No cancelled activities to show.' : 'No activities yet. Use the add activity button to create one.'));
      html += `<tr><td class="gempl sticky-left" style="font-size:12px;color:var(--muted);height:30px">${emptyActivityText}</td>${days.map(d => { const ds = fmt(d); return `<td class="gday${isWknd(d) ? ' weekend' : ''}${displayedHolidayFor(ds) ? ' holiday-col' : ''}" style="--holiday-color:${displayedHolidayFor(ds)?.color || '#ef4444'};${planningHorizonStyle(ds)}"></td>`; }).join('')}</tr>`;
    }
  }
  const renderActRow = (act, dim) => {
    const attendCount = act.participants.length;
    const lifecycle = activityStatusMeta(act);
    const typeMeta = activityTypeMeta(act);
    const activityColor = activityDisplayColor(act);
    const lifecycleBadge = lifecycle.status === 'confirmed' ? '' : `<span class="act-lifecycle ${lifecycle.className}">${lifecycle.label}</span>`;
    const barBackground = lifecycle.status === 'tentative'
      ? `repeating-linear-gradient(135deg,color-mix(in srgb,${activityColor} 38%,transparent) 0 5px,color-mix(in srgb,${activityColor} 12%,transparent) 5px 10px)`
      : activityColor;
    const barOpacity = lifecycle.status === 'tentative' ? '.9' : (dim && lifecycle.status !== 'cancelled' ? '.16' : '.28');
    let row = `<tr class="activity-grid-row"><td class="gempl sticky-left" style="${dim ? 'opacity:.65;' : ''}cursor:pointer" onclick="openActModal(${act.id})" title="${esc(act.name)}${typeMeta ? ` · ${esc(typeMeta.label)}` : ''}\nClick to edit">
      <div class="act-cell-name">
        <span class="flex items-center gap-2" style="min-width:0">
          <span class="act-dot" style="background:${activityColor}"></span>
          <span class="act-name" role="button" tabindex="0" title="Jump to ${esc(act.name)}" onclick="event.stopPropagation();jumpToActivity(${act.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();jumpToActivity(${act.id})}"${lifecycle.status === 'cancelled' ? ' style="text-decoration:line-through;text-decoration-color:var(--destructive);text-decoration-thickness:2px;"' : ''}>${esc(activityDisplayName(act))}</span>
          ${act.abbreviation ? `<span style="font-size:10px;font-weight:700;color:${activityColor};flex-shrink:0">[${esc(act.abbreviation)}]</span>` : ''}
          ${lifecycleBadge}
        </span>
        <span class="act-cell-actions">
          ${lifecycle.status !== 'cancelled' ? `<button class="icon-btn" title="${lifecycle.status === 'tentative' ? 'Create draft work schedule' : 'Work Schedule'}" onclick="event.stopPropagation();openActivityReport(${act.id})">${svgIcon('report')}</button>` : ''}
          <button class="icon-btn" title="Edit" onclick="event.stopPropagation();openActModal(${act.id})">${svgIcon('edit')}</button>
          <button class="icon-btn danger" title="Delete" onclick="event.stopPropagation();confirmDelete('activity',${act.id})">${svgIcon('trash')}</button>
        </span>
      </div>
      <div class="act-dates muted">${fmtShort(act.startDate)} – ${fmtShort(act.endDate)} · ${attendCount} attending</div>
    </td>`;
    const visibleStart = act.startDate < range.start ? range.start : act.startDate;
    const visibleEnd = act.endDate > range.end ? range.end : act.endDate;
    const startIdx = days.findIndex(day => fmt(day) === visibleStart);
    const endIdx = days.findIndex(day => fmt(day) === visibleEnd);
    const labelWidth = gridSpanLabelWidth(startIdx, endIdx);
    for (const d of days) {
      const ds = fmt(d), inR = ds >= act.startDate && ds <= act.endDate;
      const specialDay = displayedSpecialDayFor(ds);
      const calendarHoliday = displayedHolidayFor(ds);
      const importantDatesForDay = [scheduleDayHeaderImportantDate(ds)].filter(Boolean);
      const specialDayStyle = specialDay ? `background:color-mix(in srgb,${specialDay.color || '#ef4444'} 41%,var(--surface)) !important;` : '';
      const isS = ds === visibleStart, isE = ds === visibleEnd;
      if (inR) {
        const brl = isS ? '4px 0 0 4px' : '0', brr = isE ? '0 4px 4px 0' : '0';
        row += `<td class="gday act-bar-cell activity-select-cell${isWknd(d) ? ' weekend' : ''}${ds === today ? ' today-col' : ''}${calendarHoliday ? ' holiday-col' : ''}${importantDatesForDay.length ? ' important-date-activity-cell' : ''}${isS ? ' span-label-cell' : ''}" data-row-key="act-${act.id}" data-date="${ds}" title="${importantDatesForDay.map(item => esc(item.name)).join(' · ')}" style="--holiday-color:${calendarHoliday?.color || '#ef4444'};${importantDatesForDay[0] ? `--important-date-color:${esc(importantDatesForDay[0].color)};` : ''}height:28px;${specialDayStyle}${planningHorizonStyle(ds)}" onpointerdown="startActivityRangeSelection(event,'act-${act.id}','${ds}')" onclick="handleActivityCellClick(event,${act.id})" title="${esc(act.name)}${typeMeta ? ` · ${esc(typeMeta.label)}` : ''} · ${fmtMed(act.startDate)} – ${fmtMed(act.endDate)}${act.notes ? '\n' + esc(act.notes) : ''}\nAttending: ${act.participants.map(p => empById(p.id)?.name).filter(Boolean).map(esc).join(', ') || '—'}\nClick to edit">
          <div class="act-bar${lifecycle.status === 'cancelled' ? ' cancelled-bar' : ''}" style="position:absolute;top:4px;bottom:4px;left:${isS ? '3px' : '0'};right:${isE ? '3px' : '0'};background:${barBackground};opacity:${barOpacity};border-radius:${brl} ${brr}"></div>
          ${isS ? `<span class="grid-span-label${lifecycle.status === 'cancelled' ? ' cancelled-label' : ''}" title="${esc(act.name)}" style="color:${activityDisplayColor(act)};width:${labelWidth}px;${dim && lifecycle.status !== 'cancelled' ? 'opacity:.6' : ''}">${esc(activityDisplayName(act))}${lifecycle.status === 'confirmed' ? '' : (lifecycle.status === 'cancelled' ? `<span class="grid-span-status cancelled">${lifecycle.label}</span>` : ` · ${lifecycle.label}`)}</span>` : ''}
        </td>`;
      } else {
        row += `<td class="gday activity-select-cell${isWknd(d) ? ' weekend' : ''}${ds === today ? ' today-col' : ''}${calendarHoliday ? ' holiday-col' : ''}${importantDatesForDay.length ? ' important-date-activity-cell' : ''}" data-row-key="act-${act.id}" data-date="${ds}" title="${importantDatesForDay.map(item => esc(item.name)).join(' · ')}" style="--holiday-color:${calendarHoliday?.color || '#ef4444'};${importantDatesForDay[0] ? `--important-date-color:${esc(importantDatesForDay[0].color)};` : ''}height:28px;${specialDayStyle}${planningHorizonStyle(ds)}" onpointerdown="startActivityRangeSelection(event,'act-${act.id}','${ds}')" onclick="handleActivityCellClick(event,${act.id})"></td>`;
      }
    }
    return row + '</tr>';
  };
  if (showTimelineSections && !collapsedGridSections.activities && hasAnyActivities) {
    visibleActivities.forEach(act => { html += renderActRow(act, act.endDate < today); });
  }

  const yearHolidays = holidayPeriodsForRange(range.start, range.end);
  const currentHolidays = yearHolidays.filter(holiday => holiday.endDate >= today);
  const pastHolidays = yearHolidays.filter(holiday => holiday.endDate < today);
  if (showTimelineSections) {
    html += `<tr class="sect-row"><td class="sticky-left" style="z-index:21">
          <span class="flex items-center justify-between"><span class="flex items-center" style="gap:6px">Holidays</span>
          <span class="flex items-center" style="gap:6px"><button type="button" class="filter-chip schedule-visibility-btn${showHolidays ? ' active' : ''}" onclick="showHolidays=!showHolidays;renderPage()">${showHolidays ? 'Hide' : 'Show'}</button><span class="icon-btn" style="visibility:hidden" aria-hidden="true">${svgIcon('report')}</span><span class="holiday-add-menu" id="holiday-add-menu"><button class="icon-btn" type="button" title="Add holiday options" aria-label="Add holiday options" onclick="toggleHolidayAddMenu(event)">${svgIcon('plus')}</button></span>
          </span>
        </span></td><td colspan="${days.length}"></td></tr>`;
  }
  if (showTimelineSections && collapsedGridSections.holidays) {
    html += `<tr><td class="gempl sticky-left" style="font-size:12px;color:var(--muted);height:30px">Holidays collapsed.</td><td colspan="${days.length}"></td></tr>`;
  } else if (showTimelineSections && !showHolidays) {
    html += `<tr><td class="gempl sticky-left" style="font-size:12px;color:var(--muted);height:30px">Holidays hidden.</td><td colspan="${days.length}"></td></tr>`;
  } else if (showTimelineSections && !currentHolidays.length && !pastHolidays.length) {
    html += `<tr><td class="gempl sticky-left" style="font-size:12px;color:var(--muted);height:30px">No holiday periods added. Drag across dates to add one.</td>${days.map(d => `<td class="gday holiday-select-cell${isWknd(d) ? ' weekend' : ''}" data-date="${fmt(d)}" style="${planningHorizonStyle(fmt(d))}" onpointerdown="startHolidayRangeSelection(event,'${fmt(d)}')"></td>`).join('')}</tr>`;
  } else if (showTimelineSections) {
    const renderHolidayRow = holiday => {
      const start = holiday.startDate, end = holiday.endDate;
      const color = holiday.color || '#ef4444';
      const visibleStart = start < range.start ? range.start : start;
      const visibleEnd = end > range.end ? range.end : end;
      const startIndex = days.findIndex(day => fmt(day) === visibleStart);
      const endIndex = days.findIndex(day => fmt(day) === visibleEnd);
      const labelWidth = gridSpanLabelWidth(startIndex, endIndex);
      html += `<tr><td class="gempl sticky-left" style="cursor:pointer" onclick="openHolidayModal(${holiday.sourceIndexes[0]},[${holiday.sourceIndexes.join(',')}])" title="Edit ${esc(holiday.name || 'Holiday')}"><div class="act-cell-name"><span class="act-name" style="color:${color}">${esc(holiday.name || 'Holiday')}</span><span class="act-cell-actions"><button class="icon-btn" title="Edit" onclick="event.stopPropagation();openHolidayModal(${holiday.sourceIndexes[0]},[${holiday.sourceIndexes.join(',')}])">${svgIcon('edit')}</button></span></div><div class="act-dates muted">${fmtShort(start)} – ${fmtShort(end)}${holiday.nonWorking ? ' · non-working' : ' · highlight only'}</div></td>`;
      days.forEach(day => {
        const ds = fmt(day), active = ds >= start && ds <= end;
        const isStart = ds === visibleStart;
        html += `<td class="gday holiday-select-cell${isWknd(day) ? ' weekend' : ''}${ds === today ? ' today-col' : ''}${active ? ' holiday-col' : ''}${isStart ? ' span-label-cell' : ''}" data-date="${ds}" style="${active ? `--holiday-color:${color};background:${color}28 !important;color:${color};border-color:${color}55;${isWknd(day) ? 'filter:brightness(.86);' : ''}` : ''}${planningHorizonStyle(ds)}" onpointerdown="startHolidayRangeSelection(event,'${ds}')" title="${active ? esc(holiday.name || 'Holiday') : 'Drag to add a holiday period'}">${isStart ? `<span class="grid-span-label" style="width:${labelWidth}px;color:${color}">${esc(holiday.name || 'Holiday')}</span>` : ''}</td>`;
      });
      html += '</tr>';
    };
    currentHolidays.forEach(renderHolidayRow);
    if (pastHolidays.length) {
      html += `<tr><td class="gempl sticky-left" style="background:color-mix(in srgb,var(--muted-bg) 60%,transparent)"><button class="icon-btn" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.03em" onclick="pastHolidaysExpanded=!pastHolidaysExpanded;renderPage()">${svgIcon(pastHolidaysExpanded ? 'chevronLeft' : 'chevronRight')} Past holidays (${pastHolidays.length})</button></td><td colspan="${days.length}" style="background:color-mix(in srgb,var(--muted-bg) 40%,transparent)"></td></tr>`;
      if (pastHolidaysExpanded) pastHolidays.forEach(renderHolidayRow);
    }
  }

  // ── Employee section ──────────────────────────────────────────
  if (showEmployeeSection) {
    html += `<tr class="sect-row"><td class="sticky-left" style="z-index:21"><span class="flex items-center" style="gap:6px"><button class="icon-btn" title="${collapsedGridSections.employees ? 'Expand employees' : 'Collapse employees'}" aria-label="${collapsedGridSections.employees ? 'Expand employees section' : 'Collapse employees section'}" aria-expanded="${collapsedGridSections.employees ? 'false' : 'true'}" onclick="toggleGridSection('employees')">${svgIcon(collapsedGridSections.employees ? 'chevronRight' : 'chevronDown')}</button>Employees</span></td><td colspan="${days.length}"></td></tr>`;
    if (collapsedGridSections.employees) {
      html += `<tr><td class="gempl sticky-left" style="font-size:12px;color:var(--muted);height:30px">Employees collapsed.</td><td colspan="${days.length}"></td></tr>`;
    } else {
      if (!employees.length) {
        html += `<tr><td colspan="${days.length + 1}" style="padding:40px;text-align:center;color:var(--muted)">
          No employees yet. <button class="btn btn-sm btn-primary" onclick="nav('employees')" style="margin-left:8px">Add personnel</button></td></tr>`;
      }
      const colorMap = deptColorMap();
      const departmentGroups = new Map();
      for (const group of deptGroups()) {
        if (!departmentGroups.has(group.dept)) departmentGroups.set(group.dept, []);
        departmentGroups.get(group.dept).push(group);
      }
      for (const [department, groups] of departmentGroups) {
        const deptColors = colorMap[department] || { bg: 'transparent', accent: 'var(--border)' };
        const departmentPeople = groups.reduce((count, group) => count + group.emps.length, 0);
        const orderedGroups = [...groups].sort(compareScheduleGroups);
        html += `<tr><td class="gempl sticky-left" style="background:linear-gradient(${deptColors.bg},${deptColors.bg}),var(--surface);border-bottom:2px solid ${deptColors.accent};border-right:2px solid ${deptColors.accent} !important;z-index:21;padding:3px 7px">
            <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)">${esc(department)}</span>
            <span style="font-size:10px;color:${deptColors.accent};font-weight:600"> · ${departmentPeople} ${departmentPeople === 1 ? 'person' : 'people'}</span>
          </td><td colspan="${days.length}" style="background:${deptColors.bg};opacity:.45;border-bottom:2px solid ${deptColors.accent}"></td></tr>`;
        for (const group of orderedGroups) {
          const colors = sectionGroupColor(group, deptColors);
          if (group.subdept) {
            html += `<tr><td class="gempl sticky-left" style="background:linear-gradient(${colors.bg},${colors.bg}),var(--surface);border-bottom:1px solid ${colors.accent};border-right:2px solid ${colors.accent} !important;padding:2px 7px 2px 15px">
                <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:${colors.accent}">${svgIcon('cornerDownRight')}${esc(group.subdept)}</span>
                <span style="font-size:9px;color:var(--muted);font-weight:600"> · ${group.emps.length} ${group.emps.length === 1 ? 'person' : 'people'}</span>
              </td><td colspan="${days.length}" style="background:${colors.bg};opacity:.3;border-bottom:1px solid ${colors.accent}"></td></tr>`;
          }
          for (const emp of group.emps) {
            const inactive = emp.inactive === true;
            const greyedOut = inactive && inactiveEmployeeDisplayMode === 'greyed';
            const teamName = emp.team || '';
            const employeeColors = resolveProcessColor(
              emp.department || 'Unassigned',
              emp.section || emp.subdepartment || '',
              emp.process || '',
            ) || (teamName ? resolveSubdepartmentColor(emp.department || 'Unassigned', teamName) : null) || colors.accent;
            const employeeRowColors = { bg: `${employeeColors}22`, accent: employeeColors };
            const highlighted = highlightedScheduleEmployeeId === emp.id;
            html += `<tr class="schedule-employee-row${greyedOut ? ' inactive-schedule-row' : ''}${highlighted ? ' employee-row-highlight' : ''}" data-employee-id="${emp.id}"><td class="gempl sticky-left" style="background:linear-gradient(${employeeRowColors.bg},${employeeRowColors.bg}),var(--surface);border-right:2px solid var(--border) !important">
              <div class="flex items-center justify-between gap-2"><div class="emp-name" role="button" tabindex="0" aria-pressed="${highlighted}" title="Highlight ${esc(emp.name)} across the visible schedule" onclick="toggleScheduleEmployeeHighlight(${emp.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleScheduleEmployeeHighlight(${emp.id})}">${displayEmployeeNameMarkup(emp)}${inactive ? '<span class="inactive-schedule-badge">Inactive</span>' : ''}</div></div>
              <div class="emp-sub" title="${esc(inactive ? emp.inactiveReason || emp.role || '' : emp.role || '')}">${esc([emp.role, inactive && emp.inactiveReason].filter(Boolean).join(' · '))}</div>
            </td>`;
            for (const d of days) {
              const ds = fmt(d);
              html += buildEmployeeCell(emp, ds, isWknd(d), ds === today);
            }
            html += '</tr>';
          }
        }
      }
    }
  }
  tbody.innerHTML = cleanHtml(html);
  if (gridScroll) {
    gridScroll.scrollTop = previousScrollTop;
    gridScroll.scrollLeft = previousScrollLeft;
  }
  reapplyChangeLogCellHighlight();
}

function scrollToActivityCell(rowKey, date) {
  const scroll = document.getElementById('grid-scroll');
  if (!scroll) return;
  const cell = scroll.querySelector(`td.activity-select-cell[data-row-key="${rowKey}"][data-date="${date}"]`)
    || scroll.querySelector(`td.activity-select-cell[data-row-key="${rowKey}"]`);
  if (!cell) return;
  cell.closest('tr')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  scroll.scrollLeft = Math.max(0, cell.offsetLeft - 240 - (scroll.clientWidth - 240) / 2 + 18);
}

let activityViewportSyncTimer = null;
let lastActivityViewportLeft = null;
let pendingActivityJumpId = null;

function syncActivitiesToHorizontalViewport(event, force = false) {
  const scroll = event?.currentTarget || document.getElementById('grid-scroll');
  if (!scroll || pendingActivityJumpId !== null || gridViewMode === 'employees' || gridViewMode === 'timeline' || collapsedGridSections.activities || activityRangeSelection.active || cellSelection.active) return;
  if (!force && lastActivityViewportLeft !== null && Math.abs(scroll.scrollLeft - lastActivityViewportLeft) < 4) return;
  lastActivityViewportLeft = scroll.scrollLeft;
  if (activityViewportSyncTimer) clearTimeout(activityViewportSyncTimer);
  activityViewportSyncTimer = setTimeout(() => {
    activityViewportSyncTimer = null;
    if (pendingActivityJumpId !== null) return;
    const dateCells = [...scroll.querySelectorAll('thead .gh-day[data-date]')];
    const sticky = scroll.querySelector('thead .gh-emp.sticky-left');
    const stickyRight = sticky?.getBoundingClientRect().right ?? scroll.getBoundingClientRect().left;
    const scrollRect = scroll.getBoundingClientRect();
    const visibleDates = dateCells.filter(cell => {
      const rect = cell.getBoundingClientRect();
      return rect.right > stickyRight + 1 && rect.left < scrollRect.right - 1;
    }).map(cell => cell.dataset.date).filter(Boolean);
    if (!visibleDates.length) return;
    const visibleStart = visibleDates[0], visibleEnd = visibleDates[visibleDates.length - 1];
    const { candidates, pageSize, maxOffset } = scheduleActivityWindow();
    if (!candidates.length) return;
    const midpoint = (Date.parse(`${visibleStart}T00:00:00`) + Date.parse(`${visibleEnd}T00:00:00`)) / 2;
    const temporalDistance = activity => {
      const start = Date.parse(`${activity.startDate}T00:00:00`);
      const end = Date.parse(`${activity.endDate}T00:00:00`);
      return Math.abs((start + end) / 2 - midpoint);
    };
    const targetIndex = candidates.map((_, index) => index)
      .reduce((best, index) => temporalDistance(candidates[index]) < temporalDistance(candidates[best]) ? index : best);
    const innerStart = activityPageOffset + Math.floor(pageSize / 3);
    const innerEnd = activityPageOffset + pageSize - Math.floor(pageSize / 3);
    if (targetIndex >= innerStart && targetIndex < innerEnd) return;
    const nextOffset = Math.min(Math.max(0, targetIndex - Math.floor(pageSize / 3)), maxOffset);
    if (nextOffset === activityPageOffset) return;
    activityPageOffset = nextOffset;
    renderGridBody(scheduleDays(), todayStr());
  }, 100);
}

function handleActivityListWheel(event) {
  const activityRow = event.target.closest?.('.activity-grid-row');
  if (!activityRow) return;
  const scroll = event.currentTarget;
  if (!scroll) return;
  // A vertical wheel always reveals earlier/later event rows. Sideways date
  // movement is reserved for horizontal trackpad gestures or Shift+wheel.
  if (event.deltaX !== 0 || event.shiftKey) {
    if (scroll.scrollWidth <= scroll.clientWidth) return;
    const horizontalDelta = event.deltaX || event.deltaY;
    const maxScrollLeft = scroll.scrollWidth - scroll.clientWidth;
    const nextScrollLeft = Math.max(0, Math.min(maxScrollLeft, scroll.scrollLeft + horizontalDelta));
    if (nextScrollLeft === scroll.scrollLeft) return;
    event.preventDefault();
    scroll.scrollLeft = nextScrollLeft;
    return;
  }
  if (scroll.scrollHeight <= scroll.clientHeight) return;
  const nextScrollTop = Math.max(0, Math.min(scroll.scrollHeight - scroll.clientHeight, scroll.scrollTop + event.deltaY));
  if (nextScrollTop === scroll.scrollTop) return;
  event.preventDefault();
  scroll.scrollTop = nextScrollTop;
}
function jumpToLastPastActivity(pastActivities) {
  if (!Array.isArray(pastActivities) || !pastActivities.length) return;
  const lastPast = [...pastActivities].sort((a, b) => a.endDate.localeCompare(b.endDate) || a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name))[pastActivities.length - 1];
  if (setActivityWindowForId(lastPast.id, true)) renderGridBody(scheduleDays(), todayStr());
  const { start, end } = scheduleRange();
  const visibleDate = lastPast.endDate < start ? start : (lastPast.endDate > end ? end : lastPast.endDate);
  requestAnimationFrame(() => scrollToActivityCell(`act-${lastPast.id}`, visibleDate));
}
function updatePastActivitiesToggle() {
  document.querySelectorAll('.activity-past-toggle').forEach(button => {
    button.classList.toggle('active', pastActivitiesExpanded);
    button.setAttribute('aria-pressed', String(pastActivitiesExpanded));
    button.style.cssText = pastActivitiesExpanded
      ? 'background:var(--accent-blue);color:#fff;box-shadow:0 0 0 1px color-mix(in srgb,var(--accent-blue) 80%,#000)'
      : '';
  });
}
function togglePastActivities() {
  if (pastActivitiesExpanded) {
    pastActivitiesExpanded = false;
    updatePastActivitiesToggle();
    renderGridBody(scheduleDays(), todayStr());
    return;
  }
  pastActivitiesExpanded = true;
  // Showing past activities must also reveal the Activities section when it
  // was previously collapsed; otherwise the state changes but no rows are
  // visible to the user.
  collapsedGridSections.activities = false;
  saveGridPreferences();
  updatePastActivitiesToggle();
  const { start, end } = scheduleRange();
  const filter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  const pastActivities = activities
    .filter(activity => activity.startDate <= end && activity.endDate >= start && activity.endDate < todayStr())
    .filter(activity => filter === 'all' || activityStatus(activity) === filter);
  renderGridBody(scheduleDays(), todayStr());
  if (pastActivities.length) requestAnimationFrame(() => jumpToLastPastActivity(pastActivities));
}
function jumpToActivity(activityId) {
  const activity = activities.find(act => Number(act.id) === Number(activityId));
  if (!activity) return;
  const filter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  if ((filter !== 'all' && activityStatus(activity) !== filter) || !activityVisibleForScheduleSection(activity)) {
    showToast('This activity is hidden by the current activity or section filter.', 4000);
    return;
  }
  const isPast = activity.endDate < todayStr();
  if (isPast && !pastActivitiesExpanded) {
    pastActivitiesExpanded = true;
    updatePastActivitiesToggle();
  }
  collapsedGridSections.activities = false;
  pendingActivityJumpId = Number(activity.id);
  if (activityViewportSyncTimer) {
    clearTimeout(activityViewportSyncTimer);
    activityViewportSyncTimer = null;
  }
  const positioned = setActivityWindowForId(activity.id);
  if (!positioned) {
    pendingActivityJumpId = null;
    showToast('Could not find this activity in the current schedule window.', 4000);
    return;
  }
  renderGridBody(scheduleDays(), todayStr());
  const { start, end } = scheduleRange();
  const visibleDate = activity.endDate < start ? start : (activity.endDate > end ? end : activity.endDate);
  const targetId = Number(activity.id);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const targetCell = document.querySelector(`td.activity-select-cell[data-row-key="act-${targetId}"][data-date="${visibleDate}"]`);
      if (targetCell?.closest('tr')) scrollToActivityCell(targetId, visibleDate);
      else showToast('The selected activity is not currently visible in this schedule window.', 4000);
      if (pendingActivityJumpId === targetId) pendingActivityJumpId = null;
    });
  });
}
function jumpToLastPastActivity() {
  const today = todayStr();
  const { start, end } = scheduleRange();
  const yearActs = activities.filter(a => a.startDate <= end && a.endDate >= start);
  const activityFilter = normalizeActivityStatusFilter(appSettings.activityStatusFilter, appSettings.showOnlyConfirmedActivities);
  const filteredYearActs = activityFilter === 'all'
    ? yearActs
    : yearActs.filter(a => activityStatus(a) === activityFilter);
  const currentActs = filteredYearActs.filter(a => a.endDate >= today);
  const pastActs = filteredYearActs.filter(a => a.endDate < today);
  if (!pastActs.length) {
    renderGridBody(scheduleDays(), today);
    return;
  }
  renderGridBody(scheduleDays(), today);
  const latestPastActivity = [...pastActs].sort((left, right) =>
    left.endDate.localeCompare(right.endDate)
    || left.startDate.localeCompare(right.startDate)
    || left.name.localeCompare(right.name, 'nb', { sensitivity: 'base' })
  ).at(-1);
  if (!latestPastActivity) return;
  setActivityWindowForId(latestPastActivity.id, true);
  const visibleDate = latestPastActivity.endDate < start ? start : (latestPastActivity.endDate > end ? end : latestPastActivity.endDate);
  requestAnimationFrame(() => scrollToActivityCell(latestPastActivity.id, visibleDate));
}
function scrollToActivityCell(activityId, dateString) {
  if (!activityId || !dateString) return false;
  const selector = `[data-row-key="act-${activityId}"][data-date="${dateString}"]`;
  const cell = document.querySelector(selector);
  if (!cell) return false;
  document.querySelectorAll('.activity-jump-focus').forEach(selected => selected.classList.remove('activity-jump-focus'));
  cell.classList.add('activity-jump-focus');
  cell.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  clearTimeout(scrollToActivityCell._timer);
  scrollToActivityCell._timer = setTimeout(() => cell.classList.remove('activity-jump-focus'), 2400);
  return true;
}

function cellActivities(empId, ds) {
  return activities
    .filter(act => {
      if (!(ds >= act.startDate && ds <= act.endDate && participantFor(act, empId))) return false;
      const assignment = activityAssignment(`${empId}_${ds}_${act.id}`);
      return assignment.assigned === true && !assignment.excluded && !workTimeIsPlanned(assignment);
    })
    .map(act => {
      const assignment = activityAssignment(`${empId}_${ds}_${act.id}`);
      const workCode = (appSettings.workCodes || []).find(code => code.id === assignment.workCodeId);
      return {
        ...act,
        isStart: ds === act.startDate, isEnd: ds === act.endDate,
        assignment,
        workCodeId: assignment.workCodeId,
        workCode,
      };
    })
    .sort((a, b) => a.id - b.id);
}
function workwheelCellEvents(empId, ds) {
  if (typeof workwheelState === 'undefined') return [];
  return (workwheelState.activities || []).filter(activity => {
    if (activity.publishToEmployeeGrid !== true) return false;
    const participant = (activity.participantIds || []).map(Number).includes(Number(empId));
    const responsible = activity.responsibleMode !== 'external' && Number(activity.responsibleId) === Number(empId);
    if ((!participant && !responsible) || !activity.date) return false;
    if (typeof workwheelOccurrences === 'function') return workwheelOccurrences(activity, ds, ds).length > 0;
    if (ds < activity.date) return false;
    if (activity.recurrence === 'none') return ds === activity.date;
    if (activity.endDate && ds > activity.endDate) return false;
    const start = new Date(`${activity.date}T00:00:00`);
    const current = new Date(`${ds}T00:00:00`);
    const elapsed = Math.round((current - start) / 86400000);
    return elapsed >= 0 && (
      activity.recurrence === 'daily' ||
      (activity.recurrence === 'weekly' && elapsed % 7 === 0) ||
      (activity.recurrence === 'fortnightly' && elapsed % 14 === 0) ||
      (activity.recurrence === 'monthly' && current.getDate() === start.getDate())
    );
  });
}
function meetingCellEvents(empId, date) {
  const today = todayStr();
  const lookaheadDays = [3, 7, 14, 30].includes(Number(appSettings.meetingLookaheadDays)) ? Number(appSettings.meetingLookaheadDays) : 14;
  const end = new Date(`${today}T00:00:00`);
  end.setDate(end.getDate() + lookaheadDays - 1);
  const lookaheadEnd = fmt(end);
  return meetings.filter(meeting => {
    if (meeting.showInEmployeeGrid === false) return false;
    if (meeting.status === 'cancelled') return false;
    if (!meeting.participantIds.includes(Number(empId)) && Number(meeting.responsibleId) !== Number(empId)) return false;
    if (meeting.recurrence === 'none') return date === meeting.date;
    if (date < today || date > lookaheadEnd) return false;
    return recurringMeetingOccurrenceDates(meeting, date, date).length > 0;
  }).sort((left, right) => (left.startTime || '').localeCompare(right.startTime || '') || left.title.localeCompare(right.title, 'nb'));
}
// All participant activities for the date regardless of shift/work-code assignment, so boss checks aren't limited to assigned cells.
function participantActivitiesForDate(empId, ds) {
  return activities.filter(act => ds >= act.startDate && ds <= act.endDate && participantFor(act, empId));
}
function bossCheckKey(empId, date, kind, id) {
  return `${empId}_${date}_boss_${kind}_${encodeURIComponent(String(id))}`;
}
function isBossCheckSet(empId, date, kind, id) {
  const currentKey = bossCheckKey(empId, date, kind, id);
  if (workScheduleChecksMap[currentKey] === true) return true;
  return kind === 'activity' && workScheduleChecksMap[`${empId}_${date}_${id}`] === true;
}
function bossCheckDates(empId, kind, id, dates = pickerDates) {
  const candidateDates = Array.isArray(dates) ? dates : [];
  if (kind === 'status') return candidateDates.filter(date => getEntryObj(`${empId}_${date}`)?.status === id);
  const activity = activities.find(item => Number(item.id) === Number(id));
  if (!activity || !participantFor(activity, empId)) return [];
  return candidateDates.filter(date => date >= activity.startDate && date <= activity.endDate);
}
function bossCheckState(empId, kind, id) {
  const dates = bossCheckDates(empId, kind, id);
  if (!dates.length) return 'none';
  const checkedCount = dates.filter(date => isBossCheckSet(empId, date, kind, id)).length;
  return checkedCount === dates.length ? 'all' : (checkedCount ? 'some' : 'none');
}

function isEmployeeBirthday(emp, dateString) {
  if (!emp || !emp.birthday || !dateString) return false;
  const birthday = new Date(`${emp.birthday}T00:00:00`);
  if (Number.isNaN(birthday.getTime())) return false;
  const date = new Date(`${dateString}T00:00:00`);
  return birthday.getMonth() === date.getMonth() && birthday.getDate() === date.getDate();
}
function activityDisplayName(activity, maxLength = 25) {
  const name = String(activity?.name || '').trim();
  const characters = Array.from(name);
  if (characters.length <= maxLength) return name;
  return `${characters.slice(0, Math.max(1, maxLength - 1)).join('')}…`;
}
function activityCellLabel(activity, spanDays = 1) {
  const name = String(activity?.name || '').trim();
  const abbreviation = String(activity?.abbreviation || '').trim().toUpperCase();
  const compact = value => {
    const normalized = String(value || '').replace(/[^A-Z0-9]/g, '');
    if (normalized.length <= 4) return normalized;
    const consonants = normalized[0] + normalized.slice(1).replace(/[AEIOU]/g, '');
    return consonants.slice(0, 4);
  };
  const availableCharacters = gridPeriod === 'year' ? Math.max(4, spanDays * 4) : 6;
  if (abbreviation) return gridPeriod === 'year' ? compact(abbreviation) : abbreviation.slice(0, 6);
  if (name && name.length <= availableCharacters) return name;
  return compact(name);
}

function buildEmployeeCell(emp, ds, weekend, isToday) {
  const holiday = displayedHolidayFor(ds);
  const importantDate = importantDateForEmployee(emp, ds);
  const entry = getEntryObj(`${emp.id}_${ds}`);
  const unavailable = cellUnavailable(emp.id, ds);
  const overtime = overtimeMap[`${emp.id}_${ds}`] || null;
  const cellNote = cellNotesMap[`${emp.id}_${ds}`] || '';
  const si = entry ? siFor(entry.status) : null;
  const isPartial = entry?.durationType === 'time';
  const isPlannedStatus = statusEntryIsPlanned(entry);
  const acts = cellActivities(emp.id, ds);
  const workwheelEvents = workwheelCellEvents(emp.id, ds);
  const meetingEvents = meetingCellEvents(emp.id, ds);
  const rotation = rotationRecord(emp.id, ds);
  const scheduleDuties = dutyAssignments.filter(assignment => Number(assignment.employeeId) === Number(emp.id) && assignment.date === ds && appSettings.dutyTypes.some(type => type.id === assignment.dutyTypeId && type.showInSchedule));
  const rotationMeta = rotationShiftMeta(rotation?.shift);
  const birthday = isEmployeeBirthday(emp, ds);
  const birthdayYear = birthday ? Number(ds.slice(0, 4)) : NaN;
  const birthYear = birthday ? Number(String(emp.birthday).slice(0, 4)) : NaN;
  const birthdayAge = Number.isInteger(birthdayYear) && Number.isInteger(birthYear) ? birthdayYear - birthYear : null;

  const tipParts = [];
  if (holiday?.isSpecialDay && !acts.length) tipParts.push(`Special day: ${holiday.name}${holiday.nonWorking ? ' (non-working)' : ''}`);
  if (importantDate) tipParts.push(`Important date: ${importantDate.name}`);
  if (rotationMeta) tipParts.push(`${rotationMeta.label}${rotationMeta.range ? ` (${rotationMeta.range})` : ''}${rotation?.shift === 'leave' ? '\nOff work — no planned hours' : '\nReserved for Shift Rotation'}`);
  scheduleDuties.forEach(assignment => {
    const type = appSettings.dutyTypes.find(item => item.id === assignment.dutyTypeId);
    if (type) tipParts.push(`Duty: ${type.name} · ${dutyStatusLabel(assignment.status)} · ${assignment.startTime}–${assignment.endTime}`);
  });
  acts.forEach(act => {
    const shift = activityShiftMeta(act, act.assignment.shift);
    const lifecycle = activityWorkTimeLifecycle(act, emp.id, ds);
    let detail = `Activity: ${act.name}${lifecycle === 'planned' ? ' · Work time planned' : ''}`;
    if (act.workCode) {
      const administrativeValue = act.workCode.aggregationMode === 'days'
        ? '1d'
        : (act.workCode.durationMode === 'fixed'
          ? `${formatHoursNumber(act.workCode.fixedHours)}h`
          : (act.assignment.administrativeTime
            ? `${act.assignment.administrativeTime} (${formatHoursNumber(timeRangeHours(act.assignment.administrativeTime))}h)`
            : 'Not entered'));
      detail += `\nCode: ${act.workCode.name} (${act.workCode.abbreviation})\nAdministrative: ${administrativeValue}`;
    }
    else detail += '\nCode: None';
    if (shift) detail += `\nShift: ${activityPhysicalShift(act, act.assignment) || shift.label}`;
    tipParts.push(detail);
  });
  if (si) {
    let t = `Status: ${si.label}`;
    if (isPartial && entry.time) t += ` (${entry.time})`;
    else if (entry.durationType === '24hours') t += ' (24 hours)';
    tipParts.push(t);
  }
  if (unavailable) tipParts.push(`Unavailable${unavailable.reason ? `: ${unavailable.reason}` : ''}`);
  if (overtime) tipParts.push(`Overtime: ${formatHoursNumber(overtime.hours)}h${overtime.note ? ` (${overtime.note})` : ''}`);
  if (cellNote) tipParts.push(`Note: ${cellNote}`);
  if (birthday) tipParts.push(`Birthday: ${emp.name}${birthdayAge !== null ? ` · turns ${birthdayAge}` : ''}`);
  workwheelEvents.forEach(event => tipParts.push(`Workwheel: ${event.title}${event.startTime && event.endTime ? `\nTime: ${event.startTime}–${event.endTime}` : '\nAll day'}`));
  meetingEvents.forEach(meeting => {
    const meetingType = meetingTypes.find(type => type.id === meeting.typeId);
    tipParts.push(`Meeting: ${meeting.title}${meetingType ? ` · ${meetingType.name}` : ''}${meeting.startTime && meeting.endTime ? `\nTime: ${meeting.startTime}–${meeting.endTime}` : '\nAll day'}${meeting.location ? `\nLocation: ${meeting.location}` : ''}`);
  });
  if (!tipParts.length) tipParts.push('Click to set status');

  const primaryActivity = rotationMeta ? null : acts[0];
  const lockedBillableAssignment = appSettings.showBillableLockIndicator === true && Boolean(primaryActivity && assignmentWorkCodeIsLocked(emp.id, ds, primaryActivity.id));
  const unavailableConflict = Boolean(unavailable && acts.length);
  const checkedActivity = bossSessionActive ? participantActivitiesForDate(emp.id, ds).find(act => isBossCheckSet(emp.id, ds, 'activity', act.id)) : null;
  const checkedStatus = bossSessionActive && si && isBossCheckSet(emp.id, ds, 'status', si.key) ? si : null;
  const activitySpanDays = primaryActivity ? Math.max(1, Math.round((new Date(`${primaryActivity.endDate}T00:00:00`) - new Date(`${primaryActivity.startDate}T00:00:00`)) / 86400000) + 1) : 1;
  const gridActivityLabel = primaryActivity ? activityCellLabel(primaryActivity, activitySpanDays) : '';
  const activeWorkCode = primaryActivity?.workCode || null;
  let cellText = '', cellStyleStr = '';
  if (primaryActivity) {
    cellText = !activeWorkCode && primaryActivity.assignment.shift === 'normal'
      ? gridActivityLabel
      : (activeWorkCode?.abbreviation || gridActivityLabel);
    const activityColor = activeWorkCode?.color || activityDisplayColor(primaryActivity);
    cellStyleStr = activityStatus(primaryActivity) === 'tentative' || workTimeIsPlanned(primaryActivity.assignment)
      ? `background:repeating-linear-gradient(135deg,color-mix(in srgb,${activityColor} 28%,transparent) 0 5px,color-mix(in srgb,${activityColor} 7%,transparent) 5px 10px);color:${activityColor}`
      : `background:${activityColor}20;color:${activityColor}`;
    if (importantDate) cellStyleStr += `;box-shadow:inset 0 0 0 999px color-mix(in srgb,${importantDate.color} 9%,transparent),inset 0 0 0 1px color-mix(in srgb,${importantDate.color} 55%,transparent)`;
  } else if (!isPartial && si) {
    cellText = si.abbr;
    cellStyleStr = isPlannedStatus
      ? `background:repeating-linear-gradient(135deg,${si.color}30 0 5px,${si.color}12 5px 10px);color:${si.color};border-color:${si.color}50`
      : statusStyle(si.color);
  } else if (isPartial && si) {
    cellText = si.abbr;
    cellStyleStr = `color:${si.color}`;
  }

  const customActivityShift = primaryActivity?.assignment.shift && !['normal', 'day', 'evening', 'night', 'turn'].includes(primaryActivity.assignment.shift);
  const dot = customActivityShift
    ? `<div class="status-dot" style="background:${activeWorkCode?.color || activityDisplayColor(primaryActivity)}"></div>`
    : ((isPartial && si && !primaryActivity) ? `<div class="status-dot" style="background:${si.color}"></div>` : '');
  const activityStatusBadge = primaryActivity && si ? `<div class="activity-status-badge" title="${esc(si.label)}" style="color:${si.color}">${esc(si.abbr)}</div>` : '';
  const shiftMeta = primaryActivity ? activityShiftMeta(primaryActivity, primaryActivity.assignment.shift) : null;
  const shiftSymbol = !customActivityShift && shiftMeta?.icon ? `<span class="shift-symbol">${shiftMeta.icon}</span>` : '';
  if (primaryActivity && activityStatus(primaryActivity) === 'tentative') tipParts.push('Planned activity');
  if (primaryActivity && workTimeIsPlanned(primaryActivity.assignment)) tipParts.push('Work time planned');
  const isCancelledActivity = primaryActivity && activityStatus(primaryActivity) === 'cancelled';
  const holidayTint = holiday && !primaryActivity && !si
    ? `background:${holiday.color || '#ef4444'}28 !important;color:${holiday.color || '#ef4444'} !important;border-color:${holiday.color || '#ef4444'}55;${weekend ? 'filter:brightness(.86);' : ''}`
    : '';
  if (importantDate && !primaryActivity && !si) cellStyleStr += `;background-image:linear-gradient(color-mix(in srgb,${importantDate.color} 9%,transparent),color-mix(in srgb,${importantDate.color} 9%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,${importantDate.color} 55%,transparent)`;
  const birthdayBadge = birthday ? `<span class="birthday-cake" title="${esc(`Birthday: ${emp.name}${birthdayAge !== null ? ` · turns ${birthdayAge}` : ''}`)}" aria-label="${esc(`Birthday: ${emp.name}${birthdayAge !== null ? ` · turns ${birthdayAge}` : ''}`)}">${svgIcon('cake', 'Birthday')}</span>` : '';
  let workwheelMarker = appSettings.showWorkwheelCellMarkers !== false && workwheelEvents.length ? `<span class="workwheel-cell-marker" style="--workwheel-color:${esc(workwheelEvents[0].color || '#3b82f6')}" title="${esc(workwheelEvents.map(event => event.title).join('\n'))}">◉${workwheelEvents.length > 1 ? `<small>${workwheelEvents.length}</small>` : ''}</span>` : '';
  if (appSettings.showMeetingCellMarkers !== false && meetingEvents.length) workwheelMarker += `<span class="meeting-cell-marker" title="${esc(meetingEvents.map(meeting => `${meeting.startTime ? `${meeting.startTime} ` : ''}${meeting.title}`).join('\n'))}" aria-label="${meetingEvents.length} upcoming meeting${meetingEvents.length === 1 ? '' : 's'}">●${meetingEvents.length > 1 ? `<small>${meetingEvents.length}</small>` : ''}</span>`;
  if (cellNote && !primaryActivity && !rotation && !cellText) workwheelMarker += `<span class="cell-note-indicator" role="img" aria-label="Cell note" title="Cell note: ${esc(cellNote)}">N</span>`;
  const overtimeBadge = overtime
    ? `<span class="overtime-badge${!primaryActivity && !rotation && !cellText ? ' overtime-badge-empty' : ''}" title="Overtime: ${formatHoursNumber(overtime.hours)}h${overtime.note ? ` · ${esc(overtime.note)}` : ''}">OT ${formatHoursNumber(overtime.hours)}h</span>`
    : '';
  const workScheduleCheckBadge = checkedActivity || checkedStatus ? `<span class="work-schedule-check" title="Checked in external work system">✓</span>` : '';
  const dutyMarkers = scheduleDuties.map(assignment => {
    const type = appSettings.dutyTypes.find(item => item.id === assignment.dutyTypeId);
    return type ? `<span class="schedule-duty-marker${assignment.status === 'planned' ? ' planned' : ''}" style="--duty-color:${esc(type.color)}" title="${esc(`${type.name} · ${dutyStatusLabel(assignment.status)} · ${assignment.startTime}–${assignment.endTime}`)}">${esc(type.name.slice(0, 4).toUpperCase())}</span>` : '';
  }).join('');

  const fullDayStatusStyle = !primaryActivity && !isPartial && si && !isPlannedStatus
    ? `background:${si.color}20 !important;color:${si.color} !important;`
    : '';
  const importantDateTint = importantDate ? `--important-date-color:${importantDate.color};` : '';
  const finalCellStyle = `${cellStyleStr}${holidayTint}${fullDayStatusStyle}${importantDateTint}${planningHorizonStyle(ds)}`;

  const shiftClass = rotationMeta ? ' rotation-reserved-cell' : (primaryActivity?.assignment.shift === 'day'
    ? ' day-shift-cell'
     : (primaryActivity?.assignment.shift === 'evening' ? ' evening-shift-cell' : (primaryActivity?.assignment.shift === 'night' ? ' night-shift-cell' : '')));
  const activityClass = primaryActivity ? ' has-activity' : '';
  const plannedClass = primaryActivity && (activityStatus(primaryActivity) === 'tentative' || workTimeIsPlanned(primaryActivity.assignment)) ? ' planned-activity-cell' : '';
  const activityColor = activeWorkCode?.color || primaryActivity?.color || 'transparent';
  const activityTextStyle = primaryActivity ? `color:${activityColor};` : '';
  const cancelledTextStyle = isCancelledActivity ? 'text-decoration:line-through;text-decoration-color:var(--destructive);text-decoration-thickness:2px;' : '';

  const rotationMarker = rotationMeta ? `<span class="rotation-marker${rotation?.shift === 'leave' ? ' rotation-leave-marker' : ''}${rotation?.shift === 'overtime' ? ' rotation-overtime-marker' : ''}" title="${esc(rotationMeta.label)}">${rotation?.shift === 'leave' ? 'OFF' : (rotation?.shift === 'overtime' ? 'OT' : 'SR')}</span><span class="shift-symbol rotation-shift-symbol">${rotationMeta.icon}</span>` : '';
  return `<td class="gday status-cell${weekend ? ' weekend' : ''}${isToday ? ' today-col' : ''}${holiday ? ' holiday-col' : ''}${importantDate ? ' important-date-cell' : ''}${shiftClass}${activityClass}${plannedClass}${unavailable ? ' unavailable-cell' : ''}${unavailableConflict ? ' unavailable-conflict' : ''}${lockedBillableAssignment ? ' locked-billable-cell' : ''}${isPlannedStatus ? ' planned-status-cell' : ''}${checkedActivity || checkedStatus ? ' work-schedule-checked-cell' : ''}"
    data-empid="${emp.id}" data-date="${ds}" title="${esc(tipParts.join('\n'))}" style="--important-date-color:${importantDate?.color || 'transparent'};--shift-color:${activityColor};--activity-color:${primaryActivity?.color || 'transparent'};--holiday-color:${holiday?.color || '#ef4444'};${finalCellStyle}"
    onpointerdown="startCellSelection(event,${emp.id},'${ds}')"
     onclick="handleCellClick(event,${emp.id},'${ds}')"
  oncontextmenu="openPicker(event,${emp.id},'${ds}'); return false;">${rotationMarker}${rotation ? '' : `${dot}${activityStatusBadge}${shiftSymbol}${overtimeBadge}${workScheduleCheckBadge}`}<div class="gday-inner" style="${rotationMeta ? 'color:var(--accent-blue);font-weight:800;' : `${activityTextStyle}${cancelledTextStyle}`}\">${rotationMeta ? '' : esc(cellText)}${rotation ? '' : birthdayBadge}</div>${workwheelMarker}${dutyMarkers}</td>`;
}

// The compact rotationMarker is the sole SR/OFF/OT label in Schedule cells.
function updateCell(empId, ds) {
  const cell = document.querySelector(`td[data-empid="${empId}"][data-date="${ds}"]`);
  const emp = empById(empId);
  if (!cell || !emp) return;
  const tmp = document.createElement('tbody');
  tmp.innerHTML = `<tr>${buildEmployeeCell(emp, ds, cell.classList.contains('weekend'), cell.classList.contains('today-col'))}</tr>`;
  cell.replaceWith(tmp.querySelector('td'));
}

function scrollToToday() {
  const scroll = document.getElementById('grid-scroll');
  if (!scroll) return;
  const th = scroll.querySelector(`th[data-date="${todayStr()}"]`);
  if (!th) return;
  const scrollRect = scroll.getBoundingClientRect();
  const headerRect = th.getBoundingClientRect();
  const sticky = scroll.querySelector('th.sticky-left, td.sticky-left');
  const stickyWidth = sticky ? sticky.getBoundingClientRect().width : 0;
  const targetLeft = headerRect.left - scrollRect.left + scroll.scrollLeft;
  const visibleWidth = Math.max(0, scroll.clientWidth - stickyWidth);
  scroll.scrollLeft = Math.max(0, targetLeft - stickyWidth - Math.max(0, (visibleWidth - headerRect.width) / 2));
}
function goToday() {
  const y = new Date().getFullYear();
  scheduleAnchorDate = todayStr();
  if (currentPage === 'duty-planner' && gridPeriod === 'year' && gridYear !== y) gridYear = y;
  const focusToday = () => {
    if (currentPage === 'shift-rotation') {
      document.querySelector(`.rotation-day-head[data-date="${todayStr()}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    } else if (currentPage === 'duty-planner') {
      scrollDutyDateIntoView(todayStr(), 'smooth');
    } else scrollToToday();
  };
  if (gridPeriod === 'year' && gridYear !== y) {
    gridYear = y;
    saveGridPreferences();
    renderPage();
    setTimeout(focusToday, 60);
  } else {
    saveGridPreferences();
    renderPage();
    setTimeout(focusToday, 60);
  }
}
function openScheduleDatePicker() {
  const input = document.getElementById(currentPage === 'duty-planner' ? 'duty-date-jump-input' : 'schedule-date-jump-input');
  if (!input) return;
  input.value = todayStr();
  if (typeof input.showPicker === 'function') input.showPicker();
  else input.click();
}
function jumpToScheduleDate(value) {
  if (!isValidIsoDate(value)) return;
  const target = new Date(`${value}T00:00:00`);
  if (gridPeriod === 'year') gridYear = target.getFullYear();
  else scheduleAnchorDate = value;
  saveGridPreferences();
  renderPage();
  setTimeout(() => {
    if (currentPage === 'duty-planner') {
      const dutyInput = document.getElementById('duty-date-jump-input');
      if (dutyInput) dutyInput.value = value;
      scrollDutyDateIntoView(value, 'smooth');
      document.querySelectorAll('.jump-date-highlight').forEach(element => element.classList.remove('jump-date-highlight'));
      document.querySelectorAll(`.duty-day-head[data-date="${value}"],.duty-cell[data-date="${value}"]`).forEach(element => element.classList.add('jump-date-highlight'));
      clearTimeout(jumpToScheduleDate._highlightTimer);
      jumpToScheduleDate._highlightTimer = setTimeout(() => document.querySelectorAll('.jump-date-highlight').forEach(element => element.classList.remove('jump-date-highlight')), 5000);
      return;
    }
    const scroll = document.getElementById('grid-scroll');
    const header = scroll?.querySelector(`th[data-date="${value}"]`);
    if (!scroll || !header) return;
    document.querySelectorAll('.jump-date-highlight').forEach(element => element.classList.remove('jump-date-highlight'));
    scroll.querySelectorAll(`[data-date="${value}"]`).forEach(element => element.classList.add('jump-date-highlight'));
    const sticky = scroll.querySelector('th.sticky-left, td.sticky-left');
    const stickyWidth = sticky?.getBoundingClientRect().width || 0;
    const scrollRect = scroll.getBoundingClientRect(), headerRect = header.getBoundingClientRect();
    const targetLeft = headerRect.left - scrollRect.left + scroll.scrollLeft;
    const visibleWidth = Math.max(0, scroll.clientWidth - stickyWidth);
    scroll.scrollLeft = Math.max(0, targetLeft - stickyWidth - Math.max(0, (visibleWidth - headerRect.width) / 2));
    clearTimeout(jumpToScheduleDate._highlightTimer);
    jumpToScheduleDate._highlightTimer = setTimeout(() => document.querySelectorAll('.jump-date-highlight').forEach(element => element.classList.remove('jump-date-highlight')), 5000);
  }, 80);
}
function changeGridYear(delta) {
  gridYear += delta;
  saveGridPreferences();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function setGridPeriod(period) {
  gridPeriod = normalizeGridPeriod(period);
  if (gridPeriod !== 'year') scheduleAnchorDate = todayStr();
  saveGridPreferences();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function changeGridPeriod(delta) {
  if (gridPeriod === 'year') return changeGridYear(delta);
  const date = new Date(`${scheduleAnchorDate}T00:00:00`);
  date.setDate(date.getDate() + (gridPeriod === 'week' ? delta * 7 : 0));
  if (gridPeriod === 'month') date.setMonth(date.getMonth() + delta);
  scheduleAnchorDate = fmt(date);
  saveGridPreferences();
  if (currentPage === 'duty-planner') renderDutyPlannerPreservingViewport();
  else renderPage();
}
function setScheduleSubview(value) {
  scheduleSubview = value === 'meetings' ? 'meetings' : 'activities';
  if (scheduleSubview === 'meetings' && scheduleSubViewDates.month.slice(0, 4) !== String(new Date().getFullYear())) {
    scheduleSubViewDates.month = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`;
    scheduleSubViewDates.selected = todayStr();
  }
  renderPage();
}
function shiftMeetingMonth(delta) {
  if (meetingsViewMode === 'week') {
    const date = new Date(`${meetingsWeekAnchor}T00:00:00`);
    date.setDate(date.getDate() + Number(delta) * 7);
    meetingsWeekAnchor = fmt(date);
    scheduleSubViewDates.selected = meetingsWeekAnchor;
    scheduleSubViewDates.month = `${meetingsWeekAnchor.slice(0, 7)}-01`;
    renderGrid();
    return;
  }
  const date = new Date(`${scheduleSubViewDates.month}T00:00:00`);
  date.setMonth(date.getMonth() + Number(delta), 1);
  scheduleSubViewDates.month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
  renderGrid();
}
function showMeetingsThisWeek() {
  meetingsViewMode = 'week';
  meetingsWeekAnchor = todayStr();
  const dates = meetingsWeekViewDates(meetingsWeekAnchor);
  scheduleSubViewDates.selected = todayStr();
  scheduleSubViewDates.month = `${dates[0].slice(0, 7)}-01`;
  renderGrid();
}
function showMeetingsMonth() {
  meetingsViewMode = 'month';
  const selected = isValidIsoDate(scheduleSubViewDates.selected) ? scheduleSubViewDates.selected : todayStr();
  scheduleSubViewDates.month = `${selected.slice(0, 7)}-01`;
  renderGrid();
}
function showMeetingsToday() {
  if (meetingsViewMode === 'week') meetingsWeekAnchor = todayStr();
  selectMeetingDate(todayStr());
}
function selectMeetingDate(date) {
  if (!isValidIsoDate(date)) return;
  scheduleSubViewDates.selected = date;
  if (meetingsViewMode === 'week') {
    meetingsWeekAnchor = date;
    scheduleSubViewDates.month = `${date.slice(0, 7)}-01`;
  } else if (date.slice(0, 7) !== scheduleSubViewDates.month.slice(0, 7)) scheduleSubViewDates.month = `${date.slice(0, 7)}-01`;
  renderGrid();
}
function setMeetingLookaheadDays(value) {
  const days = Number(value);
  appSettings.meetingLookaheadDays = [3, 7, 14, 30].includes(days) ? days : 14;
  persistSettings();
  if (currentPage === 'grid' && scheduleSubview === 'activities') renderGrid();
}
function setMeetingsScopeFilter(value) {
  const candidate = String(value || '');
  const validated = validateMeetingsViewScopeFilter(candidate);
  if (candidate && !validated) {
    meetingsScopeFilter = '';
    showToast('No personnel match that filter in the current planner. Showing everyone.', 4000);
    renderGrid();
    return;
  }
  meetingsScopeFilter = validated;
  renderGrid();
}
function meetingFortnightlyMatches(meeting, date) {
  const start = new Date(`${meeting.date}T00:00:00`);
  const cursor = new Date(`${date}T00:00:00`);
  const elapsedDays = Math.round((cursor - start) / 86400000);
  return elapsedDays >= 0 && cursor.getDay() === meeting.weekday && elapsedDays % 14 === 0;
}
function meetingsForDate(date, applyScope = false) {
  return meetings.filter(meeting => {
    if (currentPage === 'grid' && scheduleSubview === 'meetings' && !meetingMatchesScope(meeting, meetingsViewScopeParts())) return false;
    if (applyScope && !meetingMatchesScheduleScope(meeting)) return false;
    if (meeting.status === 'cancelled') return true;
    const end = meeting.endDate || '';
    if (date < meeting.date || (end && date > end)) return false;
    const cursor = new Date(`${date}T00:00:00`);
    const start = new Date(`${meeting.date}T00:00:00`);
    if (meeting.recurrence === 'daily') return true;
    if (meeting.recurrence === 'fortnightly') return meetingFortnightlyMatches(meeting, date);
    if (meeting.recurrence === 'weekly') {
      const days = Math.round((cursor - start) / 86400000);
      return cursor.getDay() === meeting.weekday && days >= 0 && days % 7 === 0;
    }
    if (meeting.recurrence === 'monthly') return cursor.getDate() === start.getDate();
    return date <= meeting.endDate;
  }).sort((left, right) => (left.startTime || '').localeCompare(right.startTime || '') || left.title.localeCompare(right.title, 'nb'));
}
function recurringMeetingOccurrenceDates(meeting, from, to) {
  if (!meeting || meeting.recurrence === 'none' || !isValidIsoDate(from) || !isValidIsoDate(to) || to < from) return [];
  const start = new Date(`${meeting.date}T00:00:00`);
  const first = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  const result = [];
  for (const cursor = first; cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
    const date = fmt(cursor);
    if (date < meeting.date || (meeting.endDate && date > meeting.endDate)) continue;
    const elapsed = Math.round((cursor - start) / 86400000);
    if (meeting.recurrence === 'daily'
      || (meeting.recurrence === 'weekly' && cursor.getDay() === meeting.weekday && elapsed % 7 === 0)
      || (meeting.recurrence === 'fortnightly' && meetingFortnightlyMatches(meeting, date))
      || (meeting.recurrence === 'monthly' && cursor.getDate() === start.getDate())) result.push(date);
  }
  return result;
}
function meetingsDueForEmployeesOnDate(date) {
  const lookahead = [3, 7, 14, 30].includes(Number(appSettings.meetingLookaheadDays)) ? Number(appSettings.meetingLookaheadDays) : 14;
  const end = new Date(`${date}T00:00:00`);
  end.setDate(end.getDate() + lookahead - 1);
  const endDate = fmt(end);
  return meetings.filter(meeting => {
    if (meeting.status === 'cancelled' || (!meeting.participantIds.length && !meeting.responsibleId)) return false;
    const people = new Set([...meeting.participantIds, ...(meeting.responsibleId ? [Number(meeting.responsibleId)] : [])]);
    if (![...people].some(id => { const employee = employees.find(item => Number(item.id) === id); return employee && scheduleEmployeeMatchesScope(employee); })) return false;
    if (meeting.recurrence === 'none') return meeting.date === date;
    return recurringMeetingOccurrenceDates(meeting, date, endDate).length > 0;
  });
}
function meetingsWeekViewDates(referenceDate = todayStr()) {
  const weekStart = new Date(`${referenceDate}T00:00:00`);
  const weekdayOffset = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - weekdayOffset);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return fmt(date);
  });
}
function renderMeetingsView() {
  meetingsScopeFilter = validateMeetingsViewScopeFilter(meetingsScopeFilter);
  const weekViewDates = meetingsWeekViewDates(meetingsWeekAnchor);
  const monthStart = new Date(`${scheduleSubViewDates.month}T00:00:00`);
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const offset = (firstWeekday + 6) % 7;
  const gridStart = new Date(year, month, 1 - offset);
  const monthDates = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return fmt(date);
  });
  const dates = meetingsViewMode === 'week' ? weekViewDates : monthDates;
  const isWeekendDate = date => { const weekday = new Date(`${date}T00:00:00`).getDay(); return weekday === 0 || weekday === 6; };
  const typeOptions = meetingTypes.map(type => `<option value="${esc(type.id)}">${esc(type.name)}</option>`).join('');
  const scopeDepartments = [...new Set(employees.map(employee => String(employee.department || (employeeSection(employee) ? 'Independent sections' : '')).trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const scopeSections = [...new Set(employees.map(employeeSection).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const scopeTeams = [...new Set(employees.map(employee => String(employee.team || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const meetingsForScopeOption = value => {
    const scope = parseMeetingsScopeFilter(value);
    const count = meetings.filter(meeting => meeting.status !== 'cancelled' && (meeting.participantIds.length > 0 || meeting.responsibleId) && meetingMatchesScope(meeting, scope)).length;
    const hasPeopleInScope = !scope.level || employees.some(employee => scheduleEmployeeMatchesScopeFor(employee, scope));
    return hasPeopleInScope ? String(count) : 'no people';
  };
  meetingsScopeFilter = validateMeetingsViewScopeFilter(meetingsScopeFilter);
  const meetingsViewScope = meetingsViewScopeParts();
  const meetingsInScope = meeting => meeting.status !== 'cancelled' && (meeting.participantIds.length > 0 || meeting.responsibleId) && meetingMatchesScope(meeting, meetingsViewScope);
  const selectedScopeOption = (level, value) => meetingsViewScope.level === level && meetingsViewScope.value === value ? 'selected' : '';
  const byDate = new Map(dates.map(date => [date, meetingsForDate(date).filter(meetingsInScope)]));
  const selectedDate = isValidIsoDate(scheduleSubViewDates.selected) ? scheduleSubViewDates.selected : todayStr();
  const selectedMeetings = meetingsForDate(selectedDate).filter(meetingsInScope);
  const filterId = document.getElementById('meetings-type-filter')?.value || '';
  const visibleSelectedMeetings = filterId ? selectedMeetings.filter(meeting => meeting.typeId === filterId) : selectedMeetings;

  document.getElementById('content').innerHTML = `<div class="meetings-view">
    <header class="meetings-header"><div><div class="eyebrow">SCHEDULE / MEETINGS</div><h1 class="page-title">Meetings</h1><p class="page-sub">Meetings are managed separately from activity planning.</p><div class="schedule-subview-switch" role="group" aria-label="Schedule content"><button type="button" class="${scheduleSubview === 'activities' ? 'active' : ''}" aria-pressed="${scheduleSubview === 'activities'}" onclick="setScheduleSubview('activities')">Activities</button><button type="button" class="active" aria-pressed="true" onclick="setScheduleSubview('meetings')">Meetings</button></div></div><div class="meetings-actions"><div class="meetings-view-mode" role="group" aria-label="Meeting calendar view"><button type="button" class="btn btn-sm${meetingsViewMode === 'week' ? ' btn-primary' : ''}" aria-pressed="${meetingsViewMode === 'week'}" onclick="showMeetingsThisWeek()">This week</button><button type="button" class="btn btn-sm${meetingsViewMode === 'month' ? ' btn-primary' : ''}" aria-pressed="${meetingsViewMode === 'month'}" onclick="showMeetingsMonth()">Month</button></div><label class="meetings-scope-filter">Show meetings for <select class="plain-select" aria-label="Filter meetings by department, section, or team" onchange="setMeetingsScopeFilter(this.value)"><option value="" ${!meetingsViewScope.level ? 'selected' : ''}>Everyone (${meetingsForScopeOption('')})</option><optgroup label="Departments">${scopeDepartments.map(value => { const option = `department::${value}`; return `<option value="${esc(option)}" ${selectedScopeOption('department', value)}>${esc(value)} (${meetingsForScopeOption(option)})</option>`; }).join('')}</optgroup><optgroup label="Sections">${scopeSections.map(value => { const option = `section::${value}`; return `<option value="${esc(option)}" ${selectedScopeOption('section', value)}>${esc(value)} (${meetingsForScopeOption(option)})</option>`; }).join('')}</optgroup><optgroup label="Teams">${scopeTeams.map(value => { const option = `team::${value}`; return `<option value="${esc(option)}" ${selectedScopeOption('team', value)}>${esc(value)} (${meetingsForScopeOption(option)})</option>`; }).join('')}</optgroup></select></label><button class="btn btn-sm" type="button" onclick="shiftMeetingMonth(-1)" aria-label="Previous month">‹</button><strong>${meetingsViewMode === 'week' ? `Week ${isoWeek(new Date(`${dates[0]}T00:00:00`))} · ${fmtShort(dates[0])} – ${fmtShort(dates[6])}` : monthStart.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</strong><button class="btn btn-sm" type="button" onclick="shiftMeetingMonth(1)" aria-label="Next month">›</button><button class="btn btn-sm" type="button" onclick="showMeetingsToday()">Today</button><button class="btn btn-primary" type="button" onclick="openMeetingEditor()">Add meeting</button></div></header>
    <div class="meetings-layout"><section class="meetings-calendar card"><div class="meetings-weekdays">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, index) => `<span class="${index >= 5 ? 'weekend' : ''}">${day}</span>`).join('')}</div><div class="meetings-month-grid${meetingsViewMode === 'week' ? ' week-view' : ''}">${dates.map(date => { const items = byDate.get(date) || []; const inMonth = meetingsViewMode === 'week' || date.slice(0,7) === scheduleSubViewDates.month.slice(0,7); const dots = items.slice(0,3).map(meeting => `<i style="--meeting-color:${esc(meetingTypes.find(type => type.id === meeting.typeId)?.color || meeting.color)}"></i>`).join(''); return `<button type="button" class="meeting-day${inMonth ? '' : ' outside-month'}${isWeekendDate(date) ? ' weekend' : ''}${date === selectedDate ? ' selected' : ''}${date === todayStr() ? ' today' : ''}" aria-pressed="${date === selectedDate}" onclick="selectMeetingDate('${date}')"><span>${Number(date.slice(8,10))}</span>${items.length ? `<small>${items.length} meeting${items.length === 1 ? '' : 's'}</small><span class="meeting-dots">${dots}</span>` : ''}</button>`; }).join('')}</div></section>
      <aside class="meetings-agenda card"><div class="meetings-agenda-heading"><div><span class="eyebrow">DAY AGENDA</span><h2>${new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h2></div><label>Type <select id="meetings-type-filter" class="plain-select" onchange="renderGrid()"><option value="">All types</option>${typeOptions}</select></label></div><div class="meeting-agenda-list">${visibleSelectedMeetings.length ? visibleSelectedMeetings.map(meeting => { const type = meetingTypes.find(item => item.id === meeting.typeId); const responsible = employees.find(employee => Number(employee.id) === Number(meeting.responsibleId)); const participants = meeting.participantIds.map(id => employees.find(employee => Number(employee.id) === Number(id))?.name).filter(Boolean); return `<button type="button" class="meeting-agenda-item status-${esc(meeting.status)}" style="--meeting-color:${esc(type?.color || meeting.color)}" onclick="openMeetingEditor('${esc(meeting.id)}')"><span class="meeting-time">${meeting.allDay ? 'All day' : `${esc(meeting.startTime || 'Time not set')}${meeting.endTime ? `–${esc(meeting.endTime)}` : ''}`}</span><span class="meeting-summary"><strong>${esc(meeting.title)}</strong><small>${esc(type?.name || 'Retired type')} · ${esc(meeting.status)}${meeting.location ? ` · ${esc(meeting.location)}` : ''}</small>${participants.length ? `<small>Participants: ${participants.map(esc).join(', ')}</small>` : ''}${responsible ? `<small>Responsible: ${esc(responsible.name)}</small>` : ''}${meeting.externalAttendees ? `<small>External: ${esc(meeting.externalAttendees)}</small>` : ''}</span><span class="meeting-edit-label">Edit</span></button>`; }).join('') : '<div class="meetings-empty"><strong>No meetings on this date</strong><span>Select another date or add a meeting.</span></div>'}</div>
      <div class="meeting-types-note"><strong>Meeting types</strong><span>${meetingTypes.map(type => `<i style="--meeting-color:${esc(type.color)}"></i>${esc(type.name)}`).join(' · ')}</span>${unlockedBossView() ? '<button type="button" class="btn btn-sm" onclick="manageMeetingTypes()">Manage types</button>' : '<small>Unlock Boss View to manage meeting types.</small>'}</div></aside></div>
  </div>`;
  const filter = document.getElementById('meetings-type-filter');
  if (filter) filter.value = filterId;
}
function updateMeetingTypeColorPreview() {
  const typeId = document.getElementById('meeting-type')?.value || '';
  const type = meetingTypes.find(item => item.id === typeId);
  const preview = document.getElementById('meeting-type-color-preview');
  if (!preview) return;
  if (!type) { preview.innerHTML = '<span class="form-hint">No meeting types configured.</span>'; return; }
  preview.innerHTML = `<span class="meeting-type-color-swatch" style="--meeting-color:${esc(type.color)}"></span><span><b>${esc(type.name)}</b><small>Color is configured in Meeting Types under Meetings.</small></span>`;
}
function meetingTypeScopeCount(typeId, scope) {
  return meetings.filter(meeting => meeting.status !== 'cancelled' && meeting.typeId === typeId && meetingMatchesScope(meeting, scope)
    && (meeting.participantIds.length > 0 || meeting.responsibleId)).length;
}
function openMeetingEditor(id = '') {
  const meeting = meetings.find(item => item.id === String(id));
  document.getElementById('meeting-id').value = meeting?.id || '';
  document.getElementById('meeting-modal-title').textContent = meeting ? 'Edit meeting series' : 'Add meeting';
  document.getElementById('meeting-title').value = meeting?.title || '';
  const retiredMeetingType = meeting && !meetingTypes.some(type => type.id === meeting.typeId) ? `<option value="${esc(meeting.typeId)}">Retired type (${esc(meeting.typeId)})</option>` : '';
  document.getElementById('meeting-type').innerHTML = `${retiredMeetingType}${meetingTypes.map(type => `<option value="${esc(type.id)}">${esc(type.name)}</option>`).join('')}`;
  document.getElementById('meeting-type').value = meeting?.typeId || meetingTypes[0]?.id || '';
  document.getElementById('meeting-status').value = meeting?.status || 'planned';
  document.getElementById('meeting-show-in-grid').checked = meeting?.showInEmployeeGrid !== false;
  document.getElementById('meeting-date').value = meeting?.date || scheduleSubViewDates.selected;
  document.getElementById('meeting-end-date').value = meeting?.endDate === meeting?.date ? '' : meeting?.endDate || '';
  document.getElementById('meeting-start-time').value = meeting?.startTime || '';
  document.getElementById('meeting-end-time').value = meeting?.endTime || '';
  document.getElementById('meeting-location').value = meeting?.location || '';
  document.getElementById('meeting-recurrence').value = meeting?.recurrence || 'none';
  document.getElementById('meeting-responsible').innerHTML = `<option value="">Unassigned</option>${[...employees].sort(comparePersonnelHierarchy).map(employee => `<option value="${employee.id}">${esc(employee.name)} · ${esc([employee.department, employeeSection(employee), employee.process, employee.team].filter(Boolean).join(' / '))}</option>`).join('')}`;
  document.getElementById('meeting-responsible').value = meeting?.responsibleId || '';
  meetingParticipantSelection = new Set(meeting?.participantIds || []);
  meetingParticipantFilter = '';
  meetingParticipantSearch = '';
  for (const field of ['department', 'section', 'process', 'team']) meetingParticipantHierarchyFilters[field] = '';
  renderMeetingParticipants();
  document.getElementById('meeting-external-attendees').value = meeting?.externalAttendees || '';
  document.getElementById('meeting-notes').value = meeting?.notes || '';
  document.getElementById('meeting-delete').style.display = meeting ? '' : 'none';
  document.getElementById('meeting-modal').classList.add('open');
  updateMeetingTypeColorPreview();
  setTimeout(() => document.getElementById('meeting-title').focus(), 20);
}
function renderMeetingParticipants() {
  const container = document.getElementById('meeting-participants');
  if (!container) return;
  meetingParticipantHierarchyFilters.search = meetingParticipantSearch;
  const visible = employees.filter(employee => {
    const sectionScope = !meetingParticipantFilter || (meetingParticipantFilter.startsWith('department::')
      ? String(employee.department || '').trim() === meetingParticipantFilter.slice('department::'.length)
      : employeeSection(employee) === meetingParticipantFilter.slice('section::'.length));
    return sectionScope && personnelPickerMatches(employee, meetingParticipantHierarchyFilters);
  }).sort(comparePersonnelHierarchy);
  const grouped = new Map();
  visible.forEach(employee => {
    const department = String(employee.department || '').trim() || 'Unassigned department';
    const section = employeeSection(employee) || 'Direct personnel';
    const key = `${department}\u0000${section}`;
    if (!grouped.has(key)) grouped.set(key, { department, section, people: [] });
    grouped.get(key).people.push(employee);
  });
  const markedCount = meetingParticipantSelection.size;
  const filterMarkup = ['department', 'section', 'process', 'team'].map(field => `<label>${field[0].toUpperCase()}${field.slice(1)}<select id="meeting-hierarchy-${field}" class="plain-select" aria-label="Filter by ${field}" onchange="setMeetingHierarchyFilter('${field}',this.value)"></select></label>`).join('');
  container.innerHTML = `<div class="meeting-participant-toolbar"><label>Search<input type="search" aria-label="Search personnel" placeholder="Search personnel…" value="${esc(meetingParticipantSearch)}" oninput="searchMeetingParticipants(this.value)"></label>${filterMarkup}<button type="button" class="btn btn-sm" onclick="setVisibleMeetingParticipants(true)">Select shown</button><button type="button" class="btn btn-sm" onclick="setVisibleMeetingParticipants(false)">Clear shown</button></div><div class="meeting-participant-summary">${markedCount} selected · ${visible.length} shown</div>${visible.length ? [...grouped.values()].map(group => `<section class="meeting-participant-group"><strong>${esc(group.department)} <span>· ${esc(group.section)}</span></strong>${group.people.map(employee => `<label><input type="checkbox" value="${employee.id}" ${meetingParticipantSelection.has(Number(employee.id)) ? 'checked' : ''} onchange="toggleMeetingParticipant(${employee.id},this.checked)"><span>${esc(employee.name)}${employee.role ? ` <small>· ${esc(employee.role)}</small>` : ''}</span></label>`).join('')}</section>`).join('') : '<span class="form-hint">No personnel match this filter.</span>'}`;
  populatePersonnelPickerFilters('meeting-hierarchy', employees, meetingParticipantHierarchyFilters);
}
function setMeetingHierarchyFilter(field, value) {
  if (!['department', 'section', 'process', 'team'].includes(field)) return;
  meetingParticipantHierarchyFilters[field] = String(value || '');
  renderMeetingParticipants();
}
function setMeetingParticipantFilter(value) {
  meetingParticipantFilter = String(value || '');
  for (const field of ['department', 'section', 'process', 'team']) meetingParticipantHierarchyFilters[field] = '';
  renderMeetingParticipants();
}
function searchMeetingParticipants(value) {
  meetingParticipantSearch = String(value || '');
  renderMeetingParticipants();
  const input = document.querySelector('#meeting-participants input[type="search"]');
  if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
}
function setVisibleMeetingParticipants(checked) {
  const visibleIds = [...document.querySelectorAll('#meeting-participants input[type="checkbox"]')].map(input => Number(input.value));
  visibleIds.forEach(id => checked ? meetingParticipantSelection.add(id) : meetingParticipantSelection.delete(id));
  renderMeetingParticipants();
}
function toggleMeetingParticipant(id, checked) {
  const employeeId = Number(id);
  if (checked) meetingParticipantSelection.add(employeeId);
  else meetingParticipantSelection.delete(employeeId);
  renderMeetingParticipants();
}
async function saveMeeting() {
  const id = document.getElementById('meeting-id').value;
  const title = document.getElementById('meeting-title').value.trim();
  const date = document.getElementById('meeting-date').value;
  const endDate = document.getElementById('meeting-end-date').value || date;
  const recurrence = document.getElementById('meeting-recurrence').value;
  const dateField = document.getElementById('meeting-date');
  const endDateField = document.getElementById('meeting-end-date');
  const nativeDateValid = Boolean(dateField?.valueAsDate && !Number.isNaN(dateField.valueAsDate.getTime()));
  const nativeEndDateValid = !endDateField?.value || Boolean(endDateField.valueAsDate && !Number.isNaN(endDateField.valueAsDate.getTime()));
  if (!nativeDateValid || !nativeEndDateValid) { showToast('Choose valid meeting dates using the date picker.', 4500); return; }
  if (!title || !isValidIsoDate(date) || !isValidIsoDate(endDate) || endDate < date) { alert('Enter a title and valid meeting date range.'); return; }
  const startTime = document.getElementById('meeting-start-time').value;
  const endTime = document.getElementById('meeting-end-time').value;
  if ((startTime && !endTime) || (!startTime && endTime) || (startTime && endDate === date && endTime <= startTime)) { alert('Enter a valid start and end time.'); return; }
  const weeklyDay = new Date(`${date}T00:00:00`).getDay();
  const seriesEndDate = endDate > date ? endDate : '';
  const selectedParticipants = [...meetingParticipantSelection].filter(id => employees.some(employee => Number(employee.id) === Number(id)));
  const record = { id: id || `meeting-${globalThis.crypto?.randomUUID?.() || `local-${Date.now()}-${Math.random().toString(16).slice(2)}`}`, title, typeId: document.getElementById('meeting-type').value, date, endDate: seriesEndDate, startTime, endTime, allDay: !startTime, location: document.getElementById('meeting-location').value.trim(), recurrence, status: document.getElementById('meeting-status').value, showInEmployeeGrid: document.getElementById('meeting-show-in-grid').checked, responsibleId: Number(document.getElementById('meeting-responsible').value) || null, participantIds: selectedParticipants, externalAttendees: document.getElementById('meeting-external-attendees').value.trim(), notes: document.getElementById('meeting-notes').value.trim(), weekday: weeklyDay, color: meetingTypes.find(type => type.id === document.getElementById('meeting-type').value)?.color || '#2563eb' };
  const saved = await mutateState('saveMeeting', () => {
    if (id) meetings = meetings.map(meeting => meeting.id === id ? record : meeting);
    else meetings.push(record);
  });
  if (!saved || !meetings.some(meeting => meeting.id === record.id)) return;
  scheduleSubViewDates.month = `${date.slice(0,7)}-01`;
  scheduleSubViewDates.selected = date;
  closeModal('meeting-modal');
  renderGrid();
}
async function deleteMeetingFromEditor() {
  const id = document.getElementById('meeting-id').value;
  const meeting = meetings.find(item => item.id === id);
  if (!meeting || !confirm(`Delete the ${meeting.recurrence === 'none' ? 'meeting' : 'entire recurring series'} “${meeting.title}”?`)) return;
  await mutateState('deleteMeeting', () => { meetings = meetings.filter(item => item.id !== id); });
  closeModal('meeting-modal');
  renderGrid();
}
async function manageMeetingTypes() {
  if (!unlockedBossView()) { showToast('Unlock Boss View to manage meeting types.', 4000); return; }
  const definition = meetingTypes.map(type => `${type.id}|${type.name}|${type.color}`).join('\n');
  const updated = prompt('Meeting types — one per line as id|name|#hex-color. Retired types remain readable on existing meetings.', definition);
  if (updated === null) return;
  const parsed = updated.split(/\r?\n/).map((line, index) => {
    const [rawId, rawName, rawColor] = line.split('|');
    const name = String(rawName || '').trim();
    if (!name) return null;
    return { id: String(rawId || `meeting-type-${index + 1}`).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 64), name, color: normalizeHexColor(rawColor, '#64748b') };
  }).filter(Boolean);
  const ids = parsed.map(type => type.id);
  if (!parsed.length || new Set(ids).size !== ids.length) { alert('Add at least one meeting type and use unique IDs.'); return; }
  const parsedIdSet = new Set(ids);
  const meetingTypeInUse = meetings.some(meeting => !parsedIdSet.has(meeting.typeId));
  if (meetingTypeInUse && !confirm('One or more meeting types in use will be removed. Existing meetings keep their saved color and show as retired types. Continue?')) return;
  await mutateState('manageMeetingTypes', () => {
    const colorById = new Map(parsed.map(type => [type.id, type.color]));
    meetingTypes = normalizeMeetingTypes(parsed);
    meetings = meetings.map(meeting => colorById.has(meeting.typeId)
      ? { ...meeting, color: colorById.get(meeting.typeId) }
      : meeting);
  });
  renderGrid();
}
function showAllEmployees() {
  hiddenEmployees.clear();
  saveGridPreferences();
  renderPage();
}

// ═══ GRID RANGE SELECTION ════════════════════════════════════════════════════
function datesBetween(a, b) {
  const start = a <= b ? a : b, end = a <= b ? b : a;
  const result = [];
  for (const d = new Date(start + 'T00:00:00'); fmt(d) <= end; d.setDate(d.getDate() + 1)) result.push(fmt(d));
  return result;
}
function activityCellFromEl(el) {
  return el?.closest?.('td.activity-select-cell') || null;
}
function paintActivityRangeSelection() {
  if (!activityRangeSelection.rowKey) return;
  const start = activityRangeSelection.startDate <= activityRangeSelection.endDate ? activityRangeSelection.startDate : activityRangeSelection.endDate;
  const end = activityRangeSelection.startDate <= activityRangeSelection.endDate ? activityRangeSelection.endDate : activityRangeSelection.startDate;
  document.querySelectorAll(`td.activity-select-cell[data-row-key="${activityRangeSelection.rowKey}"]`).forEach(cell => {
    cell.classList.toggle('cell-selected', cell.dataset.date >= start && cell.dataset.date <= end);
  });
}
function clearActivityRangeSelection() {
  activityRangeSelection = { active: false, rowKey: null, startDate: null, endDate: null, dates: [] };
  document.querySelectorAll('td.activity-select-cell.cell-selected').forEach(cell => cell.classList.remove('cell-selected'));
}
function onActivityRangeDragMove(event) {
  if (!activityRangeSelection.active) return;
  const el = document.elementFromPoint(event.clientX, event.clientY);
  const cell = activityCellFromEl(el);
  if (!cell) return;
  const rowKey = cell.dataset.rowKey;
  const date = cell.dataset.date;
  if (!rowKey || !date || rowKey !== activityRangeSelection.rowKey) return;
  if (date === activityRangeSelection.endDate) return;
  activityRangeSelection.endDate = date;
  activityRangeSelection.dates = datesBetween(activityRangeSelection.startDate, date);
  paintActivityRangeSelection();
}
function finishActivityRangeSelection(event) {
  document.removeEventListener('pointermove', onActivityRangeDragMove);
  document.removeEventListener('pointerup', finishActivityRangeSelection);
  document.removeEventListener('pointercancel', finishActivityRangeSelection);
  if (!activityRangeSelection.active) return;
  activityRangeSelection.active = false;
  if (event.type === 'pointercancel' || activityRangeSelection.dates.length < 2) {
    clearActivityRangeSelection();
    return;
  }
  suppressActivityCellClick = true;
  openActivityFromRange(activityRangeSelection.dates);
  clearActivityRangeSelection();
}
function startActivityRangeSelection(event, rowKey, date) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  event.currentTarget.setPointerCapture(event.pointerId);
  suppressActivityCellClick = false;
  activityRangeSelection = { active: true, rowKey, startDate: date, endDate: date, dates: [date] };
  paintActivityRangeSelection();
  document.addEventListener('pointermove', onActivityRangeDragMove);
  document.addEventListener('pointerup', finishActivityRangeSelection);
  document.addEventListener('pointercancel', finishActivityRangeSelection);
}
function handleActivityCellClick(event, actId) {
  if (suppressActivityCellClick) {
    suppressActivityCellClick = false;
    event.stopPropagation();
    return;
  }
  openActModal(actId);
}
function paintCellSelection() {
  if (cellSelection.empId === null) return;
  const start = cellSelection.startDate <= cellSelection.endDate ? cellSelection.startDate : cellSelection.endDate;
  const end = cellSelection.startDate <= cellSelection.endDate ? cellSelection.endDate : cellSelection.startDate;
  document.querySelectorAll(`td.status-cell[data-empid="${cellSelection.empId}"]`).forEach(cell => {
    cell.classList.toggle('cell-selected', cell.dataset.date >= start && cell.dataset.date <= end);
  });
}
function clearCellSelection() {
  cellSelection = { active: false, empId: null, startDate: null, endDate: null, dates: [] };
  document.querySelectorAll('.cell-selected').forEach(cell => cell.classList.remove('cell-selected'));
}
function cellFromEl(el) {
  return el?.closest?.('td.status-cell') || null;
}
function onDragMove(event) {
  if (!cellSelection.active) return;
  const el = document.elementFromPoint(event.clientX, event.clientY);
  const cell = cellFromEl(el);
  if (!cell) return;
  const empId = +cell.dataset.empid;
  const date = cell.dataset.date;
  if (!date || empId !== cellSelection.empId) return;
  if (date === cellSelection.endDate) return;
  cellSelection.endDate = date;
  cellSelection.dates = datesBetween(cellSelection.startDate, date);
  paintCellSelection();
}
function finishCellSelection(event) {
  document.removeEventListener('pointermove', onDragMove);
  document.removeEventListener('pointerup',     finishCellSelection);
  document.removeEventListener('pointercancel', finishCellSelection);
  if (!cellSelection.active) return;
  cellSelection.active = false;
  if (event.type === 'pointercancel') return;
  const empId = cellSelection.empId;
  const dates = [...cellSelection.dates];
  _showPicker(event, empId, dates);
  suppressCellClick = true;
}
function startCellSelection(event, empId, date) {
  if (event.button !== 0) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  suppressCellClick = false;
  pendingRangeSelection = null;
  cellSelection = { active: true, empId, startDate: date, endDate: date, dates: [date] };
  paintCellSelection();
  document.addEventListener('pointermove',   onDragMove);
  document.addEventListener('pointerup',     finishCellSelection);
  document.addEventListener('pointercancel', finishCellSelection);
}
function paintHolidayRangeSelection() {
  if (!holidayRangeSelection.startDate || !holidayRangeSelection.endDate) return;
  const start = holidayRangeSelection.startDate <= holidayRangeSelection.endDate ? holidayRangeSelection.startDate : holidayRangeSelection.endDate;
  const end = holidayRangeSelection.startDate <= holidayRangeSelection.endDate ? holidayRangeSelection.endDate : holidayRangeSelection.startDate;
  document.querySelectorAll('td.holiday-select-cell').forEach(cell => {
    cell.classList.toggle('holiday-range-selected', cell.dataset.date >= start && cell.dataset.date <= end);
  });
}
function clearHolidayRangeSelection() {
  holidayRangeSelection = { active: false, startDate: null, endDate: null, dates: [] };
  document.querySelectorAll('.holiday-range-selected').forEach(cell => cell.classList.remove('holiday-range-selected'));
}
function onHolidayRangeDragMove(event) {
  if (!holidayRangeSelection.active) return;
  const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('td.holiday-select-cell');
  if (!cell?.dataset.date || cell.dataset.date === holidayRangeSelection.endDate) return;
  holidayRangeSelection.endDate = cell.dataset.date;
  holidayRangeSelection.dates = datesBetween(holidayRangeSelection.startDate, cell.dataset.date);
  paintHolidayRangeSelection();
}
function finishHolidayRangeSelection(event) {
  document.removeEventListener('pointermove', onHolidayRangeDragMove);
  document.removeEventListener('pointerup', finishHolidayRangeSelection);
  document.removeEventListener('pointercancel', finishHolidayRangeSelection);
  if (!holidayRangeSelection.active) return;
  const dates = [...holidayRangeSelection.dates];
  const startDate = dates[0];
  const endDate = dates[dates.length - 1];
  holidayRangeSelection.active = false;
  if (event.type === 'pointercancel' || dates.length < 2) {
    clearHolidayRangeSelection();
    return;
  }
  clearHolidayRangeSelection();
  pendingHolidayRange = { startDate, endDate };
  openHolidayModal();
}
function startHolidayRangeSelection(event, date) {
  if (event.button !== 0 || !date) return;
  event.preventDefault();
  event.stopPropagation();
  event.currentTarget.setPointerCapture?.(event.pointerId);
  holidayRangeSelection = { active: true, startDate: date, endDate: date, dates: [date] };
  paintHolidayRangeSelection();
  document.addEventListener('pointermove', onHolidayRangeDragMove);
  document.addEventListener('pointerup', finishHolidayRangeSelection);
  document.addEventListener('pointercancel', finishHolidayRangeSelection);
}

// ═══ STATUS PICKER ═══════════════════════════════════════════════════════════
function _showPicker(event, empId, dates) {
  const sameSelection = pickerEmpId === empId && pickerDates.length === dates.length && pickerDates.every((date, index) => date === dates[index]);
  pickerEmpId = empId;
  pickerDates = dates;
  pickerDate = dates[0];
  if (!sameSelection) {
    pickerOvertimeExpanded = false;
    document.getElementById('pk-overtime-toggle').setAttribute('aria-expanded', 'false');
  }
  pickerSelectedStatus = null;
  document.getElementById('pk-overtime-toggle').style.display = bossSessionActive ? 'none' : '';
  document.getElementById('pk-unavailable-section').style.display = bossSessionActive ? 'none' : '';
  pickerWorkTimeLifecycles = {};
  const emp = empById(empId);
  const dateLabel = pickerDates.length > 1
    ? `${fmtMed(pickerDates[0])} – ${fmtMed(pickerDates[pickerDates.length - 1])} (${pickerDates.length} days)`
    : fmtMed(pickerDate);
  document.getElementById('pk-head').innerHTML = `<b>${esc(emp?.name || '')}</b>${dateLabel}`;
  const unavailableEntries = pickerDates.map(date => cellUnavailable(empId, date));
  const allUnavailable = unavailableEntries.length > 0 && unavailableEntries.every(Boolean);
  const unavailableTitle = unavailableEntries.some(Boolean)
    ? `${allUnavailable ? 'Clear' : 'Mark'} unavailable`
    : 'Mark employee unavailable for selected date(s)';
  document.getElementById('pk-unavailable-section').innerHTML = `<button type="button" class="pk-btn pk-unavailable-code" aria-pressed="${allUnavailable}" title="${esc(unavailableTitle)}" onclick="toggleEmployeeUnavailable()"><span class="pk-initial">${allUnavailable ? '×' : 'U'}</span><span class="pk-status-label">Unavailable${unavailableEntries.some(Boolean) && !allUnavailable ? ' · some selected' : ''}</span></button>`;
  document.getElementById('pk-unavailable-section').style.display = bossSessionActive || pickerSelectedStatus ? 'none' : '';

  const acts = activities.filter(act => actParticipantIds(act).includes(empId) && pickerDates.some(date => date >= act.startDate && date <= act.endDate));
  const entry = getEntryObj(`${empId}_${pickerDate}`);
  const lockedBillableDates = pickerDates.filter(date => acts.some(activity => assignmentWorkCodeIsLocked(empId, date, activity.id)));
  const lockedDatesMessage = lockedBillableDates.length
    ? `<div class="pk-lock-notice" role="status">🔒 ${lockedBillableDates.length === pickerDates.length ? 'Billable work is locked on' : 'Some billable work is locked on'} ${lockedBillableDates.map(fmtMed).join(', ')} until Boss View is unlocked.</div>`
    : '';
  pickerStatusLifecycle = entry?.lifecycle || 'confirmed';
  if (bossSessionActive) {
    document.getElementById('pk-status-section').style.display = 'none';
    document.getElementById('pk-duration-section').style.display = 'none';
    document.getElementById('pk-note-section').innerHTML = '';
    document.getElementById('pk-overtime-section').innerHTML = '';
    document.getElementById('pk-overtime-toggle').style.display = 'none';
    document.getElementById('pk-clear-btn').style.display = 'none';
    document.getElementById('pk-add-activity-btn').style.display = currentPage === 'grid' ? 'flex' : 'none';
    document.getElementById('pk-add-activity-btn').innerHTML = `${svgIcon('plus')} Add activity${pickerDates.length > 1 ? ' for selected dates' : ''}`;
  } else {
    document.getElementById('pk-overtime-toggle').style.display = '';
    document.getElementById('pk-status-section').style.display = 'flex';
    const btns = document.getElementById('pk-status-btns');
    btns.innerHTML = statuses.length
      ? statuses.map(s => `<button class="pk-btn${entry?.status === s.key ? ' pk-sel' : ''}" title="${esc(s.label)}" style="${statusStyle(s.color)};border:1px solid ${s.color}50${entry?.status === s.key && statusEntryIsPlanned(entry) ? ';background:repeating-linear-gradient(135deg,' + s.color + '30 0 5px,' + s.color + '12 5px 10px)' : ''}" onclick="pickStatusById(${s.id})"><span class="pk-initial">${esc(s.abbr)}</span><span class="pk-status-label">${esc(s.label)}</span></button>`).join('')
      : '<div style="padding:4px 6px;font-size:11.5px;color:var(--muted)">No daily statuses configured.</div>';
    document.getElementById('pk-duration-section').style.display = 'none';
    document.getElementById('pk-time').value = (entry?.durationType === 'time' && entry.time) ? entry.time : '';
    const cellNotes = pickerDates.map(date => cellNotesMap[`${empId}_${date}`] || '');
    const sharedCellNote = cellNotes.length && cellNotes.every(note => note === cellNotes[0]) ? cellNotes[0] : '';
    document.getElementById('pk-note-section').innerHTML = `<div class="pk-sep"></div><div class="pk-label">Cell note</div><div class="pk-shift-box"><div class="pk-field"><span class="pk-field-label">Note${pickerDates.length > 1 ? ' for selected dates' : ''}</span><textarea class="pk-input" id="pk-cell-note" maxlength="240" rows="2" placeholder="Meeting, absence reason, or other context">${esc(sharedCellNote)}</textarea></div><div class="pk-save-row"><button class="pk-clear" ${cellNotes.some(Boolean) ? '' : 'disabled'} onclick="removeCellNote()">Remove note</button><button class="btn btn-sm btn-primary" onclick="saveCellNote()">Save</button></div></div>`;
    const overtimeEntries = pickerDates.map(date => overtimeMap[`${empId}_${date}`]).filter(Boolean);
    const sharedOvertimeHours = overtimeEntries.length === pickerDates.length && overtimeEntries.every(item => item.hours === overtimeEntries[0].hours)
      ? overtimeEntries[0].hours
      : '';
    const sharedOvertimeNote = overtimeEntries.length === pickerDates.length && overtimeEntries.every(item => item.note === overtimeEntries[0].note)
      ? overtimeEntries[0].note
      : '';
    const overtimeExpanded = pickerOvertimeExpanded;
    document.getElementById('pk-overtime-toggle').setAttribute('aria-expanded', String(overtimeExpanded));
    document.getElementById('pk-overtime-section').innerHTML = `
      <div class="pk-shift-box pk-overtime-editor" style="display:${overtimeExpanded ? 'flex' : 'none'}">
        <div class="pk-field"><span class="pk-field-label">Hours${pickerDates.length > 1 ? ' per selected day' : ''}</span><input class="pk-input" id="pk-overtime-hours" type="text" inputmode="decimal" placeholder="e.g. 2.5" value="${esc(sharedOvertimeHours)}"></div>
        <div class="pk-field"><span class="pk-field-label">Reason (optional)</span><input class="pk-input" id="pk-overtime-note" type="text" maxlength="120" placeholder="Reason or context" value="${esc(sharedOvertimeNote)}"></div>
        <div class="pk-save-row"><button class="pk-clear" ${overtimeEntries.length ? '' : 'disabled'} onclick="removeOvertime()">Remove OT</button><button class="btn btn-sm btn-primary" onclick="saveOvertime()">Save overtime</button></div>
      </div>`;
    const hasCellActivity = activities.some(act => actParticipantIds(act).includes(empId) && pickerDate >= act.startDate && pickerDate <= act.endDate && (() => { const assignment = activityAssignment(`${empId}_${pickerDate}_${act.id}`); return assignment.assigned === true && !assignment.excluded; })());
    const hasUnavailable = unavailableEntries.some(Boolean);
    document.getElementById('pk-clear-btn').style.display = (entry || hasCellActivity || overtimeEntries.length || cellNotes.some(Boolean) || hasUnavailable) ? 'block' : 'none';
    document.getElementById('pk-clear-label').textContent = pickerDates.length > 1 ? 'Clear all selected cells' : 'Clear cell';
    document.getElementById('pk-add-activity-btn').style.display = pickerDates.length > 1 ? 'flex' : 'none';
  }

  const sect = document.getElementById('pk-shift-section');
  if (!bossSessionActive && appSettings.shiftRotationEnabled === true && pickerDates.some(date => rotationRecord(empId, date))) {
    const firstRotation = pickerDates.map(date => rotationRecord(empId, date)).find(Boolean);
    const selectedRotation = firstRotation?.shift || '';
    sect.innerHTML = `<div class="pk-sep"></div><div class="pk-label">Shift Rotation${pickerDates.length > 1 ? ' for selected dates' : ''}</div><div class="pk-shift-box"><div class="pk-shift-options">
      ${['day','evening','night','turn','leave'].map(shift => `<button class="pk-chip${selectedRotation === shift ? ' sel' : ''}" onclick="setRotationFromPicker('${shift}')">${esc(rotationShiftMeta(shift).label)}</button>`).join('')}
      <button class="pk-chip" onclick="setRotationFromPicker('')">Clear rotation</button>
    </div></div>`;
  } else if (!bossSessionActive && appSettings.shiftRotationEnabled === true && currentPage === 'shift-rotation') {
    sect.innerHTML = `<div class="pk-sep"></div><div class="pk-label">Shift Rotation${pickerDates.length > 1 ? ' for selected dates' : ''}</div><div class="pk-shift-box"><div class="pk-shift-options">
      ${['day','evening','night','turn','leave'].map(shift => `<button class="pk-chip" onclick="setRotationFromPicker('${shift}')">${esc(rotationShiftMeta(shift).label)}</button>`).join('')}
      <button class="pk-chip" onclick="setRotationFromPicker('')">Clear rotation</button>
    </div></div>`;
  } else if (bossSessionActive && !acts.length) {
    const status = entry ? siFor(entry.status) : null;
    const statusCheckState = status ? bossCheckState(empId, 'status', status.key) : 'none';
    const statusItem = status ? `<div class="pk-shift-box">
        <div class="pk-shift-title"><span class="pk-color-dot" style="background:${status.color}"></span><span>Daily code: ${esc(status.label)}${status.isAbsence ? ' (absence)' : ''}</span></div>
        <div class="pk-save-row"><button class="pk-chip${statusCheckState !== 'none' ? ' sel' : ''}" type="button" onclick="toggleBossCheck(${empId},'status',${esc(JSON.stringify(status.key))})">${statusCheckState === 'all' ? '✓ Checked' : (statusCheckState === 'some' ? '◐ Partly checked' : 'Mark checked')}</button></div>
      </div>` : '';
    const activityItems = acts.map(act => {
      const checkState = bossCheckState(empId, 'activity', act.id);
      return `<div class="pk-shift-box">
        <div class="pk-shift-title"><span class="act-dot" style="background:${act.color};width:9px;height:9px"></span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(act.name)}${act.abbreviation ? ` (${esc(act.abbreviation)})` : ''}</span></div>
        <div class="pk-save-row"><button class="pk-chip${checkState !== 'none' ? ' sel' : ''}" onclick="toggleBossCheck(${empId},'activity',${act.id})">${checkState === 'all' ? '✓ Checked' : (checkState === 'some' ? '◐ Partly checked' : 'Mark checked')}</button></div>
      </div>`;
    }).join('');
    sect.innerHTML = statusItem || activityItems ? '<div class="pk-sep"></div><div class="pk-label">Work schedule check</div>' + statusItem + activityItems : '';
  } else if (acts.length) {
    const status = bossSessionActive && entry ? siFor(entry.status) : null;
    const statusCheckState = status ? bossCheckState(empId, 'status', status.key) : 'none';
    const statusCheckItem = status ? `<div class="pk-shift-box"><div class="pk-shift-title"><span class="pk-color-dot" style="background:${status.color}"></span><span>Daily code: ${esc(status.label)}${status.isAbsence ? ' (absence)' : ''}</span></div><div class="pk-save-row"><button class="pk-chip${statusCheckState !== 'none' ? ' sel' : ''}" type="button" onclick="toggleBossCheck(${empId},'status',${esc(JSON.stringify(status.key))})">${statusCheckState === 'all' ? '✓ Checked' : (statusCheckState === 'some' ? '◐ Partly checked' : 'Mark checked')}</button></div></div>` : '';
    sect.innerHTML = (statusCheckItem ? '<div class="pk-sep"></div><div class="pk-label">Work schedule check</div>' + statusCheckItem : '') + '<div class="pk-sep"></div><div class="pk-label">Activity assignment</div>' + acts.map(act => {
      const firstDate = pickerDates.find(date => date >= act.startDate && date <= act.endDate) || pickerDate;
      const assignmentKey = `${empId}_${firstDate}_${act.id}`;
      const assignment = activityAssignment(assignmentKey);
      const workTimeLifecycle = assignment.lifecycle || 'confirmed';
      const activityCheckState = bossSessionActive ? bossCheckState(empId, 'activity', act.id) : 'none';
      pickerWorkTimeLifecycles[act.id] = workTimeLifecycle;
      const selectedCode = (appSettings.workCodes || []).find(code => code.id === assignment.workCodeId);
      const rawShift = assignment.shift || '';
      const selectedShift = !assignment.assigned || assignment.excluded
        ? ''
        : (!assignment.shift
          ? 'normal'
          : (['normal', 'day', 'evening', 'night', 'turn'].includes(rawShift) ? rawShift : 'custom'));
      const assignmentSummary = assignment.assigned && !assignment.excluded
        ? [selectedCode ? `${selectedCode.abbreviation} · ${selectedCode.name}` : '', selectedShift === 'normal' ? 'Normal Hours' : selectedShift && selectedShift !== 'custom' ? selectedShift[0].toUpperCase() + selectedShift.slice(1) : selectedShift === 'custom' ? assignment.shift : ''].filter(Boolean).join(' · ')
        : 'Not assigned';
      return `<details class="pk-assignment-card">
        <summary class="pk-assignment-summary"><span class="act-dot" style="background:${act.color};width:9px;height:9px"></span><span class="pk-assignment-name">${esc(act.name)}${act.abbreviation ? ` (${esc(act.abbreviation)})` : ''}</span><span class="pk-assignment-current">${esc(assignmentSummary)}</span>${svgIcon('chevronDown')}</summary>
        <div class="pk-assignment-editor">
        <div class="pk-field"><span class="pk-field-label">Work Code</span>
          <input id="pk-code-${act.id}" type="hidden" value="${esc(assignment.workCodeId || '')}">
          <details class="pk-code-menu" id="pk-code-menu-${act.id}">
            <summary><span class="pk-color-dot" id="pk-code-dot-${act.id}" style="background:${selectedCode?.color || '#94a3b8'}"></span><span id="pk-code-label-${act.id}">${selectedCode ? `${esc(selectedCode.abbreviation)} · ${esc(selectedCode.name)}` : 'Select code'}</span>${svgIcon('chevronDown')}</summary>
            <div class="pk-code-options">${sortedPlanningItems(appSettings.workCodes).map(code => `<button type="button" class="pk-code-option${assignment.workCodeId === code.id ? ' sel' : ''}" data-work-code-id="${esc(code.id)}" onclick="selectPickerWorkCode(${act.id},this.dataset.workCodeId)"><span class="pk-color-dot" style="background:${code.color}"></span><span>${esc(code.abbreviation)} · ${esc(code.name)}</span></button>`).join('')}</div>
          </details>
        </div>
        <div class="pk-field"><span class="pk-field-label">Work-time status</span><div class="pk-shift-options" id="pk-work-time-state-${act.id}" data-lifecycle="${workTimeLifecycle}"><button class="pk-chip${workTimeLifecycle === 'confirmed' ? ' sel' : ''}" type="button" onclick="setPickerWorkTimeLifecycle(${act.id},'confirmed')">Confirmed</button><button class="pk-chip${workTimeLifecycle === 'planned' ? ' sel' : ''}" type="button" onclick="setPickerWorkTimeLifecycle(${act.id},'planned')">Planned</button></div><div class="form-hint">Applies to this employee’s work time, not the activity status.</div></div>
        <div id="pk-admin-${act.id}">${pickerAdministrativeField(act.id, selectedCode, assignment.administrativeTime)}</div>
        <div class="pk-field"><span class="pk-field-label">Shift Type</span><div class="pk-shift-options" id="pk-shifts-${act.id}" data-shift="${esc(selectedShift === 'custom' ? assignment.shift : selectedShift)}">
          <button class="pk-chip${selectedShift === 'normal' ? ' sel' : ''}" onclick="selectPickerShift(${act.id},'normal')">Normal Hours (NA)</button>
          <button class="pk-chip${selectedShift === 'day' ? ' sel' : ''}" onclick="selectPickerShift(${act.id},'day')">${svgIcon('sun')} Day</button>
           <button class="pk-chip${selectedShift === 'evening' ? ' sel' : ''}" onclick="selectPickerShift(${act.id},'evening')">${svgIcon('evening')} Mid-day / Evening</button>
          <button class="pk-chip${selectedShift === 'night' ? ' sel' : ''}" onclick="selectPickerShift(${act.id},'night')">${svgIcon('moon')} Night</button>
          <button class="pk-chip${selectedShift === 'turn' ? ' sel' : ''}" onclick="selectPickerShift(${act.id},'turn')">${shiftChangeIcon('')} Turnaround</button>
          <button class="pk-chip${selectedShift === 'custom' ? ' sel' : ''}" onclick="selectPickerShift(${act.id},'custom')">Custom</button>
        </div><div id="pk-custom-shift-wrap-${act.id}" style="display:${selectedShift === 'custom' ? 'block' : 'none'}"><input class="pk-input" id="pk-custom-shift-${act.id}" type="text" placeholder="1500-2000" value="${esc(selectedShift === 'custom' ? assignment.shift : '')}" oninput="document.getElementById('pk-shifts-${act.id}').dataset.shift=this.value.trim()"><div class="form-hint">Expected format: HHMM-HHMM, for example 1500-2000.</div></div></div>
          </div><div id="pk-custom-shift-wrap-${act.id}" style="display:${selectedShift === 'custom' ? 'block' : 'none'}"><input class="pk-input" id="pk-custom-shift-${act.id}" type="text" placeholder="1500-2000" value="${esc(selectedShift === 'custom' ? assignment.shift : '')}" oninput="document.getElementById('pk-shifts-${act.id}').dataset.shift=this.value.trim()"><div class="form-hint">Expected format: HHMM-HHMM, for example 1500-2000.</div></div></div>
        <div class="pk-save-row">
          <button class="pk-clear" ${assignment.assigned && !assignment.excluded ? '' : 'disabled'} onclick="clearActivityAssignment(${empId},${act.id})">${assignment.assigned && !assignment.excluded ? `Remove from ${esc(act.abbreviation || act.name)}` : 'Not assigned'}</button>
          ${bossSessionActive ? `<button class="pk-chip${activityCheckState !== 'none' ? ' sel' : ''}" type="button" onclick="toggleBossCheck(${empId},'activity',${act.id})">${activityCheckState === 'all' ? '✓ Checked' : (activityCheckState === 'some' ? '◐ Partly checked' : 'Mark checked')}</button>` : ''}
          <button class="btn btn-sm btn-primary" onclick="saveActivityAssignment(${empId},${act.id})">Set</button>
        </div>
        </div>
      </details>`;
    }).join('');
  } else sect.innerHTML = '';

  sect.insertAdjacentHTML('afterbegin', lockedDatesMessage);
  const picker = document.getElementById('picker');
  picker.classList.add('open');
  const pad = 8;
  const pointedCell = event ? cellFromEl(document.elementFromPoint(event.clientX, event.clientY)) : null;
  const fallbackCell = document.querySelector(`td.status-cell[data-empid="${empId}"][data-date="${pickerDate}"]`);
  const anchor = (pointedCell?.dataset.empid === String(empId) ? pointedCell : fallbackCell)?.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportLeft = viewport?.offsetLeft ?? 0;
  const viewportTop = viewport?.offsetTop ?? 0;
  const viewportWidth = viewport?.width ?? window.innerWidth;
  const viewportHeight = viewport?.height ?? window.innerHeight;
  const viewportRight = viewportLeft + viewportWidth;
  const viewportBottom = viewportTop + viewportHeight;
  const appScale = appZoom / 100;
  picker.style.maxHeight = `${Math.max(0, viewportHeight - pad * 2) / appScale}px`;
  picker.style.left = '0px'; picker.style.top = '0px';
  const pickerRect = picker.getBoundingClientRect();
  const pw = pickerRect.width, ph = pickerRect.height;
  const pointerX = event?.clientX || viewportLeft + viewportWidth / 2;
  const pointerY = event?.clientY || viewportTop + viewportHeight / 2;
  const preferredLeft = anchor ? anchor.right + 6 : pointerX;
  const left = preferredLeft + pw <= viewportRight - pad
    ? preferredLeft
    : (anchor ? anchor.left - pw - 6 : pointerX - pw);
  const visibleLeft = Math.max(viewportLeft + pad, Math.min(left, viewportRight - pw - pad));
  const visibleTop = Math.max(viewportTop + pad, Math.min(anchor?.top ?? pointerY, viewportBottom - ph - pad));
  picker.style.left = `${visibleLeft / appScale}px`;
  picker.style.top = `${visibleTop / appScale}px`;
}
function openActivityFromSelection() {
  if (!pickerDates.length) return;
  const blocked = pickerDates.filter(date => employeeHasRotation(pickerEmpId, date));
  if (blocked.length) { alert(`Cannot create an Activity on Shift Rotation date(s): ${blocked.join(', ')}`); return; }
  const unavailableDates = pickerDates.filter(date => cellUnavailable(pickerEmpId, date));
  if (unavailableDates.length && !confirm(`This employee is marked unavailable on:\n\n${unavailableDates.map(date => `${fmtMed(date)}${cellUnavailable(pickerEmpId, date)?.reason ? ` — ${cellUnavailable(pickerEmpId, date).reason}` : ''}`).join('\n')}\n\nCreate an activity anyway?`)) return;
  const sorted = [...pickerDates].sort();
  pendingActivityPreset = {
    startDate: sorted[0],
    endDate: sorted[sorted.length - 1],
    participantId: pickerEmpId,
  };
  closePicker();
  openActModal();
}
function openActivityFromRange(dates) {
  if (!dates || !dates.length) return;
  const sorted = [...dates].sort();
  pendingActivityPreset = {
    startDate: sorted[0],
    endDate: sorted[sorted.length - 1],
    participantId: null,
  };
  openActModal();
}
function openPicker(event, empId, date) {
  if (suppressCellClick) { suppressCellClick = false; event.stopPropagation(); return; }
  event.stopPropagation();
  if (currentPage !== 'shift-rotation' && employeeHasRotation(empId, date)) { showToast('This date is reserved by Shift Rotation.', 4000); return; }
  _showPicker(event, empId, [date]);
}
async function handleCellClick(event, empId, date) {
  if (suppressCellClick) { suppressCellClick = false; event.stopPropagation(); return; }
  event.stopPropagation();
  if (currentPage !== 'shift-rotation' && employeeHasRotation(empId, date)) { showToast('This date is reserved by Shift Rotation. Remove the rotation before planning an Activity.', 4000); return; }
  openPicker(event, empId, date);
}
function selectPickerWorkCode(actId, workCodeId) {
  const code = (appSettings.workCodes || []).find(item => item.id === workCodeId);
  const input = document.getElementById(`pk-code-${actId}`);
  const dot = document.getElementById(`pk-code-dot-${actId}`);
  const label = document.getElementById(`pk-code-label-${actId}`);
  if (input) input.value = workCodeId;
  if (dot) dot.style.background = code?.color || '#94a3b8';
  if (label) label.textContent = code ? `${code.abbreviation} · ${code.name}` : 'Select code';
  document.querySelectorAll(`#pk-code-menu-${actId} .pk-code-option`).forEach(button => button.classList.toggle('sel', button.dataset.workCodeId === workCodeId));
  document.getElementById(`pk-code-menu-${actId}`)?.removeAttribute('open');
  const admin = document.getElementById(`pk-admin-${actId}`);
  if (admin) admin.innerHTML = pickerAdministrativeField(actId, code, '');
}
function setPickerWorkTimeLifecycle(actId, lifecycle) {
  const value = lifecycle === 'planned' ? 'planned' : 'confirmed';
  pickerWorkTimeLifecycles[actId] = value;
  const container = document.getElementById(`pk-work-time-state-${actId}`);
  if (!container) return;
  container.dataset.lifecycle = value;
  container.querySelectorAll('[onclick*="setPickerWorkTimeLifecycle"]').forEach(button => {
    button.classList.toggle('sel', button.getAttribute('onclick')?.includes(`'${value}'`) === true);
  });
}
function pickerAdministrativeField(actId, code, value = '') {
  if (!code || code.aggregationMode === 'days') return code ? '<div class="form-hint" style="margin-bottom:7px">Administrative value: 1d per assigned date</div>' : '';
  if (code.durationMode === 'fixed') return `<div class="form-hint" style="margin-bottom:7px">Administrative value: ${formatHoursNumber(code.fixedHours)}h per assigned date</div>`;
  return `<div class="pk-field"><span class="pk-field-label">Administrative time</span><input class="pk-input" id="pk-admin-time-${actId}" type="text" placeholder="1800-2200" value="${esc(value)}"><div class="form-hint">Compensation interval, separate from the physical shift.</div></div>`;
}
function selectPickerShift(actId, shift) {
  const container = document.getElementById(`pk-shifts-${actId}`);
  if (!container) return;
  const customShift = document.getElementById(`pk-custom-shift-${actId}`);
  const customWrap = document.getElementById(`pk-custom-shift-wrap-${actId}`);
  const buttons = [...container.querySelectorAll('.pk-chip')];
  const selectedButton = buttons.find(button => button.classList.contains('sel'));
  if (selectedButton?.getAttribute('onclick')?.includes(`'${shift}'`)) {
    const workCodeInput = document.getElementById(`pk-code-${actId}`);
    if (shift === 'normal' && workCodeInput?.value) {
      selectPickerWorkCode(actId, '');
      return;
    }
    container.dataset.shift = '';
    if (customWrap) customWrap.style.display = 'none';
    if (customShift) customShift.value = '';
    buttons.forEach(button => button.classList.remove('sel'));
    return;
  }
  const isCustom = shift === 'custom';
  if (shift === 'normal') selectPickerWorkCode(actId, '');
  container.dataset.shift = isCustom ? (customShift?.value.trim() || '') : shift;
  if (customWrap) customWrap.style.display = isCustom ? 'block' : 'none';
  if (customShift && !isCustom) customShift.value = '';
  buttons.forEach(button => button.classList.toggle('sel', button.getAttribute('onclick')?.includes(`'${shift}'`)));
  if (isCustom) customShift?.focus();
}
function conflictingActivityAssignments(empId, date, actId) {
  const targetActivity = activities.find(activity => activity.id === actId);
  if (activityStatus(targetActivity) !== 'confirmed') return [];
  return activities.filter(activity => {
    if (activity.id === actId || activityStatus(activity) !== 'confirmed') return false;
    const assignment = activityAssignment(`${empId}_${date}_${activity.id}`);
    return assignment.assigned === true && !assignment.excluded;
  });
}
function confirmActivityReplacement(empId, dates, actId) {
  const conflicts = dates.flatMap(date =>
    conflictingActivityAssignments(empId, date, actId).map(activity => ({ date, activity }))
  );
  if (!conflicts.length) return true;
  const employee = employees.find(item => item.id === empId);
  const details = conflicts.map(({ date, activity }) => `${fmtMed(date)}: ${activity.name}`).join('\n');
  return confirm(`${employee?.name || 'This employee'} already has an activity assignment:\n\n${details}\n\nReplace the existing assignment?`);
}
function removeConflictingActivityAssignments(empId, date, actId) {
  conflictingActivityAssignments(empId, date, actId).forEach(activity => {
    excludeActivityAssignment(`${empId}_${date}_${activity.id}`);
  });
}
async function saveActivityAssignment(empId, actId) {
  const activity = activities.find(item => item.id === actId);
  const workCodeId = document.getElementById(`pk-code-${actId}`)?.value || '';
  const workCode = (appSettings.workCodes || []).find(code => code.id === workCodeId);
  const administrativeTime = document.getElementById(`pk-admin-time-${actId}`)?.value.trim() || '';
  const customShift = document.getElementById(`pk-custom-shift-${actId}`)?.value.trim() || '';
  const selectedShift = document.getElementById(`pk-shifts-${actId}`)?.dataset.shift || '';
  const isNormalWorkingHours = !customShift && selectedShift === 'normal';
  const shift = customShift || selectedShift;
  if (!activity) { alert('Select a Shift Type.'); return; }
  const proposedDates = (pickerDates.length ? pickerDates : [pickerDate]).filter(date => date >= activity.startDate && date <= activity.endDate);
  const proposedWorkCodeId = workCodeId || null;
  const plannedLifecycle = pickerWorkTimeLifecycles[actId] === 'planned' ? 'planned' : 'confirmed';
  if (!shift && !proposedWorkCodeId) {
    const clearDates = proposedDates.filter(date => {
      const assignment = activityAssignment(`${empId}_${date}_${actId}`);
      return assignment.assigned && !assignment.excluded;
    });
    if (clearDates.length) { await clearActivityAssignment(empId, actId); return; }
    showToast('Select a work code or Normal Working Hours.', 4000);
    return;
  }
  const proposedByDate = Object.fromEntries(proposedDates.map(date => [date, shift
    ? { activityId: actId, assignment: { shift, workCodeId: proposedWorkCodeId, lifecycle: plannedLifecycle, assigned: true, excluded: false }, editingExisting: Boolean(activityAssignment(`${empId}_${date}_${actId}`).assigned && !activityAssignment(`${empId}_${date}_${actId}`).excluded) }
    : { activityId: actId, remove: true }]));
  const { allowedDates: dates } = guardLockedBillableWorkMapDates(proposedDates, empId, 'change', proposedByDate);
  if (!dates.length) return;
  const blockedDates = bossSessionActive ? [] : dates.filter(date => employeeHasRotation(empId, date));
  if (blockedDates.length) { alert(`Cannot plan this Activity on Shift Rotation date(s): ${blockedDates.join(', ')}`); return; }
  const existingAssignmentDates = proposedDates.filter(date => {
    const assignment = activityAssignment(`${empId}_${date}_${actId}`);
    return assignment.assigned && !assignment.excluded;
  });
  const datesToAssign = dates.filter(date => !existingAssignmentDates.includes(date));
  const unavailableDates = datesToAssign.filter(date => cellUnavailable(empId, date));
  if (unavailableDates.length && !confirm(`This employee is marked unavailable on:\n\n${unavailableDates.map(date => `${fmtMed(date)}${cellUnavailable(empId, date)?.reason ? ` — ${cellUnavailable(empId, date).reason}` : ''}`).join('\n')}\n\nAssign work anyway?`)) return;
  if (!shift) {
    const hasAssignment = proposedDates.some(date => {
      const assignment = activityAssignment(`${empId}_${date}_${actId}`);
      return assignment.assigned && !assignment.excluded;
    });
    if (hasAssignment) {
      if (existingAssignmentDates.length) await clearActivityAssignment(empId, actId);
      else alert('Select a Shift Type.');
      return;
    }
    alert('Select a Shift Type.');
    return;
  }
  if (!isNormalWorkingHours && !workCodeId) { alert('Select a Work Code, or use Normal Working Hours.'); return; }
  if (workCode?.aggregationMode === 'hours' && workCode.durationMode !== 'fixed' && !timeRangeHours(administrativeTime)) { alert('Enter a valid administrative time range, e.g. 1800-2200.'); return; }
  if (!confirmActivityReplacement(empId, datesToAssign, actId)) return;
  await mutateState('saveActivityAssignment', () => {
  dates.forEach(date => {
    if (!existingAssignmentDates.includes(date)) removeConflictingActivityAssignments(empId, date, actId);
    activityShiftsMap[`${empId}_${date}_${actId}`] = { shift, workCodeId: workCodeId || null, administrativeTime, staffingImpactOverride: null, lifecycle: pickerWorkTimeLifecycles[actId] === 'planned' ? 'planned' : 'confirmed', assigned: true, excluded: false };
  });
  if (pickerSelectedStatus) {
    dates.forEach(date => {
      const statusKey = `${empId}_${date}`;
      const existing = getEntryObj(statusKey);
      entriesMap[statusKey] = { status: pickerSelectedStatus, durationType: existing?.durationType || 'fullday', time: existing?.time || null };
    });
  }
  });
  dates.forEach(date => updateCell(empId, date));
  closePicker();
}
async function clearActivityAssignment(empId, actId) {
  const activity = activities.find(item => item.id === actId);
  if (!activity) return;
  const proposedDates = [...(pickerDates.length ? pickerDates : [pickerDate])].filter(date => date >= activity.startDate && date <= activity.endDate);
  const proposedByDate = Object.fromEntries(proposedDates.map(date => [date, { activityId: actId, remove: true }]));
  const { allowedDates: dates } = guardLockedBillableWorkMapDates(proposedDates, empId, 'remove', proposedByDate);
  if (!dates.length) return;
  await mutateState('clearActivityAssignment', () => {
    dates.forEach(date => excludeActivityAssignment(`${empId}_${date}_${actId}`));
  });
  dates.forEach(date => updateCell(empId, date));
  closePicker();
}
async function pickStatusById(id) {
  const st = statuses.find(s => s.id === id);
  if (st) await pickStatus(st.key);
}
async function pickStatus(key) {
  const existingEntry = getEntryObj(`${pickerEmpId}_${pickerDate}`);
  if (pickerSelectedStatus === key) {
    pickerSelectedStatus = null;
    document.querySelectorAll('#pk-status-btns .pk-btn').forEach(button => button.classList.remove('pk-sel'));
    document.getElementById('pk-duration-section').style.display = 'none';
    document.getElementById('pk-unavailable-section').style.display = '';
    document.getElementById('pk-overtime-toggle').style.display = '';
    return;
  }
  pickerSelectedStatus = key;
  document.getElementById('pk-unavailable-section').style.display = 'none';
  document.getElementById('pk-overtime-toggle').style.display = 'none';
  document.getElementById('pk-overtime-section').innerHTML = '';
  pickerOvertimeExpanded = false;
  pickerStatusLifecycle = existingEntry?.status === key ? (existingEntry.lifecycle || 'confirmed') : 'confirmed';
  if (existingEntry?.status === key) {
    document.getElementById('pk-time').value = existingEntry.durationType === 'time' ? (existingEntry.time || '') : '';
  }
  document.querySelectorAll('#pk-status-btns .pk-btn').forEach(b => b.classList.remove('pk-sel'));
  const idx = statuses.findIndex(s => s.key === key);
  const btn = document.querySelectorAll('#pk-status-btns .pk-btn')[idx];
  if (btn) btn.classList.add('pk-sel');
  const st = siFor(key);
  updatePickerStatusLifecycle();
  document.getElementById('pk-duration-label').innerHTML = `Duration &mdash; ${esc(st ? st.label : key)} <span class="muted" style="font-weight:400;text-transform:none">(Ignored when assigning an activity below)</span>`;
  document.getElementById('pk-duration-section').style.display = 'flex';
}
function updatePickerStatusLifecycle() {
  document.querySelectorAll('#pk-status-lifecycle [data-lifecycle]').forEach(button => button.classList.toggle('sel', button.dataset.lifecycle === pickerStatusLifecycle));
  const hint = document.getElementById('pk-status-lifecycle-hint');
  if (hint) hint.textContent = pickerStatusLifecycle === 'planned'
    ? 'Planned statuses are informational only and do not affect workload or availability.'
    : 'Confirmed statuses affect workload and availability.';
  const saveState = document.getElementById('pk-save-status-state');
  const existing = pickerEmpId != null ? getEntryObj(`${pickerEmpId}_${pickerDate}`) : null;
  if (saveState) saveState.style.display = pickerSelectedStatus && existing?.status === pickerSelectedStatus && (existing.lifecycle || 'confirmed') !== pickerStatusLifecycle ? 'inline-flex' : 'none';
}
function setPickerStatusLifecycle(lifecycle) {
  pickerStatusLifecycle = lifecycle === 'planned' ? 'planned' : 'confirmed';
  updatePickerStatusLifecycle();
}
async function savePickerStatusLifecycle() {
  if (pickerEmpId == null || !pickerDate || !pickerSelectedStatus) return;
  const key = `${pickerEmpId}_${pickerDate}`;
  const existing = getEntryObj(key);
  if (!existing || existing.status !== pickerSelectedStatus) return;
  if (existing.lifecycle === 'planned' && pickerStatusLifecycle === 'confirmed' && hostedMode && hostedUser?.role === 'viewer') {
    showToast('Read-only users cannot confirm a planned absence.', 3500);
    return;
  }
  await mutateState('savePickerStatusLifecycle', () => {
    entriesMap[key] = { ...existing, lifecycle: pickerStatusLifecycle };
  });
  updateCell(pickerEmpId, pickerDate);
  closePicker();
}
async function removeSelectedStatus() {
  if (pickerEmpId == null || !pickerDate) return;
  const dates = pickerDates.length ? pickerDates : [pickerDate];
  await mutateState('removeSelectedStatus', () => {
    dates.forEach(date => entriesMap[`${pickerEmpId}_${date}`] = null);
  });
  pickerSelectedStatus = null;
  document.querySelectorAll('#pk-status-btns .pk-btn').forEach(button => button.classList.remove('pk-sel'));
  document.getElementById('pk-duration-section').style.display = 'none';
  dates.forEach(date => updateCell(pickerEmpId, date));
  const hasActivity = dates.some(date => activities.some(act => {
    if (!actParticipantIds(act).includes(pickerEmpId) || date < act.startDate || date > act.endDate) return false;
    const assignment = activityAssignment(`${pickerEmpId}_${date}_${act.id}`);
    return assignment.assigned === true && !assignment.excluded;
  }));
  document.getElementById('pk-clear-btn').style.display = hasActivity ? 'block' : 'none';
}
async function saveWithDuration(durationType) {
  if (pickerEmpId == null || !pickerDate || !pickerSelectedStatus) return;
  let time = null;
  if (durationType === 'time') {
    time = document.getElementById('pk-time').value.trim();
    if (!time) { alert('Enter a time range, e.g. 1000-1130.'); return; }
  }
  const dates = pickerDates.length ? pickerDates : [pickerDate];
  const existingSelectedEntry = dates.length === 1 ? getEntryObj(`${pickerEmpId}_${dates[0]}`) : null;
  const editingExistingEntry = existingSelectedEntry?.status === pickerSelectedStatus;
  if (editingExistingEntry && pickerStatusLifecycle === 'planned' && hostedMode && hostedUser?.role === 'viewer') { showToast('Read-only users cannot plan or request absence.', 3500); return; }
  await mutateState('saveWithDuration', () => {
    for (const date of dates) entriesMap[`${pickerEmpId}_${date}`] = { status: pickerSelectedStatus, durationType, time, lifecycle: pickerStatusLifecycle };
  });
  dates.forEach(date => updateCell(pickerEmpId, date));
  closePicker();
}
function parseOvertimeHours(value) {
  const hours = Number(String(value || '').trim().replace(',', '.'));
  return Number.isFinite(hours) && hours > 0 && hours <= 24 ? formatHoursNumber(hours) : null;
}
async function saveCellNote() {
  if (pickerEmpId == null || !pickerDates.length) return;
  const note = document.getElementById('pk-cell-note')?.value.trim().slice(0, 240) || '';
  await mutateState('saveCellNote', () => {
  pickerDates.forEach(date => {
    const key = `${pickerEmpId}_${date}`;
    if (note) cellNotesMap[key] = note;
    else delete cellNotesMap[key];
  });
  });
  pickerDates.forEach(date => updateCell(pickerEmpId, date));
  closePicker();
}
async function toggleEmployeeUnavailable() {
  if (pickerEmpId == null || !pickerDates.length) return;
  const existing = pickerDates.map(date => cellUnavailable(pickerEmpId, date));
  if (existing.every(Boolean)) {
    await clearEmployeeUnavailable();
    return;
  }
  const conflicts = pickerDates.filter(date => activities.some(activity => actParticipantIds(activity).includes(pickerEmpId) && date >= activity.startDate && date <= activity.endDate && (() => {
    const assignment = activityAssignment(`${pickerEmpId}_${date}_${activity.id}`);
    return assignment.assigned === true && !assignment.excluded && !workTimeIsPlanned(assignment);
  })()));
  if (conflicts.length && !confirm(`Existing activity assignments will remain on unavailable dates:\n\n${conflicts.map(fmtMed).join('\n')}\n\nMark these dates unavailable anyway?`)) return;
  const dates = [...pickerDates];
  const empId = pickerEmpId;
  await mutateState('saveEmployeeUnavailable', () => {
    dates.forEach(date => {
      const key = `${empId}_${date}`;
      unavailableMap[key] = unavailableMap[key] || { reason: '' };
    });
  });
  dates.forEach(date => updateCell(empId, date));
  if (conflicts.length) showToast(`Unavailable dates overlap ${conflicts.length} existing assignment date${conflicts.length === 1 ? '' : 's'}; assignments were kept.`, 4500);
  _showPicker(null, empId, dates);
}
async function clearEmployeeUnavailable() {
  if (pickerEmpId == null || !pickerDates.length) return;
  const dates = [...pickerDates];
  const empId = pickerEmpId;
  await mutateState('clearEmployeeUnavailable', () => {
    dates.forEach(date => { delete unavailableMap[`${empId}_${date}`]; });
  });
  dates.forEach(date => updateCell(empId, date));
  _showPicker(null, empId, dates);
}
async function removeCellNote() {
  if (pickerEmpId == null || !pickerDates.length) return;
  await mutateState('removeCellNote', () => {
    pickerDates.forEach(date => { delete cellNotesMap[`${pickerEmpId}_${date}`]; });
  });
  pickerDates.forEach(date => updateCell(pickerEmpId, date));
  closePicker();
}
async function toggleWorkScheduleCheck(empId, actId) {
  return toggleBossCheck(empId, 'activity', actId);
}
async function toggleBossCheck(empId, kind, id) {
  if (!bossSessionActive || !pickerDates.length) return;
  const dates = bossCheckDates(empId, kind, id);
  if (!dates.length) return;
  const checked = dates.every(date => isBossCheckSet(empId, date, kind, id));
  await mutateState('toggleBossCheck', () => {
  dates.forEach(date => {
    const key = bossCheckKey(empId, date, kind, id);
    if (checked) {
      delete workScheduleChecksMap[key];
      if (kind === 'activity') delete workScheduleChecksMap[`${empId}_${date}_${id}`];
    }
    else workScheduleChecksMap[key] = true;
  });
  });
  dates.forEach(date => updateCell(empId, date));
  _showPicker(null, empId, pickerDates);
}
async function saveOvertime() {
  if (pickerEmpId == null || !pickerDate) return;
  const hours = parseOvertimeHours(document.getElementById('pk-overtime-hours')?.value);
  if (hours === null) { alert('Enter overtime between 0 and 24 hours, e.g. 2.5.'); return; }
  const note = document.getElementById('pk-overtime-note')?.value.trim() || '';
  const dates = pickerDates.length ? pickerDates : [pickerDate];
  await mutateState('saveOvertime', () => {
    dates.forEach(date => { overtimeMap[`${pickerEmpId}_${date}`] = { hours, note }; });
  });
  dates.forEach(date => updateCell(pickerEmpId, date));
  closePicker();
}
async function removeOvertime() {
  if (pickerEmpId == null || !pickerDate) return;
  const dates = pickerDates.length ? pickerDates : [pickerDate];
  await mutateState('removeOvertime', () => {
    dates.forEach(date => overtimeMap[`${pickerEmpId}_${date}`] = null);
  });
  dates.forEach(date => updateCell(pickerEmpId, date));
  closePicker();
}
function toggleOvertimeEditor() {
  const toggle = document.getElementById('pk-overtime-toggle');
  const editor = document.querySelector('#pk-overtime-section .pk-overtime-editor');
  if (!toggle || !editor) return;
  pickerOvertimeExpanded = !pickerOvertimeExpanded;
  toggle.setAttribute('aria-expanded', String(pickerOvertimeExpanded));
  editor.style.display = pickerOvertimeExpanded ? 'flex' : 'none';
  if (pickerOvertimeExpanded) document.getElementById('pk-overtime-hours')?.focus();
}
async function clearStatus() {
  if (pickerEmpId == null || !pickerDate) return;
  const dates = pickerDates.length ? pickerDates : [pickerDate];
  await mutateState('clearStatus', () => {
  dates.forEach(date => {
    entriesMap[`${pickerEmpId}_${date}`] = null;
    overtimeMap[`${pickerEmpId}_${date}`] = null;
    delete cellNotesMap[`${pickerEmpId}_${date}`];
    delete unavailableMap[`${pickerEmpId}_${date}`];
    activities.filter(act => actParticipantIds(act).includes(pickerEmpId) && date >= act.startDate && date <= act.endDate).forEach(act => {
      excludeActivityAssignment(`${pickerEmpId}_${date}_${act.id}`);
      delete workScheduleChecksMap[`${pickerEmpId}_${date}_${act.id}`];
      delete workScheduleChecksMap[bossCheckKey(pickerEmpId, date, 'activity', act.id)];
    });
  });
  });
  dates.forEach(date => updateCell(pickerEmpId, date));
  closePicker();
}
async function saveShift(empId, date, actId, shift) {
  const proposedDates = pickerEmpId === empId && pickerDates.length ? pickerDates : [date];
  const proposedByDate = Object.fromEntries(proposedDates.map(selectedDate => {
    const current = activityAssignment(`${empId}_${selectedDate}_${actId}`);
    const assignment = shift === null ? null : { ...current, shift, lifecycle: pickerWorkTimeLifecycles[actId] === 'planned' ? 'planned' : 'confirmed', assigned: true, excluded: false };
    return [selectedDate, shift === null ? { activityId: actId, remove: true } : { activityId: actId, assignment }];
  }));
  const { allowedDates: dates } = guardLockedBillableWorkMapDates(proposedDates, empId, shift === null ? 'remove' : 'change', proposedByDate);
  if (!dates.length) return;
  await mutateState('saveShift', () => {
  for (const selectedDate of dates) {
    if (pickerSelectedStatus) {
      const statusKey = `${empId}_${selectedDate}`;
      const existing = getEntryObj(statusKey);
      entriesMap[statusKey] = { ...(existing || {}), status: pickerSelectedStatus, durationType: existing?.durationType || 'fullday', time: existing?.time || null };
    }
    const key = `${empId}_${selectedDate}_${actId}`;
    if (shift === null) excludeActivityAssignment(key);
    else {
      const existingAssignment = activityAssignment(key);
      activityShiftsMap[key] = { ...existingAssignment, shift, lifecycle: pickerWorkTimeLifecycles[actId] === 'planned' ? 'planned' : 'confirmed', assigned: true, excluded: false };
    }
  }
  });
  dates.forEach(selectedDate => updateCell(empId, selectedDate));
  closePicker();
}
async function setAssignmentWorkCode(empId, date, actId, workCodeId) {
  const proposedDates = pickerEmpId === empId && pickerDates.length ? pickerDates : [date];
  const activity = activities.find(item => Number(item.id) === Number(actId));
  const proposedByDate = Object.fromEntries(proposedDates.map(selectedDate => {
    const current = activityAssignment(`${empId}_${selectedDate}_${actId}`);
    const assignment = workCodeId ? { ...current, shift: 'normal', workCodeId, assigned: true, excluded: false } : null;
    return [selectedDate, workCodeId ? { activityId: actId, assignment } : { activityId: actId, remove: true }];
  }));
  const { allowedDates: dates } = guardLockedBillableWorkMapDates(proposedDates, empId, workCodeId ? 'change' : 'remove', proposedByDate);
  if (!dates.length) return;
  if (workCodeId && !confirmActivityReplacement(empId, dates, actId)) return;
  await mutateState('setAssignmentWorkCode', () => {
  for (const selectedDate of dates) {
    const key = `${empId}_${selectedDate}_${actId}`;
    if (!workCodeId) {
      excludeActivityAssignment(key);
    } else {
      removeConflictingActivityAssignments(empId, selectedDate, actId);
      activityShiftsMap[key] = { ...activityAssignment(key), shift: 'normal', workCodeId, assigned: true, excluded: false };
    }
  }
  });
  dates.forEach(selectedDate => updateCell(empId, selectedDate));
  closePicker();
}
async function saveShiftCustom(empId, date, actId) {
  const input = document.getElementById(`pk-shift-${actId}`);
  if (!input) return;
  const shift = input.value.trim();
  await saveShift(empId, date, actId, shift || null);
}
function closePicker() {
  document.getElementById('picker').classList.remove('open');
  pickerEmpId = null; pickerDate = null; pickerDates = []; pickerSelectedStatus = null;
  pickerOvertimeExpanded = false;
  document.getElementById('pk-overtime-toggle')?.setAttribute('aria-expanded', 'false');
  clearCellSelection();
}
document.addEventListener('click', e => {
  const picker = document.getElementById('picker');
  const clickPath = typeof e.composedPath === 'function' ? e.composedPath() : [];
  const clickedInsidePicker = picker.contains(e.target) || clickPath.includes(picker);
  if (picker.classList.contains('open') && !clickedInsidePicker) closePicker();
  if (!holidayTriggerContains(e.target) && !holidayPopoverContains(e.target)) closeHolidayAddMenu();
});

// ═══ STATUS MANAGER ══════════════════════════════════════════════════════════
function openStatusManager() {
  resetStatusForm();
  resetDailyStatusForm();
  resetWorkCodeForm();
  renderStatusList();
  renderDailyStatusList();
  renderWorkCodeList();
  document.getElementById('status-modal').classList.add('open');
}
function resetStatusForm() {
  editingStatusId = null;
  document.getElementById('sf-form-title').textContent = 'Add an activity category';
  document.getElementById('sf-save-btn').textContent = 'Add category';
  document.getElementById('sf-cancel-edit').style.display = 'none';
  document.getElementById('sf-label').value = '';
  document.getElementById('sf-abbr').value = '';
  selectedStatusColor = PALETTE[0];
  buildSwatchRow('sf-swatches', selectedStatusColor, c => { selectedStatusColor = c; markSwatch('sf-swatches', c); });
}
function renderStatusList() {
  const list = document.getElementById('status-list');
  const activityTypes = sortedPlanningItems(appSettings.activityTypes);
  if (!activityTypes.length) { list.innerHTML = '<div class="empty-note" style="padding:22px">No activity types yet. Add your first one above.</div>'; return; }
  list.innerHTML = activityTypes.map(type => `
    <div class="flex items-center justify-between" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px">
      <span class="flex items-center gap-2">
        <span class="badge-status" style="${statusStyle(type.color)}">${esc(type.abbreviation)}</span>
        <span style="font-weight:500;font-size:13px">${esc(type.name)}</span>
      </span>
      <span class="flex gap-2">
        <button class="icon-btn" title="Edit" onclick="startEditStatus('${esc(type.id)}')">${svgIcon('edit')}</button>
        <button class="icon-btn danger" title="Delete" onclick="deleteActivityType('${esc(type.id)}')">${svgIcon('trash')}</button>
      </span>
    </div>`).join('');
}
function startEditStatus(id) {
  const type = (appSettings.activityTypes || []).find(item => item.id === id);
  if (!type) return;
  editingStatusId = id;
  document.getElementById('sf-form-title').textContent = `Edit activity type - ${type.name}`;
  document.getElementById('sf-save-btn').textContent = 'Save changes';
  document.getElementById('sf-cancel-edit').style.display = 'inline-block';
  document.getElementById('sf-label').value = type.name;
  document.getElementById('sf-abbr').value = type.abbreviation;
  selectedStatusColor = type.color;
  buildSwatchRow('sf-swatches', selectedStatusColor, c => { selectedStatusColor = c; markSwatch('sf-swatches', c); });
}
async function saveStatus() {
  const name = document.getElementById('sf-label').value.trim();
  const abbreviation = document.getElementById('sf-abbr').value.trim().toUpperCase();
  if (!name) { alert('Name is required.'); return; }
  if (!abbreviation) { alert('Abbreviation is required.'); return; }
  let newTypeKey = null;
  await mutateState('saveStatus', () => {
  const activityTypes = appSettings.activityTypes || (appSettings.activityTypes = []);
  if (editingStatusId) {
    const index = activityTypes.findIndex(type => type.id === editingStatusId);
    if (index !== -1) activityTypes[index] = { ...activityTypes[index], name, abbreviation, color: selectedStatusColor };
  } else {
    let key = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || `activity_type_${Date.now()}`;
    let candidate = key, n = 2;
    while (activityTypes.some(type => type.key === candidate)) candidate = `${key}_${n++}`;
    activityTypes.push({ id: `at${Date.now()}`, key: candidate, name, abbreviation, color: selectedStatusColor });
    newTypeKey = candidate;
  }
  persistSettings();
  });
  resetStatusForm(); renderStatusList();
  if (quickActivityTypeReturn && newTypeKey) returnToActivityDraft(newTypeKey);
}
async function deleteActivityType(id) {
  const type = (appSettings.activityTypes || []).find(item => item.id === id);
  if (!type || !confirm(`Delete activity type "${type.name}"? Existing activities keep their saved type key.`)) return;
  await mutateState('deleteActivityType', () => {
    appSettings.activityTypes = appSettings.activityTypes.filter(item => item.id !== id);
    persistSettings();
  });
  renderStatusList();
}
function resetDailyStatusForm() {
  editingDailyStatusId = null;
  document.getElementById('dsf-form-title').textContent = 'Add a daily deviation / absence';
  document.getElementById('dsf-save-btn').textContent = 'Add deviation';
  document.getElementById('dsf-cancel-edit').style.display = 'none';
  document.getElementById('dsf-label').value = '';
  document.getElementById('dsf-abbr').value = '';
  document.getElementById('dsf-absence').checked = false;
  document.getElementById('dsf-out-of-office').checked = false;
  selectedDailyStatusColor = PALETTE[0];
  buildSwatchRow('dsf-swatches', selectedDailyStatusColor, color => { selectedDailyStatusColor = color; markSwatch('dsf-swatches', color); });
}
function renderDailyStatusList() {
  const list = document.getElementById('daily-status-list');
  if (!statuses.length) { list.innerHTML = '<div class="empty-note" style="padding:22px">No daily statuses yet. Add your first one above.</div>'; return; }
  list.innerHTML = statuses.map(status => `
    <div class="flex items-center justify-between" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px">
      <span class="flex items-center gap-2"><span class="badge-status" style="${statusStyle(status.color)}">${esc(status.abbr)}</span><span><span style="font-weight:500;font-size:13px">${esc(status.label)}</span><span class="muted text-sm">${status.isAbsence ? ' · absence' : ''}${status.isOutOfOffice ? ' · out of office' : ''}</span></span></span>
      <span class="flex gap-2"><button class="icon-btn" title="Edit" onclick="startEditDailyStatus(${status.id})">${svgIcon('edit')}</button><button class="icon-btn danger" title="Delete" onclick="confirmDelete('status',${status.id})">${svgIcon('trash')}</button></span>
    </div>`).join('');
}
function startEditDailyStatus(id) {
  const status = statuses.find(item => item.id === id);
  if (!status) return;
  editingDailyStatusId = id;
  document.getElementById('dsf-form-title').textContent = `Edit daily status - ${status.label}`;
  document.getElementById('dsf-save-btn').textContent = 'Save changes';
  document.getElementById('dsf-cancel-edit').style.display = 'inline-block';
  document.getElementById('dsf-label').value = status.label;
  document.getElementById('dsf-abbr').value = status.abbr;
  document.getElementById('dsf-absence').checked = status.isAbsence === true;
  document.getElementById('dsf-out-of-office').checked = status.isOutOfOffice === true;
  selectedDailyStatusColor = status.color;
  buildSwatchRow('dsf-swatches', selectedDailyStatusColor, color => { selectedDailyStatusColor = color; markSwatch('dsf-swatches', color); });
}
async function saveDailyStatus() {
  const label = document.getElementById('dsf-label').value.trim();
  const abbr = document.getElementById('dsf-abbr').value.trim().toUpperCase();
  if (!label || !abbr) { alert('Daily status name and abbreviation are required.'); return; }
  if (statuses.some(status => status.id !== editingDailyStatusId && status.label.toLowerCase() === label.toLowerCase())) { alert('A daily status with this name already exists.'); return; }
  await mutateState('saveDailyStatus', () => {
  if (editingDailyStatusId !== null) {
    const index = statuses.findIndex(status => status.id === editingDailyStatusId);
    if (index !== -1) statuses[index] = { ...statuses[index], label, abbr, color: selectedDailyStatusColor, isAbsence: document.getElementById('dsf-absence').checked, isOutOfOffice: document.getElementById('dsf-out-of-office').checked };
  } else {
    let key = label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || `status_${Date.now()}`;
    let candidate = key, suffix = 2;
    while (statuses.some(status => status.key === candidate)) candidate = `${key}_${suffix++}`;
    statuses.push({ id: nextStatusId++, key: candidate, label, abbr, color: selectedDailyStatusColor, isAbsence: document.getElementById('dsf-absence').checked, isOutOfOffice: document.getElementById('dsf-out-of-office').checked });
  }
  sortDailyStatuses();
  });
  resetDailyStatusForm();
  renderDailyStatusList();
  if (currentPage === 'grid') renderPage();
}
function resetWorkCodeForm() {
  document.getElementById('wcf-id').value = '';
  document.getElementById('wcf-name').value = '';
  document.getElementById('wcf-abbr').value = '';
  document.getElementById('wcf-staffing-impact').value = 'available';
  document.getElementById('wcf-aggregation-mode').value = 'hours';
  document.getElementById('wcf-duration-mode').value = 'entered';
  document.getElementById('wcf-fixed-hours').value = '';
  document.getElementById('wcf-form-title').textContent = 'Add work code';
  selectedWorkCodeColor = '#3b82f6';
  buildSwatchRow('wcf-swatches', selectedWorkCodeColor, color => { selectedWorkCodeColor = color; markSwatch('wcf-swatches', color); });
  document.getElementById('wcf-cancel').style.display = 'none';
  document.getElementById('wcf-save').textContent = 'Add work code';
  updateWorkCodeDurationFields();
  renderWorkCodeList();
}
function updateWorkCodeDurationFields() {
  const isHours = document.getElementById('wcf-aggregation-mode').value === 'hours';
  const isFixed = document.getElementById('wcf-duration-mode').value === 'fixed';
  document.getElementById('wcf-duration-fields').style.display = isHours ? 'grid' : 'none';
  document.getElementById('wcf-fixed-hours-wrap').style.visibility = isFixed ? 'visible' : 'hidden';
}
function renderWorkCodeList() {
  const list = document.getElementById('work-code-list');
  const workCodes = sortedPlanningItems(appSettings.workCodes);
  list.innerHTML = workCodes.length ? workCodes.map(code => {
    const duration = code.aggregationMode === 'days' ? 'Days' : (code.durationMode === 'fixed' ? `Fixed ${formatHoursNumber(code.fixedHours)}h` : 'Entered time');
    const selected = document.getElementById('wcf-id')?.value === code.id;
    return `<div class="flex items-center justify-between" role="button" tabindex="0" onclick="editWorkCode('${esc(code.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();editWorkCode('${esc(code.id)}')}" style="border:1px solid ${selected ? 'var(--primary)' : 'var(--border)'};border-radius:8px;padding:8px 10px;cursor:pointer;background:${selected ? 'color-mix(in srgb,var(--primary) 7%,transparent)' : 'transparent'}"><span class="flex items-center gap-2"><span style="width:8px;height:8px;border-radius:50%;background:${code.color};flex:none"></span><span><b>${esc(code.abbreviation)}</b> · ${esc(code.name)} <span class="muted text-sm">· ${duration} · ${code.staffingImpact === 'unavailable' ? 'Out of office' : 'In office'}</span></span></span><span class="flex gap-2"><button class="icon-btn" title="Edit" onclick="event.stopPropagation();editWorkCode('${esc(code.id)}')">${svgIcon('edit')}</button><button class="icon-btn danger" title="Delete" onclick="event.stopPropagation();deleteWorkCode('${esc(code.id)}')">${svgIcon('trash')}</button></span></div>`;
  }).join('') : '<div class="empty-note" style="padding:22px">No work codes yet.</div>';
}
function editWorkCode(id) {
  const code = (appSettings.workCodes || []).find(item => item.id === id);
  if (!code) return;
  document.getElementById('wcf-id').value = id;
  document.getElementById('wcf-name').value = code.name;
  document.getElementById('wcf-abbr').value = code.abbreviation;
  document.getElementById('wcf-staffing-impact').value = code.staffingImpact;
  document.getElementById('wcf-aggregation-mode').value = code.aggregationMode === 'days' ? 'days' : 'hours';
  document.getElementById('wcf-duration-mode').value = code.durationMode === 'fixed' ? 'fixed' : 'entered';
  document.getElementById('wcf-fixed-hours').value = code.fixedHours || '';
  document.getElementById('wcf-form-title').textContent = `Edit work code - ${code.name}`;
  selectedWorkCodeColor = code.color;
  buildSwatchRow('wcf-swatches', selectedWorkCodeColor, color => { selectedWorkCodeColor = color; markSwatch('wcf-swatches', color); });
  document.getElementById('wcf-cancel').style.display = '';
  document.getElementById('wcf-save').textContent = 'Save changes';
  updateWorkCodeDurationFields();
  renderWorkCodeList();
  document.getElementById('work-code-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('wcf-name').focus({ preventScroll: true });
}
async function saveWorkCode() {
  const id = document.getElementById('wcf-id').value;
  const name = document.getElementById('wcf-name').value.trim();
  const abbreviation = document.getElementById('wcf-abbr').value.trim().toUpperCase();
  const staffingImpact = document.getElementById('wcf-staffing-impact').value;
  const aggregationMode = document.getElementById('wcf-aggregation-mode').value === 'days' ? 'days' : 'hours';
  const durationMode = document.getElementById('wcf-duration-mode').value === 'fixed' ? 'fixed' : 'entered';
  const fixedHours = durationMode === 'fixed' ? Number(document.getElementById('wcf-fixed-hours').value) : null;
  if (!name || !abbreviation) { alert('Work code name and abbreviation are required.'); return; }
  if (aggregationMode === 'hours' && durationMode === 'fixed' && (!Number.isFinite(fixedHours) || fixedHours <= 0)) { alert('Enter a positive fixed number of hours.'); return; }
  const nextCode = { id: id || `wc${Date.now()}`, name, abbreviation, staffingImpact, aggregationMode, durationMode, fixedHours, color: selectedWorkCodeColor };
  await mutateState('saveWorkCode', () => {
    const workCodes = appSettings.workCodes || (appSettings.workCodes = []);
    const index = workCodes.findIndex(code => code.id === id);
    if (id && index !== -1) workCodes[index] = nextCode;
    else workCodes.push(nextCode);
    persistSettings();
  });
  resetWorkCodeForm(); renderWorkCodeList();
}
async function deleteWorkCode(id) {
  const code = (appSettings.workCodes || []).find(item => item.id === id);
  if (!code || !confirm(`Delete work code "${code.name}"?`)) return;
  await mutateState('deleteWorkCode', () => {
    appSettings.workCodes = appSettings.workCodes.filter(item => item.id !== id);
    Object.keys(activityShiftsMap).forEach(key => { if (activityAssignment(key).workCodeId === id) activityShiftsMap[key] = { ...activityAssignment(key), workCodeId: null }; });
    persistSettings();
  });
  renderWorkCodeList();
}

// ═══ SWATCH HELPERS ══════════════════════════════════════════════════════════
const swatchHandlers = {};
function buildSwatchRow(containerId, selected, onSelect) {
  swatchHandlers[containerId] = onSelect;
  const el = document.getElementById(containerId);
  el.innerHTML = PALETTE.map(c => `<div class="swatch${c === selected ? ' sel' : ''}" data-color="${c}" style="background:${c}" onclick="swatchHandlers['${containerId}']('${c}')"></div>`).join('');
}
function markSwatch(containerId, color) {
  document.querySelectorAll(`#${containerId} .swatch`).forEach(s => s.classList.toggle('sel', s.dataset.color === color));
}

// ═══ ACTIVITIES ══════════════════════════════════════════════════════════════
function buildActivityTypeOptions(selected) {
  const input = document.getElementById('af-type');
  const label = document.getElementById('af-type-label');
  const dot = document.getElementById('af-type-dot');
  const options = document.getElementById('af-type-options');
  const activityTypes = sortedPlanningItems(appSettings.activityTypes);
  const selectedType = activityTypes.find(type => type.key === selected);
  input.value = selected || '';
  label.textContent = selectedType?.name || (selected ? `${selected} (legacy type)` : 'No type');
  dot.style.background = selectedType?.color || '#94a3b8';
  options.innerHTML = [
    `<button type="button" class="activity-type-option${selected ? '' : ' sel'}" data-type-key="" onclick="selectActivityType(this.dataset.typeKey)"><span class="pk-color-dot" style="background:#94a3b8"></span><span>No type</span></button>`,
    ...activityTypes.map(type => `<button type="button" class="activity-type-option${type.key === selected ? ' sel' : ''}" data-type-key="${esc(type.key)}" onclick="selectActivityType(this.dataset.typeKey)"><span class="pk-color-dot" style="background:${type.color}"></span><span>${esc(type.name)}</span></button>`),
    `<button type="button" class="activity-type-option" onclick="quickCreateActivityType()"><span>+ Create activity type...</span></button>`,
    ...(selected && !selectedType ? [`<button type="button" class="activity-type-option sel" data-type-key="${esc(selected)}" onclick="selectActivityType(this.dataset.typeKey)"><span class="pk-color-dot" style="background:#94a3b8"></span><span>${esc(selected)} (legacy type)</span></button>`] : []),
  ].join('');
}
function selectActivityType(typeKey) {
  buildActivityTypeOptions(typeKey || '');
  document.getElementById('af-type-menu').removeAttribute('open');
  document.querySelector('#af-type-menu summary')?.focus();
}
function quickCreateActivityType() {
  document.getElementById('af-type-menu').removeAttribute('open');
  quickActivityTypeReturn = true;
  document.getElementById('act-modal').classList.remove('open');
  openStatusManager();
  setTimeout(() => document.getElementById('sf-label')?.focus(), 50);
}
function activityParticipantDepartment(employee) {
  return String(employee?.department || (employeeSection(employee) ? 'Independent sections' : 'Unassigned')).trim();
}
function pickerParentPath(employee, field) {
  if (field === 'department') return '';
  const department = activityParticipantDepartment(employee), section = employeeSection(employee) || 'Unassigned section';
  if (field === 'section') return department;
  if (field === 'process') return `${department} / ${section}`;
  return `${department} / ${section} / ${employee.process || 'Unassigned process'}`;
}
function personnelPickerOptions(field, candidates = employees) {
  const unique = new Map();
  for (const employee of candidates) {
    const value = field === 'department' ? activityParticipantDepartment(employee)
      : field === 'section' ? employeeSection(employee)
        : String(employee?.[field] || '').trim();
    if (!value) continue;
    const parent = pickerParentPath(employee, field);
    const key = JSON.stringify([parent, value]);
    if (!unique.has(key)) unique.set(key, { key, value, parent });
  }
  return [...unique.values()].sort((a, b) => a.parent.localeCompare(b.parent, 'nb', { sensitivity: 'base' }) || a.value.localeCompare(b.value, 'nb', { sensitivity: 'base' }));
}
function populatePersonnelPickerFilters(prefix, candidates = employees, values = {}) {
  for (const field of ['department', 'section', 'process', 'team']) {
    const select = document.getElementById(`${prefix}-${field}`);
    if (!select) continue;
    const label = field === 'department' ? 'departments' : field === 'team' ? 'teams' : `${field}s`;
    const options = personnelPickerOptions(field, candidates);
    select.innerHTML = `<option value="">All ${label}</option>${options.map(option => `<option value="${esc(option.key)}">${esc(option.parent ? `${option.parent} / ${option.value}` : option.value)}</option>`).join('')}`;
    select.value = values[field] || '';
  }
}
function personnelPickerMatches(employee, filters) {
  const fields = {
    department: activityParticipantDepartment(employee),
    section: employeeSection(employee),
    process: String(employee?.process || '').trim(),
    team: String(employee?.team || '').trim(),
  };
  for (const field of ['department', 'section', 'process', 'team']) {
    const selected = filters[field];
    if (!selected) continue;
    let parent, value;
    try {
      [parent, value] = JSON.parse(selected);
    } catch (error) {
      return false;
    }
    if (fields[field] !== value || (parent && pickerParentPath(employee, field) !== parent)) return false;
  }
  const search = String(filters.search || '').trim().toLocaleLowerCase('nb-NO');
  return !search || [employee.name, employee.email, employee.role, employee.department, employeeSection(employee), employee.process, employee.team, employee.level]
    .filter(Boolean).join(' ').toLocaleLowerCase('nb-NO').includes(search);
}
function personnelPickerSelections(container) {
  return [...document.querySelectorAll(`#${container} input[type="checkbox"]:checked`)].map(input => Number(input.value)).filter(Number.isFinite);
}
function filteredActivityParticipantEmployees() {
  const filters = {
    search: document.getElementById('af-participant-search')?.value || '',
    department: document.getElementById('af-participant-department')?.value || '',
    section: document.getElementById('af-participant-section')?.value || '',
    process: document.getElementById('af-participant-process')?.value || '',
    team: document.getElementById('af-participant-team')?.value || '',
  };
  return [...employees].sort(comparePersonnelHierarchy).filter(employee => personnelPickerMatches(employee, filters));
}
function populateActivityParticipantFilters() {
  const departmentSelect = document.getElementById('af-participant-department');
  const sectionSelect = document.getElementById('af-participant-section');
  const processSelect = document.getElementById('af-participant-process');
  const teamSelect = document.getElementById('af-participant-team');
  if (!departmentSelect || !sectionSelect || !processSelect || !teamSelect) return;
  populatePersonnelPickerFilters('af-participant', employees);
}
function renderActivityParticipantSummary() {
  const count = document.getElementById('af-participant-count');
  const summary = document.getElementById('af-participant-summary');
  if (count) count.textContent = `(${selectedParticipants.length} selected)`;
  if (!summary) return;
  const names = selectedParticipants.map(person => empById(Number(person.id))?.name).filter(Boolean);
  if (!selectedParticipants.length) { summary.textContent = 'No people selected'; return; }
  const shown = names.slice(0, 3).join(', ');
  const remaining = selectedParticipants.length - Math.min(names.length, 3);
  summary.textContent = `${shown}${remaining > 0 ? ` + ${remaining} more` : ''}` || `${selectedParticipants.length} people selected`;
}
function buildParticipantPicker() {
  const container = document.getElementById('af-participants');
  if (!container) return;
  renderActivityParticipantSummary();
  const visibleEmployees = filteredActivityParticipantEmployees();
  const pickerCount = document.getElementById('activity-participant-picker-count');
  if (pickerCount) pickerCount.textContent = `Showing ${visibleEmployees.length} of ${employees.length} · ${selectedParticipants.length} selected`;
  if (!employees.length) { container.innerHTML = '<div class="muted text-sm" style="padding:12px">Add personnel first to assign participants.</div>'; return; }
  if (!visibleEmployees.length) { container.innerHTML = '<div class="muted text-sm" style="padding:12px">No personnel match this search and department filter.</div>'; return; }
  container.innerHTML = visibleEmployees.map(employee => {
    const checked = selectedParticipants.some(person => Number(person.id) === Number(employee.id));
    const organisationPath = [employee.department, employeeSection(employee), employee.process, employee.team].filter(Boolean).join(' · ');
    return `<div class="participant-option${checked ? ' sel' : ''}">
      <label class="participant-head">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleParticipant(${employee.id},this.checked)">
        <span style="min-width:0;flex:1">
          <span style="font-size:13px;font-weight:600">${esc(employee.name)}</span>
          <small>${esc([employee.role, organisationPath].filter(Boolean).join(' · '))}</small>
        </span>
      </label>
    </div>`;
  }).join('');
}
function openActivityParticipants() {
  populateActivityParticipantFilters();
  document.getElementById('af-participant-department').value = '';
  document.getElementById('af-participant-section').value = '';
  document.getElementById('af-participant-process').value = '';
  document.getElementById('af-participant-team').value = '';
  document.getElementById('af-participant-search').value = '';
  buildParticipantPicker();
  document.getElementById('activity-participants-modal').classList.add('open');
  setTimeout(() => document.getElementById('af-participant-search').focus(), 30);
}
function closeActivityParticipants() {
  closeModal('activity-participants-modal');
}
function toggleParticipant(id, checked) {
  if (checked) { if (!selectedParticipants.find(p => p.id === id)) selectedParticipants.push({ id }); }
  else selectedParticipants = selectedParticipants.filter(p => p.id !== id);
  buildParticipantPicker();
}
function selectAllActivityParticipants() {
  const relevance = {
    departments: [...document.getElementById('af-relevance-departments').selectedOptions].map(option => option.value),
    sections: [...document.getElementById('af-relevance-sections').selectedOptions].map(option => option.value),
    processes: [...document.getElementById('af-relevance-processes').selectedOptions].map(option => option.value),
  };
  const matchingParticipants = employees
    .filter(emp => activityRelevantToEmployee({ relevance }, emp))
    .map(emp => ({ id: emp.id }));
  const selectedIds = new Set(selectedParticipants.map(person => person.id));
  selectedParticipants = [...selectedParticipants, ...matchingParticipants.filter(person => !selectedIds.has(person.id))];
  buildParticipantPicker();
}
function selectFilteredActivityParticipants() {
  const visibleParticipants = filteredActivityParticipantEmployees().map(employee => ({ id: employee.id }));
  const selectedIds = new Set(selectedParticipants.map(person => Number(person.id)));
  selectedParticipants = [...selectedParticipants, ...visibleParticipants.filter(person => !selectedIds.has(Number(person.id)))];
  buildParticipantPicker();
}
function clearActivityParticipants() {
  selectedParticipants = [];
  buildParticipantPicker();
}
function openActModal(id) {
  editingActId = id || null;
  const act = id ? activities.find(a => a.id === id) : null;
  const relevance = activityRelevance(act);
  const currentScope = !act ? scheduleScopeParts() : null;
  if (currentScope?.level === 'department') relevance.departments = [currentScope.value];
  if (currentScope?.level === 'section') relevance.sections = [currentScope.value];
  const departmentOptions = [...new Set(employees.map(employee => String(employee.department || '').trim()).filter(Boolean))].sort();
  const sectionOptions = [...new Set(employees.map(employeeSection).filter(Boolean))].sort();
  const processOptions = [...new Set(employees.map(employee => String(employee.process || '').trim()).filter(Boolean))].sort();
  const departmentSelect = document.getElementById('af-relevance-departments');
  const sectionSelect = document.getElementById('af-relevance-sections');
  const processSelect = document.getElementById('af-relevance-processes');
  departmentSelect.innerHTML = departmentOptions.map(value => `<option value="${esc(value)}" ${relevance.departments.includes(value) ? 'selected' : ''}>${esc(value)}</option>`).join('');
  sectionSelect.innerHTML = sectionOptions.map(value => `<option value="${esc(value)}" ${relevance.sections.includes(value) ? 'selected' : ''}>${esc(value)}</option>`).join('');
  processSelect.innerHTML = processOptions.map(value => `<option value="${esc(value)}" ${relevance.processes.includes(value) ? 'selected' : ''}>${esc(value)}</option>`).join('');
  const preset = !act ? pendingActivityPreset : null;
  const today = todayStr();
  const defaultStart = preset?.startDate || (today.startsWith(`${gridYear}-`) ? today : `${gridYear}-01-01`);
  const defaultEnd = preset?.endDate || defaultStart;
  document.getElementById('act-modal-title').textContent = act ? 'Edit Activity' : 'Add Activity';
  document.getElementById('af-delete-btn').style.display = act ? 'inline-block' : 'none';
  document.getElementById('af-name').value = act?.name || '';
  document.getElementById('af-abbr').value = act?.abbreviation || '';
  document.getElementById('af-project').value = act?.project || '';
  document.getElementById('af-order').value = act?.order || '';
  document.getElementById('af-billing').value = act?.billing || '';
  buildActivityTypeOptions(act?.type || '');
  document.getElementById('af-status').value = act ? activityStatus(act) : 'tentative';
  document.getElementById('af-count-load').checked = act?.countsTowardLoad !== false;
  document.getElementById('af-day-shift').value = act?.dayShift || '0730-2400';
  document.getElementById('af-evening-shift').value = act?.eveningShift || '1200-2000';
  document.getElementById('af-night-shift').value = act?.nightShift || '0000-0730';
  document.getElementById('af-include-weekends').checked = act?.includeWeekends === true;
  document.getElementById('af-start').value = formatActivityDateInput(act?.startDate || defaultStart);
  document.getElementById('af-end').value = formatActivityDateInput(act?.endDate || defaultEnd);
  updateActivityWeekLabels();
  document.getElementById('af-notes').value = act?.notes || '';
  selectedActColor = act?.color || PALETTE[0];
  selectedParticipants = act ? act.participants.map(p => ({ id: p.id })) : [];
  document.getElementById('af-prefill-cells').checked = false;
  if (!act && preset?.participantId && employees.some(emp => emp.id === preset.participantId)) {
    selectedParticipants = [{ id: preset.participantId }];
  }
  pendingActivityPreset = null;
  buildSwatchRow('af-swatches', selectedActColor, c => { selectedActColor = c; markSwatch('af-swatches', c); });
  populateActivityParticipantFilters();
  document.getElementById('af-participant-department').value = '';
  document.getElementById('af-participant-section').value = '';
  document.getElementById('af-participant-process').value = '';
  document.getElementById('af-participant-team').value = '';
  buildParticipantPicker();
  document.getElementById('act-modal').classList.add('open');
  setTimeout(() => document.getElementById('af-name').focus(), 50);
}
function formatActivityDateInput(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  return match ? `${match[3]}.${match[2]}.${match[1]}` : '';
}
function parseActivityDateInput(value) {
  const text = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text);
  if (!match) return '';
  const isoDate = `${match[3]}-${match[2]}-${match[1]}`;
  const date = new Date(`${isoDate}T00:00:00`);
  return !Number.isNaN(date.getTime()) && fmt(date) === isoDate ? isoDate : '';
}
function normalizeActivityDateInput(input) {
  const isoDate = parseActivityDateInput(input?.value);
  if (isoDate) input.value = formatActivityDateInput(isoDate);
}
function openActivityDatePicker(inputId) {
  const textInput = document.getElementById(inputId);
  const nativeInput = document.getElementById(`${inputId}-native`);
  if (!textInput || !nativeInput) return;
  nativeInput.value = parseActivityDateInput(textInput.value) || '';
  if (typeof nativeInput.showPicker === 'function') {
    try { nativeInput.showPicker(); return; } catch (e) {}
  }
  nativeInput.focus();
}
function onActivityNativeDateChange(inputId) {
  const textInput = document.getElementById(inputId);
  const nativeInput = document.getElementById(`${inputId}-native`);
  if (!textInput || !nativeInput?.value) return;
  textInput.value = formatActivityDateInput(nativeInput.value);
  updateActivityWeekLabels();
}
function updateActivityWeekLabels() {
  const update = (inputId, outputId) => {
    const el = document.getElementById(inputId);
    const out = document.getElementById(outputId);
    if (!el || !out) return;
    const value = parseActivityDateInput(el.value);
    if (!value) { out.textContent = ''; return; }
    const date = new Date(value + 'T00:00:00');
    const dow = date.toLocaleDateString('en-US', { weekday: 'short' });
    out.textContent = `W${isoWeek(date)} · ${dow}`;
  };
  update('af-start', 'af-start-week');
  update('af-end', 'af-end-week');
}
async function saveActivity() {
  const name = document.getElementById('af-name').value.trim();
  const abbr = document.getElementById('af-abbr').value.trim().toUpperCase();
  const project = document.getElementById('af-project').value.trim();
  const order = document.getElementById('af-order').value.trim().toUpperCase();
  const billing = document.getElementById('af-billing').value.trim();
  const start = parseActivityDateInput(document.getElementById('af-start').value);
  const end = parseActivityDateInput(document.getElementById('af-end').value);
  const notes = document.getElementById('af-notes').value.trim();
  const type = document.getElementById('af-type').value;
  const status = document.getElementById('af-status').value;
  const countsTowardLoad = document.getElementById('af-count-load').checked;
  const dayShift = document.getElementById('af-day-shift').value.trim() || '0730-2400';
  const eveningShift = document.getElementById('af-evening-shift').value.trim() || '1200-2000';
  const nightShift = document.getElementById('af-night-shift').value.trim() || '0000-0730';
  const includeWeekends = document.getElementById('af-include-weekends').checked;
  const relevance = {
    departments: [...document.getElementById('af-relevance-departments').selectedOptions].map(option => option.value),
    sections: [...document.getElementById('af-relevance-sections').selectedOptions].map(option => option.value),
    processes: [...document.getElementById('af-relevance-processes').selectedOptions].map(option => option.value),
  };
  const prefillCells = document.getElementById('af-prefill-cells').checked === true;
  if (!name) { alert('Activity name is required.'); return; }
  if (Array.from(name).length > 25) { alert('Activity name can be at most 25 characters.'); return; }
  if (abbr.length > 6) { alert('Activity abbreviation can be at most 6 characters.'); return; }
  if (project && !/^[A-Za-z0-9\-]+$/.test(project)) { alert('Cost Center must contain only letters, numbers, and hyphens.'); return; }
  if (order && !/^[A-Za-z0-9]{1,9}$/.test(order)) { alert('Order must contain up to 9 alphanumeric characters.'); return; }
  if (!start || !end) { alert('Enter valid start and end dates using dd.mm.yyyy.'); return; }
  if (end < start) { alert('End date must be on or after start date.'); return; }
  if (!timeRangeHours(dayShift) || !timeRangeHours(eveningShift) || !timeRangeHours(nightShift)) { alert('Enter valid Day, Mid-day / Evening, and Night shift ranges.'); return; }
  const rec = { name, abbreviation: abbr, project, order, billing, type, status, countsTowardLoad, dayShift, eveningShift, nightShift, includeWeekends, relevance, color: selectedActColor, startDate: start, endDate: end,
    participants: selectedParticipants.map(p => ({ ...p })), notes };
  await mutateState('saveActivity', () => {
  if (editingActId) {
    rec.id = editingActId;
    const idx = activities.findIndex(a => a.id === editingActId);
    if (idx !== -1) activities[idx] = rec; else activities.push(rec);
    const keepIds = new Set(rec.participants.map(p => p.id));
    for (const key of Object.keys(activityShiftsMap)) {
      const [empIdStr, , actIdStr] = key.split('_');
      if (+actIdStr === rec.id && !keepIds.has(+empIdStr)) activityShiftsMap[key] = null;
    }
  } else {
    rec.id = nextActId++;
    activities.push(rec);
  }
  if (prefillCells) {
    const assignmentDates = datesBetween(rec.startDate, rec.endDate);
    const assignmentDate = new Date(`${rec.startDate}T00:00:00`);
    const assignmentEnd = new Date(`${rec.endDate}T00:00:00`);
    let prefilled = 0;
    while (assignmentDate <= assignmentEnd) {
      const date = fmt(assignmentDate);
      rec.participants.forEach(participant => {
        const statusKey = `${participant.id}_${date}`;
        const hasCellEntry = Boolean(getEntryObj(statusKey));
          const hasActivityAssignment = Object.keys(activityShiftsMap).some(key => {
          const parts = key.split('_');
            return Number(parts[0]) === Number(participant.id) && parts[1] === date && activityAssignment(key)?.assigned === true && activityAssignment(key)?.excluded !== true && !workTimeIsPlanned(activityAssignment(key));
        });
        const targetKey = `${participant.id}_${date}_${rec.id}`;
        if (!hasCellEntry && !hasActivityAssignment && !employeeHasRotation(participant.id, date)) {
              const selectedWorkCode = appSettings.workCodes.find(code => String(code.id) === String(appSettings.defaultWorkCodeId || ''));
              const defaultCode = selectedWorkCode?.staffingImpact !== 'unavailable' ? selectedWorkCode : null;
              const assignment = { shift: 'normal', workCodeId: defaultCode?.id || null, administrativeTime: '', staffingImpactOverride: null, lifecycle: 'confirmed', assigned: true, excluded: false };
              if (!billableActivityAssignment(participant.id, date, rec.id) && defaultCode && workAssignmentIsBillable(assignment) && workDateIsLocked(date) && !unlockedBossView()) {
                return;
              }
              activityShiftsMap[targetKey] = assignment;
              prefilled++;
        }
      });
      assignmentDate.setDate(assignmentDate.getDate() + 1);
    }
    if (prefilled) showToast(`Prefilled ${prefilled} personnel cell${prefilled === 1 ? '' : 's'}. Existing entries were left unchanged.`, 4500);
  }
  for (const key of Object.keys(activityShiftsMap)) {
    const parts = key.split('_');
    if (+parts[2] === rec.id && (parts[1] < rec.startDate || parts[1] > rec.endDate)) activityShiftsMap[key] = null;
  }
  for (const participant of rec.participants) {
    for (const day = new Date(`${rec.startDate}T00:00:00`); fmt(day) <= rec.endDate; day.setDate(day.getDate() + 1)) {
      const date = fmt(day);
      if (employeeHasRotation(participant.id, date)) {
        const key = `${participant.id}_${date}_${rec.id}`;
        activityShiftsMap[key] = { ...(activityShiftsMap[key] || {}), shift: '', assigned: false, excluded: true };
      }
    }
  }
  activities.sort((a, b) => a.startDate.localeCompare(b.startDate));
  });
  closeModal('act-modal');
  renderPage();
}
function requestDeleteActivityFromModal() {
  if (!editingActId) return;
  closeModal('act-modal');
  confirmDelete('activity', editingActId);
}

let activityReportId = null;
let activityReportHideInactiveByWeek = false;
let historySelectedActivityId = null;
let historySelectedRevisionId = '';
let changeLogSearch = '';
let changeLogCategoryFilter = '';
let changeLogFromDate = '';
let changeLogToDate = '';
function activityReportDates(act) {
  const dates = [];
  for (const d = new Date(`${act.startDate}T00:00:00`); fmt(d) <= act.endDate; d.setDate(d.getDate() + 1)) {
    if (act.includeWeekends || !isWknd(d)) dates.push(fmt(d));
  }
  return dates;
}
function activityReportCalendarDates(act) {
  const dates = [];
  for (const d = new Date(`${act.startDate}T00:00:00`); fmt(d) <= act.endDate; d.setDate(d.getDate() + 1)) dates.push(fmt(d));
  return dates;
}
function activityReportPrintFortnightChunks(act) {
  const start = new Date(`${act.startDate}T00:00:00`);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const chunks = [];
  for (let cursor = new Date(start); fmt(cursor) <= act.endDate; cursor.setDate(cursor.getDate() + 14)) {
    const dates = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(cursor);
      date.setDate(cursor.getDate() + index);
      return fmt(date);
    });
    chunks.push({ dates, weekKeys: activityReportWeekChunks(dates).map(week => week.weekKey) });
  }
  return chunks;
}
function activityReportPrintWeekChunks(act) {
  const start = new Date(`${act.startDate}T00:00:00`);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const chunks = [];
  for (let monday = new Date(start); fmt(monday) <= act.endDate; monday.setDate(monday.getDate() + 7)) {
    const dates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return fmt(date);
    });
    chunks.push({ dates, weekKeys: activityReportWeekChunks(dates).map(week => week.weekKey) });
  }
  return chunks;
}
function activityReportWeekChunks(dates) {
  const weekKeys = [...new Set(dates.map(date => isoWeekStringFromDate(new Date(`${date}T00:00:00`))))];
  const chunks = weekKeys.map(weekKey => ({ weekKey, dates: [] }));
  return chunks.map(chunk => {
    const monday = isoWeekStartDate(chunk.weekKey);
    if (!monday) return { ...chunk, dates: [] };
    chunk.dates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return fmt(date);
    });
    return chunk;
  });
}
function activityReportFortnightChunks(dates) {
  if (!dates.length) return [];
  const chunks = [];
  let current = [];
  for (const date of dates) {
    const day = new Date(`${date}T00:00:00`).getDay();
    if (day === 1 && current.length) {
      chunks.push(current);
      current = [];
    }
    current.push(date);
    if (current.length === 14) {
      chunks.push(current);
      current = [];
    }
  }
  if (current.length) chunks.push(current);
  return chunks.map(fortnightDates => {
    const weeks = activityReportWeekChunks(fortnightDates);
    return { weekKeys: weeks.map(week => week.weekKey), dates: fortnightDates };
  });
}
function activityReportFortnightHeaders(dates, trailingHeaders = '') {
  const weeks = activityReportWeekChunks(dates);
  return `<tr class="week-number-row"><th rowspan="2" class="employee-column">Employee / role</th>${weeks.map(week => `<th colspan="${dates.filter(date => isoWeekStringFromDate(new Date(`${date}T00:00:00`)) === week.weekKey).length}">Week ${isoWeek(new Date(`${week.dates[0]}T00:00:00`))}</th>`).join('')}${trailingHeaders}</tr><tr class="date-heading-row">${dates.map(date => `<th class="date-column${isWknd(new Date(`${date}T00:00:00`)) ? ' weekend' : ''}">${new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short' })}<small>${fmtShort(date)}</small></th>`).join('')}</tr>`;
}
function activityReportCompactShift(act, assignment) {
  const shift = String(assignment?.shift || '').trim();
  const labels = { normal: 'NORM', day: 'DAY', evening: 'EVE', night: 'NIGHT', turn: 'TURN', fullday: 'FULL' };
  if (labels[shift]) return labels[shift];
  const info = activityShiftMeta(act, shift);
  const label = String(info?.label || shift || '').trim();
  if (/^custom$/i.test(label)) return 'CUSTOM';
  return label.length > 10 ? label.slice(0, 9).trimEnd() + '…' : label;
}
function activityReportPrintCellContent(act, info, shiftIcon) {
  const code = String(info.workCode.abbreviation || info.workCode.name || 'CODE').trim();
  if (info.assignment.shift === 'normal' && code.toUpperCase() === 'NA') {
    return `<div class="report-shift-code">${shiftIcon}<strong>NA</strong></div><small>(Normal Arbeidstid)</small>`;
  }
  const fullCodeName = String(info.workCode.name || info.workCode.abbreviation || 'CODE').trim();
  const shift = activityShiftMeta(act, info.assignment.shift);
  const duration = shift?.range || info.physicalShift;
  return `<div class="report-shift-code"><strong>${esc(fullCodeName)}</strong></div><small>Shift duration: ${esc(duration)}</small>`;
}
function activityReportHasAssignment(act, empId, date) {
  if (date < act.startDate || date > act.endDate) return false;
  if (!act.includeWeekends && isWknd(new Date(`${date}T00:00:00`))) return false;
  return Boolean(activityAssignmentInfo(act, empId, date, true));
}
function activityReportCellInfo(act, emp, date) {
  const info = activityAssignmentInfo(act, emp.id, date, true);
  const weekend = isWknd(new Date(`${date}T00:00:00`));
  if (!info) {
    return {
      info: null,
      weekend,
      className: weekend ? 'weekend' : '',
      style: weekend ? 'background:var(--weekend-bg);color:var(--muted);' : 'color:var(--muted);',
      html: '—',
    };
  }
  const shiftMeta = activityShiftMeta(act, info.assignment.shift);
  const shiftKey = shiftMeta?.key || 'custom';
  const tint = shiftKey === 'night' ? 68 : (shiftKey === 'evening' ? 34 : (shiftKey === 'day' ? 24 : 16));
  const color = normalizeHexColor(info.workCode.color, normalizeHexColor(activityDisplayColor(act), '#2563eb'));
  const baseColor = weekend ? 'var(--weekend-bg)' : 'var(--surface)';
  const shiftIcon = ['day', 'evening', 'night'].includes(shiftKey) ? shiftMeta.icon : '';
  const shiftClass = ['normal', 'day', 'evening', 'night', 'turn'].includes(shiftKey) ? `${shiftKey}-shift` : 'custom-shift';
  return {
    info,
    weekend,
    className: `${weekend ? 'weekend ' : ''}scheduled ${shiftClass}`,
    style: `background:color-mix(in srgb,${color} ${tint}%,${baseColor});color:var(--text);--shift-color:${color};`,
    html: `<div class="report-shift-line">${shiftIcon}<strong>${esc(info.workCode.abbreviation)} (${esc(info.administrativeValue)})</strong></div><div class="report-physical-shift">${esc(info.physicalShift)}</div>`,
  };
}
function activityReportGroupsForDates(act, participantGroups, dates, hideInactive) {
  if (!hideInactive) return participantGroups;
  return participantGroups.map(group => ({
    ...group,
    participants: group.participants.filter(({ emp }) =>
      dates.some(date => activityReportHasAssignment(act, emp.id, date))),
  })).filter(group => group.participants.length);
}
function ensureActivityReportHideOption() {
  const content = document.getElementById('activity-report-content');
  if (!content) return;
  let checkbox = document.getElementById('activity-report-hide-inactive-week');
  let label = checkbox?.closest('label');
  if (!label) {
    label = document.createElement('label');
    label.innerHTML = '<input type="checkbox" id="activity-report-hide-inactive-week" onchange="updateActivityReportPreview()"> Hide personnel not working in each printed week';
  }
  checkbox = label.querySelector('input');
  checkbox.checked = activityReportHideInactiveByWeek;
  label.style.cssText = 'display:flex;align-items:center;gap:7px;margin:0 0 12px;font-size:12px;color:var(--muted);text-align:left';
  if (label.parentElement !== content) content.insertBefore(label, content.firstChild);
}
function updateActivityReportPreview() {
  updateActivityReport();
}
function applyActivityReportWeeklyPreview() {
  const act = activities.find(item => Number(item.id) === Number(activityReportId));
  const content = document.getElementById('activity-report-content');
  const standardPreview = document.getElementById('activity-report-standard-preview');
  if (!act || !content || !standardPreview) return null;
  const hideInactive = document.getElementById('activity-report-hide-inactive-week')?.checked === true;
  activityReportHideInactiveByWeek = hideInactive;
  standardPreview.hidden = true;
  content.querySelector('#activity-report-week-preview')?.remove();
  const preview = document.createElement('div');
  preview.id = 'activity-report-week-preview';
  preview.setAttribute('aria-live', 'polite');
  const dates = activityReportDates(act);
  const groups = activityReportParticipantGroups(act);
  preview.innerHTML = activityReportWeekChunks(dates)
    .map(week => activityReportPreviewWeekHtml(act, week, groups, hideInactive)).join('');
  content.appendChild(preview);
  return preview;
}
function activityReportPreviewWeekHtml(act, week, participantGroups, hideInactive) {
  const dates = week.dates;
  const visibleGroups = activityReportGroupsForDates(act, participantGroups, dates, hideInactive);
  const visiblePeople = visibleGroups.reduce((count, group) => count + group.participants.length, 0);
  return `<section class="activity-report-week-preview" style="margin:12px 0;padding-top:10px;border-top:1px solid var(--border)">
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:6px"><b>Week ${isoWeek(new Date(`${dates[0]}T00:00:00`))}</b><span class="muted">${fmtShort(dates[0])} – ${fmtShort(dates[dates.length - 1])}${hideInactive ? ` · ${visiblePeople} working` : ''}</span></div>
    <div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:12px;min-width:${180 + dates.length * 92}px"><thead><tr style="text-align:left;border-bottom:2px solid var(--border)">
      <th style="padding:7px 8px;min-width:150px">Employee</th>${dates.map(date => { const weekend = isWknd(new Date(`${date}T00:00:00`)); return `<th style="padding:7px 8px;min-width:92px;background:${weekend ? 'var(--weekend-bg)' : 'transparent'};color:${weekend ? 'var(--weekend-text)' : 'inherit'};border-left:${weekend ? '1px solid var(--weekend-border)' : '0'};border-right:${weekend ? '1px solid var(--weekend-border)' : '0'}">${new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}<div class="muted" style="font-weight:400;margin-top:2px">${fmtShort(date)}</div></th>`; }).join('')}
    </tr></thead><tbody>${visibleGroups.length ? visibleGroups.map(group => `<tr><td colspan="${dates.length + 1}" style="padding:7px 8px;background:${group.color}18;border-bottom:1px solid ${group.color}"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${group.color};margin-right:5px"></span><strong>${esc(group.name)}</strong></td></tr>${group.participants.map(({ emp }) => `<tr style="border-bottom:1px solid var(--border)"><td style="padding:8px;font-weight:500">${displayEmployeeNameMarkup(emp)}</td>${dates.map(date => {
      const active = activityReportHasAssignment(act, emp.id, date);
      const cell = active ? activityReportCellInfo(act, emp, date) : { className: isWknd(new Date(`${date}T00:00:00`)) ? 'weekend' : '', style: isWknd(new Date(`${date}T00:00:00`)) ? 'background:var(--weekend-bg);color:var(--muted);' : 'color:var(--muted);', html: '—' };
      const deviation = active ? dailyDeviationLabel(emp.id, date) : '';
      return `<td class="${cell.className}" style="padding:8px;${cell.style}">${cell.html}${deviation ? `<div style="font-size:10px;margin-top:3px;color:var(--destructive)">${esc(deviation)}</div>` : ''}</td>`;
    }).join('')}</tr>`).join('')}`).join('') : `<tr><td colspan="${dates.length + 1}" class="empty-note" style="padding:18px;text-align:center">${hideInactive ? 'No personnel scheduled this week.' : 'No participants assigned.'}</td></tr>`}</tbody></table></div>
  </section>`;
}
function updateActivityReport() {
  if (activityReportId == null) return;
  const preview = applyActivityReportWeeklyPreview();
  preview?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function activityReportRows(act, hideInactiveByWeek = false) {
  const rows = [];
  const dates = activityReportDates(act);
  const weekForDate = new Map();
  if (hideInactiveByWeek) activityReportWeekChunks(dates).forEach(week => week.dates.forEach(date => weekForDate.set(date, week.dates)));
  const participants = [...(act.participants || [])].sort((a, b) =>
    (empById(a.id)?.name || '').localeCompare(empById(b.id)?.name || ''));
  participants.forEach(participant => {
    const emp = empById(participant.id);
    if (!emp) return;
    dates.forEach(date => {
      const info = activityAssignmentInfo(act, emp.id, date, true);
      if (hideInactiveByWeek) {
        const weekDates = weekForDate.get(date) || [date];
        if (!weekDates.some(weekDate => activityReportHasAssignment(act, emp.id, weekDate))) return;
      }
      rows.push({
        employeeId: Number(emp.id),
        employee: displayEmployeeName(emp),
        employeeRole: String(emp.role || '').trim(),
        department: emp.department,
        date,
        workCodeId: info?.workCode.id || '',
        shiftType: info ? `${info.workCode.abbreviation} (${info.administrativeValue})` : '',
        administrativeValue: info?.administrativeValue || '',
        shift: info?.physicalShift || 'Not scheduled',
        deviation: dailyDeviationLabel(emp.id, date),
      });
    });
  });
  return rows;
}
function workScheduleRevisionSnapshot(act, hideInactiveByWeek = false) {
  const rows = activityReportRows(act, hideInactiveByWeek).map(row => ({
    employeeId: row.employeeId,
    employee: row.employee,
    department: row.department || '',
    employeeRole: row.employeeRole || '',
    date: row.date,
    workCodeId: row.workCodeId || '',
    workCode: row.shiftType,
    administrativeValue: row.administrativeValue || '',
    physicalShift: row.shift,
    deviation: row.deviation,
    assigned: row.shiftType !== '' || row.shift !== 'Not scheduled',
  }));
  const participantIds = [...new Set((act.participants || []).map(participant => Number(participant.id)).filter(Number.isFinite))].sort((a, b) => a - b);
  return {
    activity: {
      id: Number(act.id), name: String(act.name || ''), abbreviation: String(act.abbreviation || ''),
      startDate: String(act.startDate || ''), endDate: String(act.endDate || ''),
      includeWeekends: act.includeWeekends === true, status: activityStatus(act),
      costCenter: String(act.project || ''), order: String(act.order || ''), billing: String(act.billing || ''),
      participantIds,
    },
    reportOptions: { hideInactiveByWeek: hideInactiveByWeek === true },
    rows,
  };
}
function workScheduleRevisionDiff(previous, current) {
  if (!previous?.snapshot) return { initial: true, added: current.rows.filter(row => row.assigned).length, removed: 0, changed: 0, metadata: [] };
  const prior = previous.snapshot;
  const priorRows = new Map((prior.rows || []).map(row => [`${row.employeeId || row.employee}\u0000${row.date}`, row]));
  const currentRows = new Map((current.rows || []).map(row => [`${row.employeeId || row.employee}\u0000${row.date}`, row]));
  let added = 0, removed = 0, changed = 0;
  for (const [key, row] of currentRows) {
    const before = priorRows.get(key);
    if (!before) { if (row.assigned) added++; continue; }
    if (!before.assigned && row.assigned) { added++; continue; }
    if (before.assigned && !row.assigned) { removed++; continue; }
    if (JSON.stringify([before.assigned, before.workCodeId, before.workCode, before.administrativeValue, before.physicalShift, before.deviation]) !== JSON.stringify([row.assigned, row.workCodeId, row.workCode, row.administrativeValue, row.physicalShift, row.deviation])) changed++;
  }
  for (const [key, row] of priorRows) if (!currentRows.has(key) && row.assigned) removed++;
  const metadata = [];
  const priorActivity = prior.activity || {};
  const currentActivity = current.activity || {};
  [['name','Activity name'],['startDate','Start date'],['endDate','End date'],['costCenter','Cost center'],['order','Order'],['billing','Billing explanation'],['includeWeekends','Weekend inclusion'],['status','Activity status']].forEach(([key,label]) => {
    if (priorActivity[key] !== currentActivity[key]) metadata.push(label);
  });
  const oldPeople = [...(priorActivity.participantIds || [])].sort((a,b)=>a-b).join(',');
  const newPeople = [...(currentActivity.participantIds || [])].sort((a,b)=>a-b).join(',');
  const oldIds = new Set((priorActivity.participantIds || []).map(Number));
  const newIds = new Set((currentActivity.participantIds || []).map(Number));
  const employeeNames = new Map(employees.map(employee => [Number(employee.id), displayEmployeeName(employee)]));
  const addedParticipants = [...newIds].filter(id => !oldIds.has(id)).map(id => employeeNames.get(id) || `Employee ${id}`);
  const removedParticipants = [...oldIds].filter(id => !newIds.has(id)).map(id => employeeNames.get(id) || `Employee ${id}`);
  if (oldPeople !== newPeople && !metadata.includes('Participant list')) metadata.push('Participant list');
  if (prior.reportOptions?.hideInactiveByWeek !== current.reportOptions?.hideInactiveByWeek) metadata.push('Report personnel filter');
  return { initial: false, added, removed, changed, metadata, addedParticipants, removedParticipants };
}
function currentWorkScheduleChanges(activityId) {
  const act = activities.find(item => Number(item.id) === Number(activityId));
  if (!act) return null;
  const latest = (workScheduleHistory[String(activityId)] || []).at(-1) || null;
  const current = workScheduleRevisionSnapshot(act, latest?.reportOptions?.hideInactiveByWeek === true);
  return { latest, current, diff: workScheduleRevisionDiff(latest, current) };
}
function recordActivityWorkSchedulePrint(act, hideInactiveByWeek) {
  const activityKey = String(act.id);
  const revisions = workScheduleHistory[activityKey] || [];
  const snapshot = workScheduleRevisionSnapshot(act, hideInactiveByWeek);
  const diffFromPrevious = workScheduleRevisionDiff(revisions.at(-1) || null, snapshot);
  const revision = {
    id: `work-schedule-revision-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    printedAt: new Date().toISOString(),
    activityName: String(act.name || ''),
    reportOptions: { hideInactiveByWeek: hideInactiveByWeek === true },
    diffFromPrevious,
    snapshot,
  };
  recordUndo();
  workScheduleHistory[activityKey] = [...revisions, revision].slice(-20);
  markUnsaved();
  saveState().catch(error => showToast(`Print requested, but revision history could not be saved to browser recovery: ${error.message}`, 7000));
  if (canUseFileSystemSave() && localBackupFileHandle) {
    if (localBackupFileHandle) {
      writeLocalBackupFile(localBackupFileHandle).then(() => markFileSaved()).catch(error => console.warn('Work schedule revision was not directly written to planner file:', error?.message || error));
    }
  }
  updateUndoButton();
  updateSbStatus();
  if (currentPage === 'work-schedule-history') renderWorkScheduleHistoryPage();
  showToast(`Work schedule print requested · ${new Date(revision.printedAt).toLocaleString('en-GB')}`, 3500);
  return revision;
}
function workScheduleSnapshotHtml(snapshot, options = {}) {
  const activity = snapshot.activity || {};
  const dates = [...new Set((snapshot.rows || []).map(row => row.date))].sort();
  const reportLabel = options.historical ? 'ARCHIVED WORK SCHEDULE' : `${activity.status === 'tentative' ? 'DRAFT · ' : ''}Work Schedule`;
  const fortnightSections = activityReportPrintFortnightChunks(activity).map(fortnight => {
    const fortnightPeople = new Map();
    const fortnightRows = (snapshot.rows || []).filter(row => fortnight.dates.includes(row.date));
    fortnightRows.forEach(row => { if (!fortnightPeople.has(row.employeeId)) fortnightPeople.set(row.employeeId, { name: row.employee, role: row.employeeRole || '', rows: new Map() }); fortnightPeople.get(row.employeeId).rows.set(row.date, row); });
    return `<section class="report-section"><div class="report-header"><div><h1>${reportLabel}: ${esc(activity.name || 'Activity')}</h1><div class="period">${fmtMed(fortnight.dates[0])} – ${fmtMed(fortnight.dates[fortnight.dates.length - 1])}</div></div><div class="week-label">Weeks ${fortnight.weekKeys.map(key => key.split('-W')[1]).join(' & ')}</div></div><div class="info-box"><div><b>Cost Center:</b> ${esc(activity.costCenter || '—')}</div><div><b>Order:</b> ${esc(activity.order || '—')}</div><div><b>Billing:</b> ${esc(activity.billing || '—')}</div></div><table class="fortnight-grid"><thead>${activityReportFortnightHeaders(fortnight.dates)}</thead><tbody>${fortnightPeople.size ? [...fortnightPeople.values()].map(person => `<tr class="person-row"><td class="employee-cell"><strong>${esc(person.name)}</strong>${person.role ? `<small>${esc(person.role)}</small>` : ''}</td>${fortnight.dates.map(date => { const row=person.rows.get(date); return `<td class="report-cell${isWknd(new Date(`${date}T00:00:00`)) ? ' weekend' : ''}" title="${row?.assigned ? esc(`${row.workCode} · ${row.physicalShift}`) : ''}">${row?.assigned?`<strong>${esc(row.workCode.split(' ')[0])}</strong><small>${esc(row.physicalShift.split(' ')[0])}</small>${row.deviation?`<small class="report-deviation">${esc(row.deviation)}</small>`:''}`:''}</td>`; }).join('')}</tr>`).join('') : `<tr><td colspan="${fortnight.dates.length+1}" class="empty-note">No participants scheduled in this period.</td></tr>`}</tbody></table></section>`;
  });
  const title = `${options.historical ? 'Archived ' : ''}Work Schedule - ${activity.name || 'Activity'}`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4 landscape;margin:5mm}*{box-sizing:border-box}:root{--weekend-bg:#fff7ed;--weekend-text:#c2410c;--weekend-border:#fed7aa}html,body{width:100%;height:100%}body{font:7.5px/1.05 Arial,sans-serif;color:#111;margin:0}.report-section{height:200mm;max-height:200mm;overflow:hidden;page-break-after:always;break-after:page;display:flex;flex-direction:column}.report-section:last-child{page-break-after:auto;break-after:auto}.report-header{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:2mm}.week-label{font-size:12px;font-weight:700;color:#333;white-space:nowrap}h1{font-size:12px;line-height:1.1;margin:0 0 2px}.period{color:#555;margin:0;font-size:7px}.info-box{background:#f5f5f5;border:1px solid #bbb;padding:3px 5px;margin:0 0 2mm;display:flex;gap:14px;font-size:7px}table{width:100%;border-collapse:collapse;table-layout:fixed;flex:1}thead{display:table-header-group}.fortnight-grid th,.fortnight-grid td{padding:1px 2px;border:1px solid #999;text-align:center;vertical-align:middle;overflow-wrap:anywhere}.fortnight-grid .employee-column{width:37mm;text-align:left}.fortnight-grid .date-column{width:auto}.week-number-row th{height:5mm;background:#e8e8e8;font-size:7px;border-bottom:0}.date-heading-row th{height:9mm;background:#f5f5f5;font-size:7px}.date-heading-row small{display:block;font-weight:400;color:#555;font-size:6px;margin-top:1px}.date-heading-row .weekend{background:#eee4d8;color:#8b4513}.muted{display:block;color:#555;font-size:6.5px;margin-top:1px}.weekend{background:var(--weekend-bg)}th.weekend{color:var(--weekend-text)}.person-row{break-inside:avoid;page-break-inside:avoid;height:7mm}.employee-cell{text-align:left!important;padding-left:3px!important}.employee-cell strong,.employee-cell small,.report-cell strong,.report-cell small{display:block}.employee-cell strong{font-size:7px}.employee-cell small,.report-cell small{font-size:6px;color:#333;margin-top:1px}.report-cell{height:7mm}.report-cell strong{font-size:7px}.empty-cell{color:#777}.report-deviation{color:#b91c1c!important}.empty-note{text-align:center;padding:8px}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body>${sections.join('')}</body></html>`;
}
function openActivityReport(id) {
  const act = activities.find(item => item.id === id);
  if (!act) return;
  if (activityStatus(act) === 'cancelled') return;
  if (activityReportId !== id) activityReportHideInactiveByWeek = false;
  else activityReportHideInactiveByWeek = document.getElementById('activity-report-hide-inactive-week')?.checked === true || activityReportHideInactiveByWeek;
  const contentScroll = document.getElementById('activity-report-content');
  const previewScrollTop = contentScroll?.scrollTop || 0;
  const weekPreviewScrollTop = contentScroll?.querySelector('#activity-report-week-preview')?.scrollTop || 0;
  activityReportId = id;
  const dates = activityReportDates(act);
  const participantGroups = activityReportParticipantGroups(act);

  document.getElementById('activity-report-title').textContent = `${activityStatus(act) === 'tentative' ? 'DRAFT · ' : ''}Work Schedule: ${act.name}`;
  document.getElementById('activity-report-content').innerHTML = `
    <div style="margin-bottom:14px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><div style="flex:1;min-width:0"><div style="background:var(--muted-bg);border:1px solid var(--border);border-radius:6px;padding:10px"><div><b>Cost Center:</b> ${esc(act.project || 'Not specified')}</div><div style="margin-top:4px"><b>Order:</b> ${esc(act.order || 'Not specified')}</div><div style="margin-top:4px"><b>Billing explanation:</b> ${esc(act.billing || 'No note')}</div></div><div class="muted text-sm" style="margin-top:7px">Period: ${fmtMed(act.startDate)} – ${fmtMed(act.endDate)} · ${(act.participants || []).length} participant${(act.participants || []).length === 1 ? '' : 's'}</div></div>${renderSecurityLabel()}</div>
    <div id="activity-report-standard-preview" style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:12px;min-width:620px">
      <thead><tr style="text-align:left;border-bottom:2px solid var(--border)">
        <th style="padding:7px 8px;min-width:150px">Employee</th>${dates.map(date => { const weekend = isWknd(new Date(`${date}T00:00:00`)); return `<th style="padding:7px 8px;min-width:92px;background:${weekend ? 'var(--weekend-bg)' : 'transparent'};color:${weekend ? 'var(--weekend-text)' : 'inherit'};border-left:${weekend ? '1px solid var(--weekend-border)' : '0'};border-right:${weekend ? '1px solid var(--weekend-border)' : '0'}">${new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}<div class="muted" style="font-weight:400;margin-top:2px">${fmtShort(date)}</div></th>`; }).join('')}
      </tr></thead>
      <tbody>${participantGroups.length ? participantGroups.map(group => `<tr class="activity-report-group-row" data-group-weeks="${activityReportWeekChunks(dates).filter(week => group.participants.some(({ emp: groupEmployee }) => week.dates.some(date => activityReportHasAssignment(act, groupEmployee.id, date)))).map(week => week.weekKey).join(' ')}"><td colspan="${dates.length + 1}" style="padding:7px 8px;background:${group.color}18;border-bottom:1px solid ${group.color}"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${group.color};margin-right:5px"></span><strong>${esc(group.name)}</strong></td></tr>${group.participants.map(({ participant, emp }) => {
        const activeWeeks = activityReportWeekChunks(dates).filter(week => week.dates.some(date => activityReportHasAssignment(act, emp.id, date))).map(week => week.weekKey);
        const groupWeeks = activityReportWeekChunks(dates).filter(week => group.participants.some(({ emp: groupEmployee }) => week.dates.some(date => activityReportHasAssignment(act, groupEmployee.id, date)))).map(week => week.weekKey);
        return `<tr class="activity-report-person-row" data-active-weeks="${activeWeeks.join(' ')}" style="border-bottom:1px solid var(--border)"><td style="padding:8px;font-weight:500">${displayEmployeeNameMarkup(emp)}</td>${dates.map(date => {
          const active = activityReportHasAssignment(act, emp.id, date);
          const cell = active ? activityReportCellInfo(act, emp, date) : { className: isWknd(new Date(`${date}T00:00:00`)) ? 'weekend' : '', style: isWknd(new Date(`${date}T00:00:00`)) ? 'background:var(--weekend-bg);color:var(--muted);' : 'color:var(--muted);', html: '—', weekend: isWknd(new Date(`${date}T00:00:00`)) };
          const deviation = active ? dailyDeviationLabel(emp.id, date) : '';
          const details = deviation ? `<div style="font-size:10px;margin-top:3px;color:var(--destructive)">${esc(deviation)}</div>` : '';
          return `<td class="${cell.className}" style="padding:8px;${cell.style}border-left:${cell.weekend ? '1px solid var(--weekend-border)' : '0'};border-right:${cell.weekend ? '1px solid var(--weekend-border)' : '0'}">${cell.html}${details}</td>`;
        }).join('')}</tr>`;
      }).join('')}<tr class="activity-report-group-end" data-group-weeks="${[...new Set(activityReportWeekChunks(dates).filter(week => group.participants.some(({ emp: groupEmployee }) => week.dates.some(date => activityReportHasAssignment(act, groupEmployee.id, date)))).map(week => week.weekKey))].join(' ')}"><td colspan="${dates.length + 1}" style="display:none"></td></tr>`).join('') : `<tr><td colspan="${dates.length + 1}" class="empty-note" style="padding:24px;text-align:center">No participants assigned.</td></tr>`}</tbody>
    </table>`;
  ensureActivityReportHideOption();
  const content = document.getElementById('activity-report-content');
  content.querySelector('#activity-report-week-preview')?.remove();
  const standardPreview = document.getElementById('activity-report-standard-preview');
  if (standardPreview) standardPreview.hidden = activityReportHideInactiveByWeek;
  if (activityReportHideInactiveByWeek) {
    applyActivityReportWeeklyPreview();
    const weekPreview = content.querySelector('#activity-report-week-preview');
    if (weekPreview) weekPreview.scrollTop = weekPreviewScrollTop;
  }
  content.scrollTop = previewScrollTop;
  document.getElementById('activity-report-modal').classList.add('open');
}
function activityReportCsvValue(value) { return `"${String(value ?? '').replace(/"/g, '""')}"`; }
function activityReportParticipantGroups(act) {
  const groups = new Map();
  [...(act.participants || [])].forEach(participant => {
    const emp = empById(participant.id);
    if (!emp) return;
    const name = emp.department || 'Not specified';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push({ participant, emp });
  });
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, participants]) => ({
    name,
    color: resolveDeptColor(name) || '#999',
    participants: participants.sort((a, b) => a.emp.name.localeCompare(b.emp.name)),
  }));
}
function exportActivityReportCsv() {
  const act = activities.find(item => item.id === activityReportId);
  if (!act) return;
  const draftLabel = activityStatus(act) === 'tentative' ? 'DRAFT · ' : '';
  const rows = activityReportRows(act);
  const lines = [['Report', 'Activity', 'Cost Center', 'Order', 'Billing explanation', 'Employee', 'Department', 'Date', 'Work Code / Administrative value', 'Physical Shift', 'Daily Deviation / Absence'],
    ...rows.map(row => [`${draftLabel}Work Schedule`, act.name, act.project || '', act.order || '', act.billing || '', row.employee, row.department, row.date, row.shiftType, row.shift, row.deviation])]
    .map(row => row.map(activityReportCsvValue).join(','));
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url;
  link.download = `${act.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'activity'}-report.csv`;
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function printActivityReport() {
  const act = activities.find(item => item.id === activityReportId);
  if (!act) return;
  const draftLabel = activityStatus(act) === 'tentative' ? 'DRAFT · ' : '';
  const dates = activityReportCalendarDates(act);
  if (!dates.length) {
    alert('This activity has no reportable workdays. Extend the activity period before printing.');
    return;
  }
  const participantGroups = activityReportParticipantGroups(act);
  const hideInactiveByWeek = document.getElementById('activity-report-hide-inactive-week')?.checked === true;
  const peoplePerPage = 40;
  const sections = [];
  for (const fortnight of activityReportPrintFortnightChunks(act)) {
    const scheduledWeeks = activityReportWeekChunks(fortnight.dates).filter(week =>
      participantGroups.some(group => group.participants.some(({ emp }) =>
        week.dates.some(date => date >= act.startDate && date <= act.endDate && activityAssignmentInfo(act, emp.id, date, true)))));
    const chunkDates = scheduledWeeks.flatMap(week => week.dates).filter(date => fortnight.dates.includes(date));
    if (!chunkDates.length) continue;
    const weeks = scheduledWeeks;
    const visiblePeople = participantGroups.flatMap(group => group.participants.map(({ emp }) => emp))
      .filter(emp => !hideInactiveByWeek || chunkDates.some(date => date >= act.startDate && date <= act.endDate && activityAssignmentInfo(act, emp.id, date, true)));
    const weekLabel = weeks.map(week => `W${isoWeek(new Date(`${week.dates[0]}T00:00:00`))}`).join(' / ');
    const peoplePages = [];
    for (let index = 0; index < visiblePeople.length; index += peoplePerPage) peoplePages.push(visiblePeople.slice(index, index + peoplePerPage));
    if (!peoplePages.length) peoplePages.push([]);
    for (const [pageIndex, pagePeople] of peoplePages.entries()) {
      const participantCount = pagePeople.length;
      const legendEntries = new Map();
      for (const emp of pagePeople) for (const date of chunkDates) {
        const info = activityAssignmentInfo(act, emp.id, date, true);
        if (!info) continue;
        const code = String(info.workCode.abbreviation || 'CODE').trim();
        const shiftKey = activityReportCompactShift(act, info.assignment);
        const shiftMeta = activityShiftMeta(act, info.assignment.shift);
        const shiftName = shiftMeta?.label || info.assignment.shift || shiftKey;
        const shiftRange = shiftMeta?.range || '';
        const shiftColor = normalizeHexColor(info.workCode.color, normalizeHexColor(activityDisplayColor(act), '#2563eb'));
        const tint = shiftKey === 'NIGHT' ? 25 : (shiftKey === 'EVE' ? 32 : (shiftKey === 'DAY' ? 22 : 12));
        const swatch = shiftKey === 'NIGHT'
          ? `background:color-mix(in srgb,${shiftColor} 42%,#fff);`
          : `background:color-mix(in srgb,${shiftColor} ${tint}%,#fff);`;
        const shiftIconSource = shiftMeta?.key === 'day' ? svgIcon('sun', shiftName) : shiftMeta?.key === 'night' ? svgIcon('moon', shiftName) : shiftMeta?.key === 'evening' ? svgIcon('evening', shiftName) : '';
        const shiftIcon = shiftIconSource.replace('<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="false" role="img"><title>', '<svg class="legend-shift-icon" viewBox="0 0 24 24" aria-hidden="true"><title>').replace(/<title>[^<]*<\/title>/, '');
        const specialMeaning = /^ØV\b/i.test(code) ? 'ATF døgn' : shiftKey === 'DAY' ? 'Dagskift 1930–0730' : '';
        const key = `${info.workCode.id || code}\u0000${info.administrativeValue || ''}`;
        if (!legendEntries.has(key)) legendEntries.set(key, {
          code: specialMeaning === 'ATF døgn' ? 'ØV' : specialMeaning ? 'DAY' : code,
          label: `${specialMeaning ? `${specialMeaning} · ` : ''}${info.workCode.name}${info.administrativeValue ? ` (${info.administrativeValue})` : ''}`,
          swatch,
          shifts: new Set(),
        });
        legendEntries.get(key).shifts.add(`${shiftIcon}${esc(shiftKey)}${shiftRange ? ` (${esc(shiftRange)})` : ''}`);
      }
      const legendRows = [...legendEntries.values()];
      const legendMarkup = legendRows.length ? `<table class="report-legend"><thead><tr><th colspan="3">Legend</th></tr><tr><th>Code</th><th>Meaning</th><th>Shift</th></tr></thead><tbody>${legendRows.map(entry => `<tr><td><span class="legend-swatch" style="${entry.swatch}"></span><strong>${esc(entry.code)}</strong></td><td>${esc(entry.label)}</td><td>${[...entry.shifts].join(', ') || '—'}</td></tr>`).join('')}</tbody></table>` : '';
      sections.push(`<section class="report-section">
      <div class="report-header"><div><h1>${draftLabel}Work Schedule: ${esc(act.name)}</h1><div class="period">${fmtMed(chunkDates[0])} – ${fmtMed(chunkDates[chunkDates.length - 1])} · ${participantCount} personnel${peoplePages.length > 1 ? ` · page ${pageIndex + 1}/${peoplePages.length}` : ''}</div></div><div class="week-label">${weekLabel}</div></div>
      <div class="info-box"><span><b>CC</b> ${esc(act.project || '—')}</span><span><b>Order</b> ${esc(act.order || '—')}</span><span><b>Billing</b> ${esc(act.billing || '—')}</span></div>
      <table class="fortnight-grid"><thead>${activityReportFortnightHeaders(chunkDates)}</thead><tbody>${participantCount ? pagePeople.map(emp => `<tr class="person-row"><td class="employee-cell"><strong>${displayEmployeeNameMarkup(emp)}</strong>${emp.role ? `<small>${esc(emp.role)}</small>` : ''}</td>${chunkDates.map(date => {
          const active = activityReportHasAssignment(act, emp.id, date);
          const week = weeks.find(item => item.weekKey === isoWeekStringFromDate(new Date(`${date}T00:00:00`)));
          const showInactiveCell = hideInactiveByWeek && weeks.find(item => item.weekKey === isoWeekStringFromDate(new Date(`${date}T00:00:00`)))?.dates.some(weekDate => weekDate >= act.startDate && weekDate <= act.endDate && activityAssignmentInfo(act, emp.id, weekDate, true)) && !active;
          const info = active ? activityAssignmentInfo(act, emp.id, date, true) : null;
          const deviation = active ? dailyDeviationLabel(emp.id, date) : '';
          const weekend = isWknd(new Date(`${date}T00:00:00`));
          const shiftKey = info ? (activityShiftMeta(act, info.assignment.shift)?.key || 'custom') : '';
          const shiftColor = info ? normalizeHexColor(info.workCode.color, normalizeHexColor(activityDisplayColor(act), '#2563eb')) : '';
          const tint = shiftKey === 'evening' ? 32 : (shiftKey === 'day' ? 22 : 12);
          const cellStyle = info
            ? shiftKey === 'night'
              ? `background:color-mix(in srgb,${shiftColor} 25%,#fff);color:#111;`
              : `background:color-mix(in srgb,${shiftColor} ${tint}%,${weekend ? '#fff7ed' : '#fff'});`
            : '';
          const shiftMeta = info ? activityShiftMeta(act, info.assignment.shift) : null;
          const shiftIconName = shiftMeta?.key === 'day' ? 'sun' : shiftMeta?.key === 'night' ? 'moon' : '';
          const shiftIconSvg = shiftIconName ? svgIcon(shiftIconName, shiftMeta.label) : '';
          const shiftIcon = shiftIconSvg.replace('<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="false" role="img"><title>', '<svg class="print-shift-icon" viewBox="0 0 24 24" aria-hidden="true"><title>').replace(/<title>[^<]*<\/title>/, '');
          return `<td class="report-cell ${weekend ? 'weekend ' : ''}${shiftKey ? `${shiftKey}-shift` : ''}" style="${cellStyle}" title="${info ? esc(`${info.workCode.name} · ${info.physicalShift} · ${info.administrativeValue}`) : ''}">${info ? activityReportPrintCellContent(act, info, shiftIcon) : showInactiveCell ? '<span class="empty-cell">—</span>' : ''}${deviation ? `<small class="report-deviation">${esc(deviation)}</small>` : ''}</td>`;
        }).join('')}</tr>`).join('') : `<tr><td colspan="${chunkDates.length + 1}" class="empty-note">${hideInactiveByWeek ? 'No personnel scheduled in these weeks.' : 'No participants assigned.'}</td></tr>`}</tbody></table>
      ${legendMarkup}
    </section>`);
    }
  }
  const printWindow = window.open('', '_blank', 'width=1400,height=900');
  if (!printWindow) { alert('Please allow pop-ups to print the activity report.'); return; }
  recordActivityWorkSchedulePrint(act, hideInactiveByWeek);
  printWindow.document.write(`<!doctype html><html><head><title>Work Schedule - ${esc(act.name)}</title><style>
    @page{size:297mm 210mm;margin:5mm}*{box-sizing:border-box}:root{--surface:#fff;--text:#111;--muted:#555;--weekend-bg:#fff7ed;--weekend-text:#c2410c;--weekend-border:#fed7aa}html,body{width:100%;height:100%;margin:0}body{font:7px/1 Arial,sans-serif;color:#111}.report-section{width:287mm;height:200mm;max-height:200mm;overflow:hidden;page-break-before:always;break-before:page;page-break-after:always;break-after:page;page-break-inside:avoid;break-inside:avoid;display:flex;flex-direction:column}.report-section:first-child{page-break-before:auto;break-before:auto}.report-section:last-child{page-break-after:auto;break-after:auto}.report-header{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:1mm}.week-label{font-size:10px;font-weight:700;color:#333;white-space:nowrap}h1{font-size:10px;line-height:1;margin:0 0 1px}.period{color:#555;margin:0;font-size:6px}.info-box{background:#f5f5f5;border:1px solid #bbb;padding:2px 4px;margin:0 0 1mm;display:flex;gap:8px;font-size:6px}.report-legend{width:auto;max-width:150mm;margin-top:1mm;font-size:6px;line-height:1.15;table-layout:auto}.report-legend th,.report-legend td{border:1px solid #777;padding:1px 3px;text-align:left}.report-legend thead tr:first-child th{background:#e8e8e8;font-size:7px}.report-legend thead tr:nth-child(2) th{background:#f5f5f5}.report-legend td:first-child{min-width:24mm;white-space:nowrap}.report-legend td:last-child{min-width:38mm}.legend-swatch{display:inline-block;width:9px;height:7px;margin-right:3px;border:1px solid #555;vertical-align:middle}.legend-shift-icon{width:9px;height:9px;margin-right:2px;vertical-align:-1px;stroke:#172554;stroke-width:2;fill:none}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}.fortnight-grid th,.fortnight-grid td{padding:.4px 1px;border:1px solid #777;text-align:center;vertical-align:middle;overflow:hidden}.fortnight-grid .employee-column{width:42mm;text-align:left}.fortnight-grid .date-column{width:auto}.report-section .date-heading-row th{white-space:nowrap}.week-number-row th{height:2.5mm;background:#e8e8e8;font-size:5.5px;border-bottom:0}.date-heading-row th{height:4mm;background:#f5f5f5;font-size:5px}.date-heading-row small{display:block;font-weight:400;color:#555;font-size:4.5px;margin-top:0}.date-heading-row .weekend{background:#eee4d8;color:#8b4513}.muted{display:block;color:#555;font-size:5px;margin-top:0}.weekend{background:var(--weekend-bg)}th.weekend{color:var(--weekend-text)}.section-row td{padding:0 3px!important;text-align:left!important;background:color-mix(in srgb,var(--section-color) 13%,white);border-color:color-mix(in srgb,var(--section-color) 60%,#999);font-size:5.5px;font-weight:700;height:2mm}.section-dot{display:inline-block;width:4px;height:4px;border-radius:50%;margin-right:2px;background:var(--section-color)}.person-row{break-inside:avoid;page-break-inside:avoid;height:3mm}.fortnight-grid td{padding:0;line-height:1}.employee-cell{text-align:left!important;padding-left:1.5px!important}.employee-cell strong,.employee-cell small,.report-cell strong,.report-cell small{display:block}.employee-cell strong{font-size:5.2px;line-height:1}.employee-cell small,.report-cell small{font-size:4.3px;color:#333;margin-top:0;line-height:1}.employee-cell small{max-height:1em;overflow:hidden}.report-cell{height:3mm}.report-cell strong{font-size:5px;white-space:nowrap;overflow:hidden}.report-cell small{white-space:nowrap;overflow:hidden}.report-shift-code{display:flex;align-items:center;justify-content:center;gap:1px}.print-shift-icon{width:7px;height:7px;flex:0 0 auto;stroke:#172554;stroke-width:2;fill:none} .report-cell.weekend{background-color:#f6f1eb}.report-section .person-row,.report-section .report-cell{height:4mm}.report-section .employee-cell strong,.report-section .report-cell strong{font-size:6.5px;line-height:1.05}.report-section .employee-cell small,.report-section .report-cell small{font-size:5px;line-height:1.05}.empty-cell{color:#777}.report-deviation{color:#b91c1c!important}.empty-note{text-align:center;padding:4px}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
  </style></head><body>${sections.join('')}</body></html>`);
  printWindow.document.close();
  printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true });
  printWindow.focus();
  printWindow.print();
}

function teamReportDates(start, end) {
  const dates = [];
  for (const d = new Date(`${start}T00:00:00`); fmt(d) <= end; d.setDate(d.getDate() + 1)) dates.push(fmt(d));
  return dates;
}
function teamReportEntries(start, end) {
  return sortedEmployees().map(emp => {
    const employeeActivities = activities.filter(act => {
      const participant = participantFor(act, emp.id);
      return act.startDate <= end && act.endDate >= start && participant && activityHasScheduledShift(act, emp.id, start, end);
    })
      .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name));
    return { emp, activities: employeeActivities };
  });
}
function teamReportActivities(entries) {
  return [...new Map(entries.flatMap(({ activities: employeeActivities }) => employeeActivities.map(act => [act.id, act]))).values()]
    .sort((a, b) => a.name.localeCompare(b.name));
}
function teamReportBillingSummary(reportActivities) {
  return `<div class="billing-summary" style="margin-bottom:15px;padding:10px;background:var(--muted-bg, #f8f9fa);border:1px solid #ccc;font-size:11px"><strong style="display:block;margin-bottom:7px">Billing codes for the period:</strong>${reportActivities.length ? `<table style="width:100%;border-collapse:collapse;font-size:11px"><thead><tr><th style="padding:5px 7px;border:1px solid #ccc;text-align:left">Activity</th><th style="padding:5px 7px;border:1px solid #ccc;text-align:left">CC</th><th style="padding:5px 7px;border:1px solid #ccc;text-align:left">Order</th><th style="padding:5px 7px;border:1px solid #ccc;text-align:left">Free text</th></tr></thead><tbody>${reportActivities.map(act => `<tr><td style="padding:5px 7px;border:1px solid #ccc;font-weight:600;color:${act.color || 'inherit'}">${esc(act.name)}</td><td style="padding:5px 7px;border:1px solid #ccc">${esc(act.project || '-')}</td><td style="padding:5px 7px;border:1px solid #ccc">${esc(act.order || '-')}</td><td style="padding:5px 7px;border:1px solid #ccc">${esc(act.billing || '-')}</td></tr>`).join('')}</tbody></table>` : 'No activities in this period'}</div>`;
}
function teamReportShiftRange(act, participant, shift) {
  const shiftType = assignmentShiftType(shift, participant);
  if (shift === 'normal' || shift === 'day' || shift === 'evening' || shift === 'night') return activityDefaultShift(shift, act);
  if (shift === 'turn') return 'Turnaround';
  const configuredRange = activityDefaultShift(shiftType, act);
  const oppositeDefault = shiftType === 'night' ? activityDefaultShift('day', act) : activityDefaultShift('night', act);
  return shift === 'fullday' || shift === oppositeDefault ? configuredRange : shift;
}
function teamReportCellInfo(emp, act, date) {
  if (!act) return '';
  if (date < act.startDate || date > act.endDate) return '';
  const day = new Date(`${date}T00:00:00`);
  if (isWknd(day) && !act.includeWeekends) return '';
  const info = activityAssignmentInfo(act, emp.id, date);
  if (!info) return null;
  const hours = info.administrativeMeasure.hours;
  const days = info.administrativeMeasure.units;
  const tint = info.assignment.shift === 'night' ? 0.22 : (info.assignment.shift === 'evening' ? 0.18 : 0.12);
  const activityLabel = act.abbreviation || act.name;
  const workCodeName = String(info.workCode.name || info.workCode.abbreviation || 'CODE').trim();
  const workCodeLine = info.assignment.shift === 'normal' && String(info.workCode.abbreviation || '').toUpperCase() === 'NA'
    ? 'NA (Normal Arbeidstid)'
    : workCodeName;
  const duration = activityShiftMeta(act, info.assignment.shift)?.range || info.physicalShift;
  return {
    html: `<div style="display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;color:${act.color || 'inherit'}"><span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:${act.color || 'currentColor'};flex:0 0 auto"></span>${esc(activityLabel)}</div><div style="font-weight:700">${esc(workCodeLine)}</div><div style="font-size:10px;margin-top:2px">Shift duration: ${esc(duration)}</div>`,
    hours,
    days,
    tint,
    workCode: info.workCode,
    activity: act,
  };
}
function teamReportCell(emp, act, date) {
  const info = teamReportCellInfo(emp, act, date);
  return info ? info.html : '';
}
function teamReportEntryCellInfos(entry, date) {
  return entry.activities
    .map(act => teamReportCellInfo(entry.emp, act, date))
    .filter(Boolean);
}
function teamReportEntryCellInfo(entry, date) {
  const infos = teamReportEntryCellInfos(entry, date);
  if (!infos.length) return null;
  return {
    html: infos.map((info, index) => `<div${index ? ' style="margin-top:5px;padding-top:5px;border-top:1px solid rgba(0,0,0,0.08)"' : ''}>${info.html}</div>`).join(''),
    hours: infos.reduce((sum, info) => sum + info.hours, 0),
    days: infos.reduce((sum, info) => sum + info.days, 0),
    tint: infos[0].tint,
    workCode: infos[0].workCode,
    activity: infos[0].activity,
    items: infos,
  };
}
function teamReportActivityLabels(employeeActivities) {
  return employeeActivities.length
    ? employeeActivities.map(act => `<span style="color:${act.color || 'var(--muted)'}">${esc(act.name)}</span>`).join(' · ')
    : 'No activities in this period';
}
function openTeamScheduleReport() {
  const start = new Date();
  const end = new Date(start);
  end.setDate(end.getDate() + 30);
  document.getElementById('team-report-start').value = fmt(start);
  document.getElementById('team-report-end').value = fmt(end);
  teamReportSelectedActivityIds = null;
  document.getElementById('team-report-modal').classList.add('open');
  renderTeamScheduleReport();
}
function teamReportAvailableActivities(start, end) {
  return activities.filter(act => act.startDate <= end && act.endDate >= start && activityVisibleForScheduleSection(act))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name));
}
function setTeamReportActivitySelection(id, checked) {
  const start = document.getElementById('team-report-start')?.value;
  const end = document.getElementById('team-report-end')?.value;
  const available = teamReportAvailableActivities(start, end);
  const selected = new Set(teamReportSelectedActivityIds ?? available.map(act => act.id));
  if (checked) selected.add(Number(id)); else selected.delete(Number(id));
  teamReportSelectedActivityIds = [...selected];
  renderTeamScheduleReport();
}
function setTeamReportAllActivities(checked) {
  const start = document.getElementById('team-report-start')?.value;
  const end = document.getElementById('team-report-end')?.value;
  teamReportSelectedActivityIds = checked ? teamReportAvailableActivities(start, end).map(act => act.id) : [];
  renderTeamScheduleReport();
}
function renderTeamScheduleReport() {
  const start = document.getElementById('team-report-start').value;
  const end = document.getElementById('team-report-end').value;
  const content = document.getElementById('team-report-content');
  if (!start || !end || end < start) { content.innerHTML = '<div class="empty-note" style="padding:24px;text-align:center">Choose a valid date range.</div>'; return; }
  const dates = teamReportDates(start, end);
  const availableActivities = teamReportAvailableActivities(start, end);
  if (teamReportSelectedActivityIds === null) teamReportSelectedActivityIds = availableActivities.map(act => act.id);
  const selectedActivityIds = new Set(teamReportSelectedActivityIds);
  const entries = teamReportEntries(start, end).map(entry => ({ ...entry, activities: entry.activities.filter(act => selectedActivityIds.has(act.id)) })).filter(entry => entry.activities.length);
  const reportActivities = teamReportActivities(entries);
  const allSelected = availableActivities.length > 0 && availableActivities.every(act => selectedActivityIds.has(act.id));
  content.innerHTML = `
    <div style="margin-bottom:14px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><div><div style="font-weight:600;font-size:14px">Team Work Schedule</div><div class="muted text-sm" style="margin-top:3px">Period: ${fmtMed(start)} – ${fmtMed(end)}</div></div>${renderSecurityLabel()}</div>
    ${teamReportBillingSummary(reportActivities)}
    <div style="margin-bottom:14px;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--muted-bg)"><div style="font-weight:600;margin-bottom:7px">Activities to include</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><label style="display:flex;align-items:center;gap:6px;font-size:12px"><input type="checkbox" ${allSelected ? 'checked' : ''} onchange="setTeamReportAllActivities(this.checked)"> Select all</label><button class="btn btn-sm" type="button" onclick="setTeamReportAllActivities(false)">Clear all</button></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:5px">${availableActivities.map(act => `<label style="display:flex;align-items:flex-start;gap:6px;font-size:12px"><input type="checkbox" ${selectedActivityIds.has(act.id) ? 'checked' : ''} onchange="setTeamReportActivitySelection(${act.id},this.checked)"><span><b>${esc(act.name)}</b><small class="muted" style="display:block">${fmtShort(act.startDate)} – ${fmtShort(act.endDate)} · ${esc(activityStatusMeta(act).label)}</small></span></label>`).join('') || '<span class="muted">No activities overlap this period.</span>'}</div></div>
    <div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:11px;min-width:${220 + dates.length * 92 + 150}px">
      <thead><tr style="text-align:left;border-bottom:2px solid var(--border)"><th style="padding:7px 8px;min-width:210px;position:sticky;left:0;background:var(--surface);z-index:1">Employee / Activity</th>${dates.map(date => { const weekend = isWknd(new Date(`${date}T00:00:00`)); return `<th style="padding:7px 6px;min-width:92px;background:${weekend ? 'var(--weekend-bg)' : 'var(--surface)'};color:${weekend ? 'var(--weekend-text)' : 'inherit'};border-left:${weekend ? '1px solid var(--weekend-border)' : '0'};border-right:${weekend ? '1px solid var(--weekend-border)' : '0'}">${new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}<div class="muted" style="font-weight:400;margin-top:2px">${fmtShort(date)}</div></th>`; }).join('')}<th style="padding:7px 8px;min-width:70px">Days</th><th style="padding:7px 8px;min-width:70px">Hours</th></tr></thead>
      <tbody>${entries.map(entry => {
        const totalHours = dates.reduce((sum, date) => sum + (teamReportEntryCellInfo(entry, date)?.hours || 0), 0);
        const totalDays = dates.reduce((sum, date) => sum + (teamReportEntryCellInfo(entry, date)?.days || 0), 0);
        return `<tr style="border-bottom:1px solid var(--border)"><td style="padding:7px 8px;position:sticky;left:0;background:var(--surface);z-index:1"><div style="font-weight:600">${esc(entry.emp.name)}</div><div class="muted" style="font-size:10px;margin-top:2px">${teamReportActivityLabels(entry.activities)}</div></td>${dates.map(date => { const weekend = isWknd(new Date(`${date}T00:00:00`)); const cellInfo = teamReportEntryCellInfo(entry, date); return `<td style="padding:7px 6px;vertical-align:top;background:${cellInfo ? `color-mix(in srgb, ${cellInfo.workCode.color} ${cellInfo.tint * 100}%, transparent)` : (weekend ? 'var(--weekend-bg)' : 'transparent')};border-left:${weekend ? '1px solid var(--weekend-border)' : '0'};border-right:${weekend ? '1px solid var(--weekend-border)' : '0'}">${cellInfo ? cellInfo.html : ''}</td>`; }).join('')}<td style="padding:7px 8px;white-space:nowrap;font-weight:600">${entry.activities.length ? totalDays.toFixed(2) : ''}</td><td style="padding:7px 8px;white-space:nowrap;font-weight:600">${entry.activities.length ? totalHours.toFixed(1) : ''}</td></tr>`;
      }).join('')}</tbody>
    </table></div>`;
}
function printTeamScheduleReport() {
  const start = document.getElementById('team-report-start').value;
  const end = document.getElementById('team-report-end').value;
  if (!start || !end || end < start) { alert('Choose a valid date range first.'); return; }
  const dates = teamReportDates(start, end);
  const selectedActivityIds = new Set(teamReportSelectedActivityIds ?? teamReportAvailableActivities(start, end).map(act => act.id));
  const entries = teamReportEntries(start, end).map(entry => ({ ...entry, activities: entry.activities.filter(act => selectedActivityIds.has(act.id)) })).filter(entry => entry.activities.length);
  const reportActivities = teamReportActivities(entries);
  const secCfg = normalizeSecurityLabel(appSettings.securityLabel);
  const secLabelHtml = secCfg.enabled ? `<span class="security-label" style="--security-label-color:${esc(secCfg.color)}">${esc(secCfg.text)}</span>` : '';
  const sections = [];
  const fortnightChunks = activityReportPrintFortnightChunks({ startDate: start, endDate: end });
  for (let fortnightIndex = 0; fortnightIndex < fortnightChunks.length; fortnightIndex++) {
    const fortnight = fortnightChunks[fortnightIndex];
    const chunkDates = fortnight.dates;
    const weeksInChunk = activityReportWeekChunks(chunkDates);
    const visibleEntries = entries.map(entry => ({ ...entry, activities: entry.activities.filter(activity => chunkDates.some(date => teamReportCellInfo(entry.emp, activity, date))) })).filter(entry => entry.activities.length);
    sections.push(`<section class="report-section">
      <div class="report-header"><div><h1>Team Work Schedule</h1><div class="period">${fmtMed(chunkDates[0])} – ${fmtMed(chunkDates[chunkDates.length - 1])} · ${visibleEntries.length} personnel</div></div><div class="week-label">${weeksInChunk.map(week => `W${isoWeek(new Date(`${week.dates[0]}T00:00:00`))}`).join(' / ')}</div>${secLabelHtml}</div>
      ${fortnightIndex === 0 ? teamReportBillingSummary(reportActivities) : ''}
      <table class="fortnight-grid"><thead>${activityReportFortnightHeaders(chunkDates, '<th rowspan="2" class="total-column">Days</th><th rowspan="2" class="total-column">Hours</th>')}</thead>
      <tbody>${visibleEntries.map(entry => {
        const chunkHours = chunkDates.reduce((sum, date) => sum + (teamReportEntryCellInfo(entry, date)?.hours || 0), 0);
        const chunkDays = chunkDates.reduce((sum, date) => sum + (teamReportEntryCellInfo(entry, date)?.days || 0), 0);
        return `<tr class="person-row"><td class="employee-cell"><strong>${esc(entry.emp.name)}</strong>${entry.emp.role ? `<small>${esc(entry.emp.role)}</small>` : ''}<small class="activity-name">${teamReportActivityLabels(entry.activities)}</small></td>${chunkDates.map(date => {
          const weekend = isWknd(new Date(`${date}T00:00:00`));
          const cellInfo = teamReportEntryCellInfo(entry, date);
          return `<td class="report-cell${weekend ? ' weekend' : ''}" title="${cellInfo ? esc(cellInfo.items.map(info => `${info.workCode.name} · ${info.physicalShift} · ${formatCompactMeasure(info.days, info.hours)}`).join('; ')) : ''}"${cellInfo ? ` style="--work-code-color:${cellInfo.workCode.color};background:color-mix(in srgb, ${cellInfo.workCode.color} ${cellInfo.tint * 100}%, ${weekend ? 'var(--weekend-bg)' : 'white'})"` : ''}>${cellInfo ? cellInfo.items.map(info => {
            const assignment = info.activity ? activityAssignment(`${entry.emp.id}_${date}_${info.activity.id}`) : {};
            const workCodeName = String(info.workCode.name || info.workCode.abbreviation || 'CODE').trim();
            const workCodeLine = assignment.shift === 'normal' && String(info.workCode.abbreviation || '').toUpperCase() === 'NA'
              ? 'NA (Normal Arbeidstid)'
              : workCodeName;
            const duration = info.activity ? (activityShiftMeta(info.activity, assignment.shift)?.range || info.physicalShift) : info.physicalShift;
            return `<div class="report-assignment"><strong>${esc(workCodeLine)}</strong><small>Shift duration: ${esc(duration)}</small></div>`;
          }).join('') : ''}</td>`;
        }).join('')}<td class="total-column">${formatHoursNumber(chunkDays)}</td><td class="total-column">${formatHoursNumber(chunkHours)}</td></tr>`;
      }).join('') || `<tr><td colspan="${chunkDates.length + 3}" class="empty-note">No personnel scheduled in this period.</td></tr>`}</tbody></table>
    </section>`);
  }
  const printWindow = window.open('', '_blank', 'width=1400,height=900');
  if (!printWindow) { alert('Please allow pop-ups to print the team schedule.'); return; }
  printWindow.document.write(`<!doctype html><html><head><title>Team Work Schedule</title><style>@page{size:A4 landscape;margin:5mm}*{box-sizing:border-box}:root{--muted:#555;--text:#111;--weekend-bg:#fff7ed;--weekend-text:#c2410c;--weekend-border:#fed7aa}html,body{width:100%;height:100%}body{font:7px/1 Arial,sans-serif;color:#111;margin:0}.report-section{height:200mm;max-height:200mm;overflow:hidden;page-break-after:always;break-after:page;display:flex;flex-direction:column}.report-section:last-child{page-break-after:auto;break-after:auto}.report-header{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:1mm}.report-header h1{font-size:10px;margin:0}.week-label{font-size:10px;font-weight:700;white-space:nowrap}.security-label{display:inline-flex;align-items:center;justify-content:center;padding:2px 6px;border-radius:3px;border:1px solid currentColor;background:var(--security-label-color,#16a34a);color:#fff;font-size:6px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;line-height:1;-webkit-print-color-adjust:exact;print-color-adjust:exact}.period{color:#555;margin:1px 0 0;font-size:6px}.billing-summary{margin:0 0 1mm!important;padding:2px!important;font-size:5.5px!important}.billing-summary strong{margin-bottom:1px!important}.billing-summary table{font-size:5.5px!important}.billing-summary th,.billing-summary td{padding:1px!important}table{width:100%;border-collapse:collapse;table-layout:fixed;flex:1}thead{display:table-header-group}.fortnight-grid th,.fortnight-grid td{padding:.4px 1px;border:1px solid #999;text-align:center;vertical-align:middle;overflow:hidden}.fortnight-grid .employee-column{width:32mm;text-align:left}.fortnight-grid .date-column{width:auto}.week-number-row th{height:2.5mm;background:#e8e8e8;font-size:5.5px;border-bottom:0}.date-heading-row th{height:4mm;background:#f5f5f5;font-size:5px}.date-heading-row small{display:block;font-weight:400;color:#555;font-size:4.5px;margin-top:0}.date-heading-row .weekend{background:#eee4d8;color:#8b4513}.total-column{width:10mm;font-weight:600}.muted{display:block;color:#555;font-size:5px;margin-top:0}.activity-name{margin-top:0;color:#333;font-size:4.8px}.weekend{background:var(--weekend-bg)}th.weekend{color:var(--weekend-text)}.report-assignment + .report-assignment{margin-top:0;padding-top:0;border-top:1px solid #aaa}.report-assignment strong,.report-assignment small{display:block}.report-assignment strong{font-size:5px}.report-assignment small{font-size:4px;color:#444}.empty-cell{color:#777}.person-row{break-inside:avoid;page-break-inside:avoid;height:3mm}.employee-cell strong,.employee-cell small{display:block}.employee-cell strong{font-size:5.2px}.employee-cell small{font-size:4.3px;max-height:1em;overflow:hidden}.report-cell strong{font-size:5px;white-space:nowrap;overflow:hidden}.report-cell small{font-size:4px;white-space:nowrap;overflow:hidden}.empty-note{text-align:center;padding:4px}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body>${sections.join('')}</body></html>`);
  printWindow.document.close(); printWindow.focus(); printWindow.print();
}

// ═══ ACTIVITY SCHEDULE REPORT ══════════════════════════════════════
function activityScheduleStatuses() {
  return ['tentative', 'confirmed', 'cancelled'].filter(status => document.getElementById(`as-filter-${status}`)?.checked);
}
function activityScheduleDates(start, end) {
  const dates = [];
  for (const d = new Date(`${start}T00:00:00`); fmt(d) <= end; d.setDate(d.getDate() + 1)) dates.push(fmt(d));
  return dates;
}
function activityScheduleFilteredActivities(start, end, statuses) {
  return activities
    .filter(act => act.startDate <= end && act.endDate >= start && statuses.includes(activityStatus(act)) && activityVisibleForScheduleSection(act))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name));
}
function activityScheduleHeaderGroups(dates, keyFor, labelFor, className) {
  const groups = [];
  for (const ds of dates) {
    const date = new Date(`${ds}T00:00:00`);
    const key = keyFor(date);
    const group = groups[groups.length - 1];
    if (group && group.key === key) group.span += 1;
    else groups.push({ key, label: labelFor(date), span: 1 });
  }
  const weekHeader = className === 'activity-schedule-weeks';
  const style = weekHeader ? 'text-align:left;padding-left:8px;font-size:12px;font-weight:800;border-left:2px solid #555;background:#e5e7eb' : '';
  return `<tr class="${className}">${groups.map(group => `<th class="gday" colspan="${group.span}"${style ? ` style="${style}"` : ''}>${esc(group.label)}</th>`).join('')}</tr>`;
}
function activityScheduleDateHeaders(dates) {
  return `${activityScheduleHeaderGroups(
    dates,
    date => `${date.getFullYear()}-${date.getMonth()}`,
    date => date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    'activity-schedule-months'
  )}${activityScheduleHeaderGroups(
    dates,
    date => isoWeekStringFromDate(date),
    date => `Week ${isoWeek(date)}`,
    'activity-schedule-weeks'
  )}<tr class="activity-schedule-days">${dates.map(ds => {
    const date = new Date(`${ds}T00:00:00`);
    const weekStart = date.getDay() === 1;
    return `<th class="gday${isWknd(date) ? ' weekend' : ''}"${weekStart ? ' style="border-left:2px solid #555"' : ''}><span>${date.toLocaleDateString('en-US', { weekday: 'short' })}</span><div>${date.getDate()}</div></th>`;
  }).join('')}</tr>`;
}
function activityScheduleBarRow(act, dates) {
  const lifecycle = activityStatusMeta(act);
  const activityColor = activityDisplayColor(act);
  const barBackground = lifecycle.status === 'tentative'
    ? `repeating-linear-gradient(135deg,color-mix(in srgb,${activityColor} 38%,transparent) 0 5px,color-mix(in srgb,${activityColor} 12%,transparent) 5px 10px)`
    : activityColor;
  const barOpacity = lifecycle.status === 'tentative' ? '.9' : (dim && lifecycle.status !== 'cancelled' ? '.16' : '.28');
  const visibleStart = dates[0] > act.startDate ? dates[0] : act.startDate;
  const visibleEnd = dates[dates.length - 1] < act.endDate ? dates[dates.length - 1] : act.endDate;
  const startIdx = dates.indexOf(visibleStart);
  const endIdx = dates.indexOf(visibleEnd);
  const labelWidth = gridSpanLabelWidth(startIdx, endIdx);
  let row = `<tr><td class="gempl sticky-left" style="min-width:210px">
    <div class="act-cell-name">
      <span class="flex items-center gap-2" style="min-width:0">
        <span class="act-dot" style="background:${activityColor}"></span>
        <span class="act-name" title="${esc(act.name)}">${esc(activityDisplayName(act))}</span>
        ${act.abbreviation ? `<span style="font-size:10px;font-weight:700;color:${activityColor};flex-shrink:0">[${esc(act.abbreviation)}]</span>` : ''}
        ${lifecycle.status === 'confirmed' ? '' : `<span class="act-lifecycle ${lifecycle.className}">${lifecycle.label}</span>`}
      </span>
    </div>
    <div class="act-dates muted">${fmtShort(act.startDate)} – ${fmtShort(act.endDate)} · ${act.participants.length} attending</div>
  </td>`;
  for (const ds of dates) {
    const d = new Date(`${ds}T00:00:00`);
    const inR = ds >= act.startDate && ds <= act.endDate;
    if (!inR) { row += `<td class="gday${isWknd(d) ? ' weekend' : ''}"></td>`; continue; }
    const isS = ds === visibleStart, isE = ds === visibleEnd;
    const brl = isS ? '4px 0 0 4px' : '0', brr = isE ? '0 4px 4px 0' : '0';
    row += `<td class="gday${isWknd(d) ? ' weekend' : ''}${isS ? ' span-label-cell' : ''}" style="height:28px${isS ? ';overflow:visible;z-index:4' : ''}">
        <div class="act-bar${lifecycle.status === 'cancelled' ? ' cancelled-bar' : ''}" style="position:absolute;top:4px;bottom:4px;left:${isS ? '3px' : '0'};right:${isE ? '3px' : '0'};background:${barBackground};opacity:${barOpacity};border-radius:${brl} ${brr}"></div>
        ${isS ? `<span class="grid-span-label${lifecycle.status === 'cancelled' ? ' cancelled-label' : ''}" title="${esc(act.name)}" style="color:${activityColor};width:${labelWidth}px">${esc(activityDisplayName(act))}${lifecycle.status === 'confirmed' ? '' : (lifecycle.status === 'cancelled' ? `<span class="grid-span-status cancelled">${lifecycle.label}</span>` : ` · ${lifecycle.label}`)}</span>` : ''}
      </td>`;
  }
  return row + '</tr>';
}
function openActivityScheduleReport() {
  const start = new Date();
  const end = new Date(start);
  end.setDate(end.getDate() + 30);
  document.getElementById('as-start').value = fmt(start);
  document.getElementById('as-end').value = fmt(end);
  document.getElementById('activity-schedule-modal').classList.add('open');
  renderActivityScheduleReport();
}
function renderActivityScheduleReport() {
  const start = document.getElementById('as-start').value;
  const end = document.getElementById('as-end').value;
  const content = document.getElementById('activity-schedule-content');
  if (!start || !end || end < start) { content.innerHTML = '<div class="empty-note" style="padding:24px;text-align:center">Choose a valid date range.</div>'; return; }
  const statuses = activityScheduleStatuses();
  const dates = activityScheduleDates(start, end);
  const filtered = activityScheduleFilteredActivities(start, end, statuses);
  const secLabel = renderSecurityLabel();
  content.innerHTML = `
    <div style="margin-bottom:14px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><div><div style="font-weight:600;font-size:14px">Activity Schedule</div><div class="muted text-sm" style="margin-top:3px">Period: ${fmtMed(start)} – ${fmtMed(end)}</div></div>${secLabel}</div>
    ${!filtered.length ? '<div class="empty-note" style="padding:24px;text-align:center">No activities match the selected period and filters.</div>' : `<div style="overflow:auto"><table class="gtable"><thead><tr><th class="gempl sticky-left" rowspan="3" style="min-width:240px">Activity</th></tr>${activityScheduleDateHeaders(dates)}</thead><tbody>${filtered.map(act => activityScheduleBarRow(act, dates)).join('')}</tbody></table></div>`}
  `;
}
function printActivityScheduleReport() {
  const start = document.getElementById('as-start').value;
  const end = document.getElementById('as-end').value;
  if (!start || !end || end < start) { alert('Choose a valid date range first.'); return; }
  const statuses = activityScheduleStatuses();
  const dates = activityScheduleDates(start, end);
  const filtered = activityScheduleFilteredActivities(start, end, statuses);
  const secCfg = normalizeSecurityLabel(appSettings.securityLabel);
  const secLabelHtml = secCfg.enabled ? `<span class="security-label" style="--security-label-color:${esc(secCfg.color)}">${esc(secCfg.text)}</span>` : '';
  const sections = [];
  const weekGroups = [];
  for (const date of dates) {
    const key = isoWeekStringFromDate(new Date(`${date}T00:00:00`));
    let group = weekGroups.at(-1);
    if (!group || group.key !== key) { group = { key, dates: [] }; weekGroups.push(group); }
    group.dates.push(date);
  }
  for (let i = 0; i < weekGroups.length; i += 2) {
    const chunkDates = weekGroups.slice(i, i + 2).flatMap(group => group.dates);
    const weekActivities = filtered.filter(activity =>
      activity.startDate <= chunkDates.at(-1) && activity.endDate >= chunkDates[0]
      && activity.participants.some(participant => activityHasScheduledShift(activity, participant.id, chunkDates[0], chunkDates.at(-1)))
    );
    if (!weekActivities.length) continue;
    sections.push(`<section class="report-section">
      <div class="report-header"><h1>Activity Schedule</h1>${secLabelHtml}</div>
      <div class="period">Period: ${fmtMed(chunkDates[0])} – ${fmtMed(chunkDates[chunkDates.length - 1])}</div>
      <table><thead><tr><th class="employee-column" rowspan="3">Activity</th></tr>${activityScheduleDateHeaders(chunkDates)}</thead>
      <tbody>${weekActivities.map(act => activityScheduleBarRow(act, chunkDates)).join('')}</tbody></table>
    </section>`);
  }
  if (!sections.length) sections.push('<section class="report-section"><h1>Activity Schedule</h1><p>No activities match the selected period and filters.</p></section>');
  const printWindow = window.open('', '_blank', 'width=1400,height=900');
  if (!printWindow) { alert('Please allow pop-ups to print the activity schedule.'); return; }
  printWindow.document.write(`<!doctype html><html><head><title>Activity Schedule</title><style>@page{size:landscape;margin:8mm}*{box-sizing:border-box}:root{--muted:#666;--text:#111;--destructive:#dc2626;--surface:#fff}body{font:8px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#111;margin:0}.report-section{page-break-after:always;break-after:page}.report-section:last-child{page-break-after:auto;break-after:auto}.report-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:5px}.report-header h1{font-size:18px;margin:0}.security-label{display:inline-flex;align-items:center;justify-content:center;padding:3px 10px;border-radius:4px;border:1.5px solid currentColor;background:var(--security-label-color,#16a34a);color:#fff;font-size:9px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;line-height:1;-webkit-print-color-adjust:exact;print-color-adjust:exact}.period{color:#666;margin-bottom:10px}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}th,td{padding:4px 3px;border:1px solid #ddd;text-align:left;vertical-align:top;overflow-wrap:anywhere;position:relative}.employee-column{width:170px}.date-column{width:auto}.muted{color:#666;font-size:8px;margin-top:2px}.weekend{background:var(--weekend-bg)}.act-cell-name{display:flex;flex-direction:column;gap:2px}.act-dot{display:inline-block;width:10px;height:10px;border-radius:50%}.act-lifecycle{padding:1px 4px;border-radius:4px;font-size:8px;font-weight:700;text-transform:uppercase}.act-lifecycle.planned{color:#92400e;background:#fef3c7;border:1px solid #f59e0b}.act-lifecycle.cancelled{color:#b91c1c;background:#fee2e2;border:1px solid #ef4444}.act-bar{position:absolute;top:4px;bottom:4px}.act-bar.cancelled-bar::after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;background:var(--destructive);box-shadow:0 0 0 1px var(--surface);transform:translateY(-50%)}.grid-span-label{position:absolute;left:7px;top:50%;transform:translateY(-50%);font-size:9px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:5}.grid-span-status.cancelled{color:#b91c1c;background:#fee2e2;border:1px solid #ef4444;font-size:9px;font-weight:800;padding:0 3px;border-radius:3px;margin-left:4px}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body>${sections.join('')}</body></html>`);
  printWindow.document.close(); printWindow.focus(); printWindow.print();
}

let editingCourseId = null;
function courseStatusFor(courseId, employeeId) {
  const course = courses.find(item => Number(item.id) === Number(courseId));
  const employee = empById(employeeId);
  if (!course || !employee) return { status: 'not_relevant', plannedDate: '' };
  // Scope controls the default state. An explicit employee record must override it.
  const record = courseStatuses[`${courseId}_${employeeId}`];
  if (!record && !courseAppliesToEmployee(course, employee)) return { status: 'not_relevant', plannedDate: '' };
  const statusRecord = record || { status: 'mandatory', plannedDate: '' };
  return statusRecord.status === 'not_taken' ? { ...statusRecord, status: 'mandatory' } : statusRecord;
}
function courseAppliesToEmployee(course, employee) {
  const department = String(course?.department || '').trim();
  const section = String(course?.section || '').trim();
  if (department && String(employee?.department || '').trim() !== department) return false;
  return !section || employeeSection(employee) === section;
}
function courseScopeLabel(course) {
  const department = String(course?.department || '').trim();
  const section = String(course?.section || '').trim();
  if (section && department) return `${department} · ${section}`;
  if (section) return section;
  return department ? `${department} department` : 'All departments';
}
function courseComplianceMeta(status) {
  if (status === 'taken') return { label: 'Taken', color: '#16a34a' };
  if (status === 'planned') return { label: 'Planned', color: '#ca8a04' };
  if (status === 'mandatory') return { label: 'Mandatory, not planned', color: '#dc2626' };
  return { label: 'Not relevant', color: 'var(--muted)' };
}
function openCourseModal(courseId = null) {
  editingCourseId = courseId;
  const course = courseId === null ? null : courses.find(item => item.id === courseId);
  document.getElementById('course-modal-title').textContent = course ? 'Edit Course' : 'Add Course';
  document.getElementById('course-delete-btn').style.display = course ? 'inline-block' : 'none';
  document.getElementById('course-name').value = course?.name || '';
  document.getElementById('course-code').value = course?.code || '';
  const scopeSelect = document.getElementById('course-scope');
  const departments = [...new Set(employees.map(employee => String(employee.department || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
  const departmentOptions = departments.map(department => `<option value="${esc(`department:${encodeURIComponent(department)}`)}">${esc(department)} — entire department</option>`).join('');
  const sectionOptions = [...new Map(employees.map(employee => [JSON.stringify([String(employee.department || '').trim(), employeeSection(employee)]), { department: String(employee.department || '').trim(), section: employeeSection(employee) }]).filter(([, value]) => value.section)).values()]
    .sort((a, b) => a.department.localeCompare(b.department, 'nb') || a.section.localeCompare(b.section, 'nb'))
    .map(scope => `<option value="${esc(`section:${encodeURIComponent(scope.department)}:${encodeURIComponent(scope.section)}`)}">${esc(scope.department ? `${scope.department} — ${scope.section}` : scope.section)}</option>`).join('');
  scopeSelect.innerHTML = `<option value="all">All departments and sections</option>${departmentOptions}${sectionOptions}`;
  if (course?.department && course?.section) scopeSelect.value = `section:${encodeURIComponent(course.department)}:${encodeURIComponent(course.section)}`;
  else if (course?.department) scopeSelect.value = `department:${encodeURIComponent(course.department)}`;
  else if (course?.section) {
    const legacyMatch = employees.find(employee => employeeSection(employee) === course.section);
    scopeSelect.value = legacyMatch ? `section:${encodeURIComponent(String(legacyMatch.department || '').trim())}:${encodeURIComponent(course.section)}` : 'all';
  } else if (course) scopeSelect.value = 'all';
  else if (boardFilters.section) {
    const [department, section] = JSON.parse(decodeURIComponent(boardFilters.section));
    scopeSelect.value = `section:${encodeURIComponent(department)}:${encodeURIComponent(section)}`;
  } else if (boardFilters.dept) scopeSelect.value = `department:${encodeURIComponent(boardFilters.dept)}`;
  else scopeSelect.value = 'all';
  document.getElementById('course-modal').classList.add('open');
}
async function saveCourseFromModal() {
  const name = document.getElementById('course-name').value.trim();
  const code = document.getElementById('course-code').value.trim();
  const selectedScope = document.getElementById('course-scope').value;
  let department = '';
  let section = '';
  if (selectedScope.startsWith('department:')) department = decodeURIComponent(selectedScope.slice('department:'.length));
  else if (selectedScope.startsWith('section:')) {
    const [, encodedDepartment = '', encodedSection = ''] = selectedScope.split(':');
    department = decodeURIComponent(encodedDepartment);
    section = decodeURIComponent(encodedSection);
  }
  if (!name) { alert('Course name is required.'); return; }
  if (courses.some(course => course.id !== editingCourseId && course.name.toLowerCase() === name.toLowerCase()
    && String(course.department || '').trim() === department && String(course.section || '').trim() === section)) {
    alert('A course with this name already exists for the selected scope.'); return;
  }
  await mutateState('saveCourseFromModal', () => {
    if (editingCourseId === null) courses.push({ id: Date.now(), name, code, department, section });
    else { const course = courses.find(item => item.id === editingCourseId); if (course) { course.name = name; course.code = code; course.department = department; course.section = section; } }
  });
  closeModal('course-modal'); renderStatusBoard();
}
async function deleteCourseFromModal() {
  if (editingCourseId === null) return;
  await mutateState('deleteCourseFromModal', () => {
    courses = courses.filter(course => course.id !== editingCourseId);
    Object.keys(courseStatuses).forEach(key => { if (key.startsWith(`${editingCourseId}_`)) delete courseStatuses[key]; });
  });
  closeModal('course-modal'); renderStatusBoard();
}
async function saveCourseStatus(courseId, employeeId, status, plannedDate) {
  await mutateState('saveCourseStatus', () => {
    const key = `${courseId}_${employeeId}`;
    courseStatuses[key] = { status, plannedDate: plannedDate || '' };
  });
  renderStatusBoard();
}
let editingCourseCell = null;
function openCourseCellModal(courseId, employeeId) {
  const course = courses.find(c => c.id === courseId);
  const employee = empById(employeeId);
  if (!course || !employee) return;
  editingCourseCell = { courseId, employeeId };
  const record = courseStatusFor(courseId, employeeId);
  document.getElementById('course-cell-modal-title').textContent = course.name;
  document.getElementById('course-cell-modal-desc').textContent = `${employee.name} · ${employee.department || ''}`.trim();
  document.getElementById('course-cell-status').value = record.status || 'not_relevant';
  document.getElementById('course-cell-date').value = record.plannedDate || '';
  document.getElementById('course-cell-modal').classList.add('open');
  setTimeout(() => document.getElementById('course-cell-date').focus(), 30);
}
async function saveCourseCellFromModal() {
  if (!editingCourseCell) return;
  const status = document.getElementById('course-cell-status').value;
  const date = document.getElementById('course-cell-date').value;
  await mutateState('saveCourseCell', () => {
    const key = `${editingCourseCell.courseId}_${editingCourseCell.employeeId}`;
    courseStatuses[key] = { status, plannedDate: date || '' };
  });
  closeModal('course-cell-modal');
  editingCourseCell = null;
  renderStatusBoard();
}
async function clearCourseCellFromModal() {
  if (!editingCourseCell) return;
  await mutateState('clearCourseCell', () => {
    const key = `${editingCourseCell.courseId}_${editingCourseCell.employeeId}`;
    delete courseStatuses[key];
  });
  closeModal('course-cell-modal');
  editingCourseCell = null;
  renderStatusBoard();
}
let editingRequirementId = null;
let editingRequirementEmployeeId = null;
function requirementRecordFor(requirementId, employeeId, year = boardYear) {
  const requirement = requirements.find(item => Number(item.id) === Number(requirementId));
  const employee = empById(employeeId);
  const applies = !requirement?.section || employeeSection(employee) === requirement.section;
  return requirementRecords[`${requirementId}_${employeeId}_${year}`] || { completedDate: '', dueDate: '', result: '', required: applies };
}
function setStatusBoardSubview(view) {
  statusBoardSubview = ['training', 'tests', 'requirements'].includes(view) ? view : 'training';
  renderStatusBoard();
}
function changeBoardYear(step) {
  boardYear += step;
  renderStatusBoard();
}
function openRequirementDefinitionModal(requirementId = null) {
  editingRequirementId = requirementId;
  const requirement = requirementId === null ? null : requirements.find(item => item.id === requirementId);
  document.getElementById('req-def-modal-title').textContent = requirement ? `Edit ${requirement.kind === 'test' ? 'test' : 'requirement'}` : (statusBoardSubview === 'tests' ? 'Add recurring test' : 'Add requirement');
  document.getElementById('req-def-delete-btn').style.display = requirement ? 'inline-block' : 'none';
  document.getElementById('req-def-name').value = requirement?.name || '';
  document.getElementById('req-def-kind').value = requirement?.kind || (statusBoardSubview === 'tests' ? 'test' : 'requirement');
  const scopeSelect = document.getElementById('req-def-scope');
  const availableSections = [...new Set(employees.map(employeeSection).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
  scopeSelect.innerHTML = `<option value="all">All sections</option>${availableSections.map(section => `<option value="${esc(section)}">${esc(section)}</option>`).join('')}`;
  scopeSelect.value = requirement?.section || 'all';
  document.getElementById('req-def-modal').classList.add('open');
}
async function saveRequirementFromModal() {
  const name = document.getElementById('req-def-name').value.trim();
  const kind = document.getElementById('req-def-kind').value === 'test' ? 'test' : 'requirement';
  const section = document.getElementById('req-def-scope').value === 'all' ? '' : document.getElementById('req-def-scope').value;
  if (!name) { alert('Requirement name is required.'); return; }
  if (requirements.some(requirement => requirement.id !== editingRequirementId && requirement.name.toLowerCase() === name.toLowerCase())) {
    alert('A requirement with this name already exists.');
    return;
  }
  await mutateState('saveRequirementFromModal', () => {
  if (editingRequirementId === null) {
    const nextId = requirements.reduce((max, requirement) => Math.max(max, Number(requirement.id) || 0), 0) + 1;
    requirements.push({ id: nextId, name, kind, section });
  } else {
    const requirement = requirements.find(item => item.id === editingRequirementId);
    if (requirement) Object.assign(requirement, { name, kind, section });
  }
  });
  closeModal('req-def-modal');
  renderStatusBoard();
}
async function deleteRequirementFromModal() {
  if (editingRequirementId === null) return;
  const requirement = requirements.find(item => item.id === editingRequirementId);
  if (!requirement || !confirm(`Delete requirement "${requirement.name}" and all of its employee records?`)) return;
  await mutateState('deleteRequirementFromModal', () => {
    requirements = requirements.filter(item => item.id !== editingRequirementId);
    Object.keys(requirementRecords).forEach(key => {
      if (key.startsWith(`${editingRequirementId}_`)) delete requirementRecords[key];
    });
  });
  closeModal('req-def-modal');
  renderStatusBoard();
}
function openRequirementRecordModal(requirementId, employeeId) {
  editingRequirementId = requirementId;
  editingRequirementEmployeeId = employeeId;
  const requirement = requirements.find(item => item.id === requirementId);
  const record = requirementRecordFor(requirementId, employeeId);
  document.getElementById('req-record-modal-title').textContent = `${empById(employeeId)?.name || 'Employee'} · ${requirement?.name || 'Requirement'} · ${boardYear}`;
  document.getElementById('req-record-required').value = record.required === false ? 'not_required' : 'required';
  document.getElementById('req-record-completed').value = record.completedDate || '';
  document.getElementById('req-record-due').value = record.dueDate || '';
  document.getElementById('req-record-result').value = record.result || '';
  toggleRequirementFields();
  document.getElementById('req-record-modal').classList.add('open');
}
function toggleRequirementFields() {
  document.getElementById('req-record-fields').style.display = document.getElementById('req-record-required').value === 'not_required' ? 'none' : 'block';
}
async function saveRequirementRecordFromModal() {
  if (editingRequirementId === null || editingRequirementEmployeeId === null) return;
  const required = document.getElementById('req-record-required').value !== 'not_required';
  const completedDate = required ? document.getElementById('req-record-completed').value : '';
  const dueDate = required ? document.getElementById('req-record-due').value : '';
  const result = required ? document.getElementById('req-record-result').value.trim() : '';
  const key = `${editingRequirementId}_${editingRequirementEmployeeId}_${boardYear}`;
  await mutateState('saveRequirementRecordFromModal', () => {
    if (!required) requirementRecords[key] = { completedDate: '', dueDate: '', result: '', required: false };
    else if (!completedDate && !dueDate && !result) delete requirementRecords[key];
    else requirementRecords[key] = { completedDate, dueDate, result, required: true };
  });
  closeModal('req-record-modal');
  renderStatusBoard();
}
function renderLegacyStatusBoard() {
  const employeeList = [...employees].sort((a, b) =>
    a.department.localeCompare(b.department) ||
    ((a.sortOrder ?? 99) - (b.sortOrder ?? 99)) ||
    a.name.localeCompare(b.name));
  const courseRows = courses.slice().sort((a, b) => a.name.localeCompare(b.name));
  const boardWidth = 260 + employeeList.length * 190;
  document.getElementById('content').innerHTML = `
    <div class="mb-6"><div class="page-title">Personnel Status Board</div><div class="page-sub">Track courses, planned training, and fitness tests for every employee.</div></div>
    <div class="flex items-center justify-between mb-4" style="gap:12px;flex-wrap:wrap"><div class="card-title" style="font-size:15px">Courses (${courses.length})</div><button class="btn btn-primary" onclick="openCourseModal()">Add course</button></div>
    <div class="card" style="padding:0;overflow:auto"><table style="width:100%;border-collapse:collapse;min-width:${boardWidth}px;font-size:12px">
      <thead><tr style="text-align:left;border-bottom:2px solid var(--border)"><th style="position:sticky;left:0;background:var(--surface);z-index:2;padding:10px 12px;min-width:160px">Course</th>${employeeList.map(employee => `<th style="padding:8px 7px;min-width:140px;vertical-align:top"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(employee.name)}</div><div class="muted" style="font-size:9px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(employee.department)}</div></th>`).join('')}</tr></thead>
      <tbody>${courseRows.length ? courseRows.map(course => `<tr style="border-bottom:1px solid var(--border)"><td style="position:sticky;left:0;background:var(--surface);z-index:1;padding:10px 12px"><button class="btn btn-sm" onclick="openCourseModal(${course.id})" style="text-align:left;max-width:220px;white-space:normal">${esc(course.name)}${course.code ? `<span class="muted" style="display:block;font-size:10px;margin-top:2px">${esc(course.code)}</span>` : ''}</button></td>${employeeList.map(employee => { const record = courseStatusFor(course.id, employee.id); const compliance = courseComplianceMeta(record.status); return `<td style="padding:8px 12px;vertical-align:top"><div style="display:flex;align-items:center;gap:5px;margin-bottom:4px;color:${compliance.color};font-size:10px;font-weight:600"><span style="width:8px;height:8px;border-radius:50%;background:${compliance.color};display:inline-block"></span>${compliance.label}</div><select class="plain-select" style="width:100%;font-size:11px" onchange="saveCourseStatus(${course.id},${employee.id},this.value,this.nextElementSibling.value)"><option value="not_relevant"${record.status === 'not_relevant' ? ' selected' : ''}>Not relevant</option><option value="mandatory"${record.status === 'mandatory' ? ' selected' : ''}>Mandatory, not planned</option><option value="planned"${record.status === 'planned' ? ' selected' : ''}>Planned</option><option value="taken"${record.status === 'taken' ? ' selected' : ''}>Taken</option></select><input type="date" value="${esc(record.plannedDate || '')}" ${record.status === 'planned' ? '' : 'disabled'} style="width:100%;margin-top:5px;padding:5px 6px;border:1px solid var(--border);border-radius:6px;font-size:11px;background:var(--surface);color:var(--text)" onchange="saveCourseStatus(${course.id},${employee.id},this.previousElementSibling.value,this.value)" title="Planned date"></td>`; }).join('')}</tr>`).join('') : `<tr><td colspan="${employeeList.length + 1}" class="empty-note">No courses yet. Add a course to start tracking.</td></tr>`}</tbody>
    </table></div>
    <div class="card" style="margin-top:24px;padding:0;overflow:auto"><div style="padding:14px 12px 8px;font-weight:600">Fitness Tests</div><table style="width:100%;border-collapse:collapse;min-width:${180 + employeeList.length * 130}px;font-size:12px"><thead><tr style="text-align:left;border-bottom:2px solid var(--border)"><th style="position:sticky;left:0;background:var(--surface);z-index:2;padding:10px 12px;min-width:150px">Test</th>${employeeList.map(employee => `<th style="padding:10px 8px;min-width:125px;white-space:nowrap">${esc(employee.name)}</th>`).join('')}</tr></thead><tbody>${['condition', 'strength'].map(testType => `<tr style="border-bottom:1px solid var(--border)"><td style="position:sticky;left:0;background:var(--surface);z-index:1;padding:10px 12px;font-weight:600">${testType === 'condition' ? 'Condition' : 'Strength'}</td>${employeeList.map(employee => { const record = fitnessFor(employee.id, testType); const label = record.required === false ? 'Not required' : (record.grade ? `Grade ${esc(record.grade)}` : 'Not entered'); const color = record.required === false ? 'var(--muted)' : (record.grade ? '#16a34a' : '#dc2626'); return `<td style="padding:8px;vertical-align:top"><button class="btn btn-sm" onclick="openFitnessModal(${employee.id},'${testType}')" style="width:100%;text-align:left;color:${color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="Click to edit date and grade">${label}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function annualRequirementCell(requirement, employee) {
  const record = requirementRecordFor(requirement.id, employee.id);
  if (record.required === false) {
    return `<button class="board-status-cell not-applicable" onclick="openRequirementRecordModal(${requirement.id},${employee.id})" title="Not applicable — click to edit applicability">N/A</button>`;
  }
  const overdue = Boolean(record.dueDate && record.dueDate < todayStr());
  const isCompleted = Boolean(record.completedDate || record.result);
  const accent = overdue ? 'var(--destructive)' : (isCompleted ? '#16a34a' : '#dc2626');
  const status = overdue ? 'Overdue' : (record.result ? esc(record.result) : (record.completedDate ? 'Completed' : 'Missing'));
  const completed = record.completedDate ? `<div class="muted" style="font-size:10px;margin-top:3px">Completed ${fmtMed(record.completedDate)}</div>` : '';
  const due = record.dueDate ? `<div style="font-size:10px;margin-top:2px;color:${overdue ? 'var(--destructive)' : 'var(--muted)'}">Due ${fmtMed(record.dueDate)}</div>` : '';
  const cellClass = overdue ? 'missing' : isCompleted ? 'taken' : 'missing';
  return `<button class="board-status-cell board-record-${cellClass}" onclick="openRequirementRecordModal(${requirement.id},${employee.id})" title="Edit ${requirement.kind === 'test' ? 'recurring test' : 'annual requirement'}"><strong style="color:${accent}">${status}</strong>${completed}${due}</button>`;
}
function courseCellSummary(record) {
  const counts = { mandatory: 0, planned: 0, taken: 0, not_relevant: 0 };
  return counts;
}
function courseCellHtml(course, employee) {
  const record = courseStatusFor(course.id, employee.id);
  const compliance = courseComplianceMeta(record.status);
  const dateLabel = record.plannedDate ? fmtMed(record.plannedDate) : '';
  const dateLine = dateLabel ? `<div class="muted" style="font-size:10px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${dateLabel}</div>` : '';
  const overdue = record.status === 'planned' && record.plannedDate && record.plannedDate < todayStr();
  const accent = overdue ? 'var(--destructive)' : compliance.color;
  const statusLabel = overdue ? 'Overdue' : record.status === 'mandatory' ? 'Missing' : compliance.label;
  const statusClass = overdue || record.status === 'mandatory' ? 'missing' : record.status === 'planned' ? 'planned' : record.status === 'taken' ? 'taken' : 'not-applicable';
  const compactStatusLabel = ({ Missing: 'M', Planned: 'P', Taken: '✓', 'Not relevant': '—', Overdue: 'OD' })[statusLabel] || statusLabel;
  return `<button type="button" class="course-cell course-state-${statusClass}" onclick="openCourseCellModal(${course.id},${employee.id})" title="${esc(course.name)} · ${esc(employee.name)} — ${esc(statusLabel)}; click to edit" style="--accent:${accent}">
    <div class="course-cell-row">
      <span class="course-cell-dot" style="background:${accent}"></span>
      <span class="course-cell-status" style="color:${accent}">${esc(compactStatusLabel)}</span>
    </div>
    ${dateLine}
  </button>`;
}
function setBoardFilter(key, value) {
  boardFilters[key] = value;
  renderStatusBoard();
}
function renderStatusBoard() {
  const allEmployees = [...employees].sort((a, b) =>
    a.department.localeCompare(b.department, 'nb', { sensitivity: 'base' }) ||
    ((a.sortOrder ?? 99) - (b.sortOrder ?? 99)) ||
    a.name.localeCompare(b.name, 'nb', { sensitivity: 'base' }));
  const allCourseRows = [...courses].sort((a, b) => a.name.localeCompare(b.name, 'nb', { sensitivity: 'base' }));
  const requirementColumns = [...requirements]
    .filter(requirement => (requirement.kind === 'test' ? 'tests' : 'requirements') === statusBoardSubview)
    .sort((a, b) => a.name.localeCompare(b.name, 'nb', { sensitivity: 'base' }));

  // Apply filters
  const searchLower = (boardFilters.search || '').toLowerCase();
  const courseTargetEmployees = allEmployees.filter(emp => {
    if (boardFilters.dept && emp.department !== boardFilters.dept) return false;
    if (boardFilters.section && encodeURIComponent(JSON.stringify([String(emp.department || '').trim(), employeeSection(emp)])) !== boardFilters.section) return false;
    return true;
  });
  const employeeList = allEmployees.filter(emp => {
    if (boardFilters.dept && emp.department !== boardFilters.dept) return false;
    if (boardFilters.section && encodeURIComponent(JSON.stringify([String(emp.department || '').trim(), employeeSection(emp)])) !== boardFilters.section) return false;
    if (searchLower && !emp.name.toLowerCase().includes(searchLower) && !(emp.department || '').toLowerCase().includes(searchLower) && !employeeSection(emp).toLowerCase().includes(searchLower)) return false;
    if (statusBoardSubview === 'training' && boardFilters.status !== 'all') {
      const hasMatch = allCourseRows.some(course => {
        const rec = courseStatusFor(course.id, emp.id);
        if (boardFilters.status === 'overdue') {
          return rec.status === 'planned' && rec.plannedDate && rec.plannedDate < todayStr();
        }
        return rec.status === boardFilters.status;
      });
      if (!hasMatch) return false;
    }
    return true;
  });
  const courseRows = courseTargetEmployees.length
    ? allCourseRows.filter(course => courseTargetEmployees.some(emp => courseAppliesToEmployee(course, emp) || Boolean(courseStatuses[`${course.id}_${emp.id}`])))
    : boardFilters.dept || boardFilters.section ? [] : allCourseRows;

  // Group employees by department for sticky headers
  const byDept = new Map();
  for (const emp of employeeList) {
    const dept = emp.department || 'Unassigned';
    if (!byDept.has(dept)) byDept.set(dept, []);
    byDept.get(dept).push(emp);
  }
  const deptGroups = [...byDept.entries()].map(([dept, list]) => ({ dept, list }));

  // Per-employee summary counts
  function employeeSummary(emp) {
    const counts = { mandatory: 0, planned: 0, taken: 0, overdue: 0 };
    for (const course of courseRows) {
      const rec = courseStatusFor(course.id, emp.id);
      if (rec.status === 'mandatory') counts.mandatory++;
      else if (rec.status === 'planned') {
        if (rec.plannedDate && rec.plannedDate < todayStr()) counts.overdue++;
        else counts.planned++;
      } else if (rec.status === 'taken') counts.taken++;
    }
    return counts;
  }
  // Per-course summary counts
  function courseSummary(course) {
    const trackedEmployees = employeeList
      .map(emp => ({ emp, record: courseStatusFor(course.id, emp.id) }))
      .filter(({ record }) => record.status !== 'not_relevant');
    const counts = { mandatory: 0, planned: 0, taken: 0, overdue: 0, total: trackedEmployees.length };
    for (const { emp } of trackedEmployees) {
      const rec = courseStatusFor(course.id, emp.id);
      if (rec.status === 'mandatory') counts.mandatory++;
      else if (rec.status === 'planned') {
        if (rec.plannedDate && rec.plannedDate < todayStr()) counts.overdue++;
        else counts.planned++;
      } else if (rec.status === 'taken') counts.taken++;
    }
    return counts;
  }

  const allDepts = [...new Set(allEmployees.map(e => e.department).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const sectionScopes = [...new Map(allEmployees.map(employee => [encodeURIComponent(JSON.stringify([String(employee.department || '').trim(), employeeSection(employee)])), { department: String(employee.department || '').trim(), section: employeeSection(employee) }]).filter(([, scope]) => scope.section)).entries()]
    .sort((a, b) => a[1].department.localeCompare(b[1].department, 'nb') || a[1].section.localeCompare(b[1].section, 'nb'));
  const applicableRequirements = requirementColumns.filter(requirement => !requirement.section || employeeList.some(emp => employeeSection(emp) === requirement.section));
  const requirementBoardWidth = 230 + applicableRequirements.length * 190;

  // Filter bar
  const filterBar = `
    <div class="flex items-center gap-2 mb-4" style="flex-wrap:wrap">
      <div class="search-box" style="max-width:240px">
        <span class="search-ico"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></span>
        <input id="board-search" type="text" placeholder="Search employees…" value="${esc(boardFilters.search)}" oninput="setBoardFilter('search', this.value)">
      </div>
      <select class="plain-select" style="height:32px;padding:5px 9px" onchange="setBoardFilter('dept', this.value)" aria-label="Filter by department">
        <option value="">All departments</option>
        ${allDepts.map(d => `<option value="${esc(d)}"${boardFilters.dept === d ? ' selected' : ''}>${esc(d)}</option>`).join('')}
      </select>
      <select class="plain-select" style="height:32px;padding:5px 9px" onchange="setBoardFilter('section', this.value)" aria-label="Filter by section">
        <option value="">All sections</option>
        ${sectionScopes.map(([value, scope]) => `<option value="${esc(value)}"${boardFilters.section === value ? ' selected' : ''}>${esc(scope.department ? `${scope.department} — ${scope.section}` : scope.section)}</option>`).join('')}
      </select>
      ${statusBoardSubview === 'training' ? `<select class="plain-select" style="height:32px;padding:5px 9px" onchange="setBoardFilter('status', this.value)" aria-label="Filter by status">
        <option value="all"${boardFilters.status === 'all' ? ' selected' : ''}>All statuses</option>
        <option value="mandatory"${boardFilters.status === 'mandatory' ? ' selected' : ''}>Mandatory only</option>
        <option value="planned"${boardFilters.status === 'planned' ? ' selected' : ''}>Planned only</option>
        <option value="overdue"${boardFilters.status === 'overdue' ? ' selected' : ''}>Overdue only</option>
        <option value="taken"${boardFilters.status === 'taken' ? ' selected' : ''}>Taken only</option>
      </select>` : ''}
      ${(boardFilters.dept || boardFilters.section || boardFilters.search || boardFilters.status !== 'all') ? `<button class="btn btn-sm" onclick="boardFilters={dept:'',section:'',status:'all',search:''};renderStatusBoard()">Clear filters</button>` : ''}
      <span class="muted text-sm" style="margin-left:auto">${employeeList.length} of ${allEmployees.length} employees · ${statusBoardSubview === 'training' ? `${courseRows.length} applicable courses` : `${applicableRequirements.length} ${statusBoardSubview === 'tests' ? 'tests' : 'requirements'}`}</span>
    </div>`;

  // Build course table (employee × course matrix)
  let courseBody;
  if (!courseRows.length) {
    courseBody = `<tr><td class="empty-note">No courses yet. Add a course to start tracking.</td></tr>`;
  } else if (!employeeList.length) {
    courseBody = `<tr><td class="empty-note">No employees match the current filters.</td></tr>`;
  } else {
    const rows = [];
    for (const group of deptGroups) {
      const deptColor = resolveDeptColor(group.dept) || '#3b82f6';
      rows.push(`<tr class="dept-row"><td colspan="${courseRows.length + 2}" style="background:${deptColor}1a;border-bottom:1px solid ${deptColor};color:var(--text)">${esc(group.dept)} <span style="font-weight:400;text-transform:none">· ${group.list.length} ${group.list.length === 1 ? 'person' : 'people'}</span></td></tr>`);
      for (const emp of group.list) {
        const summary = employeeSummary(emp);
        const summaryParts = [];
        if (summary.overdue) summaryParts.push(`<span style="color:var(--destructive);font-weight:700">${summary.overdue} overdue</span>`);
        if (summary.mandatory) summaryParts.push(`<span style="color:#dc2626">${summary.mandatory} mandatory</span>`);
        if (summary.planned) summaryParts.push(`<span style="color:#ca8a04">${summary.planned} planned</span>`);
        if (summary.taken) summaryParts.push(`<span style="color:#16a34a">${summary.taken} taken</span>`);
        const summaryHtml = summaryParts.length ? `<div class="muted" style="font-size:10px;margin-top:3px;display:flex;flex-wrap:wrap;gap:6px">${summaryParts.join(' · ')}</div>` : '';
        rows.push(`<tr data-employee-id="${emp.id}" style="border-bottom:1px solid var(--border)">
          <td style="position:sticky;left:0;background:var(--surface);z-index:1;padding:8px 10px;min-width:180px">
            <div style="font-weight:600;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(emp.name)}</div>
            <div class="muted" style="font-size:10px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc([emp.department, employeeSection(emp)].filter(Boolean).join(' · '))}</div>
            ${summaryHtml}
          </td>
          ${courseRows.map(course => `<td class="training-status-cell" style="padding:2px 1px;vertical-align:top;min-width:48px">${courseCellHtml(course, emp)}</td>`).join('')}
          <td style="padding:4px 5px;vertical-align:top;min-width:90px;text-align:center">
            <div style="font-size:11px;font-weight:600;color:${summary.overdue ? 'var(--destructive)' : 'var(--text)'}">${summary.overdue + summary.mandatory + summary.planned + summary.taken}/${courseRows.filter(course => courseAppliesToEmployee(course, emp) || Boolean(courseStatuses[`${course.id}_${emp.id}`])).length}</div>
            <div class="muted" style="font-size:9px;margin-top:2px">tracked</div>
          </td>
        </tr>`);
      }
    }
    courseBody = rows.join('');
  }

  // Course summary header row
  const courseSummaryHeader = courseRows.length ? `<tr style="background:var(--muted-bg);font-size:10px;font-weight:600;color:var(--muted)">
    <td style="position:sticky;left:0;background:var(--muted-bg);z-index:1;padding:6px 10px;text-align:right">Course totals →</td>
    ${courseRows.map(course => {
      const s = courseSummary(course);
      const parts = [];
      if (s.overdue) parts.push(`<span style="color:var(--destructive)">${s.overdue}OD</span>`);
      if (s.mandatory) parts.push(`<span style="color:#dc2626">${s.mandatory}M</span>`);
      if (s.planned) parts.push(`<span style="color:#ca8a04">${s.planned}P</span>`);
      if (s.taken) parts.push(`<span style="color:#16a34a">${s.taken}T</span>`);
      return `<td style="padding:6px 5px;text-align:center;min-width:120px"><div style="display:flex;flex-direction:column;gap:2px;align-items:center">${parts.length ? parts.join(' ') : '<span class="muted">—</span>'}<div class="muted" style="font-size:9px">${s.taken}/${s.total}</div></div></td>`;
    }).join('')}
    <td style="padding:6px 5px"></td>
  </tr>` : '';

  const requirementBody = employeeList.length && applicableRequirements.length
    ? employeeList.map(employee => `<tr data-employee-id="${employee.id}" style="border-bottom:1px solid var(--border)"><td style="position:sticky;left:0;background:var(--surface);z-index:1;padding:8px 10px"><div style="font-weight:600;font-size:11px">${esc(employee.name)}</div><div class="muted" style="font-size:9px;margin-top:2px">${esc(employeeSection(employee) || employee.department)}</div></td>${applicableRequirements.map(requirement => `<td data-requirement-id="${requirement.id}" style="padding:2px;vertical-align:top">${!requirement.section || employeeSection(employee) === requirement.section ? annualRequirementCell(requirement, employee) : '<span class="board-not-applicable" title="Not applicable to this section">N/A</span>'}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${applicableRequirements.length + 1}" class="empty-note">${employeeList.length ? (statusBoardSubview === 'tests' ? 'No recurring tests yet. Add one to start tracking.' : 'No annual requirements yet. Add one to start tracking.') : 'Add employees before tracking.'}</td></tr>`;

  document.getElementById('content').innerHTML = `
    <div class="flex items-center justify-between mb-6" style="gap:12px;flex-wrap:wrap">
      <div><div class="page-title">Personnel Status Board</div><div class="page-sub">Track courses, planned training, annual certifications, and recurring requirements.</div></div>
      <div class="flex items-center gap-2" style="flex-wrap:wrap">
        ${renderSecurityLabel()}
        <div class="year-nav" style="gap:8px;background:var(--surface);padding:4px 8px;border-radius:8px;border:1px solid var(--border)">
          <button class="btn btn-icon" onclick="changeBoardYear(-1)" aria-label="Previous year">${svgIcon('chevronLeft')}</button>
          <span class="year-label" style="min-width:60px">${boardYear}</span>
          <button class="btn btn-icon" onclick="changeBoardYear(1)" aria-label="Next year">${svgIcon('chevronRight')}</button>
        </div>
      </div>
    </div>
    ${filterBar}
    <div class="status-board-tabs" role="tablist" aria-label="Status board views">
      <button class="status-board-tab${statusBoardSubview === 'training' ? ' active' : ''}" role="tab" aria-selected="${statusBoardSubview === 'training'}" onclick="setStatusBoardSubview('training')">Training</button>
      <button class="status-board-tab${statusBoardSubview === 'tests' ? ' active' : ''}" role="tab" aria-selected="${statusBoardSubview === 'tests'}" onclick="setStatusBoardSubview('tests')">Recurring tests</button>
      <button class="status-board-tab${statusBoardSubview === 'requirements' ? ' active' : ''}" role="tab" aria-selected="${statusBoardSubview === 'requirements'}" onclick="setStatusBoardSubview('requirements')">Requirements</button>
    </div>
    ${statusBoardSubview === 'training' ? `<div class="board-section-heading"><div><div class="card-title" style="font-size:15px">Training courses (${courseRows.length})</div><div class="muted text-sm">Red: missing · Yellow: planned · Green: completed · Grey: not applicable</div></div><button class="btn btn-primary" onclick="openCourseModal()">Add course</button></div>
      <div class="card" style="padding:0;overflow:auto"><table class="status-board-table status-board-training-table" style="min-width:${236 + courseRows.length * 48}px"><thead><tr><th class="status-board-sticky">Employee</th>${courseRows.map(course => `<th><button class="btn btn-sm" onclick="openCourseModal(${course.id})" style="text-align:left;width:100%;height:auto;white-space:normal;font-size:10px;padding:4px">${esc(course.name)}<span class="board-scope-tag">${esc(courseScopeLabel(course))}</span>${course.code ? `<span class="muted" style="display:block;font-size:9px;margin-top:2px">${esc(course.code)}</span>` : ''}</button></th>`).join('')}<th>Total</th></tr></thead><tbody>${courseBody}${courseSummaryHeader}</tbody></table></div>` : ''}
    ${statusBoardSubview !== 'training' ? `<div class="board-section-heading"><div><div class="card-title" style="font-size:15px">${statusBoardSubview === 'tests' ? 'Recurring tests' : 'Annual requirements'} (${applicableRequirements.length})</div><div class="muted text-sm">Records shown for ${boardYear}. Grey cells are not applicable.</div></div><button class="btn btn-primary" onclick="openRequirementDefinitionModal()">Add ${statusBoardSubview === 'tests' ? 'test' : 'requirement'}</button></div>
      <div class="card" style="padding:0;overflow:auto"><table class="status-board-table" style="min-width:${requirementBoardWidth}px"><thead><tr><th class="status-board-sticky">Employee</th>${applicableRequirements.map(requirement => `<th><button class="btn btn-sm" onclick="openRequirementDefinitionModal(${requirement.id})" style="width:100%;height:auto;text-align:left;white-space:normal;font-size:11px">${esc(requirement.name)}<span class="board-scope-tag">${requirement.section ? esc(requirement.section) : 'All sections'}</span></button></th>`).join('')}</tr></thead><tbody>${requirementBody}</tbody></table></div>` : ''}`;
}

// ═══ PERSONNEL ═══════════════════════════════════════════════════════════════
async function setDepartmentColor(dept, color) {
  if (!dept) return;
  const safe = normalizeHexColor(color, '#3b82f6');
  await mutateState('setDepartmentColor', () => {
    appSettings.departmentColors = appSettings.departmentColors || {};
    appSettings.departmentColors[dept] = safe;
    persistSettings();
  }, { saveDisk: true });
  renderPage();
  showToast(`Color updated for ${dept}. Remember to Save Changes.`, 4000);
}
async function setSubdepartmentColor(dept, subdept, color) {
  const safe = normalizeHexColor(color, resolveDeptColor(dept) || '#64748b');
  await mutateState('setSubdepartmentColor', () => {
    appSettings.subdepartmentColors = appSettings.subdepartmentColors || {};
    appSettings.subdepartmentColors[subdepartmentColorKey(dept, subdept)] = safe;
    persistSettings();
  }, { saveDisk: true });
  renderPage();
  showToast(`Color updated for ${dept} / ${subdept}. Remember to Save Changes.`, 4000);
}
function personnelSectionKey(organisation, department, section) {
  return `${organisation}\u0000${department}\u0000${section}`;
}
function personnelDepartmentKey(organisation, department) { return `${organisation}\u0000${department}`; }
function togglePersonnelDepartment(organisation, department) {
  const key = personnelDepartmentKey(organisation, department);
  if (collapsedPersonnelDepartments.has(key)) collapsedPersonnelDepartments.delete(key);
  else collapsedPersonnelDepartments.add(key);
  renderEmployees();
}
function togglePersonnelSection(organisation, department, section) {
  const key = personnelSectionKey(organisation, department, section);
  if (collapsedPersonnelSections.has(key)) collapsedPersonnelSections.delete(key);
  else collapsedPersonnelSections.add(key);
  renderEmployees();
}
function startPersonnelDrag(event, empId) {
  draggedPersonnelId = Number(empId);
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', String(empId));
  event.currentTarget.classList.add('personnel-dragging');
}
function endPersonnelDrag(event) {
  event.currentTarget.classList.remove('personnel-dragging');
  draggedPersonnelId = null;
}
function allowPersonnelDrop(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  event.currentTarget.classList.add('personnel-drop-target');
}
function clearPersonnelDrop(event) {
  event.currentTarget.classList.remove('personnel-drop-target');
}
function togglePersonnelSelection(employeeId, checked) {
  const id = Number(employeeId);
  if (checked) selectedPersonnelIds.add(id);
  else selectedPersonnelIds.delete(id);
  renderEmployees();
}
function toggleVisiblePersonnelSelection(checked) {
  const searchLower = empSearch.toLowerCase();
  const visibleEmployees = employees.filter(emp => {
    const matchesSearch = !searchLower || [emp.name, emp.email, emp.organisation, emp.department, emp.section, emp.process, emp.team, emp.role, emp.level]
      .some(value => String(value || '').toLowerCase().includes(searchLower));
    return matchesSearch && (!empFilterDept || emp.department === empFilterDept) && (empFilterCatId === null || (emp.categoryIds || []).includes(empFilterCatId));
  });
  visibleEmployees.forEach(employee => checked ? selectedPersonnelIds.add(employee.id) : selectedPersonnelIds.delete(employee.id));
  renderEmployees();
}
function openBulkPersonnelEdit() {
  const selected = employees.filter(employee => selectedPersonnelIds.has(employee.id));
  if (!selected.length) return;
  const modal = document.getElementById('bulk-personnel-modal');
  if (!modal) return;
  const values = field => [...new Set(selected.map(employee => String(employee[field] || '').trim()))];
  const setField = (id, currentValues, label) => {
    const input = document.getElementById(id);
    const clear = document.getElementById(`${id}-clear`);
    if (input) input.value = currentValues.length === 1 ? currentValues[0] : '';
    if (clear) clear.checked = false;
    if (input) input.disabled = false;
    const hint = document.getElementById(`${id}-hint`);
    if (hint) hint.textContent = currentValues.length === 1 ? `Current: ${currentValues[0] || '(blank)'}` : `Mixed values: ${currentValues.filter(Boolean).join(', ') || '(blank)'}. Leave unchanged by keeping this field blank, or check Clear to remove it for everyone.`;
    void label;
  };
  document.getElementById('bulk-personnel-count').textContent = `${selected.length} employee${selected.length === 1 ? '' : 's'} selected`;
  setField('bulk-department', values('department'), 'Department');
  setField('bulk-section', selected.map(employee => String(employee.section || employee.subdepartment || '').trim()), 'Section');
  setField('bulk-process', values('process'), 'Process');
  setField('bulk-team', values('team'), 'Team');
  modal.classList.add('open');
}
async function applyBulkPersonnelEdit() {
  const selected = employees.filter(employee => selectedPersonnelIds.has(employee.id));
  if (!selected.length) return;
  const changes = {
    department: document.getElementById('bulk-department-clear')?.checked ? '' : (document.getElementById('bulk-department')?.value.trim() || null),
    section: document.getElementById('bulk-section-clear')?.checked ? '' : (document.getElementById('bulk-section')?.value.trim() || null),
    process: document.getElementById('bulk-process-clear')?.checked ? '' : (document.getElementById('bulk-process')?.value.trim() || null),
    team: document.getElementById('bulk-team-clear')?.checked ? '' : (document.getElementById('bulk-team')?.value.trim() || null),
  };
  if (!Object.values(changes).some(value => value !== null)) {
    alert('Enter a new value or choose Clear for at least one field.');
    return;
  }
  if (!confirm(`Apply the entered hierarchy changes to ${selected.length} selected employee${selected.length === 1 ? '' : 's'}?`)) return;
  await mutateState('applyBulkPersonnelEdit', () => {
    for (const employee of selected) {
      if (changes.department !== null) employee.department = changes.department;
      if (changes.section !== null) {
        employee.section = changes.section;
        employee.subdepartment = changes.section;
      }
      if (changes.process !== null) employee.process = changes.process;
      if (changes.team !== null) employee.team = changes.team;
    }
    ensureDepartmentOrders();
    ensureSubdepartmentOrders();
  }, { saveDisk: true });
  closeModal('bulk-personnel-modal');
  selectedPersonnelIds.clear();
  showToast(`Updated hierarchy for ${selected.length} employee${selected.length === 1 ? '' : 's'}.`, 4500);
  renderEmployees();
}
async function dropPersonnel(event, targetId) {
  event.preventDefault();
  clearPersonnelDrop(event);
  const sourceId = draggedPersonnelId || Number(event.dataTransfer.getData('text/plain'));
  if (!sourceId || sourceId === Number(targetId)) return;
  const source = empById(sourceId), target = empById(Number(targetId));
  if (!source || !target) return;
  const sameGroup = employeeHierarchyPath(source) === employeeHierarchyPath(target);
  if (!sameGroup && !confirm(`Move ${source.name} into ${employeeHierarchyPath(target) || 'this hierarchy group'}?`)) return;
  await mutateState('dropPersonnel', () => {
    if (!sameGroup) {
      source.department = target.department || '';
      source.section = target.section || target.subdepartment || '';
      source.process = target.process || '';
      source.team = target.team || '';
      source.subdepartment = source.section;
    }
    const groupMembers = employees.filter(employee => employee.id !== source.id && employeeHierarchyPath(employee) === employeeHierarchyPath(target)).sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999));
    const targetIndex = groupMembers.findIndex(employee => employee.id === target.id);
    const insertAt = Math.max(0, targetIndex);
    groupMembers.splice(insertAt, 0, source);
    groupMembers.forEach((employee, index) => { employee.sortOrder = (index + 1) * 10; });
    ensureEmployeeSortOrders(employees);
  }, { saveDisk: true });
  renderEmployees();
}
function renderEmployees() {
  const searchLower = empSearch.toLowerCase();
  const filtered = employees.filter(emp => {
    const matchesSearch = !searchLower ||
      emp.name.toLowerCase().includes(searchLower) || (emp.email || '').toLowerCase().includes(searchLower) ||
      (emp.organisation || '').toLowerCase().includes(searchLower) || (emp.department || '').toLowerCase().includes(searchLower) || (emp.section || '').toLowerCase().includes(searchLower) || (emp.process || '').toLowerCase().includes(searchLower) || (emp.team || '').toLowerCase().includes(searchLower) || (emp.subdepartment || '').toLowerCase().includes(searchLower) || (emp.role || '').toLowerCase().includes(searchLower) ||
      (emp.level || '').toLowerCase().includes(searchLower) || (emp.birthday || '').toLowerCase().includes(searchLower) ||
      (emp.homeAddress || '').toLowerCase().includes(searchLower);
    const matchesDept = !empFilterDept || emp.department === empFilterDept;
    const matchesCat = empFilterCatId === null || (emp.categoryIds || []).includes(empFilterCatId);
    return matchesSearch && matchesDept && matchesCat;
  });
  const byDept = new Map();
  for (const emp of filtered) { 
    const deptName = emp.department || '';
    const subdeptName = employeeHierarchyLeaf(emp);
    const organisationName = emp.organisation || 'Unassigned organisation';
    const groupKey = `${emp.inactive === true ? '1' : '0'}\u0000${organisationName}\u0000${deptName}\u0000${subdeptName}`;
    if (!byDept.has(groupKey)) byDept.set(groupKey, []);
    byDept.get(groupKey).push(emp);
  }
  const groups = [...byDept.entries()].map(([groupKey, list]) => {
    const [inactiveKey, organisation, department, subdepartment] = groupKey.split('\u0000');
    const sorted = [...list].sort((a, b) => ((a.sortOrder ?? 9999) - (b.sortOrder ?? 9999)) || a.name.localeCompare(b.name));
    return { inactive: inactiveKey === '1', organisation, department, subdepartment, list: sorted, minOrder: sorted[0]?.sortOrder ?? 99, processOrder: Math.min(...list.map(employee => Number(employee.processOrder) || Number(employee.sortOrder) || 9999)) };
  });
  groups.sort((a, b) => {
    if (a.inactive !== b.inactive) return a.inactive ? 1 : -1;
    const left = a.list[0] || { organisation: a.organisation, department: a.department, section: a.subdepartment };
    const right = b.list[0] || { organisation: b.organisation, department: b.department, section: b.subdepartment };
    return comparePersonnelHierarchy(left, right) || (Number(a.processOrder) - Number(b.processOrder));
  });
  const allDepts = orderedDepartments().filter(department => department !== 'Unassigned' && department !== 'Independent sections');
  const departmentOrderControls = allDepts.map((dept, index) => {
    const color = resolveDeptColor(dept) || PALETTE[index % PALETTE.length];
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;background:var(--surface)">
      <span class="muted" style="width:22px;text-align:right;font-variant-numeric:tabular-nums">${index + 1}</span>
      <span class="chip-dot" style="background:${color};display:inline-block;width:8px;height:8px;border-radius:50%"></span>
      <span style="flex:1;font-size:12px;font-weight:600">${esc(dept)}</span>
      <button type="button" class="icon-btn" title="Move ${esc(dept)} up" aria-label="Move ${esc(dept)} up" ${index === 0 ? 'disabled' : ''} onclick="moveDepartment(${esc(JSON.stringify(dept))},-1)">${svgIcon('chevronUp')}</button>
      <button type="button" class="icon-btn" title="Move ${esc(dept)} down" aria-label="Move ${esc(dept)} down" ${index === allDepts.length - 1 ? 'disabled' : ''} onclick="moveDepartment(${esc(JSON.stringify(dept))},1)">${svgIcon('chevronDown')}</button>
    </div>`;
  }).join('');
  const subdepartmentOrderControls = allDepts.map(dept => {
    const teams = orderedSubdepartmentsFor(dept);
    if (!teams.length) return '';
    const color = resolveDeptColor(dept) || PALETTE[allDepts.indexOf(dept) % PALETTE.length];
    return `<div style="border:1px solid var(--border);border-radius:10px;background:var(--surface);overflow:hidden">
      <div style="padding:7px 9px;background:${color}18;border-bottom:1px solid ${color};font-size:12px;font-weight:700">${esc(dept)}</div>
      <div>${teams.map((team, index) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;${index ? 'border-top:1px solid var(--border);' : ''}">
        <span class="muted" style="width:22px;text-align:right;font-variant-numeric:tabular-nums">${index + 1}</span>
        <span style="flex:1;font-size:12px">${esc(team)}</span>
        <button type="button" class="icon-btn" title="Move ${esc(team)} up" aria-label="Move ${esc(team)} up" ${index === 0 ? 'disabled' : ''} onclick="moveSubdepartment(${esc(JSON.stringify(dept))},${esc(JSON.stringify(team))},-1)">${svgIcon('chevronUp')}</button>
        <button type="button" class="icon-btn" title="Move ${esc(team)} down" aria-label="Move ${esc(team)} down" ${index === teams.length - 1 ? 'disabled' : ''} onclick="moveSubdepartment(${esc(JSON.stringify(dept))},${esc(JSON.stringify(team))},1)">${svgIcon('chevronDown')}</button>
      </div>`).join('')}</div>
    </div>`;
  }).filter(Boolean).join('');
  const standaloneSectionOrderControls = [...new Set(employees.filter(employee => !employee.department && employeeSection(employee)).map(employeeSection))]
    .sort((left, right) => compareAssignedHierarchyValues('section', [employees.find(employee => !employee.department && employeeSection(employee) === left)?.organisation || 'Unassigned organisation', 'Independent sections'], left, right))
    .map((section, index, sections) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;background:var(--surface)"><span style="flex:1;font-size:12px">${esc(section)}</span><button type="button" class="icon-btn" title="Move ${esc(section)} up" ${index === 0 ? 'disabled' : ''} onclick="moveStandaloneSection(${esc(JSON.stringify(section))},-1)">${svgIcon('chevronUp')}</button><button type="button" class="icon-btn" title="Move ${esc(section)} down" ${index === sections.length - 1 ? 'disabled' : ''} onclick="moveStandaloneSection(${esc(JSON.stringify(section))},1)">${svgIcon('chevronDown')}</button></div>`).join('');
  const sectionColorGroupOpen = openPersonnelColorGroups.has('sections');
  const personnelSelectionIds = new Set(filtered.map(employee => employee.id));
  const visibleSelectedCount = [...selectedPersonnelIds].filter(id => personnelSelectionIds.has(id)).length;
  const visibleAllSelected = filtered.length > 0 && visibleSelectedCount === filtered.length;
  const deptSwatches = allDepts.map((dept, idx) => {
    const color = resolveDeptColor(dept) || PALETTE[idx % PALETTE.length];
    const paletteButtons = PALETTE.map(option => `
      <button type="button" class="swatch${option === color ? ' sel' : ''}" title="${option}"
        style="background:${option};width:18px;height:18px"
        onclick="setDepartmentColor(${esc(JSON.stringify(dept))}, '${option}')"></button>`).join('');
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;background:var(--surface);font-size:12px">
      <span style="min-width:120px;display:inline-flex;align-items:center;gap:6px">
        <span class="chip-dot" style="background:${color};display:inline-block;width:8px;height:8px;border-radius:50%"></span>
        <span>${esc(dept)}</span>
      </span>
      <div class="swatches" style="gap:5px">${paletteButtons}</div>
    </div>`;
  }).join('');
  const standaloneSections = [...new Set(employees.filter(emp => !emp.department && employeeSection(emp)).map(employeeSection))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
  const sectionSwatches = [...new Set(employees.filter(emp => emp.section || emp.subdepartment).map(emp => `${emp.department || ''}\u0000${emp.section || emp.subdepartment}`))].sort().map(key => {
    const [dept, section] = key.split('\u0000');
    const color = resolveSectionColor(dept, section) || (dept ? resolveDeptColor(dept) : PALETTE[Math.max(0, standaloneSections.indexOf(section)) % PALETTE.length]);
    const sectionButtons = PALETTE.map(option => `<button type="button" class="swatch${option === color ? ' sel' : ''}" title="${option}" style="background:${option};width:18px;height:18px" onclick="setSectionColor(${esc(JSON.stringify(dept))},${esc(JSON.stringify(section))},'${option}')"></button>`).join('');
    const label = dept ? `${dept} / ${section}` : `Independent sections / ${section}`;
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;background:var(--surface);font-size:12px"><span style="min-width:160px;display:inline-flex;align-items:center;gap:6px"><span class="chip-dot" style="background:${color};display:inline-block;width:8px;height:8px;border-radius:50%"></span><span>${esc(label)}</span></span><div class="swatches" style="gap:5px">${sectionButtons}</div></div>`;
  }).join('');
  const teamSwatches = [...new Set(employees.filter(emp => emp.team).map(emp => `${emp.department || 'Unassigned'}\u0000${emp.section || emp.subdepartment || 'Unassigned section'}\u0000${emp.process || 'Unassigned process'}\u0000${emp.team}`))].sort().map(key => {
    const [dept, section, process, team] = key.split('\u0000');
    const color = resolveSubdepartmentColor(dept, team) || resolveProcessColor(dept, section, process) || resolveSectionColor(dept, section) || resolveDeptColor(dept) || PALETTE[allDepts.indexOf(dept) % PALETTE.length];
    const paletteButtons = PALETTE.map(option => `<button type="button" class="swatch${option === color ? ' sel' : ''}" title="${option}" style="background:${option};width:18px;height:18px" onclick="setSubdepartmentColor(${esc(JSON.stringify(dept))},${esc(JSON.stringify(team))},'${option}')"></button>`).join('');
    return `<div style="display:grid;grid-template-columns:minmax(180px,240px) 216px;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;background:var(--surface);font-size:12px;max-width:480px"><span style="display:inline-flex;align-items:center;gap:6px;min-width:0"><span class="chip-dot" style="background:${color};display:inline-block;width:8px;height:8px;border-radius:50%;flex-shrink:0"></span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(section)} / ${esc(process)} / ${esc(team)}</span></span><div class="swatches" style="gap:5px">${paletteButtons}</div></div>`;
  }).join('');
  const processSwatches = [...new Set(employees.filter(emp => emp.process).map(emp => `${emp.department || 'Unassigned'}\u0000${emp.section || emp.subdepartment || ''}\u0000${emp.process}`))].sort().map(key => {
    const [dept, section, process] = key.split('\u0000');
    const color = resolveProcessColor(dept, section, process) || resolveSectionColor(dept, section) || resolveDeptColor(dept) || PALETTE[allDepts.indexOf(dept) % PALETTE.length];
    const paletteButtons = PALETTE.map(option => `<button type="button" class="swatch${option === color ? ' sel' : ''}" title="${option}" style="background:${option};width:18px;height:18px" onclick="setProcessColor(${esc(JSON.stringify(dept))},${esc(JSON.stringify(section))},${esc(JSON.stringify(process))},'${option}')"></button>`).join('');
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;background:var(--surface);font-size:12px"><span style="min-width:190px;display:inline-flex;align-items:center;gap:6px"><span class="chip-dot" style="background:${color};display:inline-block;width:8px;height:8px;border-radius:50%"></span><span>${esc(dept)} / ${esc(section)} / ${esc(process)}</span></span><div class="swatches" style="gap:5px">${paletteButtons}</div></div>`;
  }).join('');

  const catChip = cat => `<span class="chip" style="${chipStyle(cat.color)}"><span class="chip-dot" style="background:${cat.color}"></span>${esc(cat.name)}</span>`;
  let rowsHtml = '';
  if (!filtered.length) {
    rowsHtml = `<tr><td colspan="10" class="empty-note">${employees.length ? 'No personnel match the current filters.' : 'No personnel yet. Click "Add Employee" to create the first record.'}</td></tr>`;
  } else {
    let renderedInactive = false;
    let renderedOrganisation = null;
    let renderedDepartment = null;
    for (const group of groups) {
      if (group.inactive !== renderedInactive) {
        renderedInactive = group.inactive;
        renderedOrganisation = null;
        renderedDepartment = null;
        if (renderedInactive) {
          const inactiveCount = filtered.filter(employee => employee.inactive === true).length;
          rowsHtml += `<tr class="dept-row inactive-personnel-divider"><td colspan="10"><button class="btn btn-sm" type="button" aria-expanded="${!inactivePersonnelCollapsed}" onclick="inactivePersonnelCollapsed=!inactivePersonnelCollapsed;renderEmployees()">${svgIcon(inactivePersonnelCollapsed ? 'chevronRight' : 'chevronDown')} Inactive personnel · ${inactiveCount}</button></td></tr>`;
          if (inactivePersonnelCollapsed) continue;
        }
      }
      if (group.inactive && inactivePersonnelCollapsed) continue;
      if (group.organisation !== renderedOrganisation) {
        renderedOrganisation = group.organisation;
        renderedDepartment = null;
        const organisationPeople = filtered.filter(emp => (emp.organisation || 'Unassigned organisation') === group.organisation).length;
        rowsHtml += `<tr class="dept-row organisation-row"><td colspan="10" style="background:var(--primary);color:var(--primary-fg);font-size:13px;font-weight:800;letter-spacing:.03em;padding:8px 12px">${esc(group.organisation)} <span style="font-weight:500;opacity:.8;text-transform:none">· ${organisationPeople} ${organisationPeople === 1 ? 'person' : 'people'}</span></td></tr>`;
      }
      const deptColor = resolveDeptColor(group.department) || 'var(--border)';
      if (group.department && group.department !== renderedDepartment) {
        renderedDepartment = group.department;
        const departmentCollapsed = collapsedPersonnelDepartments.has(personnelDepartmentKey(group.organisation, group.department));
        const departmentPeople = filtered.filter(emp => (emp.organisation || 'Unassigned organisation') === group.organisation && (emp.department || 'Unassigned') === group.department).length;
        rowsHtml += `<tr class="dept-row"><td colspan="10" style="background:${deptColor}22;border-bottom:2px solid ${deptColor};color:var(--text);font-weight:700"><button class="icon-btn" type="button" onclick="togglePersonnelDepartment(${esc(JSON.stringify(group.organisation))},${esc(JSON.stringify(group.department))})">${svgIcon(departmentCollapsed ? 'chevronRight' : 'chevronDown')}</button>${esc(group.department)} <span style="font-weight:400;text-transform:none">· ${departmentPeople} ${departmentPeople === 1 ? 'person' : 'people'}</span></td></tr>`;
      }
      if (group.department && collapsedPersonnelDepartments.has(personnelDepartmentKey(group.organisation, group.department))) continue;
      const sectionName = group.list[0]?.section || group.list[0]?.subdepartment || group.subdepartment || '';
      const processName = group.list[0]?.process || '';
      const sectionHeading = [sectionName, processName].filter(Boolean).join(' / ');
      const sectionColor = resolveSectionColor(group.department, sectionName) || deptColor;
      const sectionKey = personnelSectionKey(group.organisation, group.department, sectionName);
      const sectionCollapsed = collapsedPersonnelSections.has(sectionKey);
      if (sectionHeading) {
        rowsHtml += `<tr class="dept-row"><td colspan="10" style="background:color-mix(in srgb,${sectionColor} 16%,var(--surface));border-bottom:1px solid ${sectionColor};border-left:4px solid ${sectionColor};color:var(--text);padding-left:20px"><button class="icon-btn" type="button" aria-label="${sectionCollapsed ? 'Expand' : 'Collapse'} ${esc(sectionHeading)}" onclick="togglePersonnelSection(${esc(JSON.stringify(group.organisation))},${esc(JSON.stringify(group.department))},${esc(JSON.stringify(sectionName))})">${svgIcon(sectionCollapsed ? 'chevronRight' : 'chevronDown')}</button>${esc(sectionHeading)} <span style="font-weight:400;text-transform:none">· ${group.list.length} ${group.list.length === 1 ? 'person' : 'people'}</span></td></tr>`;
        if (sectionCollapsed) continue;
      }
      for (const emp of group.list) {
        const cats = (emp.categoryIds || []).map(catById).filter(Boolean);
        const inactive = emp.inactive === true;
        const personnelColor = resolveProcessColor(emp.department || 'Unassigned', emp.section || emp.subdepartment || '', emp.process || '')
          || (emp.team ? resolveSubdepartmentColor(emp.department || 'Unassigned', emp.team) : null)
          || sectionColor;
        rowsHtml += `<tr class="personnel-colored-row${inactive ? ' personnel-inactive' : ''}" style="--personnel-row-color:${personnelColor}" draggable="true" ondragstart="startPersonnelDrag(event,${emp.id})" ondragend="endPersonnelDrag(event)" ondragover="allowPersonnelDrop(event)" ondragleave="clearPersonnelDrop(event)" ondrop="dropPersonnel(event,${emp.id})">
          <td><span class="personnel-drag-handle" title="Drag to reorder" aria-hidden="true">⋮⋮</span><input type="checkbox" aria-label="Select ${esc(emp.name)}" ${selectedPersonnelIds.has(emp.id) ? 'checked' : ''} onchange="togglePersonnelSelection(${emp.id},this.checked);event.stopPropagation()" style="margin-right:8px"><div style="font-weight:500;display:inline">${esc(emp.name)}</div>${inactive ? '<span class="chip" style="margin-left:6px;font-size:10px">Inactive</span>' : ''}${cats.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px">${cats.map(catChip).join('')}</div>` : ''}</td>
          <td class="muted">${esc(emp.email || '') || '<span class="sum-dash">—</span>'}</td>
          <td>${esc(emp.role || '')}</td>
          <td class="muted">${esc(employeeHierarchyLeaf(emp))}${emp.level ? `<div style="font-size:11px;margin-top:2px">${esc(emp.level)}</div>` : ''}</td>
          <td class="muted">${emp.birthday ? esc(fmtMed(emp.birthday)) : '<span class="sum-dash">—</span>'}</td>
          <td class="muted">${emp.homeAddress ? esc(emp.homeAddress) : '<span class="sum-dash">—</span>'}</td>
          <td>${emp.phoneWork ? `<a class="tel-link" href="tel:${esc(emp.phoneWork)}">${esc(emp.phoneWork)}</a>` : '<span class="sum-dash">—</span>'}</td>
          <td>${emp.phonePrivate ? `<a class="tel-link" href="tel:${esc(emp.phonePrivate)}">${esc(emp.phonePrivate)}</a>` : '<span class="sum-dash">—</span>'}</td>
          <td class="muted" style="font-variant-numeric:tabular-nums">${emp.sortOrder ?? ''}</td>
          <td style="white-space:nowrap;text-align:right">
        <button class="icon-btn" title="Edit" onclick="openEmpModal(${emp.id})"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16-.8 4.8L8 20l11.5-11.5a2.1 2.1 0 0 0-3-3z"/><path d="m14.5 6.5 3 3"/></svg></button>
        <button class="icon-btn danger" title="Delete" onclick="confirmDelete('employee',${emp.id})"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg></button>
          </td>
        </tr>`;
      }
    }
  }

  document.getElementById('content').innerHTML = `
    <div class="flex items-center justify-between mb-4" style="flex-wrap:wrap;gap:12px">
      <div>
        <div class="page-title">Personnel</div>
        <div class="page-sub">${filtered.length} personnel</div>
      </div>
      <div class="flex gap-2">
        <button class="btn" onclick="openCategoryManager()"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m20.5 13.5-7 7a2 2 0 0 1-2.8 0l-7.2-7.2a2 2 0 0 1-.5-1.1L2.5 5a2 2 0 0 1 2.2-2.2l7.2.5a2 2 0 0 1 1.1.5l7.5 7.5a1.6 1.6 0 0 1 0 2.2z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg> Manage Categories</button>
        <button class="btn" onclick="nav('status-board')">Status Board</button>
        <button class="btn btn-primary" onclick="openEmpModal()"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Add Employee</button>
      </div>
    </div>
    <div class="card mb-4" style="padding:14px 16px">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <div style="flex:1;min-width:220px"><label for="personnel-organisation-name" style="display:block;margin-bottom:5px;font-size:12px;font-weight:700">Organisation name</label><input class="personnel-organisation-input" id="personnel-organisation-name" maxlength="120" value="${esc(appSettings.personnelOrganisationName || 'Organisation')}" placeholder="Organisation"></div>
        <button class="btn btn-primary btn-sm" type="button" onclick="savePersonnelOrganisationName()">Save organisation</button>
      </div>
      <div class="form-hint" style="margin-top:7px">One organisation for this planner. Saving updates all personnel; departments and lower hierarchy remain unchanged.</div>
    </div>
    <div class="flex items-center gap-2 mb-4" style="flex-wrap:wrap">
      <div class="search-box">
        <span class="search-ico"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></span>
        <input id="emp-search" placeholder="Search name, email, role, department, team, or level…" value="${esc(empSearch)}" oninput="empSearch=this.value;renderEmployees();document.getElementById('emp-search').focus()">
      </div>
      <select class="plain-select" onchange="empFilterDept=this.value;renderEmployees()">
        <option value="">All departments</option>
        ${allDepts.map(d => `<option value="${esc(d)}"${empFilterDept === d ? ' selected' : ''}>${esc(d)}</option>`).join('')}
      </select>
    </div>
    ${categories.length ? `<div class="flex items-center gap-2 mb-4" style="flex-wrap:wrap">
      <button class="filter-chip${empFilterCatId === null ? ' active' : ''}" onclick="empFilterCatId=null;renderEmployees()">All categories</button>
      ${categories.map(c => `<button class="filter-chip${empFilterCatId === c.id ? ' active' : ''}" onclick="empFilterCatId=${c.id};renderEmployees()"><span class="chip-dot" style="background:${c.color};display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px"></span>${esc(c.name)}</button>`).join('')}
    </div>` : ''}
    <div class="card mb-4" style="padding:12px">
      <button class="btn btn-sm" type="button" onclick="hierarchyOrderExpanded=!hierarchyOrderExpanded;renderEmployees()" style="display:flex;align-items:center;gap:6px">
        ${svgIcon(hierarchyOrderExpanded ? 'chevronDown' : 'chevronRight')} Hierarchy order
      </button>
      ${hierarchyOrderExpanded ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:12px">
        <div>
          <div style="font-size:13px;font-weight:700">Department order</div>
          <div class="form-hint">Controls the department hierarchy in Schedule.</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,220px));justify-content:start;gap:8px;margin-top:10px">
            ${departmentOrderControls || '<span class="muted text-sm">Add at least two departments to manage their order.</span>'}
          </div>
            <div style="font-size:13px;font-weight:700;margin-top:14px">Independent section order</div>
            <div class="form-hint">Sections without a department are grouped separately and ordered here.</div>
            <div style="display:grid;gap:8px;margin-top:10px">
              ${standaloneSectionOrderControls || '<span class="muted text-sm">No independent sections.</span>'}
            </div>
        </div>
        <div>
          <div style="font-size:13px;font-weight:700">Sub-team order</div>
          <div class="form-hint">Controls the sub-team hierarchy in Schedule. Employees without a sub-team remain first.</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,220px));justify-content:start;gap:8px;margin-top:10px">
            ${subdepartmentOrderControls || '<span class="muted text-sm">Add at least one sub-team to manage its order.</span>'}
          </div>
        </div>
      </div>` : ''}
    </div>
    <div class="card mb-4" style="padding:12px">
      <button class="btn btn-sm" type="button" onclick="deptColorsExpanded=!deptColorsExpanded;renderEmployees()" style="display:flex;align-items:center;gap:6px">
         ${svgIcon(deptColorsExpanded ? 'chevronDown' : 'chevronRight')} Department header colors
      </button>
      ${deptColorsExpanded
         ? `<div class="hierarchy-color-panel" style="max-height:300px;overflow:auto;padding-right:4px;margin-top:10px"><details data-color-group="departments"><summary style="cursor:pointer;font-size:12px;font-weight:700">Departments</summary><div class="flex items-center gap-2" style="flex-wrap:wrap;margin-top:6px">${deptSwatches || '<span class="muted text-sm">No departments yet.</span>'}</div></details><details data-color-group="sections" style="margin-top:8px"><summary style="cursor:pointer;font-size:12px;font-weight:700">Sections</summary><div class="flex items-center gap-2" style="flex-wrap:wrap;margin-top:6px">${sectionSwatches || '<span class="muted text-sm">No sections yet.</span>'}</div></details><details data-color-group="processes" style="margin-top:8px"><summary style="cursor:pointer;font-size:12px;font-weight:700">Processes</summary><div class="flex items-center gap-2" style="flex-wrap:wrap;margin-top:6px">${processSwatches || '<span class="muted text-sm">No processes yet.</span>'}</div></details><details data-color-group="teams" style="margin-top:8px"><summary style="cursor:pointer;font-size:12px;font-weight:700">Teams</summary><div class="flex items-center gap-2" style="flex-wrap:wrap;margin-top:6px">${teamSwatches || '<span class="muted text-sm">No teams yet.</span>'}</div></details></div>`
        : ''}
    </div>
    <div class="card" style="padding:0;overflow:hidden">
      <div style="overflow:auto">
        <table class="list-table">
          <thead><tr><th><input type="checkbox" aria-label="Select all visible employees" ${visibleAllSelected ? 'checked' : ''} onchange="toggleVisiblePersonnelSelection(this.checked)"> Name</th><th>Email</th><th>Role</th><th>Department / Level</th><th>Birthday</th><th>Home address</th><th>Work phone</th><th>Private phone</th><th>Order</th><th></th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>`;
  const personnelActions = [...document.querySelectorAll('#content .flex.gap-2')].find(container => container.querySelector('button[onclick="openCategoryManager()"]'));
  if (personnelActions && selectedPersonnelIds.size) {
    const actions = document.createElement('span');
    actions.className = 'flex gap-2';
    actions.innerHTML = `<button class="btn" type="button" onclick="openBulkPersonnelEdit()">Edit ${selectedPersonnelIds.size} selected</button><button class="btn" type="button" onclick="selectedPersonnelIds.clear();renderEmployees()">Clear selection</button>`;
    personnelActions.prepend(actions);
  }
  const searchEl = document.getElementById('emp-search');
  if (searchEl && empSearch) { const v = searchEl.value; searchEl.focus(); searchEl.setSelectionRange(v.length, v.length); }
}

function buildEmpCategoryPicker() {
  const box = document.getElementById('ef-categories');
  if (!categories.length) {
    box.innerHTML = '<div class="muted text-sm" style="border:1px dashed var(--border);border-radius:6px;padding:10px;text-align:center">No categories yet. Create some from "Manage Categories".</div>';
    return;
  }
  box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;border:1px solid var(--border);border-radius:6px;padding:8px">` +
    categories.map(cat => {
      const on = selectedEmpCatIds.includes(cat.id);
      return `<button type="button" class="chip chip-btn${on ? '' : ' off'}" style="${chipStyle(cat.color)}" onclick="toggleEmpCategory(${cat.id})">${on ? svgIcon('check') : ''}<span class="chip-dot" style="background:${cat.color}"></span>${esc(cat.name)}</button>`;
    }).join('') + '</div>';
}
function toggleEmpCategory(id) {
  selectedEmpCatIds = selectedEmpCatIds.includes(id) ? selectedEmpCatIds.filter(x => x !== id) : [...selectedEmpCatIds, id];
  buildEmpCategoryPicker();
}
function openEmpModal(id) {
  editingEmpId = id || null;
  const emp = id ? empById(id) : null;
  document.getElementById('emp-modal-title').textContent = emp ? 'Edit Employee' : 'Add Employee';
  document.getElementById('emp-save-add-another').style.display = emp ? 'none' : '';
  document.getElementById('ef-name').value = emp?.name || '';
  document.getElementById('ef-email').value = emp?.email || '';
  document.getElementById('ef-role').value = emp?.role || '';
  document.getElementById('ef-dept').value = emp?.department || '';
  document.getElementById('ef-section').value = emp?.section || emp?.subdepartment || '';
  document.getElementById('ef-process').value = emp?.process || '';
  document.getElementById('ef-team').value = emp?.team || '';
  updateEmployeeHierarchySuggestions();
  ['ef-dept', 'ef-section', 'ef-process'].forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) field.oninput = updateEmployeeHierarchySuggestions;
  });
  document.getElementById('ef-level').value = emp?.level || '';
  document.getElementById('ef-birthday').value = emp?.birthday || '';
  document.getElementById('ef-address').value = emp?.homeAddress || '';
  document.getElementById('ef-phone-work').value = emp?.phoneWork || '';
  document.getElementById('ef-phone-priv').value = emp?.phonePrivate || '';
  const inactiveReasonInput = document.getElementById('ef-inactive-reason');
  if (inactiveReasonInput) inactiveReasonInput.value = emp?.inactiveReason || '';
  const inactiveReasonWrap = document.getElementById('ef-inactive-reason-wrap');
  if (inactiveReasonWrap) inactiveReasonWrap.style.display = emp?.inactive === true ? '' : 'none';
  document.getElementById('ef-sort').value = emp?.sortOrder ?? nextAvailableEmployeeSortOrder();
  document.getElementById('ef-shift-rotation').checked = emp?.includeInShiftRotation === true;
  document.getElementById('ef-inactive').checked = emp?.inactive === true;
  const shiftTeamSelect = document.getElementById('ef-shift-team');
  shiftTeamSelect.innerHTML = `<option value="">Unassigned Shift Team</option>${normalizeShiftTeams(appSettings.shiftTeams).map(team => `<option value="${esc(team.id)}">${esc(team.name)}</option>`).join('')}`;
  shiftTeamSelect.value = emp?.shiftTeamId || '';
  selectedEmpCatIds = emp ? [...(emp.categoryIds || [])] : [];
  buildEmpCategoryPicker();
  document.getElementById('emp-modal').classList.add('open');
  setTimeout(() => document.getElementById('ef-name').focus(), 50);
}
function setDataListOptions(id, values) {
  const list = document.getElementById(id);
  if (list) list.innerHTML = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' })).map(value => `<option value="${esc(value)}"></option>`).join('');
}
function updateEmployeeHierarchySuggestions() {
  const department = document.getElementById('ef-dept')?.value.trim() || '';
  const section = document.getElementById('ef-section')?.value.trim() || '';
  const process = document.getElementById('ef-process')?.value.trim() || '';
  setDataListOptions('ef-departments', employees.map(emp => emp.department));
  setDataListOptions('ef-sections', employees.filter(emp => !department || emp.department === department).map(emp => emp.section || emp.subdepartment));
  setDataListOptions('ef-processes', employees.filter(emp => (!department || emp.department === department) && (!section || (emp.section || emp.subdepartment) === section)).map(emp => emp.process));
  setDataListOptions('ef-teams', employees.filter(emp => (!department || emp.department === department) && (!section || (emp.section || emp.subdepartment) === section) && (!process || emp.process === process)).map(emp => emp.team));
}
function isValidEmailAddress(value) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(value || '').trim());
}

async function saveEmployee(addAnother = false) {
  const name = document.getElementById('ef-name').value.trim();
  const email = document.getElementById('ef-email').value.trim();
  const role = document.getElementById('ef-role').value.trim();
  const organisation = appSettings.personnelOrganisationName || 'Organisation';
  const dept = document.getElementById('ef-dept').value.trim();
  const section = document.getElementById('ef-section').value.trim();
  const process = document.getElementById('ef-process').value.trim();
  const team = document.getElementById('ef-team').value.trim();
  const level = document.getElementById('ef-level').value.trim();
  const birthday = document.getElementById('ef-birthday').value;
  const homeAddress = document.getElementById('ef-address').value.trim();
  const phoneWork = document.getElementById('ef-phone-work').value.trim();
  const phonePrivate = document.getElementById('ef-phone-priv').value.trim();
  const sortRaw = document.getElementById('ef-sort').value.trim();
  const includeInShiftRotation = document.getElementById('ef-shift-rotation').checked === true;
  const inactive = document.getElementById('ef-inactive').checked === true;
  const shiftTeamId = document.getElementById('ef-shift-team').value;
  const inactiveReason = document.getElementById('ef-inactive-reason')?.value.trim().slice(0, 240) || '';
  if (!name || !email || !role) { alert('Name, email, and role are required.'); return; }
  if (!isValidEmailAddress(email)) { const emailField = document.getElementById('ef-email'); emailField.setCustomValidity('Enter an email in the format name@domain.tld.'); emailField.reportValidity(); emailField.addEventListener('input', () => emailField.setCustomValidity(''), { once: true }); return; }
  if (Array.from(name).length > 30) { alert('Employee name can be at most 30 characters.'); return; }
  let sortOrder;
  if (sortRaw !== '') {
    const n = parseInt(sortRaw, 10);
    if (isNaN(n) || n < 1 || n > 9999) { alert('Sort order must be a number between 1 and 9999.'); return; }
    sortOrder = n;
  }
  if (sortOrder === undefined) sortOrder = editingEmpId
    ? (normalizeEmployeeSortOrder(empById(editingEmpId)?.sortOrder) ?? nextAvailableEmployeeSortOrder(employees, editingEmpId))
    : nextAvailableEmployeeSortOrder();

  const rec = { name, email, role, organisation, department: dept, section, process, team, subdepartment: section, level, birthday, homeAddress, phoneWork, phonePrivate, sortOrder, categoryIds: [...selectedEmpCatIds], includeInShiftRotation, shiftTeamId, inactive, inactiveReason: inactive ? inactiveReason : '' };
  const existingEmployee = editingEmpId ? empById(editingEmpId) : null;
  const rotationDates = existingEmployee?.includeInShiftRotation && !includeInShiftRotation
    ? rotationDatesForEmployee(editingEmpId) : [];
  if (rotationDates.length) {
    confirmShiftRotationRemoval(existingEmployee, rotationDates.length, () => completeEmployeeSave(rec, addAnother));
    return;
  }
  await completeEmployeeSave(rec, addAnother);
}
async function completeEmployeeSave(rec, addAnother = false) {
  await mutateState('saveEmployee', () => {
    if (editingEmpId) {
      rec.id = editingEmpId;
      const idx = employees.findIndex(e => e.id === editingEmpId);
      if (idx !== -1) employees[idx] = rec; else employees.push(rec);
      if (!rec.includeInShiftRotation) removeEmployeeRotationRelations(editingEmpId);
    } else {
      rec.id = nextEmpId++;
      employees.push(rec);
    }
    ensureDepartmentOrders();
    ensureSubdepartmentOrders();
    employees.sort((a, b) => a.name.localeCompare(b.name));
  }, { saveDisk: true });

  if (addAnother) {
    editingEmpId = null;
    document.getElementById('emp-modal-title').textContent = 'Add Employee';
    document.getElementById('ef-name').value = '';
    document.getElementById('ef-email').value = '';
    document.getElementById('ef-role').value = '';
    document.getElementById('ef-dept').value = rec.department || '';
    document.getElementById('ef-section').value = rec.section || '';
    document.getElementById('ef-process').value = rec.process || '';
    document.getElementById('ef-team').value = rec.team || '';
    document.getElementById('ef-level').value = '';
    document.getElementById('ef-birthday').value = '';
    document.getElementById('ef-address').value = '';
    document.getElementById('ef-phone-work').value = '';
    document.getElementById('ef-phone-priv').value = '';
    document.getElementById('ef-inactive').checked = false;
    document.getElementById('ef-inactive-reason').value = '';
    document.getElementById('ef-inactive-reason-wrap').style.display = 'none';
    document.getElementById('ef-sort').value = nextAvailableEmployeeSortOrder();
    document.getElementById('ef-shift-rotation').checked = false;
    document.getElementById('ef-shift-team').value = '';
    selectedEmpCatIds = [];
    buildEmpCategoryPicker();
    updateEmployeeHierarchySuggestions();
    setTimeout(() => document.getElementById('ef-name').focus(), 50);
  } else {
    editingEmpId = null;
    closeModal('emp-modal');
  }
  renderEmployees();
}
function confirmShiftRotationRemoval(employee, rotationDateCount, onConfirm) {
  document.getElementById('confirm-msg').textContent = `${employee?.name || 'This person'} has ${rotationDateCount} Shift Rotation date${rotationDateCount === 1 ? '' : 's'}. Removing them from Shift Rotation will clear these dates from Schedule. Continue?`;
  const confirmButton = document.getElementById('confirm-ok');
  confirmButton.textContent = 'Clear rotation & save';
  confirmButton.className = 'btn btn-danger';
  confirmButton.onclick = async () => {
    await onConfirm();
    confirmButton.textContent = 'Delete';
    closeModal('confirm-modal');
  };
  document.getElementById('confirm-modal').classList.add('open');
}

async function moveDepartment(dept, direction) {
  const departments = orderedDepartments().filter(department => department !== 'Unassigned');
  const fromIndex = departments.indexOf(dept);
  const toIndex = fromIndex + Number(direction);
  if (fromIndex < 0 || toIndex < 0 || toIndex >= departments.length) return;
  await mutateState('moveDepartment', () => {
    const reordered = [...departments];
    [reordered[fromIndex], reordered[toIndex]] = [reordered[toIndex], reordered[fromIndex]];
    reordered.forEach((department, index) => {
      departmentOrder[department] = (index + 1) * 10;
    });
  }, { saveDisk: true });
  renderEmployees();
}

async function moveSubdepartment(dept, subdept, direction) {
  const teams = orderedSubdepartmentsFor(dept);
  const fromIndex = teams.indexOf(subdept);
  const toIndex = fromIndex + Number(direction);
  if (fromIndex < 0 || toIndex < 0 || toIndex >= teams.length) return;
  await mutateState('moveSubdepartment', () => {
    const reordered = [...teams];
    [reordered[fromIndex], reordered[toIndex]] = [reordered[toIndex], reordered[fromIndex]];
    reordered.forEach((team, index) => {
      subdepartmentOrder[subdepartmentOrderKey(dept, team)] = (index + 1) * 10;
    });
  }, { saveDisk: true });
  renderEmployees();
}

// ═══ CATEGORIES ══════════════════════════════════════════════════════════════
function openCategoryManager() {
  editingCatId = null;
  document.getElementById('cf-name').value = '';
  selectedCatColor = PALETTE[7];
  buildSwatchRow('cf-swatches', selectedCatColor, c => { selectedCatColor = c; markSwatch('cf-swatches', c); });
  renderCategoryList();
  document.getElementById('cat-modal').classList.add('open');
}
function renderCategoryList() {
  const list = document.getElementById('cat-list');
  if (!categories.length) { list.innerHTML = '<div class="empty-note" style="padding:22px">No categories yet. Create one above.</div>'; return; }
  list.innerHTML = categories.map(cat => editingCatId === cat.id
    ? `<div style="border:1px solid var(--border);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px">
        <input id="cat-edit-name" value="${esc(cat.name)}" style="padding:7px 10px;border:1px solid var(--border);border-radius:6px;font-size:13px;background:var(--surface);color:var(--text);outline:none;font-family:inherit">
        <div class="swatches" id="cat-edit-swatches"></div>
        <div class="flex gap-2" style="justify-content:flex-end">
          <button class="btn btn-sm" onclick="editingCatId=null;renderCategoryList()">Cancel</button>
          <button class="btn btn-sm btn-primary" onclick="saveCategoryEdit(${cat.id})">Save</button>
        </div>
      </div>`
    : `<div class="flex items-center justify-between" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px">
        <span class="chip" style="${chipStyle(cat.color)}"><span class="chip-dot" style="background:${cat.color}"></span>${esc(cat.name)}</span>
        <span class="flex gap-2">
          <button class="icon-btn" title="Edit" onclick="startEditCategory(${cat.id})"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16-.8 4.8L8 20l11.5-11.5a2.1 2.1 0 0 0-3-3z"/><path d="m14.5 6.5 3 3"/></svg></button>
          <button class="icon-btn danger" title="Delete" onclick="confirmDelete('category',${cat.id})"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg></button>
        </span>
      </div>`).join('');
  if (editingCatId) {
    const cat = catById(editingCatId);
    if (cat) buildSwatchRow('cat-edit-swatches', selectedCatColor, c => { selectedCatColor = c; markSwatch('cat-edit-swatches', c); });
  }
}
function startEditCategory(id) {
  editingCatId = id;
  const cat = catById(id);
  if (cat) selectedCatColor = cat.color;
  renderCategoryList();
}
async function saveCategoryEdit(id) {
  const cat = catById(id);
  const name = document.getElementById('cat-edit-name').value.trim();
  if (!cat || !name) return;
  if (categories.some(c => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) { alert('A category with this name already exists.'); return; }
  await mutateState('saveCategoryEdit', () => {
    cat.name = name;
    cat.color = selectedCatColor;
  });
  editingCatId = null;
  renderCategoryList();
  if (currentPage === 'employees') renderEmployees();
}
async function createCategory() {
  const name = document.getElementById('cf-name').value.trim();
  if (!name) return;
  if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) { alert('A category with this name already exists.'); return; }
  await mutateState('createCategory', () => {
    categories.push({ id: nextCatId++, name, color: selectedCatColor });
  });
  document.getElementById('cf-name').value = '';
  renderCategoryList();
  if (currentPage === 'employees') renderEmployees();
}

// ═══ DELETION ════════════════════════════════════════════════════════════════
function confirmDelete(kind, id) {
  const src = kind === 'employee' ? empById(id)
    : kind === 'activity' ? activities.find(a => a.id === id)
    : kind === 'status' ? statuses.find(s => s.id === id)
    : kind === 'category' ? catById(id) : null;
  const label = src ? (src.name || src.label || '') : '';
  const messages = {
    employee: `Delete ${label}? Their statuses and activity participation are removed permanently.`,
    activity: `Delete the activity "${label}"? This removes it from the grid permanently.`,
    status: `Delete the status "${label}"? Existing day entries with this status keep their raw value but lose styling.`,
    category: `Delete the category "${label}"? It is removed from all personnel.`,
  };
  document.getElementById('confirm-msg').textContent = messages[kind] || `Delete ${label}?`;
  document.getElementById('confirm-ok').onclick = async () => {
    await mutateState('confirmDelete', () => {
    if (kind === 'employee') {
      employees = employees.filter(e => e.id !== id);
      for (const key of Object.keys(entriesMap)) if (key.startsWith(`${id}_`)) entriesMap[key] = null;
      for (const key of Object.keys(overtimeMap)) if (key.startsWith(`${id}_`)) overtimeMap[key] = null;
      for (const key of Object.keys(unavailableMap)) if (key.startsWith(`${id}_`)) unavailableMap[key] = null;
      for (const key of Object.keys(activityShiftsMap)) if (key.startsWith(`${id}_`)) activityShiftsMap[key] = null;
      for (const key of Object.keys(shiftRotationMap)) if (key.startsWith(`${id}_`)) shiftRotationMap[key] = null;
      for (const key of Object.keys(workScheduleChecksMap)) if (key.startsWith(`${id}_`)) delete workScheduleChecksMap[key];
      removeEmployeeRotationRelations(id);
      removeEmployeeDutyRelations(id);
      appSettings.dutyTypes = normalizeDutyTypes(appSettings.dutyTypes).map(type => ({ ...type, eligibleEmployeeIds: type.eligibleEmployeeIds.filter(employeeId => Number(employeeId) !== Number(id)) }));
      for (const act of activities) act.participants = act.participants.filter(p => p.id !== id);
    } else if (kind === 'activity') {
      activities = activities.filter(a => a.id !== id);
      for (const key of Object.keys(activityShiftsMap)) if (key.endsWith(`_${id}`)) activityShiftsMap[key] = null;
    } else if (kind === 'status') {
      statuses = statuses.filter(s => s.id !== id);
    } else if (kind === 'category') {
      categories = categories.filter(c => c.id !== id);
      for (const emp of employees) emp.categoryIds = (emp.categoryIds || []).filter(cid => cid !== id);
      if (empFilterCatId === id) empFilterCatId = null;
    }
    });
    updateSbStatus();
    closeModal('confirm-modal');
    if (kind === 'status') { renderDailyStatusList(); if (currentPage === 'grid') renderPage(); }
    else if (kind === 'category') { renderCategoryList(); if (currentPage === 'employees') renderEmployees(); }
    else renderPage();
  };
  document.getElementById('confirm-modal').classList.add('open');
}

// ═══ WORKLOAD & 30-DAY ENGINE ════════════════════════════════════════════════
function rollingDatesFor(startDate = new Date(), daysCount = 30) {
  const dates = [];
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  for (let i = 0; i < daysCount; i++) {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    dates.push(fmt(cur));
  }
  return dates;
}
function weekDatesFor(date = new Date()) {
  return rollingDatesFor(date, 30);
}
function isNormalWorkDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const holiday = holidayFor(dateString);
  return !isWknd(date) && (!holiday || holiday.nonWorking !== true);
}
function statusCountsTowardLoadOnDate(status, dateString) {
  if (!status?.isAbsence) return true;
  return isNormalWorkDate(dateString);
}
function entryCountsTowardLoad(entry, status, dateString) {
  return !statusEntryIsPlanned(entry) && statusCountsTowardLoadOnDate(status, dateString);
}
function statusLoadMeasure(entry) {
  if (!entry || entry.status === 'at_work') return { units: 0, hours: 0 };
  if (statusEntryIsPlanned(entry)) return { units: 0, hours: 0 };
  if (entry.durationType === '24hours') return { units: 0, hours: 24 };
  if (entry.durationType === 'time') return { units: 0, hours: timeRangeHours(entry.time) ?? 0 };
  return { units: 1, hours: 0 };
}
function workloadHoursBeyondCore(hours) {
  const value = Number(hours);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.max(0, value - (Number(appSettings.coreHoursPerDay) || 0));
}
function activityAdministrativeMeasure(activity, empId, date) {
  if (!activity || activityStatus(activity) !== 'confirmed' || !activityCountsTowardLoad(activity)) return { units: 0, hours: 0 };
  if (!activity.includeWeekends && isWknd(new Date(`${date}T00:00:00`))) return { units: 0, hours: 0 };
  const assignment = activityAssignment(`${empId}_${date}_${activity.id}`);
  if (!assignment.assigned || assignment.excluded || workTimeIsPlanned(assignment)) return { units: 0, hours: 0 };
  const workCode = (appSettings.workCodes || []).find(code => code.id === assignment.workCodeId);
  if (!workCode) return { units: 0, hours: 0 };
  if (workCode.aggregationMode === 'days') return { units: 1, hours: 0 };
  if (workCode.abbreviation === 'ATF' && ['day', 'night'].includes(assignment.shift)) return { units: 1, hours: 0 };
  const shiftMeta = activityShiftMeta(activity, assignment.shift);
  const legacyInterval = shiftMeta?.range || (timeRangeHours(assignment.shift) ? assignment.shift : '');
  const enteredHours = timeRangeHours(assignment.administrativeTime || legacyInterval) || 0;
  if (enteredHours >= 24) return { units: 1, hours: 0 };
  return { units: 0, hours: enteredHours };
}
function activityLoadMeasure(activity, empId, date) {
  if (!activity || activityStatus(activity) !== 'confirmed' || !activityCountsTowardLoad(activity)) return { units: 0, hours: 0 };
  const assignment = activityAssignment(`${empId}_${date}_${activity.id}`);
  if (!assignment.assigned || assignment.excluded || workTimeIsPlanned(assignment)) return { units: 0, hours: 0 };
  return { units: 0, hours: activityShiftHours(activity, empId, date) };
}
function formatHoursNumber(value) { return Number(Number(value || 0).toFixed(1)); }
function formatCompactMeasure(units, hours) {
  const parts = [];
  if (units > 0) parts.push(`${formatHoursNumber(units)}d`);
  if (hours > 0) parts.push(`${formatHoursNumber(hours)}h`);
  return parts.join(' · ') || '0';
}
function formatLoadMeasure(units, hours) {
  const parts = [];
  if (units > 0) parts.push(`${units} ${units === 1 ? 'day' : 'days'}`);
  if (hours > 0) parts.push(`${formatHoursNumber(hours)} h`);
  return parts.join(' · ') || '0';
}
function addLoadMeasure(left = {}, right = {}) {
  return { units: (left.units || 0) + (right.units || 0), hours: (left.hours || 0) + (right.hours || 0) };
}
function getEmployeeWorkload(emp, dateStrings = rollingDatesFor(new Date(), 30)) {
  let statusUnits = 0;
  let timedStatusHours = 0;
  let activityUnits = 0;
  let timedActivityHours = 0;
  let absenceUnits = 0;
  let timedAbsenceHours = 0;
  let oooUnits = 0;
  let oooHours = 0;
  let overtimeHours = 0;
  let confirmedDutyHours = 0;
  const targetDates = new Set(dateStrings);
  const activityById = new Map(activities.map(activity => [activity.id, activity]));
  const assignmentsByDate = new Map();
  const statusesByDate = new Map(dateStrings.map(date => [date, siFor(getEntryObj(`${emp.id}_${date}`)?.status)]));
  const employeePrefix = `${emp.id}_`;
  for (const key of Object.keys(activityShiftsMap)) {
    if (!key.startsWith(employeePrefix)) continue;
    const [, date, activityId] = key.split('_');
    if (!targetDates.has(date)) continue;
    const activity = activityById.get(Number(activityId));
    if (!activity || activityStatus(activity) !== 'confirmed' || !activityCountsTowardLoad(activity)) continue;
    const status = statusesByDate.get(date);
    const entry = getEntryObj(`${emp.id}_${date}`);
    if (status && !statusEntryIsPlanned(entry) && (status.isAbsence || status.isOutOfOffice)) continue;
    if (!assignmentsByDate.has(date)) assignmentsByDate.set(date, []);
    assignmentsByDate.get(date).push(activity);
  }

  dateStrings.forEach(ds => {
    overtimeHours += Number(overtimeMap[`${emp.id}_${ds}`]?.hours) || 0;
    const confirmedDuties = dutyAssignments.filter(assignment => Number(assignment.employeeId) === Number(emp.id) && assignment.date === ds && assignment.status === 'confirmed');
    for (const assignment of confirmedDuties) {
      const type = appSettings.dutyTypes.find(item => item.id === assignment.dutyTypeId);
      if (!type) continue;
      const credit = isNormalWorkDate(ds) ? Math.max(0, Number(type.weekdayHours) - (Number(appSettings.coreHoursPerDay) || 0)) : Number(type.nonWorkingHours) || 0;
      confirmedDutyHours += Math.max(0, credit);
    }
    const entry = getEntryObj(`${emp.id}_${ds}`);
    if (entry) {
      const st = siFor(entry.status);
      if (!entryCountsTowardLoad(entry, st, ds)) return;
      const measure = statusLoadMeasure(entry);
      if (entryCountsTowardLoad(entry, st, ds)) {
        statusUnits += measure.units;
        timedStatusHours += measure.hours;
        if (st?.isAbsence) { absenceUnits += measure.units; timedAbsenceHours += measure.hours; }
        if (st?.isOutOfOffice) { oooUnits += measure.units; oooHours += measure.hours; }
      }
    }

    for (const activity of assignmentsByDate.get(ds) || []) {
      const measure = activityAdministrativeMeasure(activity, emp.id, ds);
      activityUnits += measure.units;
      timedActivityHours += measure.hours;
    }
  });

  return {
    statusUnits,
    statusHoursActual: timedStatusHours,
    activityUnits,
    activityHoursActual: timedActivityHours,
    absenceUnits,
    absenceHoursActual: timedAbsenceHours,
    oooUnits,
    oooHours,
    overtimeHours,
    confirmedDutyHours,
    totalUnits: statusUnits + activityUnits,
    totalHoursActual: timedStatusHours + timedActivityHours + overtimeHours + confirmedDutyHours,
  };
}
function staffingShiftIntervalsFor(empId, date) {
  const intervals = [];
  const entry = getEntryObj(`${empId}_${date}`);
  const status = entry ? siFor(entry.status) : null;
  if (status && !statusEntryIsPlanned(entry) && (status.isAbsence || status.isOutOfOffice)) return intervals;
  for (const activity of activities) {
    if (activityStatus(activity) !== 'confirmed' || !activityCountsTowardLoad(activity) || !actParticipantIds(activity).includes(empId)) continue;
    if (date < activity.startDate || date > activity.endDate || (!activity.includeWeekends && isWknd(new Date(`${date}T00:00:00`)))) continue;
    const assignment = activityAssignment(`${empId}_${date}_${activity.id}`);
    if (!assignment.assigned || assignment.excluded || !assignment.shift || workTimeIsPlanned(assignment)) continue;
    const shift = ['normal', 'day', 'evening', 'night'].includes(assignment.shift) ? activityDefaultShift(assignment.shift, activity) : assignment.shift;
    const interval = timeRangeInterval(shift);
    if (interval) intervals.push(interval);
  }
  return mergeIntervals(intervals);
}
function getEmployeeStaffingLoad(emp, dateStrings) {
  const coreHours = Number(appSettings.coreHoursPerDay) || 0;
  let capacityHours = 0;
  let extraHours = 0;
  let overtimeHours = 0;
  let confirmedDutyHours = 0;
  for (const date of dateStrings) {
    const normalDay = isNormalWorkDate(date);
    if (normalDay) capacityHours += coreHours;
    const intervals = staffingShiftIntervalsFor(emp.id, date);
    const workedHours = intervals.reduce((sum, interval) => sum + Math.max(0, interval.end - interval.start), 0);
    extraHours += normalDay ? Math.max(0, workedHours - coreHours) : workedHours;
    overtimeHours += Number(overtimeMap[`${emp.id}_${date}`]?.hours) || 0;
    let dutyCreditForDate = 0;
    for (const assignment of dutyAssignments) {
      if (Number(assignment.employeeId) !== Number(emp.id) || assignment.date !== date || assignment.status !== 'confirmed') continue;
      const type = appSettings.dutyTypes.find(item => item.id === assignment.dutyTypeId);
      if (!type) continue;
      const credit = normalDay ? Math.max(0, Number(type.weekdayHours) - coreHours) : Number(type.nonWorkingHours) || 0;
      dutyCreditForDate += Math.max(0, credit);
    }
    confirmedDutyHours += dutyCreditForDate;
    extraHours += dutyCreditForDate;
  }
  const percentage = capacityHours > 0 ? ((capacityHours + extraHours + overtimeHours) / capacityHours) * 100 : (extraHours + overtimeHours > 0 ? Infinity : 0);
  const overloaded = overtimeHours > 0 || percentage > appSettings.highMax;
  const label = overloaded ? 'Overloaded' : percentage <= appSettings.lightMax ? 'Light' : percentage <= appSettings.normalMax ? 'Normal' : 'High';
  return { capacityHours, extraHours, overtimeHours, percentage, overloaded, label };
}
function datesInRange(startDate, endDate) {
  const dates = [];
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  for (const day = new Date(start); day <= end; day.setDate(day.getDate() + 1)) dates.push(fmt(day));
  return dates;
}
function workloadRange() {
  const anchor = new Date(`${workloadAnchorDate}T00:00:00`);
  if (workloadPeriod === 'month') {
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const end = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    return {
      start: fmt(start),
      end: fmt(end),
      label: start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      subtitle: `${fmtShort(fmt(start))} – ${fmtShort(fmt(end))}`,
      anchorYear: anchor.getFullYear(),
    };
  }
  if (workloadPeriod === 'week') {
    const day = anchor.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const start = new Date(anchor);
    start.setDate(anchor.getDate() + diffToMonday);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const info = isoWeekInfo(start);
    return {
      start: fmt(start),
      end: fmt(end),
      label: `Week ${info.week}, ${info.year}`,
      subtitle: `${fmtShort(fmt(start))} – ${fmtShort(fmt(end))}`,
      anchorYear: info.year,
    };
  }
  const start = new Date(anchor.getFullYear(), 0, 1);
  const end = new Date(anchor.getFullYear(), 11, 31);
  return {
    start: fmt(start),
    end: fmt(end),
    label: String(anchor.getFullYear()),
    subtitle: `${anchor.getFullYear()} full year`,
    anchorYear: anchor.getFullYear(),
  };
}
function shiftWorkloadPeriod(step) {
  const anchor = new Date(`${workloadAnchorDate}T00:00:00`);
  if (workloadPeriod === 'month') anchor.setMonth(anchor.getMonth() + step);
  else if (workloadPeriod === 'week') anchor.setDate(anchor.getDate() + (step * 7));
  else anchor.setFullYear(anchor.getFullYear() + step);
  workloadAnchorDate = fmt(anchor);
  renderDashboard();
}
function setWorkloadPeriod(period) {
  workloadPeriod = period === 'month' || period === 'week' ? period : 'year';
  renderDashboard();
}
function setDashboardRosterSort(sort) {
  dashboardRosterSort = sort === 'status' ? 'status' : 'department';
  renderDashboard();
}
function setDashboardScopeFilter(value) {
  dashboardScopeFilter = String(value || '');
  lsSet('teamManagerDashboardScope', dashboardScopeFilter);
  renderDashboard();
}
function teamWorkloadForDates(dateStrings, employeeList = employees) {
  return employeeList.reduce((acc, emp) => {
    const row = getEmployeeWorkload(emp, dateStrings);
    acc.statusUnits += row.statusUnits;
    acc.statusHours += row.statusHoursActual;
    acc.activityUnits += row.activityUnits;
    acc.activityHours += row.activityHoursActual;
    acc.absenceUnits += row.absenceUnits;
    acc.absenceHours += row.absenceHoursActual;
    acc.oooUnits += row.oooUnits;
    acc.oooHours += row.oooHours;
    acc.overtimeHours += row.overtimeHours;
    acc.totalUnits += row.totalUnits;
    acc.totalHours += row.totalHoursActual;
    return acc;
  }, { statusUnits: 0, statusHours: 0, activityUnits: 0, activityHours: 0, absenceUnits: 0, absenceHours: 0, oooUnits: 0, oooHours: 0, overtimeHours: 0, totalUnits: 0, totalHours: 0 });
}

// ═══ DASHBOARD ═══════════════════════════════════════════════════════════════
function staffingLoadForDates(dateStrings, employeeList = employees) {
  const total = { capacityHours: 0, extraHours: 0, overtimeHours: 0 };
  for (const emp of employeeList) {
    const load = getEmployeeStaffingLoad(emp, dateStrings);
    total.capacityHours += load.capacityHours;
    total.extraHours += load.extraHours;
    total.overtimeHours += load.overtimeHours;
  }
  total.percentage = total.capacityHours > 0
    ? ((total.capacityHours + total.extraHours + total.overtimeHours) / total.capacityHours) * 100
    : (total.extraHours + total.overtimeHours > 0 ? Infinity : 0);
  return total;
}
function staffingActivityCountForDates(dateStrings, employeeList = employees) {
  return activities.filter(activity => {
    if (activityStatus(activity) !== 'confirmed' || !activityCountsTowardLoad(activity)) return false;
    if (!employeeList.some(emp => activityRelevantToEmployee(activity, emp) && dateStrings.some(date => {
      if (date < activity.startDate || date > activity.endDate) return false;
      const entry = getEntryObj(`${emp.id}_${date}`);
      const status = entry ? siFor(entry.status) : null;
      if (status && !statusEntryIsPlanned(entry) && (status.isAbsence || status.isOutOfOffice)) return false;
      return activityAssignmentInfo(activity, emp.id, date) !== null;
    }))) return false;
    return true;
  }).length;
}
function renderTeamStaffingChart(dateStrings, employeeList = employees) {
  if (!dateStrings.length || !employeeList.length) return '<div class="empty-note" style="padding:24px">No staffing data for this interval.</div>';
  const bucketSize = dateStrings.length > 93 ? 'month' : (dateStrings.length > 45 ? 'week' : 'day');
  const buckets = [];
  for (const date of dateStrings) {
    const key = bucketSize === 'month' ? date.slice(0, 7) : bucketSize === 'week' ? isoWeekStringFromDate(new Date(`${date}T00:00:00`)) : date;
    let bucket = buckets.find(item => item.key === key);
    if (!bucket) { bucket = { key, dates: [] }; buckets.push(bucket); }
    bucket.dates.push(date);
  }
  const points = buckets
    .map(bucket => ({ ...bucket, load: staffingLoadForDates(bucket.dates, employeeList), activityCount: staffingActivityCountForDates(bucket.dates, employeeList) }))
    .filter(point => point.load.capacityHours > 0 || point.load.extraHours > 0 || point.load.overtimeHours > 0);
  if (!points.length) return '<div class="empty-note" style="padding:24px">No working days with staffing data for this interval.</div>';
  const width = 760, height = 210, left = 42, right = 18, top = 18, bottom = 34;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const highestLoad = Math.max(100, ...points.map(point => Number.isFinite(point.load.percentage) ? point.load.percentage : 140));
  const maxValue = Math.max(120, Math.ceil((highestLoad * 1.1) / 20) * 20);
  const maxActivityCount = Math.max(1, ...points.map(point => point.activityCount));
  const maxActivityBarHeight = plotHeight * .85;
  const x = index => left + ((index + .5) * plotWidth / points.length);
  const y = value => top + (maxValue - Math.min(maxValue, Math.max(0, value))) * plotHeight / maxValue;
  const barWidth = Math.max(5, Math.min(28, (plotWidth / points.length) * .62));
  const activityBars = points.map((point, index) => {
    const barHeight = point.activityCount * maxActivityBarHeight / maxActivityCount;
    return `<rect x="${x(index) - barWidth / 2}" y="${height - bottom - barHeight}" width="${barWidth}" height="${barHeight}" rx="2" fill="#14b8a6" opacity=".32"><title>${esc(point.key)}: ${point.activityCount} ${point.activityCount === 1 ? 'activity' : 'activities'}</title></rect>`;
  }).join('');
  const activityLabels = points.map((point, index) => {
    if (!point.activityCount) return '';
    const barHeight = point.activityCount * maxActivityBarHeight / maxActivityCount;
    const barTop = height - bottom - barHeight;
    const labelY = barHeight >= 20 ? barTop + 14 : barTop - 4;
    return `<text x="${x(index)}" y="${labelY}" text-anchor="middle" font-size="10" font-weight="700" fill="#0f766e">${point.activityCount}</text>`;
  }).join('');
  const line = points.map((point, index) => `${x(index)},${y(Number.isFinite(point.load.percentage) ? point.load.percentage : maxValue)}`).join(' ');
  const gridValue = value => `<line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}" stroke="currentColor" opacity=".12"/><text x="${left - 7}" y="${y(value) + 4}" text-anchor="end" font-size="10" fill="currentColor" opacity=".65">${value}%</text>`;
  const labels = points.map((point, index) => {
    const date = new Date(`${point.dates[0]}T00:00:00`);
    const label = bucketSize === 'month' ? date.toLocaleDateString('en-US', { month: 'short' }) : bucketSize === 'week' ? `W${isoWeek(date)}` : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `<text x="${x(index)}" y="${height - 12}" text-anchor="middle" font-size="9" fill="currentColor" opacity=".7">${esc(label)}</text>`;
  }).join('');
  const markers = points.map((point, index) => {
    const value = Number.isFinite(point.load.percentage) ? point.load.percentage : maxValue;
    const overtime = point.load.overtimeHours > 0;
    return `<circle cx="${x(index)}" cy="${y(value)}" r="${overtime ? 4 : 3}" fill="${overtime ? '#c2410c' : 'var(--accent-blue)'}"><title>${esc(point.key)}: ${Number.isFinite(point.load.percentage) ? `${formatHoursNumber(point.load.percentage)}% staffing load` : 'Overloaded'} · ${point.activityCount} ${point.activityCount === 1 ? 'activity' : 'activities'}${overtime ? ` · ${formatHoursNumber(point.load.overtimeHours)}h overtime` : ''}</title></circle>`;
  }).join('');
  return `<div style="overflow:auto"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Team staffing load and activity count over selected interval" style="width:100%;min-width:520px;height:210px;color:var(--muted);display:block"><text x="${left}" y="11" font-size="10" fill="currentColor">Staffing load</text><rect x="${left + 78}" y="3" width="9" height="9" rx="2" fill="#14b8a6" opacity=".55"/><text x="${left + 92}" y="11" font-size="10" fill="currentColor">Activities (max ${maxActivityCount})</text>${activityBars}${gridValue(100)}${gridValue(appSettings.highMax)}<polyline points="${line}" fill="none" stroke="var(--accent-blue)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${markers}${activityLabels}${labels}</svg></div>`;
}
function dashboardAvailabilityForEmployee(employee, date) {
  const entry = getEntryObj(`${employee.id}_${date}`);
  const status = entry ? siFor(entry.status) : null;
  const statusUnavailable = Boolean(status && !statusEntryIsPlanned(entry) && entry.durationType !== 'time' && (status.isAbsence || status.isOutOfOffice));
  const activity = statusUnavailable ? null : unavailableActivityFor(employee.id, date);
  const explicit = cellUnavailable(employee.id, date);
  return { entry, status, statusUnavailable, activity, explicit, unavailable: statusUnavailable || Boolean(activity) || Boolean(explicit) };
}
function renderDashboard() {
  const today = todayStr();
  const dashboardScope = /^(department|section)::([\s\S]+)$/.exec(dashboardScopeFilter);
  const dashboardEmployees = employees.filter(emp => !dashboardScope || (dashboardScope[1] === 'department'
    ? String(emp.department || (employeeSection(emp) ? 'Independent sections' : '')).trim() === dashboardScope[2]
    : employeeSection(emp) === dashboardScope[2]));
  const dashboardEmployeeIds = new Set(dashboardEmployees.map(emp => emp.id));
  const departmentOptions = [...new Set(employees.map(emp => String(emp.department || (employeeSection(emp) ? 'Independent sections' : '')).trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
  const sectionOptions = [...new Set(employees.map(employeeSection).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
  const cardStatuses = statuses.filter(s => s.key !== 'at_work').slice(0, 3);
  const counts = {};
  statuses.forEach(s => { counts[s.key] = 0; });
  let availableToday = 0;
  let oooToday = 0;
  let absentToday = 0;
  const unavailableTodayPeople = [];
  for (const emp of dashboardEmployees) {
    const availability = dashboardAvailabilityForEmployee(emp, today);
    const { entry, status, statusUnavailable } = availability;
    if (entry && counts[entry.status] !== undefined) counts[entry.status]++;
    const effectiveUnavailableActivity = availability.activity;
    const explicitUnavailable = availability.explicit;
    const isPartial = entry?.durationType === 'time';
    const partialHours = isPartial && entry?.time ? (timeRangeHours(entry.time) ?? 0) : 0;
    if (!statusUnavailable && !effectiveUnavailableActivity && !explicitUnavailable) {
      availableToday++;
    }
    if (statusUnavailable) {
      unavailableTodayPeople.push({ name: emp.name, status: isPartial ? `${status.label} (${partialHours}h)` : status.label });
    } else if (effectiveUnavailableActivity) {
      const assignment = activityAssignment(`${emp.id}_${today}_${effectiveUnavailableActivity.id}`);
      const workCode = (appSettings.workCodes || []).find(code => code.id === assignment.workCodeId);
      unavailableTodayPeople.push({ name: emp.name, status: `${workCode?.name || 'Activity'} · ${effectiveUnavailableActivity.name}` });
    } else if (explicitUnavailable) {
      unavailableTodayPeople.push({ name: emp.name, status: explicitUnavailable.reason ? `Unavailable · ${explicitUnavailable.reason}` : 'Unavailable' });
    }
    if ((statusUnavailable && status.isOutOfOffice) || (!statusUnavailable && effectiveUnavailableActivity)) oooToday++;
    if (statusUnavailable && status.isAbsence) {
      absentToday++;
    }
  }
  const unavailableTodayInline = unavailableTodayPeople.length
    ? `Unavailable today: ${unavailableTodayPeople.map(item => `${item.name} (${item.status})`).join(', ')}`
    : 'Everyone is available today.';

  const trendDays = [];
  for (let i = 0; i < 14; i++) { const d = new Date(); d.setDate(d.getDate() + i); trendDays.push(d); }
  const totalEmployees = dashboardEmployees.length;
  const trendData = trendDays.map(d => {
    const ds = fmt(d), dayCounts = {};
    let assignmentUnavailable = 0;
    let partialAbsenceHours = 0;
    let unavailableStatusCount = 0;
    let unavailablePeople = 0;
    statuses.forEach(s => { dayCounts[s.key] = 0; });
    for (const emp of dashboardEmployees) {
      const availability = dashboardAvailabilityForEmployee(emp, ds);
      const { entry, status, explicit: explicitUnavailable, statusUnavailable: statusAffectsAvailability, activity: activityUnavailable } = availability;
      if (status && !statusEntryIsPlanned(entry) && dayCounts[entry.status] !== undefined) dayCounts[entry.status]++;
      if (statusAffectsAvailability || explicitUnavailable) unavailableStatusCount++;
      else if (activityUnavailable) assignmentUnavailable++;
      if (statusAffectsAvailability || explicitUnavailable || activityUnavailable) unavailablePeople++;
      if (entry?.durationType === 'time' && status?.isAbsence && !statusEntryIsPlanned(entry)) {
        partialAbsenceHours += timeRangeHours(entry.time) ?? 0;
      }
    }
    const unavailable = unavailablePeople;
    const available = Math.max(0, totalEmployees - unavailable);
    return {
      date: d,
      ds,
      counts: dayCounts,
      total: Object.values(dayCounts).reduce((a, b) => a + b, 0),
      available,
      unavailable,
      partialAbsenceHours,
      assignmentUnavailable,
    };
  });
  const trendMax = Math.max(1, totalEmployees);

  const upcoming = [];
  const upcomingKeys = new Set();
  for (const [key, raw] of Object.entries(entriesMap)) {
    const idx = key.indexOf('_');
    const empId = +key.slice(0, idx), date = key.slice(idx + 1);
    if (date <= today) continue;
    const emp = empById(empId);
    if (!emp || !dashboardEmployeeIds.has(emp.id)) continue;
    const availability = dashboardAvailabilityForEmployee(emp, date);
    const { entry, activity: unavailableActivity } = availability;
    if (!entry) continue;
    const status = siFor(entry.status);
    const statusUnavailable = status && !statusEntryIsPlanned(entry) && (status.isAbsence || status.isOutOfOffice);
    const effectiveUnavailableActivity = statusUnavailable ? null : unavailableActivity;
    if (entry.status === 'at_work' && !effectiveUnavailableActivity) continue;
    if (entry.status !== 'at_work' && !statusUnavailable && !effectiveUnavailableActivity) continue;
    const activityAssignmentInfo = effectiveUnavailableActivity ? activityAssignment(`${emp.id}_${date}_${effectiveUnavailableActivity.id}`) : null;
    const workCode = activityAssignmentInfo && (appSettings.workCodes || []).find(code => code.id === activityAssignmentInfo.workCodeId);
    const destination = status && entry.status !== 'at_work'
      ? status.label
      : effectiveUnavailableActivity
        ? [effectiveUnavailableActivity.name, workCode?.name].filter(Boolean).join(' · ')
        : friendlyStatusLabel(entry.status);
    const note = cellNotesMap[`${emp.id}_${date}`] || '';
    upcoming.push({ emp, date, entry, destination, reason: note });
    upcomingKeys.add(`${emp.id}_${date}`);
  }
  for (const key of Object.keys(activityShiftsMap)) {
    const match = /^(\d+)_([\d-]+)_(\d+)$/.exec(key);
    if (!match) continue;
    const emp = empById(Number(match[1]));
    const date = match[2];
    const itemKey = `${match[1]}_${date}`;
    if (date <= today || !emp || !dashboardEmployeeIds.has(emp.id) || upcomingKeys.has(itemKey)) continue;
    const availability = dashboardAvailabilityForEmployee(emp, date);
    const { entry, activity: unavailableActivity } = availability;
    if (availability.statusUnavailable) continue;
    if (!unavailableActivity || Number(match[3]) !== Number(unavailableActivity.id)) continue;
    const assignment = activityAssignment(key);
    const workCode = (appSettings.workCodes || []).find(code => code.id === assignment.workCodeId);
    upcoming.push({
      emp,
      date,
      entry: getEntryObj(itemKey) || { status: 'at_work' },
      destination: [unavailableActivity.name, workCode?.name].filter(Boolean).join(' · '),
      reason: cellNotesMap[itemKey] || '',
    });
    upcomingKeys.add(itemKey);
  }
  upcoming.sort((a, b) => a.date.localeCompare(b.date) || a.emp.name.localeCompare(b.emp.name));

  const rosterGroups = deptGroups(dashboardEmployees, false);
  const rosterMemberCount = rosterGroups.reduce((total, group) => total + group.emps.length, 0);
  const rosterDepartmentCount = new Set(rosterGroups.map(group => group.dept)).size;
  const statusBadge = key => {
    const st = siFor(key);
    const label = st ? st.label : friendlyStatusLabel(key);
    const color = st ? st.color : '#22c55e';
    return `<span class="badge-status" style="${statusStyle(color)}">${esc(label)}</span>`;
  };
  const rosterDisplayGroups = dashboardRosterSort === 'status'
    ? [...new Set(rosterGroups.flatMap(group => group.emps.map(emp => getEntryObj(`${emp.id}_${today}`)?.status ?? 'at_work')))]
      .sort((left, right) => {
        const leftIndex = statuses.findIndex(status => status.key === left);
        const rightIndex = statuses.findIndex(status => status.key === right);
        return (leftIndex < 0 ? Number.MAX_SAFE_INTEGER : leftIndex) - (rightIndex < 0 ? Number.MAX_SAFE_INTEGER : rightIndex) || String(left).localeCompare(String(right));
      })
      .map(status => ({
        dept: '',
        subdept: '',
        status,
        emps: rosterGroups.flatMap(group => group.emps).filter(emp => (getEntryObj(`${emp.id}_${today}`)?.status ?? 'at_work') === status)
          .sort((left, right) => left.name.localeCompare(right.name, 'nb')),
      }))
    : rosterGroups;
  const wlRange = workloadRange();
  const workloadDates = datesInRange(new Date(`${wlRange.start}T00:00:00`), new Date(`${wlRange.end}T00:00:00`));
  const workloadRows = dashboardEmployees.map(emp => ({ emp, ...getEmployeeWorkload(emp, workloadDates), staffing: getEmployeeStaffingLoad(emp, workloadDates) }))
    .sort((a, b) => b.totalUnits - a.totalUnits || b.totalHoursActual - a.totalHoursActual || a.emp.name.localeCompare(b.emp.name, 'nb'));
  const scopedWorkloadTotals = teamWorkloadForDates(workloadDates, dashboardEmployees);
  const workloadTeamTotals = workloadRows.reduce((total, row) => {
    total.statusUnits += row.statusUnits;
    total.statusHours += row.statusHoursActual;
    total.activityUnits += row.activityUnits;
    total.activityHours += row.activityHoursActual;
    total.absenceUnits += row.absenceUnits;
    total.absenceHours += row.absenceHoursActual;
    total.oooUnits += row.oooUnits;
    total.oooHours += row.oooHours;
    total.overtimeHours += row.overtimeHours;
    total.totalUnits += row.totalUnits;
    total.totalHours += row.totalHoursActual;
    return total;
  }, { ...scopedWorkloadTotals });
  const workloadTeamStaffing = workloadRows.reduce((total, row) => {
    const load = row.staffing;
    total.capacityHours += load.capacityHours;
    total.extraHours += load.extraHours;
    total.overtimeHours += load.overtimeHours;
    return total;
  }, { capacityHours: 0, extraHours: 0, overtimeHours: 0 });
  workloadTeamStaffing.percentage = workloadTeamStaffing.capacityHours > 0
    ? ((workloadTeamStaffing.capacityHours + workloadTeamStaffing.extraHours + workloadTeamStaffing.overtimeHours) / workloadTeamStaffing.capacityHours) * 100
    : (workloadTeamStaffing.extraHours + workloadTeamStaffing.overtimeHours > 0 ? Infinity : 0);
  workloadTeamStaffing.overloaded = workloadTeamStaffing.overtimeHours > 0 || workloadTeamStaffing.percentage > appSettings.highMax;
  workloadTeamStaffing.label = workloadTeamStaffing.overloaded ? 'Overloaded' : workloadTeamStaffing.percentage <= appSettings.lightMax ? 'Light' : workloadTeamStaffing.percentage <= appSettings.normalMax ? 'Normal' : 'High';

  const yearlyWorkload = [];
  for (let month = 0; month < 12; month++) {
    const start = new Date(wlRange.anchorYear, month, 1);
    const end = new Date(wlRange.anchorYear, month + 1, 0);
    const dates = datesInRange(start, end);
    const totals = teamWorkloadForDates(dates, dashboardEmployees);
    yearlyWorkload.push({
      month,
      label: start.toLocaleDateString('en-US', { month: 'short' }),
      totalUnits: totals.totalUnits,
      totalHours: totals.totalHours,
      statusUnits: totals.statusUnits,
      statusHours: totals.statusHours,
      activityUnits: totals.activityUnits,
      activityHours: totals.activityHours,
      overtimeHours: totals.overtimeHours,
      absenceUnits: totals.absenceUnits,
      absenceHours: totals.absenceHours,
    });
  }
  const yearMaxUnits = Math.max(1, ...yearlyWorkload.map(m => m.totalUnits));
  const yearMaxHours = Math.max(1, ...yearlyWorkload.map(m => m.totalHours));

  const workloadOverview = workloadRows.length
    ? workloadRows.map(row => {
        return `
          <div class="absence-row" style="padding:10px 0;">
            <div style="min-width:0;flex:1;margin-right:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="font-size:13.5px;font-weight:500">${esc(row.emp.name)}</div>
                <div style="font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums">${Number.isFinite(row.staffing.percentage) ? `${formatHoursNumber(row.staffing.percentage)}%` : 'Overloaded'} · ${row.staffing.label}</div>
              </div>
              <div class="muted text-sm">${esc(row.emp.role)} · ${esc(row.emp.department)}</div>
              <div class="muted text-sm" style="margin-top:6px;display:flex;gap:10px;flex-wrap:wrap">
                <span>Status: ${formatLoadMeasure(row.statusUnits, row.statusHoursActual)}</span>
                <span>Activities: ${formatLoadMeasure(row.activityUnits, row.activityHoursActual)}</span>
                <span>Extra shift hours: ${formatHoursNumber(row.staffing.extraHours)} h</span>
                <span>Overtime: ${formatHoursNumber(row.overtimeHours)} h</span>
                <span>Absence: ${formatLoadMeasure(row.absenceUnits, row.absenceHoursActual)}</span>
              </div>
            </div>
          </div>`;
      }).join('')
    : '<div class="empty-note" style="height:200px;display:flex;align-items:center;justify-content:center">No personnel yet.</div>';

  document.getElementById('content').innerHTML = `
    <div class="mb-6">
      <div class="page-title">Dashboard</div>
      <div class="dashboard-scope-control"><div class="page-sub">Staffing overview for today and upcoming absences.</div><label>Show stats for <select class="plain-select" onchange="setDashboardScopeFilter(this.value)" aria-label="Dashboard department or section"><option value="" ${dashboardScopeFilter === '' ? 'selected' : ''}>All personnel</option>${departmentOptions.length ? `<optgroup label="Departments">${departmentOptions.map(value => `<option value="${esc(scheduleScopeValue('department', value))}" ${dashboardScopeFilter === scheduleScopeValue('department', value) ? 'selected' : ''}>${esc(value)}</option>`).join('')}</optgroup>` : ''}${sectionOptions.length ? `<optgroup label="Sections">${sectionOptions.map(value => `<option value="${esc(scheduleScopeValue('section', value))}" ${dashboardScopeFilter === scheduleScopeValue('section', value) ? 'selected' : ''}>${esc(value)}</option>`).join('')}</optgroup>` : ''}</select></label></div>
      <div class="muted text-sm" style="margin-top:6px">Today: <b style="color:var(--text)">${fmtMed(today)}</b></div>
    </div>
    <div class="dash-grid-4 mb-6">
      <div class="card">
        <div class="card-title-muted">Available</div>
        <div class="card-value" style="margin-top:6px">${availableToday} / ${dashboardEmployees.length}</div>
        <div class="muted text-sm" style="margin-top:6px">${esc(unavailableTodayInline)}</div>
      </div>
      <div class="card">
        <div class="card-title-muted">Total employed</div>
        <div class="card-value" style="margin-top:6px">${dashboardEmployees.length}</div>
      </div>
      <div class="card">
        <div class="card-title-muted">Out of office</div>
        <div class="card-value" style="margin-top:6px">${oooToday}</div>
      </div>
      <div class="card">
        <div class="card-title-muted">Absent</div>
        <div class="card-value" style="margin-top:6px">${absentToday}</div>
      </div>
      ${cardStatuses.map(st => `
        <div class="card">
          <div class="flex items-center justify-between">
            <div class="card-title-muted">${esc(st.label)}</div>
            <span class="badge-status" style="${statusStyle(st.color)};padding:1px 7px;font-size:11px;border-radius:6px">${esc(st.abbr)}</span>
          </div>
          <div class="card-value" style="margin-top:6px">${counts[st.key] || 0}</div>
        </div>`).join('')}
      ${cardStatuses.length === 0 ? '<div class="card"><div class="card-title-muted">Statuses</div><div class="muted text-sm" style="margin-top:8px">No daily statuses configured.</div></div>' : ''}
    </div>
    <div class="card mb-6" style="padding:20px 18px 12px;">
      <div class="flex items-center justify-between mb-3" style="gap:12px;flex-wrap:wrap;">
        <div class="card-title" style="font-size:15px;margin:0;">14-day availability (from today)</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:var(--muted);">
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:10px;height:10px;border-radius:50%;display:inline-block;background:#22c55e"></span>Available</span>
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:10px;height:10px;border-radius:50%;display:inline-block;background:#ef4444"></span>OOO</span>
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:10px;height:10px;border-radius:50%;display:inline-block;background:#f59e0b"></span>Absent</span>
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:10px;height:10px;border-radius:50%;display:inline-block;background:#0ea5e9"></span>Assigned elsewhere</span>
        </div>
      </div>
      ${dashboardEmployees.length === 0
        ? '<div class="empty-note" style="height:240px;display:flex;align-items:center;justify-content:center">No personnel yet.</div>'
        : `<div class="trend-wrap" style="height:240px;">${trendData.map(t => {
            const segs = [];
            if (t.available > 0) segs.push(`<div class="trend-seg" style="height:${(t.available / trendMax) * 100}%;background:#22c55e"></div>`);
            const unavailableStatuses = statuses.filter(s => s.isAbsence || s.isOutOfOffice);
            unavailableStatuses.forEach(s => {
              const c = t.counts[s.key] || 0;
              if (c > 0) segs.push(`<div class="trend-seg" style="height:${(c / trendMax) * 100}%;background:${s.color}"></div>`);
            });
            if (t.assignmentUnavailable > 0) segs.push(`<div class="trend-seg" style="height:${(t.assignmentUnavailable / trendMax) * 100}%;background:#0ea5e9"></div>`);
            const tipLines = [
              `<div><span class="dot" style="width:7px;height:7px;border-radius:50%;display:inline-block;background:#22c55e;margin-right:4px"></span>Available: <b>${t.available} ${t.available === 1 ? 'person' : 'persons'}</b></div>`
            ];
            unavailableStatuses.filter(s => (t.counts[s.key] || 0) > 0).forEach(s => {
              tipLines.push(`<div><span class="dot" style="width:7px;height:7px;border-radius:50%;display:inline-block;background:${s.color};margin-right:4px"></span>${esc(s.label)}: <b>${t.counts[s.key]}</b></div>`);
            });
            if (t.partialAbsenceHours > 0) tipLines.push(`<div><span class="dot" style="width:7px;height:7px;border-radius:50%;display:inline-block;background:#f59e0b;margin-right:4px"></span>Partial absence: <b>${t.partialAbsenceHours.toFixed(1)}h</b></div>`);
            if (t.assignmentUnavailable > 0) tipLines.push(`<div><span class="dot" style="width:7px;height:7px;border-radius:50%;display:inline-block;background:#0ea5e9;margin-right:4px"></span>Assigned elsewhere: <b>${t.assignmentUnavailable}</b></div>`);
            const tip = tipLines.join('') || '<div class="muted">No status entries</div>';
            const isTodayCol = t.ds === today;
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:stretch;min-width:0;height:240px;${isTodayCol ? 'background:color-mix(in srgb, var(--accent-blue) 8%, transparent);border:1px solid color-mix(in srgb, var(--accent-blue) 45%, transparent);border-radius:6px;padding:2px 2px 0;' : ''}">
              <div class="trend-col">${segs.join('')}<div class="trend-tip"><b>${t.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</b>${tip}</div></div>
              <div class="trend-x" style="${isTodayCol ? 'color:var(--accent-blue);font-weight:700;' : ''}">${isTodayCol ? 'Today' : t.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
            </div>`;
          }).join('')}</div>`}
    </div>
    <div class="card dashboard-roster-card mb-6">
      <div class="flex items-center justify-between dashboard-roster-heading">
        <div><div class="card-title" style="font-size:15px">Personnel by department</div><div class="muted text-sm" style="margin-top:4px">Today’s status, grouped by department and section.</div></div>
        <label class="roster-sort-control">Sort by <select class="plain-select" onchange="setDashboardRosterSort(this.value)" aria-label="Sort personnel by"><option value="department" ${dashboardRosterSort === 'department' ? 'selected' : ''}>Department / section</option><option value="status" ${dashboardRosterSort === 'status' ? 'selected' : ''}>Absence code</option></select></label>
        <div class="roster-summary" aria-label="Personnel summary">
          <div><strong>${rosterMemberCount}</strong><span>People shown</span></div>
          <div><strong>${rosterDepartmentCount}</strong><span>Departments</span></div>
          <div><strong>${rosterDisplayGroups.length}</strong><span>${dashboardRosterSort === 'status' ? 'Status codes' : 'Sections / groups'}</span></div>
        </div>
      </div>
      ${rosterDisplayGroups.length ? `<div class="roster-table-wrap"><table class="roster-table"><thead><tr><th>Person</th><th>Role</th><th>Department</th><th>Section</th><th>Today</th></tr></thead><tbody>${rosterDisplayGroups.map(group => `
        <tr class="roster-table-group"><th colspan="5">${group.status ? `<span>${statusBadge(group.status)}</span>` : `<span>${esc(group.dept)}</span><span>${esc(group.subdept || 'General')}</span>`}<small>${group.emps.length} member${group.emps.length !== 1 ? 's' : ''}</small></th></tr>
        ${group.emps.map(emp => {
          const entry = getEntryObj(`${emp.id}_${today}`);
          const key = entry?.status ?? 'at_work';
          return `<tr><td class="roster-person-name">${esc(emp.name)}</td><td>${esc(emp.role || '—')}</td><td>${esc(emp.department || '—')}</td><td>${esc(employeeHierarchyLeaf(emp) || '—')}</td><td>${statusBadge(key)}</td></tr>`;
        }).join('')}`).join('')}</tbody></table></div>` : '<div class="empty-note" style="padding:24px">No personnel yet.</div>'}
    </div>
    <div class="dash-grid-main mb-6">
      <div class="card">
        <div class="card-title mb-4" style="font-size:15px">Upcoming Absences</div>
        ${upcoming.length
          ? `<div class="roster-table-wrap upcoming-absence-wrap"><table class="roster-table upcoming-absence-table"><thead><tr><th>Date</th><th>Name</th><th>Role</th><th>Reason</th></tr></thead><tbody>${upcoming.map(item => `<tr><td>${fmtMed(item.date)}</td><td class="roster-person-name">${esc(item.emp.name)}</td><td>${esc(item.emp.role || '—')}</td><td>${esc([item.destination, item.reason].filter(Boolean).join(' · ') || '—')}</td></tr>`).join('')}</tbody></table></div>`
          : '<div class="empty-note" style="height:120px;display:flex;align-items:center;justify-content:center">No upcoming absences scheduled.</div>'}
      </div>
      <div class="card">
        <div class="flex items-center justify-between" style="gap:8px;flex-wrap:wrap">
          <div>
            <div class="card-title" style="font-size:15px">Staffing Load</div>
            <div class="muted text-sm" style="margin-top:4px;">Period: ${wlRange.subtitle}</div>
          </div>
          <div class="year-nav" style="gap:8px">
            <select class="plain-select" onchange="setWorkloadPeriod(this.value)" aria-label="Workload period">
              <option value="year" ${workloadPeriod === 'year' ? 'selected' : ''}>Full year</option>
              <option value="month" ${workloadPeriod === 'month' ? 'selected' : ''}>Month</option>
              <option value="week" ${workloadPeriod === 'week' ? 'selected' : ''}>Week</option>
            </select>
            <button class="btn btn-icon" onclick="shiftWorkloadPeriod(-1)" aria-label="Previous workload period">${svgIcon('chevronLeft')}</button>
            <span class="year-label" style="min-width:120px">${esc(wlRange.label)}</span>
            <button class="btn btn-icon" onclick="shiftWorkloadPeriod(1)" aria-label="Next workload period">${svgIcon('chevronRight')}</button>
          </div>
        </div>
        <div class="muted text-sm" style="margin-top:8px;display:flex;gap:10px;flex-wrap:wrap">
          <span><b style="color:var(--text)">${workloadTeamTotals.totalUnits}</b> full units/days</span>
          <span><b style="color:var(--text)">${formatHoursNumber(workloadTeamTotals.totalHours)} h</b> timed work</span>
          <span>Overtime: <b style="color:#c2410c">${formatHoursNumber(workloadTeamTotals.overtimeHours)} h</b></span>
          <span>Absence: ${formatLoadMeasure(workloadTeamTotals.absenceUnits, workloadTeamTotals.absenceHours)}</span>
          <span>Staffing load: <b style="color:var(--text)">${Number.isFinite(workloadTeamStaffing.percentage) ? `${formatHoursNumber(workloadTeamStaffing.percentage)}%` : 'Overloaded'}</b> · ${workloadTeamStaffing.label}</span>
        </div>
        <div style="margin-top:12px;border-top:1px solid var(--border);padding-top:8px">${renderTeamStaffingChart(workloadDates, dashboardEmployees)}</div>
        <div style="display:flex;flex-direction:column;gap:0;margin-top:12px;max-height:300px;overflow:auto;padding-right:6px">${workloadOverview}</div>
        <div style="border-top:1px solid var(--border);margin-top:10px;padding-top:10px">
          <div class="flex items-center justify-between" style="gap:8px;flex-wrap:wrap">
            <div class="card-title" style="font-size:13px">Yearly load distribution (${wlRange.anchorYear})</div>
          </div>
          <div class="muted text-sm" style="margin-top:8px">Full units/days</div>
          <div class="trend-wrap" style="height:160px;margin-top:8px;gap:5px">
            ${yearlyWorkload.map(m => `
              <div style="flex:1;display:flex;flex-direction:column;align-items:stretch;min-width:0;height:160px">
                <div class="trend-col">
                  <div class="trend-seg" style="height:${m.totalUnits > 0 ? Math.max(2, (m.totalUnits / yearMaxUnits) * 100) : 0}%;background:#0ea5e9;opacity:.92;border-radius:3px 3px 0 0"></div>
                  <div class="trend-tip"><b>${m.label} ${wlRange.anchorYear}</b><div>Total: <b>${m.totalUnits} units</b></div><div>Status: <b>${m.statusUnits}</b></div><div>Activities: <b>${m.activityUnits}</b></div><div>Absence: <b>${m.absenceUnits}</b></div></div>
                </div>
                <div class="trend-x">${m.label}</div>
              </div>
            `).join('')}
          </div>
          <div class="muted text-sm" style="margin-top:12px">Timed hours</div>
          <div class="trend-wrap" style="height:160px;margin-top:8px;gap:5px">
            ${yearlyWorkload.map(m => `
              <div style="flex:1;display:flex;flex-direction:column;align-items:stretch;min-width:0;height:160px">
                <div class="trend-col">
                  <div class="trend-seg" style="height:${m.totalHours > 0 ? Math.max(2, (m.totalHours / yearMaxHours) * 100) : 0}%;background:#f59e0b;opacity:.92;border-radius:3px 3px 0 0"></div>
                  <div class="trend-tip"><b>${m.label} ${wlRange.anchorYear}</b><div>Total: <b>${formatHoursNumber(m.totalHours)} h</b></div><div>Status: <b>${formatHoursNumber(m.statusHours)} h</b></div><div>Activities: <b>${formatHoursNumber(m.activityHours)} h</b></div><div>Overtime: <b>${formatHoursNumber(m.overtimeHours)} h</b></div><div>Absence: <b>${formatHoursNumber(m.absenceHours)} h</b></div></div>
                </div>
                <div class="trend-x">${m.label}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
    </div>`;
}

// ═══ SUMMARY ═════════════════════════════════════════════════════════════════
function summaryRange() {
  if (summaryPeriod === 'month') {
    const [yearStr, monthStr] = String(summaryMonthValue || '').split('-');
    const year = +yearStr || summaryYear;
    const month = +monthStr || 1;
    const start = fmt(new Date(year, month - 1, 1));
    const end = fmt(new Date(year, month, 0));
    return {
      start,
      end,
      label: new Date(`${start}T00:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      subtitle: `${fmtShort(start)} – ${fmtShort(end)}`,
    };
  }
  if (summaryPeriod === 'week') {
    const weekStart = isoWeekStartDate(summaryWeekValue) || isoWeekStartDate(isoWeekStringFromDate(new Date()));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const start = fmt(weekStart);
    const end = fmt(weekEnd);
    const info = isoWeekInfo(weekStart);
    return {
      start,
      end,
      label: `Week ${info.week}, ${info.year}`,
      subtitle: `${fmtShort(start)} – ${fmtShort(end)}`,
    };
  }
  const start = `${summaryYear}-01-01`;
  const end = `${summaryYear}-12-31`;
  return {
    start,
    end,
    label: String(summaryYear),
    subtitle: `${summaryYear} full year`,
  };
}
function shiftSummaryPeriod(step) {
  if (summaryPeriod === 'month') {
    const [yearStr, monthStr] = String(summaryMonthValue || '').split('-');
    const base = new Date((+yearStr || summaryYear), ((+monthStr || 1) - 1), 1);
    base.setMonth(base.getMonth() + step);
    summaryMonthValue = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}`;
    summaryYear = base.getFullYear();
  } else if (summaryPeriod === 'week') {
    const base = isoWeekStartDate(summaryWeekValue) || new Date();
    base.setDate(base.getDate() + (step * 7));
    summaryWeekValue = isoWeekStringFromDate(base);
    summaryYear = isoWeekInfo(base).year;
  } else {
    summaryYear += step;
    summaryMonthValue = `${summaryYear}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    summaryWeekValue = isoWeekStringFromDate(new Date(summaryYear, 0, 4));
  }
  renderSummary();
}
function setSummaryPeriod(period) {
  const next = period === 'month' || period === 'week' ? period : 'year';
  summaryPeriod = next;
  if (summaryPeriod === 'month' && !/^\d{4}-\d{2}$/.test(String(summaryMonthValue || ''))) {
    summaryMonthValue = `${summaryYear}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  }
  if (summaryPeriod === 'week' && !/^\d{4}-W\d{2}$/.test(String(summaryWeekValue || ''))) {
    summaryWeekValue = isoWeekStringFromDate(new Date());
  }
  renderSummary();
}
function setSummaryMonth(value) {
  if (!/^\d{4}-\d{2}$/.test(String(value || ''))) return;
  summaryMonthValue = value;
  summaryYear = +value.slice(0, 4);
  renderSummary();
}
function setSummaryWeek(value) {
  if (!/^\d{4}-W\d{2}$/.test(String(value || ''))) return;
  summaryWeekValue = value;
  const start = isoWeekStartDate(value);
  if (start) summaryYear = isoWeekInfo(start).year;
  renderSummary();
}
function computeSummaryRows(startDate, endDate) {
  const rows = employees.map(emp => ({ emp, counts: {}, statusMeasures: {}, workCodeMeasures: {}, overtimeHours: 0 }));
  const rowByEmp = new Map(rows.map(r => [r.emp.id, r]));

  for (const [key, raw] of Object.entries(entriesMap)) {
    const idx = key.indexOf('_');
    const empId = +key.slice(0, idx), date = key.slice(idx + 1);
    if (date < startDate || date > endDate) continue;
    const row = rowByEmp.get(empId);
    if (!row) continue;
    const entry = getEntryObj(key);
    if (!entry) continue;
    const status = siFor(entry.status);
    if (!entryCountsTowardLoad(entry, status, date)) continue;
    row.counts[entry.status] = (row.counts[entry.status] || 0) + 1;
    if (entryCountsTowardLoad(entry, status, date)) {
      row.statusMeasures[entry.status] = addLoadMeasure(row.statusMeasures[entry.status], statusLoadMeasure(entry));
    }
  }

  for (const [key, shift] of Object.entries(activityShiftsMap)) {
    const parts = key.split('_');
    if (parts.length !== 3) continue;
    const [empIdStr, date, actIdStr] = parts;
    if (date < startDate || date > endDate) continue;
    const empId = +empIdStr;
    const row = rowByEmp.get(empId);
    const act = activities.find(a => a.id === +actIdStr);
    if (!row || !act) continue;

    const measure = activityAdministrativeMeasure(act, empId, date);
    if (!measure.units && !measure.hours) continue;
    const assignment = activityAssignment(key);
    if (assignment.workCodeId) row.workCodeMeasures[assignment.workCodeId] = addLoadMeasure(row.workCodeMeasures[assignment.workCodeId], measure);
  }
  for (const [key, overtime] of Object.entries(overtimeMap)) {
    const separator = key.indexOf('_');
    const empId = +key.slice(0, separator), date = key.slice(separator + 1);
    if (date < startDate || date > endDate) continue;
    const row = rowByEmp.get(empId);
    if (row) row.overtimeHours += Number(overtime.hours) || 0;
  }
  return rows;
}
function defaultSummaryColumns() {
  return { configured: false, statusKeys: [], showAbsence: true, showOoo: true, workCodeIds: (appSettings.workCodes || []).map(code => code.id) };
}
function effectiveSummaryColumns() {
  const saved = normalizeSummaryColumns(appSettings.summaryColumns);
  if (!saved) return defaultSummaryColumns();
  const statusKeys = new Set(statuses.map(status => status.key));
  const workCodeIds = new Set((appSettings.workCodes || []).map(code => code.id));
  return {
    ...saved,
    statusKeys: saved.statusKeys.filter(key => statusKeys.has(key)),
    workCodeIds: saved.workCodeIds.filter(id => workCodeIds.has(id)),
  };
}
function renderSummaryColumnsModal() {
  let modal = document.getElementById('summary-columns-modal');
  if (!modal) {
    document.body.insertAdjacentHTML('beforeend', '<div class="modal-bg" id="summary-columns-modal"><div class="modal" style="width:560px" id="summary-columns-modal-content"></div></div>');
    modal = document.getElementById('summary-columns-modal');
  }
  const draft = summaryColumnsDraft || { ...defaultSummaryColumns(), configured: true };
  const statusSet = new Set(draft.statusKeys || []);
  const workCodeSet = new Set(draft.workCodeIds || []);
  document.getElementById('summary-columns-modal-content').innerHTML = `
    <h3>Summary columns</h3>
    <p class="modal-desc">Choose the optional columns shown between Employee and Total. Full units and timed hours remain separate.</p>
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:7px">Daily statuses</div>
    <div class="form-row-2" style="margin-bottom:16px">
      ${statuses.map(status => `<label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="checkbox" data-id="${esc(status.key)}" onchange="setSummaryColumnDraft('status',this.dataset.id,this.checked)" ${statusSet.has(status.key) ? 'checked' : ''}><span class="dot" style="background:${status.color}"></span>${esc(status.label)}</label>`).join('') || '<span class="muted text-sm">No daily statuses configured.</span>'}
    </div>
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:7px">Aggregates</div>
    <div style="display:flex;gap:18px;flex-wrap:wrap;margin-bottom:16px">
      <label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="checkbox" onchange="setSummaryColumnDraft('absence','',this.checked)" ${draft.showAbsence ? 'checked' : ''}>Absence</label>
      <label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="checkbox" onchange="setSummaryColumnDraft('ooo','',this.checked)" ${draft.showOoo ? 'checked' : ''}>Out of office</label>
    </div>
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:7px">Work Codes</div>
    <div class="form-row-2" style="margin-bottom:16px">
      ${sortedPlanningItems(appSettings.workCodes).map(code => `<label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="checkbox" data-id="${esc(code.id)}" onchange="setSummaryColumnDraft('workCode',this.dataset.id,this.checked)" ${workCodeSet.has(code.id) ? 'checked' : ''}><span class="dot" style="background:${code.color}"></span><span><b>${esc(code.abbreviation)}</b> · ${esc(code.name)} <span class="muted">(Cells)</span></span></label>`).join('') || '<span class="muted text-sm">No Work Codes configured.</span>'}
    </div>
    <div class="muted text-sm">Employee, Overtime, and Total are always shown.</div>
    <div class="modal-actions">
      <button class="btn" onclick="resetSummaryColumns()">Reset to default</button>
      <button class="btn" onclick="closeModal('summary-columns-modal')">Cancel</button>
      <button class="btn btn-primary" onclick="applySummaryColumns()">Apply</button>
    </div>`;
}
function openSummaryColumns() {
  const current = effectiveSummaryColumns();
  summaryColumnsDraft = { ...current, configured: true, statusKeys: [...current.statusKeys], workCodeIds: [...current.workCodeIds] };
  renderSummaryColumnsModal();
  document.getElementById('summary-columns-modal').classList.add('open');
}
function setSummaryColumnDraft(kind, id, checked) {
  if (!summaryColumnsDraft) return;
  if (kind === 'absence') summaryColumnsDraft.showAbsence = checked;
  else if (kind === 'ooo') summaryColumnsDraft.showOoo = checked;
  else {
    const field = kind === 'status' ? 'statusKeys' : 'workCodeIds';
    const values = new Set(summaryColumnsDraft[field] || []);
    if (checked) values.add(id); else values.delete(id);
    summaryColumnsDraft[field] = [...values];
  }
}
async function applySummaryColumns() {
  const summaryColumns = normalizeSummaryColumns(summaryColumnsDraft);
  await mutateState('applySummaryColumns', () => {
    appSettings.summaryColumns = summaryColumns;
    persistSettings();
  });
  summaryColumnsDraft = null;
  closeModal('summary-columns-modal');
  renderSummary();
}
async function resetSummaryColumns() {
  await mutateState('resetSummaryColumns', () => {
    appSettings.summaryColumns = null;
    persistSettings();
  });
  summaryColumnsDraft = null;
  closeModal('summary-columns-modal');
  renderSummary();
}
function setSummarySort(key) {
  if (summarySortKey === key) summarySortDir = summarySortDir === 'asc' ? 'desc' : 'asc';
  else {
    summarySortKey = key;
    summarySortDir = key === 'name' ? 'asc' : 'desc';
  }
  renderSummary();
}
function setSummaryViewMode(mode) {
  summaryViewMode = mode === 'graph' ? 'graph' : 'table';
  renderSummary();
}
function setSummaryGraphOption(kind, value) {
  if (kind === 'metric') summaryGraphMetric = value;
  if (kind === 'measure') summaryGraphMeasure = value === 'days' ? 'days' : 'hours';
  if (kind === 'direction') summaryGraphDir = value === 'asc' ? 'asc' : 'desc';
  renderSummary();
}
function summaryEmployeeGroups() {
  const root = new Map();
  const addNode = (children, label, key) => {
    if (!children.has(key)) children.set(key, { label, key, children: new Map(), employeeIds: [] });
    return children.get(key);
  };
  employees.forEach(employee => {
    const department = employee.department || (employeeSection(employee) ? 'Independent sections' : 'Unassigned department');
    const path = [
      [employee.organisation || 'Unassigned organisation', 'organisation'],
      [department, 'department'],
      [employee.section || employee.subdepartment || 'Unassigned section', 'section'],
      [employee.process || 'Unassigned process', 'process'],
      [employee.team || 'Unassigned team', 'team'],
    ];
    let children = root;
    let node = null;
    const parentLabels = [];
    for (const [label, level] of path) {
      parentLabels.push(label);
      node = addNode(children, label, `${level}:${hierarchyOrderKey(...parentLabels)}`);
      node.employeeIds.push(employee.id);
      children = node.children;
    }
    node.children.set(`employee:${employee.id}`, { label: employee.name, key: `employee:${employee.id}`, employeeId: employee.id, employeeIds: [employee.id], children: new Map() });
  });
  return root;
}
function renderSummaryEmployeePicker() {
  const modal = document.getElementById('summary-employee-picker');
  if (!modal) return;
  const selected = summarySelectedEmployeeIds || new Set(employees.map(employee => employee.id));
  const renderNodes = (nodes, depth = 0) => [...nodes.values()]
    .sort((left, right) => {
      const leftNode = [...nodes.entries()].find(([, childNode]) => childNode === left)?.[0] || '';
      const rightNode = [...nodes.entries()].find(([, childNode]) => childNode === right)?.[0] || '';
      return compareHierarchyAssignment(left.label, right.label)
        || String(left.label).localeCompare(String(right.label), 'nb', { sensitivity: 'base' })
        || String(leftNode).localeCompare(String(rightNode), 'nb', { sensitivity: 'base' });
    })
    .map(node => {
      const ids = node.employeeIds || [];
      const selectedCount = ids.filter(id => selected.has(id)).length;
      const isEmployee = Number.isFinite(node.employeeId);
      const input = `<input type="checkbox" data-employee-ids="${encodeURIComponent(JSON.stringify(isEmployee ? [node.employeeId] : ids))}" ${selectedCount === ids.length && ids.length ? 'checked' : ''} ${selectedCount > 0 && selectedCount < ids.length ? 'data-indeterminate="true"' : ''} onchange="toggleSummaryEmployeeGroup(decodeURIComponent(this.dataset.employeeIds),this.checked)">`;
      const row = `<label style="display:flex;align-items:center;gap:8px;padding:4px 6px;margin-left:${depth * 16}px;border-radius:6px;${isEmployee ? '' : 'font-weight:600;'}"><span>${input}</span><span>${esc(node.label)}</span>${isEmployee && node.children.size === 0 ? '' : ''}</label>`;
      return row + (node.children.size ? renderNodes(node.children, depth + 1) : '');
    }).join('');
  modal.innerHTML = `<div class="modal" style="width:min(620px,calc(100vw - 32px));max-height:86vh;display:flex;flex-direction:column">
    <div class="flex items-center justify-between" style="gap:12px"><div><h3 style="margin:0">Select Summary employees</h3><div class="muted text-sm" style="margin-top:4px">Choose who to include in Summary statistics.</div></div><button class="icon-btn" type="button" aria-label="Close" onclick="closeModal('summary-employee-picker')">&times;</button></div>
    <div class="flex gap-2" style="margin:12px 0"><button class="btn btn-sm" type="button" onclick="setSummaryEmployeeSelection(true)">All</button><button class="btn btn-sm" type="button" onclick="setSummaryEmployeeSelection(false)">None</button><span class="muted text-sm" style="align-self:center;margin-left:auto">${selected.size} selected</span></div>
    <div style="overflow:auto;min-height:120px;border:1px solid var(--border);border-radius:8px;padding:8px">${employees.length ? renderNodes(summaryEmployeeGroups()) : '<div class="empty-note">No employees available.</div>'}</div>
    <div class="modal-actions"><button class="btn" type="button" onclick="closeModal('summary-employee-picker')">Done</button></div>
  </div>`;
  modal.querySelectorAll('input[data-indeterminate="true"]').forEach(input => { input.indeterminate = true; });
}
function openSummaryEmployeePicker() {
  if (!(summarySelectedEmployeeIds instanceof Set)) summarySelectedEmployeeIds = new Set(employees.map(employee => employee.id));
  let modal = document.getElementById('summary-employee-picker');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'summary-employee-picker';
    modal.className = 'modal-bg';
    document.body.appendChild(modal);
  }
  renderSummaryEmployeePicker();
  modal.classList.add('open');
}
function toggleSummaryEmployeeGroup(employeeIdsJson, checked) {
  if (!(summarySelectedEmployeeIds instanceof Set)) summarySelectedEmployeeIds = new Set(employees.map(employee => employee.id));
  let ids = [];
  try { ids = JSON.parse(employeeIdsJson); } catch (error) { return; }
  ids.forEach(id => checked ? summarySelectedEmployeeIds.add(Number(id)) : summarySelectedEmployeeIds.delete(Number(id)));
  renderSummaryEmployeePicker();
  renderSummary();
}
function setSummaryEmployeeSelection(checked) {
  summarySelectedEmployeeIds = checked ? new Set(employees.map(employee => employee.id)) : new Set();
  renderSummaryEmployeePicker();
  renderSummary();
}
function toggleSummaryTeam(team) {
  if (collapsedSummaryTeams.has(team)) collapsedSummaryTeams.delete(team);
  else collapsedSummaryTeams.add(team);
  renderSummary();
}
function toggleSummaryGlobalRanking() {
  summaryGlobalRankingCollapsed = !summaryGlobalRankingCollapsed;
  renderSummary();
}
function renderSummary() {
  const range = summaryRange();
  if (!(summarySelectedEmployeeIds instanceof Set)) summarySelectedEmployeeIds = new Set(employees.map(employee => employee.id));
  else summarySelectedEmployeeIds = new Set([...summarySelectedEmployeeIds].filter(id => employees.some(employee => employee.id === id)));
  const rows = computeSummaryRows(range.start, range.end).filter(row => summarySelectedEmployeeIds.has(row.emp.id));
  const summaryEmployeeCount = summarySelectedEmployeeIds.size;
  const columnSettings = effectiveSummaryColumns();
  const visibleStatuses = statuses.filter(status => columnSettings.statusKeys.includes(status.key));
  const visibleWorkCodes = sortedPlanningItems(appSettings.workCodes).filter(code => columnSettings.workCodeIds.includes(code.id));
  const workCodeMeasure = (row, code) => row.workCodeMeasures[code.id] || { units: 0, hours: 0 };
  const statusMeasure = (row, key) => row.statusMeasures[key] || { units: 0, hours: 0 };
  const flagMeasure = (row, flag) => statuses.reduce((total, status) => status[flag] ? addLoadMeasure(total, statusMeasure(row, status.key)) : total, { units: 0, hours: 0 });
  const hasAbsence = columnSettings.showAbsence && statuses.some(status => status.isAbsence);
  const hasOoo = columnSettings.showOoo && statuses.some(status => status.isOutOfOffice);
  const totalStatusKeys = new Set(visibleStatuses.map(status => status.key));
  if (hasAbsence) statuses.filter(status => status.isAbsence).forEach(status => totalStatusKeys.add(status.key));
  if (hasOoo) statuses.filter(status => status.isOutOfOffice).forEach(status => totalStatusKeys.add(status.key));
  const rowTotalMeasure = row => ({
    ...visibleWorkCodes.reduce((total, code) => addLoadMeasure(total, workCodeMeasure(row, code)),
      [...totalStatusKeys].reduce((total, key) => addLoadMeasure(total, statusMeasure(row, key)), { units: 0, hours: 0 })),
    hours: visibleWorkCodes.reduce((total, code) => addLoadMeasure(total, workCodeMeasure(row, code)),
      [...totalStatusKeys].reduce((total, key) => addLoadMeasure(total, statusMeasure(row, key)), { units: 0, hours: 0 })).hours + row.overtimeHours,
  });
  const compareMeasures = (left, right) => (left.units || 0) - (right.units || 0)
    || (left.hours || 0) - (right.hours || 0);
  const validSortKeys = new Set(['people', 'name', 'total', '__overtime', ...(hasAbsence ? ['__absence'] : []), ...(hasOoo ? ['__ooo'] : []), ...visibleStatuses.map(status => status.key), ...visibleWorkCodes.map(code => `wc:${code.id}`)]);
  if (!validSortKeys.has(summarySortKey)) { summarySortKey = 'people'; summarySortDir = 'asc'; }
  const peopleOrder = (a, b) =>
    ((a.emp.sortOrder ?? 99) - (b.emp.sortOrder ?? 99)) ||
    a.emp.name.localeCompare(b.emp.name, 'nb', { sensitivity: 'base' });
  const compareRows = (a, b) => {
    if (summarySortKey === 'people') return peopleOrder(a, b);
    let av, bv;
    if (summarySortKey === 'name') { av = a.emp.name; bv = b.emp.name; }
    else if (summarySortKey === 'total') return (summarySortDir === 'asc' ? 1 : -1) * compareMeasures(rowTotalMeasure(a), rowTotalMeasure(b)) || peopleOrder(a, b);
    else if (summarySortKey === '__absence') return (summarySortDir === 'asc' ? 1 : -1) * compareMeasures(flagMeasure(a, 'isAbsence'), flagMeasure(b, 'isAbsence')) || peopleOrder(a, b);
    else if (summarySortKey === '__ooo') return (summarySortDir === 'asc' ? 1 : -1) * compareMeasures(flagMeasure(a, 'isOutOfOffice'), flagMeasure(b, 'isOutOfOffice')) || peopleOrder(a, b);
    else if (summarySortKey === '__overtime') return (summarySortDir === 'asc' ? 1 : -1) * (a.overtimeHours - b.overtimeHours) || peopleOrder(a, b);
    else if (summarySortKey.startsWith('wc:')) {
      const code = visibleWorkCodes.find(item => item.id === summarySortKey.slice(3));
      return (summarySortDir === 'asc' ? 1 : -1) * compareMeasures(code ? workCodeMeasure(a, code) : {}, code ? workCodeMeasure(b, code) : {}) || peopleOrder(a, b);
    } else return (summarySortDir === 'asc' ? 1 : -1) * compareMeasures(statusMeasure(a, summarySortKey), statusMeasure(b, summarySortKey)) || peopleOrder(a, b);
    const compared = typeof av === 'string'
      ? av.localeCompare(bv, 'nb', { sensitivity: 'base' })
      : av - bv;
    return (summarySortDir === 'asc' ? compared : -compared) || peopleOrder(a, b);
  };
  const teamGroups = [...rows.reduce((teams, row) => {
    const team = row.emp.department || 'No team';
    if (!teams.has(team)) teams.set(team, []);
    teams.get(team).push(row);
    return teams;
  }, new Map()).entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'nb', { sensitivity: 'base' }))
    .map(([team, teamRows]) => ({ team, rows: teamRows.sort(compareRows) }));
  const sorted = teamGroups.flatMap(group => group.rows);
  const numericSort = summarySortKey !== 'people' && summarySortKey !== 'name';
  const rankedRows = numericSort ? [...rows].sort(compareRows) : sorted;

  const sortIcon = col => svgIcon(summarySortKey !== col ? 'sort' : (summarySortDir === 'asc' ? 'chevronUp' : 'chevronDown'));
  const countPill = (count, color) => count > 0
    ? `<span class="sum-pill" style="color:${color};background:${color}18;border-color:${color}40">${count}</span>`
    : '<span class="sum-dash">—</span>';
  const formatSummaryMeasure = measure => {
    const parts = [];
    if ((measure.units || 0) > 0) parts.push(`${formatHoursNumber(measure.units)}d`);
    if ((measure.hours || 0) > 0) parts.push(`${formatHoursNumber(measure.hours)}h`);
    return parts.join(' · ');
  };
  const measurePill = (measure, color) => {
    const value = formatSummaryMeasure(measure);
    return value
      ? `<span class="sum-pill" style="color:${color};background:${color}18;border-color:${color}40">${value}</span>`
      : '<span class="sum-dash">—</span>';
  };

  const headHtml = `<tr>
    <th data-sort="name" onclick="setSummarySort(this.dataset.sort)">Employee <span style="opacity:.55">${sortIcon('name')}</span></th>
    ${visibleStatuses.map(s => `<th class="num" data-sort="${esc(s.key)}" onclick="setSummarySort(this.dataset.sort)">${esc(s.label)} <span style="opacity:.55">${sortIcon(s.key)}</span></th>`).join('')}
    ${hasAbsence ? `<th class="num" data-sort="__absence" onclick="setSummarySort(this.dataset.sort)" title="Full days and timed absence hours">Absence <span style="opacity:.55">${sortIcon('__absence')}</span></th>` : ''}
    ${hasOoo ? `<th class="num" data-sort="__ooo" onclick="setSummarySort(this.dataset.sort)" title="Full days and timed out-of-office hours">OOO <span style="opacity:.55">${sortIcon('__ooo')}</span></th>` : ''}
    <th class="num" data-sort="__overtime" onclick="setSummarySort(this.dataset.sort)" title="Additional overtime hours">Overtime <span style="opacity:.55">${sortIcon('__overtime')}</span></th>
    ${visibleWorkCodes.map(code => `<th class="num" style="color:${code.color}" title="${esc(code.name)} · Full days and timed hours" data-sort="wc:${esc(code.id)}" onclick="setSummarySort(this.dataset.sort)">${esc(code.abbreviation || code.name)} <span style="opacity:.55">${sortIcon('wc:' + code.id)}</span></th>`).join('')}
    <th class="num" data-sort="total" onclick="setSummarySort(this.dataset.sort)" title="Full days and timed hours matching the selected columns">Total <span style="opacity:.55">${sortIcon('total')}</span></th>
  </tr>`;
  const totalCols = 3 + visibleStatuses.length + visibleWorkCodes.length + (hasAbsence ? 1 : 0) + (hasOoo ? 1 : 0);
  const minibarFor = (items, field, label) => {
    const total = items.reduce((sum, item) => sum + (item.measure[field] || 0), 0);
    return total > 0 ? `<div class="minibar" aria-label="${label}">${items.map(item => {
      const value = item.measure[field] || 0;
      return value > 0 ? `<div style="width:${(value / total) * 100}%;background:${item.color}" title="${esc(item.label)}: ${field === 'units' ? `${value} units` : `${formatHoursNumber(value)} h`}"></div>` : '';
    }).join('')}</div>` : '';
  };
  const employeeRowHtml = row => {
    const cats = (row.emp.categoryIds || []).map(catById).filter(Boolean);
    const barItems = [
      ...visibleStatuses.map(st => ({ label: st.label, color: st.color, measure: statusMeasure(row, st.key) })),
      { label: 'Overtime', color: '#c2410c', measure: { units: 0, hours: row.overtimeHours } },
      ...visibleWorkCodes.map(code => ({ label: code.name, color: code.color, measure: workCodeMeasure(row, code) })),
    ];
    const minibar = minibarFor(barItems, 'units', 'Cell distribution');
    return `<tr data-employee-id="${row.emp.id}">
      <td>
        <div style="font-weight:500">${esc(row.emp.name)}</div>
        <div class="muted" style="font-size:11.5px">${esc(row.emp.role)} · ${esc(row.emp.department)}</div>
        ${cats.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px">${cats.map(cat => `<span class="chip" style="${chipStyle(cat.color)};font-size:10px;padding:0 7px"><span class="chip-dot" style="background:${cat.color}"></span>${esc(cat.name)}</span>`).join('')}</div>` : ''}
        ${minibar}
      </td>
      ${visibleStatuses.map(st => `<td class="num">${measurePill(statusMeasure(row, st.key), st.color)}</td>`).join('')}
      ${hasAbsence ? `<td class="num">${measurePill(flagMeasure(row, 'isAbsence'), '#dc2626')}</td>` : ''}
      ${hasOoo ? `<td class="num">${measurePill(flagMeasure(row, 'isOutOfOffice'), '#7c3aed')}</td>` : ''}
      <td class="num">${measurePill({ units: 0, hours: row.overtimeHours }, '#c2410c')}</td>
      ${visibleWorkCodes.map(code => `<td class="num" title="${esc(code.name)} · Full days and timed hours">${measurePill(workCodeMeasure(row, code), code.color)}</td>`).join('')}
      <td class="num">${measurePill(rowTotalMeasure(row), 'var(--text)')}</td>
    </tr>`;
  };
  const bodyHtml = sorted.length ? (numericSort
    ? `<tr class="sum-team-row"><td colspan="${totalCols}"><button class="icon-btn" type="button" style="vertical-align:middle;margin-right:5px" title="${summaryGlobalRankingCollapsed ? 'Expand global ranking' : 'Collapse global ranking'}" aria-label="${summaryGlobalRankingCollapsed ? 'Expand global ranking' : 'Collapse global ranking'}" aria-expanded="${!summaryGlobalRankingCollapsed}" onclick="toggleSummaryGlobalRanking()">${svgIcon(summaryGlobalRankingCollapsed ? 'chevronRight' : 'chevronDown')}</button>Global ranking · ${rankedRows.length} employees</td></tr>${summaryGlobalRankingCollapsed ? '' : rankedRows.map(employeeRowHtml).join('')}`
    : teamGroups.map(group => `
      <tr class="sum-team-row" data-team="${esc(group.team)}"><td colspan="${totalCols}"><button class="icon-btn" type="button" style="vertical-align:middle;margin-right:5px" title="${collapsedSummaryTeams.has(group.team) ? 'Expand' : 'Collapse'} ${esc(group.team)}" aria-label="${collapsedSummaryTeams.has(group.team) ? 'Expand' : 'Collapse'} ${esc(group.team)}" aria-expanded="${!collapsedSummaryTeams.has(group.team)}" onclick="toggleSummaryTeam(this.closest('tr').dataset.team)">${svgIcon(collapsedSummaryTeams.has(group.team) ? 'chevronRight' : 'chevronDown')}</button>${esc(group.team)} · ${group.rows.length} ${group.rows.length === 1 ? 'employee' : 'employees'}</td></tr>
      ${collapsedSummaryTeams.has(group.team) ? '' : group.rows.map(employeeRowHtml).join('')}`).join('')) : `<tr><td colspan="${totalCols}" class="empty-note">No data found for ${range.label}.</td></tr>`;

  const totals = sorted.reduce((acc, row) => {
    statuses.forEach(st => { acc.status[st.key] = addLoadMeasure(acc.status[st.key], statusMeasure(row, st.key)); });
    visibleWorkCodes.forEach(code => { acc.workCodes[code.id] = addLoadMeasure(acc.workCodes[code.id], workCodeMeasure(row, code)); });
    acc.overtimeHours += row.overtimeHours;
    acc.total = addLoadMeasure(acc.total, rowTotalMeasure(row));
    return acc;
  }, { status: {}, workCodes: {}, overtimeHours: 0, total: { units: 0, hours: 0 } });
  const footerHtml = sorted.length ? `<tfoot>
    <tr>
      <td style="font-weight:700">Total (${sorted.length} employees)</td>
      ${visibleStatuses.map(st => `<td class="num">${measurePill(totals.status[st.key], st.color)}</td>`).join('')}
      ${hasAbsence ? `<td class="num">${measurePill(statuses.reduce((sum, st) => st.isAbsence ? addLoadMeasure(sum, totals.status[st.key]) : sum, { units: 0, hours: 0 }), '#dc2626')}</td>` : ''}
      ${hasOoo ? `<td class="num">${measurePill(statuses.reduce((sum, st) => st.isOutOfOffice ? addLoadMeasure(sum, totals.status[st.key]) : sum, { units: 0, hours: 0 }), '#7c3aed')}</td>` : ''}
      <td class="num">${measurePill({ units: 0, hours: totals.overtimeHours }, '#c2410c')}</td>
      ${visibleWorkCodes.map(code => `<td class="num">${measurePill(totals.workCodes[code.id], code.color)}</td>`).join('')}
      <td class="num">${measurePill(totals.total, 'var(--text)')}</td>
    </tr>
  </tfoot>` : '';

  const legend = visibleStatuses.map(st => {
    const total = sorted.reduce((sum, row) => addLoadMeasure(sum, statusMeasure(row, st.key)), { units: 0, hours: 0 });
    return `<span><span class="dot" style="background:${st.color}"></span>${esc(st.label)}: <b style="color:var(--text)">${formatSummaryMeasure(total) || '0'}</b></span>`;
  }).join('') + '<span style="opacity:.4">|</span><span><span class="dot" style="background:#c2410c"></span>Overtime: <b style="color:var(--text)">' + formatHoursNumber(totals.overtimeHours) + 'h</b></span>' + (visibleWorkCodes.length ? '<span style="opacity:.4">|</span>' + visibleWorkCodes.map(code => {
    const total = sorted.reduce((sum, row) => addLoadMeasure(sum, workCodeMeasure(row, code)), { units: 0, hours: 0 });
    return `<span><span class="dot" style="background:${code.color}"></span>${esc(code.name)}: <b style="color:var(--text)">${formatSummaryMeasure(total) || '0'}</b></span>`;
  }).join('') : '');

  const graphMetricOptions = [
    ...visibleStatuses.map(status => ({ key: status.key, label: status.label, color: status.color, measure: row => statusMeasure(row, status.key) })),
    ...(hasAbsence ? [{ key: '__absence', label: 'Absence', color: '#dc2626', measure: row => flagMeasure(row, 'isAbsence') }] : []),
    ...(hasOoo ? [{ key: '__ooo', label: 'OOO', color: '#7c3aed', measure: row => flagMeasure(row, 'isOutOfOffice') }] : []),
    { key: '__overtime', label: 'Overtime', color: '#c2410c', measure: row => ({ units: 0, hours: row.overtimeHours }) },
    ...visibleWorkCodes.map(code => ({ key: `wc:${code.id}`, label: code.name, color: code.color, measure: row => workCodeMeasure(row, code) })),
    { key: 'total', label: 'Total', color: '#0f766e', measure: row => rowTotalMeasure(row) },
  ];
  const graphMetric = graphMetricOptions.find(item => item.key === summaryGraphMetric) || graphMetricOptions.at(-1);
  summaryGraphMetric = graphMetric?.key || 'total';
  const graphMeasureField = summaryGraphMeasure === 'days' ? 'units' : 'hours';
  const graphRows = [...rows].map(row => ({ row, value: graphMetric ? (graphMetric.measure(row)[graphMeasureField] || 0) : 0 }))
    .sort((a, b) => (summaryGraphDir === 'asc' ? a.value - b.value : b.value - a.value) || peopleOrder(a.row, b.row));
  const graphMax = Math.max(1, ...graphRows.map(item => item.value));
  const graphHasValues = graphRows.some(item => item.value > 0);
  const graphHtml = graphRows.length && graphHasValues ? graphRows.map((item, index) => `
    <div class="sum-rank-row">
      <div class="sum-rank-num">${index + 1}</div>
      <div class="sum-rank-person"><b>${esc(item.row.emp.name)}</b><span>${esc(item.row.emp.department || 'No team')}</span></div>
      <div class="sum-rank-track"><div class="sum-rank-fill" style="width:${item.value > 0 ? Math.max(2, item.value / graphMax * 100) : 0}%;background:${graphMetric.color}"></div></div>
      <div class="sum-rank-value">${formatHoursNumber(item.value)} ${summaryGraphMeasure === 'days' ? 'd' : 'h'}</div>
    </div>`).join('') : '<div class="empty-note">No employees available for this period.</div>';
  const graphContent = graphRows.length && !graphHasValues
    ? `<div class="empty-note">No ${summaryGraphMeasure === 'days' ? 'day' : 'hour'} values for ${esc(graphMetric?.label || 'this metric')} in this period. Try the other unit.</div>`
    : graphHtml;
  const graphControls = `<div class="sum-graph-controls">
    <label>Metric <select class="plain-select" aria-label="Graph metric" onchange="setSummaryGraphOption('metric',this.value)">${graphMetricOptions.map(item => `<option value="${esc(item.key)}" ${item.key === summaryGraphMetric ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}</select></label>
    <label>Unit <select class="plain-select" aria-label="Graph unit; full-day counts and hours are kept separate" onchange="setSummaryGraphOption('measure',this.value)"><option value="days" ${summaryGraphMeasure === 'days' ? 'selected' : ''}>Days (full-day units)</option><option value="hours" ${summaryGraphMeasure === 'hours' ? 'selected' : ''}>Hours (timed)</option></select></label>
    <label>Order <select class="plain-select" onchange="setSummaryGraphOption('direction',this.value)"><option value="desc" ${summaryGraphDir === 'desc' ? 'selected' : ''}>Highest first</option><option value="asc" ${summaryGraphDir === 'asc' ? 'selected' : ''}>Lowest first</option></select></label>
  </div>`;
  document.getElementById('content').innerHTML = `
    <div class="flex items-center justify-between mb-4" style="flex-wrap:wrap;gap:12px">
      <div>
        <div class="page-title">Summary</div>
        <div class="page-sub">Selected statuses, absence totals, overtime, and Work Codes for ${range.label}. Period: ${range.subtitle} · ${summaryEmployeeCount} employee${summaryEmployeeCount === 1 ? '' : 's'} selected.</div>
      </div>
      <div class="year-nav" style="gap:8px">
        <button class="btn" type="button" onclick="openSummaryEmployeePicker()">Employees (${summaryEmployeeCount})</button>
        <button class="btn" onclick="openSummaryColumns()">Columns</button>
        <div class="sum-view-switch" role="group" aria-label="Summary view">
          <button class="btn ${summaryViewMode === 'table' ? 'active' : ''}" onclick="setSummaryViewMode('table')">Table</button>
          <button class="btn ${summaryViewMode === 'graph' ? 'active' : ''}" onclick="setSummaryViewMode('graph')">Graph</button>
        </div>
        <select class="plain-select" onchange="setSummaryPeriod(this.value)" aria-label="Summary period">
          <option value="year" ${summaryPeriod === 'year' ? 'selected' : ''}>Full year</option>
          <option value="month" ${summaryPeriod === 'month' ? 'selected' : ''}>Month</option>
          <option value="week" ${summaryPeriod === 'week' ? 'selected' : ''}>Week</option>
        </select>
        <button class="btn btn-icon" onclick="shiftSummaryPeriod(-1)" aria-label="Previous period">${svgIcon('chevronLeft')}</button>
        <span class="year-label" style="min-width:120px">${esc(range.label)}</span>
        <button class="btn btn-icon" onclick="shiftSummaryPeriod(1)" aria-label="Next period">${svgIcon('chevronRight')}</button>
      </div>
    </div>
    ${summaryViewMode === 'graph' ? `${graphControls}<div class="sum-graph">${graphContent}</div>` : `<div class="sum-wrap">
      <table class="sum-table">
        <thead>${headHtml}</thead>
        <tbody>${bodyHtml}</tbody>
        ${footerHtml}
      </table>
    </div>`}
    <div class="legend-row">${legend}</div>`;
}

// ═══ MODAL PLUMBING ══════════════════════════════════════════════════════════
function returnToActivityDraft(typeKey = null) {
  if (!quickActivityTypeReturn) return;
  quickActivityTypeReturn = false;
  document.getElementById('status-modal').classList.remove('open');
  if (typeKey !== null) buildActivityTypeOptions(typeKey);
  document.getElementById('act-modal').classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if (id === 'status-modal' && quickActivityTypeReturn) returnToActivityDraft();
}
document.querySelectorAll('.modal-bg').forEach(bg => {
  bg.addEventListener('mousedown', e => {
    if (e.target === bg) closeModal(bg.id);
  });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closePicker();
    document.querySelectorAll('.modal-bg.open').forEach(m => {
      closeModal(m.id);
    });
  }
});

// ═══ BOOT ════════════════════════════════════════════════════════════════════
async function bootApp() {
  loadSidebarMode();
  loadAppZoom();
  loadSettings();
  loadGridPreferences();
  let storedRemoteSource = 'none';
  try {
    const fileMeta = JSON.parse(lsGet(LOCAL_FILE_META_KEY) || '{}');
    hasUnsavedChanges = fileMeta.dirty === true;
    activeFileName = typeof fileMeta.fileName === 'string' ? fileMeta.fileName : '';
    storedRemoteSource = fileMeta.source === 'portable-default' ? 'portable-default' : 'none';
  } catch (err) { }
  let parsedLocalState = null;
  try {
    const rawLocalState = lsGet(LOCAL_STATE_KEY);
    if (rawLocalState) {
      parsedLocalState = JSON.parse(rawLocalState);
      if (!parsedLocalState || typeof parsedLocalState !== 'object') parsedLocalState = null;
    }
  } catch (err) {
    console.warn('Could not load local JSON data.');
  }
  let configuredFileLoaded = false;
  if (!configuredFileLoaded && parsedLocalState) {
    loadFromData(parsedLocalState);
    setRemoteUpdateSource('none');
    // Loading browser recovery data is a clean reload state. Any later edit
    // will call markUnsaved() again; do not carry a stale dirty flag from a
    // previous session into the freshly loaded application.
    markFileSaved();
  } else if (!configuredFileLoaded && storedRemoteSource === 'portable-default') {
    try {
      await loadPortableDefaultPlannerData({ closeSettings: false });
      configuredFileLoaded = true;
    } catch (e) {
      console.warn('Portable default load failed:', e?.message || e);
    }
  }
  if (!configuredFileLoaded) {
    setRemoteUpdateSource('none');
  }

  hiddenEmployees = new Set([...hiddenEmployees].filter(id => employees.some(emp => emp.id === id)));
  saveGridPreferences();
  updateDefaultJsonStatus();
  updateShiftRotationNavigation();
  updateWorkwheelNavigation();
  applyTheme(); applyAppName(); applySidebarMode(); applyAppZoom(); updateSaveButton(); updateAutoSyncButton(); updateUndoButton();
  document.getElementById('af-start').addEventListener('change', updateActivityWeekLabels);
  document.getElementById('af-end').addEventListener('change', updateActivityWeekLabels);
  document.getElementById('af-start').addEventListener('input', updateActivityWeekLabels);
  document.getElementById('af-end').addEventListener('input', updateActivityWeekLabels);

  updateSbStatus();
  if (remoteUpdateSource === 'none') {
    setSyncStatusState('out-of-sync');
    if (!configuredFileLoaded) setStartupFileSelectionRequired(true);
    return;
  }
  await loadStoredPlannerDirectoryHandle();
  await createBackupIfNeeded({ notifyOnly: true });
  setSyncStatusState('updated');
  nav('grid');
}

bootApp();