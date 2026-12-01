// js/leaderboard.js — VLSI Student Leaderboard (Leaderboard v2)
// Uses scoring.js for point calculation (unchanged scoring formulas & data loading)

function escapeHtml(value) {
  return (value == null ? '' : String(value)).replace(/[&<>"']/g, function (character) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
  });
}

function getStudentDetailHref(student) {
  var identifier = student.id || student.name || '';
  var url = new URL('student-detail.html', window.location.href);
  url.searchParams.set('id', identifier);
  return url.href;
}

function resolveStudentPhoto(student) {
  var primaryPhoto = student.photoUrl || student.image || '';
  var fallbackPhoto = student.image || '';
  if (typeof resolveSupabaseImageUrl === 'function') {
    return resolveSupabaseImageUrl(primaryPhoto, (typeof SUPABASE_BUCKETS !== 'undefined' ? SUPABASE_BUCKETS.students : 'photo'), fallbackPhoto);
  }
  if (typeof getLocalAssetFallback === 'function') {
    return getLocalAssetFallback(fallbackPhoto, 'students');
  }
  return primaryPhoto || fallbackPhoto;
}

function getPhotoHtml(student, size, classPrefix) {
  var sz = size || 40;
  var src = resolveStudentPhoto(student);
  var initials = String(student.name || '?').split(' ').map(function(w) { return w[0]; }).join('').substring(0, 2).toUpperCase();
  var fallbackDiv = '<div class="leaderboard-avatar-fallback" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * 0.38) + 'px">' + escapeHtml(initials) + '</div>';

  if (!src) return fallbackDiv;

  var localFallback = '';
  if (typeof getLocalAssetFallback === 'function') {
    localFallback = getLocalAssetFallback(student.image || '', 'students');
  }

  return '<div class="leaderboard-avatar' + (classPrefix ? ' ' + classPrefix : '') + '" style="width:' + sz + 'px;height:' + sz + 'px">' +
    fallbackDiv +
    '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(student.name) + '" ' +
    'class="leaderboard-avatar-img object-top" style="width:' + sz + 'px;height:' + sz + 'px" ' +
    'data-fallback="' + escapeHtml(localFallback) + '" ' +
    'onerror="if(this.dataset.fallback && !this.dataset.tried && this.src !== this.dataset.fallback){ this.dataset.tried=\'1\'; this.src = this.dataset.fallback; } else { this.style.display=\'none\'; }">' +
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

function renderCollapsedCategories(projects) {
  var list = Array.isArray(projects) ? projects : [];
  if (!list.length) return '';

  var unique = [];
  var seen = {};
  list.forEach(function(p) {
    var key = String(p.category || p.categoryLabel || '').trim().toLowerCase();
    if (!key || seen[key]) return;
    seen[key] = true;
    unique.push(p);
  });

  var maxVisible = 3;
  var visible = unique.slice(0, maxVisible);
  var remaining = unique.length - visible.length;

  var chipsHtml = visible.map(function(p) {
    var color = escapeHtml(p.categoryColor || '#1652c4');
    return '<span class="lbv2-chip" style="background:' + color + '15;color:' + color + ';border:1px solid ' + color + '30">' +
      escapeHtml(p.categoryLabel) + '</span>';
  }).join('');

  if (remaining > 0) {
    chipsHtml += '<span class="lbv2-chip lbv2-chip--more">+' + remaining + ' more</span>';
  }
  return chipsHtml;
}

function renderPodium(top3) {
  var podium = document.getElementById('leaderboard-podium');
  if (!podium) return;

  if (!Array.isArray(top3) || !top3.length) {
    podium.innerHTML = '';
    podium.classList.add('hidden');
    return;
  }

  var medals = ['🥇', '🥈', '🥉'];
  var rankLabels = ['1st', '2nd', '3rd'];
  // Podium order: 2nd (left) | 1st (center tallest) | 3rd (right)
  var displayOrder = top3.length === 3 ? [1, 0, 2] : (top3.length === 2 ? [1, 0] : [0]);

  var html = '';
  displayOrder.forEach(function(idx) {
    var student = top3[idx];
    if (!student) return;
    var placeNum = idx + 1;
    var scoring = student.scoring || {};
    var projectCount = scoring.projectCount || 0;
    var detailHref = escapeHtml(getStudentDetailHref(student));
    var projectsText = projectCount + (projectCount === 1 ? ' project' : ' projects');

    html += [
      '<div class="lbv2-podium-slot lbv2-podium-slot--' + placeNum + '">',
        '<a href="' + detailHref + '" class="lbv2-podium-card">',
          '<div class="lbv2-podium-medal" aria-hidden="true">' + medals[idx] + '</div>',
          '<div class="lbv2-podium-photo">' + getPhotoHtml(student, 64) + '</div>',
          '<div class="lbv2-podium-name" title="' + escapeHtml(student.name) + '">' + escapeHtml(student.name) + '</div>',
          '<div class="lbv2-podium-points">' + student.totalPoints + ' pts</div>',
          '<div class="lbv2-podium-projects"><i class="fa-solid fa-microchip" aria-hidden="true"></i><span>' + projectsText + '</span></div>',
        '</a>',
        '<div class="lbv2-podium-block" aria-hidden="true">' + rankLabels[idx] + '</div>',
      '</div>'
    ].join('');
  });

  podium.innerHTML = html;
  podium.classList.remove('hidden');
}

function renderRankList(students) {
  var wrap = document.getElementById('leaderboard-list-wrap');
  var listEl = document.getElementById('leaderboard-list');
  if (!wrap || !listEl) return;

  if (!Array.isArray(students) || !students.length) {
    listEl.innerHTML = '';
    wrap.classList.add('hidden');
    return;
  }

  var html = students.map(function(student) {
    var scoring = student.scoring || {};
    var detailHref = escapeHtml(getStudentDetailHref(student));
    var yearLabel = formatStudentYear(student);
    var projectCount = scoring.projectCount || 0;
    var projectsText = projectCount + (projectCount === 1 ? ' project' : ' projects');
    var chipsHtml = renderCollapsedCategories(scoring.projects);

    return [
      '<a href="' + detailHref + '" class="lbv2-card" role="listitem">',
        '<div class="lbv2-rank">#' + student.rank + '</div>',
        '<div class="lbv2-card-photo">' + getPhotoHtml(student, 44) + '</div>',
        '<div class="lbv2-card-main">',
          '<div class="lbv2-card-top">',
            '<span class="lbv2-card-name" title="' + escapeHtml(student.name) + '">' + escapeHtml(student.name) + '</span>',
            yearLabel ? '<span class="lbv2-year-tag">' + escapeHtml(yearLabel) + '</span>' : '',
          '</div>',
          chipsHtml ? '<div class="lbv2-chips">' + chipsHtml + '</div>' : '',
        '</div>',
        '<div class="lbv2-card-stats">',
          '<div class="lbv2-card-points">' + student.totalPoints + ' pts</div>',
          '<div class="lbv2-card-projects">' + projectsText + '</div>',
        '</div>',
      '</a>'
    ].join('');
  }).join('');

  listEl.innerHTML = html;
  wrap.classList.remove('hidden');
}

function triggerConfetti() {
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  var colors = ['#fbbf24', '#f59e0b', '#2fe6dd', '#1652c4', '#fff'];
  var wrapper = document.createElement('div');
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9999;';
  document.body.appendChild(wrapper);
  for (var i = 0; i < 50; i++) {
    setTimeout(function() {
      var confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.position = 'absolute';
      confetti.style.left = (Math.random() * 96) + '%';
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animationDuration = (2 + Math.random() * 2) + 's';
      confetti.style.width = confetti.style.height = (6 + Math.random() * 10) + 'px';
      wrapper.appendChild(confetti);
      setTimeout(function() { confetti.remove(); }, 4000);
    }, i * 30);
  }
  setTimeout(function() { wrapper.remove(); }, 5800);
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

  var filtered = rankedStudents.filter(function(s) {
    var yearMatch = leaderboardState.currentYearFilter === 'all' || getYearToken(s) === leaderboardState.currentYearFilter;
    var q = leaderboardState.currentSearch.toLowerCase().trim();
    var searchMatch = !q || (s.name && s.name.toLowerCase().includes(q));
    return yearMatch && searchMatch;
  });

  var currentRank = 1;
  filtered.forEach(function(s, i) {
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
    stats.textContent = filtered.length + ' of ' + rankedStudents.length + ' ranked students' +
      (leaderboardState.currentYearFilter !== 'all' ? ' · Year ' + leaderboardState.currentYearFilter : '') +
      (leaderboardState.currentSearch ? ' · "' + leaderboardState.currentSearch + '"' : '');
  }

  if (!filtered.length) {
    if (podium) {
      podium.innerHTML = '';
      podium.classList.add('hidden');
    }
    if (wrap) wrap.classList.add('hidden');
    if (emptyMsgEl) {
      emptyMsgEl.textContent = leaderboardState.currentSearch
        ? 'No students match your search'
        : 'No ranked students for this year yet';
    }
    if (emptyEl) emptyEl.classList.remove('hidden');
    return;
  }

  if (emptyEl) emptyEl.classList.add('hidden');
  renderPodium(filtered.slice(0, 3));
  renderRankList(filtered.slice(3));
}

function bindLeaderboardControls() {
  if (leaderboardState.controlsBound) return;
  leaderboardState.controlsBound = true;

  var yearFilterBtns = document.querySelectorAll('.filter-btn[data-year]');
  var searchInput = document.getElementById('leaderboard-search');
  var retryBtn = document.getElementById('leaderboard-retry');

  yearFilterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      yearFilterBtns.forEach(function(b) {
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
    searchInput.addEventListener('input', function() {
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(function() {
        leaderboardState.currentSearch = searchInput.value.trim();
        applyLeaderboardFilters();
      }, 150);
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', function() {
      initLeaderboard();
    });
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
    var rawStudents = data.students || [];

    leaderboardState.allStudents = window.generateLeaderboard(rawStudents);
    leaderboardState.rankedStudents = leaderboardState.allStudents.filter(isRankedStudent);

    if (loadingEl) loadingEl.classList.add('hidden');
    applyLeaderboardFilters();
    if (noteEl) noteEl.classList.remove('hidden');

    if (typeof AOS !== 'undefined') AOS.refreshHard();

    if (leaderboardState.rankedStudents.length > 0 && !leaderboardState.celebrated) {
      leaderboardState.celebrated = true;
      var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReducedMotion) {
        podium.classList.add('lbv2-animate');
        setTimeout(function() {
          triggerConfetti();
        }, 250);
      }
    }
  } catch (err) {
    console.error('[Leaderboard] Error:', err);
    if (loadingEl) loadingEl.classList.add('hidden');
    podium.classList.add('hidden');
    if (wrapEl) wrapEl.classList.add('hidden');
    if (emptyEl) emptyEl.classList.add('hidden');
    if (noteEl) noteEl.classList.add('hidden');
    if (errorEl) errorEl.classList.remove('hidden');
  }
}

document.addEventListener('DOMContentLoaded', initLeaderboard);
