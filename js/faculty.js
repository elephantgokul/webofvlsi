// js/faculty.js - Faculty Directory with Resilient Loading, Deduplication & Detail Modal

function resolveFacultyPhotoChain(fac) {
    var LOCAL_FACULTY_WEBP = ['dhilipkumar', 'prema', 'priscillasophia', 'renita', 'vasanthi'];
    var rawPhoto = fac.photoUrl || fac.photo_url || fac.image || '';
    var baseName = rawPhoto ? String(rawPhoto).split('?')[0].split('#')[0].split('/').pop() : '';
    var stem = baseName.replace(/\.[a-z0-9]+$/i, '').toLowerCase();
    var defaultAvatar = '../assets/images/department_logo.png';
    var localWebp = (LOCAL_FACULTY_WEBP.indexOf(stem) !== -1) ? ('../assets/images/faculty/' + stem + '.webp') : '';
    var localOrig = baseName ? ('../assets/images/faculty/' + baseName) : '';
    var supaSrc = (rawPhoto && typeof resolveSupabaseImageUrl === 'function')
        ? resolveSupabaseImageUrl(rawPhoto, 'faculty', rawPhoto)
        : '';
    var chain = [localWebp, supaSrc, localOrig, defaultAvatar].filter(function (v, idx, arr) {
        return v && arr.indexOf(v) === idx;
    });
    return {
        photoSrc: chain[0] || defaultAvatar,
        fb1: chain[1] || defaultAvatar,
        fb2: chain[2] || defaultAvatar,
        defaultAvatar: defaultAvatar
    };
}

// Shared card renderer (used by achievements.html faculty tab until Batch B)
function createFacultyCardElement(fac, index) {
    var escapeHtml = window.escapeHtml;
    var isHead = fac.designation && fac.designation.toLowerCase().includes('head');
    var photo = resolveFacultyPhotoChain(fac);
    var designationLabel = (fac.designation || '')
        .replace('Assistant Professor', 'Asst. Prof')
        .replace('Associate Professor & Head', 'Assoc. Prof & Head');
    var specialization = fac.specialization || 'VLSI Design and Technology';

    var card = document.createElement('article');
    card.className = 'faculty-item faculty-card surface-card overflow-hidden relative interactive-detail-card flex flex-col';
    card.dataset.spec = [fac.specialization, fac.designation].join(' ').toLowerCase();

    var emailButton = (fac.email && String(fac.email).trim())
        ? `<a href="mailto:${escapeHtml(fac.email.trim())}" aria-label="Email ${escapeHtml(fac.name)}" title="Email" class="ds-faculty-mail relative z-10"><i class="fa-solid fa-envelope" aria-hidden="true"></i></a>`
        : '';

    card.innerHTML = `
      <div class="ds-faculty-card-top">
        <div class="ds-faculty-avatar-wrap">
          <img src="${escapeHtml(photo.photoSrc)}" alt="${escapeHtml(fac.name)}" width="88" height="88" loading="lazy" decoding="async" class="ds-faculty-avatar" data-fb1="${escapeHtml(photo.fb1)}" data-fb2="${escapeHtml(photo.fb2)}" data-fb-end="${escapeHtml(photo.defaultAvatar)}" onerror="var s=(+this.dataset.step||0)+1;this.dataset.step=s;if(s===1&&this.dataset.fb1&&this.src!==this.dataset.fb1){this.src=this.dataset.fb1;}else if(s===2&&this.dataset.fb2&&this.src!==this.dataset.fb2){this.src=this.dataset.fb2;}else{this.onerror=null;this.src=this.dataset.fbEnd||'../assets/images/department_logo.png';}">
        </div>
        <span class="ds-tag ${isHead ? 'ds-tag--accent' : ''}">${escapeHtml(designationLabel)}</span>
      </div>
      <div class="p-5 flex flex-col justify-between flex-1">
        <div>
          <h3 class="font-display font-semibold text-base" style="color:var(--ink)">${escapeHtml(fac.name)}</h3>
          <p class="text-xs font-medium mt-0.5 mb-3" style="color:var(--accent)">${escapeHtml(fac.designation)}</p>
          <div class="space-y-1 mb-4 text-xs" style="color:var(--ink-secondary)">
            <p><i class="fa-solid fa-graduation-cap w-4" style="color:var(--ink-muted)" aria-hidden="true"></i> ${escapeHtml(fac.qualification)}</p>
            <p><i class="fa-solid fa-flask w-4" style="color:var(--ink-muted)" aria-hidden="true"></i> ${escapeHtml(specialization)}</p>
          </div>
        </div>
        <div class="pt-3 flex items-center justify-between" style="border-top:1px solid var(--border)">
          <button type="button" class="card-trigger-btn view-details-hint" aria-haspopup="dialog" aria-label="View profile of ${escapeHtml(fac.name)}"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> View profile</button>
          ${emailButton}
        </div>
      </div>
    `;

    var triggerBtn = card.querySelector('.card-trigger-btn');
    if (triggerBtn) {
        triggerBtn.addEventListener('click', function () {
            if (window.DeptModal && typeof window.DeptModal.openFaculty === 'function') {
                window.DeptModal.openFaculty(fac);
            }
        });
    }

    return card;
}

// Ruled editorial directory row renderer (used by pages/faculty.html)
function createFacultyRowElement(fac, index) {
    var escapeHtml = window.escapeHtml;
    var isHead = fac.designation && fac.designation.toLowerCase().includes('head');
    var photo = resolveFacultyPhotoChain(fac);
    var rowNum = String((index || 0) + 1).padStart(2, '0');
    var specialization = fac.specialization || 'VLSI Design and Technology';
    var email = fac.email && String(fac.email).trim() ? String(fac.email).trim() : '';

    var row = document.createElement('article');
    row.className = 'faculty-item ds-faculty-row relative interactive-detail-card';
    row.dataset.spec = [fac.specialization, fac.designation].join(' ').toLowerCase();

    var emailLink = email
        ? `<a href="mailto:${escapeHtml(email)}" aria-label="Email ${escapeHtml(fac.name)}" class="ds-faculty-mail relative z-10"><i class="fa-solid fa-envelope text-xs" aria-hidden="true"></i><span class="ds-faculty-mail-text">${escapeHtml(email)}</span></a>`
        : '';

    row.innerHTML = `
      <span class="ds-dir-idx">${escapeHtml(rowNum)}</span>
      <div class="ds-faculty-row-photo">
        <img src="${escapeHtml(photo.photoSrc)}" alt="${escapeHtml(fac.name)}" width="88" height="88" loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async" class="ds-faculty-avatar" data-fb1="${escapeHtml(photo.fb1)}" data-fb2="${escapeHtml(photo.fb2)}" data-fb-end="${escapeHtml(photo.defaultAvatar)}" onerror="var s=(+this.dataset.step||0)+1;this.dataset.step=s;if(s===1&&this.dataset.fb1&&this.src!==this.dataset.fb1){this.src=this.dataset.fb1;}else if(s===2&&this.dataset.fb2&&this.src!==this.dataset.fb2){this.src=this.dataset.fb2;}else{this.onerror=null;this.src=this.dataset.fbEnd||'../assets/images/department_logo.png';}">
      </div>
      <div class="ds-faculty-row-main">
        <div class="ds-faculty-row-head">
          <h2 class="ds-faculty-row-name">${escapeHtml(fac.name)}</h2>
          <span class="ds-tag ${isHead ? 'ds-tag--accent' : ''}">${escapeHtml(isHead ? 'Head of department' : 'Faculty')}</span>
        </div>
        <p class="ds-faculty-row-role">${escapeHtml(fac.designation)}</p>
        <p class="ds-faculty-row-meta">
          <span>${escapeHtml(fac.qualification)}</span>
          <span class="ds-dot-sep" aria-hidden="true">·</span>
          <span>${escapeHtml(specialization)}</span>
        </p>
      </div>
      <div class="ds-faculty-row-actions">
        <button type="button" class="card-trigger-btn view-details-hint" aria-haspopup="dialog" aria-label="View profile of ${escapeHtml(fac.name)}">
          View profile <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
        </button>
        ${emailLink}
      </div>
    `;

    var triggerBtn = row.querySelector('.card-trigger-btn');
    if (triggerBtn) {
        triggerBtn.addEventListener('click', function () {
            if (window.DeptModal && typeof window.DeptModal.openFaculty === 'function') {
                window.DeptModal.openFaculty(fac);
            }
        });
    }

    return row;
}

window.createFacultyCardElement = createFacultyCardElement;
window.createFacultyRowElement = createFacultyRowElement;

document.addEventListener('DOMContentLoaded', async () => {
    const listContainer = document.getElementById('faculty-grid');
    if (!listContainer) return;

    const useRows = listContainer.dataset.layout === 'rows';
    let facultyList = [];
    let isRendering = false;

    const orderMap = (typeof window !== 'undefined' && window.FACULTY_SORT_ORDER) ? window.FACULTY_SORT_ORDER : {
        'dr. p. dhilipkumar': 1,
        'mrs. t. renita pearlin': 2,
        'mrs. p. priscillasophia': 3,
        'mrs. c. prema': 4,
        'mrs. r. vasanthi': 5
    };

    async function loadData() {
        if (window.UiStates && typeof window.UiStates.showLoading === 'function') {
            window.UiStates.showLoading(listContainer, { message: 'Loading faculty directory...' });
        }

        try {
            var data = null;
            if (typeof window.fetchDepartmentData === 'function') {
                data = await window.fetchDepartmentData();
            } else if (typeof fetchDepartmentData === 'function') {
                data = await fetchDepartmentData();
            }

            var deptStatus = (typeof window.getDepartmentDataStatus === 'function') ? window.getDepartmentDataStatus() : {};
            var rawList = (data && Array.isArray(data.faculty)) ? data.faculty : [];

            var seen = new Set();
            facultyList = [];
            for (var i = 0; i < rawList.length; i++) {
                var f = rawList[i];
                if (!f) continue;
                var nameKey = (f.name || '').toLowerCase().trim();
                var emailKey = (f.email || '').toLowerCase().trim();
                if ((nameKey && seen.has(nameKey)) || (emailKey && seen.has(emailKey))) continue;
                if (nameKey) seen.add(nameKey);
                if (emailKey) seen.add(emailKey);
                facultyList.push(f);
            }

            if (window.DEPT_FALLBACK_DATA && Array.isArray(window.DEPT_FALLBACK_DATA.faculty)) {
                window.DEPT_FALLBACK_DATA.faculty.forEach(function (fb) {
                    var fbName = (fb.name || '').toLowerCase().trim();
                    var fbEmail = (fb.email || '').toLowerCase().trim();
                    if ((fbName && seen.has(fbName)) || (fbEmail && seen.has(fbEmail))) return;
                    if (fbName) seen.add(fbName);
                    if (fbEmail) seen.add(fbEmail);
                    facultyList.push(fb);
                });
            }

            if (facultyList.length === 0) {
                if (window.UiStates) {
                    window.UiStates.setOfflineNotice(listContainer, false);
                    window.UiStates.showEmpty(listContainer, { icon: 'fa-user-tie', message: 'No faculty data available.' });
                } else {
                    listContainer.innerHTML = '<p class="py-12 text-center text-sm" style="color:var(--ink-muted)">No faculty data available.</p>';
                }
                return;
            }

            renderFaculty(facultyList);
            setupFilters();
            if (window.UiStates) {
                window.UiStates.setOfflineNotice(listContainer, Boolean(deptStatus.offline || deptStatus.supabaseError), { onRetry: loadData });
            }
        } catch (error) {
            console.error('[Faculty] Error loading faculty data:', error);
            if (window.renderSupabaseError) {
                window.UiStates.setOfflineNotice(listContainer, false);
                window.renderSupabaseError(listContainer, 'Could not load faculty data, please refresh', loadData);
            }
        }
    }

    function renderFaculty(list) {
        if (isRendering) return;
        isRendering = true;

        listContainer.replaceChildren();

        const sorted = (typeof window.sortFacultyList === 'function')
            ? window.sortFacultyList(list)
            : list.slice().sort(function (a, b) {
                var nameA = (a.name || '').toLowerCase().trim();
                var nameB = (b.name || '').toLowerCase().trim();
                return (orderMap[nameA] || 99) - (orderMap[nameB] || 99);
            });

        sorted.forEach(function (fac, index) {
            var el = useRows ? createFacultyRowElement(fac, index) : createFacultyCardElement(fac, index);
            listContainer.appendChild(el);
        });

        isRendering = false;
    }

    function setupFilters() {
        const filterGroup = document.getElementById('filter-buttons');
        const btns = document.querySelectorAll('.filter-btn');
        const searchInput = document.getElementById('faculty-search');
        let activeFilter = 'all';
        let searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : '';

        // Hide redundant specialization chip(s) when every loaded faculty row matches them all.
        if (filterGroup && btns.length > 1) {
            const allItems = Array.from(document.querySelectorAll('.faculty-item'));
            const nonAllBtns = Array.from(btns).filter(b => (b.dataset.filter || 'all').toLowerCase() !== 'all');
            const anyDistinct = allItems.length > 0 && nonAllBtns.some(b => {
                const token = (b.dataset.filter || '').toLowerCase();
                return allItems.some(item => (item.dataset.spec || '').toLowerCase().indexOf(token) === -1);
            });
            filterGroup.hidden = !anyDistinct;
        }

        function applyFilters() {
            const items = document.querySelectorAll('.faculty-item');
            let visible = 0;
            items.forEach(item => {
                const spec = (item.dataset.spec || '').toLowerCase();
                const text = item.textContent.toLowerCase();
                const matchesFilter = activeFilter === 'all' || spec.indexOf(activeFilter) !== -1;
                const matchesSearch = !searchQuery || text.indexOf(searchQuery) !== -1;
                const show = matchesFilter && matchesSearch;
                item.hidden = !show;
                if (show) visible++;
            });

            let emptyWrap = document.getElementById('faculty-filter-empty');
            if (visible === 0 && items.length > 0) {
                if (!emptyWrap) {
                    emptyWrap = document.createElement('div');
                    emptyWrap.id = 'faculty-filter-empty';
                    emptyWrap.className = 'py-8';
                    listContainer.appendChild(emptyWrap);
                }
                if (window.UiStates) {
                    window.UiStates.showEmpty(emptyWrap, {
                        icon: 'fa-user-slash',
                        message: 'No faculty members match your current filter.',
                        actionLabel: 'Clear filters',
                        onAction: function () {
                            activeFilter = 'all';
                            searchQuery = '';
                            if (searchInput) searchInput.value = '';
                            btns.forEach(b => {
                                const isAll = (b.dataset.filter || 'all').toLowerCase() === 'all';
                                b.classList.toggle('active', isAll);
                                b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
                            });
                            applyFilters();
                        }
                    });
                }
            } else if (emptyWrap) {
                emptyWrap.remove();
            }
        }

        if (listContainer.dataset.filtersBound) {
            applyFilters();
            return;
        }
        listContainer.dataset.filtersBound = '1';

        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                btns.forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
                activeFilter = (btn.dataset.filter || 'all').toLowerCase();
                applyFilters();
            });
        });

        if (searchInput && !searchInput.dataset.bound) {
            searchInput.dataset.bound = '1';
            searchInput.addEventListener('input', () => {
                searchQuery = searchInput.value.toLowerCase().trim();
                applyFilters();
            });
        }
    }

    loadData();
});
