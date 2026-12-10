const ANAGRAM_PRACTICE_STAGE_NAMES = Object.freeze(['Ghép code', 'Theo dấu balance', 'Cân bằng trực tiếp', 'Sửa & test', 'Thử thách']);
const ANAGRAM_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình; các dòng ngoài phạm vi vẫn hiện đầy đủ.'],
  ['Giai đoạn 2 · Theo dấu balance', 'Dùng bốn checkpoint thật để quyết định khi nào cộng và khi nào trừ số dư ký tự.'],
  ['Giai đoạn 3 · Cân bằng trực tiếp', 'Tự xử lý từng ký tự của hai chuỗi mới và cập nhật balance[A/B].'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa vòng duyệt chuỗi thứ hai trong chương trình đầy đủ rồi thử tám cặp chuỗi.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
function anagramPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderAnagramTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1], slotNumber = ANAGRAM_PRACTICE_FILL_SLOTS.findIndex(slot => slot.id === id) + 1;
    const piece = ANAGRAM_PRACTICE_FILL_BANK.find(item => item.id === anagramPracticeSession.program.fill[id]);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-anagram-action="slot" data-slot="${id}" aria-label="${piece ? `Vị trí ${slotNumber}: ${anagramPracticeEscape(piece.text)}` : `Ô trống ${slotNumber}`}" title="Ô trống">${piece ? anagramPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-anagram-action="clear-slot" data-slot="${id}" aria-label="Bỏ code khỏi vị trí ${slotNumber}">×</span>` : ''}</button>`;
  }).join('');
}

function renderAnagramStageOne() {
  const session = anagramPracticeSession, state = session.interaction;
  const source = buildAnagramPracticeSessionSource(session), total = Object.keys(session.program.fill).length;
  const complete = session.progress.completedStages[0];
  const title = state.fillReviewVisible ? state.fillError ? 'Cần ghép lại' : 'Chương trình đã nối' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const message = state.fillReviewVisible ? state.fillMessage : 'Bốn ô trống nằm trong phần đếm balance.';
  const action = state.fillReviewVisible ? `<button class="${complete ? 'primary-button' : 'small-button'}" type="button" data-anagram-action="${complete ? 'next-stage' : 'retry-fill'}">${complete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-frequency-step-one practice-anagram-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>anagram.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${total}/${ANAGRAM_PRACTICE_FILL_SLOTS.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" tabindex="0" aria-label="Toàn bộ chương trình kiểm tra hai chuỗi đảo chữ; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderAnagramTemplateLine(line, state.fillFeedback)}</code></div>`).join('')}</div>
    </div><aside class="bidir-fill-bank-card ${state.fillReviewVisible ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${state.fillReviewVisible ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Code có thể dùng</b></span><small>${ANAGRAM_PRACTICE_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${ANAGRAM_PRACTICE_FILL_BANK.map(piece => {
          const used = Object.values(session.program.fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${state.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-anagram-action="piece" data-piece="${piece.id}" aria-label="${anagramPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${anagramPracticeEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-action-row"><span class="bidir-inline-status">Kéo code vào ô trống hoặc chọn code rồi chọn ô.</span><span>${total}/${ANAGRAM_PRACTICE_FILL_SLOTS.length} vị trí đã đặt</span></div>
      </div><div class="bidir-fill-back ${state.fillReviewVisible ? (state.fillError ? 'is-error' : 'is-success') : ''}" ${state.fillReviewVisible ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${state.fillReviewVisible ? state.fillError ? '!' : '✓' : '·'}</span><b>${title}</b><p>${anagramPracticeEscape(message)}</p>${action}</div>
    </div></aside></section>`;
}

function renderAnagramCodeRail(source, activeLine, title, status) {
  return `<aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>${title}</b></span><small>${status}</small></div><div class="bidir-code-list">${source.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></aside>`;
}

function renderAnagramBalance(balance, pending = null) {
  return `<div class="anagram-practice-balance" aria-label="Số dư ký tự"><span class="section-kicker">BALANCE HIỆN TẠI</span>${['A', 'B'].map(letter => `<div class="anagram-practice-balance-cell ${letter === pending ? 'is-pending' : ''}"><b>${letter}</b><strong>${balance[letter]}</strong><small>balance[${letter}]</small></div>`).join('')}</div>`;
}

function renderAnagramStageTwo() {
  const session = anagramPracticeSession, state = session.interaction;
  const event = session.execution.branchEvents[state.branchIndex], sign = event.side === 'first' ? 1 : -1;
  const before = { ...event.balance, [event.character]: event.balance[event.character] - sign };
  const choiceLabel = event.side === 'first' ? 'Cộng 1 vào balance' : 'Trừ 1 khỏi balance';
  const feedback = state.branchResult;
  const activeLine = event.line;
  return `<section class="bidir-trace-workspace practice-frequency-step-two practice-anagram-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint frequency-decision-card"><div class="bidir-card-heading"><span><i>01</i><b>Checkpoint ${state.branchIndex + 1}/${session.execution.branchEvents.length}</b></span><small>${event.side === 'first' ? 'first' : 'second'}[${event.index}]</small></div>
      <div class="anagram-practice-active-char"><small>ĐANG XỬ LÝ</small><b>${event.character}</b><span>chuỗi ${event.side === 'first' ? 'đầu' : 'sau'}</span></div>
      ${renderAnagramBalance(before, event.character)}
      <h4>balance[${event.character}]</h4><p>Đọc dòng C++ đang xét: ký tự này làm số dư tăng hay giảm một đơn vị?</p>
      <div class="bidir-choice-grid"><button type="button" class="small-button" data-anagram-action="branch" data-choice="increase" ${state.branchSolved ? 'disabled' : ''}>Cộng 1</button><button type="button" class="small-button" data-anagram-action="branch" data-choice="decrease" ${state.branchSolved ? 'disabled' : ''}>Trừ 1</button></div>
      ${feedback ? `<div class="bidir-feedback ${feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${feedback.good ? 'Đúng thao tác' : 'Thử lại'}</b><span>${anagramPracticeEscape(feedback.message)}</span></div>` : ''}
      ${state.branchSolved ? `<div class="anagram-practice-after">Sau thao tác: <b>balance[${event.character}] = ${event.balance[event.character]}</b></div><button type="button" class="primary-button" data-anagram-action="branch-next">${state.branchIndex === session.execution.branchEvents.length - 1 ? 'Cân bằng một cặp mới →' : 'Sang ký tự tiếp →'}</button>` : ''}
      <p class="frequency-practice-note">first cộng tần suất; second trừ tần suất.</p></article></div>
    ${renderAnagramCodeRail(session.execution.result.source, activeLine, 'Dòng C++ tương ứng', state.branchSolved ? choiceLabel : 'đang xét ký tự')}</section>`;
}

function renderAnagramStringRow(side, text, action) {
  const active = action.activeSide === side, selected = new Set(action.selected[side]);
  const name = side === 'first' ? 'Chuỗi đầu · cộng' : 'Chuỗi sau · trừ';
  return `<div class="anagram-practice-string-row ${active ? 'is-active' : 'is-inactive'}"><div class="anagram-practice-string-label"><b>${name}</b><small>${selected.size}/${text.length} ký tự</small></div><div class="anagram-practice-letter-rail" role="group" aria-label="${name}">${[...text].map((character, index) => `<button type="button" class="anagram-practice-letter ${selected.has(index) ? 'is-processed' : ''}" data-anagram-action="character" data-side="${side}" data-index="${index}" aria-label="${name}, ký tự ${character}, vị trí ${index + 1}" ${!active || selected.has(index) || action.done ? 'disabled' : ''}><b>${character}</b><small>${index}</small></button>`).join('')}</div></div>`;
}

function renderAnagramStageThree() {
  const session = anagramPracticeSession, action = session.interaction.action;
  const activeLine = action.done ? session.execution.challenge.parsed.lines.compare
    : action.activeSide === 'first' ? session.execution.challenge.parsed.lines.firstLoop : session.execution.challenge.parsed.lines.secondLoop;
  const status = action.done ? 'so sánh balance' : action.activeSide === 'first' ? 'cộng từ first' : 'trừ từ second';
  return `<section class="bidir-step-three practice-frequency-step-three practice-anagram-step-three"><div class="bidir-action-array anagram-practice-direct"><div class="bidir-card-heading"><span><i>01</i><b>Cân bằng một cặp mới</b></span><small>${action.done ? 'đã hoàn tất' : action.activeSide === 'first' ? '1 · duyệt chuỗi đầu' : '2 · duyệt chuỗi sau'}</small></div>
      ${renderAnagramBalance(action.balance)}
      ${renderAnagramStringRow('first', action.first, action)}
      ${renderAnagramStringRow('second', action.second, action)}
      <p class="bidir-action-instruction">${action.activeSide === 'first' ? 'Chọn từng ký tự của chuỗi đầu để cộng 1 vào balance tương ứng.' : action.done ? 'Đã xử lý cả hai chuỗi.' : 'Chuỗi đầu đã xong; chọn từng ký tự của chuỗi sau để trừ 1.'}</p>
      ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${action.done ? action.same ? 'Cân bằng' : 'Còn số dư' : 'Đã cập nhật balance'}</b><span>${anagramPracticeEscape(action.feedback.message)}</span></div>` : ''}
      ${action.done && action.same ? `<div class="frequency-finish-banner" role="status"><span>✓</span><b>Mọi số dư bằng 0</b><small>${action.first} và ${action.second} có cùng số lần xuất hiện của A và B.</small></div><button type="button" class="primary-button" data-anagram-action="next-stage">Sang giai đoạn 4 →</button>` : ''}
    </div>${renderAnagramCodeRail(session.execution.challenge.source, activeLine, 'Dòng đang thực hiện', status)}</section>`;
}

function renderAnagramRepairCode(source, assessment) {
  return `<div class="bidir-repair-editor" role="group" tabindex="0" aria-label="Toàn bộ chương trình C++ với một dòng có thể sửa">${source.map((line, index) => {
    if (index !== assessment.repairLineIndex) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
    const indent = line.match(/^ */)[0].length;
    return `<div class="bidir-repair-code-line is-editing ${assessment.repairConfirmed ? 'is-confirmed' : assessment.repairError ? 'is-wrong' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-anagram-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-anagram-repair-line value="${anagramPracticeEscape(assessment.repairLineValue)}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
  }).join('')}</div>`;
}

function renderAnagramStageFour() {
  const session = anagramPracticeSession, assessment = session.assessment;
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-frequency-step-four practice-anagram-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>anagram.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · một dòng cần sửa</span><small>${assessment.repairConfirmed ? '1/1 đúng' : '0/1 đúng'}</small></div>
      ${renderAnagramRepairCode(assessment.repairSource, assessment)}
      ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${assessment.repairConfirmed ? 'Dòng đúng' : 'Cần sửa'}</b><span>${anagramPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
      <div class="bidir-action-row"><span class="bidir-inline-status">Chuỗi đầu cộng; chuỗi sau phải trừ số dư.</span><button type="button" class="primary-button" data-anagram-action="check-repair">Kiểm tra dòng sửa</button></div>
    </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${ANAGRAM_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Kiểm tra thứ tự khác nhau, ký tự lặp, số lượng và độ dài chuỗi.</p>
      <div class="bidir-test-result-list">${ANAGRAM_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${anagramPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>${test.first} · ${test.second}</p>${result ? `<small>same = ${result.actual ?? result.error} · cần ${result.expected}</small>` : ''}</article>`; }).join('')}</div>
      ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${ANAGRAM_PRACTICE_TEST_CASES.length} ca đạt</b><span>${anagramPracticeEscape(assessment.testMessage)}</span></div>` : ''}
      <div class="bidir-action-row"><button type="button" class="primary-button" data-anagram-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${ANAGRAM_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === ANAGRAM_PRACTICE_TEST_CASES.length && passed === ANAGRAM_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-anagram-action="next-stage">Sang thử thách →</button>' : ''}</div>
    </aside></section>`;
}

function renderAnagramStageFive() {
  return renderPracticeFinalChallenge('anagram', anagramPracticeSession, anagramPracticeEscape, renderAnagramPractice, 'anagram');
}

function renderAnagramCompletion() {
  return renderPracticeFinalCompletion(anagramPracticeSession, 'anagram', anagramPracticeEscape, 'anagram');
}

function renderAnagramPractice() {
  const session = anagramPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Kiểm tra hai chuỗi đảo chữ';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · HAI CHUỖI';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép chương trình, cập nhật số dư ký tự và kiểm thử các cặp chuỗi.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : ANAGRAM_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : ANAGRAM_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${ANAGRAM_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = ANAGRAM_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index], current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${anagramPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-anagram-session .bidir-data-pill');
  const active = stage === 2 ? ANAGRAM_PRACTICE_CHALLENGE : session.program;
  if (pill) pill.textContent = `CHUỖI · ${active.first} ↔ ${active.second}${stage === 2 ? ' · CẶP MỚI' : ''}`;
  const renderers = [renderAnagramStageOne, renderAnagramStageTwo, renderAnagramStageThree, renderAnagramStageFour, renderAnagramStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderAnagramCompletion() : renderers[stage]();
}
