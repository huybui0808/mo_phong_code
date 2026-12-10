const SELECTION_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Thao tác', 'Sửa & test', 'Thử thách'];
const SELECTION_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Chọn nhánh cập nhật min', 'Theo từng phép so sánh thật ở lượt thứ hai của trace.'],
  ['Giai đoạn 3 · Tự thao tác trên mảng', 'Tìm min ở đoạn chưa xếp, dự đoán rồi tự thực hiện swap.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong chương trình đầy đủ, sau đó chạy các ca test.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
function selectionEscape(value) { return escapeHtml(String(value ?? '')); }

function renderSelectionArray(values, { minIndex = null, selectedIndex = null, activeIndex = null, fixedUntil = -1, selectableFrom = null, picked = [] } = {}) {
  return `<div class="bidir-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', index <= fixedUntil ? 'is-fixed' : '', index === minIndex ? 'is-min' : '',
      index === selectedIndex ? 'is-selected' : '', index === activeIndex ? 'is-active' : '', picked.includes(index) ? 'is-picked' : ''].filter(Boolean).join(' ');
    const content = `<b>${selectionEscape(value)}</b><small>a[${index}]</small>${index === minIndex ? '<i class="bidir-value-badge min">MIN</i>' : ''}`;
    if (selectableFrom !== null) return `<button type="button" class="${classes}" data-selection-action="array-cell" data-index="${index}" aria-label="a[${index}] bằng ${value}" ${index < selectableFrom ? 'disabled' : ''}>${content}</button>`;
    return `<div class="${classes}" aria-label="a[${index}] bằng ${value}">${content}</div>`;
  }).join('')}</div>`;
}

function renderSelectionTemplateLine(line, slotStates) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = SELECTION_FILL_SLOTS.findIndex(item => item.id === id) + 1;
    const pieceId = selectionPracticeSession.program.fill[id];
    const piece = SELECTION_FILL_BANK.find(item => item.id === pieceId);
    const result = slotStates[id];
    const state = result ? result.correct ? 'is-correct' : 'is-wrong' : '';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${selectionEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<span class="bidir-slot-wrap"><button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state} ${selectionPracticeSession.interaction.selectedSlot === id ? 'is-selected' : ''}" data-selection-action="fill-slot" data-slot="${id}" aria-label="${slotLabel}" title="Vị trí trống">${piece ? selectionEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}</button>${piece ? `<button type="button" class="bidir-slot-clear" data-selection-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</button>` : ''}</span>`;
  }).join('');
}

function renderSelectionStageOne() {
  const session = selectionPracticeSession;
  const fill = session.program.fill;
  const feedback = session.interaction.fillFeedback || {};
  const filled = Object.keys(fill).length;
  const source = buildSelectionTemplate(session.program.input);
  const reviewed = session.interaction.fillReviewVisible;
  const isComplete = session.progress.completedStages[0];
  const resultTitle = reviewed ? isComplete ? 'Ghép đúng chương trình' : 'Còn vị trí cần sửa' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage || 'Thử đặt lại các mảnh được đánh dấu.' : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${isComplete ? 'primary-button' : 'small-button'}" type="button" data-selection-action="${isComplete ? 'next-stage' : 'retry-fill'}">${isComplete ? 'Sang giai đoạn 2 →' : 'Ghép lại →'}</button>` : '';
  return `<section class="bidir-step-one selection-step-one">
    <div class="bidir-code-card bidir-code-card-primary">
      <div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>selection.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${filled}/${SELECTION_FILL_SLOTS.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Selection Sort; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderSelectionTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${SELECTION_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${SELECTION_FILL_BANK.map(piece => {
          const used = Object.values(fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${piece.text.length > 24 ? 'is-wide' : ''} ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-selection-action="fill-piece" data-piece="${piece.id}" aria-pressed="${session.interaction.selectedPiece === piece.id}"><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${selectionEscape(piece.text)}</code>${used ? '<small class="bidir-used-mark" aria-hidden="true">✓</small>' : ''}</button>`;
        }).join('')}</div>
        <div class="bidir-bank-status" role="status">${session.interaction.selectedPiece ? 'Đã chọn mảnh code · chạm vào vị trí cần đặt.' : `${filled}/${SELECTION_FILL_SLOTS.length} vị trí · kéo thả hoặc dùng chọn rồi đặt`}</div>
      </div>
      <div class="bidir-fill-back ${reviewed ? (isComplete ? 'is-success' : 'is-error') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? isComplete ? '✓' : '↻' : '·'}</span><h4>${resultTitle}</h4><p>${selectionEscape(resultMessage)}</p>${resultAction}</div>
    </div></aside>
  </section>`;
}

function renderSelectionStageTwo() {
  const session = selectionPracticeSession;
  const events = session.interaction.branchEvents;
  const index = session.interaction.branchIndex;
  const frame = events[index];
  const solved = session.interaction.branchSolved;
  const correct = frame.condition ? 'update' : 'keep';
  const minShown = solved ? frame.minIndexAfter : frame.minIndex;
  const source = session.program.filledSource;
  const parsed = parseSelectionSource(source);
  const progress = Math.round((index + (solved ? 1 : 0)) / events.length * 100);
  return `<section class="bidir-step-two bidir-branch-game">
    <div class="bidir-branch-progress"><span>LƯỢT i = ${frame.i} · QUÉT TỪ j = ${frame.j}</span><b>${index + (solved ? 1 : 0)}/${events.length} phép so sánh</b><div role="progressbar" aria-label="Tiến độ chọn nhánh" aria-valuemin="0" aria-valuemax="${events.length}" aria-valuenow="${index + (solved ? 1 : 0)}"><i style="width:${progress}%"></i></div></div>
    <div class="bidir-branch-layout"><section class="bidir-branch-stage"><div class="bidir-card-heading"><span><i>01</i><b>Trạng thái trace</b></span><small>a[${frame.j}] = ${frame.candidate}</small></div>
      <p class="bidir-branch-prompt">So <b>${frame.candidate}</b> với min hiện tại <b>${frame.currentMin}</b>. Nhánh nào chạy?</p>
      ${renderSelectionArray(frame.arr, { minIndex: minShown, activeIndex: frame.j, fixedUntil: frame.i - 1 })}
      <div class="bidir-branch-variables"><span>i <b>${frame.i}</b></span><span>j <b>${frame.j}</b></span><span>minIndex <b>${minShown}</b></span></div>
      <h4>Chọn kết quả của điều kiện</h4><div class="bidir-branch-choices">
        <button type="button" data-selection-action="branch-answer" data-choice="update" ${solved ? 'disabled' : ''}><b>Cập nhật minIndex</b></button>
        <button type="button" data-selection-action="branch-answer" data-choice="keep" ${solved ? 'disabled' : ''}><b>Giữ minIndex</b></button>
      </div>
      ${solved ? `<div class="bidir-branch-feedback is-good" role="status">${correct === 'update' ? `Đúng · minIndex chuyển từ ${frame.minIndex} sang ${frame.minIndexAfter}.` : `Đúng · điều kiện sai, minIndex giữ ở ${frame.minIndex}.`}</div>` : session.interaction.branchFeedback ? `<div class="bidir-branch-feedback is-error" role="status">${selectionEscape(session.interaction.branchFeedback)}</div>` : ''}
      <div class="bidir-branch-actions"><span>${solved ? 'Đã đối chiếu với trace' : 'Chọn nhánh để tiếp tục'}</span>${solved ? `<button class="primary-button" type="button" data-selection-action="branch-next">${index === events.length - 1 ? 'Sang thao tác →' : 'Phép so sánh tiếp →'}</button>` : ''}</div>
    </section><aside class="bidir-branch-source"><div class="bidir-card-heading"><span><i>02</i><b>Code đang chạy</b></span><small>C++17</small></div>
      <div class="bidir-branch-code" aria-label="Dòng code đang chạy">${source.slice(parsed.lines.seed, parsed.lines.update + 1).map((line, offset) => { const lineIndex = parsed.lines.seed + offset; const active = !solved && lineIndex === parsed.lines.condition; const executed = solved && [parsed.lines.condition, ...(frame.condition ? [parsed.lines.update] : [])].includes(lineIndex); return `<div class="${active ? 'is-active' : executed ? 'is-executed' : ''}"><span>${String(lineIndex + 1).padStart(2, '0')}</span><code>${selectionEscape(line)}</code></div>`; }).join('')}</div>
      <p class="bidir-branch-code-note">${solved ? `Kết quả trace: ${frame.condition ? `minIndex = ${frame.minIndexAfter}` : 'không cập nhật'}.` : 'Đọc giá trị trong mảng rồi quyết định điều kiện trước khi xem kết quả.'}</p>
      <div class="bidir-branch-bridge"><b>Cầu nối sang thao tác</b><span>Các quyết định này tìm ra min cho đúng lượt mà bạn sẽ tự swap ở giai đoạn kế.</span></div>
    </aside></div></section>`;
}

function renderSelectionStageThree() {
  const session = selectionPracticeSession;
  const action = session.interaction.action;
  const checkpoint = session.interaction.checkpoint;
  const minIndex = action.substage === 'done' ? null : action.expectedMin;
  const selectedIndex = action.substage === 'select-min' ? action.selectedMin : null;
  const messages = {
    'select-min': `Chọn min trong đoạn chưa xếp a[${checkpoint.i}…${checkpoint.arr.length - 1}].`,
    predict: `Dự đoán hai giá trị sau khi đổi a[${checkpoint.i}] với a[${action.expectedMin}].`,
    'select-swap': `Chọn hai ô cần đổi để đưa min về vị trí i = ${checkpoint.i}.`,
    done: 'Bạn đã trực tiếp đổi hai ô trên mảng của trace.',
  };
  let controls = '';
  if (action.substage === 'select-min') controls = `<button class="primary-button" type="button" data-selection-action="confirm-min" ${Number.isInteger(action.selectedMin) ? '' : 'disabled'}>Xác nhận min</button>`;
  else if (action.substage === 'predict') controls = `<div class="bidir-prediction"><label>a[${checkpoint.i}] nhận <input type="number" step="1" data-selection-prediction="left" value="${selectionEscape(action.prediction.left)}" aria-label="Dự đoán giá trị ở đầu đoạn" /></label><label>a[${action.expectedMin}] nhận <input type="number" step="1" data-selection-prediction="right" value="${selectionEscape(action.prediction.right)}" aria-label="Dự đoán giá trị ở vị trí min" /></label><button class="primary-button" type="button" data-selection-action="check-prediction">Đối chiếu dự đoán</button></div>`;
  else if (action.substage === 'select-swap') controls = `<button class="primary-button" type="button" data-selection-action="perform-swap" ${action.pickedSwap.length === 2 ? '' : 'disabled'}>Thực hiện swap</button>`;
  else controls = '<button class="primary-button" type="button" data-selection-action="next-stage">Sang phần sửa lỗi →</button>';
  return `<section class="bidir-step-three"><div class="bidir-array-card bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Mảng ở checkpoint i = ${checkpoint.i}</b></span><small>lượt 2/${checkpoint.arr.length - 1}</small></div>
      <div class="bidir-checkpoint"><div><b>Đoạn đang xét</b><span>[${checkpoint.i}, ${checkpoint.arr.length - 1}]</span></div><p>${selectionEscape(messages[action.substage])}</p></div>
      ${renderSelectionArray(action.values, { minIndex, selectedIndex, activeIndex: ['select-min', 'done'].includes(action.substage) ? null : checkpoint.i,
        fixedUntil: action.substage === 'done' ? checkpoint.i : checkpoint.i - 1,
        selectableFrom: ['select-min', 'select-swap'].includes(action.substage) ? checkpoint.i : null, picked: action.pickedSwap })}
      ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${selectionEscape(action.feedback.title)}</b><span>${selectionEscape(action.feedback.message)}</span></div>` : ''}
      <div class="bidir-action-row">${controls}</div></div>
    <aside class="bidir-action-notes"><div class="bidir-card-heading"><span><i>02</i><b>Giá trị cần xác định</b></span><small>chạm để chọn</small></div>
      <div class="bidir-variable-grid"><div><small>i</small><b>${checkpoint.i}</b></div><div><small>minIndex trace</small><b>${action.expectedMin ?? '—'}</b><small>${Number.isInteger(action.expectedMin) ? `giá trị ${checkpoint.arr[action.expectedMin]}` : 'đang tìm'}</small></div><div><small>Thao tác</small><b>1 swap</b></div></div>
      <div class="bidir-branch-bridge"><b>Cách tự kiểm</b><span>Tìm min trong phần bên phải vùng đã xếp, rồi đưa nó về ô i. Mảng sẽ đổi ngay sau khi thao tác đúng.</span></div>
    </aside></section>`;
}

function renderSelectionStageFour() {
  const session = selectionPracticeSession;
  const assessment = session.assessment;
  const repair = assessment.repairSource;
  const inputLines = new Set(assessment.repairLineIndices);
  const correctLines = assessment.repairConfirmedLines;
  const results = assessment.testResults;
  const passed = [...results.values()].filter(item => item.pass).length;
  return `<section class="bidir-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>selection.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.values(correctLines).filter(Boolean).length}/2 đúng</small></div>
      <div class="bidir-repair-editor" role="group" aria-label="Chương trình đầy đủ với hai dòng có thể sửa">${repair.map((line, index) => inputLines.has(index)
        ? `<div class="bidir-repair-code-line is-editing ${correctLines[index] ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-selection-code-indent" style="width:${line.match(/^ */)[0].length}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-selection-repair-line="${index}" value="${selectionEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`
        : `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${selectionEscape(line)}</code></div>`).join('')}</div>
      ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(correctLines).filter(Boolean).length}/2 dòng đúng</b><span>${selectionEscape(assessment.repairFeedback)}</span></div>` : ''}
      <div class="bidir-action-row"><button class="primary-button" type="button" data-selection-action="check-repair">Kiểm tra hai dòng</button></div></div>
    <aside class="bidir-tests-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${results.size}/${SELECTION_TEST_CASES.length} ca đã chạy</small></div>
      <p>Sửa đúng code rồi chạy cả ca thường, trùng, số âm và biên.</p><div class="bidir-test-result-list">${SELECTION_TEST_CASES.map(test => {
        const result = results.get(test.id);
        return `<article class="bidir-test-result ${result ? result.pass ? 'is-pass' : 'is-fail' : ''}"><header><b>${selectionEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span></header><p>Input: [${test.values.join(', ')}]</p>${result ? `<small>Ra [${result.output.join(', ')}] · cần [${result.expected.join(', ')}]</small>` : ''}</article>`;
      }).join('')}</div>
      ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${SELECTION_TEST_CASES.length} ca đạt</b><span>${selectionEscape(assessment.testMessage)}</span></div>` : ''}
      <div class="bidir-action-row"><button class="primary-button" type="button" data-selection-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${SELECTION_TEST_CASES.length} ca test</button>${results.size === SELECTION_TEST_CASES.length && passed === SELECTION_TEST_CASES.length ? '<button class="primary-button" type="button" data-selection-action="next-stage">Sang thử thách →</button>' : ''}</div>
    </aside></section>`;
}

function renderSelectionStageFive() {
  return renderPracticeFinalChallenge('selection', selectionPracticeSession, selectionEscape, renderSelectionPractice, 'selection');
}

function renderSelectionCompletion() {
  return renderPracticeFinalCompletion(selectionPracticeSession, 'selection', selectionEscape, 'selection');
}

function renderSelectionPractice() {
  const session = selectionPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  const completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Selection Sort';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · SẮP XẾP MỘT CHIỀU';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép code, đọc nhánh min, tự đổi chỗ, sửa chương trình và vượt thử thách bằng dữ liệu mới.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : SELECTION_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : SELECTION_STAGE_INTROS[stage][1];
  const percent = completed ? 100 : stage * 20;
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${SELECTION_STAGE_NAMES[stage]}`;
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = SELECTION_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${selectionEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-selection-session .bidir-data-pill');
  if (pill) pill.textContent = `DỮ LIỆU · ${session.program.input.join(', ')}`;
  const renderers = [renderSelectionStageOne, renderSelectionStageTwo, renderSelectionStageThree, renderSelectionStageFour, renderSelectionStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderSelectionCompletion() : renderers[stage]();
}
