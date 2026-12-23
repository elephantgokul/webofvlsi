// js/api.js  -  Centralized API utility for Supabase integration
// Department of VLSI Design and Technology, SIET

const API_CACHE_PREFIX = "vlsi_api_v2_";
const API_CACHE_TTL = 30 * 60 * 1000; // 30 minutes cache
const PUBLIC_STUDENT_FIELDS = 'id,name,programme,year,batch,achievementTitle,achievement,description,projectsOverview,image,photoUrl,linkedin,github';
const FACULTY_FIELDS = 'id,name,designation,qualification,specialization,email,orcid,image,photo_url';
const HOD_FIELDS = 'id,name,designation,qualification,message,contact,phone,research_interests,photo_url';

let lastDeptStatus = {
    offline: false,
    supabaseError: null,
    usedFallback: false,
    cached: false
};

function getDepartmentDataStatus() {
    return Object.assign({}, lastDeptStatus);
}

if (typeof window !== 'undefined') {
    window.getDepartmentDataStatus = getDepartmentDataStatus;
}

function isBrowserOffline() {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function storeDepartmentCache(cacheKey, data) {
    try {
        const payload = JSON.stringify({ data: withDefaultStudentFields(data), timestamp: Date.now() });
        localStorage.setItem(cacheKey, payload);
        sessionStorage.setItem(cacheKey, payload);
    } catch (e) {}
}

async function queryRemoteDepartmentData() {
    const [studentsRes, facultyRes, hodRes] = await Promise.all([
        window.supabaseClient.from('public_students').select(PUBLIC_STUDENT_FIELDS).limit(300),
        window.supabaseClient.from('faculty').select(FACULTY_FIELDS).limit(50),
        window.supabaseClient.from('hod').select(HOD_FIELDS).limit(5)
    ]);

    const fallback = getFallbackData();
    const errors = [studentsRes, facultyRes, hodRes]
        .filter(res => res && res.error)
        .map(res => res.error.message || 'Supabase query failed');

    const studentsData = mergeStudentsWithFallback(
        (studentsRes && !studentsRes.error) ? studentsRes.data : null,
        fallback.students
    );

    const remoteFaculty = (facultyRes && !facultyRes.error && Array.isArray(facultyRes.data)) ? facultyRes.data : [];
    const facultyData = (typeof window.mergeCanonicalFacultyList === 'function')
        ? window.mergeCanonicalFacultyList(remoteFaculty, fallback.faculty)
        : (remoteFaculty.length ? remoteFaculty : fallback.faculty);

    const hodData = (hodRes && !hodRes.error && Array.isArray(hodRes.data) && hodRes.data.length > 0)
        ? hodRes.data[0]
        : fallback.hod;

    const offline = isBrowserOffline();
    lastDeptStatus = {
        offline: offline,
        supabaseError: errors.length ? errors[0] : null,
        usedFallback: offline || errors.length > 0 || !studentsRes || !studentsRes.data || !studentsRes.data.length,
        cached: false
    };

    return {
        students: studentsData,
        faculty: facultyData,
        hod: hodData
    };
}

async function fetchDepartmentData() {
    const cacheKey = API_CACHE_PREFIX + "all";
    const offline = isBrowserOffline();

    try {
        const raw = localStorage.getItem(cacheKey) || sessionStorage.getItem(cacheKey);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.data && Date.now() - parsed.timestamp < API_CACHE_TTL) {
                const safeData = withDefaultStudentFields(parsed.data);
                lastDeptStatus = {
                    offline: offline,
                    supabaseError: null,
                    usedFallback: offline,
                    cached: true
                };
                // Replace legacy cached student records that may contain direct identifiers.
                storeDepartmentCache(cacheKey, safeData);
                revalidateSupabaseDataInBackground(cacheKey);
                return safeData;
            }
        }
    } catch (e) {}

    const fallbackInitial = getFallbackData();
    let data = Object.assign({}, fallbackInitial, {
        students: Array.isArray(fallbackInitial.students) ? fallbackInitial.students : []
    });
    lastDeptStatus = {
        offline: offline,
        supabaseError: null,
        usedFallback: true,
        cached: false
    };

    if (typeof window !== 'undefined' && window.supabaseClient) {
        try {
            data = await queryRemoteDepartmentData();
            storeDepartmentCache(cacheKey, data);
        } catch (e) {
            lastDeptStatus = {
                offline: isBrowserOffline(),
                supabaseError: (e && e.message) ? e.message : 'Network error',
                usedFallback: true,
                cached: false
            };
            if (typeof window.isExpectedOfflineError !== 'function' || !window.isExpectedOfflineError(e)) {
                console.error('[API] Unexpected Supabase error:', e);
            }
        }
    }

    return withDefaultStudentFields(data);
}

async function revalidateSupabaseDataInBackground(cacheKey) {
    if (typeof window === 'undefined' || !window.supabaseClient) return;
    try {
        const data = await queryRemoteDepartmentData();
        storeDepartmentCache(cacheKey, data);
    } catch (e) {}
}

function normalizeFacultyItem(row) {
    const fac = row || {};
    const photo = fac.photoUrl || fac.photo_url || fac.image || '';
    const normName = (typeof window.normalizeFacultyName === 'function')
        ? window.normalizeFacultyName(fac.name)
        : String(fac.name || '').trim();
    return Object.assign({}, fac, {
        name: normName,
        image: fac.image || photo,
        photoUrl: photo
    });
}

function normalizeHodItem(row) {
    if (!row) return row;
    const photo = row.photoUrl || row.photo_url || row.image || '';
    const rawInterests = Array.isArray(row.researchInterests)
        ? row.researchInterests
        : (Array.isArray(row.research_interests) ? row.research_interests : []);
    const interests = (typeof window.normalizeHodInterests === 'function')
        ? window.normalizeHodInterests(rawInterests)
        : rawInterests;
    const normName = (typeof window.normalizeFacultyName === 'function')
        ? window.normalizeFacultyName(row.name)
        : String(row.name || '').trim();
    return Object.assign({}, row, {
        name: normName,
        image: row.image || photo,
        photoUrl: photo,
        researchInterests: interests
    });
}

function withDefaultStudentFields(data) {
    const source = data || {};
    const studentsList = Array.isArray(source.students) ? source.students : [];
    const facultyList = Array.isArray(source.faculty) ? source.faculty.map(normalizeFacultyItem) : source.faculty;

    return Object.assign({}, source, {
        hod: normalizeHodItem(source.hod),
        faculty: facultyList,
        students: studentsList.map(student => {
            const row = student || {};
            const name = String(row.name || '').trim();
            const image = row.image || row.photoUrl || row.photo_url || '';
            const projectsOverview = row.projectsOverview || row.projects_overview || row.projects || row.project || '';
            const linkedin = row.linkedin || row.linkedin_url || row.linkedinUrl || '';
            const github = row.github || row.github_url || row.githubUrl || '';
            return {
                id: name,
                name,
                programme: row.programme || '',
                year: row.year || '',
                batch: row.batch || '',
                achievementTitle: row.achievementTitle || row.achievement_title || 'Achievement',
                achievement: row.achievement || '',
                description: row.description || '',
                projectsOverview,
                image,
                photoUrl: row.photoUrl || row.photo_url || image,
                linkedin,
                github,
                yearToken: getStudentYearToken(row.year)
            };
        })
    });
}

function getStudentYearToken(year) {
    const text = String(year || "").toUpperCase();
    if (text.includes("IV")) return "IV";
    if (text.includes("III")) return "III";
    if (text.includes("II")) return "II";
    if (/\bI\b/.test(text) || text === "I" || text.includes("FIRST") || text.includes("I YEAR")) return "I";
    return "UNKNOWN";
}

function isValidStudentPhotoValue(val) {
    if (typeof val !== 'string') return false;
    const trimmed = val.trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    if (lower === 'null' || lower === 'undefined' || lower === 'none' || lower === 'n/a' || lower === '-') {
        return false;
    }
    if (/(?:^|\/)(?:default[-_]?avatar|placeholder|no[-_]?photo|avatar[-_]?placeholder|blank|empty|unknown)\.(?:png|jpe?g|webp|svg|gif)(?:\?|#|$)/i.test(lower)) {
        return false;
    }
    if (lower.indexOf('department_logo') !== -1 || lower.indexOf('college_logo') !== -1) {
        return false;
    }
    return true;
}

function hasRealStudentPhoto(student) {
    if (!student || typeof student !== 'object') return false;
    const candidates = [student.photoUrl, student.photo_url, student.image, student.photo, student.avatar];
    for (let i = 0; i < candidates.length; i++) {
        if (isValidStudentPhotoValue(candidates[i])) {
            return true;
        }
    }
    return false;
}

if (typeof window !== 'undefined') {
    window.hasRealStudentPhoto = hasRealStudentPhoto;
}


/**
 * Helper to resolve asset paths for images (supporting both Supabase & local assets)
 */
function resolveAssetPath(src, bucket) {
    if (typeof window.resolveSupabaseImageUrl === 'function') {
        return window.resolveSupabaseImageUrl(src, bucket || 'faculty', src);
    }
    const value = String(src || '').trim();
    if (!value || /[\u0000-\u001f\u007f]/.test(value)) return '';
    if (/^https?:\/\//i.test(value)) {
        try {
            const url = new URL(value);
            return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
        } catch (e) { return ''; }
    }
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return '';
    const isInsidePages = typeof window !== 'undefined' && window.location && window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    if (value.indexOf('/') === 0) return value;
    return value.indexOf('assets/') === 0 ? (isInsidePages ? '../' : '') + value : value;
}

function mergeStudentsWithFallback(remoteStudents, fallbackStudents) {
    const fallbackList = Array.isArray(fallbackStudents) ? fallbackStudents : [];
    if (!Array.isArray(remoteStudents) || remoteStudents.length === 0) {
        return fallbackList.slice();
    }
    const merged = remoteStudents.slice();
    const seen = new Set(
        merged.map(s => String((s && s.name) || '').toLowerCase().trim()).filter(Boolean)
    );
    fallbackList.forEach(fb => {
        const key = String((fb && fb.name) || '').toLowerCase().trim();
        if (key && !seen.has(key)) {
            seen.add(key);
            merged.push(fb);
        }
    });
    return merged;
}

/**
 * Fallback data used when the API is unreachable or returns invalid data.
 * This ensures the website always displays full content.
 */
function getFallbackData() {
    const ext = (typeof window !== 'undefined' && window.DEPT_FALLBACK_DATA) ? window.DEPT_FALLBACK_DATA : null;
    return {
        hod: (ext && ext.hod) ? ext.hod : {
            name: "Dr. P. Dhilipkumar",
            designation: "Associate Professor & Head",
            qualification: "M.E., Ph.D.",
            message: "Welcome to the Department of Electronics Engineering (VLSI Design and Technology) at Sri Shakthi Institute of Engineering and Technology. Established in 2024, our department is committed to building strong fundamentals in digital electronics, semiconductor devices, VLSI architecture, RTL design, verification, and physical design.",
            contact: "dhilipkumarece@siet.ac.in",
            phone: "+91 96295 61731",
            researchInterests: ["VLSI Design", "Embedded Systems", "Signal Processing"],
            photoUrl: "dhilipkumar.jpg"
        },
        faculty: (ext && Array.isArray(ext.faculty) && ext.faculty.length > 0) ? ext.faculty : [
            { id: 1, name: "Dr. P. Dhilipkumar", designation: "Associate Professor & Head", qualification: "M.E., Ph.D.", specialization: "VLSI Design and Technology", email: "dhilipkumarece@siet.ac.in", orcid: "", image: "dhilipkumar.jpg", photoUrl: "dhilipkumar.jpg" },
            { id: 2, name: "Mrs. T. Renita Pearlin", designation: "Assistant Professor", qualification: "M.E.", specialization: "VLSI Design and Technology", email: "Trenitacdc@siet.ac.in", orcid: "", image: "renita.jpg", photoUrl: "renita.jpg" },
            { id: 3, name: "Mrs. P. Priscillasophia", designation: "Assistant Professor", qualification: "M.E.", specialization: "VLSI Design and Technology", email: null, orcid: "", image: "priscillasophia.jpg", photoUrl: "priscillasophia.jpg" },
            { id: 4, name: "Mrs. C. Prema", designation: "Assistant Professor", qualification: "M.E., Ph.D.", specialization: "VLSI Design and Technology", email: null, orcid: "", image: "prema.jpg", photoUrl: "prema.jpg" },
            { id: 5, name: "Mrs. R. Vasanthi", designation: "Assistant Professor", qualification: "M.E.", specialization: "VLSI Design and Technology", email: null, orcid: "", image: "vasanthi.jpg", photoUrl: "vasanthi.jpg" }
        ],
        students: (ext && Array.isArray(ext.students)) ? ext.students : []
    };
}