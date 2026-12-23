// VLSI student leaderboard: top-3 podium + ranked cards list.

function getStudentDetailHref(student) {
  var identifier = student.id || student.name || '';
  var url = new URL('student-detail.html', window.location.href);
  url.searchParams.set('id', identifier);
  return url.href;
}

function resolveStudentPhoto(student) {
  var primary = student.photoUrl || student.image || '';
  var fallback = student.image || '';
  if (typeof resolveSupabaseImageUrl === 'function') {
    return resolveSupabaseImageUrl(primary, 'students', fallback);
  }
  if (typeof getLocalAssetFallback === 'function') {
    return getLocalAssetFallback(fallback, 'students');
  }
  return primary || fallback;
}

function getInitials(name) {
  var parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getPhotoHtml(student, size) {
  var sz = size || 44;
  var initials = getInitials(student.name);
  var src = resolveStudentPhoto(student);
  var fallbackDiv = '<div class="leaderboard-avatar-fallback" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * 0.36) + 'px">' + window.escapeHtml(initials) + '</div>';

  if (!src) return '<div class="leaderboard-avatar" style="width:' + sz + 'px;height:' + sz + 'px">' + fallbackDiv + '</div>';

  var localFallback = '';
  if (typeof getLocalAssetFallback === 'function') {
    localFallback = getLocalAssetFallback(student.image || '', 'students');
  }

  return '<div class="leaderboard-avatar" style="width:' + sz + 'px;height:' + sz + 'px">' +
    fallbackDiv +
    '<img src="' + window.escapeHtml(src) + '" alt="' + window.escapeHtml(student.name) + '" ' +
    'width="' + sz + '" height="' + sz + '" decoding="async"' + (sz <= 48 ? ' loading="lazy"' : '') + ' ' +
    'class="leaderboard-avatar-img object-top" style="width:' + sz + 'px;height:' + sz + 'px" ' +
    'data-fallback="' + window.escapeHtml(localFallback) + '" ' +
    'onerror="if(this.dataset.fallback&&!this.dataset.tried&&this.src!==this.dataset.fallback){this.dataset.tried=\'1\';this.src=this.dataset.fallback;}else{this.style.display=\'none\';}">' +
    '</div>';
}

function formatStudentYear(student) {
  var raw = String((student && student.year) || '').trim();
  if (raw) {
    return raw.toLowerCase().indexOf('year') !== -1 ? raw : (raw + ' Year');
  }
  var token = String((student && student.yearToken) || '').trim().toUpperCase();
  if (token === 'I' || token === 'II' || token === 'III' || token === 'IV') {
    return token + ' Year';
  }
  return '';
}

function formatProjectCount(count) {
  var n = count || 0;
  return n + (n === 1 ? ' project' : ' projects');
}

function getMedalSvg(place) {
  var palettes = {
    1: { ribbonA: '#d97706', ribbonB: '#f59e0b', rim: '#b45309', face: '#fbbf24', inner: '#fef3c7', text: '#78350f' },
    2: { ribbonA: '#78716c', ribbonB: '#a8a29e', rim: '#57534e', face: '#e7e5e4', inner: '#f5f5f4', text: '#44403c' },
    3: { ribbonA: '#9a3412', ribbonB: '#c2631c', rim: '#7c2d12', face: '#d97706', inner: '#ffedd5', text: '#ffffff' }
  };
  var p = palettes[place] || palettes[3];
  return [
    '<svg class="lbv2-medal-svg" width="32" height="38" viewBox="0 0 32 38" fill="none" aria-hidden="true">',
      '<path d="M9 2h5.5l2.5 11h-4.5L9 2z" fill="' + p.ribbonA + '"/>',
      '<path d="M23 2h-5.5L15 13h4.5L23 2z" fill="' + p.ribbonB + '"/>',
      '<circle cx="16" cy="24" r="11" fill="' + p.face + '" stroke="' + p.rim + '" stroke-width="1.5"/>',
      '<circle cx="16" cy="24" r="8" stroke="' + p.inner + '" stroke-opacity="0.7" stroke-width="1"/>',
      '<text x="16" y="28" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="' + p.text + '">' + place + '</text>',
    '</svg>'
  ].join('');
}

function renderSkillTags(projects) {
  var list = Array.isArray(projects) ? projects : [];
  if (!list.length) return '';

  var unique = [];
  var seen = {};
  list.forEach(function (p) {
    var key = String(p.categoryLabel || p.category || '').trim().toLowerCase();
    if (!key || seen[key]) return;
    seen[key] = true;
    unique.push({
      label: String(p.categoryLabel || p.category || '').trim(),
      isSmall: key.indexOf('small project') !== -1 || p.basePoints === 0
    });
  });

  var visible = unique.slice(0, 2);
  var remaining = unique.length - visible.length;
  var fullList = unique.map(function (c) { return c.label; }).join(', ');

  var html = visible.map(function (item) {
    var cls = item.isSmall ? 'lbv2-chip lbv2-chip--small' : 'lbv2-chip';
    return '<span class="' + cls + '" title="' + window.escapeHtml(item.label) + '">' + window.escapeHtml(item.label) + '</span>';
  }).join('');

  if (remaining > 0) {
    html += '<span class="lbv2-chip lbv2-chip--more" title="' + window.escapeHtml(fullList) + '">+' + remaining + '</span>';
  }
  return html;
}

function renderPodiumSlot(student, placeNum) {
  var rankLabels = { 1: '1st', 2: '2nd', 3: '3rd' };
  var scoring = student.scoring || {};
  var projectsText = formatProjectCount(scoring.projectCount);
  var detailHref = window.escapeHtml(getStudentDetailHref(student));

  return [
    '<div class="lbv2-podium-slot lbv2-podium-slot--' + placeNum + '">',
      '<a href="' + detailHref + '" class="lbv2-podium-card">',
        '<div class="lbv2-podium-medal">' + getMedalSvg(placeNum) + '</div>',
        '<div class="lbv2-podium-photo">' + getPhotoHtml(student, 64) + '</div>',
        '<div class="lbv2-podium-name" title="' + window.escapeHtml(student.name) + '">' + window.escapeHtml(student.name) + '</div>',
        '<div class="lbv2-podium-points">' + student.totalPoints + ' pts</div>',
        '<div class="lbv2-podium-projects"><i class="fa-solid fa-microchip" aria-hidden="true"></i><span>' + projectsText + '</span></div>',
      '</a>',
      '<div class="lbv2-podium-block" aria-hidden="true">' + rankLabels[placeNum] + '</div>',
    '</div>'
  ].join('');
}

function renderPodium(top3) {
  var podium = document.getElementById('leaderboard-podium');
  if (!podium) return;

  if (!Array.isArray(top3) || !top3.length) {
    podium.replaceChildren();
    podium.classList.add('hidden');
    return;
  }

  // Display order places 1st centered between 2nd and 3rd on desktop/tablet.
  var displayOrder = top3.length === 3 ? [1, 0, 2] : (top3.length === 2 ? [1, 0] : [0]);
  var html = displayOrder.map(function (idx) {
    return top3[idx] ? renderPodiumSlot(top3[idx], idx + 1) : '';
  }).join('');

  podium.innerHTML = html;
  podium.classList.remove('hidden');
}

function renderStudentRow(student) {
  var scoring = student.scoring || {};
  var detailHref = window.escapeHtml(getStudentDetailHref(student));
  var yearLabel = formatStudentYear(student);
  var projectsText = formatProjectCount(scoring.projectCount);
  var chipsHtml = renderSkillTags(scoring.projects);

  return [
    '<a href="' + detailHref + '" class="lbv2-card" role="listitem">',
      '<div class="lbv2-rank">#' + student.rank + '</div>',
      '<div class="lbv2-card-photo">' + getPhotoHtml(student, 44) + '</div>',
      '<div class="lbv2-card-main">',
        '<div class="lbv2-card-top">',
          '<span class="lbv2-card-name" title="' + window.escapeHtml(student.name) + '">' + window.escapeHtml(student.name) + '</span>',
          yearLabel ? '<span class="lbv2-year-tag">' + window.escapeHtml(yearLabel) + '</span>' : '',
        '</div>',
        '<div class="lbv2-chips">' + chipsHtml + '</div>',
      '</div>',
      '<div class="lbv2-card-stats">',
        '<div class="lbv2-card-points">' + student.totalPoints + ' pts</div>',
        '<div class="lbv2-card-projects">' + projectsText + '</div>',
      '</div>',
    '</a>'
  ].join('');
}

function renderRankList(students) {
  var wrap = document.getElementById('leaderboard-list-wrap');
  var listEl = document.getElementById('leaderboard-list');
  if (!wrap || !listEl) return;

  if (!Array.isArray(students) || !students.length) {
    listEl.replaceChildren();
    wrap.classList.add('hidden');
    return;
  }

  listEl.innerHTML = students.map(renderStudentRow).join('');
  wrap.classList.remove('hidden');
}

function triggerConfetti() {
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  var host = document.querySelector('.lbv2-section') || document.body;
  var rootStyle = window.getComputedStyle(document.documentElement);
  var accent = rootStyle.getPropertyValue('--accent').trim() || '#665d53';
  var accentHover = rootStyle.getPropertyValue('--accent-hover').trim() || '#4a433b';
  var colors = ['#d97706', accent, '#665d53', accentHover, '#d6cfc2'];
  var wrapper = document.createElement('div');
  wrapper.className = 'lbv2-confetti-layer';
  wrapper.setAttribute('aria-hidden', 'true');
  host.appendChild(wrapper);

  var timers = [];
  for (var i = 0; i < 36; i++) {
    (function (idx) {
      timers.push(setTimeout(function () {
        if (!wrapper.parentNode) return;
        var piece = document.createElement('div');
        piece.className = 'confetti';
        piece.style.left = (Math.random() * 96) + '%';
        piece.style.background = colors[idx % colors.length];
        piece.style.animationDuration = (1.6 + Math.random() * 0.9) + 's';
        var size = 6 + Math.random() * 6;
        piece.style.width = size + 'px';
        piece.style.height = size + 'px';
        wrapper.appendChild(piece);
      }, idx * 18));
    })(i);
  }

  setTimeout(function () {
    timers.forEach(clearTimeout);
    if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
  }, 3000);
}

function scheduleConfettiOnView(targetEl) {
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || leaderboardState.celebrated || !targetEl) return;

  function celebrate() {
    if (leaderboardState.celebrated) return;
    leaderboardState.celebrated = true;
    targetEl.classList.add('lbv2-animate');
    triggerConfetti();
  }

  if (typeof IntersectionObserver !== 'function') {
    celebrate();
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    var visible = entries.some(function (entry) { return entry.isIntersecting; });
    if (!visible) return;
    observer.disconnect();
    celebrate();
  }, { threshold: 0.15 });

  observer.observe(targetEl);
}

var leaderboardState = {
  allStudents: [],
  rankedStudents: [],
  currentYearFilter: 'all',
  currentSearch: '',
  controlsBound: false,
  celebrated: false
};

function isRankedStudent(student) {
  if (!student) return false;
  if ((student.totalPoints || 0) > 0) return true;
  var projectsMap = (typeof window !== 'undefined' && window.STUDENT_PROJECTS) ? window.STUDENT_PROJECTS : {};
  var key = String(student.name || '').trim().toLowerCase();
  return Array.isArray(projectsMap[key]) && projectsMap[key].length > 0;
}

function getYearToken(student) {
  var text = String(student.year || student.yearToken || '').toUpperCase();
  if (text.includes('IV')) return 'IV';
  if (text.includes('III')) return 'III';
  if (text.includes('II') && !text.includes('III')) return 'II';
  if (/\bI\b/.test(text) || text === 'I') return 'I';
  return 'UNKNOWN';
}

function applyLeaderboardFilters() {
  var rankedStudents = leaderboardState.rankedStudents;
  var stats = document.getElementById('leaderboard-stats');
  var emptyEl = document.getElementById('leaderboard-empty');
  var emptyMsgEl = document.getElementById('leaderboard-empty-message');
  var podium = document.getElementById('leaderboard-podium');
  var wrap = document.getElementById('leaderboard-list-wrap');

  var filtered = rankedStudents.filter(function (s) {
    var yearMatch = leaderboardState.currentYearFilter === 'all' || getYearToken(s) === leaderboardState.currentYearFilter;
    var q = leaderboardState.currentSearch.toLowerCase().trim();
    var searchMatch = !q || (s.name && s.name.toLowerCase().includes(q));
    return yearMatch && searchMatch;
  });

  var currentRank = 1;
  filtered.forEach(function (s, i) {
    if (i > 0 && s.totalPoints === filtered[i - 1].totalPoints &&
        s.advancedProjectCount === filtered[i - 1].advancedProjectCount &&
        s.projectCount === filtered[i - 1].projectCount) {
      s.rank = filtered[i - 1].rank;
    } else {
      s.rank = currentRank;
    }
    currentRank = i + 2;
  });

  if (stats) {
    stats.textContent = filtered.length + ' of ' + rankedStudents.length + ' ranked students';
  }

  if (!filtered.length) {
    if (podium) {
      podium.replaceChildren();
      podium.classList.add('hidden');
    }
    if (wrap) wrap.classList.add('hidden');
    if (emptyMsgEl) emptyMsgEl.textContent = 'No students found';
    if (emptyEl) emptyEl.classList.remove('hidden');
    return;
  }

  if (emptyEl) emptyEl.classList.add('hidden');
  renderPodium(filtered.slice(0, 3));
  renderRankList(filtered.slice(3));
}

function clearLeaderboardFilters() {
  var yearFilterBtns = document.querySelectorAll('.filter-btn[data-year]');
  var searchInput = document.getElementById('leaderboard-search');

  leaderboardState.currentYearFilter = 'all';
  leaderboardState.currentSearch = '';

  yearFilterBtns.forEach(function (btn) {
    var isAll = btn.dataset.year === 'all';
    btn.classList.toggle('active', isAll);
    btn.setAttribute('aria-pressed', isAll ? 'true' : 'false');
  });

  if (searchInput) searchInput.value = '';
  applyLeaderboardFilters();
}

function bindLeaderboardControls() {
  if (leaderboardState.controlsBound) return;
  leaderboardState.controlsBound = true;

  var yearFilterBtns = document.querySelectorAll('.filter-btn[data-year]');
  var searchInput = document.getElementById('leaderboard-search');
  var retryBtn = document.getElementById('leaderboard-retry');
  var clearBtn = document.getElementById('leaderboard-clear-filters');

  yearFilterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      yearFilterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      leaderboardState.currentYearFilter = btn.dataset.year;
      applyLeaderboardFilters();
    });
  });

  var searchDebounce;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(function () {
        leaderboardState.currentSearch = searchInput.value.trim();
        applyLeaderboardFilters();
      }, 150);
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', function () {
      initLeaderboard();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', clearLeaderboardFilters);
  }
}

async function initLeaderboard() {
  var podium = document.getElementById('leaderboard-podium');
  var listEl = document.getElementById('leaderboard-list');
  var loadingEl = document.getElementById('leaderboard-loading');
  var errorEl = document.getElementById('leaderboard-error');
  var emptyEl = document.getElementById('leaderboard-empty');
  var wrapEl = document.getElementById('leaderboard-list-wrap');
  var noteEl = document.getElementById('leaderboard-note');

  if (!podium || !listEl) return;

  bindLeaderboardControls();

  if (loadingEl) loadingEl.classList.remove('hidden');
  if (errorEl) errorEl.classList.add('hidden');
  if (emptyEl) emptyEl.classList.add('hidden');
  if (noteEl) noteEl.classList.add('hidden');
  podium.classList.add('hidden');
  if (wrapEl) wrapEl.classList.add('hidden');

  try {
    var data = await window.fetchDepartmentData();
    var deptStatus = (typeof window.getDepartmentDataStatus === 'function') ? window.getDepartmentDataStatus() : {};
    var rawStudents = data.students || [];

    leaderboardState.allStudents = window.generateLeaderboard(rawStudents);
    leaderboardState.rankedStudents = leaderboardState.allStudents.filter(isRankedStudent);

    if (loadingEl) loadingEl.classList.add('hidden');
    applyLeaderboardFilters();
    if (noteEl) noteEl.classList.remove('hidden');
    if (window.UiStates) {
      window.UiStates.setOfflineNotice(podium, Boolean(deptStatus.offline || deptStatus.supabaseError), { onRetry: initLeaderboard });
    }

    if (typeof AOS !== 'undefined') AOS.refreshHard();

    if (leaderboardState.rankedStudents.length > 0) {
      scheduleConfettiOnView(podium);
    }
  } catch (err) {
    console.error('[Leaderboard] Error:', err);
    if (window.UiStates) window.UiStates.setOfflineNotice(podium, false);
    if (loadingEl) loadingEl.classList.add('hidden');
    podium.classList.add('hidden');
    if (wrapEl) wrapEl.classList.add('hidden');
    if (emptyEl) emptyEl.classList.add('hidden');
    if (noteEl) noteEl.classList.add('hidden');
    if (errorEl) {
      var msgEl = errorEl.querySelector('p');
      if (msgEl) {
        msgEl.textContent = (window.UiStates && window.UiStates.isOffline())
          ? 'You appear to be offline. Live updates could not be reached.'
          : 'Failed to load leaderboard data.';
      }
      errorEl.classList.remove('hidden');
    }
  }
}

document.addEventListener('DOMContentLoaded', initLeaderboard);
