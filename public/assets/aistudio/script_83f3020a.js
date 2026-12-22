(function(){
  "use strict";
  var lang = "ar";

  var CATS = {
    campaigns:{ar:"حملات إعلانية", en:"Campaigns"},
    social:{ar:"سوشيال ميديا", en:"Social Media"},
    photo:{ar:"تصوير", en:"Photography"},
    packaging:{ar:"طباعة وتغليف", en:"Printing & Packaging"},
    websites:{ar:"مواقع إلكترونية", en:"Websites"},
    branding:{ar:"براندينج وهوية", en:"Branding & Identity"}
  };

  var WORK = [
    {f:"campaigns-woody.jpg", c:"campaigns", ar:"وودي", en:"Woody"},
    {f:"social-flavor.jpg", c:"social", ar:"فليفر", en:"Flavor"},
    {f:"photo-woody-kitchens.jpg", c:"photo", ar:"مطابخ وودي", en:"Woody Kitchens"},
    {f:"branding-nile-eagle.jpg", c:"branding", ar:"نايل إيجل", en:"Nile Eagle"},
    {f:"social-king-shawerma.jpg", c:"social", ar:"ملك الشاورما", en:"King Shawerma"},
    {f:"packaging-honey.jpg", c:"packaging", ar:"تغليف عسل", en:"Honey Packaging"},
    {f:"website-flavor.jpg", c:"websites", ar:"موقع فليفر", en:"Flavor Website"},
    {f:"social-el-sheby.jpg", c:"social", ar:"الشيبى", en:"El Sheby"},
    {f:"photo-food.jpg", c:"photo", ar:"تصوير أكل", en:"Food Photography"},
    {f:"campaigns-king-shawerma.jpg", c:"campaigns", ar:"ملك الشاورما", en:"King Shawerma"},
    {f:"social-woody.jpg", c:"social", ar:"وودي", en:"Woody"},
    {f:"branding-party.jpg", c:"branding", ar:"بارتي", en:"Party"},
    {f:"packaging-coffee.jpg", c:"packaging", ar:"تغليف قهوة", en:"Coffee Packaging"},
    {f:"social-kababgy.jpg", c:"social", ar:"كبابجي", en:"Kababgy"},
    {f:"photo-flavor.jpg", c:"photo", ar:"فليفر", en:"Flavor"},
    {f:"website-united-egy.jpg", c:"websites", ar:"موقع United EGY", en:"United EGY Website"},
    {f:"campaigns-el-sheby.jpg", c:"campaigns", ar:"الشيبى", en:"El Sheby"},
    {f:"social-ali-elsharkawy.jpg", c:"social", ar:"علي الشرقاوي", en:"Ali El Sharkawy"},
    {f:"packaging-flavor.jpg", c:"packaging", ar:"تغليف فليفر", en:"Flavor Packaging"},
    {f:"branding-aslam.jpg", c:"branding", ar:"أسلم كوزموميديكال", en:"Aslam Cosmomedical"},
    {f:"social-leen.jpg", c:"social", ar:"ستور لين", en:"Store Leen"},
    {f:"photo-desserts.jpg", c:"photo", ar:"تصوير حلويات", en:"Dessert Photography"},
    {f:"website-as-international.jpg", c:"websites", ar:"موقع AS International", en:"AS International Website"},
    {f:"social-energy-sport.jpg", c:"social", ar:"إنرجي سبورت", en:"Energy Sport"},
    {f:"packaging-woody.jpg", c:"packaging", ar:"تغليف وودي", en:"Woody Packaging"},
    {f:"branding-logos.jpg", c:"branding", ar:"تصميمات شعارات", en:"Logo Designs"}
  ];

  var gallery = document.getElementById("gallery");
  var countEl = document.getElementById("galleryCount");
  var currentFilter = "all";
  var visible = [];

  function caption(item){ return item[lang] + " — " + CATS[item.c][lang]; }

  function renderGallery(){
    gallery.innerHTML = "";
    visible = WORK.filter(function(w){ return currentFilter === "all" || w.c === currentFilter; });
    visible.forEach(function(item, i){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "work-card";
      btn.setAttribute("aria-label", caption(item));
      var img = document.createElement("img");
      img.src = "assets/" + item.f;
      img.alt = caption(item);
      img.loading = i < 8 ? "eager" : "lazy";
      var cap = document.createElement("span");
      cap.className = "work-cap";
      var b = document.createElement("b"); b.textContent = item[lang];
      var s = document.createElement("span"); s.textContent = CATS[item.c][lang];
      cap.appendChild(b); cap.appendChild(s);
      btn.appendChild(img); btn.appendChild(cap);
      btn.addEventListener("click", function(){ openLightbox(i); });
      gallery.appendChild(btn);
    });
    countEl.textContent = lang === "ar"
      ? "عرض " + visible.length + " من " + WORK.length + " عمل"
      : "Showing " + visible.length + " of " + WORK.length + " works";
  }

  document.querySelectorAll(".filter").forEach(function(btn){
    btn.addEventListener("click", function(){
      document.querySelectorAll(".filter").forEach(function(b){
        b.classList.remove("active"); b.setAttribute("aria-pressed","false");
      });
      btn.classList.add("active"); btn.setAttribute("aria-pressed","true");
      currentFilter = btn.getAttribute("data-filter");
      renderGallery();
    });
  });

  /* Lightbox */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCaption");
  var lbIndex = 0, lastFocus = null;

  function showLb(){
    var item = visible[lbIndex];
    if(!item) return;
    lbImg.src = "assets/" + item.f;
    lbImg.alt = caption(item);
    lbCap.innerHTML = "";
    lbCap.appendChild(document.createTextNode(item[lang] + " — "));
    var s = document.createElement("span"); s.textContent = CATS[item.c][lang];
    lbCap.appendChild(s);
    var n = document.createElement("span");
    n.textContent = "  (" + (lbIndex + 1) + " / " + visible.length + ")";
    n.style.color = "var(--faint)";
    lbCap.appendChild(n);
  }
  function openLightbox(i){
    lbIndex = i; lastFocus = document.activeElement;
    lb.hidden = false; document.body.style.overflow = "hidden";
    showLb();
    document.getElementById("lbClose").focus();
  }
  function closeLightbox(){
    lb.hidden = true; document.body.style.overflow = "";
    if(lastFocus) lastFocus.focus();
  }
  function step(d){
    lbIndex = (lbIndex + d + visible.length) % visible.length;
    showLb();
  }
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", function(){ step(-1); });
  document.getElementById("lbNext").addEventListener("click", function(){ step(1); });
  lb.addEventListener("click", function(e){ if(e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", function(e){
    if(lb.hidden) return;
    if(e.key === "Escape") closeLightbox();
    if(e.key === "ArrowLeft") step(document.dir === "rtl" ? 1 : -1);
    if(e.key === "ArrowRight") step(document.dir === "rtl" ? -1 : 1);
  });
  var touchX = null;
  lb.addEventListener("touchstart", function(e){ touchX = e.touches[0].clientX; }, {passive:true});
  lb.addEventListener("touchend", function(e){
    if(touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if(Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  }, {passive:true});

  /* Marquee */
  var MARQUEE = {
    ar:["شراء إعلانات","سوشيال ميديا","براندينج","تصوير منتجات","تغليف","مواقع إلكترونية","تشغيل فعاليات","تسويق بالأداء"],
    en:["Media Buying","Social Media","Branding","Product Photography","Packaging","Websites","Event Operations","Performance Marketing"]
  };
  function renderMarquee(){
    var track = document.getElementById("marqueeTrack");
    track.innerHTML = "";
    for(var r = 0; r < 4; r++){
      MARQUEE[lang].forEach(function(t){
        var s = document.createElement("span"); s.textContent = t;
        track.appendChild(s);
      });
    }
  }

  /* Language */
  var TITLES = {
    ar:"إسلام سعيد — Islam Saeid | Media Buyer",
    en:"Islam Saeid — Media Buyer | Senior Social Media Specialist"
  };
  function setLang(next){
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = TITLES[lang];
    document.querySelectorAll("[data-ar]").forEach(function(el){
      el.textContent = el.getAttribute("data-" + lang);
    });
    document.querySelectorAll("[data-alt-ar]").forEach(function(el){
      el.alt = el.getAttribute("data-alt-" + lang);
    });
    document.querySelectorAll("[data-aria-ar]").forEach(function(el){
      el.setAttribute("aria-label", el.getAttribute("data-aria-" + lang));
    });
    document.getElementById("langLabel").textContent = lang === "ar" ? "English" : "العربية";
    document.getElementById("langToggle").setAttribute("aria-label",
      lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    renderGallery();
    renderMarquee();
    if(!lb.hidden) showLb();
  }
  document.getElementById("langToggle").addEventListener("click", function(){
    setLang(lang === "ar" ? "en" : "ar");
  });

  /* Mobile menu */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");
  burger.addEventListener("click", function(){
    var open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  menu.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click", function(){
      menu.classList.remove("open");
      burger.setAttribute("aria-expanded","false");
    });
  });

  /* Reveal */
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, {threshold:.12});
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  }

  renderGallery();
  renderMarquee();
})();
