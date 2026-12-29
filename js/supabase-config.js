// js/supabase-config.js  -  Centralized Supabase Configuration & Storage Utilities
// Department of VLSI Design and Technology, SIET
// Vanilla JS only  -  NO ES6 module imports/exports (loaded via plain <script> tag)

(function (window) {
  'use strict';

  /* =========================================================================
     1. SUPABASE CREDENTIALS
     ========================================================================= */
  var SUPABASE_URL = "https://jwtynencyqwiybsspiih.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_kAvMvNusvtNF0W0VZe9Uhw_h15G05As";

  /* 2. PUBLIC STORAGE BUCKET & FOLDER NAMES */
  var SUPABASE_BUCKETS = {
    faculty: "photo",             // Bucket 'photo', folder 'faculty/'
    students: "photo",            // Bucket 'photo', folder 'sttudents/' (intentional typo)
    photo: "photo",
    gallery: "gallery",
    alumni: "alumni",
    achievements: "achievements",
    events: "events",
    notices: "notices"
  };

  var PHOTO_FOLDER_PREFIXES = {
    faculty: "faculty/",
    students: "sttudents/"
  };

  var LOCAL_FACULTY_FILES = {
    'dhilipkumar.jpg': 1, 'dhilipkumar.webp': 1,
    'prema.jpg': 1, 'prema.webp': 1,
    'priscillasophia.jpg': 1, 'priscillasophia.webp': 1,
    'renita.jpg': 1, 'renita.webp': 1,
    'vasanthi.jpg': 1, 'vasanthi.webp': 1
  };

  var LOCAL_STUDENT_FILES = {
    'anand-k.jpg': 1, 'gokul.jpg': 1, 'harini-d.jpg': 1, 'k-r-nitin.jpg': 1,
    'kamalesh-vk.jpg': 1, 'kavya-m.jpg': 1, 'kiruthika-s.jpg': 1, 'mohammed-ayman-m.jpg': 1,
    'nithikkannan-js.jpg': 1, 'pratheep-d.jpg': 1, 'pugazhendhi-s.jpg': 1, 'roobashri-s.jpg': 1,
    's-thirumurugan.jpg': 1, 'sakthishree-d.jpg': 1, 'sanjeev-gh.jpg': 1, 'sankames-vs.jpg': 1,
    'santhosh-kumar-s.jpg': 1, 'soorya-velaa-p.jpg': 1, 'sri-vatsan-p.jpg': 1, 'subhashini-n.jpg': 1,
    'suman.jpg': 1, 'tharum-rm.jpg': 1, 'tharun-m.jpg': 1, 'tharun-r.jpg': 1,
    'tharunrajesh.jpg': 1, 'udhaya-r.jpg': 1, 'v-t-raghul-vasun.jpg': 1, 'varsha-v-r.jpg': 1,
    'winston-churchil.jpg': 1
  };

  var SHOW_ONLY_STUDENTS_WITH_PHOTO = true;

  var CANONICAL_FACULTY_NAMES = {
    'dr. p. dhilipkumar': 'Dr. P. Dhilipkumar',
    'dr. p. dhilip kumar': 'Dr. P. Dhilipkumar',
    'mrs. t. renita pearlin': 'Mrs. T. Renita Pearlin',
    'mrs. renita pearlin': 'Mrs. T. Renita Pearlin',
    'mrs. p. priscillasophia': 'Mrs. P. Priscillasophia',
    'mrs. priscillasophia': 'Mrs. P. Priscillasophia',
    'mrs. priscilla sophia': 'Mrs. P. Priscillasophia',
    'mrs. p. priscilla sophia': 'Mrs. P. Priscillasophia',
    'mrs. c. prema': 'Mrs. C. Prema',
    'mrs. r. vasanthi': 'Mrs. R. Vasanthi',
    'mrs. vasanthi': 'Mrs. R. Vasanthi'
  };

  var CANONICAL_FACULTY_ORDER = {
    'dr. p. dhilipkumar': 1,
    'mrs. t. renita pearlin': 2,
    'mrs. p. priscillasophia': 3,
    'mrs. c. prema': 4,
    'mrs. r. vasanthi': 5
  };

  function normalizeFacultyName(name) {
    var key = String(name || '').toLowerCase().trim();
    return CANONICAL_FACULTY_NAMES[key] || String(name || '').trim();
  }

  function sortFacultyList(list) {
    return (Array.isArray(list) ? list.slice() : []).sort(function (a, b) {
      var orderA = CANONICAL_FACULTY_ORDER[normalizeFacultyName(a && a.name).toLowerCase()] || 99;
      var orderB = CANONICAL_FACULTY_ORDER[normalizeFacultyName(b && b.name).toLowerCase()] || 99;
      return orderA - orderB;
    });
  }

  function normalizeHodInterests(interests) {
    return (Array.isArray(interests) ? interests : []).map(function (item) {
      return String(item || '').trim().toLowerCase() === 'semiconductor design'
        ? 'Signal Processing'
        : item;
    });
  }

  function mergeCanonicalFacultyList(primaryList, fallbackList) {
    var seen = Object.create(null);
    var merged = [];
    function appendList(list) {
      if (!Array.isArray(list)) return;
      list.forEach(function (member) {
        if (!member || typeof member !== 'object') return;
        var canonicalName = normalizeFacultyName(member.name);
        var key = (canonicalName || String(member.email || '')).toLowerCase().trim();
        if (!key || seen[key]) return;
        seen[key] = true;
        merged.push(canonicalName && canonicalName !== member.name
          ? Object.assign({}, member, { name: canonicalName })
          : member);
      });
    }
    appendList(primaryList);
    appendList(fallbackList);
    return sortFacultyList(merged);
  }

  /* =========================================================================
     3. CLIENT INITIALIZATION
     ========================================================================= */
  var supabaseClient = null;

  function isConfigured() {
    return (
      typeof SUPABASE_URL === 'string' &&
      SUPABASE_URL.trim() !== '' &&
      !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
      typeof SUPABASE_ANON_KEY === 'string' &&
      SUPABASE_ANON_KEY.trim() !== '' &&
      !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
    );
  }

  function initSupabaseClient() {
    if (typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function') {
      if (isConfigured()) {
        try {
          supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        } catch (err) {
          console.warn('[Supabase] Client initialization failed:', err);
        }
      }
    }
    return supabaseClient;
  }

  // Initialize immediately if Supabase CDN is already loaded
  initSupabaseClient();

  /* =========================================================================
     4. REUSABLE STORAGE UTILITIES
     ========================================================================= */

  /**
   * Constructs the standard Supabase public object URL:
   * Pattern: https://<project>.supabase.co/storage/v1/object/public/<bucket>/<file>
   *
   * @param {string} bucket - The public bucket name (e.g. 'faculty', 'students')
   * @param {string} filePath - Path or filename inside the bucket (e.g. 'dhilipkumar.jpg')
   * @returns {string} Fully qualified public URL
   */
  function getSupabasePublicUrl(bucket, filePath) {
    if (!bucket || !filePath) return '';
    var targetBucket = bucket;
    if ((targetBucket === 'students' || targetBucket === 'faculty') && SUPABASE_BUCKETS[targetBucket]) {
      targetBucket = SUPABASE_BUCKETS[targetBucket];
    }
    var allowedBucket = Object.keys(SUPABASE_BUCKETS).some(function (key) {
      return SUPABASE_BUCKETS[key] === targetBucket || key === targetBucket;
    });
    if (!allowedBucket) return '';
    var cleanFile = String(filePath).replace(/\\/g, '/').split('/')
      .filter(function (part) { return part && part !== '.' && part !== '..'; })
      .map(function (part) { return encodeURIComponent(part); })
      .join('/');
    if (!cleanFile) return '';
    var baseUrl = (SUPABASE_URL || '').replace(/\/+$/, '');
    return baseUrl + '/storage/v1/object/public/' + encodeURIComponent(targetBucket) + '/' + cleanFile;
  }

  /**
   * Fetches a list of files from a public Supabase Storage bucket.
   * Works via Supabase JS Client or fallback REST fetch.
   *
   * @param {string} bucket - Storage bucket name
   * @param {Object} [options] - Optional list options ({ path: '', limit: 100, sortBy: { column: 'name', order: 'asc' } })
   * @returns {Promise<Array<{name: string, id: string, updated_at: string, publicUrl: string}>>}
   */
  async function listSupabaseBucketFiles(bucket, options) {
    var opts = options || {};
    var folderPath = opts.path || '';
    var limit = opts.limit || 100;
    var sortBy = opts.sortBy || { column: 'name', order: 'asc' };

    if (!isConfigured()) {
      return [];
    }

    // Try using Supabase JS client if available
    var client = supabaseClient || initSupabaseClient();
    if (client && client.storage) {
      try {
        var res = await client.storage.from(bucket).list(folderPath, {
          limit: limit,
          sortBy: sortBy
        });
        if (res.error) throw res.error;
        var files = res.data || [];
        return files
          .filter(function (item) { return item.name && item.name !== '.emptyFolderPlaceholder'; })
          .map(function (item) {
            var fullPath = folderPath ? (folderPath.replace(/\/+$/, '') + '/' + item.name) : item.name;
            return Object.assign({}, item, {
              publicUrl: getSupabasePublicUrl(bucket, fullPath)
            });
          });
      } catch (clientErr) {
        // Expected when CDN client cannot reach storage; fall through to direct REST API.
      }
    }

    // Fallback: direct REST call to Supabase Storage endpoint
    try {
      var endpoint = SUPABASE_URL.replace(/\/+$/, '') + '/storage/v1/object/list/' + encodeURIComponent(bucket);
      var response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prefix: folderPath,
          limit: limit,
          sortBy: sortBy
        })
      });

      if (!response.ok) {
        throw new Error('HTTP ' + response.status + ': ' + response.statusText);
      }

      var items = await response.json();
      if (!Array.isArray(items)) return [];

      return items
        .filter(function (item) { return item.name && item.name !== '.emptyFolderPlaceholder'; })
        .map(function (item) {
          var fullPath = folderPath ? (folderPath.replace(/\/+$/, '') + '/' + item.name) : item.name;
          return Object.assign({}, item, {
            publicUrl: getSupabasePublicUrl(bucket, fullPath)
          });
        });
    } catch (restErr) {
      if (!isExpectedOfflineError(restErr)) {
        console.error('[Supabase] REST list failed for bucket "' + bucket + '":', restErr);
      }
      return [];
    }
  }

  function isExpectedOfflineError(err) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
    var msg = err && err.message ? String(err.message) : String(err || '');
    return /failed to fetch|networkerror|network error|load failed|timed out|timeout|abort|offline/i.test(msg);
  }

  /**
   * Intelligently resolves an image source:
   * - If already an absolute http/https/data URL, returns as-is.
   * - If configured with Supabase, converts filename/path to Supabase Public URL.
   * - If not configured or local path, formats local fallback path relative to caller.
   *
   * @param {string} pathOrFilename - The raw image name or path
   * @param {string} bucket - The Supabase bucket name (from SUPABASE_BUCKETS)
   * @param {string} [fallbackLocalPath] - Optional local fallback path (e.g. 'assets/images/faculty/prema.jpg')
   * @returns {string} Resolved image URL
   */
  function resolveSupabaseImageUrl(pathOrFilename, bucket, fallbackLocalPath) {
    var raw = String(pathOrFilename || fallbackLocalPath || '').trim();
    if (!raw) return '';

    var SUPABASE_HOST = '';
    try { SUPABASE_HOST = new URL(SUPABASE_URL).hostname; } catch (e) {}

    function normalizeSupabasePublicPhotoUrl(parsedUrl) {
      if (!parsedUrl || (SUPABASE_HOST && parsedUrl.hostname !== SUPABASE_HOST)) {
        return parsedUrl ? parsedUrl.href : '';
      }
      var publicPrefix = '/storage/v1/object/public/';
      var p = parsedUrl.pathname || '';
      if (p.indexOf(publicPrefix) !== 0) return parsedUrl.href;
      var rest = p.slice(publicPrefix.length);
      if (rest.indexOf('photo/students/') === 0) {
        rest = 'photo/' + PHOTO_FOLDER_PREFIXES.students + rest.slice('photo/students/'.length);
      } else if (rest.indexOf('students/') === 0) {
        rest = 'photo/' + PHOTO_FOLDER_PREFIXES.students + rest.slice('students/'.length);
      } else if (rest.indexOf('faculty/') === 0) {
        rest = 'photo/' + PHOTO_FOLDER_PREFIXES.faculty + rest.slice('faculty/'.length);
      } else if (bucket === 'students' && rest.indexOf('photo/') === 0 && rest.indexOf('photo/' + PHOTO_FOLDER_PREFIXES.students) !== 0 && rest.indexOf('photo/faculty/') !== 0) {
        rest = 'photo/' + PHOTO_FOLDER_PREFIXES.students + rest.slice('photo/'.length);
      }
      parsedUrl.pathname = publicPrefix + rest;
      return parsedUrl.href;
    }

    // Accept only web URLs; data:, javascript:, and protocol-relative URLs are not image sources.
    if (/^https?:\/\//i.test(raw)) {
      try {
        var parsedUrl = new URL(raw);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') return '';
        return normalizeSupabasePublicPhotoUrl(parsedUrl);
      } catch (error) {
        return '';
      }
    }
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return '';

    // Respect explicit local repo paths before constructing remote bucket URLs
    if (/^(?:\.\.?\/)?assets\//i.test(raw)) {
      var isInsidePagesAsset = typeof window !== 'undefined' &&
        window.location &&
        window.location.pathname.replace(/\\/g, '/').includes('/pages/');
      return (isInsidePagesAsset && raw.indexOf('assets/') === 0 ? '../' : '') + raw;
    }

    // Prefer verified repo-local files for bare filenames to avoid guaranteed 400/NoSuchKey calls.
    var bareFilename = raw.split('?')[0].split('#')[0].split('/').pop().toLowerCase();
    var isLocalFacultyFile = (bucket === 'faculty' || raw.indexOf('faculty/') !== -1) && LOCAL_FACULTY_FILES[bareFilename];
    var isLocalStudentFile = (bucket === 'students' || bucket === 'photo') && LOCAL_STUDENT_FILES[bareFilename];
    if (isLocalFacultyFile || isLocalStudentFile) {
      return getLocalAssetFallback(raw, bucket);
    }

    if (isConfigured()) {
      var effectiveBucket = (bucket === 'faculty' || bucket === 'students')
        ? (SUPABASE_BUCKETS[bucket] || 'photo')
        : bucket;
      var filePath = normalizePhotoStoragePath(raw, bucket, effectiveBucket);
      return getSupabasePublicUrl(effectiveBucket, filePath);
    }

    // Instantly return local asset path for 0ms latency with zero network 404 delays
    var localPath = getLocalAssetFallback(raw, bucket);
    if (localPath) return localPath;

    // Otherwise resolve as a local path relative to current page location
    if (raw.indexOf('assets/') === 0) {
      var isInsidePagesFolder = typeof window !== 'undefined' &&
        window.location &&
        window.location.pathname.replace(/\\/g, '/').includes('/pages/');
      return (isInsidePagesFolder ? '../' : '') + raw;
    }

    return raw;
  }

  function normalizePhotoStoragePath(rawPath, roleOrBucket, effectiveBucket) {
    var clean = String(rawPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (roleOrBucket === 'faculty' || clean.indexOf(PHOTO_FOLDER_PREFIXES.faculty) === 0) {
      return clean.indexOf(PHOTO_FOLDER_PREFIXES.faculty) === 0 ? clean : (PHOTO_FOLDER_PREFIXES.faculty + clean);
    }
    if (effectiveBucket === 'photo' || roleOrBucket === 'students') {
      if (clean.indexOf(PHOTO_FOLDER_PREFIXES.students) === 0) return clean;
      if (clean.indexOf('students/') === 0) return PHOTO_FOLDER_PREFIXES.students + clean.slice('students/'.length);
      return PHOTO_FOLDER_PREFIXES.students + clean;
    }
    return clean;
  }

  function getLocalAssetFallback(pathOrFilename, bucket) {
    var raw = String(pathOrFilename || '').trim();
    if (!raw) return '';
    var sourcePath = raw;
    if (/^https?:\/\//i.test(raw)) {
      try {
        var supaHost = new URL(SUPABASE_URL).hostname;
        var parsedFallbackUrl = new URL(raw);
        if (parsedFallbackUrl.hostname === supaHost &&
            parsedFallbackUrl.pathname.indexOf('/storage/v1/object/public/') === 0) {
          sourcePath = parsedFallbackUrl.pathname.split('/storage/v1/object/public/')[1] || '';
        } else {
          return '';
        }
      } catch (e) {
        return '';
      }
    } else if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) {
      return '';
    }
    var filename = sourcePath.split('?')[0].split('#')[0].split('/').pop();
    if (!filename) return '';
    var isInsidePagesFolder = typeof window !== 'undefined' &&
      window.location &&
      window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    var prefix = isInsidePagesFolder ? '../assets/images/' : 'assets/images/';
    var isFaculty = bucket === 'faculty' || sourcePath.indexOf('faculty/') !== -1;
    var folder = isFaculty ? 'faculty/' : ((bucket === 'students' || bucket === 'photo') ? 'students/' : '');
    return prefix + folder + filename;
  }

  /* =========================================================================
     5. EXPORT TO GLOBAL WINDOW OBJECT
     ========================================================================= */
  window.SUPABASE_URL = SUPABASE_URL;
  window.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;
  window.SUPABASE_BUCKETS = SUPABASE_BUCKETS;
  window.supabaseClient = supabaseClient;
  window.isSupabaseConfigured = isConfigured;
  window.isExpectedOfflineError = isExpectedOfflineError;
  window.SHOW_ONLY_STUDENTS_WITH_PHOTO = SHOW_ONLY_STUDENTS_WITH_PHOTO;
  window.FACULTY_SORT_ORDER = CANONICAL_FACULTY_ORDER;
  window.normalizeFacultyName = normalizeFacultyName;
  window.sortFacultyList = sortFacultyList;
  window.mergeCanonicalFacultyList = mergeCanonicalFacultyList;
  window.normalizeHodInterests = normalizeHodInterests;
  window.getSupabasePublicUrl = getSupabasePublicUrl;
  window.listSupabaseBucketFiles = listSupabaseBucketFiles;
  window.resolveSupabaseImageUrl = resolveSupabaseImageUrl;
  window.getLocalAssetFallback = getLocalAssetFallback;

})(typeof window !== 'undefined' ? window : this);