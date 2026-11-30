/* =========================================================
   SEARCH.JS — Site-wide search overlay
   Triggered by Ctrl+K / Cmd+K or the search button
   ========================================================= */

var siteIndex = [
  { title:"About",        url:"index.html#about",        keywords:"about department history vision mission" },
  { title:"HOD",           url:"pages/hod.html",          keywords:"hod head department message professor" },
  { title:"Faculty",       url:"pages/faculty.html",      keywords:"faculty staff professor lecturer teaching" },
  { title:"Students",      url:"pages/students.html",     keywords:"students batch list achievements projects year" },
  { title:"Achievements",  url:"pages/achievements.html", keywords:"achievements hackathon coding paper prize nba naac patent research grant" },
  { title:"Placements",    url:"pages/placements.html",   keywords:"placement package company salary job" },
  { title:"Contact",       url:"pages/contact.html",      keywords:"contact email phone address map" }
];

(function initSearch(){
  /* Inject overlay HTML */
  var overlay = document.createElement("div");
  overlay.id  = "search-overlay";
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-modal","true");
  overlay.setAttribute("aria-label","Site search");
  overlay.innerHTML = [
    '<div id="search-bg"></div>',
    '<div id="search-box">',
      '<div style="display:flex;align-items:center;gap:.75rem;padding:1rem 1.25rem;border-bottom:1px solid #e2e8f0">',
        '<i class="fa-solid fa-magnifying-glass" style="color:#5b6478;font-size:.9rem;flex-shrink:0"></i>',
        '<input id="search-input" type="search" placeholder="Search pages, labs, placements…" autocomplete="off" spellcheck="false"/>',
        '<button id="search-close" aria-label="Close search">',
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
  srchBtn.setAttribute("aria-label","Open search");
  srchBtn.setAttribute("title","Search  Ctrl+K");
  srchBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass" style="font-size:.85rem"></i>';
  var header = document.querySelector("#site-header .max-w-screen-xl > div.hidden, #site-header .max-w-screen-xl");
  var refBtn  = document.getElementById("menu-toggle");
  if(refBtn && refBtn.parentNode){
    refBtn.parentNode.insertBefore(srchBtn, refBtn);
  }

  /* Styles for overlay + button */
  var style = document.createElement("style");
  style.textContent = [
    "#search-overlay{position:fixed;inset:0;z-index:500;display:flex;align-items:flex-start;justify-content:center;padding:5rem 1rem 1rem;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}",
    "#search-overlay.is-open{opacity:1;visibility:visible}",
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
    "#search-trigger{width:2.75rem;height:2.75rem;border-radius:.75rem;border:none;background:rgba(255,255,255,.14);color:rgba(255,255,255,.88);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .25s;margin-right:.25rem}",
    "#search-trigger:hover{background:rgba(255,255,255,.22);color:#fff}",
    "#site-header.is-scrolled #search-trigger{background:rgba(11,27,51,.07);color:#5b6478}",
    "#site-header.is-scrolled #search-trigger:hover{background:#1652c4;color:#fff}",
    "#search-close{background:none;border:none;cursor:pointer;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0}",
  ].join("");
  document.head.appendChild(style);

  var isOpen = false;
  var focusIdx = -1;

  function open(){ overlay.classList.add("is-open"); document.body.style.overflow="hidden"; isOpen=true; setTimeout(function(){ document.getElementById("search-input").focus(); },50); render(""); }
  function close(){ overlay.classList.remove("is-open"); document.body.style.overflow=""; isOpen=false; document.getElementById("search-input").value=""; focusIdx=-1; }

  function render(q){
    var res = document.getElementById("search-results");
    var matches = q.trim()===""
      ? siteIndex.slice(0,8)
      : siteIndex.filter(function(item){ return (item.title+" "+item.keywords).toLowerCase().includes(q.toLowerCase()); });

    if(!matches.length){
      var empty = document.createElement("p");
      empty.className = "sr-empty";
      empty.textContent = 'No results for "' + q + '"';
      res.replaceChildren(empty);
      focusIdx=-1;
      return;
    }

    var base = location.pathname.includes("/pages/") ? "../" : "";
    var fragment = document.createDocumentFragment();
    matches.forEach(function(item,i){
      var link = document.createElement("a");
      link.className = "sr-item";
      link.href = base + item.url;
      link.tabIndex = -1;
      link.dataset.idx = String(i);
      var iconBox = document.createElement("div");
      iconBox.className = "sr-item-icon";
      var icon = document.createElement("i");
      icon.className = "fa-solid fa-file-lines";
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
