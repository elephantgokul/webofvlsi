(function (window, document) {
  'use strict';

  var categories = {
    workshops: 'Workshops',
    workshop: 'Workshops',
    'technical-training': 'Technical Training',
    'guest-lectures': 'Guest Lectures',
    talk: 'Expert Talk',
    lecture: 'Lecture',
    hackathons: 'Hackathons',
    hackathon: 'Hackathons',
    'innovation-activities': 'Innovation Activities',
    competitions: 'Competitions',
    competition: 'Competition',
    certification: 'Certification',
    symposium: 'Symposium',
    cultural: 'Cultural',
    alumni: 'Alumni',
    academic: 'Academic',
    career: 'Career',
    event: 'Department Activity'
  };

  var LEGACY_ID_ALIASES = {
    'synopsys-workshop': 'synopsys-workshop-feb',
    'chip-design': 'cadence-workshop-internal'
  };

  var imagePathPattern = /^\.\.\/assets\/images\/(?:events\/[a-z0-9-]+\/|achievements\/)[a-z0-9._-]+\.(?:avif|jpe?g|png|webp)$/i;
  var currentPhotos = [];
  var currentPhotoIndex = 0;
  var transitionTimer = 0;

  function cleanText(value) {
    if (value === undefined || value === null) return '';
    return String(value).replace(/\s*\u2014\s*/g, ' - ');
  }

  function slugify(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function buildStaticEventList() {
    var combined = [];
    var seen = Object.create(null);
    [window.EVENTS_DATA, window.EVENTS_CONDUCTED, window.PARTICIPATED_EVENTS_ARCHIVE].forEach(function (list) {
      if (!Array.isArray(list)) return;
      list.forEach(function (item) {
        if (!item || !item.id) return;
        var key = String(item.id).trim().toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        combined.push(item);
      });
    });
    return combined;
  }

  function findEventInList(list, requestedId) {
    var q = String(requestedId || '').trim();
    if (!q || !Array.isArray(list)) return null;
    var qLower = q.toLowerCase();
    var qSlug = slugify(q);
    var aliasTarget = LEGACY_ID_ALIASES[qLower] || LEGACY_ID_ALIASES[qSlug] || '';

    var match = list.find(function (ev) { return ev && String(ev.id || '').trim() === q; });
    if (match) return match;

    match = list.find(function (ev) { return ev && String(ev.id || '').trim().toLowerCase() === qLower; });
    if (match) return match;

    if (aliasTarget) {
      match = list.find(function (ev) { return ev && String(ev.id || '').trim().toLowerCase() === aliasTarget; });
      if (match) return match;
    }

    if (qSlug) {
      match = list.find(function (ev) {
        return ev && (slugify(ev.id) === qSlug || slugify(ev.title) === qSlug);
      });
      if (match) return match;
    }

    return null;
  }

  function extractRequestedId() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get('id') || params.get('event') || params.get('slug') || '';
    if (!raw && window.location.hash) {
      var hash = window.location.hash.replace(/^#/, '').trim();
      if (hash.indexOf('id=') === 0 || hash.indexOf('event=') === 0) {
        raw = hash.split('=')[1] || '';
      } else {
        raw = hash;
      }
    }
    try {
      return decodeURIComponent(String(raw || '')).trim();
    } catch (e) {
      return String(raw || '').trim();
    }
  }

  function element(tagName, className, text) {
    var item = document.createElement(tagName);
    if (className) item.className = className;
    if (text !== undefined && text !== null) item.textContent = cleanText(text);
    return item;
  }

  function add(parent, child) {
    parent.appendChild(child);
    return child;
  }

  function valueOrPending(value) {
    return value ? cleanText(value) : 'Awaiting activity report';
  }

  function addFact(root, label, value) {
    var fact = add(root, element('div', 'ed-fact'));
    add(fact, element('span', 'ed-fact-label', label));
    add(fact, element('span', value ? 'ed-fact-value' : 'ed-fact-value ed-pending', valueOrPending(value)));
  }

  function addParticipation(root, label, value) {
    var row = add(root, element('div', 'ed-participation-row'));
    add(row, element('span', '', label));
    return add(row, element('strong', '', value === null || value === undefined ? 'Pending' : String(value)));
  }

  function renderStudentParticipantsPanel(detailsRoot, event, rows, error) {
    var existing = document.getElementById('ed-student-participants-panel');
    if (existing) existing.remove();

    var ui = window.StudentAchievementsUI;
    var section = element('section', 'ed-panel');
    section.id = 'ed-student-participants-panel';
    add(section, element('h2', '', 'Participating students & awardees'));

    if (error) {
      add(section, element('p', 'ed-empty-list', 'Unable to load student records right now.'));
      add(detailsRoot, section);
      return;
    }

    if (!Array.isArray(rows) || rows.length === 0) {
      return;
    }

    if (event.id === 'nptel-certification-2026' && ui) {
      var wrapper = add(section, element('div'));
      wrapper.innerHTML = ui.renderNptelModalHtml(rows);
      add(detailsRoot, section);
      return;
    }

    var list = add(section, element('ul', 'ed-list'));
    rows.forEach(function (r) {
      var label = cleanText(r.name || 'Student');
      if (r.award_title) label += ' - ' + cleanText(r.award_title);
      add(list, element('li', '', label));
    });
    add(detailsRoot, section);
  }

  function normalizePhotoUrl(rawSrc) {
    var src = String(rawSrc || '').trim();
    if (!src || /[\u0000-\u001f\u007f]/.test(src)) return '';
    if (src.indexOf('assets/') === 0) src = '../' + src;
    if (imagePathPattern.test(src)) return src;
    if (/^https:\/\/jwtynencyqwiybsspiih\.supabase\.co\//i.test(src)) {
      try {
        var parsed = new URL(src);
        return parsed.protocol === 'https:' ? parsed.href : '';
      } catch (e) {
        return '';
      }
    }
    return '';
  }

  function validPhotos(event) {
    var source = [];
    if (Array.isArray(event.photos) && event.photos.length) {
      source = event.photos;
    } else if (Array.isArray(event.gallery) && event.gallery.length) {
      source = event.gallery.map(function (src) {
        return { src: src, alt: (event.title || 'Event') + ' photograph' };
      });
    } else if (event.poster_url) {
      source = [{ src: event.poster_url, alt: (event.title || 'Event') + ' poster' }];
    }

    return source.map(function (photo) {
      if (!photo) return null;
      var raw = typeof photo === 'string' ? photo : photo.src;
      var normalized = normalizePhotoUrl(raw);
      if (!normalized) return null;
      var altText = (typeof photo === 'object' && photo.alt && String(photo.alt).trim())
        ? cleanText(photo.alt)
        : cleanText((event.title || 'Event') + ' photograph');
      return { src: normalized, alt: altText };
    }).filter(Boolean);
  }

  function renderList(root, title, items) {
    var section = add(root, element('section', 'ed-panel'));
    add(section, element('h2', '', title));
    if (!Array.isArray(items) || items.length === 0) {
      add(section, element('p', 'ed-empty-list', 'Details will be added from the activity report.'));
      return;
    }
    var list = add(section, element('ul', 'ed-list'));
    items.forEach(function (item) { add(list, element('li', '', item)); });
  }

  function renderGallery(root, photos) {
    var section = add(root, element('section', 'ed-gallery'));
    var heading = add(section, element('div', 'ed-gallery-heading'));
    var titleBlock = add(heading, element('div'));
    add(titleBlock, element('h2', '', 'Photo gallery'));
    add(titleBlock, element('p', '', 'Department supplied photographs for this activity.'));

    if (!photos.length) {
      var empty = add(section, element('div', 'ed-gallery-empty'));
      var icon = add(empty, element('i', 'fa-regular fa-images'));
      icon.setAttribute('aria-hidden', 'true');
      add(empty, element('strong', '', 'Photographs will be added here'));
      add(empty, element('p', '', 'No event photographs were included with the available files. This gallery is ready for images supplied by the department.'));
      return;
    }

    var grid = add(section, element('div', 'ed-gallery-grid'));
    photos.forEach(function (photo, index) {
      var button = add(grid, element('button', 'ed-photo-button'));
      button.type = 'button';
      button.setAttribute('aria-label', 'Open photo ' + (index + 1) + ': ' + photo.alt);
      var image = add(button, element('img'));
      image.src = photo.src;
      image.alt = photo.alt;
      image.width = 580;
      image.height = 400;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', function () { button.remove(); });
      button.addEventListener('click', function () { openLightbox(photos, index); });
    });
  }

  function renderLoading() {
    var root = document.getElementById('event-detail');
    if (!root) return;
    root.setAttribute('aria-busy', 'true');
    root.innerHTML = '<div class="text-center py-12" style="color:var(--ink-muted)">' +
      '<i class="fa-solid fa-spinner fa-spin text-2xl mb-3" style="display:block;color:var(--accent)" aria-hidden="true"></i>' +
      '<p class="text-sm">Loading event details...</p>' +
      '</div>';
  }

  function renderEvent(event) {
    var root = document.getElementById('event-detail');
    if (!root) return;
    root.replaceChildren();

    var safeTitle = cleanText(event.title || 'Event Details');
    var heading = add(root, element('section', 'ed-heading'));
    var breadcrumb = add(heading, element('nav', 'ed-breadcrumb'));
    breadcrumb.setAttribute('aria-label', 'Breadcrumb');
    var home = add(breadcrumb, element('a', '', 'Home'));
    home.href = '../index.html';
    add(breadcrumb, element('span', '', '/'));
    var eventsLink = add(breadcrumb, element('a', '', 'Events'));
    eventsLink.href = 'events.html';
    add(breadcrumb, element('span', '', '/'));
    var archiveLink = add(breadcrumb, element('a', '', 'Events Conducted'));
    archiveLink.href = 'events-conducted.html';
    add(breadcrumb, element('span', '', '/'));
    add(breadcrumb, element('span', '', safeTitle));
    add(heading, element('p', 'ec-eyebrow', categories[event.category || event.cat] || 'Activity'));
    add(heading, element('h1', 'ed-title', safeTitle));
    add(heading, element('p', 'ed-intro', event.description || event.desc || 'An event summary and outcomes will be added from the activity report.'));

    var externalReg = (window.EventsManager && typeof window.EventsManager.getExternalRegistrationInfo === 'function')
      ? window.EventsManager.getExternalRegistrationInfo(event)
      : null;
    if (externalReg) {
      var regBlock = add(heading, element('div', 'ed-reg-block'));
      var regBtn = add(regBlock, element('a', 'btn-primary text-xs'));
      regBtn.href = externalReg.href;
      regBtn.target = '_blank';
      regBtn.rel = 'noopener noreferrer';
      var regIcon = add(regBtn, element('i', 'fa-solid fa-arrow-up-right-from-square text-[10px]'));
      regIcon.setAttribute('aria-hidden', 'true');
      regBtn.appendChild(document.createTextNode(' Register now'));
      add(regBlock, element('p', 'ds-reg-note ds-reg-note--left', externalReg.note));
    }

    var overview = add(root, element('section', 'ed-overview'));
    var factsPanel = add(overview, element('section', 'ed-panel'));
    add(factsPanel, element('h2', '', 'Event information'));
    var facts = add(factsPanel, element('div', 'ed-facts'));
    var resolvedDateLabel = event.dateLabel || (event.event_date ? String(event.event_date) : '');
    addFact(facts, 'Date', resolvedDateLabel);
    addFact(facts, 'Duration', event.duration);
    addFact(facts, 'Venue', event.venue);
    addFact(facts, 'Category', categories[event.category || event.cat] || 'Activity');
    addFact(facts, 'IIC activity category', event.iicCategory);
    addFact(facts, 'Theme', event.theme);
    addFact(facts, 'Resource person', event.resourcePerson);
    addFact(facts, 'Designation', event.designation);
    addFact(facts, 'Organization', event.organization);
    addFact(facts, 'Academic year', event.academicYear);
    if (event.speakerBio) add(factsPanel, element('p', 'ed-speaker-bio', event.speakerBio));

    var participation = add(overview, element('section', 'ed-panel'));
    add(participation, element('h2', '', 'Participation'));
    var participationRows = add(participation, element('div', 'ed-participation'));
    var canFetchStudents = typeof window.fetchStudentAchievements === 'function' && Boolean(event.id);
    var studentsCountEl = addParticipation(
      participationRows,
      'Students',
      canFetchStudents ? 'Loading...' : event.students
    );
    addParticipation(participationRows, 'Staff', event.staffLabel || event.staff);

    var details = add(root, element('div', 'ed-detail-sections'));
    renderList(details, 'Key highlights', event.highlights);
    renderList(details, 'Learning outcomes', event.outcomes);
    renderGallery(root, validPhotos(event));

    if (canFetchStudents) {
      window.fetchStudentAchievements(event.id).then(function (res) {
        if (!document.body.contains(studentsCountEl)) return;
        var rows = (res && Array.isArray(res.data)) ? res.data : [];
        if (res && res.error) {
          studentsCountEl.textContent = (event.students !== undefined && event.students !== null)
            ? String(event.students)
            : 'Unavailable';
        } else if (rows.length > 0) {
          studentsCountEl.textContent = String(rows.length);
        } else {
          studentsCountEl.textContent = (event.students !== undefined && event.students !== null)
            ? String(event.students)
            : '0';
        }
        renderStudentParticipantsPanel(details, event, rows, res ? res.error : null);
      });
    }

    var navLinks = add(root, element('div', 'flex flex-wrap items-center gap-4 mt-8'));
    var backToEvents = add(navLinks, element('a', 'ec-back-link', '← Back to Events'));
    backToEvents.href = 'events.html';
    var backToArchive = add(navLinks, element('a', 'ec-back-link', 'Browse Events Conducted'));
    backToArchive.href = 'events-conducted.html';

    root.setAttribute('aria-busy', 'false');
    document.title = safeTitle + ' - VLSI | SIET';
    var description = document.querySelector('meta[name="description"]');
    if (description) description.content = safeTitle + ' - event information and photographs from the SIET VLSI Department.';
  }

  function renderNotFound() {
    var root = document.getElementById('event-detail');
    if (!root) return;
    var section = element('section', 'ed-error');
    add(section, element('h1', '', 'Event not found'));
    add(section, element('p', '', 'This event link is invalid or the activity is not in the archive.'));
    var linkWrap = add(section, element('div', 'flex flex-wrap justify-center gap-4 mt-4'));
    var backEvents = add(linkWrap, element('a', 'ec-back-link', '← Back to Events'));
    backEvents.href = 'events.html';
    var backArchive = add(linkWrap, element('a', 'ec-back-link', 'Browse Events Conducted'));
    backArchive.href = 'events-conducted.html';
    root.replaceChildren(section);
    root.setAttribute('aria-busy', 'false');
  }

  function updateLightbox() {
    if (!currentPhotos.length) return;
    var image = document.getElementById('lightbox-image');
    image.classList.add('is-changing');
    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(function () {
      var photo = currentPhotos[currentPhotoIndex];
      image.hidden = false;
      image.src = photo.src;
      image.alt = photo.alt;
      document.getElementById('lightbox-count').textContent = (currentPhotoIndex + 1) + ' / ' + currentPhotos.length;
      document.getElementById('lightbox-caption').textContent = photo.alt;
      image.classList.remove('is-changing');
    }, 100);
  }

  function openLightbox(photos, index) {
    currentPhotos = photos;
    currentPhotoIndex = index;
    var dialog = document.getElementById('event-lightbox');
    updateLightbox();
    if (!dialog.open) dialog.showModal();
  }

  function movePhoto(direction) {
    if (!currentPhotos.length) return;
    currentPhotoIndex = (currentPhotoIndex + direction + currentPhotos.length) % currentPhotos.length;
    updateLightbox();
  }

  function setupLightbox() {
    var dialog = document.getElementById('event-lightbox');
    if (!dialog) return;
    document.getElementById('lightbox-close').addEventListener('click', function () { dialog.close(); });
    document.getElementById('lightbox-previous').addEventListener('click', function () { movePhoto(-1); });
    document.getElementById('lightbox-next').addEventListener('click', function () { movePhoto(1); });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      var image = document.getElementById('lightbox-image');
      if (image) {
        image.hidden = true;
        image.removeAttribute('src');
      }
    });
    document.getElementById('lightbox-fullscreen').addEventListener('click', function () {
      if (document.fullscreenElement === dialog) {
        document.exitFullscreen();
      } else if (dialog.requestFullscreen) {
        dialog.requestFullscreen().catch(function () { dialog.classList.toggle('is-fullscreen-fallback'); });
      } else {
        dialog.classList.toggle('is-fullscreen-fallback');
      }
    });
    document.addEventListener('keydown', function (event) {
      if (!dialog.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        movePhoto(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        movePhoto(1);
      }
    });
  }

  async function initEventDetail() {
    setupLightbox();
    var requestedId = extractRequestedId();
    var staticList = buildStaticEventList();

    if (!requestedId) {
      renderNotFound();
      return;
    }

    var selectedEvent = findEventInList(staticList, requestedId);
    if (selectedEvent) {
      renderEvent(selectedEvent);
      return;
    }

    renderLoading();

    try {
      if (window.EventsManager && typeof window.EventsManager.fetchEventById === 'function') {
        selectedEvent = await window.EventsManager.fetchEventById(requestedId);
      }
      if (!selectedEvent && window.EventsManager && typeof window.EventsManager.fetchEvents === 'function') {
        var allEvents = await window.EventsManager.fetchEvents({ status: 'published', conducted_only: false });
        selectedEvent = findEventInList(allEvents, requestedId);
      }
    } catch (err) {
      console.warn('[EventDetail] Failed async event lookup:', {
        requestedId: requestedId,
        error: err && err.message ? err.message : err
      });
    }

    if (selectedEvent) {
      renderEvent(selectedEvent);
      return;
    }

    console.warn('[EventDetail] Event not found:', {
      requestedId: requestedId,
      search: window.location.search,
      hash: window.location.hash,
      staticIdsCount: staticList.length
    });
    renderNotFound();
  }

  initEventDetail();
}(window, document));
