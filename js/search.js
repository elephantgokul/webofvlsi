/* =========================================================
   SEARCH.JS - Site-wide search overlay
   Triggered by Ctrl+K / Cmd+K or the search button
   ========================================================= */

var FALLBACK_SITE_INDEX = [
  { title: "Home", url: "index.html", keywords: "home landing hero department overview vlsi siet" },
  { title: "About Department", url: "index.html#about", keywords: "about vision mission vlsi design embedded systems signal processing" },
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
      '<div style="display:flex;align-items:center;gap:.75rem;padding:1rem 1.25rem;border-bottom:1px solid #e2e8f0">',
        '<i class="fa-solid fa-magnifying-glass" style="color:#5b6478;font-size:.9rem;flex-shrink:0" aria-hidden="true"></i>',
        '<input id="search-input" type="search" placeholder="Search pages, labs, placements…" aria-label="Search pages, labs, placements" autocomplete="off" spellcheck="false"/>',
        '<button id="search-close" type="button" aria-label="Close search">',
          '<span style="font-size:.65rem;font-family:\'JetBrains Mono\',monospace;padding:.2rem .5rem;border:1px solid #e2e8f0;border-radius:.4rem;color:#5b6478">ESC</span>',
        '</button>',
      '</div>',
      '<div id="search-results"></div>',
      '<div style="padding:.75rem 1.25rem;border-top:1px solid #e2e8f0;display:flex;gap:1.5rem">',
        '<span style="font-size:.7rem;font-family:\'JetBrains Mono\',monospace;color:#5b6478"><kbd style="background:#f4f7fb;padding:.1rem .4rem;border-radius:.3rem;border:1px solid #e2e8f0">↑↓</kbd> Navigate</span>',
        '<span style="font-size:.7rem;font-family:\'JetBrains Mono\',monospace;color:#5b6478"><kbd style="background:#f4f7fb;padding:.1rem .4rem;border-radius:.3rem;border:1px solid #e2e8f0">↵</kbd> Open</span>',
        '<span style="font-size:.7rem;font-family:\'JetBrains Mono\',monospace;color:#5b6478"><kbd style="background:#f4f7fb;padding:.1rem .4rem;border-radius:.3rem;border:1px solid #e2e8f0">ESC</kbd> Close</span>',
      '</div>',
    '</div>',
  ].join("");
  document.body.appendChild(overlay);

  /* Inject search trigger button into header */
  var srchBtn = document.createElement("button");
  srchBtn.id  = "search-trigger";
  srchBtn.type = "button";
  srchBtn.setAttribute("aria-label","Open search");
  srchBtn.setAttribute("title","Search  Ctrl+K");
  srchBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass" style="font-size:.85rem" aria-hidden="true"></i>';
  var refBtn  = document.getElementById("menu-toggle");
  if(refBtn && refBtn.parentNode){
    refBtn.parentNode.insertBefore(srchBtn, refBtn);
  }

  /* Styles for overlay + button */
  var style = document.createElement("style");
  style.textContent = [
    "#search-overlay{position:fixed;inset:0;z-index:500;display:flex;align-items:flex-start;justify-content:center;padding:5rem 1rem 1rem;opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s linear .25s}",
    "#search-overlay.is-open{opacity:1;visibility:visible;transition:opacity .25s,visibility 0s}",
    "#search-bg{position:absolute;inset:0;background:rgba(11,27,51,.7);backdrop-filter:blur(8px)}",
    "#search-box{position:relative;z-index:1;background:#fff;border-radius:1.25rem;width:100%;max-width:600px;max-height:70vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 40px 80px -20px rgba(11,27,51,.4)}",
    "#search-input{flex:1;border:none;outline:none;font-family:'Inter',sans-serif;font-size:.95rem;color:#0b1b33;background:transparent}",
    "#search-input::placeholder{color:#5b6478}",
    "#search-results{overflow-y:auto;max-height:380px}",
    ".sr-item{display:flex;align-items:center;gap:.75rem;padding:.85rem 1.25rem;cursor:pointer;transition:background .18s;text-decoration:none}",
    ".sr-item:hover,.sr-item.is-focused{background:#f4f7fb}",
    ".sr-item-icon{width:2rem;height:2rem;border-radius:.6rem;background:#f0f4ff;display:flex;align-items:center;justify-content:center;flex-shrink:0}",
    ".sr-item-title{font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.85rem;color:#0b1b33}",
    ".sr-item-url{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#5b6478;margin-top:.1rem}",
    ".sr-empty{padding:2rem;text-align:center;font-family:'JetBrains Mono',monospace;font-size:.8rem;color:#5b6478}",
    "#search-trigger{width:2.75rem;height:2.75rem;border-radius:.75rem;border:1px solid rgba(15,23,42,.08);background:rgba(15,23,42,.06);color:#334155;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s;flex-shrink:0}",
    "@media (max-width:1023px){#search-trigger{margin-left:auto;margin-right:.35rem}}",
    "#search-trigger:hover,#site-header.is-scrolled #search-trigger:hover{background:#1652c4;color:#fff;border-color:#1652c4}",
    "#site-header.is-scrolled #search-trigger{background:rgba(11,27,51,.07);color:#334155}",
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
      icon.style.color = "#1652c4";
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
