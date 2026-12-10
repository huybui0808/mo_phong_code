const SUBSTRING_SEARCH_PRACTICE_STAGE_NAMES = Object.freeze(['Ghép code', 'Đọc trace', 'Trượt cửa sổ', 'Sửa & test', 'Thử thách']);
const SUBSTRING_SEARCH_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép bốn mảnh vào đúng dòng; toàn bộ chương trình vẫn hiện.'],
  ['Giai đoạn 2 · Đọc trace', 'Theo từng ký tự trong BANANA và ANA rồi dự đoán nhánh tiếp theo.'],
  ['Giai đoạn 3 · Trượt cửa sổ', 'Tìm CA trong BACABA: đối chiếu từng cặp ký tự và tự trượt cửa sổ.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa điều kiện so sánh trong chương trình đầy đủ rồi chạy tám ca test.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
function substringPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderSubstringTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1], slotNumber = SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.findIndex(slot => slot.id === id) + 1;
    const piece = SUBSTRING_SEARCH_PRACTICE_FILL_BANK.find(item => item.id === substringSearchPracticeSession.program.fill[id]);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-substring-action="slot" data-slot="${id}" aria-label="${piece ? `Vị trí ${slotNumber}: ${substringPracticeEscape(piece.text)}` : `Ô trống ${slotNumber}`}" title="Ô trống">${piece ? substringPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-substring-action="clear-slot" data-slot="${id}" aria-label="Bỏ code khỏi vị trí ${slotNumber}">×</span>` : ''}</button>`;
  }).join('');
}

function renderSubstringSearchStageOne() {
  const session = substringSearchPracticeSession, state = session.interaction;
  const source = buildSubstringSearchPracticeSessionSource(session), total = Object.keys(session.program.fill).length;
  const complete = session.progress.completedStages[0];
  const title = state.fillReviewVisible ? state.fillError ? 'Cần ghép lại' : 'Chương trình đã nối' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const message = state.fillReviewVisible ? state.fillMessage : 'Bốn ô trống nằm trong phần khởi tạo và so khớp.';
  const action = state.fillReviewVisible ? `<button class="${complete ? 'primary-button' : 'small-button'}" type="button" data-substring-action="${complete ? 'next-stage' : 'retry-fill'}">${complete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-frequency-step-one practice-substring-step-one"><div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>substring-search.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${total}/${SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" tabindex="0" aria-label="Toàn bộ chương trình tìm chuỗi con; ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderSubstringTemplateLine(line, state.fillFeedback)}</code></div>`).join('')}</div>
    </div><aside class="bidir-fill-bank-card ${state.fillReviewVisible ? 'is-flipped' : ''}"><div class="bidir-bank-inner"><div class="bidir-fill-front" ${state.fillReviewVisible ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Code có thể dùng</b></span><small>${SUBSTRING_SEARCH_PRACTICE_FILL_BANK.length} lựa chọn</small></div><div class="bidir-fragment-bank">${SUBSTRING_SEARCH_PRACTICE_FILL_BANK.map(piece => `<button type="button" class="bidir-fragment ${state.selectedPiece === piece.id ? 'is-selected' : ''}" data-substring-action="piece" data-piece="${piece.id}" aria-pressed="${state.selectedPiece === piece.id}"><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${substringPracticeEscape(piece.text)}</code></button>`).join('')}</div></div>
      <div class="bidir-fill-back"><div class="bidir-card-heading"><span><b>${title}</b></span></div><p class="bidir-fill-message">${substringPracticeEscape(message)}</p>${action}</div></div></aside></section>`;
}

function renderSubstringCodeRail(source, activeLine, title, status) {
  return `<aside class="bidir-code-card bidir-code-card-compact"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>substring-search.cpp</b></span><span class="bidir-editor-mode">${substringPracticeEscape(title)}</span><small>${substringPracticeEscape(status)}</small></div><div class="bidir-code-rail"><div class="bidir-code-list">${source.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></div></aside>`;
}

function renderSubstringSearchStageTwo() {
  const session = substringSearchPracticeSession, state = session.interaction;
  const event = session.execution.branchEvents[state.branchIndex], feedback = state.branchResult;
  const characterEvent = event.type === 'character';
  const question = characterEvent ? `text[${event.start + event.j}] = ${event.textCharacter} · pattern[${event.j}] = ${event.patternCharacter}` : `${event.j} ${event.phase === 'found' ? '=' : '!='} ${event.pattern.length}`;
  const options = characterEvent
    ? [['match', 'Khớp nhau'], ['different', 'Khác nhau']]
    : [['complete', 'Đã khớp hết'], ['continue', 'Còn ký tự cần tìm']];
  const source = session.execution.result.source;
  return `<section class="bidir-trace-workspace practice-frequency-step-two practice-substring-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint frequency-decision-card"><div class="bidir-card-heading"><span><i>01</i><b>Checkpoint ${state.branchIndex + 1}/${session.execution.branchEvents.length}</b></span><small>${event.type === 'character' ? `cửa sổ ${event.start} · j = ${event.j}` : `cửa sổ ${event.start}`}</small></div>
      <div class="substring-active-pair">${characterEvent
        ? `<div><small>TEXT</small><b>${substringPracticeEscape(event.textCharacter)}</b><span>text[${event.start + event.j}]</span></div><i aria-hidden="true">↔</i><div><small>PATTERN</small><b>${substringPracticeEscape(event.patternCharacter)}</b><span>pattern[${event.j}]</span></div>`
        : `<div><small>ĐÃ KHỚP</small><b>${event.j}</b><span>j</span></div><i aria-hidden="true">vs</i><div><small>ĐỘ DÀI MẪU</small><b>${event.pattern.length}</b><span>pattern.size()</span></div>`}</div>
      <h4>${question}</h4><p>${characterEvent ? 'Hai ký tự ở đúng vị trí này có bằng nhau không?' : 'Vòng lặp đã so khớp đủ mẫu ở cửa sổ hiện tại chưa?'}</p>
      <div class="bidir-choice-grid">${options.map(([choice, label]) => `<button type="button" class="small-button" data-substring-action="branch" data-choice="${choice}" ${state.branchSolved ? 'disabled' : ''}>${label}</button>`).join('')}</div>
      ${feedback ? `<div class="bidir-feedback ${feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${feedback.good ? 'Đúng theo trace' : 'Thử lại'}</b><span>${substringPracticeEscape(feedback.message)}</span></div>` : ''}
      ${state.branchSolved ? `<div class="substring-stage-result">Trace: <b>${event.frame.summary}</b></div><button type="button" class="primary-button" data-substring-action="branch-next">${state.branchIndex === session.execution.branchEvents.length - 1 ? 'Tìm một chuỗi mới →' : 'Sang checkpoint tiếp →'}</button>` : ''}</article></div>
    ${renderSubstringCodeRail(source, event.line, 'Dòng C++ tương ứng', 'đang xét trace')}</section>`;
}

function renderSubstringSearchStageThree() {
  const session = substringSearchPracticeSession, action = session.interaction.action;
  const source = session.execution.challenge.source, parsed = session.execution.challenge.parsed;
  const activeLine = action.needsSlide ? parsed.lines.advance : action.done ? parsed.lines.output : parsed.lines.innerLoop;
  const columns = `repeat(${action.text.length}, minmax(38px, 1fr))`;
  const textCells = [...action.text].map((character, index) => `<div class="substring-cell ${index === action.start + action.j && !action.done ? 'is-current' : ''} ${action.comparisons.some(item => item.textIndex === index) ? 'is-seen' : ''}"><b>${substringPracticeEscape(character)}</b><small>text[${index}]</small></div>`).join('');
  const patternCells = [...action.pattern].map((character, index) => `<div class="substring-cell ${index === action.j && !action.needsSlide && !action.done ? 'is-current' : ''} ${action.comparisons.some(item => item.start === action.start && item.j === index) ? 'is-seen' : ''}"><b>${substringPracticeEscape(character)}</b><small>pattern[${index}]</small></div>`).join('');
  const textCharacter = action.text[action.start + action.j], patternCharacter = action.pattern[action.j];
  const feedback = action.feedback;
  return `<section class="bidir-step-three practice-frequency-step-three practice-substring-step-three"><div class="bidir-action-array substring-direct"><div class="bidir-card-heading"><span><i>01</i><b>Tìm mẫu trong chuỗi mới</b></span><small>${action.done ? 'đã hoàn tất' : `cửa sổ start = ${action.start}`}</small></div>
      <div class="substring-rail-label"><b>TEXT</b><span>${action.text.length} ký tự</span></div><div class="substring-letter-rail" style="grid-template-columns:${columns}">${textCells}</div>
      <div class="substring-rail-label"><b>PATTERN</b><span>đặt tại start = ${action.start} · j = ${action.j}</span></div><div class="substring-letter-rail substring-pattern-rail" style="grid-template-columns:${columns}"><div class="substring-pattern-window" style="grid-column:${action.start + 1} / span ${action.pattern.length};grid-template-columns:repeat(${action.pattern.length},minmax(0,1fr))">${patternCells}</div></div>
      <p class="bidir-action-instruction">${action.needsSlide ? 'Cặp ký tự khác nhau. Trượt cửa sổ sang phải; j bắt đầu lại từ 0.' : action.done ? 'Mọi cửa sổ cần thử đã được xử lý.' : `So sánh text[${action.start + action.j}] với pattern[${action.j}]. Chọn quan hệ rồi cập nhật cửa sổ.`}</p>
      ${!action.done && !action.needsSlide ? `<div class="bidir-choice-grid"><button type="button" class="small-button" data-substring-action="compare-window" data-choice="match">Trùng nhau</button><button type="button" class="small-button" data-substring-action="compare-window" data-choice="different">Khác nhau</button></div>` : ''}
      ${action.needsSlide ? '<button type="button" class="primary-button" data-substring-action="slide-window">Trượt cửa sổ →</button>' : ''}
      ${feedback ? `<div class="bidir-feedback ${feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${action.done ? `found = ${action.found}` : action.needsSlide ? 'Cửa sổ không khớp' : feedback.good ? 'Đã cập nhật j' : 'Thử lại'}</b><span>${substringPracticeEscape(feedback.message)}</span></div>` : ''}
      ${action.done && action.found >= 0 ? `<div class="frequency-finish-banner"><span>✓</span><b>Tìm thấy tại vị trí ${action.found}</b><small>Đã so từng ký tự và giữ đúng chỉ số của cửa sổ đầu tiên.</small></div><button type="button" class="primary-button" data-substring-action="next-stage">Sang giai đoạn 4 →</button>` : ''}
    </div>${renderSubstringCodeRail(source, activeLine, 'Dòng đang thực hiện', action.needsSlide ? '++start · j = 0' : action.done ? 'in found' : 'so ký tự')}</section>`;
}

function renderSubstringRepairCode(source, assessment) {
  return `<div class="bidir-repair-editor" role="group" tabindex="0" aria-label="Toàn bộ chương trình C++ với một dòng có thể sửa">${source.map((line, index) => {
    if (index !== assessment.repairLineIndex) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
    const indent = line.match(/^ */)[0].length;
    return `<div class="bidir-repair-code-line is-editing ${assessment.repairConfirmed ? 'is-confirmed' : assessment.repairError ? 'is-wrong' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-substring-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-substring-repair-line value="${substringPracticeEscape(assessment.repairLineValue)}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
  }).join('')}</div>`;
}

function renderSubstringSearchStageFour() {
  const session = substringSearchPracticeSession, assessment = session.assessment;
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-frequency-step-four practice-substring-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>substring-search.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · một dòng cần sửa</span><small>${assessment.repairConfirmed ? '1/1 đúng' : '0/1 đúng'}</small></div>
      ${renderSubstringRepairCode(assessment.repairSource, assessment)}
      ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${assessment.repairConfirmed ? 'Dòng đúng' : 'Cần sửa'}</b><span>${substringPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
      <div class="bidir-action-row"><span class="bidir-inline-status">Chỉ tăng j khi hai ký tự tương ứng bằng nhau.</span><button type="button" class="primary-button" data-substring-action="check-repair">Kiểm tra dòng sửa</button></div>
    </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Kiểm tra khớp đầu/cuối, cửa sổ chồng lấn và giới hạn độ dài.</p>
      <div class="bidir-test-result-list">${SUBSTRING_SEARCH_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${substringPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>${test.text} · ${test.pattern}</p>${result ? `<small>found = ${result.actual ?? result.error} · cần ${result.expected}</small>` : ''}</article>`; }).join('')}</div>
      ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length} ca đạt</b><span>${substringPracticeEscape(assessment.testMessage)}</span></div>` : ''}
      <div class="bidir-action-row"><button type="button" class="primary-button" data-substring-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length && passed === SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-substring-action="next-stage">Sang thử thách →</button>' : ''}</div>
    </aside></section>`;
}

function renderSubstringSearchStageFive() {
  return renderPracticeFinalChallenge('substring-search', substringSearchPracticeSession, substringPracticeEscape, renderSubstringSearchPractice, 'substring-search');
}

function renderSubstringSearchCompletion() {
  return renderPracticeFinalCompletion(substringSearchPracticeSession, 'substring-search', substringPracticeEscape, 'substring-search');
}

function renderSubstringSearchPractice() {
  const session = substringSearchPracticeSession;
  if (!session) return;
  const { stage, completed } = session.progress;
  $('#bidir-session-title').textContent = 'Tìm chuỗi con';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · CHUỖI';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép chương trình, trượt cửa sổ và kiểm tra chỉ số tìm thấy.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : SUBSTRING_SEARCH_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : SUBSTRING_SEARCH_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${SUBSTRING_SEARCH_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`; $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = SUBSTRING_SEARCH_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index], current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${substringPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-substring-search-session .bidir-data-pill');
  if (pill) {
    const input = stage === 2 ? SUBSTRING_SEARCH_PRACTICE_CHALLENGE : session.program;
    pill.textContent = `TEXT · ${input.text} · PATTERN · ${input.pattern}`;
  }
  const renderers = [renderSubstringSearchStageOne, renderSubstringSearchStageTwo, renderSubstringSearchStageThree, renderSubstringSearchStageFour, renderSubstringSearchStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderSubstringSearchCompletion() : renderers[stage]();
}
