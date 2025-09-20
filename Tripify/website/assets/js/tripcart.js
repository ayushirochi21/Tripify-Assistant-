// Tripify-AI Trip Cart - stores transport recommendations user adds to their trip
(function(){
  const KEY = 'tripify_trip_cart_v1';

  function load(){
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(_) { return []; }
  }
  function save(items){ localStorage.setItem(KEY, JSON.stringify(items)); }
  function uid(){ return 'tc_' + Math.random().toString(36).slice(2,10); }

  function list(){ return load(); }
  function add(item){
    const items = load();
    const rec = { id: uid(), ...item, addedAt: Date.now() };
    items.push(rec);
    save(items);
    broadcast();
    return rec;
  }
  function remove(id){
    const items = load().filter(i => i.id !== id);
    save(items);
    broadcast();
  }
  function clear(){ save([]); broadcast(); }

  function broadcast(){
    document.dispatchEvent(new CustomEvent('tripcart:changed', { detail: { items: load() } }));
  }

  // Public API
  window.TripCart = { list, add, remove, clear };
})();
