const INSERTION_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Dời phần tử', 'Sửa & test', 'Thử thách'];
const INSERTION_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Chọn nhánh while', 'Theo các phép so sánh thật khi key = 1 đi qua đoạn đã xếp.'],
  ['Giai đoạn 3 · Tự dời và chèn', 'Giữ key, dịch từng ô sang phải rồi đặt key vào đúng khoảng trống.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Khôi phục biên j và vị trí chèn trong chương trình đầy đủ.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
function insertionEscape(value) { return escapeHtml(String(value ?? '')); }

function renderInsertionArray(values, { active = [], selected = [], keyIndex = -1 } = {}) {
  return `<div class="bidir-array practice-insertion-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', active.includes(index) ? 'is-active' : '', selected.includes(index) ? 'is-picked' : '', index === keyIndex ? 'is-key-source' : '', value === null ? 'is-hole' : ''].filter(Boolean).join(' ');
    const label = value === null ? 'ô trống' : `a[${index}] bằng ${value}`;
    return `<button type="button" class="${classes}" data-insertion-action="array-cell" data-index="${index}" aria-label="${label}"><b>${value === null ? '□' : insertionEscape(value)}</b><small>a[${index}]</small></button>`;
  }).join('')}</div>`;
}

function renderInsertionTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = INSERTION_FILL_SLOTS.findIndex(item => item.id === id) + 1;
    const pieceId = insertionPracticeSession.program.fill[id];
    const piece = INSERTION_FILL_BANK.find(item => item.id === pieceId);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${insertionEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state} ${insertionPracticeSession.interaction.selectedSlot === id ? 'is-selected' : ''}" data-insertion-action="slot" data-slot="${id}" aria-label="${slotLabel}" title="Vị trí trống">${piece ? insertionEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-insertion-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</span>` : ''}</button>`;
  }).join('');
}

function renderInsertionStageOne() {
  const session = insertionPracticeSession;
  const filled = session.program.fill;
  const feedback = session.interaction.fillFeedback || {};
  const source = buildInsertionTemplate(session.program.input);
  const reviewed = session.interaction.fillReviewVisible;
  const isComplete = session.progress.completedStages[0];
  const resultTitle = reviewed ? session.interaction.fillError ? 'Còn mảnh chưa đúng' : 'Đã ghép đúng chương trình' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${isComplete ? 'primary-button' : 'small-button'}" type="button" data-insertion-action="${isComplete ? 'next-stage' : 'retry-fill'}">${isComplete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-insertion-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>insertion.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${Object.keys(filled).length}/${INSERTION_FILL_SLOTS.length} mảnh</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Insertion Sort; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderInsertionTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${INSERTION_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${INSERTION_FILL_BANK.map(piece => {
          const used = Object.values(filled).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-insertion-action="piece" data-piece="${piece.id}" aria-label="${insertionEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${insertionEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-bank-status" role="status">${session.interaction.selectedPiece ? 'Đã chọn mảnh code · chạm vào vị trí cần đặt.' : `${Object.keys(filled).length}/${INSERTION_FILL_SLOTS.length} mảnh · ghép đủ sẽ tự kiểm tra`}</div>
      </div>
      <div class="bidir-fill-back ${reviewed ? (session.interaction.fillError ? 'is-error' : 'is-success') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? session.interaction.fillError ? '↺' : '✓' : '·'}</span><b>${resultTitle}</b><p>${insertionEscape(resultMessage)}</p>${resultAction}</div>
    </div></aside>
  </section>`;
}

function renderInsertionStageTwo() {
  const session = insertionPracticeSession;
  const frames = session.execution.branchEvents;
  const index = session.interaction.branchIndex;
  const frame = frames[index];
  const result = session.interaction.branchResult;
  const solved = session.interaction.branchSolved;
  const parsed = session.execution.result.parsed;
  return `<section class="bidir-step-two practice-insertion-step-two"><div class="bidir-branch-card">
    <div class="bidir-card-heading"><span><i>01</i><b>Chèn key = ${frame.key} · i = ${frame.i}</b></span><small>${index + 1}/${frames.length} điều kiện</small></div>
    <div class="bidir-trace-state"><span>${String(index + 1).padStart(2, '0')}</span><div><small>TRẠNG THÁI TRACE</small><b>${frame.inBounds ? `j = ${frame.j} · a[${frame.j}] = ${frame.left}` : `j = ${frame.j} · đã qua đầu mảng`}</b></div><strong>key = ${frame.key}</strong></div>
    <div class="insertion-key-holder"><span>KEY</span><b>${frame.key}</b><small>được giữ ngoài mảng</small></div>
    ${renderInsertionArray(frame.arr, { active: frame.inBounds ? [frame.j] : [] })}
    <p class="bidir-action-instruction">${frame.inBounds ? `a[${frame.j}] ${parsed.compareOperator} key ${frame.key}: chọn kết quả của điều kiện while.` : 'j đã nhỏ hơn 0: chọn kết quả của điều kiện while.'}</p>
    <div class="bidir-action-row"><button type="button" class="primary-button" data-insertion-action="branch" data-choice="shift" ${solved ? 'disabled' : ''}>Dịch sang phải</button><button type="button" class="small-button" data-insertion-action="branch" data-choice="stop" ${solved ? 'disabled' : ''}>Dừng while</button></div>
    ${result ? `<div class="bidir-feedback ${result.good ? 'is-good' : 'is-error'}" role="status"><b>${result.good ? 'Đúng' : 'Chưa đúng'}</b><span>${insertionEscape(result.message)}</span></div>` : ''}
    ${solved ? `<div class="bidir-action-row"><span class="bidir-inline-status">${index + 1}/${frames.length} quyết định đúng.</span><button type="button" class="primary-button" data-insertion-action="branch-next">${index === frames.length - 1 ? 'Sang giai đoạn 3 →' : 'Đọc quyết định tiếp →'}</button></div>` : ''}
  </div><aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>Dòng C++ đang chạy</b></span><small>source map</small></div><div class="bidir-code-list">${session.execution.result.source.map((line, lineIndex) => `<div class="bidir-code-rail-line ${lineIndex === frame.line ? 'is-active' : ''}"><span>${String(lineIndex + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div><p class="insertion-branch-note">Mỗi câu lấy từ một frame <code>compare</code> thật của lượt i = 3; đáp án đúng mới mở quyết định kế tiếp.</p></aside></section>`;
}

function renderInsertionStageThree() {
  const session = insertionPracticeSession;
  const action = session.interaction.action;
  const expectedShift = action.shifts[action.shiftIndex];
  const activeLine = action.substage === 'take' ? session.execution.result.parsed.lines.key
    : action.substage === 'insert' || action.substage === 'done' ? session.execution.result.parsed.lines.insert
      : session.execution.result.parsed.lines.shift;
  const instruction = action.substage === 'take' ? `Nhấc a[${action.keyIndex}] = ${action.key} để giữ làm key.`
    : action.substage === 'shift' ? `Chọn a[${expectedShift.from}] = ${expectedShift.value}, rồi dịch sang ô trống bên phải.`
      : action.substage === 'insert' ? `Các phần tử lớn hơn đã dời đi. Chọn ô trống a[${action.hole}] để chèn key = ${action.key}.`
        : `Mảng sau khi chèn key: ${action.values.join(' · ')}.`;
  const activeCells = action.substage === 'take' ? [action.keyIndex]
    : action.substage === 'shift' ? [expectedShift.from, expectedShift.to]
      : action.substage === 'insert' ? [action.hole] : [];
  const canAct = action.selectedIndex === (action.substage === 'take' ? action.keyIndex : action.substage === 'shift' ? expectedShift?.from : action.hole);
  const actionButton = action.substage === 'take' ? ['hold-key', 'Nhấc key khỏi mảng']
    : action.substage === 'shift' ? ['shift-right', `Dịch a[${expectedShift?.from}] sang phải`]
      : action.substage === 'insert' ? ['insert-key', `Chèn key vào a[${action.hole}]`]
        : ['next-stage', 'Sang giai đoạn 4 →'];
  return `<section class="bidir-step-three practice-insertion-step-three"><div class="bidir-action-array">
    <div class="bidir-card-heading"><span><i>01</i><b>Lượt i = ${action.i} · mảng trực tiếp</b></span><small>${action.substage === 'take' ? 'giữ key' : action.substage === 'shift' ? `${action.shiftIndex}/${action.shifts.length} lần dịch` : action.substage === 'insert' ? 'chèn key' : 'hoàn tất'}</small></div>
    <div class="insertion-key-holder"><span>KEY</span><b>${action.held ? insertionEscape(action.key) : action.substage === 'done' ? 'đã chèn' : 'chưa nhấc'}</b><small>${action.held ? `lấy từ a[${action.keyIndex}]` : action.substage === 'done' ? `đã vào a[${action.hole}]` : 'giá trị cần chèn'}</small></div>
    ${renderInsertionArray(action.values, { active: activeCells, selected: action.selectedIndex === null ? [] : [action.selectedIndex], keyIndex: action.substage === 'take' ? action.keyIndex : -1 })}
    <p class="bidir-action-instruction">${insertionEscape(instruction)}</p>
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${insertionEscape(action.feedback.title)}</b><span>${insertionEscape(action.feedback.message)}</span></div>` : ''}
    <button type="button" class="primary-button" data-insertion-action="${actionButton[0]}" ${action.substage !== 'done' && !canAct ? 'disabled' : ''}>${insertionEscape(actionButton[1])}</button>
  </div><aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>Dòng thao tác tương ứng</b></span><small>${action.substage === 'take' ? 'key' : action.substage === 'insert' || action.substage === 'done' ? 'chèn' : 'dịch'}</small></div><div class="bidir-code-list">${session.program.filledSource.map((line, lineIndex) => `<div class="bidir-code-rail-line ${lineIndex === activeLine ? 'is-active' : ''}"><span>${String(lineIndex + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div><p class="insertion-branch-note">${action.substage === 'done' ? 'Dãy con a[0..3] đã có thứ tự; phần tử còn lại sẽ được kiểm tra ở bộ test.' : 'Mỗi thao tác cập nhật một ô, giữ nguyên key và tổng số phần tử.'}</p></aside></section>`;
}

function renderInsertionStageFour() {
  const session = insertionPracticeSession;
  const assessment = session.assessment;
  const editable = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-insertion-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>insertion.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.keys(assessment.repairConfirmedLines).filter(index => assessment.repairConfirmedLines[index]).length}/2 đúng</small></div>
    <div class="bidir-repair-editor" role="group" aria-label="Chương trình Insertion Sort đầy đủ">${assessment.repairSource.map((line, index) => {
      if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
      const confirmed = assessment.repairConfirmedLines[index] === true;
      const indent = line.match(/^ */)[0].length;
      return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-insertion-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-insertion-repair-line="${index}" value="${insertionEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
    }).join('')}</div>
    ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng</b><span>${insertionEscape(assessment.repairFeedback)}</span></div>` : ''}
    <div class="bidir-action-row"><span class="bidir-inline-status">Kiểm tra biên j và ô nhận key.</span><button type="button" class="primary-button" data-insertion-action="check-repair">Kiểm tra hai dòng</button></div>
  </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${INSERTION_TEST_CASES.length} ca đã chạy</small></div><p>Ca “Key phải về đầu” kiểm tra cả chỉ số 0; các ca khác rà trùng, âm và mảng ngắn.</p>
    <div class="bidir-test-result-list">${INSERTION_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${insertionEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>Input: [${test.values.join(', ')}]</p>${result ? `<small>Ra [${result.output.join(', ')}] · cần [${result.expected.join(', ')}]</small>` : ''}</article>`; }).join('')}</div>
    ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${INSERTION_TEST_CASES.length} ca đạt</b><span>${insertionEscape(assessment.testMessage)}</span></div>` : ''}
    <div class="bidir-action-row"><button type="button" class="primary-button" data-insertion-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${INSERTION_TEST_CASES.length} ca test</button>${assessment.testResults.size === INSERTION_TEST_CASES.length && passed === INSERTION_TEST_CASES.length ? '<button type="button" class="primary-button" data-insertion-action="next-stage">Sang thử thách →</button>' : ''}</div>
  </aside></section>`;
}

function renderInsertionStageFive() {
  return renderPracticeFinalChallenge('insertion', insertionPracticeSession, insertionEscape, renderInsertionPractice, 'insertion');
}

function renderInsertionCompletion() {
  return renderPracticeFinalCompletion(insertionPracticeSession, 'insertion', insertionEscape, 'insertion');
}

function renderInsertionPractice() {
  const session = insertionPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  const completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Insertion Sort';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · SẮP XẾP CHÈN';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép code, chọn nhánh while, dịch phần tử vào ô trống, sửa chương trình và vượt thử thách bằng dữ liệu mới.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : INSERTION_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : INSERTION_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${INSERTION_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = INSERTION_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${insertionEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-insertion-session .bidir-data-pill');
  if (pill) pill.textContent = `DỮ LIỆU · ${session.program.input.join(', ')}`;
  const renderers = [renderInsertionStageOne, renderInsertionStageTwo, renderInsertionStageThree, renderInsertionStageFour, renderInsertionStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderInsertionCompletion() : renderers[stage]();
}
