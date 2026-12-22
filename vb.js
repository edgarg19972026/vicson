/* VICSON · conexión con Supabase (reemplaza la base de datos de Claude).
   No hace falta editar este archivo: la URL y la llave van en config.js. */
(function () {
  'use strict';
  var C = window.VICSON_CONFIG || {};
  var BUCKET = 'soportes';
  if (!window.supabase || !C.url || !C.anonKey || /PEGA_AQUI/.test(C.url + C.anonKey)) {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.insertAdjacentHTML('afterbegin', '<div style="padding:24px;font:16px system-ui;background:#fff3f6;color:#8a0f3c">Falta configurar <b>config.js</b> con la URL y la llave pública (anon) de Supabase.</div>');
    });
    window.claude = { use: async function () { return null; } };
    return;
  }
  var sb = window.supabase.createClient(C.url, C.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  /* ---------- inicio de sesión ---------- */
  var css = '#vbLogin{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:#13233f;padding:20px;font-family:Inter,system-ui,sans-serif}' +
    '#vbLogin form{background:#fff;color:#111a2c;border-radius:16px;border-top:3px solid #a8844c;padding:26px 22px;width:min(380px,100%);display:grid;gap:12px;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#vbLogin h1{margin:0 0 4px;font:800 24px Manrope,system-ui,sans-serif;letter-spacing:.06em}#vbLogin p{margin:0;color:#5c6779;font-size:14px}' +
    '#vbLogin label{font-size:13px;font-weight:600;color:#3c4658}#vbLogin input{width:100%;font-size:16px;padding:12px;border:1px solid #dfe3ea;border-radius:10px;background:#f3f4f7;color:#111a2c;box-sizing:border-box}' +
    '#vbLogin button{font:600 16px Inter,system-ui,sans-serif;padding:13px;border:0;border-radius:12px;background:#13233f;color:#fff;cursor:pointer}#vbLogin button[disabled]{opacity:.6}' +
    '#vbLogin .lk{background:none;color:#13233f;padding:4px;font-size:14px;text-decoration:underline}#vbLogin .er{color:#b3263e;font-size:14px;min-height:1em}' +
    '#vbSalir{margin-left:8px;font:600 13px Inter,system-ui,sans-serif;padding:6px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:transparent;color:inherit;cursor:pointer;white-space:nowrap}';
  function addCss() { if (!document.getElementById('vbCss')) { var st = document.createElement('style'); st.id = 'vbCss'; st.textContent = css; document.head.appendChild(st); } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function pantalla(html, onSubmit) {
    addCss();
    var d = document.getElementById('vbLogin');
    if (!d) { d = document.createElement('div'); d.id = 'vbLogin'; document.body.appendChild(d); }
    d.innerHTML = html;
    var f = d.querySelector('form');
    f.addEventListener('submit', function (e) { e.preventDefault(); onSubmit(f); });
    var i = f.querySelector('input'); if (i) setTimeout(function () { i.focus(); }, 50);
    return f;
  }
  function quitarPantalla() { var d = document.getElementById('vbLogin'); if (d) d.remove(); }

  function login() {
    return new Promise(function (ok) {
      function form() {
        pantalla('<form novalidate><h1>VICSON</h1><p>Libro de la copropiedad</p>' +
          '<label for="vbE">Correo</label><input id="vbE" type="email" autocomplete="username" required>' +
          '<label for="vbP">Contraseña</label><input id="vbP" type="password" autocomplete="current-password" required>' +
          '<div class="er" id="vbErr"></div><button id="vbGo">Entrar</button><button type="button" class="lk" id="vbOlv">Olvidé mi contraseña</button></form>',
          async function (f) {
            var b = f.querySelector('#vbGo'), er = f.querySelector('#vbErr');
            var email = f.querySelector('#vbE').value.trim(), pw = f.querySelector('#vbP').value;
            if (!email || !pw) { er.textContent = 'Escribe tu correo y tu contraseña.'; return; }
            b.disabled = true; b.textContent = 'Entrando…'; er.textContent = '';
            var r = await sb.auth.signInWithPassword({ email: email, password: pw });
            if (r.error) { b.disabled = false; b.textContent = 'Entrar'; er.textContent = /invalid/i.test(r.error.message) ? 'Correo o contraseña incorrectos.' : r.error.message; return; }
            quitarPantalla(); ok(r.data.session);
          });
        document.getElementById('vbOlv').onclick = async function () {
          var email = document.getElementById('vbE').value.trim(), er = document.getElementById('vbErr');
          if (!email) { er.textContent = 'Escribe primero tu correo.'; return; }
          var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
          er.style.color = r.error ? '' : '#0b8a6b';
          er.textContent = r.error ? r.error.message : 'Te enviamos un correo para cambiar la contraseña.';
        };
      }
      form();
    });
  }

  function nuevaClave() {
    return new Promise(function (ok) {
      pantalla('<form novalidate><h1>Nueva contraseña</h1><p>Escribe tu nueva contraseña (mínimo 8 caracteres).</p>' +
        '<label for="vbN">Nueva contraseña</label><input id="vbN" type="password" autocomplete="new-password">' +
        '<div class="er" id="vbErr"></div><button id="vbGo">Guardar</button></form>',
        async function (f) {
          var v = f.querySelector('#vbN').value, er = f.querySelector('#vbErr'), b = f.querySelector('#vbGo');
          if (v.length < 8) { er.textContent = 'Debe tener al menos 8 caracteres.'; return; }
          b.disabled = true;
          var r = await sb.auth.updateUser({ password: v });
          if (r.error) { b.disabled = false; er.textContent = r.error.message; return; }
          quitarPantalla(); ok();
        });
    });
  }

  var recuperando = /type=recovery/.test(location.hash + location.search);
  sb.auth.onAuthStateChange(function (ev) {
    if (ev === 'PASSWORD_RECOVERY') recuperando = true;
    if (ev === 'SIGNED_OUT') location.reload();
  });

  var perfilP = null;
  function perfil() {
    if (perfilP) return perfilP;
    perfilP = (async function () {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) s = await login();
      if (recuperando) { await nuevaClave(); recuperando = false; history.replaceState(null, '', location.pathname); }
      var r = await sb.from('perfiles').select('rol,nombre').eq('user_id', s.user.id).maybeSingle();
      if (r.error) throw r.error;
      if (!r.data) {
        pantalla('<form><h1>Sin acceso</h1><p>Tu usuario (' + esc(s.user.email) + ') todavía no tiene permiso en VICSON. Pídele al contador que te lo asigne.</p><button>Salir</button></form>', function () { sb.auth.signOut(); });
        throw new Error('sin perfil');
      }
      botonSalir(r.data.nombre || s.user.email);
      return r.data;
    })();
    return perfilP;
  }
  function botonSalir(nombre) {
    addCss();
    var top = document.querySelector('.topin');
    if (!top || document.getElementById('vbSalir')) return;
    var b = document.createElement('button');
    b.id = 'vbSalir'; b.type = 'button'; b.textContent = 'Salir'; b.title = 'Cerrar la sesión de ' + nombre;
    b.onclick = function () { if (b.dataset.sure) sb.auth.signOut(); else { b.dataset.sure = 1; b.textContent = '¿Salir?'; setTimeout(function () { delete b.dataset.sure; b.textContent = 'Salir'; }, 3000); } };
    top.appendChild(b);
  }

  /* ---------- datos en vivo (tabla docs) ---------- */
  var cols = {}; // col -> {rows: Map(id -> data), subs: Set(fn), carga: Promise}
  function estado(col) { return cols[col] || (cols[col] = { rows: new Map(), subs: new Set(), carga: null }); }
  function emitir(col) { var st = cols[col]; if (st) st.subs.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }

  async function cargar(col) {
    var st = estado(col), rows = new Map(), desde = 0, paso = 1000;
    for (;;) {
      var r = await sb.from('docs').select('id,data').eq('col', col).order('id').range(desde, desde + paso - 1);
      if (r.error) throw r.error;
      r.data.forEach(function (x) { rows.set(x.id, x.data); });
      if (r.data.length < paso) break;
      desde += paso;
    }
    st.rows = rows; emitir(col);
  }
  function asegurar(col) { var st = estado(col); if (!st.carga) st.carga = cargar(col); return st.carga; }
  function recargarTodo() { Object.keys(cols).forEach(function (c) { cols[c].carga = cargar(c).catch(function (e) { console.error(e); }); }); }

  var canal = null, conectadoAntes = false;
  function escuchar() {
    if (canal) return;
    canal = sb.channel('vicson-docs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, function (p) {
        var r = (p.new && p.new.col) ? p.new : p.old; if (!r || !cols[r.col]) return;
        if (p.eventType === 'DELETE') cols[r.col].rows.delete(r.id); else cols[r.col].rows.set(r.id, p.new.data);
        emitir(r.col);
      })
      .subscribe(function (status) {
        if (status === 'SUBSCRIBED') { if (conectadoAntes) recargarTodo(); conectadoAntes = true; }
      });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Object.keys(cols).length) recargarTodo(); });

  function snapCol(col) {
    var docs = []; estado(col).rows.forEach(function (d, id) { docs.push({ id: id, data: function () { return d; } }); });
    return { docs: docs, empty: !docs.length, size: docs.length, metadata: { fromCache: false } };
  }
  function partir(path) { var i = path.indexOf('/'); return [path.slice(0, i), path.slice(i + 1)]; }

  async function guardar(col, id, data) {
    await perfil();
    var r = await sb.from('docs').upsert({ col: col, id: id, data: data }, { onConflict: 'col,id' });
    if (r.error) throw traducir(r.error);
    if (cols[col]) { cols[col].rows.set(id, data); emitir(col); }
  }
  function traducir(e) {
    var m = e.message || String(e);
    if (/row-level security|permission denied|42501/i.test(m + (e.code || ''))) m = 'no tienes permiso para guardar esto';
    var er = new Error(m); er.code = e.code; return er;
  }

  var db = {
    collection: function (col) {
      return {
        onSnapshot: function (cb, onErr) {
          var st = estado(col), fn = function () { cb(snapCol(col)); };
          st.subs.add(fn); escuchar();
          asegurar(col).then(function () { if (st.subs.has(fn)) fn(); }, function (e) { if (onErr) onErr(e); });
          return function () { st.subs.delete(fn); };
        },
        doc: function (id) { return db.doc(col + '/' + id); }
      };
    },
    doc: function (path) {
      var p = partir(path), col = p[0], id = p[1];
      return {
        onSnapshot: function (cb, onErr) {
          var st = estado(col), fn = function () { var d = st.rows.get(id); cb({ id: id, exists: d !== undefined, data: function () { return d; } }); };
          st.subs.add(fn); escuchar();
          asegurar(col).then(function () { if (st.subs.has(fn)) fn(); }, function (e) { if (onErr) onErr(e); });
          return function () { st.subs.delete(fn); };
        },
        get: async function () { await asegurar(col); var d = estado(col).rows.get(id); return { id: id, exists: d !== undefined, data: function () { return d; } }; },
        set: function (data) { return guardar(col, id, data); },
        update: async function (data) { await asegurar(col); var cur = estado(col).rows.get(id); if (cur === undefined) throw new Error('no existe'); return guardar(col, id, Object.assign({}, cur, data)); },
        delete: async function () {
          await perfil();
          var r = await sb.from('docs').delete().eq('col', col).eq('id', id);
          if (r.error) throw traducir(r.error);
          if (cols[col]) { cols[col].rows.delete(id); emitir(col); }
        }
      };
    },
    crear: async function (col, id, data) {
      await perfil();
      var r = await sb.from('docs').upsert({ col: col, id: id, data: data }, { onConflict: 'col,id', ignoreDuplicates: true });
      if (r.error) throw traducir(r.error);
      if (cols[col] && !cols[col].rows.has(id)) { cols[col].rows.set(id, data); emitir(col); }
    },
    bulkSet: async function (rows) {
      await perfil();
      for (var i = 0; i < rows.length; i += 200) {
        var part = rows.slice(i, i + 200).map(function (x) { return { col: x[0], id: x[1], data: x[2] }; });
        var r = await sb.from('docs').upsert(part, { onConflict: 'col,id' });
        if (r.error) throw traducir(r.error);
      }
    },
    recargar: recargarTodo
  };

  /* ---------- soportes (Storage) ---------- */
  function nuevoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  var assets = {
    upload: async function (file) {
      var id = nuevoId(), r = await sb.storage.from(BUCKET).upload(id, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      if (r.error) throw traducir(r.error);
      return { id: id, url: '', sizeBytes: file.size, contentType: file.type || '' };
    },
    uploadAs: async function (id, blob) {
      var r = await sb.storage.from(BUCKET).upload(id, blob, { contentType: blob.type || 'application/octet-stream', upsert: true });
      if (r.error) throw traducir(r.error);
      return { id: id };
    }
  };

  /* ---------- descargas ---------- */
  var MIME = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', zip: 'application/zip', json: 'application/json', csv: 'text/csv' };
  var downloads = {
    save: async function (o) {
      var ext = (o.filename.split('.').pop() || '').toLowerCase();
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: MIME[ext] || 'application/octet-stream' });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = o.filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      return {};
    }
  };

  /* ---------- notificaciones al celular ---------- */
  var VAPID = 'BG_tsYV943UFhsn39j1N_Jmv3fZOaXfzjPSmMVHVUO3RD8jqEjiiySZED9NrIVSvJWGDEp1gjg4lzm4SqKeugUg';
  var swReg = null;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(function (r) { swReg = r; }).catch(function (e) { console.warn('sw', e); });
  function b64u(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  var esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  async function registro() { if (swReg) return swReg; return navigator.serviceWorker.ready; }
  async function hashId(t) { var h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))); return Array.from(h.slice(0, 16)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  var push = {
    estado: async function () {
      if (!('serviceWorker' in navigator) || !('Notification' in window) || !('PushManager' in window)) return esIOS && !instalada ? 'instalar' : 'no';
      if (Notification.permission === 'denied') return 'bloqueado';
      try { var r = await registro(), s = await r.pushManager.getSubscription(); if (s && Notification.permission === 'granted') { var id = await hashId(s.endpoint), q = await sb.from('docs').select('id').eq('col', 'push').eq('id', id).maybeSingle(); return q.data ? 'activo' : 'inactivo'; } } catch (e) {}
      return 'inactivo';
    },
    activar: async function () {
      var p = await perfil();
      var per = await Notification.requestPermission();
      if (per !== 'granted') throw new Error('no diste permiso para las notificaciones');
      var r = await registro(), s = await r.pushManager.getSubscription();
      if (!s) s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
      var id = await hashId(s.endpoint), u = (await sb.auth.getUser()).data.user;
      await guardar('push', id, { sub: s.toJSON(), rol: p.rol, nombre: p.nombre || '', user: u.id, equipo: navigator.userAgent.slice(0, 120), creado: new Date().toISOString() });
      await r.showNotification('VICSON', { body: 'Listo, aquí te avisaremos de los pagos y soportes pendientes.', icon: 'icon-192.png', tag: 'vicson-ok' });
      return 'activo';
    },
    desactivar: async function () {
      var r = await registro(), s = await r.pushManager.getSubscription(); if (!s) return;
      var id = await hashId(s.endpoint); await s.unsubscribe();
      await sb.from('docs').delete().eq('col', 'push').eq('id', id); if (cols.push) { cols.push.rows.delete(id); emitir('push'); }
    },
    ios: esIOS
  };

  /* ---------- lo que usa el programa ---------- */
  window.VB = {
    supabase: sb,
    bytes: async function (id) {
      var r = await sb.storage.from(BUCKET).download(id);
      if (r.error) throw traducir(r.error);
      return new Uint8Array(await r.data.arrayBuffer());
    },
    open: async function (id) {
      var w = window.open('', '_blank');
      var r = await sb.storage.from(BUCKET).createSignedUrl(id, 600);
      if (r.error) { if (w) w.close(); alert('No se pudo abrir el soporte: ' + r.error.message); return; }
      if (w) w.location = r.data.signedUrl; else location.href = r.data.signedUrl;
    },
    salir: function () { sb.auth.signOut(); },
    push: push
  };

  window.claude = {
    use: async function (name) {
      try {
        var p = await perfil();
        if (name === 'db') return db;
        if (name === 'user') return { canEdit: async function () { return p.rol === 'admin'; }, isOwner: async function () { return p.rol === 'admin'; }, rol: p.rol };
        if (name === 'assets') return assets;
        if (name === 'downloads') return downloads;
        return null;
      } catch (e) { console.error(e); return null; }
    }
  };
})();
