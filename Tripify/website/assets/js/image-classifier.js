// Image Classification widget using Gemini 1.5 Flash
(function(){
  let camStream = null;

  async function fileToBase64(file){
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function getApiKey(){
    // Prefer global config, fallback to localStorage
    if (window.GEMINI_API_KEY && window.GEMINI_API_KEY.trim()) return window.GEMINI_API_KEY.trim();
    try { return (localStorage.getItem('gemini_api_key')||'').trim(); } catch(_) { return ''; }
  }

  async function startCamera(){
    const wrap = document.getElementById('imgCamWrap');
    const video = document.getElementById('imgCamVideo');
    if (!wrap || !video) return;
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      video.srcObject = camStream;
      wrap.style.display = 'block';
    } catch(err){
      console.error('Camera error:', err);
      alert('Unable to open camera: ' + (err.message||''));
    }
  }

  function stopCamera(){
    const wrap = document.getElementById('imgCamWrap');
    if (camStream){
      camStream.getTracks().forEach(t => t.stop());
      camStream = null;
    }
    if (wrap) wrap.style.display = 'none';
  }

  async function captureFromVideo(){
    const video = document.getElementById('imgCamVideo');
    const preview = document.getElementById('imgClassPreview');
    const input = document.getElementById('imgClassInput');
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.9));
    const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
    // Put into file input via DataTransfer
    const dt = new DataTransfer();
    dt.items.add(file);
    if (input) input.files = dt.files;
    const url = URL.createObjectURL(file);
    if (preview) preview.innerHTML = `<img src="${url}" alt="preview" style="max-width:100%; max-height:220px; border-radius:12px; box-shadow: var(--shadow-md);"/>`;
    stopCamera();
  }

  async function classify(){
    const key = getApiKey();
    const input = document.getElementById('imgClassInput');
    const result = document.getElementById('imgClassResult');
    const btn = document.getElementById('imgClassBtn');
    if (!result) return;

    result.innerHTML = '';

    if (!key){
      result.innerHTML = '<div style="color:#ef4444;">Gemini API key not configured. Set it in assets/js/config.js</div>';
      return;
    }
    const file = input?.files?.[0];
    if (!file){ result.textContent = 'Please choose an image first.'; return; }

    btn && (btn.disabled = true);
    try {
      const b64 = await fileToBase64(file);
      const prompt = document.getElementById('imgClassPrompt')?.value || 'Classify the main subject and describe notable landmarks, objects, or scenes. Return a short title and bullet points.';
      const payload = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              { inline_data: { mime_type: file.type || 'image/jpeg', data: b64 } }
            ]
          }
        ]
      };
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${encodeURIComponent(key)}`,{
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('HTTP '+res.status);
      const data = await res.json();
      let text = (data?.candidates?.[0]?.content?.parts||[]).map(p=>p.text).join('') || 'No description returned.';
      // basic markdown: bold **text**
      text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1<\/strong>');
      result.innerHTML = `<div class="card" style="background:#fff; color:#111827; line-height:1.6;">${text.replace(/\n/g,'<br/>')}</div>`;
    } catch(err){
      console.error(err);
      result.innerHTML = `<div style="color:#ef4444;">Failed to classify image. ${err.message||''}</div>`;
    } finally {
      btn && (btn.disabled = false);
    }
  }

  function bind(){
    const input = document.getElementById('imgClassInput');
    const preview = document.getElementById('imgClassPreview');
    const btn = document.getElementById('imgClassBtn');
    const camBtn = document.getElementById('imgCamBtn');
    const camCap = document.getElementById('imgCamCapture');
    const camClose = document.getElementById('imgCamClose');
    if (input){
      input.addEventListener('change', ()=>{
        const f = input.files?.[0];
        if (!f){ preview.innerHTML = '<div style="color:var(--text-secondary);">No image selected.</div>'; return; }
        const url = URL.createObjectURL(f);
        preview.innerHTML = `<img src="${url}" alt="preview" style="max-width:100%; max-height:220px; border-radius:12px; box-shadow: var(--shadow-md);"/>`;
      });
    }
    if (btn) btn.addEventListener('click', classify);
    if (camBtn) camBtn.addEventListener('click', startCamera);
    if (camCap) camCap.addEventListener('click', captureFromVideo);
    if (camClose) camClose.addEventListener('click', stopCamera);

    // Stop camera when navigating away or hiding
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); });
  }

  document.addEventListener('DOMContentLoaded', bind);
})();
