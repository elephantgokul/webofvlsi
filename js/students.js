const SHOW_ONLY_STUDENTS_WITH_PHOTO = typeof window.SHOW_ONLY_STUDENTS_WITH_PHOTO === 'boolean'
    ? window.SHOW_ONLY_STUDENTS_WITH_PHOTO
    : true;

function hasRealPhoto(student) {
    if (typeof window !== 'undefined' && typeof window.hasRealStudentPhoto === 'function') {
        return window.hasRealStudentPhoto(student);
    }
    if (!student || typeof student !== 'object') return false;
    const raw = student.photoUrl || student.photo_url || student.image || student.photo || student.avatar;
    if (typeof raw !== 'string') return false;
    const trimmed = raw.trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    if (lower === 'null' || lower === 'undefined' || lower === 'none' || lower === 'n/a') return false;
    if (/(?:^|\/)(?:default[-_]?avatar|placeholder|no[-_]?photo|avatar[-_]?placeholder|blank|empty|unknown)\.(?:png|jpe?g|webp|svg|gif)(?:\?|#|$)/i.test(lower)) return false;
    return true;
}

const STUDENT_ATTENDANCE_ORDER = [
    'anandk',
    'gokulp',
    'harinid',
    'kamaleshvk',
    'kavyam',
    'kiruthikas',
    'mohammedaymanm',
    'nithikkannanjs',
    'krnitin',
    'pratheepd',
    'pugazhendhis',
    'vtraghulvasun',
    'roobashris',
    'sakthishreed',
    'sanjeevgh',
    'sankamesvs',
    'santhoshkumars',
    'sooryavelaap',
    'srivatsanp',
    'subhashinin',
    'suman',
    'tharumrm',
    'tharunm',
    'tharunr',
    'sthirumurugan',
    'udhayar',
    'varshavr',
    'winstonchurchil'
].reduce((map, key, idx) => {
    map[key] = idx + 1;
    return map;
}, Object.create(null));

function normalizeStudentOrderKey(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function sortStudentsByAttendanceOrder(list) {
    return (Array.isArray(list) ? list.slice() : []).sort((a, b) => {
        const orderA = STUDENT_ATTENDANCE_ORDER[normalizeStudentOrderKey(a && a.name)] || 9999;
        const orderB = STUDENT_ATTENDANCE_ORDER[normalizeStudentOrderKey(b && b.name)] || 9999;
        if (orderA !== orderB) return orderA - orderB;
        return String((a && a.name) || '').localeCompare(String((b && b.name) || ''), undefined, { sensitivity: 'base' });
    });
}

if (typeof window !== 'undefined') {
    window.SHOW_ONLY_STUDENTS_WITH_PHOTO = SHOW_ONLY_STUDENTS_WITH_PHOTO;
    window.hasRealPhoto = hasRealPhoto;
    window.sortStudentsByAttendanceOrder = sortStudentsByAttendanceOrder;
}

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('students-grid');
    if (!grid) return;

    let allStudents = [];
    const brokenPhotoKeys = new Set();
    let currentFilter = 'ALL';
    let currentSearch = '';
    let currentView = 'card'; // 'card' or 'table'
    let controlsBound = false;

    async function loadStudents() {
        grid.className = 'ds-dir-list';
        grid.innerHTML = generateSkeletons(5);

        try {
            const data = await fetchDepartmentData();
            const deptStatus = (typeof window.getDepartmentDataStatus === 'function') ? window.getDepartmentDataStatus() : {};
            const normalizedStudents = (data.students || []).map(normalizeStudent);
            const filteredStudents = SHOW_ONLY_STUDENTS_WITH_PHOTO
                ? normalizedStudents.filter(hasRealPhoto)
                : normalizedStudents;
            allStudents = sortStudentsByAttendanceOrder(filteredStudents);
            render();
            if (!controlsBound) {
                controlsBound = true;
                setupFilters();
                setupSearch();
                setupViewToggle();
            }
            if (window.UiStates) {
                window.UiStates.setOfflineNotice(grid, Boolean(deptStatus.offline || deptStatus.supabaseError), { onRetry: loadStudents });
            }
        } catch (error) {
            console.error("Failed to load students:", error);
            if (window.UiStates) {
                window.UiStates.setOfflineNotice(grid, false);
                window.UiStates.showError(grid, {
                    message: 'Failed to load student data. Please try again.',
                    onRetry: loadStudents
                });
            }
        }
    }

    loadStudents();

    function getActiveStudentsPool() {
        if (!SHOW_ONLY_STUDENTS_WITH_PHOTO) return allStudents;
        return allStudents.filter(s => !brokenPhotoKeys.has(getStudentIdentifier(s).toLowerCase()));
    }

    function clearStudentFilters() {
        currentFilter = 'ALL';
        currentSearch = '';
        const searchInput = document.getElementById('student-search');
        if (searchInput) searchInput.value = '';
        document.querySelectorAll('.filter-btn').forEach(btn => {
            const isAll = (btn.dataset.filter || 'ALL').toUpperCase() === 'ALL';
            btn.classList.toggle('active', isAll);
            btn.setAttribute('aria-pressed', isAll ? 'true' : 'false');
        });
        render();
    }

    function showEmptyMessage(isNoPhotosAtAll) {
        grid.className = 'grid grid-cols-1';
        const message = isNoPhotosAtAll
            ? 'Student profiles will be added soon.'
            : 'No students found matching your criteria.';
        if (window.UiStates) {
            window.UiStates.showEmpty(grid, {
                icon: isNoPhotosAtAll ? 'fa-users' : 'fa-user-slash',
                message: message,
                actionLabel: isNoPhotosAtAll ? '' : 'Clear filters',
                onAction: isNoPhotosAtAll ? null : clearStudentFilters
            });
            return;
        }
        const wrap = document.createElement('div');
        wrap.className = 'col-span-full text-center py-16';
        wrap.textContent = message;
        grid.replaceChildren(wrap);
    }

    function updateVisibleCount() {
        const countBadge = document.getElementById('student-count');
        if (!countBadge) return;
        const visibleCount = currentView === 'card'
            ? grid.querySelectorAll('.student-item').length
            : grid.querySelectorAll('tbody tr').length;
        countBadge.textContent = `Showing ${visibleCount} student${visibleCount === 1 ? '' : 's'}`;
    }

    function render() {
        const pool = getActiveStudentsPool();
        const filtered = pool.filter(student => {
            const matchesFilter = String(currentFilter).toUpperCase() === 'ALL' || student.yearToken === currentFilter;
            const q = currentSearch.toLowerCase().trim();
            const matchesSearch = !q ||
                (student.name && student.name.toLowerCase().includes(q)) ||
                (student.batch && student.batch.toLowerCase().includes(q)) ||
                (student.achievementTitle && student.achievementTitle.toLowerCase().includes(q)) ||
                (student.projectsOverview && student.projectsOverview.toLowerCase().includes(q)) ||
                (student.description && student.description.toLowerCase().includes(q));

            return matchesFilter && matchesSearch;
        });

        if (pool.length === 0) {
            showEmptyMessage(true);
            updateVisibleCount();
            return;
        }

        if (filtered.length === 0) {
            showEmptyMessage(false);
            updateVisibleCount();
            return;
        }

        if (currentView === 'card') {
            renderCardView(filtered);
        } else {
            renderTableView(filtered);
        }
        updateVisibleCount();
    }

    function renderCardView(students) {
        grid.className = 'ds-dir-list';
        grid.replaceChildren();

        const fragment = document.createDocumentFragment();
        students.forEach((student, index) => {
            const yearLabel = getYearLabel(student);
            const rowNum = String(index + 1).padStart(2, '0');
            const primaryPhoto = student.photoUrl || student.image;
            const fallbackPhoto = student.image || '';
            const photoSrc = typeof resolveSupabaseImageUrl === 'function'
                ? resolveSupabaseImageUrl(primaryPhoto, 'students', fallbackPhoto)
                : resolveAssetPath(primaryPhoto || fallbackPhoto);

            const photoInitials = String(student.name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
            const photoFallback = `<div class="ds-student-fallback" style="font-family:var(--font-display);font-size:1rem;font-weight:600" aria-hidden="true">${escapeHtml(photoInitials)}</div>`;
            const batchText = student.batch ? `Batch ${escapeHtml(student.batch)}` : '';

            const achText = student.achievementTitle || student.achievement || '';
            const cleanAch = achText.replace(/^\s*(?:[-*•]\s*|\d+[.)]\s+)/, '').split('\n')[0];
            const achievementPreview = cleanAch
                ? `<p class="text-xs line-clamp-2 mt-2" style="color:var(--ink-secondary)"><i class="fa-solid fa-trophy mr-1.5" style="color:var(--accent)" aria-hidden="true"></i>${escapeHtml(cleanAch)}</p>`
                : '';

            const projText = student.projectsOverview || student.projects_overview || student.projects || student.project || '';
            const cleanProj = String(projText).replace(/^\s*(?:[-*•]\s*|\d+[.)]\s+)/, '').split('\n')[0];
            const projectsPreview = cleanProj
                ? `<p class="text-xs line-clamp-2 mt-1" style="color:var(--ink-secondary)"><i class="fa-solid fa-microchip mr-1.5" style="color:var(--accent)" aria-hidden="true"></i><span class="font-medium" style="color:var(--ink)">Projects: </span>${escapeHtml(cleanProj)}</p>`
                : '';

            const linkedinHref = getExternalHref(student.linkedin || student.linkedin_url || student.linkedinUrl, 'linkedin');
            const linkedinBtn = linkedinHref
                ? `<a href="${escapeHtml(linkedinHref)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile of ${escapeHtml(student.name)}" title="LinkedIn profile" class="relative z-10 ds-faculty-mail"><i class="fa-brands fa-linkedin-in" aria-hidden="true"></i></a>`
                : '';

            const localFallback = typeof getLocalAssetFallback === 'function'
                ? getLocalAssetFallback(fallbackPhoto, 'students')
                : resolveAssetPath(fallbackPhoto);

            const photoHtml = photoSrc
                ? `<div class="ds-student-photo">${photoFallback}<img data-src="${escapeHtml(photoSrc)}" alt="${escapeHtml(student.name)}" width="88" height="88" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async" class="student-photo-img" data-fallback="${escapeHtml(localFallback)}"></div>`
                : `<div class="ds-student-photo">${photoFallback}</div>`;

            let pointsBadgeHtml = '';
            if (typeof computeStudentScore === 'function') {
                const scoring = computeStudentScore(student);
                if (scoring.totalPoints > 0) {
                    pointsBadgeHtml = `<div class="flex flex-wrap items-center gap-2 mt-2">
                        <span class="ds-student-points">${scoring.totalPoints} pts</span>
                        ${scoring.projectCount > 0 ? `<span class="ds-tag">${scoring.projectCount} ${scoring.projectCount === 1 ? 'project' : 'projects'}</span>` : ''}
                    </div>`;
                }
            }

            const row = document.createElement('article');
            row.className = 'student-item ds-student-row relative interactive-detail-card';
            row.dataset.year = student.yearToken;

            row.innerHTML = `
              ${photoHtml}
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="ds-dir-idx">${escapeHtml(rowNum)}</span>
                  <h3 class="font-display font-semibold text-base" style="color:var(--ink)">${escapeHtml(student.name)}</h3>
                  <span class="ds-tag ds-tag--accent">${escapeHtml(yearLabel)}</span>
                  ${batchText ? `<span class="ds-tag">${batchText}</span>` : ''}
                </div>
                ${achievementPreview}
                ${projectsPreview}
                ${pointsBadgeHtml}
              </div>
              <div class="ds-student-actions">
                <button type="button" class="card-trigger-btn view-details-hint" aria-haspopup="dialog" aria-label="View profile of ${escapeHtml(student.name)}">
                  View profile <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
                </button>
                ${linkedinBtn}
              </div>
            `;

            const triggerBtn = row.querySelector('.card-trigger-btn');
            if (triggerBtn) {
                triggerBtn.addEventListener('click', function () {
                    if (window.DeptModal && typeof window.DeptModal.openStudent === 'function') {
                        window.DeptModal.openStudent(student);
                    }
                });
            }

            const imgEl = row.querySelector('.student-photo-img');
            if (imgEl) {
                imgEl.addEventListener('error', function () {
                    const fb = this.dataset.fallback;
                    if (fb && !this.dataset.tried && this.src !== fb) {
                        this.dataset.tried = '1';
                        this.src = fb;
                        return;
                    }
                    if (SHOW_ONLY_STUDENTS_WITH_PHOTO) {
                        brokenPhotoKeys.add(getStudentIdentifier(student).toLowerCase());
                        if (row.parentNode) row.remove();
                        if (grid.querySelectorAll('.student-item').length === 0) {
                            showEmptyMessage(getActiveStudentsPool().length === 0);
                        }
                        updateVisibleCount();
                    } else {
                        this.style.display = 'none';
                    }
                });
                imgEl.src = imgEl.dataset.src || '';
            }

            fragment.appendChild(row);
        });
        grid.appendChild(fragment);
    }

    function renderTableView(students) {
        grid.className = '';
        grid.innerHTML = `
        <div class="ds-dir-list overflow-x-auto">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Year</th>
                        <th>Batch</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.map((s, i) => `
                        <tr>
                            <td class="font-mono text-xs">${i + 1}</td>
                            <td class="font-semibold" style="color:var(--ink)">${escapeHtml(s.name)}</td>
                            <td><span class="ds-tag ds-tag--accent">${escapeHtml(getYearLabel(s))}</span></td>
                            <td class="font-mono text-xs">${escapeHtml(s.batch)}</td>
                            <td><a href="${escapeHtml(getStudentDetailHref(s))}" class="text-link text-link--accent text-xs">View</a></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>`;
    }

    function setupFilters() {
        const btns = document.querySelectorAll('.filter-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                btns.forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                    b.style.background = '';
                    b.style.color = '';
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
                currentFilter = btn.dataset.filter || 'ALL';
                render();
            });
        });
    }

    function setupSearch() {
        const input = document.getElementById('student-search');
        if (!input) return;

        let debounceTimer;
        input.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                currentSearch = e.target.value;
                render();
            }, 200);
        });
    }

    function setupViewToggle() {
        const cardBtn = document.getElementById('view-card');
        const tableBtn = document.getElementById('view-table');
        if (!cardBtn || !tableBtn) return;

        cardBtn.addEventListener('click', () => {
            currentView = 'card';
            cardBtn.classList.add('active');
            tableBtn.classList.remove('active');
            cardBtn.setAttribute('aria-pressed', 'true');
            tableBtn.setAttribute('aria-pressed', 'false');
            render();
        });

        tableBtn.addEventListener('click', () => {
            currentView = 'table';
            tableBtn.classList.add('active');
            cardBtn.classList.remove('active');
            tableBtn.setAttribute('aria-pressed', 'true');
            cardBtn.setAttribute('aria-pressed', 'false');
            render();
        });
    }

    function normalizeStudent(student) {
        return {
            id: String(student.id || student.student_id || student.name || ''),
            name: String(student.name || ''),
            programme: student.programme || '',
            year: student.year || '',
            batch: student.batch || '',
            achievementTitle: student.achievementTitle || student.achievement_title || 'Achievement',
            achievement: student.achievement || '',
            description: student.description || '',
            projectsOverview: student.projectsOverview || student.projects_overview || student.projects || student.project || '',
            image: student.image || '',
            photoUrl: student.photoUrl || student.photo_url || student.image || '',
            linkedin: student.linkedin || student.linkedin_url || student.linkedinUrl || '',
            github: student.github || student.github_url || student.githubUrl || '',
            yearToken: student.yearToken || getYearToken(student.year)
        };
    }

    function getStudentIdentifier(student) {
        return student.id || student.name || '';
    }

    function getStudentDetailHref(student) {
        var id = encodeURIComponent(getStudentIdentifier(student));
        return 'student-detail.html?id=' + id;
    }

    function getYearToken(year) {
        const text = String(year || '').toUpperCase();
        if (text.includes('IV')) return 'IV';
        if (text.includes('III')) return 'III';
        if (text.includes('II')) return 'II';
        if (text.match(/\bI\b/) || text === 'I' || text.includes('FIRST') || text.includes('I YEAR')) return 'I';
        return 'III';
    }

    function getYearLabel(student) {
        const year = String(student.year || student.yearToken || '').trim();
        if (!year) return 'III Year';
        return year.toLowerCase().includes('year') ? year : `${year} Year`;
    }


    function getExternalHref(value, type) {
        const raw = String(value || '').trim();
        if (!raw) return '';
        if (/^https?:\/\//i.test(raw)) return raw.replace(/\s/g, '%20');
        if (/^www\./i.test(raw)) return 'https://' + raw.replace(/\s/g, '%20');
        if (/^(github|linkedin)\.com\//i.test(raw)) return 'https://' + raw.replace(/\s/g, '%20');
        if (type === 'github' && !/\s/.test(raw)) return 'https://github.com/' + encodeURIComponent(raw);
        if (type === 'linkedin' && /^in\/[a-zA-Z0-9_-]+/i.test(raw)) return 'https://www.linkedin.com/' + raw;
        return '';
    }

    function resolveAssetPath(src) {
        const value = String(src || '').trim();
        if (!value || /[\u0000-\u001f\u007f]/.test(value)) return '';
        if (/^https?:\/\//i.test(value)) {
            try {
                const url = new URL(value);
                return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
            } catch (error) { return ''; }
        }
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return '';
        if (value.charAt(0) === '/') return value;
        return value.indexOf('assets/') === 0 ? '../' + value : value;
    }

    function escapeHtml(value) {
        return window.escapeHtml(value);
    }

    function generateSkeletons(count) {
        let html = '';
        for (let i = 0; i < count; i++) {
            html += '<div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text-short"></div></div>';
        }
        return html;
    }
});
