// js/calendar.js - Supabase-backed Calendar using department event archive fallback
// Replaces hardcoded placeholder array with verified department records

var EVENTS = []; // Will be populated from Supabase or fallback

const TYPE_COLORS = {
  workshop: 'var(--accent)',
  event: 'var(--ink)',
  academic: 'var(--ink-secondary)',
  hackathon: 'var(--accent-hover)',
  lecture: 'var(--success)',
  cultural: 'var(--ink-muted)',
  career: 'var(--warning)',
  symposium: 'var(--accent)',
  talk: 'var(--ink-secondary)',
  competition: 'var(--accent-hover)',
  alumni: 'var(--ink)'
};

const TYPE_ICONS = {
  workshop: 'fa-screwdriver-wrench',
  event: 'fa-calendar-days',
  academic: 'fa-graduation-cap',
  hackathon: 'fa-code',
  lecture: 'fa-chalkboard-user',
  cultural: 'fa-music',
  career: 'fa-briefcase',
  symposium: 'fa-calendar-days',
  talk: 'fa-chalkboard-user',
  competition: 'fa-code',
  alumni: 'fa-user-group'
};

function getCurrentMonth() {
  return new Date();
}

function formatDate(date) {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateShort(date) {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function isSameDay(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

function isSameMonth(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
}

function getEventsForDay(date) {
  return EVENTS.filter(function(e) {
    var start = new Date(e.date + 'T00:00:00');
    var end = e.endDate ? new Date(e.endDate + 'T23:59:59') : start;
    return date >= start && date <= end;
  });
}

function getEventsForMonth(year, month) {
  return EVENTS.filter(function(e) {
    var start = new Date(e.date + 'T00:00:00');
    var end = e.endDate ? new Date(e.endDate + 'T23:59:59') : start;
    return (start.getFullYear() < year || (start.getFullYear() === year && start.getMonth() <= month)) &&
           (end.getFullYear() > year || (end.getFullYear() === year && end.getMonth() >= month));
  });
}

function renderMonthView(currentDate) {
  var container = document.getElementById('calendar-month');
  var listContainer = document.getElementById('calendar-list');
  if (!container) return;

  listContainer.classList.add('hidden');
  container.classList.remove('hidden');

  var year = currentDate.getFullYear();
  var month = currentDate.getMonth();
  var today = new Date();
  today.setHours(0,0,0,0);

  var firstDay = new Date(year, month, 1);
  var lastDay = new Date(year, month + 1, 0);
  var startDay = firstDay.getDay();
  var daysInMonth = lastDay.getDate();

  var monthName = currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  var html = [
    '<div class="ds-panel p-0 overflow-hidden">',
      '<div class="p-4 flex items-center justify-between" style="border-bottom:1px solid var(--border)">',
        '<h2 class="font-display text-xl font-semibold" style="color:var(--ink)">' + window.escapeHtml(monthName) + '</h2>',
      '</div>',
      '<div class="grid grid-cols-7 p-2" style="border-bottom:1px solid var(--border);background:var(--surface-muted)">',
        ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(function(d) {
          return '<div class="text-center py-2 text-xs font-mono uppercase" style="color:var(--ink-muted)">' + d + '</div>';
        }).join(''),
      '</div>',
      '<div class="grid grid-cols-7 p-2 gap-1">'
  ];

  for (var i = 0; i < startDay; i++) {
    html.push('<div></div>');
  }

  for (var day = 1; day <= daysInMonth; day++) {
    var date = new Date(year, month, day);
    var events = getEventsForDay(date);
    var isToday = isSameDay(date, today);
    var hasEvents = events.length > 0;

    html.push('<div class="ds-cal-cell' + (isToday ? ' ds-cal-cell--today' : '') + '">');
    html.push('<span class="font-mono text-xs font-medium tabular-nums" style="color:' + (isToday ? 'var(--accent)' : 'var(--ink)') + '">' + day + '</span>');

    if (hasEvents) {
      html.push('<div class="mt-1 space-y-1 max-h-[70px] overflow-y-auto">');
      events.slice(0, 3).forEach(function(e) {
        var color = TYPE_COLORS[e.type] || 'var(--accent)';
        var pillHref = safeCalendarHref(e.link);
        if (pillHref) {
          html.push('<a href="' + window.escapeHtml(pillHref) + '" class="block text-xs px-1.5 py-0.5 rounded truncate hover:opacity-80" style="background:' + color + ';color:#FFFFFF;font-size:0.65rem" title="' + window.escapeHtml(e.title) + '">' + window.escapeHtml(e.title) + '</a>');
        } else {
          html.push('<div class="text-xs px-1.5 py-0.5 rounded truncate" style="background:' + color + ';color:#FFFFFF;font-size:0.65rem" title="' + window.escapeHtml(e.title) + '">' + window.escapeHtml(e.title) + '</div>');
        }
      });
      if (events.length > 3) {
        html.push('<div class="text-xs text-center font-mono" style="color:var(--ink-muted)">+' + (events.length - 3) + ' more</div>');
      }
      html.push('</div>');
    }
    html.push('</div>');
  }

  html.push('</div></div>');
  container.innerHTML = html.join('');
}

function renderListView(currentDate) {
  var container = document.getElementById('calendar-list');
  var monthContainer = document.getElementById('calendar-month');
  if (!container) return;

  monthContainer.classList.add('hidden');
  container.classList.remove('hidden');

  var view = document.getElementById('calendar-view').value;
  var events = EVENTS.slice().sort(function(a, b) { return new Date(a.date) - new Date(b.date); });
  var today = new Date();
  today.setHours(0,0,0,0);

  if (view === 'upcoming') {
    events = events.filter(function(e) { return new Date(e.endDate || e.date) >= today; });
  } else if (view === 'month') {
    var year = currentDate.getFullYear();
    var month = currentDate.getMonth();
    events = events.filter(function(e) {
      var start = new Date(e.date + 'T00:00:00');
      var end = e.endDate ? new Date(e.endDate + 'T23:59:59') : start;
      return (start.getFullYear() < year || (start.getFullYear() === year && start.getMonth() <= month)) &&
             (end.getFullYear() > year || (end.getFullYear() === year && end.getMonth() >= month));
    });
  }

  var html = '';
  if (events.length === 0) {
    if (window.UiStates) {
      window.UiStates.showEmpty(container, { icon: 'fa-calendar-xmark', message: 'No events found' });
      return;
    }
    html = '<div class="surface-card p-12 text-center" style="border:1px solid var(--clr-border)"><i class="fa-solid fa-calendar-xmark text-4xl mb-3" style="color:var(--clr-text-muted)" aria-hidden="true"></i><p style="color:var(--clr-text-secondary)">No events found</p></div>';
  } else {
    html = events.map(function(e, idx) {
      var start = new Date(e.date + 'T00:00:00');
      var end = e.endDate ? new Date(e.endDate + 'T23:59:59') : start;
      var isMultiDay = start.getTime() !== end.getTime();
      var isPast = end < today;
      var typeColor = TYPE_COLORS[e.type] || 'var(--accent)';
      var typeIcon = TYPE_ICONS[e.type] || 'fa-calendar-days';
      var eventHref = safeCalendarHref(e.link);
      return [
        '<article class="ds-cal-row"' + (isPast ? ' style="opacity:0.82"' : '') + '>',
          '<div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">',
            '<div class="flex items-start gap-4 min-w-0">',
              '<div class="flex-shrink-0 w-11 h-11 rounded flex items-center justify-center text-base" style="background:' + typeColor + ';color:#FFFFFF">',
                '<i class="fa-solid ' + typeIcon + '" aria-hidden="true"></i>',
              '</div>',
              '<div class="min-w-0">',
                '<div class="flex flex-wrap items-center gap-2 mb-1">',
                  '<h3 class="font-display font-semibold text-base" style="color:var(--ink)">' + window.escapeHtml(e.title) + '</h3>',
                  '<span class="ds-tag ds-tag--accent">' + window.escapeHtml(e.type) + '</span>',
                  (isPast ? '<span class="ds-tag">Past</span>' : ''),
                '</div>',
                '<p class="text-sm leading-relaxed" style="color:var(--ink-secondary)">' + window.escapeHtml(e.desc) + '</p>',
                '<div class="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono" style="color:var(--ink-muted)">',
                  '<span><i class="fa-solid fa-calendar mr-1" style="color:var(--accent)" aria-hidden="true"></i>' + formatDate(start) + (isMultiDay ? ' - ' + formatDate(end) : '') + '</span>',
                  '<span><i class="fa-solid fa-location-dot mr-1" style="color:var(--accent)" aria-hidden="true"></i>' + window.escapeHtml(e.location) + '</span>',
                '</div>',
              '</div>',
            '</div>',
            (eventHref ? '<a href="' + window.escapeHtml(eventHref) + '" class="btn-ghost flex-shrink-0" style="white-space:nowrap">Details</a>' : '<span class="btn-ghost flex-shrink-0" style="white-space:nowrap;opacity:.5">Details</span>'),
          '</div>',
        '</article>'
      ].join('');
    }).join('');
  }
  container.innerHTML = html;
}

function mapCalendarEvent(e) {
  var detailHref = e && e.id ? ('event-detail.html?id=' + encodeURIComponent(e.id)) : '#';
  return {
    id: e.id,
    title: String(e.title || '').replace(/\s*\u2014\s*/g, ' - '),
    date: e.event_date,
    endDate: e.end_date || null,
    type: e.category || e.cat || 'event',
    desc: String(e.description || e.desc || '').replace(/\s*\u2014\s*/g, ' - '),
    location: e.venue || '',
    link: e.registration_url || detailHref
  };
}

var calendarLoadStatus = { offline: false, supabaseError: null, usedFallback: false, failed: false };

/**
 * Load events from Supabase via EventsManager, falling back to hardcoded data
 */
async function loadCalendarEvents() {
  var rawEvents = [];
  calendarLoadStatus = {
    offline: typeof navigator !== 'undefined' && navigator.onLine === false,
    supabaseError: null,
    usedFallback: false,
    failed: false
  };
  try {
    if (typeof EventsManager !== 'undefined' && typeof EventsManager.fetchEvents === 'function') {
      var dbEvents = await EventsManager.fetchEvents({ status: 'published' });
      if (typeof EventsManager.getLastFetchStatus === 'function') {
        var st = EventsManager.getLastFetchStatus();
        calendarLoadStatus.offline = Boolean(st.offline);
        calendarLoadStatus.supabaseError = st.supabaseError || null;
        calendarLoadStatus.usedFallback = Boolean(st.usedFallback);
      }
      if (Array.isArray(dbEvents) && dbEvents.length > 0) {
        rawEvents = dbEvents;
      }
    }
  } catch (err) {
    calendarLoadStatus.failed = true;
    calendarLoadStatus.supabaseError = (err && err.message) ? err.message : 'Unable to load events';
    if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(err)) {
      console.error('[Calendar] Unexpected events fetch error:', err);
    }
  }

  if (!rawEvents.length && typeof window !== 'undefined' && Array.isArray(window.EVENTS_DATA)) {
    rawEvents = window.EVENTS_DATA;
    calendarLoadStatus.usedFallback = true;
  }

  EVENTS = rawEvents
    .filter(function(e) { return e && e.has_exact_date !== false && e.event_date; })
    .map(mapCalendarEvent);
}

async function initCalendar() {
  var monthView = document.getElementById('calendar-month');
  var listView = document.getElementById('calendar-list');
  var viewSelect = document.getElementById('calendar-view');
  var optUpcoming = document.getElementById('cal-opt-upcoming');
  var prevBtn = document.getElementById('cal-prev');
  var nextBtn = document.getElementById('cal-next');
  var todayBtn = document.getElementById('cal-today');

  if (!monthView || !listView) return;

  var showUpcoming = !(window.SITE_CONFIG && window.SITE_CONFIG.SHOW_UPCOMING_EVENTS === false);
  if (optUpcoming) {
    optUpcoming.hidden = !showUpcoming;
    optUpcoming.disabled = !showUpcoming;
  }
  if (!showUpcoming && viewSelect && viewSelect.value === 'upcoming') {
    viewSelect.value = 'list';
  }

  var currentDate = getCurrentMonth();

  function updateView() {
    var view = viewSelect.value;
    if (EVENTS.length === 0 && (calendarLoadStatus.failed || calendarLoadStatus.supabaseError || calendarLoadStatus.offline)) {
      var target = view === 'month' ? monthView : listView;
      var hiddenTarget = view === 'month' ? listView : monthView;
      hiddenTarget.classList.add('hidden');
      target.classList.remove('hidden');
      if (window.UiStates) {
        window.UiStates.showError(target, {
          offline: calendarLoadStatus.offline,
          message: 'Failed to load calendar events.',
          onRetry: loadAndRenderCalendar
        });
      }
      return;
    }
    if (view === 'month') {
      renderMonthView(currentDate);
    } else {
      renderListView(currentDate);
    }
  }

  async function loadAndRenderCalendar() {
    listView.classList.remove('hidden');
    monthView.classList.add('hidden');
    if (window.UiStates) {
      window.UiStates.showLoading(listView, { message: 'Loading events...' });
      window.UiStates.setOfflineNotice(monthView, false);
    }
    await loadCalendarEvents();
    if (window.UiStates) {
      var showBanner = EVENTS.length > 0 && Boolean(calendarLoadStatus.offline || calendarLoadStatus.supabaseError);
      window.UiStates.setOfflineNotice(monthView, showBanner, {
        message: calendarLoadStatus.offline
          ? 'Offline mode: showing saved academic event schedule.'
          : 'Live calendar sync unavailable: showing saved event schedule.',
        onRetry: loadAndRenderCalendar
      });
    }
    updateView();
    if (typeof AOS !== 'undefined') AOS.refreshHard();
  }

  if (!monthView.dataset.calBound) {
    monthView.dataset.calBound = '1';
    viewSelect.addEventListener('change', updateView);
    prevBtn.addEventListener('click', function() {
      currentDate.setMonth(currentDate.getMonth() - 1);
      updateView();
    });
    nextBtn.addEventListener('click', function() {
      currentDate.setMonth(currentDate.getMonth() + 1);
      updateView();
    });
    todayBtn.addEventListener('click', function() {
      currentDate = getCurrentMonth();
      updateView();
    });
  }

  await loadAndRenderCalendar();
}

document.addEventListener('DOMContentLoaded', initCalendar);

function safeCalendarHref(value) {
  var raw = String(value || '').trim();
  if (!raw || raw === '#' || /[\u0000-\u001f\u007f]/.test(raw)) return '';
  if (/^event-detail\.html\?/i.test(raw)) return raw;
  return safeExternalUrl(raw);
}

function safeExternalUrl(value) {
  var raw = String(value || '').trim();
  if (!/^https?:\/\//i.test(raw) || /[\u0000-\u001f\u007f]/.test(raw)) return '';
  try {
    var parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch (error) {
    return '';
  }
}