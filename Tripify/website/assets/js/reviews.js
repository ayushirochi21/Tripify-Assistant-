// Traveler Reviews module for Tripify-AI (Home page)
(function(){
  const LS_KEY = 'tripify_reviews';

  function getUser(){
    try { return JSON.parse(localStorage.getItem('tripify_user')||'null'); } catch(_) { return null; }
  }

  function loadReviews(){
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch(_) {}
    // Seed with a few demo reviews
    const seed = [
      { id: uid(), name: 'Ananya', city: 'Jaipur', rating: 5, comment: 'Loved the forts and food! Felt safe in tourist areas. Visit Amer Fort early morning.', date: Date.now()-1000*60*60*24*10 },
      { id: uid(), name: 'Rahul', city: 'Goa', rating: 4, comment: 'Great beaches. Avoid peak holiday weekends if you want peace.', date: Date.now()-1000*60*60*24*20 },
      { id: uid(), name: 'Priya', city: 'Kerala', rating: 5, comment: 'Houseboat in Alleppey was magical. Monsoon views are stunning.', date: Date.now()-1000*60*60*24*35 },
      { id: uid(), name: 'Aman', city: 'Delhi', rating: 3, comment: 'Historical places are amazing. Use metro and beware of touts.', date: Date.now()-1000*60*60*24*50 }
    ];
    saveReviews(seed);
    return seed;
  }

  function saveReviews(list){
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }

  function uid(){ return 'r_'+Math.random().toString(36).slice(2,10); }

  function starHTML(n){
    const full = '★'.repeat(n);
    const empty = '☆'.repeat(5-n);
    return `<span style="color:#f59e0b; font-size:1.1rem; letter-spacing:1px;">${full}${empty}</span>`;
  }

  function render(reviews, cityFilter=''){
    const listEl = document.getElementById('reviewsList');
    const sumEl = document.getElementById('reviewsSummary');
    if (!listEl || !sumEl) return;
    listEl.innerHTML='';

    let data = reviews.slice().sort((a,b)=>b.date-a.date);
    if (cityFilter) {
      const lc = cityFilter.trim().toLowerCase();
      data = data.filter(r => r.city && r.city.toLowerCase().includes(lc));
    }

    if (!data.length){
      listEl.innerHTML = `<div style="color:var(--text-secondary);">No reviews yet${cityFilter?` for ${escapeHTML(cityFilter)}`:''}. Be the first to write one!</div>`;
      sumEl.textContent = '';
      return;
    }

    const avg = (data.reduce((s,r)=>s+(r.rating||0),0)/data.length).toFixed(1);
    sumEl.innerHTML = `${starHTML(Math.round(avg))} <strong style="color:var(--text-primary);">${avg}/5</strong> · ${data.length} reviews${cityFilter?` · filtered by "${escapeHTML(cityFilter)}"`:''}`;

    data.forEach(r => {
      const d = new Date(r.date||Date.now());
      const item = document.createElement('div');
      item.className = 'card';
      item.style.padding = '14px 16px';
      item.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="font-weight:600; color:var(--text-primary);">${escapeHTML(r.name||'Traveler')}</div>
          <div>${starHTML(r.rating||0)}</div>
        </div>
        <div style="margin-top:6px; color:var(--text-secondary);">
          <span style="font-weight:600; color:var(--primary-color);">${escapeHTML(r.city||'')}</span>
          · <span>${d.toLocaleDateString()}</span>
        </div>
        <div style="margin-top:8px; color:var(--text-primary); line-height:1.5;">${escapeHTML(r.comment||'')}</div>
      `;
      listEl.appendChild(item);
    });
  }

  function escapeHTML(s){
    return (s||'').replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  }

  function bind(){
    const reviews = loadReviews();
    const nameEl = document.querySelector('#reviewForm [name="name"]');
    const cityEl = document.querySelector('#reviewForm [name="city"]');
    const ratingEl = document.getElementById('revRating');
    const commentEl = document.querySelector('#reviewForm [name="comment"]');
    const filterEl = document.getElementById('revCityFilter');

    // Prefill name from auth
    const user = getUser();
    if (user && nameEl && !nameEl.value) nameEl.value = user.name || user.email?.split('@')[0] || '';

    // Stars
    const starsWrap = document.getElementById('revStars');
    if (starsWrap){
      starsWrap.querySelectorAll('.star-btn').forEach(btn => {
        btn.addEventListener('click', ()=>{
          const v = parseInt(btn.dataset.val,10)||0;
          ratingEl.value = v;
          // visual feedback
          starsWrap.querySelectorAll('.star-btn').forEach((b,i)=>{
            b.style.transform = i < v ? 'scale(1.05)' : 'scale(1.0)';
            b.style.filter = i < v ? 'drop-shadow(0 0 2px rgba(245,158,11,0.6))' : 'none';
          });
        });
      });
    }

    // Submit
    const form = document.getElementById('reviewForm');
    if (form){
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const name = (nameEl?.value||'').trim();
        const city = (cityEl?.value||'').trim();
        const rating = parseInt(ratingEl?.value||'0',10);
        const comment = (commentEl?.value||'').trim();
        if (!city){ alert('Please enter city'); return; }
        if (!rating || rating < 1){ alert('Please select rating'); return; }
        if (!comment){ alert('Please write a short comment'); return; }
        const rec = { id: uid(), name, city, rating, comment, date: Date.now() };
        const list = loadReviews();
        list.push(rec);
        saveReviews(list);
        form.reset();
        document.getElementById('revRating').value = '0';
        // Re-render respecting current filter
        render(loadReviews(), filterEl?.value||'');
        if (window.tripifyApp) window.tripifyApp.showNotification('Review submitted. Thank you!','info');
      });
    }

    // Clear
    const clearBtn = document.getElementById('revClear');
    if (clearBtn) clearBtn.addEventListener('click', ()=>{
      const f = document.getElementById('reviewForm');
      if (f) f.reset();
      document.getElementById('revRating').value = '0';
    });

    // Filter
    const filterBtn = document.getElementById('revFilterBtn');
    if (filterBtn) filterBtn.addEventListener('click', ()=>{
      render(loadReviews(), filterEl?.value||'');
    });

    // Initial render
    render(reviews);
  }

  document.addEventListener('DOMContentLoaded', bind);
})();
