/* Builds the course → module → item structure from the base lessons (COURSES) and the deeper material (COURSE_PLUS). */
window.Catalog = (function () {
  const words = (html) => String(html).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const narrWords = (v) => v.scenes.reduce((t, s) => t + s.say.split(/\s+/).length, 0);
  const LEVEL = { 'ai-at-work': ['Beginner', 'No technical background needed'], 'vibe-coding': ['Beginner', 'No coding background needed'], 'ai-marketing': ['Intermediate', 'Some marketing experience helps'] };
  const COLORS = { 'ai-at-work': '#145A4A', 'vibe-coding': '#2B4C8C', 'ai-marketing': '#A4462A' };

  const courses = (window.COURSES || []).map((base) => {
    const plus = (window.COURSE_PLUS || {})[base.id];
    if (!plus) return null;
    const c = {
      id: base.id, title: base.title, short: base.short, level: base.level, outcomes: base.outcomes,
      color: COLORS[base.id] || '#145A4A', lvl: (LEVEL[base.id] || ['Beginner', ''])[0], lvlNote: (LEVEL[base.id] || ['', ''])[1], subtitle: plus.subtitle, hours: plus.hours, about: plus.about,
      skills: plus.skills, prereqs: plus.prereqs, case: plus.case, project: plus.project, modules: [], items: [],
    };
    base.lessons.forEach((L, mi) => {
      const P = plus.modules[L.id];
      const mid = L.id, pre = `${c.id}/${mid}/`;
      const m = { id: mid, n: mi + 1, title: P.title, objectives: P.objectives, items: [] };
      const vids = (mi === 0 ? [plus.welcome] : []).concat(P.videos);
      vids.forEach((v) => m.items.push({ type: 'video', id: pre + 'v-' + v.id, title: v.title, media: `${c.id}--${v.id}`, video: v, minutes: Math.max(1, Math.round(narrWords(v) / 150 + v.scenes.length * 0.05)) }));
      const extra = (L.watch || []).length ? `<h2>Additional resources</h2><ul>${L.watch.map((w) => `<li><a href="https://www.youtube.com/watch?v=${w.yt}" target="_blank" rel="noopener">${w.title}</a> (${w.by}, ${w.length} video)</li>`).join('')}</ul>` : '';
      m.items.push({ type: 'reading', id: pre + 'reading', title: 'Reading: ' + L.title, html: L.notes + (P.caseNote || '') + extra, minutes: Math.max(4, Math.round(words(L.notes + (P.caseNote || '')) / 200)) });
      m.items.push({ type: 'practice', id: pre + 'practice', title: 'Practice: apply the ideas', activities: L.activities, minutes: 12 });
      m.items.push({ type: 'quiz', id: pre + 'quiz', title: 'Graded quiz: ' + P.title, questions: L.quiz.concat(P.quizExtra || []), minutes: 10, pass: 0.8 });
      m.items.push({ type: 'assignment', id: pre + 'assignment', title: 'Assignment: ' + L.apply.title, apply: L.apply, minutes: 30 });
      if (mi === base.lessons.length - 1 && plus.project) m.items.push({ type: 'project', id: `${c.id}/project`, title: plus.project.title, project: plus.project, minutes: plus.project.minutes });
      m.items.forEach((it) => { it.module = m; it.course = c; c.items.push(it); });
      c.modules.push(m);
    });
    return c;
  }).filter(Boolean);

  const byId = (id) => courses.find((c) => c.id === id);
  const item = (c, id) => c.items.find((i) => i.id === id);
  const TYPE = { video: 'Video', reading: 'Reading', practice: 'Practice', quiz: 'Graded quiz', assignment: 'Assignment', project: 'Final project' };
  const count = (list, t) => list.filter((i) => i.type === t).length;
  function summary(list) {
    const parts = [];
    const v = count(list, 'video'), r = count(list, 'reading'), q = count(list, 'quiz'), a = count(list, 'assignment') + count(list, 'project'), p = count(list, 'practice');
    if (v) parts.push(`${v} video${v > 1 ? 's' : ''}`);
    if (r) parts.push(`${r} reading${r > 1 ? 's' : ''}`);
    if (p) parts.push(`${p} practice set${p > 1 ? 's' : ''}`);
    if (q) parts.push(`${q} quiz${q > 1 ? 'zes' : ''}`);
    if (a) parts.push(`${a} assignment${a > 1 ? 's' : ''}`);
    return parts.join(', ');
  }
  function cover(c, w = 480, h = 300) {
    // Each picture shows the subject itself: a work inbox being answered, an app made by asking, a shop getting noticed.
    const k = c.color, id = c.id, F = 'font-family="Source Sans 3, system-ui, sans-serif"';
    const line = (x, y, l, o = 0.22, c2 = '#1d2422') => `<rect x="${x}" y="${y}" width="${l}" height="7" rx="3.5" fill="${c2}" fill-opacity="${o}"/>`;
    let art = '';
    if (id === 'ai-at-work') {
      art = `<circle cx="408" cy="70" r="44" fill="#fff"/><circle cx="408" cy="70" r="34" fill="#7A4A2A"/><circle cx="408" cy="70" r="34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M448 58q26 2 24 18t-28 12" fill="none" stroke="#fff" stroke-width="9"/>
        <g transform="rotate(-5 120 160)"><rect x="42" y="44" width="184" height="232" rx="8" fill="#fff"/><text x="62" y="82" ${F} font-size="21" font-weight="700" fill="#1d2422">Monday</text>${[112, 146, 180, 214].map((y, i) => `<rect x="62" y="${y}" width="18" height="18" rx="4" fill="${i < 3 ? '#145A4A' : 'none'}" stroke="#145A4A" stroke-width="2"/>${i < 3 ? `<path d="M66 ${y + 9}l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${line(92, y + 6, [104, 82, 110, 74][i])}`).join('')}</g>
        <rect x="210" y="132" width="230" height="136" rx="10" fill="#fff"/><path d="M210 142l115 58 115-58" fill="none" stroke="#1d2422" stroke-opacity=".28" stroke-width="3"/><rect x="236" y="212" width="178" height="38" rx="8" fill="#F2C230"/><text x="325" y="237" text-anchor="middle" ${F} font-size="18" font-weight="700" fill="#1d2422">Reply drafted</text>`;
    } else if (id === 'vibe-coding') {
      art = `<path d="M44 62h186a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14H82l-24 20v-20H44a14 14 0 0 1-14-14V76a14 14 0 0 1 14-14z" fill="#fff"/><text x="50" y="97" ${F} font-size="19" font-weight="600" fill="#1d2422">Make me an app that</text><text x="50" y="122" ${F} font-size="19" font-weight="600" fill="#1d2422">splits the dinner bill</text>
        <path d="M150 178c0 46 40 58 92 54" fill="none" stroke="#F2C230" stroke-width="5" stroke-linecap="round"/><path d="M230 220l16 12-13 14" fill="none" stroke="#F2C230" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="276" y="22" width="156" height="300" rx="24" fill="#12161f"/><rect x="286" y="34" width="136" height="290" rx="15" fill="#fff"/><text x="302" y="68" ${F} font-size="17" font-weight="700" fill="#1d2422">Dinner</text><text x="302" y="112" ${F} font-size="34" font-weight="700" fill="#1d2422">$84.00</text>
        ${[0, 1, 2, 3].map((i) => `<circle cx="${314 + i * 27}" cy="146" r="11" fill="${['#2B4C8C', '#A3452A', '#145A4A', '#C99A12'][i]}"/>`).join('')}<rect x="302" y="176" width="104" height="50" rx="10" fill="#EEF1F6"/><text x="354" y="208" text-anchor="middle" ${F} font-size="20" font-weight="700" fill="#1d2422">$21 each</text><rect x="302" y="240" width="104" height="36" rx="10" fill="#F2C230"/><text x="354" y="264" text-anchor="middle" ${F} font-size="16" font-weight="700" fill="#1d2422">Send</text>`;
    } else {
      art = `<rect x="34" y="96" width="250" height="204" fill="#fff"/><rect x="54" y="152" width="130" height="104" rx="4" fill="#DDE8E4"/><rect x="204" y="152" width="60" height="148" rx="4" fill="#145A4A"/><circle cx="216" cy="228" r="4" fill="#F2C230"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${22 + i * 45.6} 84h45.6v34a22.8 22.8 0 0 1-45.6 0z" fill="${i % 2 ? '#fff' : '#F2C230'}" stroke="#1d2422" stroke-opacity=".12"/>`).join('')}<rect x="22" y="58" width="274" height="28" rx="4" fill="#1d2422"/>
        <path d="M76 256v-34h34v34zM122 256v-48h26v48z" fill="#A3452A"/><circle cx="93" cy="212" r="10" fill="#5B8A5A"/><circle cx="135" cy="198" r="10" fill="#5B8A5A"/>
        <g transform="rotate(5 380 150)"><rect x="312" y="66" width="140" height="176" rx="12" fill="#fff"/><rect x="324" y="78" width="116" height="88" rx="6" fill="#F2C230"/><text x="382" y="118" text-anchor="middle" ${F} font-size="21" font-weight="700" fill="#1d2422">Open</text><text x="382" y="142" text-anchor="middle" ${F} font-size="21" font-weight="700" fill="#1d2422">late Friday</text><path d="M338 188c-6-9-18-2-12 8l12 12 12-12c6-10-6-17-12-8z" fill="#A3452A"/><text x="360" y="204" ${F} font-size="18" font-weight="700" fill="#1d2422">248</text>${line(326, 222, 92)}</g>`;
    }
    return `<svg viewBox="0 0 480 300" width="${w}" height="${h}" role="img" aria-label="" preserveAspectRatio="xMidYMid slice"><rect width="480" height="300" fill="${k}"/>${art}</svg>`;
  }
  return { courses, byId, item, TYPE, summary, cover };
})();
