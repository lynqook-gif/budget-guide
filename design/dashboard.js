/* Presentation only: original text, copy, checkbox, storage and file handlers stay in the HTML. */
(() => {
  const view = document.getElementById('view');
  const steps = document.getElementById('steps');
  let selected = 0, version = '', docSelections = [];
  const basis = document.querySelector('.howto .basis') || document.querySelector('.basis-card');
  const guideline = document.createElement('details'); guideline.className = 'budget-guideline';
  const guidelineSummary = document.createElement('summary');
  guidelineSummary.innerHTML = '<span class="budget-guideline-label">적용 지침</span><strong>2027학년도 공립·사립 최종 지침 반영</strong>';
  guideline.append(guidelineSummary); if (basis) guideline.append(basis); document.querySelector('.pick').after(guideline);
  const workGuideline = guideline.cloneNode(true); workGuideline.classList.add('budget-work-guideline');
  document.querySelector('.vhead').after(workGuideline);
  const workspace = document.createElement('div'); workspace.className = 'budget-workspace';
  const rail = document.createElement('aside'); rail.className = 'budget-rail';
  rail.setAttribute('aria-label', '예산편성 단계');
  rail.innerHTML = '<div class="budget-rail-title">편성 단계<span>단계별 할 일과 문안을 확인하세요.</span></div><nav aria-label="예산편성 일정"></nav>';
  steps.before(workspace); workspace.append(rail, steps);

  const schedule = document.querySelector('.sched');
  const scheduleDetails = document.createElement('details'); scheduleDetails.className = 'budget-schedule-details';
  const summary = document.createElement('summary'); summary.textContent = '전체 편성 일정 보기';
  schedule.before(scheduleDetails); scheduleDetails.append(summary, schedule);
  const vars = document.getElementById('vars');
  const schoolDetails = document.createElement('details'); schoolDetails.className = 'budget-school-details';
  const schoolSummary = document.createElement('summary'); schoolSummary.textContent = '학교 정보와 공문 날짜'; schoolDetails.open = true;
  vars.before(schoolDetails); schoolDetails.append(schoolSummary, vars);

  function select(index) {
    selected = Math.max(0, Math.min(index, steps.children.length - 1));
    Array.from(steps.children).forEach((step, i) => step.classList.toggle('budget-current', i === selected));
    rail.querySelectorAll('nav button').forEach((button, i) => {
      button.classList.toggle('selected', i === selected);
      if (i === selected) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
  }
  function chooseDoc(step, index) {
    const docs = Array.from(step.querySelectorAll('.doc'));
    docs.forEach((doc, i) => doc.classList.toggle('budget-doc-inactive', i !== index));
    step.querySelectorAll('.budget-doc-tabs button').forEach((button, i) => {
      button.classList.toggle('selected', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
  }
  function arrange() {
    if (version !== view.className) { version = view.className; selected = 0; docSelections = []; }
    const nav = rail.querySelector('nav'); nav.replaceChildren();
    Array.from(steps.children).forEach((step, i) => {
      const title = step.querySelector('h3').textContent;
      const button = document.createElement('button'); button.type = 'button';
      button.innerHTML = '<span class="budget-rail-number"></span><span class="budget-rail-copy"><b></b></span>';
      button.querySelector('.budget-rail-number').textContent = String(i + 1).padStart(2, '0');
      button.querySelector('b').textContent = title;
      button.addEventListener('click', () => select(i)); nav.append(button);
      const body = step.querySelector('.step-body');
      if (body.querySelector('.budget-task-column')) return;
      const task = document.createElement('section'); task.className = 'budget-task-column';
      const docsColumn = document.createElement('section'); docsColumn.className = 'budget-doc-column';
      const taskTitle = document.createElement('h4'); taskTitle.textContent = '해야 할 일';
      const docTitle = document.createElement('h4'); docTitle.textContent = '작성 문안';
      const docs = Array.from(body.querySelectorAll(':scope > .doc'));
      const todo = body.querySelector('.todo'), law = body.querySelector('.law-box');
      task.append(taskTitle, todo);
      if (law) {
        const details = document.createElement('details'); details.className = 'budget-law';
        const label = document.createElement('summary'); label.textContent = '이 단계의 기준과 참고사항';
        details.append(label, law); task.append(details);
      }
      docsColumn.append(docTitle);
      const tabs = document.createElement('div'); tabs.className = 'budget-doc-tabs';
      docs.forEach((doc, k) => {
        const tab = document.createElement('button'); tab.type = 'button';
        tab.textContent = doc.querySelector('.doc-label').textContent;
        tab.addEventListener('click', () => { docSelections[i] = k; chooseDoc(step, k); }); tabs.append(tab);
      });
      if (docs.length > 1) docsColumn.append(tabs);
      docs.forEach(doc => {
        const body = doc.querySelector('.doc-body');
        const lines = body.textContent.split('\n');
        const formatted = document.createDocumentFragment();
        lines.forEach((line, i) => {
          if (i) formatted.append('\n');
          const row = document.createElement('span');
          row.className = 'budget-doc-line';
          const spaces = line.match(/^ */)[0].length;
          row.style.setProperty('--line-indent', (spaces * .25) + 'em');
          row.textContent = line;
          formatted.append(row);
        });
        body.replaceChildren(formatted);
        docsColumn.append(doc);
      });
      body.append(task, docsColumn); chooseDoc(step, Math.min(docSelections[i] || 0, docs.length - 1));
    });
    select(selected);
    document.body.classList.toggle('budget-working', !view.hidden);
  }
  new MutationObserver(arrange).observe(steps, {childList:true});
  new MutationObserver(() => document.body.classList.toggle('budget-working', !view.hidden)).observe(view, {attributes:true, attributeFilter:['hidden']});
  document.addEventListener('click', event => {
    const jump = event.target.closest('[data-jump]');
    if (jump) select(Number(jump.dataset.jump));
  }, true);
  arrange();
})();



/* Shared minimal site navigation, using the existing page buttons. */
(() => {
  const top = document.querySelector('.top-in');
  const brand = top.querySelector('.brand');
  brand.innerHTML = '<img class="budget-brand-logo" src="design/brand-logo.webp" alt="교행e">';
  brand.setAttribute('aria-label', '본예산 길라잡이 홈');
  top.insertAdjacentHTML('afterbegin', '<svg class="budget-logo-filter" aria-hidden="true" width="0" height="0"><filter id="budget-muted-logo" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues=".118 .118 .325 .325 .325"/><feFuncG type="table" tableValues=".227 .227 .510 .510 .510"/><feFuncB type="table" tableValues=".373 .373 .706 .706 .706"/></feComponentTransfer></filter></svg>');
  const nav = document.createElement('nav');
  nav.id = 'budget-menu';
  nav.setAttribute('aria-label', '주 메뉴');
  nav.innerHTML = '<button type="button" data-home>홈</button><button type="button" data-go="pub">공립 학교회계</button><button type="button" data-go="pri">사립 교비회계</button><button type="button" data-go="box">도구함</button>';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'budget-menu-toggle';
  toggle.innerHTML = '<span aria-hidden="true">☰</span> 메뉴';
  toggle.setAttribute('aria-label', '메뉴');
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  const closeMenu = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') === 'false')));
  nav.addEventListener('click', closeMenu);
  top.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });

  const chat = top.querySelector('.budget-chat');
  top.append(toggle, nav, chat);

  const views = ['home', 'view', 'toolbox', 'jbtool'].map(id => document.getElementById(id));
  function markCurrentPage() {
    const active = views[0].hidden ? (views[1].hidden ? 'box' : (views[1].classList.contains('v-pri') ? 'pri' : 'pub')) : '';
    for (const button of nav.children) {
      if ((button.dataset.go || '') === active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }
  const observer = new MutationObserver(markCurrentPage);
  views.forEach(section => observer.observe(section, { attributes: true, attributeFilter: ['hidden', 'class'] }));
  markCurrentPage();

  const hero = document.querySelector('#home .hero');
  hero.querySelector('h1').textContent = '교행e의 본예산 길라잡이';
  hero.querySelector('p').textContent = '학교 유형을 고르면 본예산 편성 일정, 내부결재 문안, 붙임 서식을 확인할 수 있어요.';

  const dates = document.querySelector('#vars .dates');
  const dateDetails = document.createElement('details');
  dateDetails.className = 'budget-date-details';
  const dateSummary = document.createElement('summary');
  dateSummary.textContent = '공문 날짜·장소 입력';
  dates.before(dateDetails);
  dateDetails.append(dateSummary, dates);

  document.querySelectorAll('.howto-video').forEach(a => { a.textContent = a.textContent.replace('▶ ', '') + ' ↗'; });
  const tools = document.getElementById('jbtool');
  for (const [selector, prefix] of [['.jb-safe', '🔒 '], ['#jbXl', '⬇ '], ['#jbClear', '🗑 '], ['.jb-howto > div:last-child p b', '⬇ ']]) {
    const element = tools.querySelector(selector);
    element.textContent = element.textContent.replace(prefix, '');
  }
})();

/* 2026-12-06 첫 화면 업데이트 펼치기 */
document.querySelectorAll(".updates li").forEach(function(li,i){if(!i)return;var t=li.querySelector(".update-title");if(!t)return;t.setAttribute("role","button");t.tabIndex=0;var go=function(){li.classList.toggle("open")};t.addEventListener("click",go);t.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}})});

/* 2026-12-18 교행e캘박 다운로드 안내 (작은 안내 칸, 크레딧 줄 바로 위 · 인쇄 때 숨김) */
(function () {
  if (document.getElementById('calbak-dl')) return;
  var URL = 'https://github.com/lynqook-gif/gyohaenge-calbak/releases/latest/download/Gyohaenge-Calbak-Setup.exe';
  var css = '' +
    '.calbak-dl{box-sizing:border-box;display:flex;align-items:center;gap:12px;flex-wrap:wrap;width:min(100% - 32px,1110px);margin:20px auto 12px;padding:12px 16px;' +
    'border:1px solid #d3dfea;border-left:4px solid #85CED1;border-radius:10px;background:#f5f9fc;color:#1e3a5f;font-size:14px;line-height:1.5;text-align:left}' +
    '.calbak-dl *{box-sizing:border-box}' +
    '.calbak-dl-ic{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:9px;background:#1e3a5f;color:#85CED1}' +
    '.calbak-dl-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.calbak-dl-tx{flex:1 1 260px;min-width:0}' +
    '.calbak-dl-tx b{font-weight:800;color:#1e3a5f}' +
    '.calbak-dl-tx .calbak-dl-sub{color:#4a5d73}' +
    '.calbak-dl-tx small{display:block;margin-top:2px;font-size:12.5px;color:#5b6b7d}' +
    '.calbak-dl-btn{flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:8px;background:#1e3a5f;color:#fff !important;font-weight:700;font-size:13.5px;text-decoration:none !important;white-space:nowrap}' +
    '.calbak-dl-btn:hover,.calbak-dl-btn:focus-visible{background:#2a6c98}' +
    '.calbak-dl-btn:focus-visible{outline:2px solid #85CED1;outline-offset:2px}' +
    '@media (max-width:560px){.calbak-dl{gap:10px;padding:12px}.calbak-dl-btn{width:100%;justify-content:center}}' +
    '@media print{.calbak-dl{display:none !important}}';
  var st = document.createElement('style'); st.id = 'calbak-dl-style'; st.textContent = css;
  document.head.appendChild(st);
  var box = document.createElement('aside');
  box.id = 'calbak-dl'; box.className = 'calbak-dl no-print'; box.setAttribute('aria-label', '교행e캘박 다운로드');
  box.innerHTML =
    '<span class="calbak-dl-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></span>' +
    '<span class="calbak-dl-tx"><b>교행e캘박 받기</b> <span class="calbak-dl-sub">— 학교 일정을 바탕화면 달력으로 (Windows 10·11, 무료)</span>' +
    '<small>처음 설치 때 \'Windows의 PC 보호\' 창이 뜨면 \'추가 정보 → 실행\'을 누르세요. 이후 업데이트는 자동입니다.</small></span>' +
    '<a class="calbak-dl-btn" href="' + URL + '" rel="noopener">⬇ 교행e캘박 다운로드</a>';
  // 놓을 자리: data-calbak-anchor가 있으면 그 앞, 없으면 '제작자:' 크레딧 줄을 감싼 바닥글 앞, 그것도 없으면 맨 아래
  var anchor = document.querySelector('[data-calbak-anchor]');
  if (!anchor) {
    var cands = document.querySelectorAll('footer, .credit, .cr, .design-author-credit, [class*="credit"], div, span');
    for (var i = cands.length - 1; i >= 0; i--) {
      var el = cands[i];
      if (el.closest('dialog,[hidden],template')) continue;
      if (/^\s*제작자\s*:/.test(el.textContent || '') && el.children.length < 6) { anchor = el.closest('footer') || el; break; }
    }
  }
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
  else document.body.appendChild(box);
})();
