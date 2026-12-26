// js/modal.js - Centralized Accessible Reusable Modal Component for SIET VLSI Website
// Supports Faculty, HOD, Events, Workshops, Achievements, and Student detail modals.
// Implements Escape key handling, outside click close, keyboard focus trapping, and scroll locking.

(function (window, document) {
  'use strict';

  var modalId = 'dept-unified-modal';
  var lastFocusedElement = null;
  var modalTrap = null;

  function escapeHtml(str) {
    return window.escapeHtml(str);
  }

  function safeMediaUrl(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return '';
    if (/^(?:javascript|data|vbscript|mailto|tel):/i.test(raw)) return '';
    if (/^https?:\/\//i.test(raw)) {
      try {
        var parsed = new URL(raw);
        return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
      } catch (e) {
        return '';
      }
    }
    if (/^(?:\/\/|[a-z][a-z0-9+.-]*:)/i.test(raw)) return '';
    return raw;
  }

  function safeLinkUrl(value, allowRelative) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return '';
    if (/^(?:https?:\/\/)/i.test(raw)) {
      try {
        var parsed = new URL(raw);
        return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
      } catch (e) {
        return '';
      }
    }
    if (allowRelative && !/^(?:\/\/|[a-z][a-z0-9+.-]*:)/i.test(raw)) {
      return raw;
    }
    return '';
  }

  function safeEmailAddress(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw || raw.length > 254 || /[\u0000-\u001f\u007f]/.test(raw)) return '';
    return /^[^\s@"'<>\\/?#]+@[^\s@"'<>\\/?#]+\.[^\s@"'<>\\/?#]+$/.test(raw) ? raw : '';
  }

  function getModal() {
    var existing = document.getElementById(modalId);
    if (existing) return existing;

    var dialog = document.createElement('dialog');
    dialog.id = modalId;
    dialog.className = 'dept-modal';
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-labelledby', 'dept-modal-title');

    dialog.innerHTML = [
      '<div class="dept-modal-container">',
      '  <div class="dept-modal-header">',
      '    <div id="dept-modal-badge" class="dept-modal-badge"></div>',
      '    <button type="button" class="dept-modal-close" aria-label="Close modal (Esc)">',
      '      <i class="fa-solid fa-xmark" aria-hidden="true"></i>',
      '    </button>',
      '  </div>',
      '  <div id="dept-modal-body" class="dept-modal-body"></div>',
      '  <div id="dept-modal-footer" class="dept-modal-footer">',
      '    <button type="button" class="dept-modal-btn-close">Close</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(dialog);

    // Event listeners
    var closeBtn = dialog.querySelector('.dept-modal-close');
    var footerCloseBtn = dialog.querySelector('.dept-modal-btn-close');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (footerCloseBtn) footerCloseBtn.addEventListener('click', closeModal);

    // Outside click close
    dialog.addEventListener('click', function (e) {
      var rect = dialog.getBoundingClientRect();
      var isInDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!isInDialog || e.target === dialog) {
        closeModal();
      }
    });

    modalTrap = (window.FocusTrap && typeof window.FocusTrap.create === 'function')
      ? window.FocusTrap.create(dialog, { onEscape: closeModal })
      : null;

    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeModal();
    });

    // Keyboard support: fallback only when shared FocusTrap is unavailable
    if (!modalTrap) {
      dialog.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModal();
          return;
        }

        if (e.key === 'Tab') {
          var focusable = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if (!focusable.length) return;
          var first = focusable[0];
          var last = focusable[focusable.length - 1];

          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
    }

    return dialog;
  }

  function openModal(options) {
    var dialog = getModal();
    lastFocusedElement = document.activeElement;

    var badgeElem = dialog.querySelector('#dept-modal-badge');
    var bodyElem = dialog.querySelector('#dept-modal-body');
    var footerElem = dialog.querySelector('#dept-modal-footer');

    if (badgeElem) {
      if (options.badge) {
        badgeElem.innerHTML = options.badge;
        badgeElem.style.display = 'inline-flex';
      } else {
        badgeElem.replaceChildren();
        badgeElem.style.display = 'none';
      }
    }

    if (bodyElem) {
      bodyElem.innerHTML = options.body || '';
    }

    if (footerElem) {
      if (options.footer) {
        footerElem.innerHTML = options.footer;
        footerElem.style.display = 'flex';
        footerElem.querySelectorAll('.dept-modal-btn-close').forEach(function (closeEl) {
          closeEl.addEventListener('click', closeModal);
        });
      } else {
        footerElem.innerHTML = '<button type="button" class="dept-modal-btn-close">Close</button>';
        footerElem.style.display = 'flex';
        var btn = footerElem.querySelector('.dept-modal-btn-close');
        if (btn) btn.addEventListener('click', closeModal);
      }
    }

    // Scroll lock
    document.body.classList.add('dept-modal-open');

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    // Set focus inside modal and activate shared focus trap
    var closeBtn = dialog.querySelector('.dept-modal-close');
    if (modalTrap) {
      modalTrap.activate(closeBtn, lastFocusedElement);
    } else if (closeBtn) {
      closeBtn.focus();
    }
  }

  function closeModal() {
    var dialog = document.getElementById(modalId);
    if (!dialog) return;

    if (typeof dialog.close === 'function') {
      try { dialog.close(); } catch (err) { }
    }
    dialog.removeAttribute('open');
    document.body.classList.remove('dept-modal-open');

    if (modalTrap) {
      modalTrap.deactivate();
      lastFocusedElement = null;
    } else if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      try { lastFocusedElement.focus(); } catch (err) { }
      lastFocusedElement = null;
    }
  }

  // Helper for resolving image paths inside modal
  function resolveModalPhoto(rawPhoto, category, fallbackLocal) {
    var raw = String(rawPhoto || fallbackLocal || '').trim();
    if (!raw) return '';
    if (typeof window.resolveSupabaseImageUrl === 'function') {
      return window.resolveSupabaseImageUrl(raw, category, fallbackLocal);
    }
    if (/^https?:\/\//i.test(raw)) return safeMediaUrl(raw);
    var isInsidePages = typeof window !== 'undefined' && window.location && window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    var prefix = isInsidePages ? '../assets/images/' : 'assets/images/';
    var filename = raw.split('/').pop();
    return prefix + (category || 'faculty') + '/' + filename;
  }

  var LOCAL_FACULTY_WEBP = ['dhilipkumar', 'prema', 'priscillasophia', 'renita', 'vasanthi'];

  function resolveFacultyModalAvatar(record) {
    var item = record || {};
    var primaryPhoto = item.photoUrl || item.photo_url || item.image || '';
    var fallbackPhoto = item.image || item.photo_url || item.photoUrl || '';
    var raw = String(primaryPhoto || fallbackPhoto || '').trim();
    var isInsidePages = typeof window !== 'undefined' && window.location && window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    var prefix = isInsidePages ? '../' : '';
    var defaultAvatar = prefix + 'assets/images/department_logo.png';
    var baseName = raw ? raw.split('?')[0].split('#')[0].split('/').pop() : '';
    var stem = baseName.replace(/\.[a-z0-9]+$/i, '').toLowerCase();
    var localWebp = (LOCAL_FACULTY_WEBP.indexOf(stem) !== -1) ? (prefix + 'assets/images/faculty/' + stem + '.webp') : '';
    var supaSrc = resolveModalPhoto(primaryPhoto, 'faculty', fallbackPhoto);
    var localFallback = (typeof window.getLocalAssetFallback === 'function')
      ? window.getLocalAssetFallback(fallbackPhoto, 'faculty')
      : (baseName ? (prefix + 'assets/images/faculty/' + baseName) : '');
    var chain = [localWebp, supaSrc, localFallback, defaultAvatar].filter(function (v, idx, arr) {
      return v && arr.indexOf(v) === idx;
    });
    return {
      photoSrc: chain[0] || defaultAvatar,
      localFallback: chain[1] || defaultAvatar,
      secondFallback: chain[2] || defaultAvatar,
      defaultAvatar: defaultAvatar
    };
  }

  /**
   * Open Faculty Member Detail Modal
   */
  function openFaculty(faculty) {
    if (!faculty) return;
    var avatar = resolveFacultyModalAvatar(faculty);
    var photoSrc = avatar.photoSrc;
    var localFallback = avatar.localFallback;
    var defaultAvatar = avatar.defaultAvatar;
    var name = escapeHtml(faculty.name);
    var designation = escapeHtml(faculty.designation || 'Faculty Member');
    var qualification = escapeHtml(faculty.qualification || 'M.E.');
    var department = escapeHtml(faculty.department || 'Department of Electronics Engineering (VLSI Design and Technology)');
    var specialization = escapeHtml(faculty.specialization || 'VLSI Design and Technology');
    var email = safeEmailAddress(faculty.email) ? escapeHtml(safeEmailAddress(faculty.email)) : '';
    var bio = (faculty.bio && typeof faculty.bio === 'string' && faculty.bio.trim()) ? escapeHtml(faculty.bio.trim()) : '';

    var bodyHtml = [
      '<div class="dept-modal-profile">',
      '  <div class="dept-modal-avatar-col">',
      '    <div class="dept-modal-avatar-wrapper">',
      '      <img src="' + escapeHtml(photoSrc) + '" alt="' + name + '" width="100" height="100" decoding="async" class="dept-modal-avatar object-top" data-fallback="' + escapeHtml(localFallback) + '" data-fb2="' + escapeHtml(avatar.secondFallback || defaultAvatar) + '" onerror="var s=(+this.dataset.step||0)+1;this.dataset.step=s;if(s===1&&this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback;}else if(s===2&&this.dataset.fb2&&this.src!==this.dataset.fb2){this.src=this.dataset.fb2;}else{this.onerror=null;this.src=\'' + escapeHtml(defaultAvatar) + '\';}">',
      '    </div>',
      '  </div>',
      '  <div class="dept-modal-info-col">',
      '    <h2 id="dept-modal-title" class="dept-modal-name">' + name + '</h2>',
      '    <p class="dept-modal-designation">' + designation + '</p>',
      '    <div class="dept-modal-meta-list">',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> <span><strong>Qualification:</strong> ' + qualification + '</span></div>',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-building-columns" aria-hidden="true"></i> <span><strong>Department:</strong> ' + department + '</span></div>',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-flask" aria-hidden="true"></i> <span><strong>Specialization:</strong> ' + specialization + '</span></div>',
      email ? ('      <div class="dept-modal-meta-item"><i class="fa-solid fa-envelope" aria-hidden="true"></i> <span><strong>Email:</strong> <a href="mailto:' + email + '" class="dept-modal-link">' + email + '</a></span></div>') : '',
      '    </div>',
      '  </div>',
      '</div>',
      bio ? [
        '<div class="dept-modal-section">',
        '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-user-tie" aria-hidden="true"></i> Biography & Academic Profile</h3>',
        '  <p class="dept-modal-text">' + bio + '</p>',
        '</div>'
      ].join('\n') : ''
    ].filter(Boolean).join('\n');

    openModal({
      badge: '<span class="dept-badge-pill"><i class="fa-solid fa-chalkboard-user mr-1.5" aria-hidden="true"></i>Faculty Profile</span>',
      body: bodyHtml,
      footer: [
        email ? ('<a href="mailto:' + email + '" class="dept-modal-btn-primary"><i class="fa-solid fa-envelope" aria-hidden="true"></i> Contact via Email</a>') : '',
        '<button type="button" class="dept-modal-btn-close">Close</button>'
      ].join('\n')
    });
  }

  /**
   * Open HOD Detail Modal
   */
  function openHOD(hod) {
    var data = hod || (window.DEPT_FALLBACK_DATA ? window.DEPT_FALLBACK_DATA.hod : null);
    if (!data) return;

    var avatar = resolveFacultyModalAvatar(data);
    var name = escapeHtml(data.name || 'Dr. P. Dhilipkumar');
    var designation = escapeHtml(data.designation || 'Associate Professor & Head');
    var qualification = escapeHtml(data.qualification || 'M.E., Ph.D.');
    var department = escapeHtml(data.department || 'Department of Electronics Engineering (VLSI Design and Technology)');
    var rawHodEmail = safeEmailAddress(data.contact) || 'dhilipkumarece@siet.ac.in';
    var email = escapeHtml(rawHodEmail);
    var phone = escapeHtml(data.phone || '+91 96295 61731');
    var message = escapeHtml(data.message || 'Department of Electronics Engineering (VLSI Design and Technology) — SIET, Coimbatore.');
    var interests = Array.isArray(data.researchInterests)
      ? data.researchInterests
      : (Array.isArray(data.research_interests) ? data.research_interests : ['VLSI Design', 'Embedded Systems', 'Signal Processing']);

    var interestsHtml = interests.map(function (item) {
      return '<span class="dept-modal-tag">' + escapeHtml(item) + '</span>';
    }).join(' ');

    var bodyHtml = [
      '<div class="dept-modal-profile">',
      '  <div class="dept-modal-avatar-col">',
      '    <div class="dept-modal-avatar-wrapper">',
      '      <img src="' + escapeHtml(avatar.photoSrc) + '" alt="' + name + '" width="100" height="100" decoding="async" class="dept-modal-avatar object-top" data-fallback="' + escapeHtml(avatar.localFallback) + '" data-fb2="' + escapeHtml(avatar.secondFallback || avatar.defaultAvatar) + '" onerror="var s=(+this.dataset.step||0)+1;this.dataset.step=s;if(s===1&&this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback;}else if(s===2&&this.dataset.fb2&&this.src!==this.dataset.fb2){this.src=this.dataset.fb2;}else{this.onerror=null;this.src=\'' + escapeHtml(avatar.defaultAvatar) + '\';}">',
      '    </div>',
      '  </div>',
      '  <div class="dept-modal-info-col">',
      '    <h2 id="dept-modal-title" class="dept-modal-name">' + name + '</h2>',
      '    <p class="dept-modal-designation">' + designation + '</p>',
      '    <div class="dept-modal-meta-list">',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> <span><strong>Qualification:</strong> ' + qualification + '</span></div>',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-building-columns" aria-hidden="true"></i> <span><strong>Department:</strong> ' + department + '</span></div>',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-envelope" aria-hidden="true"></i> <span><strong>Email:</strong> <a href="mailto:' + email + '" class="dept-modal-link">' + email + '</a></span></div>',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-phone" aria-hidden="true"></i> <span><strong>Phone:</strong> ' + phone + '</span></div>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div class="dept-modal-section">',
      '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-quote-left" aria-hidden="true"></i> Message from the Head of Department</h3>',
      '  <blockquote class="dept-modal-quote">' + message + '</blockquote>',
      '</div>',
      '<div class="dept-modal-section">',
      '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-flask" aria-hidden="true"></i> Research Interests</h3>',
      '  <div class="dept-modal-tag-container">' + interestsHtml + '</div>',
      '</div>'
    ].join('\n');

    openModal({
      badge: '<span class="dept-badge-pill"><i class="fa-solid fa-crown mr-1.5" aria-hidden="true"></i>Head of Department</span>',
      body: bodyHtml,
      footer: [
        '<a href="mailto:' + email + '" class="dept-modal-btn-primary"><i class="fa-solid fa-envelope" aria-hidden="true"></i> Contact HOD</a>',
        '<button type="button" class="dept-modal-btn-close">Close</button>'
      ].join('\n')
    });
  }

  /**
   * Open Event Detail Modal (e.g. THE LOST SILICON)
   */
  function openEvent(eventData) {
    var title = escapeHtml(eventData.title || 'Event Details');
    var badge = escapeHtml(eventData.badge || 'Department Event');
    var date = escapeHtml(eventData.date || 'To be updated');
    var venue = escapeHtml(eventData.venue || 'SIET Campus');
    var coordinator = escapeHtml(eventData.coordinator || 'Department Faculty');
    var description = eventData.descriptionHtml || ('<p class="dept-modal-text">' + escapeHtml(eventData.description || '') + '</p>');
    var eventImages = (Array.isArray(eventData.photos)
      ? eventData.photos.map(function (p) { return typeof p === 'string' ? p : (p && p.src ? p.src : ''); })
      : (Array.isArray(eventData.gallery)
        ? eventData.gallery
        : (eventData.image ? [String(eventData.image)] : [])))
      .map(safeMediaUrl)
      .filter(Boolean);

    var mediaBlock = '';
    if (eventImages.length > 1) {
      mediaBlock = [
        '<div class="dept-modal-event-media ds-modal-media-grid">',
        eventImages.map(function (src) {
          return '  <div class="ds-modal-media-tile"><img src="' + escapeHtml(src) + '" alt="' + title + '" loading="lazy" decoding="async" class="w-full h-full object-cover" style="max-height:220px;object-fit:cover;" onerror="this.parentNode.style.display=\'none\';"></div>';
        }).join('\n'),
        '</div>'
      ].join('\n');
    } else if (eventImages.length === 1) {
      mediaBlock = '<div class="dept-modal-event-media mt-4 overflow-hidden rounded border max-h-64" style="border-color:var(--border)"><img src="' + escapeHtml(eventImages[0]) + '" alt="' + title + '" decoding="async" class="w-full h-full object-cover" style="max-height:260px;object-fit:cover;" onerror="this.parentNode.style.display=\'none\';"></div>';
    }

    var bodyHtml = [
      '<div class="dept-modal-event-header">',
      '  <h2 id="dept-modal-title" class="dept-modal-name">' + title + '</h2>',
      '  <div class="dept-modal-meta-list mt-3">',
      '    <div class="dept-modal-meta-item"><i class="fa-solid fa-calendar-day" aria-hidden="true"></i> <span><strong>Date:</strong> ' + date + '</span></div>',
      '    <div class="dept-modal-meta-item"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> <span><strong>Venue:</strong> ' + venue + '</span></div>',
      '    <div class="dept-modal-meta-item"><i class="fa-solid fa-user-check" aria-hidden="true"></i> <span><strong>Coordinator:</strong> ' + coordinator + '</span></div>',
      '  </div>',
      '</div>',
      mediaBlock,
      '<div class="dept-modal-section mt-6">',
      '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Event Overview & Schedule</h3>',
      '  ' + description,
      '</div>'
    ].join('\n');

    var footerButtons = [];
    if (eventData.detailHref) {
      var safeDetail = safeLinkUrl(eventData.detailHref, true);
      if (safeDetail) {
        footerButtons.push('<a href="' + escapeHtml(safeDetail) + '" class="dept-modal-btn-primary"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Full Event Page</a>');
      }
    }
    footerButtons.push('<button type="button" class="dept-modal-btn-close">Close</button>');

    openModal({
      badge: '<span class="dept-badge-pill"><i class="fa-solid fa-calendar-check mr-1.5" aria-hidden="true"></i>' + badge + '</span>',
      body: bodyHtml,
      footer: footerButtons.join('\n')
    });
  }

  /**
   * Open Technical Workshops Detail Modal
   */
  function openWorkshops(data) {
    var title = escapeHtml(data.title || 'Faculty-Led Technical Training');
    var bodyHtml = [
      '<div class="dept-modal-event-header">',
      '  <h2 id="dept-modal-title" class="dept-modal-name">' + title + '</h2>',
      '  <p class="dept-modal-designation">Curriculum-integrated hands-on industry EDA tool training</p>',
      '</div>',
      '<div class="dept-modal-section space-y-4 mt-6">',
      '  <div class="ds-modal-card">',
      '    <h4 class="font-semibold text-sm mb-1 flex items-center gap-2" style="color:var(--ink)"><i class="fa-solid fa-microchip" style="color:var(--accent)" aria-hidden="true"></i> Cadence RTL to GDSII Workshop</h4>',
      '    <p class="text-xs leading-relaxed" style="color:var(--ink-secondary)">Comprehensive ASIC implementation flow utilizing Cadence digital toolsets. Covers logic synthesis (Genus), automated floorplanning, power planning, Clock Tree Synthesis (CTS), routing, and physical verification signoff (Innovus).</p>',
      '  </div>',
      '  <div class="ds-modal-card">',
      '    <h4 class="font-semibold text-sm mb-1 flex items-center gap-2" style="color:var(--ink)"><i class="fa-solid fa-laptop-code" style="color:var(--accent)" aria-hidden="true"></i> Synopsys Front-End Design Workshop</h4>',
      '    <p class="text-xs leading-relaxed" style="color:var(--ink-secondary)">Conducted for two batches: external participants (covering RTL synthesis and verification) and 23 second-year internal participants (covering RTL synthesis and simulation). Hands-on labs with Synopsys VCS simulator, Verdi debug platform, and Design Compiler logic synthesis.</p>',
      '  </div>',
      '  <div class="ds-modal-card">',
      '    <h4 class="font-semibold text-sm mb-1 flex items-center gap-2" style="color:var(--ink)"><i class="fa-solid fa-bolt" style="color:var(--accent)" aria-hidden="true"></i> VELTRAXX \'26 24-Hour Hackathon</h4>',
      '    <p class="text-xs leading-relaxed" style="color:var(--ink-secondary)">Department flagship 24-hour silicon hackathon challenging student teams to design, simulate, and verify innovative hardware solutions addressing real-world semiconductor computing problems.</p>',
      '  </div>',
      '</div>'
    ].join('\n');

    openModal({
      badge: '<span class="dept-badge-pill"><i class="fa-solid fa-screwdriver-wrench mr-1.5" aria-hidden="true"></i>Technical Training</span>',
      body: bodyHtml
    });
  }

  function renderModalStudentBlock(eventId, rows, container, centresEl, data) {
    if (!container) return;
    var ui = window.StudentAchievementsUI;
    if (!ui) return;

    if ((!Array.isArray(rows) || rows.length === 0) && eventId !== 'neuromorphic-vlsi-workshop') {
      if ((!data || !data.participantsHtml) && container.parentNode) {
        container.parentNode.style.display = 'none';
      } else {
        container.innerHTML = '<p class="text-xs italic" style="color:var(--ink-muted)">No student achievement records available.</p>';
      }
      return;
    }

    if (eventId === 'nptel-certification-2026') {
      container.innerHTML = ui.renderNptelModalHtml(rows);
      if (centresEl) {
        var centres = ui.getUniqueCentres(rows);
        if (centres.length) {
          centresEl.innerHTML = '<strong>Exam Centres:</strong> ' + ui.escapeHtml(centres.join('; ')) + ' (FN = Forenoon, AN = Afternoon)';
        }
      }
      var descCentresEl = document.getElementById('dept-modal-nptel-centres-desc');
      if (descCentresEl) {
        var uniqueCentres = ui.getUniqueCentres(rows);
        if (uniqueCentres.length) {
          descCentresEl.innerHTML = uniqueCentres.map(ui.escapeHtml).join(' &bull; ') + ' (FN = Forenoon, AN = Afternoon)';
        }
      }
      return;
    }

    var mode = (data && data.renderMode) || 'names';
    var label = (mode === 'neuromorphic-summary') ? '' : ((data && data.participantsLabel) || '');
    var prefixHtml = label
      ? '<p class="font-semibold mb-1" style="color:var(--ink)">' + escapeHtml(label) + '</p>'
      : '';
    var suffixText = (data && data.participantsSuffix) ? (' ' + ui.escapeHtml(data.participantsSuffix)) : '';
    var listHtml = ui.renderFooterListHtml(rows, mode);
    if (mode === 'neuromorphic' || mode === 'neuromorphic-summary' || mode === 'ncc-camps-body') {
      container.innerHTML = prefixHtml + '<div class="text-xs leading-relaxed" style="color:var(--ink-secondary)">' + listHtml + '</div>';
    } else {
      container.innerHTML = prefixHtml + '<p class="text-[11px]" style="color:var(--ink-muted)">' + listHtml + suffixText + '</p>';
    }
  }

  /**
   * Open Achievement Detail Modal (Uncropped image, full untruncated text, winners list)
   */
  function openAchievement(data) {
    var title = escapeHtml(data.title || 'Achievement Details');
    var category = escapeHtml(data.category || 'Department Achievement');
    var timeLabel = 'Year:';
    var timeValue = data.year || '2026';
    if (data.date) {
      timeLabel = 'Date:';
      timeValue = data.date;
    } else if (data.season) {
      timeLabel = 'Season:';
      timeValue = data.season;
    }
    var safeTimeLabel = escapeHtml(timeLabel);
    var safeTimeValue = escapeHtml(timeValue);
    var venue = data.venue ? escapeHtml(String(data.venue).trim()) : '';
    var imageSrc = safeMediaUrl(data.image);
    var fullDescription = data.descriptionHtml || ('<p class="dept-modal-text">' + escapeHtml(data.description || '') + '</p>');
    var participantsHtml = data.participantsHtml || '';
    var eventId = data.eventId ? String(data.eventId).trim() : '';

    var achImages = (Array.isArray(data.images)
      ? data.images
      : (Array.isArray(data.gallery)
        ? data.gallery
        : (imageSrc ? [imageSrc] : [])))
      .map(function (item) {
        var src = safeMediaUrl(typeof item === 'string' ? item : (item && item.src ? item.src : ''));
        if (!src) return null;
        return (typeof item === 'object' && item) ? Object.assign({}, item, { src: src }) : src;
      })
      .filter(Boolean);

    var isFullWidth = Boolean(data.fullWidthMedia);
    var imageBlock = '';
    if (achImages.length > 1) {
      if (isFullWidth) {
        var fullGridClass = achImages.length >= 3 ? 'dept-modal-achievement-grid--3' : 'dept-modal-achievement-grid--2';
        imageBlock = [
          '<div class="dept-modal-achievement-media dept-modal-achievement-media--full dept-modal-achievement-media--grid ' + fullGridClass + '">',
          achImages.map(function (item) {
            var src = typeof item === 'string' ? item : (item && item.src ? item.src : '');
            var alt = typeof item === 'object' && item && item.alt ? item.alt : title;
            return '  <div class="dept-modal-achievement-tile"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '" loading="lazy" decoding="async" class="dept-modal-achievement-img dept-modal-achievement-img--full" onerror="this.parentNode.style.display=\'none\';"></div>';
          }).join('\n'),
          '</div>'
        ].join('\n');
      } else {
        var gridClass = achImages.length >= 3 ? 'ds-modal-media-grid ds-modal-media-grid--3' : 'ds-modal-media-grid';
        imageBlock = [
          '<div class="dept-modal-achievement-media ' + gridClass + '">',
          achImages.map(function (item) {
            var src = typeof item === 'string' ? item : (item && item.src ? item.src : '');
            var alt = typeof item === 'object' && item && item.alt ? item.alt : title;
            return '  <div class="ds-modal-media-tile flex items-center justify-center p-1"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '" loading="lazy" decoding="async" class="dept-modal-achievement-img w-full h-full object-contain" style="max-height:380px;object-fit:contain;" onerror="this.parentNode.style.display=\'none\';"></div>';
          }).join('\n'),
          '</div>'
        ].join('\n');
      }
    } else if (achImages.length === 1) {
      var singleItem = achImages[0];
      var singleSrc = typeof singleItem === 'string' ? singleItem : (singleItem && singleItem.src ? singleItem.src : '');
      var singleAlt = (typeof singleItem === 'object' && singleItem && singleItem.alt) ? escapeHtml(singleItem.alt) : title;
      var mediaClass = 'dept-modal-achievement-media' + (isFullWidth ? ' dept-modal-achievement-media--full' : '');
      var imgClass = 'dept-modal-achievement-img' + (isFullWidth ? ' dept-modal-achievement-img--full' : '');
      imageBlock = [
        '<div class="' + mediaClass + '">',
        '  <img src="' + escapeHtml(singleSrc) + '" alt="' + singleAlt + '" decoding="async" class="' + imgClass + '"' + (isFullWidth ? '' : ' style="object-fit:contain;"') + ' onerror="this.parentNode.style.display=\'none\';">',
        '</div>'
      ].join('\n');
    }

    var ui = window.StudentAchievementsUI;
    var hideParticipants = Boolean(data.hideParticipants);
    var cachedRows = (!hideParticipants && eventId && typeof window.getCachedStudentAchievements === 'function')
      ? window.getCachedStudentAchievements(eventId)
      : null;

    var initialParticipantsBody = hideParticipants ? '' : participantsHtml;
    var needsAsyncFetch = false;
    if (!hideParticipants && eventId && typeof window.fetchStudentAchievements === 'function') {
      if (Array.isArray(cachedRows)) {
        initialParticipantsBody = '';
      } else {
        initialParticipantsBody = ui ? ui.LOADING_HTML : 'Loading student details...';
        needsAsyncFetch = true;
      }
    }

    var showParticipantsSection = !hideParticipants && Boolean(eventId || (initialParticipantsBody && initialParticipantsBody.trim()));
    var examCentresHtml = '';
    if (eventId === 'nptel-certification-2026') {
      var initialCentres = (Array.isArray(cachedRows) && ui) ? ui.getUniqueCentres(cachedRows) : [];
      var centresText = initialCentres.length
        ? (escapeHtml(initialCentres.join('; ')) + ' (FN = Forenoon, AN = Afternoon)')
        : (data.examCentres ? escapeHtml(data.examCentres) : 'Loading exam centres...');
      examCentresHtml = '    <div class="dept-modal-meta-item"><i class="fa-solid fa-building-columns" aria-hidden="true"></i> <span id="dept-modal-exam-centres"><strong>Exam Centres:</strong> ' + centresText + '</span></div>';
    } else if (data.examCentres) {
      examCentresHtml = '    <div class="dept-modal-meta-item"><i class="fa-solid fa-building-columns" aria-hidden="true"></i> <span><strong>Exam Centres:</strong> ' + escapeHtml(data.examCentres) + '</span></div>';
    }

    var bodyHtml = [
      imageBlock,
      '<div class="p-1">',
      '  <h2 id="dept-modal-title" class="dept-modal-name mt-3">' + title + '</h2>',
      '  <div class="dept-modal-meta-list mt-3">',
      '    <div class="dept-modal-meta-item"><i class="fa-solid fa-trophy" aria-hidden="true"></i> <span><strong>Category:</strong> ' + category + '</span></div>',
      '    <div class="dept-modal-meta-item"><i class="fa-solid fa-calendar-day" aria-hidden="true"></i> <span><strong>' + safeTimeLabel + '</strong> ' + safeTimeValue + '</span></div>',
      venue ? ('    <div class="dept-modal-meta-item"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> <span><strong>Venue:</strong> ' + venue + '</span></div>') : '',
      examCentresHtml,
      '  </div>',
      '  <div class="dept-modal-section mt-5">',
      '    <h3 class="dept-modal-section-title"><i class="fa-solid fa-align-left" aria-hidden="true"></i> Full Description & Highlights</h3>',
      '    ' + fullDescription,
      '  </div>',
      showParticipantsSection ? [
        '  <div class="dept-modal-section mt-5">',
        '    <h3 class="dept-modal-section-title"><i class="fa-solid fa-users" aria-hidden="true"></i> Awardees & Participants</h3>',
        '    <div id="dept-modal-participants-body" class="text-xs leading-relaxed" style="color:var(--ink-secondary)">' + initialParticipantsBody + '</div>',
        '  </div>'
      ].join('\n') : '',
      '</div>'
    ].join('\n');

    openModal({
      badge: '<span class="dept-badge-pill"><i class="fa-solid fa-award mr-1.5" aria-hidden="true"></i>' + category + '</span>',
      body: bodyHtml
    });

    if (!hideParticipants && eventId && typeof window.fetchStudentAchievements === 'function') {
      var containerEl = document.getElementById('dept-modal-participants-body');
      var centresEl = document.getElementById('dept-modal-exam-centres');
      if (Array.isArray(cachedRows)) {
        renderModalStudentBlock(eventId, cachedRows, containerEl, centresEl, data);
      } else if (needsAsyncFetch) {
        window.fetchStudentAchievements(eventId).then(function (res) {
          var liveContainer = document.getElementById('dept-modal-participants-body');
          var liveCentres = document.getElementById('dept-modal-exam-centres');
          if (!liveContainer) return;
          if (res && res.error) {
            liveContainer.innerHTML = ui ? ui.errorHtml('Unable to load student details right now.') : 'Unable to load student details.';
            return;
          }
          renderModalStudentBlock(eventId, (res && res.data) || [], liveContainer, liveCentres, data);
        });
      }
    }
  }

  /**
   * Open Student Profile Detail Modal
   */
  function openStudent(student) {
    if (!student) return;
    var name = escapeHtml(student.name);
    var programme = escapeHtml(student.programme || 'B.E. VLSI Design and Technology');
    var year = escapeHtml(student.year || 'III Year');
    var batch = escapeHtml(student.batch || '2024–2028');
    var primaryPhoto = student.photoUrl || student.image || '';
    var fallbackPhoto = student.image || '';
    var photoSrc = resolveModalPhoto(primaryPhoto, 'students', fallbackPhoto);
    var localFallback = (typeof window.getLocalAssetFallback === 'function')
      ? window.getLocalAssetFallback(fallbackPhoto, 'students')
      : '';
    var isInsidePages = typeof window !== 'undefined' && window.location && window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    var defaultAvatar = (isInsidePages ? '../' : '') + 'assets/images/department_logo.png';
    if (!photoSrc) photoSrc = localFallback || defaultAvatar;
    var achTitle = escapeHtml(student.achievementTitle || 'Achievements');
    var achievement = escapeHtml(student.achievement || 'To be updated');
    var projects = escapeHtml(student.projectsOverview || student.description || 'To be updated');
    var summaryText = (student.description && student.projectsOverview && student.description !== student.projectsOverview)
      ? escapeHtml(student.description)
      : '';
    var safeLinkedIn = safeLinkUrl(student.linkedin, false);
    var linkedin = safeLinkedIn ? escapeHtml(safeLinkedIn) : '';
    var detailHref = (isInsidePages ? '' : 'pages/') + 'student-detail.html?id=' + encodeURIComponent(student.id || student.name || '');

    var bodyHtml = [
      '<div class="dept-modal-profile">',
      '  <div class="dept-modal-avatar-col">',
      '    <div class="dept-modal-avatar-wrapper">',
      '      <img src="' + escapeHtml(photoSrc) + '" alt="' + name + '" width="100" height="100" decoding="async" class="dept-modal-avatar object-top" data-fallback="' + escapeHtml(localFallback) + '" data-fb2="' + escapeHtml(defaultAvatar) + '" onerror="var s=(+this.dataset.step||0)+1;this.dataset.step=s;if(s===1&&this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback;}else if(s===2&&this.dataset.fb2&&this.src!==this.dataset.fb2){this.src=this.dataset.fb2;}else{this.onerror=null;this.src=\'' + escapeHtml(defaultAvatar) + '\';}">',
      '    </div>',
      '  </div>',
      '  <div class="dept-modal-info-col">',
      '    <h2 id="dept-modal-title" class="dept-modal-name">' + name + '</h2>',
      '    <p class="dept-modal-designation">' + programme + '</p>',
      '    <div class="dept-modal-meta-list">',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> <span><strong>Year:</strong> ' + year + '</span></div>',
      '      <div class="dept-modal-meta-item"><i class="fa-solid fa-calendar" aria-hidden="true"></i> <span><strong>Batch:</strong> ' + batch + '</span></div>',
      linkedin ? ('      <div class="dept-modal-meta-item"><i class="fa-brands fa-linkedin" aria-hidden="true"></i> <span><strong>LinkedIn:</strong> <a href="' + linkedin + '" target="_blank" rel="noopener noreferrer" class="dept-modal-link">View Profile</a></span></div>') : '',
      '    </div>',
      '  </div>',
      '</div>',
      summaryText ? [
        '<div class="dept-modal-section">',
        '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-id-card" aria-hidden="true"></i> Profile & Skills Summary</h3>',
        '  <p class="dept-modal-text whitespace-pre-line">' + summaryText + '</p>',
        '</div>'
      ].join('\n') : '',
      '<div class="dept-modal-section">',
      '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-trophy" aria-hidden="true"></i> ' + achTitle + '</h3>',
      '  <p class="dept-modal-text whitespace-pre-line">' + achievement + '</p>',
      '</div>',
      '<div class="dept-modal-section">',
      '  <h3 class="dept-modal-section-title"><i class="fa-solid fa-microchip" aria-hidden="true"></i> Projects & Technical Portfolio</h3>',
      '  <p class="dept-modal-text whitespace-pre-line">' + projects + '</p>',
      '</div>'
    ].filter(Boolean).join('\n');

    openModal({
      badge: '<span class="dept-badge-pill"><i class="fa-solid fa-user-graduate mr-1.5" aria-hidden="true"></i>Student Profile</span>',
      body: bodyHtml,
      footer: [
        '<a href="' + escapeHtml(detailHref) + '" class="dept-modal-btn-primary"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Full Profile</a>',
        linkedin ? ('<a href="' + linkedin + '" target="_blank" rel="noopener noreferrer" class="dept-modal-btn-close"><i class="fa-brands fa-linkedin" aria-hidden="true"></i> LinkedIn</a>') : '',
        '<button type="button" class="dept-modal-btn-close">Close</button>'
      ].filter(Boolean).join('\n')
    });
  }

  // Export to window
  window.DeptModal = {
    open: openModal,
    close: closeModal,
    openFaculty: openFaculty,
    openHOD: openHOD,
    openEvent: openEvent,
    openWorkshops: openWorkshops,
    openAchievement: openAchievement,
    openStudent: openStudent
  };

})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
