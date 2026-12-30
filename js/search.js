/* =========================================================
   SEARCH.JS - Site-wide search overlay
   Triggered by Ctrl+K / Cmd+K or the search button
   ========================================================= */

var FALLBACK_SITE_INDEX = [
  { title: "Home", url: "index.html", keywords: "home landing hero department overview vlsi siet" },
  { title: "About Department", url: "index.html#about", keywords: "about vision mission vlsi design embedded systems signal processing" },
  { title: "Chairman's Desk", url: "pages/chairman.html", keywords: "chairman desk message thangavelu" },
  { title: "Internship", url: "pages/internship.html", keywords: "internship vlsi apply opening 3rd year" },
  { title: "HOD", url: "pages/hod.html", keywords: "hod head department message dhilipkumar professor" },
  { title: "Faculty", url: "pages/faculty.html", keywords: "faculty professors teachers staff specialization" },
  { title: "Students", url: "pages/students.html", keywords: "students batch list directory profiles year" },
  { title: "Laboratories", url: "pages/labs.html", keywords: "labs laboratories cadence vivado fpga eda hardware" },
  { title: "Research", url: "pages/research.html", keywords: "research vlsi embedded systems signal processing publications" },
  { title: "Events", url: "pages/events.html", keywords: "events symposium technical upcoming past" },
  { title: "Events Conducted", url: "pages/events-conducted.html", keywords: "events conducted iic archive guest lecture training" },
  { title: "Workshops", url: "pages/workshops.html", keywords: "workshops competitions guest lectures bootcamp" },
  { title: "Leaderboard", url: "pages/leaderboard.html", keywords: "leaderboard ranking achievements score top students" },
  { title: "Statistics", url: "pages/stats.html", keywords: "statistics metrics analytics charts data skills" },
  { title: "Calendar", url: "pages/calendar.html", keywords: "calendar academic schedule events dates" },
  { title: "Gallery", url: "pages/gallery.html", keywords: "gallery photos videos images lab campus" },
  { title: "Achievements", url: "pages/achievements.html", keywords: "achievements hackathon paper prize nba naac patent grant" },
  { title: "Placements", url: "pages/placements.html", keywords: "placements package company salary job recruiters" },
  { title: "Alumni", url: "pages/alumni.html", keywords: "alumni graduates network mentoring" },
  { title: "News", url: "pages/news.html", keywords: "news updates announcements highlights" },
  { title: "Notices", url: "pages/notices.html", keywords: "notices circulars announcements exams" },
  { title: "Resources & Downloads", url: "pages/resources.html", keywords: "resources downloads syllabus manual notes" },
  { title: "Privacy Policy", url: "pages/privacy.html", keywords: "privacy policy data usage consent" },
  { title: "Contact", url: "pages/contact.html", keywords: "contact email phone address map" }
];

(function initSearch(){
  var siteIndex = (Array.isArray(window.SITE_INDEX) && window.SITE_INDEX.length)
    ? window.SITE_INDEX
    : FALLBACK_SITE_INDEX;
  var inPagesDir = window.location.pathname.replace(/\\/g, "/").includes("/pages/");
  var base = inPagesDir ? "../" : "";
  function resolveRoute(url) {
    var clean = String(url || "").replace(/^(?:\.\.\/)+/, "");
    return base + clean;
  }
  /* Inject overlay HTML */
  var overlay = document.createElement("div");
  overlay.id  = "search-overlay";
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-modal","true");
  overlay.setAttribute("aria-hidden","true");
  overlay.setAttribute("aria-label","Site search");
  overlay.innerHTML = [
    '<div id="search-bg"></div>',
    '<div id="search-box">',
      '<div class="search-head">',
        '<i class="fa-solid fa-magnifying-glass search-head-icon" aria-hidden="true"></i>',
        '<input id="search-input" type="search" placeholder="Search pages, labs, placements…" aria-label="Search pages, labs, placements" autocomplete="off" spellcheck="false"/>',
        '<button id="search-close" type="button" class="btn-icon" aria-label="Close search">',
          '<span class="search-kbd">ESC</span>',
        '</button>',
      '</div>',
      '<div id="search-results"></div>',
      '<div class="search-foot">',
        '<span><kbd class="search-kbd">↑↓</kbd> Navigate</span>',
        '<span><kbd class="search-kbd">↵</kbd> Open</span>',
        '<span><kbd class="search-kbd">ESC</kbd> Close</span>',
      '</div>',
    '</div>',
  ].join("");
  document.body.appendChild(overlay);

  /* Inject search trigger button into header */
  var srchBtn = document.createElement("button");
  srchBtn.id  = "search-trigger";
  srchBtn.type = "button";
  srchBtn.className = "btn-icon";
  srchBtn.setAttribute("aria-label","Open search");
  srchBtn.setAttribute("title","Search  Ctrl+K");
  srchBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
  var refBtn  = document.getElementById("menu-toggle");
  if(refBtn && refBtn.parentNode){
    refBtn.parentNode.insertBefore(srchBtn, refBtn);
  }

  /* Styles for overlay + button driven by CSS tokens */
  var style = document.createElement("style");
  style.textContent = [
    "#search-overlay{position:fixed;inset:0;z-index:500;display:flex;align-items:flex-start;justify-content:center;padding:5rem 1rem 1rem;opacity:0;visibility:hidden;transition:opacity 240ms var(--ease-out),visibility 0s linear 240ms}",
    "#search-overlay.is-open{opacity:1;visibility:visible;transition:opacity 240ms var(--ease-out),visibility 0s}",
    "#search-bg{position:absolute;inset:0;background:rgba(20,18,16,.58)}",
    "#search-box{position:relative;z-index:1;background:var(--surface);border:1px solid var(--border-strong);border-radius:var(--radius-modal);width:100%;max-width:600px;max-height:70vh;overflow:hidden;display:flex;flex-direction:column}",
    ".search-head{display:flex;align-items:center;gap:.75rem;padding:.875rem 1.25rem;border-bottom:1px solid var(--border)}",
    ".search-head-icon{color:var(--ink-muted);font-size:.9rem;flex-shrink:0}",
    ".search-foot{padding:.625rem 1.25rem;border-top:1px solid var(--border);background:var(--surface-muted);display:flex;gap:1.25rem;font-size:.7rem;font-family:var(--font-mono);color:var(--ink-muted)}",
    ".search-kbd{background:var(--surface);padding:.12rem .4rem;border-radius:2px;border:1px solid var(--border);font-size:.68rem;font-family:var(--font-mono);color:var(--ink-muted)}",
    "#search-input{flex:1;border:none;outline:none;font-family:var(--font-body);font-size:.95rem;color:var(--ink);background:transparent}",
    "#search-input::placeholder{color:var(--ink-muted)}",
    "#search-results{overflow-y:auto;max-height:380px}",
    ".sr-item{display:flex;align-items:center;gap:.75rem;padding:.75rem 1.25rem;cursor:pointer;border-bottom:1px solid var(--border);transition:background-color 150ms var(--ease-out);text-decoration:none}",
    ".sr-item:last-child{border-bottom:none}",
    ".sr-item:hover,.sr-item.is-focused{background:var(--surface-muted)}",
    ".sr-item-icon{width:2rem;height:2rem;border-radius:var(--radius-control);border:1px solid var(--border);background:var(--surface-muted);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0}",
    ".sr-item-title{font-family:var(--font-display);font-weight:600;font-size:.9rem;color:var(--ink)}",
    ".sr-item-url{font-family:var(--font-mono);font-size:.7rem;color:var(--ink-muted);margin-top:.1rem}",
    ".sr-empty{padding:2rem;text-align:center;font-family:var(--font-mono);font-size:.8rem;color:var(--ink-muted)}",
    "#search-trigger{width:2.5rem;height:2.5rem;border-radius:var(--radius-control);border:1px solid var(--border);background:transparent;color:var(--ink);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color 150ms var(--ease-out),color 150ms var(--ease-out),border-color 150ms var(--ease-out);flex-shrink:0}",
    "@media (max-width:1023px){#search-trigger{margin-left:auto;margin-right:0}}",
    "#search-trigger:hover{background:var(--accent);color:#FFFFFF;border-color:var(--accent)}",
    "body:has(#hero) #site-header:not(.is-scrolled) #search-trigger{border-color:rgba(255,255,255,.35);color:#FFFFFF;background:rgba(20,18,16,.28)}",
    "body:has(#hero) #site-header:not(.is-scrolled) #search-trigger:hover{background:var(--accent);border-color:var(--accent);color:#FFFFFF}",
    "#search-close{background:none;border:none;cursor:pointer;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0}",
  ].join("");
  document.head.appendChild(style);

  var isOpen = false;
  var focusIdx = -1;
  var returnFocus = null;
  var searchTrap = (window.FocusTrap && typeof window.FocusTrap.create === "function")
    ? window.FocusTrap.create(overlay, { onEscape: close })
    : null;

  function open(){
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden","false");
    document.body.style.overflow="hidden";
    isOpen=true;
    var input = document.getElementById("search-input");
    if(searchTrap){
      searchTrap.activate(input);
    }else{
      returnFocus = document.activeElement;
      if(input) input.focus();
    }
    render("");
  }
  function close(){
    if(!isOpen) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden","true");
    document.body.style.overflow="";
    isOpen=false;
    document.getElementById("search-input").value="";
    focusIdx=-1;
    if(searchTrap){
      searchTrap.deactivate();
    }else if(returnFocus && typeof returnFocus.focus === "function"){
      returnFocus.focus();
      returnFocus = null;
    }
  }

  function render(q){
    var res = document.getElementById("search-results");
    var matches = q.trim()===""
      ? siteIndex.slice()
      : siteIndex.filter(function(item){ return (item.title+" "+(item.description||"")+" "+item.keywords).toLowerCase().includes(q.toLowerCase()); });

    if(!matches.length){
      var empty = document.createElement("p");
      empty.className = "sr-empty";
      empty.textContent = 'No results for "' + q + '"';
      res.replaceChildren(empty);
      focusIdx=-1;
      return;
    }

    var fragment = document.createDocumentFragment();
    matches.forEach(function(item,i){
      var link = document.createElement("a");
      link.className = "sr-item";
      link.href = resolveRoute(item.url);
      link.tabIndex = -1;
      link.dataset.idx = String(i);
      link.addEventListener("click", close);
      var iconBox = document.createElement("div");
      iconBox.className = "sr-item-icon";
      var icon = document.createElement("i");
      icon.className = "fa-solid fa-file-lines";
      icon.setAttribute("aria-hidden", "true");
      icon.style.color = "var(--accent)";
      icon.style.fontSize = ".8rem";
      iconBox.appendChild(icon);
      var textBox = document.createElement("div");
      var title = document.createElement("p");
      title.className = "sr-item-title";
      title.textContent = item.title;
      var url = document.createElement("p");
      url.className = "sr-item-url";
      url.textContent = item.url;
      textBox.append(title, url);
      link.append(iconBox, textBox);
      fragment.appendChild(link);
    });
    res.replaceChildren(fragment);
    focusIdx=-1;
  }

  document.getElementById("search-input").addEventListener("input", function(){ render(this.value); });
  document.getElementById("search-close").addEventListener("click", close);
  document.getElementById("search-bg").addEventListener("click", close);
  srchBtn.addEventListener("click", open);

  /* Keyboard nav */
  document.addEventListener("keydown", function(e){
    if((e.ctrlKey||e.metaKey)&&e.key==="k"){ e.preventDefault(); isOpen?close():open(); }
    if(!isOpen) return;
    if(e.key==="Escape"){ close(); return; }
    var items = document.querySelectorAll(".sr-item");
    if(!items.length) return;
    if(e.key==="ArrowDown"){ e.preventDefault(); focusIdx=Math.min(focusIdx+1,items.length-1); }
    if(e.key==="ArrowUp")  { e.preventDefault(); focusIdx=Math.max(focusIdx-1,0); }
    items.forEach(function(it,i){ it.classList.toggle("is-focused",i===focusIdx); });
    if(e.key==="Enter"&&focusIdx>=0){ items[focusIdx].click(); close(); }
  });
})();
