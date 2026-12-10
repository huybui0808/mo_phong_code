const LINEAR_PRACTICE_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Tự quét mảng', 'Sửa & test', 'Thử thách'];
const LINEAR_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Chọn nhánh thật', 'Đọc bốn phép so sánh trong trace rồi chọn tiếp tục hay dừng.'],
  ['Giai đoạn 3 · Tự quét mảng', 'Lần lượt chọn phần tử hiện tại, so sánh và quyết định bước kế.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong chương trình đầy đủ rồi chạy tám ca dữ liệu.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];

function linearPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderLinearArray(values, { current = -1, selected = -1, found = -1, interactive = false } = {}) {
  return `<div class="bidir-array practice-linear-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', index === current ? 'is-mid' : '', index === selected ? 'is-picked' : '', index === found ? 'is-found' : ''].filter(Boolean).join(' ');
    const label = `${index === current ? 'đang xét, ' : ''}${index === found ? 'đã tìm thấy, ' : ''}a[${index}] bằng ${value}`;
    if (!interactive) return `<div class="${classes}" aria-label="${linearPracticeEscape(label)}"><b>${value}</b><small>a[${index}]</small></div>`;
    return `<button type="button" class="${classes}" data-linear-action="array-cell" data-index="${index}" aria-label="${linearPracticeEscape(label)}" ${found >= 0 ? 'disabled' : ''}><b>${value}</b><small>a[${index}]</small></button>`;
  }).join('')}</div>`;
}

function renderLinearTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = LINEAR_PRACTICE_FILL_SLOTS.findIndex(item => item.id === id) + 1;
    const piece = LINEAR_PRACTICE_FILL_BANK.find(item => item.id === linearPracticeSession.program.fill[id]);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${linearPracticeEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-linear-action="slot" data-slot="${id}" aria-label="${slotLabel}" title="Vị trí trống">${piece ? linearPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-linear-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</span>` : ''}</button>`;
  }).join('');
}

function renderLinearStageOne() {
  const session = linearPracticeSession;
  const feedback = session.interaction.fillFeedback;
  const reviewed = session.interaction.fillReviewVisible;
  const source = buildLinearPracticeTemplate(session.program.values, session.program.target);
  const isComplete = session.progress.completedStages[0];
  const resultTitle = reviewed ? session.interaction.fillError ? 'Cần ghép lại' : 'Lượt quét đã sẵn sàng' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${isComplete ? 'primary-button' : 'small-button'}" type="button" data-linear-action="${isComplete ? 'next-stage' : 'retry-fill'}">${isComplete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-linear-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>linear-search.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${Object.keys(session.program.fill).length}/${LINEAR_PRACTICE_FILL_SLOTS.length} mảnh</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Linear Search; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderLinearTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${LINEAR_PRACTICE_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${LINEAR_PRACTICE_FILL_BANK.map(piece => {
          const used = Object.values(session.program.fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-linear-action="piece" data-piece="${piece.id}" aria-label="${linearPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${linearPracticeEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-action-row"><span class="bidir-inline-status">Kéo mảnh vào code hoặc chọn mảnh rồi chọn ô.</span><span>${Object.keys(session.program.fill).length}/${LINEAR_PRACTICE_FILL_SLOTS.length} mảnh đã đặt</span></div>
      </div><div class="bidir-fill-back ${reviewed ? (session.interaction.fillError ? 'is-error' : 'is-success') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? session.interaction.fillError ? '!' : '✓' : '·'}</span><b>${resultTitle}</b><p>${linearPracticeEscape(resultMessage)}</p>${resultAction}</div>
    </div></aside>
  </section>`;
}

function renderLinearStageTwo() {
  const session = linearPracticeSession;
  const state = session.interaction;
  const frame = session.execution.branchEvents[state.branchIndex];
  const choices = [['continue', 'Tiếp tục · xét i kế'], ['found', 'Đã khớp · lưu i và dừng']];
  return `<section class="bidir-trace-workspace practice-linear-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint practice-linear-question"><div class="bidir-card-heading"><span><i>01</i><b>Phép so sánh ${state.branchIndex + 1}/${session.execution.branchEvents.length}</b></span><small>i = ${frame.index}</small></div>
    ${renderLinearArray(frame.values, { current: frame.index })}<h4>a[${frame.index}] = ${frame.value} · target = ${frame.target}</h4><p>Chọn kết quả của phép so sánh tại vị trí đang xét.</p>
    <div class="bidir-choice-grid">${choices.map(([id, label]) => `<button type="button" class="small-button" data-linear-action="branch" data-choice="${id}" ${state.branchSolved ? 'disabled' : ''}>${label}</button>`).join('')}</div>
    ${state.branchResult ? `<div class="bidir-feedback ${state.branchResult.good ? 'is-good' : 'is-error'}" role="status"><b>${state.branchResult.good ? 'Đúng nhánh' : 'Thử lại'}</b><span>${linearPracticeEscape(state.branchResult.message)}</span></div>` : ''}
    ${state.branchSolved ? `<button type="button" class="primary-button" data-linear-action="branch-next">${state.branchIndex === session.execution.branchEvents.length - 1 ? 'Tự quét mảng →' : 'Phép so sánh tiếp →'}</button>` : ''}
    <p class="linear-practice-note">Mỗi câu lấy từ trace chạy thật trên [${session.program.values.join(', ')}], target = ${session.program.target}.</p></article></div>
    <aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>Code và dòng đang chạy</b></span><small>${frame.equal ? 'đã khớp' : 'chưa khớp'}</small></div><div class="bidir-code-list">${session.execution.result.source.map((line, index) => `<div class="bidir-code-rail-line ${index === frame.line ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></aside></section>`;
}

function renderLinearStageThree() {
  const session = linearPracticeSession;
  const action = session.interaction.action;
  const index = Math.min(action.index, action.values.length - 1);
  const value = action.done && action.foundIndex < 0 ? null : action.values[index];
  const compareLine = session.execution.challengeSource.findIndex(line => line.includes('if (a[i]'));
  const activeLine = action.lastLine ?? compareLine;
  return `<section class="bidir-step-three practice-linear-step-three"><div class="bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Quét target = ${action.target}</b></span><small>${action.done ? 'hoàn tất' : `bước ${action.index + 1}/${action.values.length}`}</small></div>
    ${renderLinearArray(action.values, { current: action.done ? -1 : index, selected: action.selectedIndex ?? -1, found: action.foundIndex, interactive: true })}
    <p class="bidir-action-instruction">${action.done ? linearPracticeEscape(action.message) : `Bắt đầu ở i = ${action.index}. Chọn a[${action.index}] rồi quyết định có bằng target ${action.target} không.`}</p>
    ${!action.done ? `<div class="linear-practice-actions"><button type="button" class="small-button" data-linear-action="scan" data-choice="continue" ${action.selectedIndex === null ? 'disabled' : ''}>Chưa khớp · tiếp tục</button><button type="button" class="small-button" data-linear-action="scan" data-choice="found" ${action.selectedIndex === null ? 'disabled' : ''}>Đã khớp · dừng</button></div>` : ''}
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${linearPracticeEscape(action.feedback.title)}</b><span>${linearPracticeEscape(action.feedback.message)}</span></div>` : ''}
    ${action.done ? '<button type="button" class="primary-button" data-linear-action="next-stage">Sang giai đoạn 4 →</button>' : ''}
  </div><aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>Dòng thao tác tương ứng</b></span><small>${action.done ? action.foundIndex >= 0 ? 'dừng sau khớp' : 'không tìm thấy' : 'đang quét'}</small></div><div class="bidir-code-list">${session.execution.challengeSource.map((line, lineIndex) => `<div class="bidir-code-rail-line ${lineIndex === activeLine ? 'is-active' : ''}"><span>${String(lineIndex + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div><p class="linear-practice-note">${action.done ? `Đã xét ${action.foundIndex >= 0 ? action.foundIndex + 1 : action.values.length} phần tử.` : `${value === null ? '' : `Giá trị hiện tại: ${value}.`} Mỗi ô chỉ được kiểm tra một lần.`}</p></aside></section>`;
}

function renderLinearStageFour() {
  const session = linearPracticeSession;
  const assessment = session.assessment;
  const editable = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-linear-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>linear-search.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng</small></div>
    <div class="bidir-repair-editor" role="group" aria-label="Chương trình Linear Search đầy đủ">${assessment.repairSource.map((line, index) => {
      if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
      const confirmed = assessment.repairConfirmedLines[index] === true;
      const indent = line.match(/^ */)[0].length;
      return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-linear-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-linear-repair-line="${index}" value="${linearPracticeEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
    }).join('')}</div>
    ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng</b><span>${linearPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
    <div class="bidir-action-row"><span class="bidir-inline-status">Sửa cận cuối mảng và giá trị khi chưa thấy target.</span><button type="button" class="primary-button" data-linear-action="check-repair">Kiểm tra hai dòng</button></div>
  </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${LINEAR_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Kiểm tra hai đầu mảng, trường hợp không có, số âm, phần tử đơn và lần khớp đầu tiên.</p>
    <div class="bidir-test-result-list">${LINEAR_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${linearPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>[${test.values.join(', ')}] · target = ${test.target}</p>${result ? `<small>Ra ${result.index} · cần ${test.expected}</small>` : ''}</article>`; }).join('')}</div>
    ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${LINEAR_PRACTICE_TEST_CASES.length} ca đạt</b><span>${linearPracticeEscape(assessment.testMessage)}</span></div>` : ''}
    <div class="bidir-action-row"><button type="button" class="primary-button" data-linear-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${LINEAR_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === LINEAR_PRACTICE_TEST_CASES.length && passed === LINEAR_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-linear-action="next-stage">Sang thử thách →</button>' : ''}</div>
  </aside></section>`;
}

function renderLinearStageFive() {
  return renderPracticeFinalChallenge('linear-search', linearSearchPracticeSession, linearPracticeEscape, renderLinearPractice, 'linear');
}

function renderLinearCompletion() {
  return renderPracticeFinalCompletion(linearSearchPracticeSession, 'linear-search', linearPracticeEscape, 'linear');
}

function renderLinearPractice() {
  const session = linearPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  const completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Tìm kiếm tuần tự';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · TÌM KIẾM';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép code, lần theo mảng, sửa lỗi và thử dữ liệu biên.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : LINEAR_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : LINEAR_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${LINEAR_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = LINEAR_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${linearPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-linear-session .bidir-data-pill');
  const values = stage === 2 ? LINEAR_PRACTICE_CHALLENGE_VALUES : session.program.values;
  const target = stage === 2 ? LINEAR_PRACTICE_CHALLENGE_TARGET : session.program.target;
  if (pill) pill.textContent = `DỮ LIỆU · ${values.join(', ')} · target ${target}`;
  const renderers = [renderLinearStageOne, renderLinearStageTwo, renderLinearStageThree, renderLinearStageFour, renderLinearStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderLinearCompletion() : renderers[stage]();
}
