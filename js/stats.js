const TECH_PATTERNS = {
  'Synopsys': /synopsys/gi,
  'Cadence': /cadence/gi,
  'VLSI': /vlsi/gi,
  'Verilog': /verilog/gi,
  'SystemVerilog': /systemverilog|system-verilog/gi,
  'VHDL': /vhdl/gi,
  'Python': /python/gi,
  'C/C++': /c\+\+|c\/c\+\+/gi,
  'MATLAB': /matlab/gi,
  'Tanner': /tanner/gi,
  'SPICE': /spice/gi,
  'FPGA': /fpga/gi,
  'ASIC': /asic/gi,
  'RTL': /rtl/gi,
  'DFT': /dft\b/gi,
  'STA': /sta\b|static timing/gi,
  'CDC': /cdc\b|clock domain/gi,
  'Low Power': /low power|upf|cpf/gi,
  'Physical Design': /physical design|place.*route|pnr/gi,
  'Verification': /verification|uvm|ovm/gi,
  'Analog': /analog/gi,
  'Layout': /layout/gi,
  'Perl': /perl/gi,
  'Tcl/Tk': /tcl\/tk|tcl/gi,
  'Linux': /linux/gi,
  'Git': /git\b/gi,
  'Jenkins': /jenkins/gi,
  'Docker': /docker/gi,
  'UVM': /uvm\b/gi,
  'OVM': /ovm\b/gi,
  'SystemC': /systemc/gi,
  'Specman': /specman|e\b/gi,
  'Vera': /vera\b/gi,
  'Formal': /formal verification|property checking/gi,
  'Emulation': /emulation|fpga prototyping/gi,
  'Simulation': /simulation/gi,
  'Synthesis': /synthesis/gi,
  'Place & Route': /place.*route|p\&r|pnr/gi,
  'Timing Analysis': /timing analysis|sta/gi,
  'Power Analysis': /power analysis/gi,
  'Clock Tree': /clock tree|cts/gi,
  'Floorplanning': /floorplan/gi,
  'Routing': /routing\b/gi,
  'DRC': /drc\b/gi,
  'LVS': /lvs\b/gi,
  'Antenna': /antenna/gi,
  'ERC': /erc\b/gi,
  'IR Drop': /ir drop/gi,
  'EM': /electromigration|em\b/gi,
  'Signal Integrity': /signal integrity|si\b/gi,
  'Crosstalk': /crosstalk/gi
};

function computeMetrics(data) {
  var students = data.students || [];
  var faculty = data.faculty || [];

  var totalStudents = students.length;
  var totalFaculty = faculty.length;

  var internshipCount = 0;
  var workshopCount = 0;
  var projectCount = 0;
  var linkedinCount = 0;
  var githubCount = 0;
  var yearCounts = { I: 0, II: 0, III: 0, IV: 0 };
  var totalScore = 0;
  var techFreq = {};

  Object.keys(TECH_PATTERNS).forEach(function(k) { techFreq[k] = 0; });

  students.forEach(function(s) {
    var ach = (s.achievement || '').toLowerCase();
    var yearToken = normalizeYear(s.yearToken || s.year);

    if (yearCounts.hasOwnProperty(yearToken)) yearCounts[yearToken]++;

    if (s.linkedin || (s.achievement && /linkedin\.com/gi.test(s.achievement))) linkedinCount++;
    if (s.github || (s.achievement && /github\.com/gi.test(s.achievement))) githubCount++;

    var matches = ach.match(/internship/gi);
    if (matches) internshipCount += matches.length;

    matches = ach.match(/workshop|training/gi);
    if (matches) workshopCount += matches.length;

    var hasScoring = typeof window.computeStudentScore === 'function';
    var computed = hasScoring ? window.computeStudentScore(s) : computeLeaderboardScore(ach, s);
    var textProjects = (ach.match(/project/gi) || []).length;
    projectCount += (hasScoring && computed.projectCount > 0) ? computed.projectCount : textProjects;

    Object.entries(TECH_PATTERNS).forEach(function(_ref) {
      var name = _ref[0], regex = _ref[1];
      var m = ach.match(regex);
      if (m) techFreq[name] += m.length;
    });

    totalScore += hasScoring ? computed.totalPoints : computed.score;
  });

  var sortedTech = Object.entries(techFreq)
    .filter(function(_ref) { return _ref[1] > 0; })
    .sort(function(a, b) { return b[1] - a[1]; })
    .slice(0, 10);

  var avgScore = totalStudents > 0 ? Math.round(totalScore / totalStudents) : 0;
  var linkedinPct = totalStudents > 0 ? Math.round((linkedinCount / totalStudents) * 100) : 0;
  var githubPct = totalStudents > 0 ? Math.round((githubCount / totalStudents) * 100) : 0;

  return {
    totalStudents: totalStudents,
    totalFaculty: totalFaculty,
    internships: internshipCount,
    workshops: workshopCount,
    projects: projectCount,
    avgScore: avgScore,
    linkedinPct: linkedinPct,
    githubPct: githubPct,
    yearCounts: yearCounts,
    topTech: sortedTech,
    techFreq: techFreq
  };
}

function computeLeaderboardScore(text, student) {
  text = (text || '').toLowerCase();
  var score = 0;
  var patterns = [
    { regex: /internship/gi, points: 15 },
    { regex: /hackathon/gi, points: 20 },
    { regex: /project/gi, points: 10 },
    { regex: /publication|paper|ieee/gi, points: 30 },
    { regex: /patent/gi, points: 50 },
    { regex: /workshop|training/gi, points: 8 },
    { regex: /first place|winner|rank 1/gi, points: 40 },
    { regex: /synopsys|cadence|vlsi/gi, points: 5 },
    { regex: /github\.com/gi, points: 10 },
    { regex: /linkedin\.com/gi, points: 5 }
  ];
  patterns.forEach(function(p) {
    var m = text.match(p.regex);
    if (m) score += m.length * p.points;
  });
  return { score: score };
}

function normalizeYear(token) {
  if (!token) return '';
  var t = String(token).toUpperCase();
  if (t.includes('I') && !t.includes('II') && !t.includes('III') && !t.includes('IV')) return 'I';
  if (t.includes('II') && !t.includes('III') && !t.includes('IV')) return 'II';
  if (t.includes('III')) return 'III';
  if (t.includes('IV')) return 'IV';
  return t;
}

function animateCounter(el, target, duration, suffix) {
  var start = 0;
  var startTime = null;
  var tail = suffix || '';
  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    var progress = Math.min((timestamp - startTime) / duration, 1);
    var eased = 1 - Math.pow(1 - progress, 3);
    var current = Math.round(start + (target - start) * eased);
    el.textContent = current.toLocaleString() + tail;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function renderCounters(metrics) {
  var container = document.getElementById('stats-counters');
  if (!container) return;

  var counters = [
    { label: 'Total Students', value: metrics.totalStudents, icon: 'fa-user-graduate', color: 'var(--accent)' },
    { label: 'Faculty Members', value: metrics.totalFaculty, icon: 'fa-chalkboard-user', color: 'var(--ink)' },
    { label: 'Internships Completed', value: metrics.internships, icon: 'fa-briefcase', color: 'var(--success)' },
    { label: 'Workshops Attended', value: metrics.workshops, icon: 'fa-chalkboard-teacher', color: 'var(--ink-secondary)' },
    { label: 'Projects Built', value: metrics.projects, icon: 'fa-code', color: 'var(--accent-hover)' },
    { label: 'Avg Achievement Score', value: metrics.avgScore, icon: 'fa-trophy', color: 'var(--warning)' },
    { label: 'LinkedIn Profiles', value: metrics.linkedinPct + '%', icon: 'fa-brands fa-linkedin', color: 'var(--ink)' },
    { label: 'GitHub Profiles', value: metrics.githubPct + '%', icon: 'fa-brands fa-github', color: 'var(--ink-secondary)' }
  ];

  container.innerHTML = counters.map(function(c) {
    var iconCls = /^(?:fa-solid|fa-regular|fa-brands)\b/.test(c.icon) ? c.icon : ('fa-solid ' + c.icon);
    var safeColor = window.escapeHtml(c.color);
    return [
      '<div class="stat-card">',
        '<div class="stat-icon mb-3" style="color:' + safeColor + '"><i class="' + window.escapeHtml(iconCls) + ' text-2xl" aria-hidden="true"></i></div>',
        '<div class="stat-value" data-target="' + window.escapeHtml(c.value) + '" style="color:' + safeColor + '">0</div>',
        '<div class="stat-label">' + window.escapeHtml(c.label) + '</div>',
      '</div>'
    ].join('');
  }).join('');

  container.querySelectorAll('.stat-value').forEach(function(el) {
    var target = el.dataset.target || '';
    var suffix = target.indexOf('%') !== -1 ? '%' : '';
    var num = parseInt(target.replace(/,/g, '').replace('%', ''), 10) || 0;
    animateCounter(el, num, 1500, suffix);
  });
}

function renderTechBars(metrics) {
  var container = document.getElementById('tech-bars');
  if (!container) return;

  var topTech = metrics.topTech;
  var maxVal = topTech.length > 0 ? topTech[0][1] : 1;

  container.innerHTML = topTech.map(function(_ref, idx) {
    var name = _ref[0], count = _ref[1];
    var pct = Math.round((count / maxVal) * 100);
    return [
      '<div class="bar-row">',
        '<span class="bar-label">' + window.escapeHtml(name) + '</span>',
        '<div class="bar-track" role="progressbar" aria-valuenow="' + count + '" aria-valuemin="0" aria-valuemax="' + maxVal + '" aria-label="' + window.escapeHtml(name) + ': ' + count + ' mentions">',
          '<div class="bar-fill" style="width:0%" data-width="' + pct + '%"></div>',
        '</div>',
        '<span class="bar-value">' + count + '</span>',
      '</div>'
    ].join('');
  }).join('');

  setTimeout(function() {
    container.querySelectorAll('.bar-fill').forEach(function(bar) {
      bar.style.width = bar.dataset.width;
    });
  }, 100);
}

function renderDonutChart(metrics) {
  var svg = document.getElementById('year-donut');
  var legend = document.getElementById('year-legend');
  if (!svg || !legend) return;

  var yearCounts = metrics.yearCounts;
  var total = Object.values(yearCounts).reduce(function(a, b) { return a + b; }, 0);
  if (total === 0) {
    svg.innerHTML = '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" style="fill:var(--ink-muted);font-family:IBM Plex Sans,sans-serif">No data</text>';
    return;
  }

  var colors = {
    I: 'var(--accent)',
    II: 'var(--ink)',
    III: 'var(--ink-secondary)',
    IV: 'var(--success)'
  };
  var yearLabels = { I: 'I Year', II: 'II Year', III: 'III Year', IV: 'IV Year' };

  var radius = 100;
  var strokeWidth = 24;
  var circumference = 2 * Math.PI * radius;
  var startAngle = -90;

  var segmentsHtml = '';
  var legendHtml = '';
  var cumulativePct = 0;

  var order = ['I', 'II', 'III', 'IV'];
  order.forEach(function(year, idx) {
    var count = yearCounts[year] || 0;
    if (count === 0) return;
    var pct = count / total;
    var dashArray = pct * circumference;
    var dashOffset = -(cumulativePct * circumference);

    segmentsHtml += '<circle class="donut-segment" cx="140" cy="140" r="' + radius + '" fill="none" stroke-width="' + strokeWidth + '" stroke-dasharray="' + dashArray + ' ' + circumference + '" stroke-dashoffset="' + dashOffset + '" transform="rotate(-90 140 140)" style="stroke:' + window.escapeHtml(colors[year]) + ';transition:stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1);"></circle>';

    cumulativePct += pct;

    legendHtml += '<div class="donut-legend-item"><span class="donut-legend-color" style="background:' + window.escapeHtml(colors[year]) + '"></span><span>' + window.escapeHtml(yearLabels[year]) + ': ' + count + ' (' + Math.round(pct * 100) + '%)</span></div>';
  });

  svg.innerHTML = [
    '<svg width="280" height="280" viewBox="0 0 280 280" role="img" aria-label="Student distribution by year">',
    segmentsHtml,
    '<text x="140" y="132" dominant-baseline="middle" text-anchor="middle" style="fill:var(--ink);font-family:Bricolage Grotesque,sans-serif;font-weight:700;font-size:2rem">' + total + '</text>',
    '<text x="140" y="158" dominant-baseline="middle" text-anchor="middle" style="fill:var(--ink-muted);font-family:JetBrains Mono,monospace;font-size:0.65rem;text-transform:uppercase;letter-spacing:0.08em">Total Students</text>',
    '</svg>'
  ].join('');

  legend.innerHTML = legendHtml;
}

function renderWordCloud(metrics) {
  var container = document.getElementById('word-cloud');
  if (!container) return;

  var techFreq = metrics.techFreq;
  var entries = Object.entries(techFreq)
    .filter(function(_ref) { return _ref[1] > 0; })
    .sort(function(a, b) { return b[1] - a[1]; })
    .slice(0, 40);

  if (!entries.length) {
    container.innerHTML = '<p style="color:var(--clr-text-muted)">No technology mentions found</p>';
    return;
  }

  var maxFreq = entries[0][1];
  var minSize = 0.75;
  var maxSize = 2.2;

  container.innerHTML = entries.map(function(_ref, idx) {
    var name = _ref[0], freq = _ref[1];
    var ratio = freq / maxFreq;
    var size = minSize + (maxSize - minSize) * ratio;
    var opacity = 0.5 + 0.5 * ratio;
    return '<span class="word-cloud-item" style="font-size:' + size + 'rem;opacity:' + opacity + '">' + window.escapeHtml(name) + '</span>';
  }).join('');
}

async function initStats() {
  var timestampEl = document.getElementById('stats-timestamp');
  var countersEl = document.getElementById('stats-counters');
  if (!countersEl) return;

  if (window.UiStates) {
    window.UiStates.setOfflineNotice(countersEl, false);
    window.UiStates.showLoading(countersEl, { message: 'Loading department statistics...' });
  }

  try {
    var data = await window.fetchDepartmentData();
    var deptStatus = (typeof window.getDepartmentDataStatus === 'function') ? window.getDepartmentDataStatus() : {};
    var metrics = computeMetrics(data);

    if (metrics.totalStudents === 0 && metrics.totalFaculty === 0) {
      if (window.UiStates) {
        window.UiStates.showEmpty(countersEl, { icon: 'fa-chart-column', message: 'No department statistics available yet.' });
      }
    } else {
      renderCounters(metrics);
    }

    renderTechBars(metrics);
    renderDonutChart(metrics);
    renderWordCloud(metrics);

    if (window.UiStates) {
      window.UiStates.setOfflineNotice(countersEl, Boolean(deptStatus.offline || deptStatus.supabaseError), { onRetry: initStats });
    }

    if (timestampEl) {
      timestampEl.textContent = new Date().toLocaleString();
    }

    if (typeof AOS !== 'undefined') AOS.refreshHard();

  } catch (err) {
    console.error('[Stats] Error:', err);
    if (window.UiStates) {
      window.UiStates.setOfflineNotice(countersEl, false);
      window.UiStates.showError(countersEl, {
        message: 'Failed to load statistics.',
        onRetry: initStats
      });
    } else {
      countersEl.innerHTML = '<div class="col-span-full py-12 text-center" style="color:var(--clr-text-secondary)"><i class="fa-solid fa-triangle-exclamation text-3xl mb-3" style="color:var(--clr-text-muted)" aria-hidden="true"></i><p>Failed to load statistics</p></div>';
    }
  }
}

document.addEventListener('DOMContentLoaded', initStats);