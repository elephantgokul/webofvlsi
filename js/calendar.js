// js/calendar.js - Supabase-backed Calendar using department event archive fallback
// Replaces hardcoded placeholder array with verified department records

var EVENTS = []; // Will be populated from Supabase or fallback

const TYPE_COLORS = {
  workshop: 'var(--clr-accent)',
  event: 'var(--clr-cyan)',
  academic: '#7c3aed',
  hackathon: '#ea580c',
  lecture: '#059669',
  cultural: '#ec4899',
  career: '#d97706',
  symposium: '#1652c4',
  talk: '#0b6e8c',
  competition: '#8c4516',
  alumni: '#6416c4'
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
    '<div class="surface-card overflow-hidden" style="border:1px solid var(--clr-border)">',
      '<div class="p-4 border-b border-default flex items-center justify-between" style="border-color:var(--clr-border)">',
        '<h2 class="font-display text-xl font-semibold" style="color:var(--clr-text-primary)">' + window.escapeHtml(monthName) + '</h2>',
      '</div>',
      '<div class="grid grid-cols-7 p-2 border-b border-default" style="border-color:var(--clr-border)">',
        ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(function(d) {
          return '<div class="text-center py-2 text-xs font-semibold" style="color:var(--clr-text-muted)">' + d + '</div>';
        }).join(''),
      '</div>',
      '<div class="grid grid-cols-7 p-2 gap-0.5">'
  ];

  for (var i = 0; i < startDay; i++) {
    html.push('<div></div>');
  }

  for (var day = 1; day <= daysInMonth; day++) {
    var date = new Date(year, month, day);
    var events = getEventsForDay(date);
    var isToday = isSameDay(date, today);
    var hasEvents = events.length > 0;

    html.push('<div class="relative min-h-[100px] p-2 border rounded-xl ' + (isToday ? 'ring-2' : '') + '" style="border-color:var(--clr-border);' + (isToday ? 'border-color:var(--clr-accent);background:rgba(22,82,196,0.05)' : 'background:var(--clr-surface)') + '">');
    html.push('<span class="text-sm font-medium ' + (isToday ? 'text-accent' : '') + '" style="color:var(--clr-text-primary)">' + day + '</span>');

    if (hasEvents) {
      html.push('<div class="mt-1 space-y-1 max-h-[70px] overflow-y-auto">');
      events.slice(0, 3).forEach(function(e) {
        var color = TYPE_COLORS[e.type] || 'var(--clr-accent)';
        var pillHref = safeCalendarHref(e.link);
        if (pillHref) {
          html.push('<a href="' + window.escapeHtml(pillHref) + '" class="block text-xs px-1.5 py-0.5 rounded truncate hover:opacity-80" style="background:' + color + ';color:white;font-size:0.65rem" title="' + window.escapeHtml(e.title) + '">' + window.escapeHtml(e.title) + '</a>');
        } else {
          html.push('<div class="text-xs px-1.5 py-0.5 rounded truncate" style="background:' + color + ';color:white;font-size:0.65rem" title="' + window.escapeHtml(e.title) + '">' + window.escapeHtml(e.title) + '</div>');
        }
      });
      if (events.length > 3) {
        html.push('<div class="text-xs text-center" style="color:var(--clr-text-muted)">+' + (events.length - 3) + ' more</div>');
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
    html = '<div class="surface-card p-12 text-center" style="border:1px solid var(--clr-border)"><i class="fa-solid fa-calendar-xmark text-4xl mb-3" style="color:var(--clr-text-muted)" aria-hidden="true"></i><p style="color:var(--clr-text-secondary)">No events found</p></div>';
  } else {
    html = events.map(function(e, idx) {
      var start = new Date(e.date + 'T00:00:00');
      var end = e.endDate ? new Date(e.endDate + 'T23:59:59') : start;
      var isMultiDay = start.getTime() !== end.getTime();
      var isPast = end < today;
      var typeColor = TYPE_COLORS[e.type] || 'var(--clr-accent)';
      var typeIcon = TYPE_ICONS[e.type] || 'fa-calendar-days';
      var eventHref = safeCalendarHref(e.link);
      return [
        '<article class="surface-card p-4 hover:shadow-lg transition-shadow" style="border:1px solid var(--clr-border);' + (isPast ? 'opacity:0.78' : '') + '" data-aos="fade-up" data-aos-delay="' + (idx * 50) + '">',
          '<div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">',
            '<div class="flex items-start gap-4">',
              '<div class="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-xl" style="background:' + typeColor + ';color:white">',
                '<i class="fa-solid ' + typeIcon + '" aria-hidden="true"></i>',
              '</div>',
              '<div>',
                '<div class="flex items-center gap-2 mb-1">',
                  '<h3 class="font-display font-semibold" style="color:var(--clr-text-primary)">' + window.escapeHtml(e.title) + '</h3>',
                  '<span class="badge badge-primary text-xs">' + window.escapeHtml(e.type) + '</span>',
                  (isPast ? '<span class="badge badge-cyan text-xs">Past</span>' : ''),
                '</div>',
                '<p class="text-sm" style="color:var(--clr-text-secondary)">' + window.escapeHtml(e.desc) + '</p>',
                '<div class="flex flex-wrap items-center gap-4 mt-2 text-sm" style="color:var(--clr-text-muted)">',
                  '<span><i class="fa-solid fa-calendar mr-1" aria-hidden="true"></i>' + formatDate(start) + (isMultiDay ? ' - ' + formatDate(end) : '') + '</span>',
                  '<span><i class="fa-solid fa-location-dot mr-1" aria-hidden="true"></i>' + window.escapeHtml(e.location) + '</span>',
                '</div>',
              '</div>',
            '</div>',
            (eventHref ? '<a href="' + window.escapeHtml(eventHref) + '" class="btn-secondary flex-shrink-0" style="white-space:nowrap">Details</a>' : '<span class="btn-secondary flex-shrink-0" style="white-space:nowrap;opacity:.5">Details</span>'),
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

/**
 * Load events from Supabase via EventsManager, falling back to hardcoded data
 */
async function loadCalendarEvents() {
  var rawEvents = [];
  try {
    if (typeof EventsManager !== 'undefined' && typeof EventsManager.fetchEvents === 'function') {
      var dbEvents = await EventsManager.fetchEvents({ status: 'published' });
      if (Array.isArray(dbEvents) && dbEvents.length > 0) {
        rawEvents = dbEvents;
      }
    }
  } catch (err) {
    if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(err)) {
      console.error('[Calendar] Unexpected events fetch error:', err);
    }
  }

  if (!rawEvents.length && typeof window !== 'undefined' && Array.isArray(window.EVENTS_DATA)) {
    rawEvents = window.EVENTS_DATA;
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

  // Show loading state
  listView.innerHTML = '<div class="surface-card p-12 text-center" style="border:1px solid var(--clr-border)"><i class="fa-solid fa-spinner fa-spin text-3xl mb-3" style="color:var(--clr-text-muted)" aria-hidden="true"></i><p style="color:var(--clr-text-secondary)">Loading events...</p></div>';

  // Load events from database
  await loadCalendarEvents();

  var currentDate = getCurrentMonth();

  function updateView() {
    var view = viewSelect.value;
    if (view === 'month') {
      renderMonthView(currentDate);
    } else {
      renderListView(currentDate);
    }
  }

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

  updateView();
  if (typeof AOS !== 'undefined') AOS.refreshHard();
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