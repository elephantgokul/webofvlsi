// Global site navigation data
// Fictional employer/testimonial arrays and sample news/events/notices entries removed.

var newsData = [];

var eventsData = [];

var noticesData = [];
window.noticesData = noticesData;

window.SITE_DATA = {
  homePage: { title: 'Home', url: 'index.html', description: 'Department of VLSI Design and Technology overview and highlights', keywords: ['home', 'landing', 'hero', 'department', 'overview', 'vlsi', 'siet'] },
  aboutSection: { title: 'About Department', url: 'index.html#about', description: 'Department vision, mission, and curriculum focus areas', keywords: ['about', 'vision', 'mission', 'vlsi design', 'embedded systems', 'signal processing'] },
  hodPage: { title: 'HOD', url: 'pages/hod.html', description: 'Head of Department profile and message', keywords: ['hod', 'head', 'department', 'dhilipkumar', 'professor'] },
  facultyPage: { title: 'Faculty', url: 'pages/faculty.html', description: 'Faculty profiles, specializations, and contact information', keywords: ['faculty', 'professors', 'teachers', 'staff', 'specialization', 'renita', 'priscillasophia', 'prema', 'vasanthi'] },
  studentsPage: { title: 'Students', url: 'pages/students.html', description: 'Browse all VLSI students by batch, year, and specialization', keywords: ['students', 'directory', 'batch', 'year', 'profiles', 'vlsi'] },
  labsPage: { title: 'Laboratories', url: 'pages/labs.html', description: 'VLSI EDA tools, FPGA kits, and hardware laboratories', keywords: ['labs', 'laboratories', 'cadence', 'vivado', 'fpga', 'eda', 'hardware'] },
  researchPage: { title: 'Research', url: 'pages/research.html', description: 'Department research areas and publications', keywords: ['research', 'vlsi', 'embedded systems', 'signal processing', 'publications'] },
  eventsPage: { title: 'Events', url: 'pages/events.html', description: 'Upcoming and past technical events and symposiums', keywords: ['events', 'symposium', 'upcoming', 'past', 'technical', 'veltraxx'] },
  eventsConductedPage: { title: 'Events Conducted', url: 'pages/events-conducted.html', description: 'IIC archive of workshops, guest lectures, and events conducted', keywords: ['events conducted', 'iic', 'archive', 'guest lecture', 'training'] },
  workshopsPage: { title: 'Workshops', url: 'pages/workshops.html', description: 'Hands-on workshops, bootcamps, competitions, and guest lectures', keywords: ['workshops', 'competitions', 'guest lectures', 'fpga', 'pcb'] },
  leaderboardPage: { title: 'Leaderboard', url: 'pages/leaderboard.html', description: 'Student achievement rankings with computed scores', keywords: ['leaderboard', 'ranking', 'achievements', 'score', 'top students', 'vlsi'] },
  statsPage: { title: 'Statistics', url: 'pages/stats.html', description: 'Department metrics, analytics, and data visualizations', keywords: ['statistics', 'metrics', 'analytics', 'charts', 'data', 'skills'] },
  calendarPage: { title: 'Calendar', url: 'pages/calendar.html', description: 'Academic calendar, events, workshops, and important dates', keywords: ['calendar', 'events', 'schedule', 'workshops', 'academic', 'dates'] },
  galleryPage: { title: 'Gallery', url: 'pages/gallery.html', description: 'Photo and video gallery of labs, events, and campus life', keywords: ['gallery', 'photos', 'images', 'videos', 'lab', 'events', 'campus'] },
  achievementsPage: { title: 'Achievements', url: 'pages/achievements.html', description: 'Student awards, hackathons, grants, and accreditations', keywords: ['achievements', 'hackathon', 'awards', 'nba', 'naac', 'patent', 'grants'] },
  placementsPage: { title: 'Placements', url: 'pages/placements.html', description: 'Placement records, recruiters, and career support', keywords: ['placements', 'packages', 'recruiters', 'company', 'jobs', 'career'] },
  alumniPage: { title: 'Alumni', url: 'pages/alumni.html', description: 'VLSI alumni network and mentorship', keywords: ['alumni', 'graduates', 'network', 'mentoring'] },
  newsPage: { title: 'News', url: 'pages/news.html', description: 'Latest department news and highlights', keywords: ['news', 'updates', 'announcements', 'highlights'] },
  noticesPage: { title: 'Notices', url: 'pages/notices.html', description: 'Official department notices and circulars', keywords: ['notices', 'circulars', 'exams', 'announcements'] },
  resourcesPage: { title: 'Resources & Downloads', url: 'pages/resources.html', description: 'Syllabus, lab manuals, and study resources', keywords: ['resources', 'downloads', 'syllabus', 'manual', 'notes'] },
  privacyPage: { title: 'Privacy Policy', url: 'pages/privacy.html', description: 'Website privacy and student data notice', keywords: ['privacy', 'policy', 'data', 'consent'] },
  contactPage: { title: 'Contact', url: 'pages/contact.html', description: 'Get in touch with the VLSI department', keywords: ['contact', 'form', 'email', 'phone', 'address', 'reach us'] }
};

window.SITE_INDEX = Object.keys(window.SITE_DATA).map(function (key) {
  var entry = window.SITE_DATA[key];
  return {
    title: entry.title,
    url: entry.url,
    description: entry.description,
    keywords: Array.isArray(entry.keywords) ? entry.keywords.join(' ') : String(entry.keywords || '')
  };
});

