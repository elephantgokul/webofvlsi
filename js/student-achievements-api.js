// js/student-achievements-api.js - Runtime Supabase fetch & cache layer for student_achievements
// Department of VLSI Design and Technology, SIET
// Uses existing window.supabaseClient (public anon key, SELECT only).

(function (window) {
  'use strict';

  var SELECT_FIELDS = 'id,event_id,student_id,course,tier,score,exam_centre,session,award_title,students(name,year,photo_url)';
  var cacheByEvent = Object.create(null);
  var pendingByEvent = Object.create(null);

  function getClient() {
    if (window.supabaseClient) return window.supabaseClient;
    if (typeof window.getSupabaseClient === 'function') return window.getSupabaseClient();
    return null;
  }

  function escapeHtml(value) {
    return window.escapeHtml(value);
  }

  function normalizeRow(row) {
    if (!row) return null;
    var student = row.students
      ? (Array.isArray(row.students) ? row.students[0] : row.students)
      : null;
    var parsedScore = (row.score !== null && row.score !== undefined && row.score !== '')
      ? Number(row.score)
      : null;
    if (Number.isNaN(parsedScore)) parsedScore = null;

    return {
      id: row.id,
      event_id: String(row.event_id || '').trim(),
      student_id: row.student_id,
      name: student && student.name ? String(student.name).trim() : '',
      year: student && student.year ? String(student.year).trim() : '',
      photo_url: student && student.photo_url ? String(student.photo_url).trim() : '',
      course: row.course ? String(row.course).trim() : null,
      tier: row.tier ? String(row.tier).trim() : null,
      score: parsedScore,
      exam_centre: row.exam_centre ? String(row.exam_centre).trim() : null,
      session: row.session ? String(row.session).trim() : null,
      award_title: row.award_title ? String(row.award_title).trim() : null
    };
  }

  /**
   * Fetch student_achievements rows for a single event_id, cached per event_id for the session.
   * @param {string} eventId
   * @returns {Promise<{data: Array, error: Error|null}>}
   */
  async function fetchStudentAchievements(eventId) {
    var id = String(eventId || '').trim();
    if (!id) return { data: [], error: null };

    if (Object.prototype.hasOwnProperty.call(cacheByEvent, id)) {
      return { data: cacheByEvent[id], error: null };
    }
    if (pendingByEvent[id]) {
      return pendingByEvent[id];
    }

    var client = getClient();
    if (!client) {
      return { data: [], error: new Error('Supabase client is not initialized.') };
    }

    pendingByEvent[id] = (async function () {
      try {
        var res = await client
          .from('student_achievements')
          .select(SELECT_FIELDS)
          .eq('event_id', id)
          .order('id', { ascending: true });

        if (res.error) throw res.error;

        var rows = Array.isArray(res.data)
          ? res.data.map(normalizeRow).filter(Boolean)
          : [];
        cacheByEvent[id] = rows;
        return { data: rows, error: null };
      } catch (err) {
        if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(err)) {
          console.error('[StudentAchievementsAPI] Failed to fetch "' + id + '":', err && err.message ? err.message : err);
        }
        return { data: [], error: err instanceof Error ? err : new Error(String(err)) };
      } finally {
        delete pendingByEvent[id];
      }
    })();

    return pendingByEvent[id];
  }

  /**
   * Batch fetch multiple event_ids in one Supabase query and populate per-event session cache.
   * @param {Array<string>} eventIds
   * @returns {Promise<{dataByEvent: Object, error: Error|null}>}
   */
  async function fetchStudentAchievementsBatch(eventIds) {
    var uniqueIds = [];
    var seen = Object.create(null);
    (Array.isArray(eventIds) ? eventIds : []).forEach(function (rawId) {
      var id = String(rawId || '').trim();
      if (id && !seen[id]) {
        seen[id] = true;
        uniqueIds.push(id);
      }
    });

    var result = Object.create(null);
    var missing = [];
    uniqueIds.forEach(function (id) {
      if (Object.prototype.hasOwnProperty.call(cacheByEvent, id)) {
        result[id] = cacheByEvent[id];
      } else {
        missing.push(id);
      }
    });

    if (missing.length === 0) {
      return { dataByEvent: result, error: null };
    }

    var client = getClient();
    if (!client) {
      return { dataByEvent: result, error: new Error('Supabase client is not initialized.') };
    }

    try {
      var res = await client
        .from('student_achievements')
        .select(SELECT_FIELDS)
        .in('event_id', missing)
        .order('id', { ascending: true });

      if (res.error) throw res.error;

      var grouped = Object.create(null);
      missing.forEach(function (id) { grouped[id] = []; });

      (Array.isArray(res.data) ? res.data : []).forEach(function (raw) {
        var row = normalizeRow(raw);
        if (row && row.event_id) {
          if (!grouped[row.event_id]) grouped[row.event_id] = [];
          grouped[row.event_id].push(row);
        }
      });

      missing.forEach(function (id) {
        cacheByEvent[id] = grouped[id];
        result[id] = grouped[id];
      });

      return { dataByEvent: result, error: null };
    } catch (err) {
      if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(err)) {
        console.error('[StudentAchievementsAPI] Batch fetch failed:', err && err.message ? err.message : err);
      }
      return { dataByEvent: result, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  function getCachedStudentAchievements(eventId) {
    var id = String(eventId || '').trim();
    return Object.prototype.hasOwnProperty.call(cacheByEvent, id) ? cacheByEvent[id] : null;
  }

  /* =========================================================================
     UI RENDERING HELPERS (Preserves existing design, layout & styling)
     ========================================================================= */

  var TIER_CONFIG = {
    'Elite + Gold': {
      label: 'Elite + Gold',
      headingClass: 'text-amber-600',
      iconHtml: '<i class="fa-solid fa-medal text-amber-500" aria-hidden="true"></i>',
      borderClass: 'border-amber-400',
      scoreClass: 'text-amber-600'
    },
    'Elite + Silver': {
      label: 'Elite + Silver',
      headingClass: 'text-slate-600',
      iconHtml: '<i class="fa-solid fa-medal text-slate-400" aria-hidden="true"></i>',
      borderClass: 'border-slate-300',
      scoreClass: 'text-slate-700'
    },
    'Elite': {
      label: 'Elite',
      headingClass: 'text-emerald-700',
      iconHtml: '<i class="fa-solid fa-award text-emerald-600" aria-hidden="true"></i>',
      borderClass: 'border-emerald-400',
      scoreClass: 'text-emerald-700'
    },
    'Passed': {
      label: 'Successfully Completed / Passed',
      headingClass: 'text-blue-700',
      iconHtml: '<i class="fa-solid fa-circle-check text-blue-600" aria-hidden="true"></i>',
      borderClass: 'border-blue-300',
      scoreClass: 'text-blue-700'
    }
  };
  var TIER_ORDER = ['Elite + Gold', 'Elite + Silver', 'Elite', 'Passed'];

  function sortRowsByScoreDesc(rows) {
    return rows.slice().sort(function (a, b) {
      var sa = typeof a.score === 'number' ? a.score : -1;
      var sb = typeof b.score === 'number' ? b.score : -1;
      if (sb !== sa) return sb - sa;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
  }

  function renderNptelModalHtml(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      return '<p class="text-xs text-slate-500 italic">No student certification records available at the moment.</p>';
    }

    var coursesMap = Object.create(null);
    rows.forEach(function (row) {
      var courseName = row.course || 'General';
      if (!coursesMap[courseName]) coursesMap[courseName] = [];
      coursesMap[courseName].push(row);
    });

    var preferredOrder = ['AI driven Perception, Learning and Mapping for Drones', 'TCAD'];
    var courseNames = Object.keys(coursesMap).sort(function (a, b) {
      var ia = preferredOrder.indexOf(a);
      var ib = preferredOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    var courseBlocks = courseNames.map(function (courseName) {
      var courseRows = coursesMap[courseName];
      var isTcad = courseName.toUpperCase() === 'TCAD';
      var courseIcon = isTcad
        ? '<i class="fa-solid fa-microchip text-blue-600" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-robot text-blue-600" aria-hidden="true"></i>';

      var tierMap = Object.create(null);
      courseRows.forEach(function (row) {
        var tierKey = row.tier || 'Passed';
        if (!tierMap[tierKey]) tierMap[tierKey] = [];
        tierMap[tierKey].push(row);
      });

      var tiers = Object.keys(tierMap).sort(function (a, b) {
        var ia = TIER_ORDER.indexOf(a);
        var ib = TIER_ORDER.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.localeCompare(b);
      });

      var tierHtml = tiers.map(function (tierKey, idx) {
        var cfg = TIER_CONFIG[tierKey] || {
          label: tierKey,
          headingClass: 'text-slate-700',
          iconHtml: '<i class="fa-solid fa-award text-blue-600" aria-hidden="true"></i>',
          borderClass: 'border-slate-300',
          scoreClass: 'text-blue-700'
        };
        var sorted = sortRowsByScoreDesc(tierMap[tierKey]);
        var spacingCls = idx === 0 ? 'mt-2.5' : 'mt-3';
        var rowSpaceCls = sorted.length > 1 ? 'space-y-2' : 'space-y-1.5';

        var studentItems = sorted.map(function (r) {
          var scoreHtml = (typeof r.score === 'number')
            ? ' <span class="text-xs font-semibold ' + cfg.scoreClass + ' ml-1">' + escapeHtml(r.score) + '%</span>'
            : '';
          var centreHtml = '';
          if (r.exam_centre) {
            var centreLabel = r.exam_centre + (r.session ? ' \u2013 ' + r.session : '');
            centreHtml = '<span class="text-[11px] text-slate-500 break-words">' + escapeHtml(centreLabel) + '</span>';
          }
          return '<div class="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">' +
            '<span class="font-medium text-slate-800">' + escapeHtml(r.name) + scoreHtml + '</span>' +
            centreHtml +
            '</div>';
        }).join('');

        return '<div class="' + spacingCls + '">' +
          '<div class="flex items-center gap-1.5 ' + cfg.headingClass + ' font-semibold text-xs mb-1.5">' + cfg.iconHtml + ' ' + escapeHtml(cfg.label) + '</div>' +
          '<div class="' + rowSpaceCls + ' pl-4 border-l-2 ' + cfg.borderClass + '">' + studentItems + '</div>' +
          '</div>';
      }).join('');

      return '<div class="p-3 bg-slate-50 rounded-xl border border-slate-200/70">' +
        '<div class="flex items-center gap-2 mb-2 font-semibold text-slate-900 text-sm">' + courseIcon + '<span>' + escapeHtml(courseName) + '</span></div>' +
        tierHtml +
        '</div>';
    }).join('');

    return '<div class="space-y-4 text-xs text-slate-700">' + courseBlocks + '</div>';
  }

  function renderNptelSummary(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      return 'Student records currently unavailable.';
    }
    var dronesRows = rows.filter(function (r) { return r.course && r.course !== 'TCAD'; });
    var tcadRows = rows.filter(function (r) { return r.course === 'TCAD'; });
    var gold = sortRowsByScoreDesc(dronesRows.filter(function (r) { return r.tier === 'Elite + Gold'; }));
    var silver = sortRowsByScoreDesc(dronesRows.filter(function (r) { return r.tier === 'Elite + Silver'; }));
    var eliteCount = dronesRows.filter(function (r) { return r.tier === 'Elite'; }).length;
    var passedCount = dronesRows.filter(function (r) { return r.tier === 'Passed'; }).length;

    var parts = [];
    if (gold.length) parts.push(escapeHtml(gold[0].name) + ' (' + escapeHtml(gold[0].score) + '% Gold)');
    if (silver.length) parts.push(escapeHtml(silver[0].name) + ' (' + escapeHtml(silver[0].score) + '% Silver)');
    if (eliteCount || passedCount) {
      parts.push(eliteCount + ' Elite Scorers &amp; ' + passedCount + ' Passed in Drones');
    }
    var summary = parts.join(', ');
    if (tcadRows.length) {
      summary += (summary ? '; ' : '') + tcadRows.map(function (r) { return escapeHtml(r.name); }).join(', ') + ' in TCAD';
    }
    summary += ' (' + rows.length + ' Students)';
    return summary;
  }

  function getUniqueCentres(rows) {
    var centres = [];
    var seen = Object.create(null);
    (Array.isArray(rows) ? rows : []).forEach(function (r) {
      if (r.exam_centre && !seen[r.exam_centre]) {
        seen[r.exam_centre] = true;
        centres.push(r.exam_centre);
      }
    });
    return centres;
  }

  var NEUROMORPHIC_WINNERS = ['Tharun M', 'Sri Ram M R', 'Sanjeev GH'];
  var NEUROMORPHIC_EXTRA_PARTICIPANTS = ['Tharun RM', 'Dhivya GB', 'Harini D'];

  function appendUniqueExactNames(baseNames, extraNames) {
    var result = [];
    var seen = Object.create(null);
    function add(raw) {
      var name = String(raw || '').trim();
      var key = name.toLowerCase();
      if (!name || seen[key]) return;
      seen[key] = true;
      result.push(name);
    }
    baseNames.forEach(add);
    extraNames.forEach(add);
    return result;
  }

  function renderNeuromorphicBodyHtml(rows) {
    var safeRows = Array.isArray(rows) ? rows : [];
    var participationNames = appendUniqueExactNames(
      safeRows.filter(function (r) { return !r.tier || r.tier === 'Participation'; })
        .map(function (p) { return p.name; }),
      NEUROMORPHIC_EXTRA_PARTICIPANTS
    );

    var lines = [
      '&bull; <strong>Winners:</strong> ' + NEUROMORPHIC_WINNERS.map(escapeHtml).join(', ')
    ];
    if (participationNames.length > 0) {
      lines.push('&bull; <strong>Participation Certificates:</strong> ' + participationNames.map(escapeHtml).join(', '));
    }
    return lines.join('<br>\n');
  }

  function renderNeuromorphicSummaryHtml(rows) {
    var existingNames = (Array.isArray(rows) ? rows : []).map(function (r) { return r && r.name; });
    var allParticipants = appendUniqueExactNames(existingNames, NEUROMORPHIC_EXTRA_PARTICIPANTS);
    return [
      '<p class="text-[11px] text-slate-600 mb-1"><strong class="text-slate-800">Winners:</strong> ' +
        NEUROMORPHIC_WINNERS.map(escapeHtml).join(', ') + '</p>',
      '<p class="text-[11px] text-slate-500"><strong class="text-slate-700">Participants:</strong> ' +
        allParticipants.map(escapeHtml).join(', ') + '</p>'
    ].join('\n');
  }

  function renderNccCampsBodyHtml(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      return '<span class="text-slate-400 italic">No cadet records available.</span>';
    }
    var groups = Object.create(null);
    var groupOrder = [];
    rows.forEach(function (r) {
      var title = r.award_title || 'National NCC Camp';
      var parts = title.split(' - ');
      var rank = parts.length > 1 ? parts[0].trim() : '';
      var camp = parts.length > 1 ? parts.slice(1).join(' - ').trim() : title;
      if (!groups[camp]) {
        groups[camp] = [];
        groupOrder.push(camp);
      }
      groups[camp].push(rank ? (rank + ' ' + r.name) : r.name);
    });

    return groupOrder.map(function (camp) {
      return '&bull; <strong>' + escapeHtml(camp) + ':</strong> ' + groups[camp].map(escapeHtml).join(', ');
    }).join('<br>\n');
  }

  function formatRankName(row) {
    var title = row.award_title || '';
    var parts = title.split(' - ');
    var rank = parts.length > 1 ? parts[0].trim() : '';
    return rank ? (rank + ' ' + row.name) : row.name;
  }

  function renderFooterListHtml(rows, mode) {
    if (mode === 'neuromorphic-summary') {
      return renderNeuromorphicSummaryHtml(rows);
    }
    if (!Array.isArray(rows) || rows.length === 0) {
      return '<span class="text-slate-400 italic">Student details unavailable</span>';
    }
    if (mode === 'nptel-summary') {
      return renderNptelSummary(rows);
    }
    if (mode === 'neuromorphic') {
      return renderNeuromorphicBodyHtml(rows);
    }
    if (mode === 'neuromorphic-summary') {
      return renderNeuromorphicSummaryHtml(rows);
    }
    if (mode === 'ncc-camps-body') {
      return renderNccCampsBodyHtml(rows);
    }
    if (mode === 'ncc-ranks') {
      return rows.map(function (r) { return escapeHtml(formatRankName(r)); }).join(', ');
    }
    if (mode === 'awards') {
      return rows.map(function (r) {
        if (!r.award_title) return escapeHtml(r.name);
        return escapeHtml(r.name + ' (' + r.award_title + ')');
      }).join(', ');
    }
    return rows.map(function (r) { return escapeHtml(r.name); }).join(', ');
  }

  var LOADING_HTML = '<span class="text-slate-400 inline-flex items-center gap-1.5"><i class="fa-solid fa-circle-notch fa-spin text-blue-500" aria-hidden="true"></i>Loading student details...</span>';

  function errorHtml(msg) {
    return '<span class="text-amber-600">' + escapeHtml(msg || 'Unable to load student details right now.') + '</span>';
  }

  window.fetchStudentAchievements = fetchStudentAchievements;
  window.fetchStudentAchievementsBatch = fetchStudentAchievementsBatch;
  window.getCachedStudentAchievements = getCachedStudentAchievements;
  window.StudentAchievementsUI = {
    LOADING_HTML: LOADING_HTML,
    errorHtml: errorHtml,
    escapeHtml: escapeHtml,
    renderNptelModalHtml: renderNptelModalHtml,
    renderNptelSummary: renderNptelSummary,
    getUniqueCentres: getUniqueCentres,
    renderNeuromorphicBodyHtml: renderNeuromorphicBodyHtml,
    renderNeuromorphicSummaryHtml: renderNeuromorphicSummaryHtml,
    renderNccCampsBodyHtml: renderNccCampsBodyHtml,
    renderFooterListHtml: renderFooterListHtml
  };

})(typeof window !== 'undefined' ? window : this);
