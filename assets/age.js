/* 吳約翰工具箱：出生年月日 → 保險年齡（台灣保險年齡計算規則）
   保險年齡＝足歲；未滿一歲的零數超過六個月者，加算一歲。
   自動找到頁面上的年齡欄位，在它上方加一個「出生年月日」輸入框；換算後寫回原欄位並觸發原本的事件，原有功能照舊可用。 */
(function () {
  const target = ['age', 'age-input', 'age-input-c'].map(id => document.getElementById(id)).find(Boolean);
  if (!target) return;

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const dim = (y, m) => new Date(y, m + 1, 0).getDate();
  // 某年的生日（2/29 出生遇平年視為 2/28）
  const bdayIn = (b, y) => new Date(y, b.getMonth(), Math.min(b.getDate(), dim(y, b.getMonth())));
  // 加月份，月底自動對齊（例：8/31 + 6 個月 = 2/28 或 2/29）
  const addM = (d, n) => { const y = d.getFullYear(), m = d.getMonth() + n, Y = y + Math.floor(m / 12), M = ((m % 12) + 12) % 12; return new Date(Y, M, Math.min(d.getDate(), dim(Y, M))); };

  function insAge(b, ref) {
    let full = ref.getFullYear() - b.getFullYear();
    let last = bdayIn(b, ref.getFullYear());
    if (last > ref) { full--; last = bdayIn(b, ref.getFullYear() - 1); }
    let months = 0; while (addM(last, months + 1) <= ref) months++;
    const days = Math.round((ref - addM(last, months)) / 864e5);
    const plus = ref > addM(last, 6) ? 1 : 0;
    // 保險年齡只在「生日後滿六個月的隔天」才會加一歲
    const mark = plus ? addM(bdayIn(b, last.getFullYear() + 1), 6) : addM(last, 6);
    return { full, months, days, age: full + plus, plus, nextChange: new Date(mark.getFullYear(), mark.getMonth(), mark.getDate() + 1) };
  }

  // 解析：民國 79/5/12、79.05.12、0790512、790512；西元 1990/5/12、1990-05-12、19900512
  function parse(str) {
    const s = String(str || '').trim(); if (!s) return null;
    let y, m, d;
    const parts = s.split(/[^0-9]+/).filter(Boolean);
    if (parts.length >= 3) [y, m, d] = parts.map(Number);
    else if (parts.length === 1) {
      const t = parts[0];
      if (t.length === 8) { y = +t.slice(0, 4); m = +t.slice(4, 6); d = +t.slice(6); }
      else if (t.length === 7) { y = +t.slice(0, 3); m = +t.slice(3, 5); d = +t.slice(5); }
      else if (t.length === 6) { y = +t.slice(0, 2); m = +t.slice(2, 4); d = +t.slice(4); }
      else return null;
    } else return null;
    if (y < 1000) y += 1911;
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }
  const roc = d => `民國 ${d.getFullYear() - 1911} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;

  const css = document.createElement('style');
  css.textContent = `
.bday{margin:0 0 16px;padding:14px 14px 12px;border-radius:14px;background:linear-gradient(160deg,#fdf6e6,#fffaf0);border:1px solid #ecd29a;font-family:"Noto Sans TC",sans-serif}
.bday-l{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13.5px;font-weight:700;color:#0b2e5c;margin-bottom:8px}
.bday-l small{font-weight:400;font-size:11.5px;color:#8a6a2a}
.bday-row{display:flex;gap:8px}
.bday-row input{flex:1;min-width:0;padding:11px 12px!important;border:1.5px solid #e3c176!important;border-radius:12px!important;background:#fff!important;font:16px "DM Mono","Noto Sans TC",monospace!important;color:#0b2e5c!important;min-height:44px}
.bday-row input:focus{outline:none;border-color:#c9860f!important;box-shadow:0 0 0 3px rgba(227,166,53,.22)}
.bday-row button{flex:none;padding:0 14px;border-radius:12px;border:1px solid #e3c176;background:#fff;color:#8a6a2a;font:500 13px "Noto Sans TC",sans-serif;cursor:pointer;min-height:44px}
.bday-out{margin-top:9px;font-size:12.5px;line-height:1.65;color:#5b4413}
.bday-out b{font:500 18px "DM Mono",monospace;color:#a8710c;margin:0 2px}
.bday-out.err{color:#c23b3b}
.bday-ref{display:none;margin-top:8px;align-items:center;gap:8px;font-size:12.5px;color:#5b4413}
.bday-ref.show{display:flex}
.bday-ref input{flex:1;padding:8px 10px;border:1px solid #e3c176;border-radius:10px;font:15px "DM Mono",monospace;color:#0b2e5c;background:#fff;min-height:40px}
.bday-more{background:none;border:none;padding:0;margin-top:6px;font:12px "Noto Sans TC",sans-serif;color:#8a6a2a;text-decoration:underline;cursor:pointer}`;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.className = 'bday';
  box.innerHTML = `
    <div class="bday-l"><span>🎂 出生年月日</span><small>自動換算保險年齡</small></div>
    <div class="bday-row">
      <input type="text" id="bdayText" inputmode="numeric" placeholder="民國 79/5/12 或 1990/5/12" autocomplete="bday" aria-label="出生年月日">
      <button type="button" id="bdayClear" aria-label="清除出生年月日">清除</button>
    </div>
    <div class="bday-out" id="bdayOut">也可以直接在下方輸入年齡；輸入生日後會自動帶入。</div>
    <button type="button" class="bday-more" id="bdayMore">以其他日期計算（預設今天投保）</button>
    <div class="bday-ref" id="bdayRefRow"><span>投保日</span><input type="date" id="bdayRef" aria-label="投保日"></div>`;

  const anchor = target.closest('.field, .field-row, .fl-row') || target.parentElement;
  // 年齡欄若排在多欄格線裡，生日框放到格線最上方並佔滿整列，避免把年齡欄擠扁或擠出手機畫面
  const host = anchor.parentElement;
  if (getComputedStyle(host).display.includes('grid')) {
    box.style.gridColumn = '1 / -1';
    box.style.marginBottom = '0';
    [...host.children].forEach(el => { el.style.minWidth = '0'; });
    host.insertBefore(box, host.firstElementChild);
  } else host.insertBefore(box, anchor);

  const $ = id => document.getElementById(id);
  const ref = $('bdayRef'); ref.value = iso(today());
  $('bdayMore').onclick = () => { $('bdayRefRow').classList.toggle('show'); };
  $('bdayClear').onclick = () => { $('bdayText').value = ''; run(); $('bdayText').focus(); };

  function setAge(a) {
    const others = ['age-slider', 'age-slider-c'].map(id => document.getElementById(id)).filter(Boolean);
    target.value = a;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    others.forEach(o => { o.value = a; });
  }

  function run() {
    const out = $('bdayOut'); out.classList.remove('err');
    const raw = $('bdayText').value;
    if (!raw.trim()) { out.textContent = '也可以直接在下方輸入年齡；輸入生日後會自動帶入。'; return; }
    const b = parse(raw);
    if (!b) { out.classList.add('err'); out.textContent = '日期格式看不懂，請輸入例如「79/5/12」或「1990/5/12」。'; return; }
    const r = ref.value ? new Date(ref.value + 'T00:00') : today();
    if (b > r) { out.classList.add('err'); out.textContent = '出生日期晚於投保日，請再確認。'; return; }
    const A = insAge(b, r);
    const min = target.min !== '' ? +target.min : -Infinity, max = target.max !== '' ? +target.max : Infinity;
    const nc = `${A.nextChange.getFullYear() - 1911}/${A.nextChange.getMonth() + 1}/${A.nextChange.getDate()}`;
    const detail = `${roc(b)}，足歲 ${A.full} 歲 ${A.months} 個月 ${A.days} 天${A.plus ? '，零數超過 6 個月加算 1 歲' : ''}。民國 ${nc} 起保險年齡變為 ${A.age + 1} 歲。`;
    if (A.age < min || A.age > max) {
      out.classList.add('err');
      out.innerHTML = `保險年齡<b>${A.age}</b>歲，超出本頁可投保範圍（${min}～${max} 歲），未帶入。<br>${detail}`;
      return;
    }
    out.innerHTML = `保險年齡<b>${A.age}</b>歲 ✓ 已帶入<br>${detail}`;
    setAge(A.age);
  }
  $('bdayText').addEventListener('input', run);
  ref.addEventListener('change', run);
})();
