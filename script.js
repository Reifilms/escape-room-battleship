// ===== Escape Room Engine =====
const TOTAL_SLIDES = 19; // 0..18
let current = 0;
let unlockedUpTo = 0;
const solved = {}; // slideIndex -> bool

function buildProgressTrack() {
  const track = document.getElementById('progress-track');
  track.innerHTML = '';
  for (let i = 0; i < TOTAL_SLIDES; i++) {
    const dot = document.createElement('div');
    dot.className = 'progress-dot';
    dot.dataset.idx = i;
    dot.textContent = i === 0 ? '⚓' : (i === TOTAL_SLIDES - 1 ? '🏁' : i);
    dot.addEventListener('click', () => { if (i <= unlockedUpTo) showSlide(i); });
    track.appendChild(dot);
  }
  refreshProgress();
}

function refreshProgress() {
  document.querySelectorAll('.progress-dot').forEach(dot => {
    const i = Number(dot.dataset.idx);
    dot.classList.toggle('unlocked', i <= unlockedUpTo);
    dot.classList.toggle('current', i === current);
    dot.classList.toggle('solved', !!solved[i] || i < current);
  });
  const statusMap = ['בכוננות','בכוננות','מערכת יירוט','שיגור טיל','גנרטור','לוח חשמל','תאורה','דלת חשמלית','תקשורת','שליחת הודעה','פענוח הודעה','ניווט','מיקום','פענוח בסיס','מסלול שייט','פרופלור','הגה','עוגן','הושלמה!'];
  document.getElementById('status-text').textContent = statusMap[current] || '';
}

function showSlide(i) {
  document.querySelectorAll('.slide').forEach(s => s.classList.remove('active'));
  document.querySelector(`.slide[data-slide="${i}"]`).classList.add('active');
  current = i;
  refreshProgress();
  window.scrollTo({top:0, behavior:'smooth'});
  document.getElementById('prev-btn').disabled = (i === 0);
  const nb = document.getElementById('next-btn-global');
  nb.disabled = !canAdvance(i);
  nb.style.display = (i === TOTAL_SLIDES - 1) ? 'none' : 'inline-block';
}

function canAdvance(i) {
  if (i >= TOTAL_SLIDES - 1) return false;
  if (i === 0 || i === 1) return true; // cover/story slides
  return !!solved[i];
}

function goTo(i) {
  unlockedUpTo = Math.max(unlockedUpTo, i);
  showSlide(i);
}

function tryNext() {
  if (canAdvance(current)) goTo(current + 1);
}

function prevSlide() {
  if (current > 0) showSlide(current - 1);
}

function markSolved(slideIdx) {
  solved[slideIdx] = true;
  unlockedUpTo = Math.max(unlockedUpTo, slideIdx + 1);
  const slide = document.querySelector(`.slide[data-slide="${slideIdx}"] .next-btn`);
  if (slide) slide.disabled = false;
  refreshProgress();
  const nb = document.getElementById('next-btn-global');
  if (current === slideIdx) nb.disabled = false;
}

function fb(id, msg, ok) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.className = 'feedback ' + (ok ? 'correct' : 'wrong');
}

function val(id) { return document.getElementById(id).value.trim(); }
function numVal(id) { return parseFloat(val(id).replace(',', '.')); }
function approx(a, b, tolPct = 0.03) {
  if (isNaN(a)) return false;
  if (b === 0) return Math.abs(a) < 0.01;
  return Math.abs(a - b) <= Math.abs(b) * tolPct;
}
function normText(s) {
  return s.replace(/['"׳״]/g, '').replace(/\s+/g, '').trim();
}

// auto-advance focus for digit boxes
document.addEventListener('input', (e) => {
  if (e.target.classList.contains('digit-box') && e.target.value.length >= 1) {
    const boxes = Array.from(document.querySelectorAll(`.slide.active .digit-box`));
    const idx = boxes.indexOf(e.target);
    if (idx >= 0 && idx < boxes.length - 1) boxes[idx + 1].focus();
  }
});

// ================= Q1 =================
function checkQ1() {
  const codes = [val('q1-d1'), val('q1-d2'), val('q1-d3')];
  if (codes.join(',') === '1,3,4') {
    fb('q1-fb', '✔ הקוד נכון! מערכת היירוט הופעלה.', true);
    markSolved(2);
  } else {
    fb('q1-fb', '✘ קוד שגוי. בדקו שוב את ההיגדים.', false);
  }
}

// ================= Q2 =================
const Q2_ANSWERS = { r1: 21, r2: 3, r3: 12, r4: 20, r5: 2, r6: 9 };
let q2ResistorsOk = false;
let q2WordsOk = false;
function checkQ2Resistors() {
  let allOk = true;
  for (const key in Q2_ANSWERS) {
    const v = numVal(`q2-${key}`);
    if (!approx(v, Q2_ANSWERS[key], 0.02)) allOk = false;
  }
  if (allOk) {
    fb('q2-fb', '✔ כל ההתנגדויות נכונות!', true);
    document.getElementById('q2-words-wrap').classList.remove('hidden');
    q2ResistorsOk = true;
  } else {
    fb('q2-fb', '✘ יש טעות באחת ההתנגדויות. נסו שוב.', false);
  }
}
function checkQ2Words() {
  if (!q2ResistorsOk) return;
  const w1 = normText(val('q2-word1'));
  const w2 = normText(val('q2-word2'));
  if (w1 === 'שגר' && w2 === 'בטל') {
    fb('q2-words-fb', '✔ המילים פוענחו נכון!', true);
    document.getElementById('q2-buttons-wrap').classList.remove('hidden');
    q2WordsOk = true;
  } else {
    fb('q2-words-fb', '✘ המילים שגויות. נסו שוב.', false);
  }
}
function chooseQ2Button(n) {
  if (!q2WordsOk) return;
  const btn1 = document.getElementById('q2-btn1');
  const btn2 = document.getElementById('q2-btn2');
  if (n === 1) {
    btn1.classList.add('selected-correct');
    markSolved(3);
  } else {
    btn2.classList.add('selected-wrong');
    setTimeout(() => btn2.classList.remove('selected-wrong'), 700);
  }
}

// ================= Q3 =================
function checkQ3() {
  const v = numVal('q3-r');
  if (approx(v, 7, 0.02)) {
    fb('q3-fb', '✔ נכון! הגנרטור מונע.', true);
    markSolved(4);
  } else {
    fb('q3-fb', '✘ נסו שוב. השתמשו ב-P=Iε ו-R_total=ε/I.', false);
  }
}

// ================= Q4 =================
function chooseQ4(letter) {
  const map = { 'א': 'q4-a', 'ב': 'q4-b', 'ג': 'q4-c' };
  document.querySelectorAll('.slide[data-slide="5"] .btn-choice').forEach(b => b.classList.remove('selected-correct','selected-wrong'));
  if (letter === 'ב') {
    document.getElementById(map[letter]).classList.add('selected-correct');
    fb('q4-fb', '✔ כבל ב׳ הוא הכבל הנכון!', true);
    markSolved(5);
  } else {
    document.getElementById(map[letter]).classList.add('selected-wrong');
    fb('q4-fb', '✘ לא נכון, חשבו שוב את ההתנגדות R=ρL/A.', false);
  }
}

// ================= Q5 =================
let q5StepsOk = false;
function checkQ5Steps() {
  const im = numVal('q5-im'), rm = numVal('q5-rm'), vn = numVal('q5-vn'), pn = numVal('q5-pn');
  const ok = approx(im, 0.5, 0.05) && approx(rm, 12, 0.05) && approx(vn, 12, 0.05) && approx(pn, 6, 0.05);
  if (ok) {
    fb('q5-fb', '✔ כל השלבים נכונים!', true);
    document.getElementById('q5-code-wrap').classList.remove('hidden');
    q5StepsOk = true;
  } else {
    fb('q5-fb', '✘ יש טעות באחד השלבים.', false);
  }
}
function checkQ5Code() {
  if (!q5StepsOk) return;
  const code = [val('q5-d1'), val('q5-d2'), val('q5-d3'), val('q5-d4')].join('');
  if (code === '0226') {
    fb('q5-code-fb', '✔ תאורת החירום פועלת!', true);
    markSolved(6);
  } else {
    fb('q5-code-fb', '✘ קוד שגוי.', false);
  }
}

// ================= Q6 =================
let q6StepsOk = false;
function checkQ6Steps() {
  const e = numVal('q6-e'), edir = val('q6-edir');
  const a = numVal('q6-a'), adir = val('q6-adir');
  const t = numVal('q6-t');
  const ok = approx(e, 565, 0.05) && edir === 'up' &&
             approx(a, 9.92, 0.08) && adir === 'down' &&
             approx(t, 2.01, 0.08);
  if (ok) {
    fb('q6-fb', '✔ כל החישובים נכונים!', true);
    document.getElementById('q6-code-wrap').classList.remove('hidden');
    q6StepsOk = true;
  } else {
    fb('q6-fb', '✘ יש טעות בחישוב או בכיוון. נסו שוב.', false);
  }
}
function checkQ6Code() {
  if (!q6StepsOk) return;
  const code = [val('q6-d1'), val('q6-d2'), val('q6-d3')].join(',');
  if (code === '5,9,2') {
    fb('q6-code-fb', '✔ הדלת נפתחה!', true);
    markSolved(7);
  } else {
    fb('q6-code-fb', '✘ קוד שגוי.', false);
  }
}

// ================= Q7 =================
function checkQ7() {
  const v = numVal('q7-e');
  if (approx(v, 6, 0.02)) {
    fb('q7-fb', '✔ המתג הופעל, המערכת חוזרת לעבוד!', true);
    markSolved(8);
  } else {
    fb('q7-fb', '✘ נסו שוב.', false);
  }
}

// ================= Q8 =================
const Q8_WORDS = {
  w1: ['זרם', 'זרםחשמלי'],
  w2: ['קצר', 'קצרחשמלי'],
  w3: ['מטעןבוחן'],
  w4: ['מתח'],
  w5: ['חוקיקירכהוף', 'קירכהוף'],
  w6: ['אמפרמטר'],
  w7: ['אוהם', 'אום'],
  w8: ['וולטמטר'],
};
let q8WordsOk = false;
function checkQ8Words() {
  let allOk = true;
  const wrongNums = [];
  for (const key in Q8_WORDS) {
    const input = document.getElementById(`q8-${key}`);
    const v = normText(input.value);
    const isRight = Q8_WORDS[key].includes(v);
    input.style.borderColor = isRight ? '#3a7d44' : '#a3271e';
    if (!isRight) {
      allOk = false;
      wrongNums.push(key.replace('w', ''));
    }
  }
  if (allOk) {
    fb('q8-fb', '✔ כל המילים נכונות!', true);
    document.getElementById('q8-msg-wrap').classList.remove('hidden');
    q8WordsOk = true;
  } else {
    fb('q8-fb', `✘ המילים השגויות: ${wrongNums.join(', ')}`, false);
  }
}
function checkQ8Message() {
  if (!q8WordsOk) return;
  const m = normText(val('q8-msg'));
  if (m === normText('מצב חירום')) {
    fb('q8-msg-fb', '✔ ההודעה נשלחה!', true);
    markSolved(9);
  } else {
    fb('q8-msg-fb', '✘ ההודעה שגויה.', false);
  }
}

// ================= Q9 =================
const Q9_C1 = [22, 21, 12, 8, 6];
const Q9_C2 = [13, 10, 19, 6, 13];
let q9CurrentsOk = false;
function checkQ9Currents() {
  let ok = true;
  Q9_C1.forEach((expected, idx) => {
    if (!approx(numVal(`q9-1-${idx+1}`), expected, 0.03)) ok = false;
  });
  Q9_C2.forEach((expected, idx) => {
    if (!approx(numVal(`q9-2-${idx+1}`), expected, 0.03)) ok = false;
  });
  if (ok) {
    fb('q9-fb', '✔ כל הזרמים נכונים!', true);
    document.getElementById('q9-msg-wrap').classList.remove('hidden');
    q9CurrentsOk = true;
  } else {
    fb('q9-fb', '✘ יש טעות באחד הזרמים.', false);
  }
}
function checkQ9Message() {
  if (!q9CurrentsOk) return;
  const m = normText(val('q9-msg'));
  if (m === normText('תשלחו מיקום')) {
    fb('q9-msg-fb', '✔ ההודעה פוענחה בהצלחה!', true);
    markSolved(10);
  } else {
    fb('q9-msg-fb', '✘ הפענוח שגוי.', false);
  }
}

// ================= Q10 =================
(function buildQ10Grid() {
  const grid = document.getElementById('q10-grid');
  if (!grid) return;
  for (let i = 1; i <= 9; i++) {
    const b = document.createElement('button');
    b.className = 'switch-btn';
    b.textContent = i;
    b.onclick = () => chooseQ10(i, b);
    grid.appendChild(b);
  }
})();
function chooseQ10(n, btn) {
  document.querySelectorAll('#q10-grid .switch-btn').forEach(b => b.classList.remove('selected-correct','selected-wrong'));
  if (n === 2) {
    btn.classList.add('selected-correct');
    fb('q10-fb', '✔ מערכת הניווט הופעלה!', true);
    markSolved(11);
  } else {
    btn.classList.add('selected-wrong');
    fb('q10-fb', '✘ לא המתג הנכון. נסו שוב.', false);
  }
}

// ================= Q11 =================
function checkQ11() {
  const lat = [val('q11-lat1'), val('q11-lat2'), val('q11-lat4'), val('q11-lat5')];
  const lon = [val('q11-lon2'), val('q11-lon3'), val('q11-lon5'), val('q11-lon6'), val('q11-lon8')];
  const expectedLat = ['5','8','6','0'];
  const expectedLon = ['5','9','7','6','3'];
  const ok = lat.join(',') === expectedLat.join(',') && lon.join(',') === expectedLon.join(',');
  if (ok) {
    fb('q11-fb', '✔ הקואורדינטות נשלחו למפקדה!', true);
    markSolved(12);
  } else {
    fb('q11-fb', '✘ יש טעות בקואורדינטות. בדקו את הזרמים שוב.', false);
  }
}

// ================= Q12 =================
function checkQ12() {
  const m = normText(val('q12-base'));
  if (m === normText('פרל הארבור')) {
    fb('q12-fb', '✔ הבסיס פוענח!', true);
    markSolved(13);
  } else {
    fb('q12-fb', '✘ השם שגוי.', false);
  }
}

// ================= Q13 =================
function checkQ13() {
  const ok = val('q13-geo1') === 'צפון' && val('q13-mag1') === 'דרומי' &&
             val('q13-geo2') === 'דרום' && val('q13-mag2') === 'צפוני' &&
             val('q13-b') === 'צפוני';
  if (ok) {
    fb('q13-fb', '✔ מסלול השייט נקבע!', true);
    markSolved(14);
  } else {
    fb('q13-fb', '✘ יש טעות באחת הבחירות.', false);
  }
}

// ================= Q14 =================
function checkQ14() {
  const v = numVal('q14-v');
  if (approx(v, 1000, 0.02)) {
    fb('q14-fb', '✔ הפרופלור פועל!', true);
    markSolved(15);
  } else {
    fb('q14-fb', '✘ נסו שוב. V=√(P·R), ובדקו שהערך בטווח הסוללה.', false);
  }
}

// ================= Q15 =================
function checkQ15() {
  const dir = val('q15-dir');
  const n = numVal('q15-n');
  if (dir === 'ccw' && approx(n, 3, 0.01)) {
    fb('q15-fb', '✔ ההגה שוחרר!', true);
    markSolved(16);
  } else {
    fb('q15-fb', '✘ נסו שוב.', false);
  }
}

// ================= Q16 =================
let q16RhoOk = false;
function checkQ16Resistivity() {
  const r1 = numVal('q16-rho1'), r2 = numVal('q16-rho2'), r3 = numVal('q16-rho3');
  const ok = approx(r1, 1.6, 0.1) && approx(r2, 2.65, 0.05) && approx(r3, 9.7, 0.05);
  if (ok) {
    fb('q16-fb', '✔ כל הסגוליות חושבו נכון!', true);
    document.getElementById('q16-anchor-wrap').classList.remove('hidden');
    q16RhoOk = true;
  } else {
    fb('q16-fb', '✘ יש טעות בחישוב. R=V/I, ρ=RA/L.', false);
  }
}
function chooseQ16(n) {
  if (!q16RhoOk) return;
  document.querySelectorAll('#q16-anchor-wrap .btn-choice').forEach(b => b.classList.remove('selected-correct','selected-wrong'));
  const btn = document.getElementById(`q16-a${n}`);
  if (n === 3) {
    btn.classList.add('selected-correct');
    fb('q16-anchor-fb', '✔ עוגן הברזל נבחר! העוגן הוטל.', true);
    markSolved(17);
  } else {
    btn.classList.add('selected-wrong');
    fb('q16-anchor-fb', '✘ זה לא עוגן הברזל.', false);
  }
}

// ===== init =====
buildProgressTrack();
showSlide(0);
