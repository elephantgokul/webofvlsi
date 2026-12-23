// js/hod.js - HOD profile renderer with resilient Supabase loading & Detail Modal

document.addEventListener('DOMContentLoaded', async () => {
    var escapeHtml = window.escapeHtml;
    const profileContainer = document.getElementById('hod-profile');
    if (!profileContainer) return;

    async function loadData() {
        if (window.UiStates && typeof window.UiStates.showLoading === 'function') {
            window.UiStates.showLoading(profileContainer, { message: 'Loading HOD Profile...' });
        }

        try {
            var data = null;
            if (typeof window.fetchDepartmentData === 'function') {
                data = await window.fetchDepartmentData();
            } else if (typeof fetchDepartmentData === 'function') {
                data = await fetchDepartmentData();
            }

            var deptStatus = (typeof window.getDepartmentDataStatus === 'function') ? window.getDepartmentDataStatus() : {};
            var hod = data ? data.hod : null;
            if (!hod && window.DEPT_FALLBACK_DATA) {
                hod = window.DEPT_FALLBACK_DATA.hod;
            }

            if (!hod) {
                if (window.UiStates) {
                    window.UiStates.setOfflineNotice(profileContainer, false);
                    window.UiStates.showEmpty(profileContainer, { icon: 'fa-user-tie', message: 'HOD profile data not available.' });
                } else {
                    profileContainer.innerHTML = '<div class="text-center py-12" style="color:var(--ink-muted)">HOD profile data not available.</div>';
                }
                return;
            }

            renderHODProfile(hod);
            if (window.UiStates) {
                window.UiStates.setOfflineNotice(profileContainer, Boolean(deptStatus.offline || deptStatus.supabaseError), { onRetry: loadData });
            }
        } catch (error) {
            console.error('[HOD] Error loading HOD data:', error);
            if (window.UiStates) {
                window.UiStates.setOfflineNotice(profileContainer, false);
            }
            if (typeof window.renderSupabaseError === 'function') {
                window.renderSupabaseError(profileContainer, 'Could not load HOD profile, please refresh', loadData);
            }
        }
    }

    const LOCAL_FACULTY_WEBP = ['dhilipkumar', 'prema', 'priscillasophia', 'renita', 'vasanthi'];

    function resolveFacultyPhotoChain(rawPhoto) {
        const defaultAvatar = '../assets/images/department_logo.png';
        const raw = String(rawPhoto || '').trim();
        const baseName = raw ? raw.split('?')[0].split('#')[0].split('/').pop() : '';
        const stem = baseName.replace(/\.[a-z0-9]+$/i, '').toLowerCase();
        const localWebp = LOCAL_FACULTY_STEM_MATCH(stem) ? ('../assets/images/faculty/' + stem + '.webp') : '';
        const localOrig = baseName ? ('../assets/images/faculty/' + baseName) : '';
        const supaSrc = (raw && typeof resolveSupabaseImageUrl === 'function')
            ? resolveSupabaseImageUrl(raw, 'faculty', raw)
            : '';
        const ordered = [localWebp, supaSrc, localOrig, defaultAvatar].filter(function (v, idx, arr) {
            return v && arr.indexOf(v) === idx;
        });
        return {
            primary: ordered[0] || defaultAvatar,
            fb1: ordered[1] || defaultAvatar,
            fb2: ordered[2] || defaultAvatar,
            fbEnd: defaultAvatar
        };
    }

    function LOCAL_FACULTY_STEM_MATCH(stem) {
        return LOCAL_FACULTY_WEBP.indexOf(stem) !== -1;
    }

    function renderHODProfile(hod) {
        const rawPhoto = hod.photoUrl || hod.photo_url || hod.image || '';
        const chain = resolveFacultyPhotoChain(rawPhoto);

        const interestsList = Array.isArray(hod.researchInterests)
            ? hod.researchInterests
            : (Array.isArray(hod.research_interests) ? hod.research_interests : []);
        const researchTags = interestsList.map(tag =>
            `<span class="ds-tag">${escapeHtml(tag)}</span>`
        ).join(' ');

        profileContainer.innerHTML = `
            <div class="ds-hod-layout">
                <article id="hod-main-card" class="ds-hod-head interactive-detail-card">
                    <div class="ds-hod-avatar">
                        <img src="${escapeHtml(chain.primary)}" alt="${escapeHtml(hod.name)}" width="88" height="88" decoding="async" data-fb1="${escapeHtml(chain.fb1)}" data-fb2="${escapeHtml(chain.fb2)}" data-fb-end="${escapeHtml(chain.fbEnd)}" onerror="var s=(+this.dataset.step||0)+1;this.dataset.step=s;if(s===1&&this.dataset.fb1&&this.src!==this.dataset.fb1){this.src=this.dataset.fb1;}else if(s===2&&this.dataset.fb2&&this.src!==this.dataset.fb2){this.src=this.dataset.fb2;}else{this.onerror=null;this.src=this.dataset.fbEnd||'../assets/images/department_logo.png';}"/>
                    </div>
                    <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2 mb-1">
                            <h2 class="font-display font-semibold text-2xl leading-tight" style="color:var(--ink)">${escapeHtml(hod.name)}</h2>
                            <span class="ds-tag ds-tag--accent">Head of department</span>
                        </div>
                        <p class="text-sm font-medium" style="color:var(--accent)">${escapeHtml(hod.designation || 'Associate Professor & Head')}</p>
                        <p class="text-xs mt-1" style="color:var(--ink-secondary)">${escapeHtml(hod.qualification)}</p>
                        <div class="flex flex-wrap items-center gap-4 mt-2 text-xs" style="color:var(--ink-secondary)">
                            ${hod.contact ? `<a href="mailto:${escapeHtml(hod.contact)}" class="inline-flex items-center gap-1.5 hover:underline" style="color:var(--accent)"><i class="fa-solid fa-envelope text-[11px]" aria-hidden="true"></i>${escapeHtml(hod.contact)}</a>` : ''}
                            ${hod.phone ? `<span class="inline-flex items-center gap-1.5 font-mono tabular-nums"><i class="fa-solid fa-phone text-[11px]" style="color:var(--accent)" aria-hidden="true"></i>${escapeHtml(hod.phone)}</span>` : ''}
                        </div>
                    </div>
                    <div class="ds-hod-actions">
                        <button type="button" id="hod-view-details-btn" class="card-trigger-btn view-details-hint" aria-haspopup="dialog" aria-label="View full profile of ${escapeHtml(hod.name)}">
                            View full profile <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
                        </button>
                    </div>
                </article>

                <section class="ds-hod-section">
                    <p class="ds-eyebrow mb-3">Message from the HOD</p>
                    <blockquote class="dept-modal-quote max-w-3xl">
                        <p class="text-base leading-relaxed" style="color:var(--ink-secondary)">${escapeHtml(hod.message)}</p>
                    </blockquote>
                </section>

                ${researchTags ? `
                <section class="ds-hod-section">
                    <p class="ds-eyebrow mb-3">Research interests</p>
                    <div class="flex flex-wrap gap-2">${researchTags}</div>
                </section>` : ''}

                <section class="ds-hod-section" aria-label="Department leadership highlights">
                    <div class="ds-stat-strip">
                        <div class="ds-stat-strip-cell">
                            <p class="ds-stat-strip-val">10+</p>
                            <p class="ds-stat-strip-label">Years experience</p>
                        </div>
                        <div class="ds-stat-strip-cell">
                            <p class="ds-stat-strip-val">2024</p>
                            <p class="ds-stat-strip-label">Established</p>
                        </div>
                        <div class="ds-stat-strip-cell">
                            <p class="ds-stat-strip-val">C2S</p>
                            <p class="ds-stat-strip-label">MeitY initiatives</p>
                        </div>
                    </div>
                </section>
            </div>
        `;

        const hodBtn = document.getElementById('hod-view-details-btn');
        if (hodBtn) {
            hodBtn.addEventListener('click', function () {
                if (window.DeptModal && typeof window.DeptModal.openHOD === 'function') {
                    window.DeptModal.openHOD(hod);
                }
            });
        }
    }

    loadData();
});
