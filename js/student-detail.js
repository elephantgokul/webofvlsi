document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('student-detail-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const studentId = params.get('id');

    if (!studentId) {
        root.innerHTML = `<div class="ds-callout">
            <p class="font-medium mb-4" style="color:var(--danger)">Student ID is missing from the link.</p>
            <a href="students.html" class="btn-primary"><i class="fa-solid fa-arrow-left text-xs" aria-hidden="true"></i> Back to students</a>
        </div>`;
        return;
    }

    root.innerHTML = `
      <div class="py-10 text-center">
        <i class="fa-solid fa-circle-notch fa-spin text-2xl" style="color:var(--accent)" aria-hidden="true"></i>
        <p class="mt-3 text-sm" style="color:var(--ink-secondary)">Loading student details...</p>
      </div>
    `;

    try {
        const data = await fetchDepartmentData();
        const students = (data.students || []).map(normalizeStudent);
        const qId = String(studentId).toLowerCase().trim();
        const student = students.find(s => [s.id, s.name]
            .filter(value => value !== undefined && value !== null && String(value).trim() !== '')
            .some(value => String(value).trim().toLowerCase() === qId));

        if (!student) {
            root.innerHTML = `<div class="ds-callout">
                <p class="font-medium mb-4" style="color:var(--ink-secondary)">Student profile not found.</p>
                <a href="students.html" class="btn-primary"><i class="fa-solid fa-arrow-left text-xs" aria-hidden="true"></i> Back to students</a>
            </div>`;
            return;
        }

        const onlyWithPhoto = typeof window.SHOW_ONLY_STUDENTS_WITH_PHOTO === 'boolean'
            ? window.SHOW_ONLY_STUDENTS_WITH_PHOTO
            : true;
        const hasPhoto = typeof window.hasRealStudentPhoto === 'function'
            ? window.hasRealStudentPhoto(student)
            : Boolean((student.photoUrl || student.image || '').trim());

        if (onlyWithPhoto && !hasPhoto) {
            root.innerHTML = `<div class="ds-callout">
                <h2 class="font-display font-semibold text-lg mb-2" style="color:var(--ink)">Profile not yet displayed</h2>
                <p class="text-sm mb-5" style="color:var(--ink-secondary)">This student's profile is not currently displayed in the public directory because a profile photo has not been added yet.</p>
                <a href="students.html" class="btn-primary"><i class="fa-solid fa-arrow-left text-xs" aria-hidden="true"></i> Back to students</a>
            </div>`;
            return;
        }

        renderStudent(student);
    } catch (error) {
        console.error("Error loading student detail:", error);
        root.innerHTML = '<div class="ds-callout"><p class="text-sm font-medium" style="color:var(--danger)">Failed to load student detail. Please try again later.</p></div>';
    }

    function renderStudent(student) {
        const yearLabel = getYearLabel(student);
        const primaryPhoto = student.photoUrl || student.image;
        const fallbackPhoto = student.image || '';
        const photoSrc = typeof resolveSupabaseImageUrl === 'function'
            ? resolveSupabaseImageUrl(primaryPhoto, 'students', fallbackPhoto)
            : resolveAssetPath(primaryPhoto || fallbackPhoto);

        const localFallback = typeof getLocalAssetFallback === 'function'
            ? getLocalAssetFallback(fallbackPhoto, 'students')
            : resolveAssetPath(fallbackPhoto);

        const photoFallback = '<div class="ds-student-fallback"><i class="fa-solid fa-user-graduate" aria-hidden="true"></i></div>';
        const photoHtml = photoSrc
            ? `<div class="ds-student-photo">${photoFallback}<img src="${escapeHtml(photoSrc)}" alt="${escapeHtml(student.name)}" width="88" height="88" decoding="async" data-fallback="${escapeHtml(localFallback)}" onerror="if(this.dataset.fallback && !this.dataset.tried && this.src !== this.dataset.fallback){ this.dataset.tried='1'; this.src = this.dataset.fallback; } else { this.style.display='none'; }"></div>`
            : `<div class="ds-student-photo">${photoFallback}</div>`;
        const linksHtml = renderLinks(student);
        const achievementHtml = renderAchievement(student);
        const progLine = student.programme
            ? `<p><i class="fa-solid fa-graduation-cap w-4" style="color:var(--accent)" aria-hidden="true"></i> ${escapeHtml(student.programme)}</p>`
            : '';

        const scoring = typeof computeStudentScore === 'function' ? computeStudentScore(student) : null;
        const showProjectsOverview = Boolean(student.projectsOverview) &&
            !isProjectsOverviewCovered(student.projectsOverview, scoring && scoring.projects);

        root.innerHTML = `
          <div class="ds-student-detail-grid">
            <aside class="ds-student-profile-panel">
              <div class="ds-student-detail-head">
                ${photoHtml}
                <div class="min-w-0">
                  <span class="ds-tag ds-tag--accent mb-2">${escapeHtml(yearLabel)}</span>
                  <h2 class="font-display font-semibold text-xl leading-snug" style="color:var(--ink)">${escapeHtml(student.name)}</h2>
                </div>
              </div>
              <div class="space-y-2 text-xs mt-5" style="color:var(--ink-secondary)">
                ${progLine}
                ${student.batch ? `<p><i class="fa-solid fa-calendar w-4" style="color:var(--accent)" aria-hidden="true"></i> Batch ${escapeHtml(student.batch)}</p>` : ''}
              </div>
              ${linksHtml ? `<div class="flex flex-wrap gap-2 pt-4 mt-4" style="border-top:1px solid var(--border)">${linksHtml}</div>` : ''}
            </aside>

            <article class="ds-student-detail-body space-y-6">
              <div>
                <p class="eyebrow-tag mb-2">Achievement</p>
                <h3 class="ds-h3">${escapeHtml(student.achievementTitle || 'Technical Achievements & Training')}</h3>
              </div>

              <div class="ds-body text-sm">
                ${achievementHtml}
              </div>

              ${showProjectsOverview ? `
              <div class="pt-6" style="border-top:1px solid var(--border)">
                <p class="eyebrow-tag mb-2"><i class="fa-solid fa-microchip mr-1.5" aria-hidden="true"></i>Projects overview</p>
                <div class="ds-body text-sm">
                  ${formatContent(student.projectsOverview)}
                </div>
              </div>
              ` : ''}

              ${student.description ? `
              <div class="pt-6" style="border-top:1px solid var(--border)">
                <p class="eyebrow-tag mb-2">Description &amp; objectives</p>
                <div class="ds-body text-sm">
                  ${formatContent(student.description)}
                </div>
              </div>
              ` : ''}

              ${renderProjectScoring(student, scoring)}
            </article>
          </div>
        `;
    }

    function renderAchievement(student) {
        const achievement = String(student.achievement || '').trim();
        if (!achievement) {
            return '<p class="text-sm italic" style="color:var(--ink-muted)">No achievements listed yet.</p>';
        }
        return formatContent(achievement);
    }

    function tokenizeProjectText(value) {
        const stopWords = new Set(['the', 'a', 'an', 'of', 'for', 'and', 'with', 'using', 'based', 'in', 'on', 'to', 'from', 'by']);
        return String(value || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim()
            .split(/\s+/)
            .filter(tok => tok && !stopWords.has(tok));
    }

    function isProjectsOverviewCovered(overviewText, scoredProjects) {
        const raw = String(overviewText || '').trim();
        if (!raw || !Array.isArray(scoredProjects) || scoredProjects.length === 0) return false;
        const entries = raw
            .split(/\s*[;,\n]\s*/)
            .map(entry => entry.replace(/^\s*(?:[-*•]\s*|\d+[.)]\s+)/, '').trim())
            .filter(Boolean);
        if (!entries.length) return false;

        const projectTokenSets = scoredProjects.map(proj =>
            new Set(tokenizeProjectText(`${proj.title || ''} ${proj.description || ''}`))
        );

        return entries.every(entry => {
            const tokens = tokenizeProjectText(entry);
            if (!tokens.length) return false;
            return projectTokenSets.some(tokenSet => tokens.every(tok => tokenSet.has(tok)));
        });
    }

    function renderBulletItem(clean, nestedHtml) {
        return `<li class="flex items-start gap-2 mb-1.5"><span class="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style="background:var(--accent)"></span><div class="min-w-0 flex-1">${escapeHtml(clean)}${nestedHtml || ''}</div></li>`;
    }

    function formatContent(text) {
        const paragraphs = String(text || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/);
        return paragraphs.map(p => {
            const lines = p.trim().split('\n').filter(l => l.trim() !== '');
            if (!lines.length) return '';
            const isBulletGroup = lines.every(l => /^[-*•]|\s*-\s+/.test(l.trim()));

            if (isBulletGroup) {
                const items = [];
                for (let i = 0; i < lines.length; i++) {
                    const clean = lines[i].trim().replace(/^[-*•\s]+/, '').trim();
                    let nestedHtml = '';
                    if (clean.endsWith(':') && i + 1 < lines.length) {
                        const subItems = [];
                        while (i + 1 < lines.length) {
                            const subClean = lines[i + 1].trim().replace(/^[-*•\s]+/, '').trim();
                            if (subClean.endsWith(':')) break;
                            subItems.push(renderBulletItem(subClean));
                            i++;
                        }
                        if (subItems.length > 0) {
                            nestedHtml = `<ul class="space-y-1 mt-1.5 pl-5">${subItems.join('')}</ul>`;
                        }
                    }
                    items.push(renderBulletItem(clean, nestedHtml));
                }
                return `<ul class="space-y-1 mb-4 pl-1">${items.join('')}</ul>`;
            }

            const formattedLines = lines.map(l => {
                const trimmed = l.trim();
                if (/^[-*•]/.test(trimmed)) {
                    const clean = trimmed.replace(/^[-*•\s]+/, '').trim();
                    return `<div class="flex items-start gap-2 my-1 pl-2"><span class="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style="background:var(--accent)"></span><span>${escapeHtml(clean)}</span></div>`;
                }
                return escapeHtml(trimmed);
            }).join('<br>');

            return `<p class="mb-4">${formattedLines}</p>`;
        }).join('');
    }

    function renderLinks(student) {
        const links = [];
        const githubHref = getExternalHref(student.github, 'github');
        const linkedinHref = getExternalHref(student.linkedin, 'linkedin');

        if (githubHref) {
            links.push(`<a href="${escapeHtml(githubHref)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" class="ds-faculty-mail"><i class="fa-brands fa-github" aria-hidden="true"></i><span>GitHub</span></a>`);
        }

        if (linkedinHref) {
            links.push(`<a href="${escapeHtml(linkedinHref)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" class="ds-faculty-mail"><i class="fa-brands fa-linkedin-in" aria-hidden="true"></i><span>LinkedIn</span></a>`);
        }

        return links.join('');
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
        if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return '';
        if (/^(?:javascript|data|vbscript):/i.test(raw)) return '';
        if (/^https?:\/\//i.test(raw)) {
            try {
                const parsed = new URL(raw);
                return (parsed.protocol === 'http:' || parsed.protocol === 'https:') ? parsed.href : '';
            } catch (e) {
                return '';
            }
        }
        if (/^www\./i.test(raw)) return 'https://' + raw.replace(/\s/g, '%20');
        if (/^(github|linkedin)\.com\//i.test(raw)) return 'https://' + raw.replace(/\s/g, '%20');
        if (type === 'github' && !/\s/.test(raw) && !/[:\/]/.test(raw)) return 'https://github.com/' + encodeURIComponent(raw);
        if (type === 'linkedin' && /^in\/[a-zA-Z0-9_-]+/i.test(raw)) return 'https://www.linkedin.com/' + raw;
        return '';
    }

    function escapeHtml(value) {
        return window.escapeHtml(value);
    }

    function renderProjectScoring(student, precomputedScoring) {
        const scoring = precomputedScoring || (typeof computeStudentScore === 'function' ? computeStudentScore(student) : null);
        if (!scoring || !scoring.projects || scoring.projects.length === 0) {
            return '';
        }

        let projectCardsHtml = '';
        scoring.projects.forEach(function(proj) {
            const bonusHtml = proj.bonusDetails.map(function(b) {
                return `<span class="project-bonus-tag">+${b.points} ${escapeHtml(b.label)}</span>`;
            }).join('');
            const catColor = escapeHtml(proj.categoryColor);

            projectCardsHtml += `
                <div class="project-detail-card">
                    <div class="project-detail-header">
                        <div>
                            <div class="project-detail-title">${escapeHtml(proj.title)}</div>
                            <span class="project-category-badge" style="background:var(--surface);border:1px solid var(--border);background:color-mix(in srgb,${catColor} 10%,transparent);color:${catColor};border-color:color-mix(in srgb,${catColor} 28%,transparent);margin-top:4px">
                                <i class="fa-solid fa-microchip" style="font-size:0.55rem" aria-hidden="true"></i> ${escapeHtml(proj.categoryLabel)}
                            </span>
                        </div>
                        <div class="project-detail-points">${proj.totalPoints} pts</div>
                    </div>
                    ${proj.description ? `<div class="project-detail-desc">${escapeHtml(proj.description)}</div>` : ''}
                    ${bonusHtml ? `<div class="project-bonus-tags">${bonusHtml}</div>` : ''}
                </div>
            `;
        });

        // Build achievement points summary
        let achievementSummary = '';
        if (scoring.achievementPoints > 0) {
            const counts = scoring.achievementCounts;
            const items = [];
            if (counts.internships) items.push(`Internships (${counts.internships}×5)`);
            if (counts.workshops) items.push(`Workshops (${counts.workshops}×3)`);
            if (counts.hackathons) items.push(`Hackathons (${counts.hackathons}×8)`);
            if (counts.certifications) items.push(`Certifications (${counts.certifications}×4)`);
            if (counts.papers) items.push(`Papers (${counts.papers}×10)`);
            if (counts.rankHolder) items.push('Rank Holder (+10)');
            if (counts.ncc) items.push('NCC (+5)');
            achievementSummary = `
                <div class="flex items-center justify-between text-xs" style="padding:0.5rem 0;color:var(--clr-text-secondary)">
                    <span><i class="fa-solid fa-trophy mr-1" style="color:var(--warning)" aria-hidden="true"></i> Achievement Points: ${items.map(escapeHtml).join(', ')}</span>
                    <span class="font-mono font-semibold" style="color:var(--clr-accent)">+${scoring.achievementPoints}</span>
                </div>
            `;
        }

        return `
            <div class="pt-6" style="border-top:1px solid var(--border)">
                <div class="flex items-center justify-between mb-4">
                    <p class="eyebrow-tag">
                        <i class="fa-solid fa-star mr-1.5" aria-hidden="true"></i>Project scoring
                    </p>
                    <span class="ds-student-points">Total: ${scoring.totalPoints} pts</span>
                </div>
                ${projectCardsHtml}
                <div style="margin-top:0.75rem;padding:0.75rem 1rem;background:var(--surface-muted);border-radius:var(--radius-card);border:1px solid var(--border)">
                    <div class="flex items-center justify-between text-xs" style="color:var(--ink-secondary)">
                        <span><i class="fa-solid fa-microchip mr-1" style="color:var(--accent)" aria-hidden="true"></i> Project Points (${scoring.projectCount} ${scoring.projectCount === 1 ? 'project' : 'projects'})</span>
                        <span class="font-mono font-semibold" style="color:var(--accent)">${scoring.totalProjectPoints}</span>
                    </div>
                    ${achievementSummary}
                    <div class="flex items-center justify-between text-sm font-semibold" style="padding-top:0.5rem;margin-top:0.5rem;border-top:1px solid var(--border);color:var(--ink)">
                        <span>Total Points</span>
                        <span class="font-mono" style="color:var(--accent)">${scoring.totalPoints}</span>
                    </div>
                </div>
            </div>
        `;
    }
});
