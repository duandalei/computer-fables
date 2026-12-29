(() => {
  'use strict';
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const key = 'qingxi:reading-v1';
  const load = () => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  };
  function save(change) {
    try { localStorage.setItem(key, JSON.stringify({...load(), ...change})); }
    catch { /* Local files and private windows can disable persistence. */ }
  }
  const type = one('.type');
  if (type) {
    const title = one('h1').textContent;
    const toggle = large => {
      document.body.classList.toggle('large', large);
      type.setAttribute('aria-pressed', String(large));
      type.textContent = large ? '正常字号' : '大字阅读';
    };
    type.hidden = false;
    toggle(!!load().large);
    type.onclick = () => {
      const large = !document.body.classList.contains('large');
      toggle(large);
      save({large});
    };
    const fold = one('.unfold');
    fold.addEventListener('toggle', () => {
      if (fold.open) save({read:[...new Set([...(load().read || []), title])]});
    });
    window.addEventListener('pageshow', () => save({last:title}));
  }
// The story and explanation remain complete without the optional experiments.
  const lab = one('.experiment');
  if (lab) {
    const tools = lab.querySelector('.controls');
    const result = lab.querySelector('output');
    const show = value => result.textContent = value;
    function choices(labels, select) {
      const buttons = labels.map((label,i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.onclick = () => select(i,buttons);
        tools.append(button);
        return button;
      });
      return buttons;
    }
    function selectOne(labels, describe) {
      choices(labels,(i,buttons) => {
        buttons.forEach((b,j) => b.setAttribute('aria-pressed',String(i===j)));
        show(describe(i));
      })[0].click();
    }
    function switches(labels, state, describe) {
      const draw = buttons => {
        buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(state[i])));
        show(describe(state));
      };
      draw(choices(labels,(i,buttons) => {
        state[i] = !state[i];
        draw(buttons);
      }));
    }
    const experiments = {
      lamps() {
        switches(['八','四','二','一'],[true,true,false,true], state => {
          const bits = state.map(Number).join('');
          return bits+'　报船 '+parseInt(bits,2)+' 条';
        });
      },
      ferry() {
        selectOne(['一条船','五条船','十条船'],i => {
          const boats = [1,5,10][i];
          const rounds = 10/boats;
          return '急信到岸要 2 刻。百担米分 '+rounds+' 趟，连回程取货共 '+(4*rounds-2)+' 刻。';
        });
      },
      loss() {
        selectOne(['直接相加','取绝对值','平方再加'],i => [
          '阿绫　−3 ＋ 3 ＝ 0。阿砚　0 ＋ 5 ＝ 5。阿绫的两笔错误抵消了。',
          '阿绫　3 ＋ 3 ＝ 6。阿砚　0 ＋ 5 ＝ 5。这回阿砚赢。',
          '阿绫　9 ＋ 9 ＝ 18。阿砚　0 ＋ 25 ＝ 25。换这把尺，阿绫赢。'
        ][i]);
      },
      gate() {
        switches(['有印票','有人在场','今日停发'],[true,true,true],
          ([ticket,keeper,closed]) => ticket && keeper && !closed ? '两道闩都能开。可以领料。' :
          '不能领料。'+[!ticket && '缺印票',!keeper && '管仓人未到',closed && '今日停发'].filter(Boolean).join('，')+'。');
      },
      costs() {
        selectOne(['十户','百户','千户'],i => {
          const n = 10**(i+1);
          return '逐户送帖 '+n+' 趟，两两交换 '+(n*(n-1)/2).toLocaleString('zh-CN')+' 趟。';
        });
      },
      slips() {
        let total = 0;
        let counts = [0,0,0];
        const tally = () => '共 '+total+' 回　絮 '+counts[0]+'　雪 '+counts[1]+'　花 '+counts[2];
        show(tally());
        choices(['摇一次','连摇百次','重新数'],i => {
          if (i===2) { total=0; counts=[0,0,0]; show(tally()); return; }
          let k;
          for (let n=0;n<(i===0?1:100);n++) {
            const r = Math.random();
            k = r<0.5 ? 0 : r<0.8 ? 1 : 2;
            counts[k]++; total++;
          }
          show((i===0?'满城飞'+['絮','雪','花'][k]+'。':'')+tally());
        });
      }
    };
    experiments[lab.dataset.experiment]();
    lab.hidden = false;
  }

  const field = one('#lookup input');
  const records = all('.records a');
  const titleOf = a => a.getAttribute('href').slice(0,-5);
  if (field) {
    one('#lookup').hidden = false;
    const directory = one('.directory');
    const norm = value => value.toLowerCase().replace(/\s/g,'');
    const index = records.map(a => norm(a.textContent + a.dataset.key));
    function search() {
      const q = norm(field.value);
      let count = 0;
      records.forEach((a,i) => {
        a.hidden = !index[i].includes(q);
        if (!a.hidden) count++;
      });
      one('#matches').textContent = count+' 则';
      one('#empty').hidden = count > 0;
      directory.hidden = count === 0;
      directory.open = !!q;
      directory.querySelector('summary').textContent = q ? '匹配篇目' : '展开全部篇目';
    }
    field.addEventListener('input', search);
    function locate() {
      const hash = location.hash;
      all('.pin').forEach(pin => pin.classList.toggle('active',pin.hash === hash));
      if (hash === '#search') field.focus({preventScroll:true});
      if (/^#line[0-6]$/.test(hash)) {
        one(hash).scrollIntoView({block:'nearest'});
      }
    }
    window.addEventListener('hashchange',locate);
    one('.find').addEventListener('click', () => field.focus({preventScroll:true}));
    locate();
    window.addEventListener('pageshow', () => { if (field.value) search(); });
  }
  window.addEventListener('pageshow', () => {
    const state = load();
    const read = new Set(state.read || []);
    [...records,...all('a.entry')].forEach(a => a.classList.toggle('read',read.has(titleOf(a))));
    if (!field) return;
    const last = records.find(a => titleOf(a) === state.last);
    if (last) {
      let resume = one('.resume');
      if (!resume) {
        resume = document.createElement('a');
        resume.className = 'resume';
        one('.start').prepend(resume);
      }
      resume.href = last.getAttribute('href');
      resume.textContent = '续读《'+state.last+'》';
    }
    if (read.size) {
      const count = one('.count');
      count.hidden = false;
      count.textContent = '已揭晓 '+read.size+' / '+records.length+' 则';
    }
  });
})();
