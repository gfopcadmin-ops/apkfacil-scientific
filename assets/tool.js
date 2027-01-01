(function(){
  const L = CFG.labels || {};
  const m = boot();
  if(!$('#sciStyle')){
    const st = document.createElement('style'); st.id = 'sciStyle';
    st.textContent = [
      '.sci-disp{background:#0f172a;color:#fff;border-radius:16px;padding:14px 14px 12px;direction:ltr;text-align:right;min-height:112px;display:flex;flex-direction:column;justify-content:flex-end}',
      '.sci-expr{font-size:19px;line-height:1.35;color:#cbd5e1;word-break:break-all;min-height:26px;font-family:ui-monospace,Menlo,Consolas,monospace}',
      '.sci-res{font-size:34px;font-weight:800;line-height:1.2;letter-spacing:-.5px;word-break:break-all;margin-top:4px}',
      '.sci-res.err{font-size:15px;color:#fca5a5;font-weight:600;letter-spacing:0}',
      '.sci-hist{font-size:12.5px;color:#667085;margin-top:8px;min-height:18px;word-break:break-all}',
      '.sci-pad{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;direction:ltr}',
      '.sci-pad button{border:0;border-radius:12px;min-height:46px;font-size:17px;font-weight:700;font-family:inherit;cursor:pointer;background:#fff;border:1px solid #e4e7ec;color:#101828;padding:4px 2px;line-height:1.1}',
      '.sci-pad button.fn{background:#eef2f7;font-size:13.5px;color:#344054}',
      '.sci-pad button.op{background:var(--soft);color:var(--p);font-weight:800}',
      '.sci-pad button.eq{background:linear-gradient(135deg,var(--p),var(--p2));color:#fff;border:0;font-size:20px}',
      '.sci-pad button.angle{font-size:12.5px;background:#fff7e6;color:#b54708;border-color:#fedf89;font-weight:800}',
      '.sci-pad button:active{transform:scale(.96)}',
      '.sci-pad button.del{background:#eef2f7;font-size:15px}'
    ].join('\n');
    document.head.appendChild(st);
  }
  m.innerHTML = `<div class="card">
    <div class="sci-disp"><div class="sci-expr" id="expr">0</div><div class="sci-res" id="res">= 0</div></div>
    <div class="sci-hist" id="hist"></div>
    <div class="hint" style="margin:8px 0 0">${esc(L.hint||'')}</div>
  </div>
  <div class="card" style="padding:12px">
    <div class="sci-pad" id="pad">
      <button class="angle" data-k="angle" id="angle">DEG</button>
      <button class="fn" data-k="(">(</button>
      <button class="fn" data-k=")">)</button>
      <button class="del" data-k="back">⌫</button>
      <button class="del" data-k="ac">AC</button>
      <button class="fn" data-k="sin(">sin</button>
      <button class="fn" data-k="cos(">cos</button>
      <button class="fn" data-k="tan(">tan</button>
      <button class="fn" data-k="ln(">ln</button>
      <button class="fn" data-k="log(">log</button>
      <button class="fn" data-k="√(">√</button>
      <button class="fn" data-k="²">x²</button>
      <button class="fn" data-k="^">xʸ</button>
      <button class="fn" data-k="!">n!</button>
      <button class="fn" data-k="1÷(">1/x</button>
      <button class="op num" data-k="7">7</button>
      <button class="op num" data-k="8">8</button>
      <button class="op num" data-k="9">9</button>
      <button class="op" data-k="÷">÷</button>
      <button class="fn" data-k="π">π</button>
      <button class="op num" data-k="4">4</button>
      <button class="op num" data-k="5">5</button>
      <button class="op num" data-k="6">6</button>
      <button class="op" data-k="×">×</button>
      <button class="fn" data-k="e">e</button>
      <button class="op num" data-k="1">1</button>
      <button class="op num" data-k="2">2</button>
      <button class="op num" data-k="3">3</button>
      <button class="op" data-k="−">−</button>
      <button class="fn" data-k="%">%</button>
      <button class="num" data-k="0">0</button>
      <button class="num" data-k=".">.</button>
      <button class="fn" data-k="neg">±</button>
      <button class="op" data-k="+">+</button>
      <button class="eq" data-k="=">=</button>
    </div>
  </div>`;
  let expr = '';
  let ans = 0;
  let angle = 'DEG';
  let hist = [];
  const D = CFG.demo || {};
  const FUNCS = { sin: 1, cos: 1, tan: 1, ln: 1, log: 1, sqrt: 1 };

  function tokenize(s){
    const out = []; let i = 0;
    while(i < s.length){
      const c = s[i];
      if(c === ' ' || c === '\u00a0'){ i++; continue; }
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw new Error(L.errSyntax||'Syntax'); out.push({t:'num', v:parseFloat(t)}); i = j; continue; }
      if(/[A-Za-z]/.test(c)){ let j = i; while(j < s.length && /[A-Za-z]/.test(s[j])) j++; const w = s.slice(i, j); const lw = w.toLowerCase();
        if(lw === 'ans'){ out.push({t:'ans'}); } else if(lw === 'pi'){ out.push({t:'num', v:Math.PI}); } else if(lw === 'e'){ out.push({t:'num', v:Math.E}); } else if(FUNCS[lw]){ out.push({t:'func', v:lw}); } else throw new Error(L.errSyntax||'Syntax'); i = j; continue; }
      if(c === '√'){ out.push({t:'func', v:'sqrt'}); i++; continue; }
      if(c === 'π'){ out.push({t:'num', v:Math.PI}); i++; continue; }
      if(c === '×' || c === '*'){ out.push({t:'op', v:'*'}); i++; continue; }
      if(c === '÷' || c === '/'){ out.push({t:'op', v:'/'}); i++; continue; }
      if(c === '−' || c === '-'){ out.push({t:'op', v:'-'}); i++; continue; }
      if(c === '('){ out.push({t:'lp', v:'('}); i++; continue; }
      if(c === ')'){ out.push({t:'rp', v:')'}); i++; continue; }
      if('+^!²%'.indexOf(c) >= 0){ out.push({t: (c === '!' || c === '²' || c === '%') ? 'post' : 'op', v: c}); i++; continue; }
      throw new Error(L.errSyntax||'Syntax');
    }
    return out;
  }
  function factorial(n){ if(n < 0 || Math.floor(n) !== n || n > 170) throw new Error(L.errMath||'Math'); let r = 1; for(let k = 2; k <= n; k++) r *= k; return r; }
  function evaluate(src){
    const tk = tokenize(src); let p = 0;
    function peek(){ return tk[p]; }
    function take(){ return tk[p++]; }
    function parseExpr(){
      let v = parseTerm();
      while(peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')){
        const o = take().v; const r = parseTerm(); v = o === '+' ? v + r : v - r;
      }
      return v;
    }
    function parseTerm(){
      let v = parseUnary();
      while(peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')){
        const o = take().v; const r = parseUnary();
        if(o === '/'){ if(r === 0) throw new Error(L.errMath||'Math'); v = v / r; } else v = v * r;
      }
      return v;
    }
    function parseUnary(){
      if(peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')){
        const o = take().v; const v = parseUnary(); return o === '-' ? -v : v;
      }
      return parsePower();
    }
    function parsePower(){
      const base = parsePostfix();
      if(peek() && peek().t === 'op' && peek().v === '^'){ take(); const ex = parseUnary(); const r = Math.pow(base, ex); if(!isFinite(r)) throw new Error(L.errMath||'Math'); return r; }
      return base;
    }
    function parsePostfix(){
      let v = parsePrimary();
      while(peek() && peek().t === 'post'){
        const o = take().v;
        if(o === '!') v = factorial(v);
        else if(o === '²') v = v * v;
        else if(o === '%') v = v / 100;
        else throw new Error(L.errSyntax||'Syntax');
      }
      return v;
    }
    function parsePrimary(){
      const t = take();
      if(!t) throw new Error(L.errSyntax||'Syntax');
      if(t.t === 'num') return t.v;
      if(t.t === 'ans') return ans;
      if(t.t === 'lp'){
        const v = parseExpr();
        const nx = take();
        if(!nx || nx.t !== 'rp') throw new Error(L.errSyntax||'Syntax');
        return v;
      }
      if(t.t === 'func'){
        const nx = take();
        if(!nx || nx.t !== 'lp') throw new Error(L.errSyntax||'Syntax');
        const x = parseExpr();
        const cl = take();
        if(!cl || cl.t !== 'rp') throw new Error(L.errSyntax||'Syntax');
        if(t.v === 'sin') return Math.sin(angle === 'DEG' ? x * Math.PI / 180 : x);
        if(t.v === 'cos') return Math.cos(angle === 'DEG' ? x * Math.PI / 180 : x);
        if(t.v === 'tan'){
          if(angle === 'DEG'){ const m = ((x % 180) + 180) % 180; if(Math.abs(m - 90) < 1e-9) throw new Error(L.errMath||'Math'); }
          const r = Math.tan(angle === 'DEG' ? x * Math.PI / 180 : x); if(!isFinite(r)) throw new Error(L.errMath||'Math'); return r;
        }
        if(t.v === 'ln'){ if(x <= 0) throw new Error(L.errMath||'Math'); return Math.log(x); }
        if(t.v === 'log'){ if(x <= 0) throw new Error(L.errMath||'Math'); return Math.log10(x); }
        if(t.v === 'sqrt'){ if(x < 0) throw new Error(L.errMath||'Math'); return Math.sqrt(x); }
      }
      throw new Error(L.errSyntax||'Syntax');
    }
    const val = parseExpr();
    if(p !== tk.length) throw new Error(L.errSyntax||'Syntax');
    if(typeof val !== 'number' || isNaN(val) || !isFinite(val)) throw new Error(L.errMath||'Math');
    return val;
  }
  function fmt(v){
    const r = Number(v.toPrecision(12));
    if(Object.is(r, -0)) return '0';
    try{ return r.toLocaleString(CFG.locale || 'en-US', {maximumFractionDigits: 8}); }catch(e){ return String(r); }
  }
  function paint(){
    $('#expr').textContent = expr || '0';
    const r = $('#res');
    if(!expr){ r.textContent = '= 0'; r.classList.remove('err'); return; }
    try{
      const v = evaluate(expr);
      r.textContent = '= ' + fmt(v);
    }catch(e){
      r.textContent = '…';
    }
    r.classList.remove('err');
  }
  function canon(v){ return String(Number(v.toPrecision(12))); }
  function showHist(){
    const el = $('#hist');
    if(!hist.length){ el.textContent = L.histEmpty || ''; return; }
    el.textContent = (L.histLabel || '') + ' ' + hist[0];
  }
  function press(k){
    if(k === 'angle'){ angle = angle === 'DEG' ? 'RAD' : 'DEG'; $('#angle').textContent = angle; paint(); return; }
    if(k === 'ac'){ expr = ''; paint(); return; }
    if(k === 'back'){
      const mt = /(sin\(|cos\(|tan\(|ln\(|log\(|√\(|Ans|1÷\()$/.exec(expr);
      expr = mt ? expr.slice(0, expr.length - mt[0].length) : expr.slice(0, -1);
      paint(); return;
    }
    if(k === '='){
      try{
        const v = evaluate(expr);
        const line = expr + ' = ' + fmt(v);
        ans = v; hist.unshift(line); hist = hist.slice(0, 3);
        expr = canon(v);
        $('#res').textContent = '= ' + fmt(v); $('#res').classList.remove('err');
        $('#expr').textContent = expr;
        showHist(); return;
      }catch(e){
        const r = $('#res'); r.textContent = (e && e.message) ? e.message : (L.errSyntax || 'Error'); r.classList.add('err'); return;
      }
    }
    if(k === 'neg'){
      if(expr === '' || /[+\-×÷^(]$/.test(expr)){ expr += '−'; }
      else { expr += '−'; }
      paint(); return;
    }
    if(expr === '0' && /^[0-9.]$/.test(k)) expr = '';
    expr += k;
    paint();
  }
  $$('#pad button').forEach(function(b){ b.onclick = function(){ press(b.dataset.k); }; });
  document.addEventListener('keydown', function(ev){
    const k = ev.key;
    if(/^[0-9.]$/.test(k)) press(k);
    else if(k === '+') press('+');
    else if(k === '-') press('−');
    else if(k === '*') press('×');
    else if(k === '/') press('÷');
    else if(k === '(' || k === ')') press(k);
    else if(k === '^') press('^');
    else if(k === '%') press('%');
    else if(k === '!') press('!');
    else if(k === 'Enter' || k === '='){ ev.preventDefault(); press('='); }
    else if(k === 'Backspace'){ ev.preventDefault(); press('back'); }
    else if(k === 'Escape') press('ac');
  });
  showHist();
  if(isDemo()){
    const dexpr = D.expr || 'sin(30)+√(16)×2';
    if(D.angle){ angle = D.angle; $('#angle').textContent = angle; }
    expr = dexpr; $('#expr').textContent = expr;
    try{
      const v = evaluate(expr);
      ans = v;
      $('#res').textContent = '= ' + fmt(v);
      const line = expr + ' = ' + fmt(v);
      hist.unshift(line); showHist();
      expr = canon(v);
    }catch(e){ $('#res').textContent = (e && e.message) || (L.errSyntax || 'Error'); $('#res').classList.add('err'); }
  } else {
    paint();
  }
})();
