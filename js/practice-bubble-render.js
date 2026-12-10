const BUBBLE_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Thao tác', 'Sửa & test', 'Thử thách'];
const BUBBLE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Đọc nhánh cặp kề', 'Theo từng phép so sánh thật trong lượt đầu của trace.'],
  ['Giai đoạn 3 · Tự đổi cặp kề', 'Chọn cặp trên checkpoint, dự đoán kết quả rồi trực tiếp đổi chỗ.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong chương trình đầy đủ, sau đó chạy các ca test.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
function bubbleEscape(value) { return escapeHtml(String(value ?? '')); }

function renderBubbleArray(values, { activePair = [], picked = [], disabledBefore = -1 } = {}) {
  return `<div class="bidir-array practice-bubble-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', activePair.includes(index) ? 'is-active' : '', picked.includes(index) ? 'is-picked' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="${classes}" data-bubble-action="array-cell" data-index="${index}" aria-label="a[${index}] bằng ${value}" ${index <= disabledBefore ? 'disabled' : ''}><b>${bubbleEscape(value)}</b><small>a[${index}]</small></button>`;
  }).join('')}</div>`;
}

function renderBubbleTemplateLine(line, filled) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = BUBBLE_FILL_SLOTS.findIndex(item => item.id === id) + 1;
    const pieceId = bubblePracticeSession.program.fill[id];
    const piece = BUBBLE_FILL_BANK.find(item => item.id === pieceId);
    const wrong = filled[id] === false;
    const state = filled[id] === true ? 'is-correct' : wrong ? 'is-wrong' : '';
    const content = piece ? bubbleEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${bubbleEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state} ${bubblePracticeSession.interaction.selectedSlot === id ? 'is-selected' : ''}" data-bubble-action="slot" data-slot="${id}" aria-label="${slotLabel}" title="Vị trí trống">${content}${piece ? `<span class="bidir-slot-clear" data-bubble-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</span>` : ''}</button>`;
  }).join('');
}

function renderBubbleStageOne() {
  const session = bubblePracticeSession;
  const filled = session.program.fill;
  const feedback = session.interaction.fillFeedback || {};
  const reviewed = session.interaction.fillReviewVisible;
  const source = buildBubbleTemplate(session.program.input);
  const isComplete = session.progress.completedStages[0];
  const resultTitle = reviewed ? session.interaction.fillError ? 'Còn mảnh chưa đúng' : 'Đã ghép đúng chương trình' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage || 'Mỗi dòng đã khớp với thuật toán.' : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${isComplete ? 'primary-button' : 'small-button'}" type="button" data-bubble-action="${isComplete ? 'next-stage' : 'retry-fill'}">${isComplete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-bubble-step-one">
    <div class="bidir-code-card bidir-code-card-primary">
      <div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>bubble.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${Object.keys(filled).length}/${BUBBLE_FILL_SLOTS.length} mảnh</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Bubble Sort; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderBubbleTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${BUBBLE_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${BUBBLE_FILL_BANK.map(piece => {
          const used = Object.values(filled).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-bubble-action="piece" data-piece="${piece.id}" aria-label="${bubbleEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${bubbleEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-bank-status" role="status">${session.interaction.selectedPiece ? 'Đã chọn mảnh code · chạm vào vị trí cần đặt.' : `${Object.keys(filled).length}/${BUBBLE_FILL_SLOTS.length} mảnh · ghép đủ sẽ tự kiểm tra`}</div>
      </div>
      <div class="bidir-fill-back ${reviewed ? (session.interaction.fillError ? 'is-error' : 'is-success') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? session.interaction.fillError ? '↺' : '✓' : '·'}</span><b>${resultTitle}</b><p>${bubbleEscape(resultMessage)}</p>${resultAction}</div>
    </div></aside>
  </section>`;
}

function renderBubbleStageTwo() {
  const session = bubblePracticeSession;
  const events = session.execution.branchEvents;
  const index = session.interaction.branchIndex;
  const frame = events[index];
  const solved = session.interaction.branchSolved;
  const result = session.interaction.branchResult;
  const source = session.execution.result.source;
  const parsed = session.execution.result.parsed;
  return `<section class="bidir-step-two practice-bubble-step-two"><div class="bidir-branch-card">
    <div class="bidir-card-heading"><span><i>01</i><b>Lượt i = 0 · so cặp kề</b></span><small>${index + 1}/${events.length}</small></div>
    <div class="bidir-trace-state"><span>${String(index + 1).padStart(2, '0')}</span><div><small>TRẠNG THÁI TRACE</small><b>a[${frame.j}] = ${frame.left} · a[${frame.j + 1}] = ${frame.right}</b></div><strong>j = ${frame.j}</strong></div>
    ${renderBubbleArray(frame.before, { activePair: frame.pair })}
    <p class="bidir-branch-question">Hai ô liền kề ${frame.left} và ${frame.right}. Nhánh nào cần chạy?</p>
    ${result ? `<div class="bidir-feedback ${solved ? 'is-good' : 'is-error'}" role="status"><b>${solved ? 'Đúng theo trace' : 'Nhánh chưa đúng'}</b><span>${bubbleEscape(result.message)}</span></div>` : ''}
    <div class="bidir-branch-options"><button class="bidir-choice ${solved && result.choice === 'swap' ? 'is-correct' : !solved && result?.choice === 'swap' ? 'is-wrong' : ''}" type="button" data-bubble-action="branch" data-choice="swap" ${solved ? 'disabled' : ''}><b>Đổi chỗ</b></button><button class="bidir-choice ${solved && result.choice === 'keep' ? 'is-correct' : !solved && result?.choice === 'keep' ? 'is-wrong' : ''}" type="button" data-bubble-action="branch" data-choice="keep" ${solved ? 'disabled' : ''}><b>Giữ nguyên</b></button></div>
    <div class="bidir-branch-actions"><span>${solved ? 'Đã đối chiếu với trace' : 'Chọn hành động của cặp'}</span>${solved ? `<button class="primary-button" type="button" data-bubble-action="branch-next">${index === events.length - 1 ? 'Sang thao tác →' : 'Phép so sánh tiếp →'}</button>` : ''}</div>
  </div><aside class="bidir-branch-source"><div class="bidir-card-heading"><span><i>02</i><b>Code đang chạy</b></span><small>C++17</small></div>
    <div class="bidir-branch-code" aria-label="Dòng code đang chạy">${source.slice(parsed.lines.inner, parsed.lines.swap + 1).map((line, offset) => { const lineIndex = parsed.lines.inner + offset; const active = !solved && lineIndex === parsed.lines.compare; const executed = solved && [parsed.lines.compare, ...(frame.shouldSwap ? [parsed.lines.swap] : [])].includes(lineIndex); return `<div class="${active ? 'is-active' : executed ? 'is-executed' : ''}"><span>${String(lineIndex + 1).padStart(2, '0')}</span><code>${bubbleEscape(line)}</code></div>`; }).join('')}</div>
    <p class="bidir-branch-code-note">${solved ? `Trace ${frame.shouldSwap ? 'đổi cặp' : 'giữ nguyên cặp'} tại j = ${frame.j}.` : 'Dự đoán nhánh trước khi xem phép đổi có xảy ra hay không.'}</p>
    <div class="bidir-branch-bridge"><b>Cầu nối sang thao tác</b><span>Sang lượt kế, bạn sẽ tự chọn hai ô kề và thực hiện phép đổi trên mảng.</span></div>
  </aside></section>`;
}

function renderBubbleStageThree() {
  const session = bubblePracticeSession;
  const action = session.interaction.action;
  const frame = session.execution.swapCheckpoint;
  const expected = frame.pair;
  let controls = '';
  if (action.substage === 'select-pair') controls = `<button class="primary-button" type="button" data-bubble-action="confirm-pair" ${action.pickedSwap.length === 2 ? '' : 'disabled'}>Chọn đúng hai ô kề</button>`;
  else if (action.substage === 'predict') controls = `<div class="bidir-prediction"><label>a[${expected[0]}] nhận <input type="number" step="1" data-bubble-prediction="left" value="${bubbleEscape(action.prediction.left)}" aria-label="Dự đoán giá trị ở ô trái" /></label><label>a[${expected[1]}] nhận <input type="number" step="1" data-bubble-prediction="right" value="${bubbleEscape(action.prediction.right)}" aria-label="Dự đoán giá trị ở ô phải" /></label><button class="primary-button" type="button" data-bubble-action="check-prediction">Đối chiếu dự đoán</button></div>`;
  else if (action.substage === 'execute') controls = '<button class="primary-button" type="button" data-bubble-action="execute-swap">Thực hiện đổi chỗ</button>';
  else controls = '<button class="primary-button" type="button" data-bubble-action="next-stage">Sang phần sửa lỗi →</button>';
  const prompts = {
    'select-pair': `Chọn hai ô liền kề ở j = ${frame.j} cần đổi.`,
    predict: `Dự đoán giá trị sau khi đổi a[${expected[0]}] với a[${expected[1]}].`,
    execute: 'Dự đoán đúng. Bây giờ trực tiếp thực hiện swap trên mảng.',
    done: 'Bạn đã đổi trực tiếp cặp liền kề trên checkpoint của trace.',
  };
  return `<section class="bidir-step-three practice-bubble-step-three"><div class="bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Mảng ở checkpoint lượt i = 1</b></span><small>j = ${frame.j}</small></div>
    <div class="bidir-action-meta"><span><small>CẶP ĐANG XÉT</small><b>a[${expected[0]}] ↔ a[${expected[1]}]</b></span><span><small>THAO TÁC</small><b>Đổi chỗ kề nhau</b></span></div><p>${bubbleEscape(prompts[action.substage])}</p>
    ${renderBubbleArray(action.values, { activePair: action.substage === 'done' ? [] : expected, picked: action.pickedSwap })}
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${bubbleEscape(action.feedback.title)}</b><span>${bubbleEscape(action.feedback.message)}</span></div>` : ''}
    <div class="bidir-action-row">${controls}</div></div><aside class="bidir-action-notes"><div class="bidir-card-heading"><span><i>02</i><b>Cặp cần xác định</b></span><small>chạm hai ô kề</small></div>
      <div class="bidir-variable-grid"><div><small>i</small><b>${frame.i}</b></div><div><small>j</small><b>${frame.j}</b><small>a[j] > a[j+1]</small></div><div><small>Giá trị</small><b>${frame.left} · ${frame.right}</b></div></div>
      <div class="bidir-branch-bridge"><b>Trace đã cho điểm bắt đầu</b><span>Mảng này là kết quả lượt đầu; phép đổi kế tiếp lấy từ frame thật tại i = 1, j = ${frame.j}.</span></div>
    </aside></section>`;
}

function renderBubbleStageFour() {
  const session = bubblePracticeSession;
  const assessment = session.assessment;
  const inputLines = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(item => item.pass).length;
  return `<section class="bidir-step-four practice-bubble-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>bubble.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.keys(assessment.repairConfirmedLines).length}/2 đúng</small></div>
    <div class="bidir-repair-editor" role="group" aria-label="Chương trình Bubble Sort đầy đủ">${assessment.repairSource.map((line, index) => {
      if (!inputLines.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
      const confirmed = assessment.repairConfirmedLines[index] === true;
      const indent = line.match(/^ */)[0].length;
      return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-bubble-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-bubble-repair-line="${index}" value="${bubbleEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
    }).join('')}</div>
    ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.keys(assessment.repairConfirmedLines).length}/2 dòng đúng</b><span>${bubbleEscape(assessment.repairFeedback)}</span></div>` : ''}
    <div class="bidir-action-row"><span class="bidir-inline-status">Sửa giới hạn lượt trong và phép so sánh cặp.</span><button class="primary-button" type="button" data-bubble-action="check-repair">Kiểm tra hai dòng</button></div>
  </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${BUBBLE_TEST_CASES.length} ca đã chạy</small></div><p>Sửa đúng code rồi chạy cả ca thường, trùng, số âm và biên.</p>
    <div class="bidir-test-result-list">${BUBBLE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${bubbleEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>Input: [${test.values.join(', ')}]</p>${result ? `<small>Ra [${result.output.join(', ')}] · cần [${result.expected.join(', ')}]</small>` : ''}</article>`; }).join('')}</div>
    ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${BUBBLE_TEST_CASES.length} ca đạt</b><span>${bubbleEscape(assessment.testMessage)}</span></div>` : ''}
    <div class="bidir-action-row"><button class="primary-button" type="button" data-bubble-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${BUBBLE_TEST_CASES.length} ca test</button>${assessment.testResults.size === BUBBLE_TEST_CASES.length && passed === BUBBLE_TEST_CASES.length ? '<button class="primary-button" type="button" data-bubble-action="next-stage">Sang thử thách →</button>' : ''}</div>
  </aside></section>`;
}

function renderBubbleStageFive() {
  return renderPracticeFinalChallenge('bubble', bubblePracticeSession, bubbleEscape, renderBubblePractice, 'bubble');
}

function renderBubbleCompletion() {
  return renderPracticeFinalCompletion(bubblePracticeSession, 'bubble', bubbleEscape, 'bubble');
}

function renderBubblePractice() {
  const session = bubblePracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  const completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Bubble Sort';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · SẮP XẾP NỔI BỌT';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép code, đọc nhánh so sánh, tự đổi cặp kề, sửa chương trình và vượt thử thách bằng dữ liệu mới.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : BUBBLE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : BUBBLE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${BUBBLE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = BUBBLE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${bubbleEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-bubble-session .bidir-data-pill');
  if (pill) pill.textContent = `DỮ LIỆU · ${session.program.input.join(', ')}`;
  const renderers = [renderBubbleStageOne, renderBubbleStageTwo, renderBubbleStageThree, renderBubbleStageFour, renderBubbleStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderBubbleCompletion() : renderers[stage]();
}
