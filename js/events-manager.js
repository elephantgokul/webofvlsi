// js/events-manager.js - Supabase-backed Event Management System
// Department of VLSI Design and Technology, SIET
// Vanilla JS - loaded via plain <script> tag

(function (window) {
  'use strict';

  window.SITE_CONFIG = Object.assign({
    SHOW_UPCOMING_EVENTS: true
  }, window.SITE_CONFIG || {});

  /* =========================================================================
     1. EVENT DATA LAYER - Fetch events from Supabase
     ========================================================================= */

  /**
   * Fetch published events.
   * Merges Supabase 'events' (if configured/available) with the static EVENTS_DATA dataset,
   * deduplicating by normalized title and event date.
   * @param {Object} [options] - { status: 'published', upcoming: true/false }
   * @returns {Promise<Array>}
   */
  var EVENT_FIELDS = 'id,title,category,event_date,event_time,end_date,venue,description,poster_url,registration_url,registration_deadline,status,created_at,updated_at';

  var lastFetchStatus = {
    offline: false,
    supabaseError: null,
    usedFallback: false
  };

  function getLastFetchStatus() {
    return {
      offline: lastFetchStatus.offline,
      supabaseError: lastFetchStatus.supabaseError,
      usedFallback: lastFetchStatus.usedFallback
    };
  }

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          reject(new Error((label || 'Request') + ' timed out after ' + ms + 'ms'));
        }
      }, ms);
      Promise.resolve(promise).then(function (val) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      }).catch(function (err) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      });
    });
  }

  async function fetchEvents(options) {
    var opts = options || {};
    var client = window.supabaseClient;
    var supabaseEvents = [];
    lastFetchStatus = {
      offline: (typeof navigator !== 'undefined' && navigator.onLine === false),
      supabaseError: null,
      usedFallback: false
    };

    // 1. Try Supabase first
    if (client && typeof window.isSupabaseConfigured === 'function' && window.isSupabaseConfigured()) {
      try {
        var query = client.from('events').select(EVENT_FIELDS);

        // By default, only show published events on public pages
        if (opts.status !== 'all') {
          query = query.eq('status', 'published');
        }

        query = query.order('event_date', { ascending: true }).limit(100);

        var result = await withTimeout(query, 4000, 'Supabase events query');
        if (result.error) {
          lastFetchStatus.supabaseError = result.error.message || 'Supabase query failed';
          if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(result.error)) {
            console.error('[Events] Supabase query error:', result.error.message);
          }
        } else if (result.data && result.data.length > 0) {
          supabaseEvents = (result.data || []).map(normalizeSupabaseEvent);

          if (opts.upcoming === true) {
            var now = new Date();
            now.setHours(0, 0, 0, 0);
            supabaseEvents = supabaseEvents.filter(function (e) {
              return !isEventPast(e, now);
            });
          } else if (opts.upcoming === false) {
            var now2 = new Date();
            now2.setHours(0, 0, 0, 0);
            supabaseEvents = supabaseEvents.filter(function (e) {
              return isEventPast(e, now2);
            });
          }
        }
      } catch (err) {
        lastFetchStatus.supabaseError = (err && err.message) ? err.message : 'Network error';
        if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(err)) {
          console.error('[Events] Unexpected fetch error:', err);
        }
      }
    }

    // 2. Fetch static events
    var staticEvents = getFallbackEvents(opts);

    // Filter to ensure only events conducted by department are returned
    if (opts.conducted_only !== false) {
      supabaseEvents = supabaseEvents.filter(function (e) {
        return !e.event_type || e.event_type === 'Conducted by Department';
      });
      staticEvents = staticEvents.filter(function (e) {
        return !e.event_type || e.event_type === 'Conducted by Department';
      });
    }

    // 3. Merge both if Supabase events exist, deduplicating by title + date (Supabase takes precedence)
    if (supabaseEvents.length > 0) {
      return mergeAndDedupeEvents(supabaseEvents, staticEvents, opts);
    }

    lastFetchStatus.usedFallback = !!(lastFetchStatus.offline || lastFetchStatus.supabaseError);
    return staticEvents;
  }

  /**
   * Merge primary (Supabase) and secondary (static) events, deduplicating by title + date
   */
  function mergeAndDedupeEvents(primary, secondary, opts) {
    var seen = new Set();
    var merged = [];

    function makeKey(e) {
      var normTitle = (e.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      var normDate = (e.event_date || e.dateLabel || '').trim();
      return normTitle + '|' + normDate;
    }

    (primary || []).forEach(function (e) {
      var key = makeKey(e);
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(e);
      }
    });

    (secondary || []).forEach(function (e) {
      var key = makeKey(e);
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(e);
      }
    });

    // Sort accordingly
    if (opts && opts.upcoming === true) {
      merged.sort(function (a, b) {
        return new Date(a.event_date) - new Date(b.event_date);
      });
    } else if (opts && opts.upcoming === false) {
      var dated = merged.filter(function (e) { return e.has_exact_date !== false; });
      var undated = merged.filter(function (e) { return e.has_exact_date === false; });
      dated.sort(function (a, b) {
        return new Date(b.event_date) - new Date(a.event_date);
      });
      merged = dated.concat(undated);
    }

    return merged;
  }

  /**
   * Fetch a single event by ID
   */
  async function fetchEventById(id) {
    var client = window.supabaseClient;
    if (client && typeof window.isSupabaseConfigured === 'function' && window.isSupabaseConfigured()) {
      try {
        var result = await withTimeout(client.from('events').select(EVENT_FIELDS).eq('id', id).single(), 4000, 'Supabase event lookup');
        if (result.error) throw result.error;
        return normalizeSupabaseEvent(result.data);
      } catch (err) {
        if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(err)) {
          console.error('[Events] Failed to fetch event by ID:', err);
        }
        return null;
      }
    }
    return null;
  }

  var LOCAL_EVENT_GALLERIES = {
    '89211783-780f-4cc3-9700-05b910b20274': [
      { src: '../assets/images/events/veltraxx2/veltraxx2-hardware-team.webp', alt: 'VELTRAXX 2.0 team building hardware with live timer display' },
      { src: '../assets/images/events/veltraxx2/veltraxx2-hackathon-hall.webp', alt: 'VELTRAXX 2.0 participants working during the 24-hour hackathon at Tech Park 3C' },
      { src: '../assets/images/events/veltraxx2/veltraxx2-judging.webp', alt: 'Faculty reviewing evaluation sheets during VELTRAXX 2.0' },
      { src: '../assets/images/events/veltraxx2/veltraxx2-certificates.webp', alt: 'VELTRAXX 2.0 certificate distribution group photo' }
    ]
  };

  var LOCAL_EVENT_DETAILS = {
    '89211783-780f-4cc3-9700-05b910b20274': {
      iicCategory: 'Self-Driven Activity',
      theme: 'Prototype / Process Design and Development',
      resourcePerson: 'Aravind G',
      designation: 'Engineering Manager',
      organization: 'Maxvy Technologies, Bangalore',
      academicYear: '2026-27',
      students: '40 teams (120 Students)',
      duration: '24 Hrs',
      staffLabel: 'None',
      highlights: [
        '25 Industry-Aligned Problem Statements: Structured across 5 specialized tracks - Core ASIC & Custom Silicon Design, FPGA Hardware & Acceleration, Edge AI & TinyML Systems, Smart Systems & Cyber-Physical IoT, and Open Silicon Innovation.',
        'Inclusive Junior & Senior Judging: Evaluated 1st- and 2nd-year students separately from senior teams so beginners competed fairly alongside experienced builders.',
        'Industry Evaluation & Career Outcomes: Assessed by faculty and industry experts on live prototype functionality, awarding top teams a ₹5,000 cash prize pool, trophies, and core VLSI internship opportunities.',
        'Winners: V.S.B. College of Engineering Technical Campus',
        'Runner-up: Global Institute of Engineering and Technology (GIET)'
      ],
      outcomes: [
        'Hands-On VLSI & Hardware Prototyping: Students translated theoretical digital design and embedded concepts into functional RTL code, FPGA implementations, and working hardware prototypes under a 24-hour deadline.',
        'Industry & Peer Networking: Participants built professional connections with semiconductor industry evaluators, faculty mentors, and fellow student innovators from competing institutions across the country.',
        'Agile Teamwork & Problem-Solving: Teams strengthened their ability to debug hardware-software integration issues, manage time under pressure, and pitch technical solutions effectively to an expert jury.'
      ]
    }
  };

  /**
   * Normalize a Supabase event row into a consistent format
   */
  function normalizeSupabaseEvent(row) {
    if (!row) return null;
    var eventDate = new Date(row.event_date);
    var months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    var hasValidDate = !isNaN(eventDate.getTime());
    var dayStr = hasValidDate ? String(eventDate.getDate()).padStart(2, '0') : '--';
    var monthStr = hasValidDate ? months[eventDate.getMonth()] : 'TBA';
    var yearStr = hasValidDate ? String(eventDate.getFullYear()) : '';

    var rowKey = String(row.id || '');
    var localPhotos = LOCAL_EVENT_GALLERIES[rowKey] || [];
    var localDetails = LOCAL_EVENT_DETAILS[rowKey] || {};
    var posterUrls = String(row.poster_url || '').split(/\s*,\s*/).map(function (u) { return u.trim(); }).filter(Boolean);
    var photos = localPhotos.length
      ? localPhotos.slice()
      : posterUrls.map(function (u, i) {
        return { src: u, alt: (row.title || 'Event') + (posterUrls.length > 1 ? ' photo ' + (i + 1) : ' poster') };
      });
    var posterUrl = localPhotos.length ? localPhotos[0].src : (posterUrls[0] || '');

    return Object.assign({
      id: row.id,
      title: row.title || '',
      category: row.category || 'event',
      event_type: row.event_type || 'Conducted by Department',
      event_date: row.event_date,
      dateLabel: row.date_label || row.dateLabel || (hasValidDate ? (dayStr + '.' + String(eventDate.getMonth() + 1).padStart(2, '0') + '.' + yearStr) : ''),
      event_time: row.event_time || '',
      end_date: row.end_date || null,
      venue: row.venue || '',
      description: row.description || '',
      poster_url: posterUrl,
      photos: photos,
      registration_url: row.registration_url || '',
      registration_deadline: row.registration_deadline || null,
      status: row.status || 'draft',
      created_at: row.created_at,
      updated_at: row.updated_at,
      // Formatted fields for display
      day: dayStr,
      month: monthStr,
      year: yearStr,
      // Legacy compat fields
      cat: row.category || 'event',
      desc: row.description || '',
      time: row.event_time || '',
      reg: !!(row.registration_url && row.registration_url.trim()),
      link: row.registration_url || '#'
    }, localDetails);
  }

  function isEventPast(ev, now) {
    if (!ev || ev.has_exact_date === false) return true;
    var raw = ev.end_date || ev.event_date;
    if (!raw) return true;
    var str = String(raw);
    var d = /^\d{4}-\d{2}-\d{2}$/.test(str) ? new Date(str + 'T00:00:00') : new Date(str);
    return isNaN(d.getTime()) ? true : d < now;
  }

  /**
   * Fallback hardcoded events using unified EVENTS_DATA
   */
  function getFallbackEvents(opts) {
    var source = (typeof window !== 'undefined' && Array.isArray(window.EVENTS_DATA))
      ? window.EVENTS_DATA
      : [];

    var now = new Date();
    now.setHours(0, 0, 0, 0);

    if (opts && opts.upcoming === true) {
      return source.filter(function (e) {
        if (e.has_exact_date === false) return false;
        return !isEventPast(e, now);
      }).sort(function (a, b) {
        return new Date(a.event_date) - new Date(b.event_date);
      });
    } else if (opts && opts.upcoming === false) {
      var dated = source.filter(function (e) {
        if (e.has_exact_date === false) return false;
        return isEventPast(e, now);
      });
      var undated = source.filter(function (e) {
        return e.has_exact_date === false;
      });

      // Sort dated events: newest first
      dated.sort(function (a, b) {
        return new Date(b.event_date) - new Date(a.event_date);
      });

      // Undated events ("Date: 2026") placed at the end
      return dated.concat(undated);
    }

    return source;
  }

  /* =========================================================================
     2. CATEGORY STYLING
     ========================================================================= */

  var CATEGORY_COLORS = {
    symposium: 'var(--accent)',
    talk: 'var(--accent)',
    workshop: 'var(--accent)',
    competition: 'var(--accent)',
    cultural: 'var(--accent)',
    alumni: 'var(--accent)',
    hackathon: 'var(--accent)',
    academic: 'var(--accent)',
    lecture: 'var(--accent)',
    career: 'var(--accent)',
    event: 'var(--accent)'
  };

  var CATEGORY_ICONS = {
    symposium: 'fa-calendar-days',
    talk: 'fa-chalkboard-user',
    workshop: 'fa-screwdriver-wrench',
    competition: 'fa-code',
    cultural: 'fa-music',
    alumni: 'fa-user-group',
    hackathon: 'fa-code',
    academic: 'fa-graduation-cap',
    lecture: 'fa-chalkboard-user',
    career: 'fa-briefcase',
    event: 'fa-calendar-days'
  };

  function getCategoryColor(cat) {
    return CATEGORY_COLORS[cat] || 'var(--accent)';
  }

  function getCategoryIcon(cat) {
    return CATEGORY_ICONS[cat] || 'fa-calendar-days';
  }

  /* =========================================================================
     3. EVENT CARD RENDERER
     ========================================================================= */

  function isRegistrationClosed(ev) {
    if (!ev || !ev.registration_deadline) return false;
    var raw = String(ev.registration_deadline).trim();
    var deadline = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(raw + 'T23:59:59') : new Date(raw);
    return !isNaN(deadline.getTime()) && deadline < new Date();
  }

  function getExternalRegistrationInfo(ev) {
    if (!ev || !ev.registration_url) return null;
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    if (isEventPast(ev, now) || isRegistrationClosed(ev)) return null;
    var href = safeHttpUrl(ev.registration_url);
    if (!href) return null;
    try {
      var parsed = new URL(href);
      var currentHost = (typeof window !== 'undefined' && window.location && window.location.hostname)
        ? window.location.hostname.toLowerCase()
        : '';
      if (currentHost && parsed.hostname.toLowerCase() === currentHost) return null;
      return {
        href: href,
        domain: parsed.hostname,
        note: 'Registration continues on the workshop website (' + parsed.hostname + ').'
      };
    } catch (_) {
      return null;
    }
  }

  function renderEventCard(ev) {
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    var isPast = isEventPast(ev, now);
    var descText = ev.desc || ev.description || '';
    if (descText.length > 180) {
      descText = descText.substring(0, 175) + '…';
    }

    var regButton = '';
    var registrationHref = safeHttpUrl(ev.registration_url);
    var regClosed = isRegistrationClosed(ev);
    var externalReg = getExternalRegistrationInfo(ev);
    if (ev.reg && regClosed) {
      regButton = '<span class="ds-tag">' + (isPast ? 'Completed' : 'Registration closed') + '</span>';
    } else if (ev.reg && registrationHref) {
      regButton = '<div class="ds-reg-block">' +
        '<a href="' + escapeHtml(registrationHref) + '" target="_blank" rel="noopener noreferrer" class="relative z-10 btn-primary text-xs"><i class="fa-solid fa-arrow-up-right-from-square text-[10px]" aria-hidden="true"></i> Register now</a>' +
        (externalReg ? '<p class="ds-reg-note">' + escapeHtml(externalReg.note) + '</p>' : '') +
        '</div>';
    } else if (ev.reg) {
      regButton = '<span class="ds-tag">Registration link unavailable</span>';
    } else {
      regButton = '<span class="ds-tag">' + (isPast ? 'Completed' : 'Free entry') + '</span>';
    }

    var typeBadge = '';
    if (ev.event_type === 'Conducted by Department' && isPast) {
      typeBadge = '<span class="ds-tag ds-tag--accent">Conducted by department</span>';
    } else if (ev.event_type === 'Participated') {
      typeBadge = '<span class="ds-tag">Participated</span>';
    }

    var dateColHtml = ev.has_exact_date === false
      ? '<div class="ds-event-date"><span class="ds-event-day">2026</span><span class="ds-event-month">Year only</span></div>'
      : '<div class="ds-event-date"><span class="ds-event-day">' + escapeHtml(ev.day) + '</span><span class="ds-event-month">' + escapeHtml(ev.month) + ' ' + escapeHtml(ev.year) + '</span></div>';

    var rawPoster = ev.poster_url || (Array.isArray(ev.photos) && ev.photos[0] && ev.photos[0].src) || '';
    var normalizedPoster = normalizeRelativeAsset(rawPoster);
    var posterHtml = '';
    var posterSrc = safeHttpUrl(normalizedPoster, true);
    if (posterSrc) {
      posterHtml = '<div class="ds-event-thumb">' +
        '<img src="' + escapeHtml(posterSrc) + '" alt="' + escapeHtml(stripEmDash(ev.title)) + ' poster" width="128" height="80" loading="lazy" decoding="async" onerror="this.parentNode.style.display=\'none\'">' +
        '</div>';
    }

    var dateLabelHtml = ev.dateLabel
      ? '<span><i class="fa-solid fa-calendar mr-1.5" style="color:var(--accent)" aria-hidden="true"></i>' + escapeHtml(stripEmDash(ev.dateLabel)) + '</span>'
      : '';

    var detailsButton = '';
    if (ev.id) {
      var inPagesDir = typeof window !== 'undefined' && window.location && /\/pages\//i.test(window.location.pathname || '');
      var detailHref = (inPagesDir ? 'event-detail.html' : 'pages/event-detail.html') + '?id=' + encodeURIComponent(ev.id);
      detailsButton = '<a href="' + detailHref + '" class="relative z-10 text-link text-link--accent">Details <i class="fa-solid fa-arrow-right text-[10px]" aria-hidden="true"></i></a>';
    }

    return [
      '<article class="ev-card ds-event-row relative interactive-detail-card cursor-pointer" data-event-id="' + escapeHtml(ev.id) + '">',
      '<button type="button" class="card-hitbox-btn" aria-haspopup="dialog" aria-label="View details of ' + escapeHtml(stripEmDash(ev.title)) + '"></button>',
      dateColHtml,
      '<div class="ds-event-main">',
      '<div class="flex flex-wrap items-center gap-2 mb-2">',
      '<span class="ds-tag">' + escapeHtml(ev.cat || ev.category) + '</span>',
      typeBadge,
      '</div>',
      '<h3 class="ds-row-title">' + escapeHtml(stripEmDash(ev.title)) + '</h3>',
      '<p class="ds-row-desc">' + escapeHtml(stripEmDash(descText)) + '</p>',
      '<p class="ds-row-meta">',
      '<span><i class="fa-solid fa-location-dot mr-1.5" style="color:var(--accent)" aria-hidden="true"></i>' + escapeHtml(stripEmDash(ev.venue || 'SIET Campus')) + '</span>',
      dateLabelHtml,
      '</p>',
      '</div>',
      '<div class="ds-event-side">',
      posterHtml,
      '<div class="ds-row-actions">',
      regButton,
      detailsButton,
      '</div>',
      '</div>',
      '</article>'
    ].join('');
  }

  /* =========================================================================
     4. UTILITY
     ========================================================================= */

  function stripEmDash(value) {
    return String(value == null ? '' : value).replace(/\s*\u2014\s*/g, ' - ');
  }

  function normalizeRelativeAsset(value) {
    var raw = String(value || '').trim();
    if (!raw || /^(?:https?:|data:|blob:|\/\/)/i.test(raw)) return raw;
    var inPagesDir = typeof window !== 'undefined' && window.location && /\/pages\//i.test((window.location.pathname || '').replace(/\\/g, '/'));
    if (!inPagesDir && raw.indexOf('../assets/') === 0) {
      return raw.slice(3);
    }
    if (inPagesDir && raw.indexOf('assets/') === 0) {
      return '../' + raw;
    }
    return raw;
  }

  function escapeHtml(value) {
    return window.escapeHtml(value);
  }

  function safeHttpUrl(value, allowRelative) {
    var raw = String(value || '').trim();
    if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return '';
    // Allow local relative asset paths on both file:// and HTTP origins without scheme checks failing on file:.
    var hasExplicitScheme = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw);
    if (!hasExplicitScheme) {
      return allowRelative ? raw : '';
    }
    if (!/^https?:\/\//i.test(raw)) return '';
    try {
      var parsed = new URL(raw);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') ? parsed.href : '';
    } catch (error) {
      return '';
    }
  }

  /* =========================================================================
     5. EXPORT
     ========================================================================= */

  window.EventsManager = {
    fetchEvents: fetchEvents,
    getLastFetchStatus: getLastFetchStatus,
    fetchEventById: fetchEventById,
    renderEventCard: renderEventCard,
    getCategoryColor: getCategoryColor,
    getCategoryIcon: getCategoryIcon,
    CATEGORY_COLORS: CATEGORY_COLORS,
    CATEGORY_ICONS: CATEGORY_ICONS,
    getFallbackEvents: getFallbackEvents,
    getExternalRegistrationInfo: getExternalRegistrationInfo
  };

})(typeof window !== 'undefined' ? window : this);
