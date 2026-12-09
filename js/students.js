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

if (typeof window !== 'undefined') {
    window.SHOW_ONLY_STUDENTS_WITH_PHOTO = SHOW_ONLY_STUDENTS_WITH_PHOTO;
    window.hasRealPhoto = hasRealPhoto;
}

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('students-grid');
    if (!grid) return;

    let allStudents = [];
    const brokenPhotoKeys = new Set();
    let currentFilter = 'ALL';
    let currentSearch = '';
    let currentView = 'card'; // 'card' or 'table'

    // Initial Loading Skeleton
    grid.innerHTML = generateSkeletons(8);

    try {
        const data = await fetchDepartmentData();
        const normalizedStudents = (data.students || []).map(normalizeStudent);
        allStudents = SHOW_ONLY_STUDENTS_WITH_PHOTO
            ? normalizedStudents.filter(hasRealPhoto)
            : normalizedStudents;
        render();
        setupFilters();
        setupSearch();
        setupViewToggle();
    } catch (error) {
        console.error("Failed to load students:", error);
        grid.innerHTML = `<div class="col-span-full text-center py-12 text-red-500 font-medium">
            <i class="fa-solid fa-triangle-exclamation text-3xl mb-3" aria-hidden="true"></i>
            <p>Failed to load student data. Please try again later.</p>
        </div>`;
    }

    function getActiveStudentsPool() {
        if (!SHOW_ONLY_STUDENTS_WITH_PHOTO) return allStudents;
        return allStudents.filter(s => !brokenPhotoKeys.has(getStudentIdentifier(s).toLowerCase()));
    }

    function showEmptyMessage(isNoPhotosAtAll) {
        grid.className = 'grid grid-cols-1';
        const message = isNoPhotosAtAll
            ? 'Student profiles will be added soon.'
            : 'No students found matching your criteria.';
        const icon = isNoPhotosAtAll ? 'fa-users' : 'fa-user-slash';
        const wrap = document.createElement('div');
        wrap.className = 'col-span-full text-center py-16';
        const iconEl = document.createElement('i');
        iconEl.className = 'fa-solid ' + icon + ' text-4xl text-gray-300 mb-3';
        iconEl.setAttribute('aria-hidden', 'true');
        const msgEl = document.createElement('p');
        msgEl.className = 'text-gray-500 font-medium';
        msgEl.textContent = message;
        wrap.append(iconEl, msgEl);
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
        grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6';
        grid.replaceChildren();

        const yearColors = {
            'IV': { bg: 'linear-gradient(135deg,#1652c4,#2fe6dd)', badge: '#1652c4', text: '#fff' },
            'III': { bg: 'linear-gradient(135deg,#7c3aed,#a78bfa)', badge: '#7c3aed', text: '#fff' },
            'II': { bg: 'linear-gradient(135deg,#059669,#34d399)', badge: '#059669', text: '#fff' },
            'I': { bg: 'linear-gradient(135deg,#d97706,#fbbf24)', badge: '#d97706', text: '#fff' }
        };

        const fragment = document.createDocumentFragment();
        students.forEach((student, index) => {
            const colors = yearColors[student.yearToken] || yearColors['III'];
            const yearLabel = getYearLabel(student);
            const detailHref = escapeHtml(getStudentDetailHref(student));
            const primaryPhoto = student.photoUrl || student.image;
            const fallbackPhoto = student.image || '';
            const photoSrc = typeof resolveSupabaseImageUrl === 'function'
                ? resolveSupabaseImageUrl(primaryPhoto, 'students', fallbackPhoto)
                : resolveAssetPath(primaryPhoto || fallbackPhoto);

            const photoFallback = `<div class="w-16 h-16 rounded-full flex items-center justify-center" style="background:${colors.bg}"><i class="fa-solid fa-user-graduate text-white text-xl" aria-hidden="true"></i></div>`;
            const batchHtml = student.batch
                ? `<span class="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[10px] font-mono" style="background:rgba(11,27,51,0.06);color:#5b6478">Batch ${escapeHtml(student.batch)}</span>`
                : '';
            const batchLine = student.batch
                ? `<p><i class="fa-solid fa-calendar w-4" style="color:#2fe6dd" aria-hidden="true"></i> Batch ${escapeHtml(student.batch)}</p>`
                : '';
            
            const achText = student.achievementTitle || student.achievement || '';
            const cleanAch = achText.replace(/^[-*•\d.\s]+/, '').split('\n')[0];
            const achievementPreview = cleanAch
                ? `<p class="text-xs line-clamp-2 mt-2 pt-2" style="color:#5b6478;border-top:1px dashed #e2e8f0"><i class="fa-solid fa-trophy mr-1 text-[10px]" style="color:#d97706" aria-hidden="true"></i>${escapeHtml(cleanAch)}</p>`
                : '';

            const projText = student.projectsOverview || student.projects_overview || student.projects || student.project || '';
            const cleanProj = String(projText).replace(/^[-*•\d.\s]+/, '').split('\n')[0];
            const projectsPreview = cleanProj
                ? `<p class="text-xs line-clamp-2 mt-1.5 pt-1.5" style="color:#5b6478;border-top:1px dashed #e2e8f0"><i class="fa-solid fa-microchip mr-1 text-[10px]" style="color:#1652c4" aria-hidden="true"></i><span class="font-medium" style="color:#0b1b33">Projects: </span>${escapeHtml(cleanProj)}</p>`
                : '';

            const linkedinHref = getExternalHref(student.linkedin || student.linkedin_url || student.linkedinUrl, 'linkedin');
            const linkedinBtn = linkedinHref
                ? `<a href="${escapeHtml(linkedinHref)}" target="_blank" rel="noopener" aria-label="LinkedIn Profile" title="LinkedIn Profile" class="w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all" style="background:#f0f4ff;color:#1652c4" onmouseover="this.style.background='#1652c4';this.style.color='#fff'" onmouseout="this.style.background='#f0f4ff';this.style.color='#1652c4'"><i class="fa-brands fa-linkedin-in" aria-hidden="true"></i></a>`
                : '';

            const localFallback = typeof getLocalAssetFallback === 'function'
                ? getLocalAssetFallback(fallbackPhoto, 'students')
                : resolveAssetPath(fallbackPhoto);

            const fallbackPlaceholderHtml = SHOW_ONLY_STUDENTS_WITH_PHOTO ? '' : photoFallback;
            const photoHtml = photoSrc
                ? `<div class="relative w-16 h-16 rounded-full">${fallbackPlaceholderHtml}<img data-src="${escapeHtml(photoSrc)}" alt="${escapeHtml(student.name)}" loading="lazy" decoding="async" class="student-photo-img absolute inset-0 w-16 h-16 rounded-full object-cover shadow-lg border-2 border-white bg-white" data-fallback="${escapeHtml(localFallback)}"></div>`
                : fallbackPlaceholderHtml;

            // Compute points if scoring.js is loaded
            let pointsBadgeHtml = '';
            if (typeof computeStudentScore === 'function') {
                const scoring = computeStudentScore(student);
                if (scoring.totalPoints > 0) {
                    pointsBadgeHtml = `<div class="flex items-center gap-2 mt-2 pt-2" style="border-top:1px dashed #e2e8f0">
                        <span class="student-points-badge"><i class="fa-solid fa-star" aria-hidden="true"></i> ${scoring.totalPoints} pts</span>
                        ${scoring.projectCount > 0 ? `<span class="student-points-badge"><i class="fa-solid fa-microchip" aria-hidden="true"></i> ${scoring.projectCount} projects</span>` : ''}
                    </div>`;
                }
            }

            const card = document.createElement('article');
            card.className = 'student-item student-card surface-card rounded-2xl overflow-hidden interactive-detail-card focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer';
            card.dataset.year = student.yearToken;
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-haspopup', 'dialog');
            card.setAttribute('aria-label', `View profile of ${student.name}`);
            card.setAttribute('data-aos', 'fade-up');
            card.setAttribute('data-aos-delay', (index % 4) * 60);

            card.innerHTML = `
              <div class="h-36 flex items-center justify-center relative" style="background:linear-gradient(145deg,#e8edf5,#d0daea)">
                ${photoHtml}
                <span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-mono font-medium" style="background:${colors.badge};color:${colors.text}">${escapeHtml(yearLabel)}</span>
                ${batchHtml}
              </div>
              <div class="p-5 flex flex-col justify-between flex-1">
                <div>
                  <h3 class="font-display font-semibold text-sm" style="color:#0b1b33">${escapeHtml(student.name)}</h3>
                  <div class="space-y-1.5 text-[0.75rem]" style="color:#5b6478">
                    ${batchLine}
                  </div>
                  ${achievementPreview}
                  ${projectsPreview}
                  ${pointsBadgeHtml}
                </div>
                <div class="flex items-center justify-between pt-3 mt-3" style="border-top:1px solid #e2e8f0">
                  <span class="view-details-hint"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> View Profile</span>
                  <div class="flex gap-2">
                    ${linkedinBtn}
                    <button type="button" aria-label="View details" title="View Details" class="w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white"><i class="fa-solid fa-eye" aria-hidden="true"></i></button>
                  </div>
                </div>
              </div>
            `;

            function triggerStudentModal(e) {
                if (e && e.target && e.target.closest('a')) return;
                if (window.DeptModal && typeof window.DeptModal.openStudent === 'function') {
                    window.DeptModal.openStudent(student);
                }
            }

            card.addEventListener('click', triggerStudentModal);
            card.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerStudentModal(e);
                }
            });

            const imgEl = card.querySelector('.student-photo-img');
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
                        if (card.parentNode) card.remove();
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

            fragment.appendChild(card);
        });
        grid.appendChild(fragment);

        if (typeof AOS !== 'undefined') AOS.refreshHard();
    }

    function renderTableView(students) {
        grid.className = '';
        grid.innerHTML = `
        <div class="surface-card rounded-2xl overflow-hidden overflow-x-auto">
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
                            <td class="font-semibold" style="color:#0b1b33">${escapeHtml(s.name)}</td>
                            <td><span class="px-2 py-0.5 rounded-md text-xs font-mono" style="background:#f0f4ff;color:#1652c4">${escapeHtml(getYearLabel(s))}</span></td>
                            <td class="font-mono text-xs">${escapeHtml(s.batch)}</td>
                            <td><a href="${escapeHtml(getStudentDetailHref(s))}" class="text-xs hover:underline" style="color:#1652c4">View</a></td>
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
