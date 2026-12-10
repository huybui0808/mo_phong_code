const BINARY_PRACTICE_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Thu hẹp khoảng', 'Sửa & test', 'Thử thách'];
const BINARY_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Chọn nhánh thật', 'Đọc năm phép so sánh của lượt tìm 9 trong dãy đã sắp xếp.'],
  ['Giai đoạn 3 · Tự thu hẹp khoảng', 'Tìm mục tiêu 8 trên dãy mới bằng cách chọn mid và bỏ nửa không còn cần xét.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa điều kiện biên và chỉ số trả về trong chương trình Binary Search đầy đủ.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
function binaryPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderBinaryArray(values, { left = 0, right = values.length - 1, mid = -1, selected = -1, interactive = true, found = -1 } = {}) {
  return `<div class="bidir-array practice-binary-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const outside = index < left || index > right;
    const classes = ['bidir-cell', outside ? 'is-outside' : '', index === mid ? 'is-mid' : '', index === selected ? 'is-picked' : '', index === found ? 'is-found' : ''].filter(Boolean).join(' ');
    const label = `${outside ? 'ngoài khoảng, ' : ''}${index === mid ? 'mid, ' : ''}a[${index}] bằng ${value}`;
    if (!interactive) return `<div class="${classes}" aria-label="${binaryPracticeEscape(label)}"><b>${value}</b><small>a[${index}]</small></div>`;
    return `<button type="button" class="${classes}" data-binary-action="array-cell" data-index="${index}" aria-label="${binaryPracticeEscape(label)}" ${outside ? 'disabled' : ''}><b>${value}</b><small>a[${index}]</small></button>`;
  }).join('')}</div>`;
}

function renderBinaryTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = BINARY_PRACTICE_FILL_SLOTS.findIndex(item => item.id === id) + 1;
    const pieceId = binaryPracticeSession.program.fill[id];
    const piece = BINARY_PRACTICE_FILL_BANK.find(item => item.id === pieceId);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${binaryPracticeEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-binary-action="slot" data-slot="${id}" aria-label="${slotLabel}" title="Vị trí trống">${piece ? binaryPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-binary-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</span>` : ''}</button>`;
  }).join('');
}

function renderBinaryStageOne() {
  const session = binaryPracticeSession;
  const feedback = session.interaction.fillFeedback;
  const reviewed = session.interaction.fillReviewVisible;
  const source = buildBinaryPracticeTemplate(session.program.values, session.program.target);
  const isComplete = session.progress.completedStages[0];
  const resultTitle = reviewed ? session.interaction.fillError ? 'Còn mảnh chưa đúng' : 'Đã ghép đúng chương trình' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${isComplete ? 'primary-button' : 'small-button'}" type="button" data-binary-action="${isComplete ? 'next-stage' : 'retry-fill'}">${isComplete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-binary-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>binary-search.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${Object.keys(session.program.fill).length}/${BINARY_PRACTICE_FILL_SLOTS.length} mảnh</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Binary Search; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderBinaryTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${BINARY_PRACTICE_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${BINARY_PRACTICE_FILL_BANK.map(piece => {
          const used = Object.values(session.program.fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-binary-action="piece" data-piece="${piece.id}" aria-label="${binaryPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${binaryPracticeEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-bank-status" role="status">${session.interaction.selectedPiece ? 'Đã chọn mảnh code · chạm vào vị trí cần đặt.' : `${Object.keys(session.program.fill).length}/${BINARY_PRACTICE_FILL_SLOTS.length} mảnh · ghép đủ sẽ tự kiểm tra`}</div>
      </div>
      <div class="bidir-fill-back ${reviewed ? (session.interaction.fillError ? 'is-error' : 'is-success') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? session.interaction.fillError ? '↺' : '✓' : '·'}</span><b>${resultTitle}</b><p>${binaryPracticeEscape(resultMessage)}</p>${resultAction}</div>
    </div></aside>
  </section>`;
}

function renderBinaryStageTwo() {
  const session = binaryPracticeSession;
  const frame = session.execution.branchEvents[session.interaction.branchIndex];
  const solved = session.interaction.branchSolved;
  const result = session.interaction.branchResult;
  const isEqual = frame.phase === 'equal';
  const choiceNames = isEqual ? [['found', 'Đã tìm thấy'], ['continue', 'Chưa trùng · tiếp tục']] : [['right', 'Sang nửa phải'], ['left', 'Sang nửa trái']];
  return `<section class="bidir-trace-workspace practice-binary-step-two"><div class="bidir-trace-main">
    <article class="bidir-array-card"><div class="bidir-card-heading"><span><i>01</i><b>Trace · lần ${frame.round} trên dãy</b></span><small>quyết định ${session.interaction.branchIndex + 1}/${session.execution.branchEvents.length}</small></div>
      ${renderBinaryArray(frame.array, { left: frame.left, right: frame.right, mid: frame.mid, interactive: false })}
      <div class="bidir-variable-grid"><div><small>left</small><b>${frame.left}</b></div><div><small>mid</small><b>${frame.mid}</b></div><div><small>right</small><b>${frame.right}</b></div><div><small>a[mid] · target</small><b>${frame.value} · ${frame.target}</b></div></div>
    </article>
    <article class="bidir-checkpoint practice-binary-question"><span class="section-kicker">${isEqual ? 'NHÁNH BẰNG NHAU' : 'CHỌN NỬA TIẾP THEO'}</span><h4>${isEqual ? 'Giá trị hiện tại có phải mục tiêu?' : 'Giữ lại nửa nào của dãy?'}</h4><p>a[${frame.mid}] = ${frame.value} · target = ${frame.target}. Hãy chọn nhánh từ trạng thái đang thấy.</p>
      <div class="bidir-choice-grid">${choiceNames.map(([id, label]) => `<button type="button" class="small-button" data-binary-action="branch" data-choice="${id}" ${solved ? 'disabled' : ''}>${label}</button>`).join('')}</div>
      ${result ? `<div class="bidir-feedback ${result.good ? 'is-good' : 'is-error'}" role="status"><b>${result.good ? 'Đúng' : 'Chưa đúng'}</b><span>${binaryPracticeEscape(result.message)}</span></div>` : ''}
      ${solved ? `<div class="bidir-action-row"><span class="bidir-inline-status">${session.interaction.branchIndex + 1}/${session.execution.branchEvents.length} quyết định đúng.</span><button type="button" class="primary-button" data-binary-action="branch-next">${session.interaction.branchIndex === session.execution.branchEvents.length - 1 ? 'Sang giai đoạn 3 →' : 'Đọc quyết định tiếp →'}</button></div>` : ''}
    </article>
  </div><aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>Dòng C++ đang chạy</b></span><small>source map</small></div><div class="bidir-code-list">${session.execution.result.source.map((line, index) => `<div class="bidir-code-rail-line ${index === frame.line ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div><p class="binary-practice-note">Mỗi quyết định lấy từ trace thật của lượt tìm target = ${BINARY_PRACTICE_DEFAULT_TARGET}; chọn đúng mới mở frame kế tiếp.</p></aside></section>`;
}

function renderBinaryStageThree() {
  const session = binaryPracticeSession;
  const action = session.interaction.action;
  const mid = action.left <= action.right ? action.left + Math.floor((action.right - action.left) / 2) : -1;
  const value = mid >= 0 ? action.values[mid] : null;
  const relationOptions = [['right', 'Mục tiêu lớn hơn · bỏ nửa trái'], ['left', 'Mục tiêu nhỏ hơn · bỏ nửa phải'], ['found', 'Bằng mục tiêu · đã tìm thấy']];
  const activeLine = action.done ? session.execution.challengeResult.parsed.lines.output
    : action.lastLine ?? (value === action.target ? session.execution.challengeResult.parsed.lines.equal : session.execution.challengeResult.parsed.lines.less);
  const done = action.done;
  return `<section class="bidir-step-three practice-binary-step-three"><div class="bidir-action-array">
    <div class="bidir-card-heading"><span><i>01</i><b>Tìm target = ${action.target} · dãy mới</b></span><small>${done ? 'hoàn tất' : `left ${action.left} · right ${action.right}`}</small></div>
    ${renderBinaryArray(action.values, { left: action.left, right: action.right, mid, selected: action.selectedIndex ?? -1, interactive: true, found: action.foundIndex ?? -1 })}
    <p class="bidir-action-instruction">${done ? binaryPracticeEscape(action.message) : `Chọn phần tử giữa của khoảng [${action.left}, ${action.right}], so sánh với ${action.target} rồi chọn nửa cần giữ.`}</p>
    ${!done ? `<div class="binary-practice-relations">${relationOptions.map(([id, label]) => `<button type="button" class="small-button" data-binary-action="relation" data-choice="${id}" ${action.selectedIndex === null ? 'disabled' : ''}>${label}</button>`).join('')}</div>` : ''}
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${binaryPracticeEscape(action.feedback.title)}</b><span>${binaryPracticeEscape(action.feedback.message)}</span></div>` : ''}
    ${done ? '<button type="button" class="primary-button" data-binary-action="next-stage">Sang giai đoạn 4 →</button>' : ''}
  </div><aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>Dòng thao tác tương ứng</b></span><small>${done ? 'hoàn tất' : value === action.target ? 'tìm thấy' : value < action.target ? 'nửa phải' : 'nửa trái'}</small></div><div class="bidir-code-list">${session.execution.challengeSource.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div><p class="binary-practice-note">${done ? binaryPracticeEscape(action.message) : `Giá trị a[${mid}] = ${value} là mốc giữa hiện tại.`}</p></aside></section>`;
}

function renderBinaryStageFour() {
  const session = binaryPracticeSession;
  const assessment = session.assessment;
  const editable = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-binary-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>binary-search.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng</small></div>
    <div class="bidir-repair-editor" role="group" aria-label="Chương trình Binary Search đầy đủ">${assessment.repairSource.map((line, index) => {
      if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
      const confirmed = assessment.repairConfirmedLines[index] === true;
      const indent = line.match(/^ */)[0].length;
      return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-binary-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-binary-repair-line="${index}" value="${binaryPracticeEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
    }).join('')}</div>
    ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng</b><span>${binaryPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
    <div class="bidir-action-row"><span class="bidir-inline-status">Kiểm tra khoảng một phần tử và chỉ số đầu tiên bằng 0.</span><button type="button" class="primary-button" data-binary-action="check-repair">Kiểm tra hai dòng</button></div>
  </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${BINARY_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Ca một phần tử và giá trị đầu tiên kiểm tra biên; ca trùng chấp nhận mọi chỉ số trỏ đúng target.</p>
    <div class="bidir-test-result-list">${BINARY_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${binaryPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>Dãy: [${test.values.join(', ')}] · target = ${test.target}</p>${result ? `<small>Ra chỉ số ${result.index} · cần ${binaryPracticeEscape(result.expected)}</small>` : ''}</article>`; }).join('')}</div>
    ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${BINARY_PRACTICE_TEST_CASES.length} ca đạt</b><span>${binaryPracticeEscape(assessment.testMessage)}</span></div>` : ''}
    <div class="bidir-action-row"><button type="button" class="primary-button" data-binary-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${BINARY_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === BINARY_PRACTICE_TEST_CASES.length && passed === BINARY_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-binary-action="next-stage">Sang thử thách →</button>' : ''}</div>
  </aside></section>`;
}

function renderBinaryStageFive() {
  return renderPracticeFinalChallenge('binary', binaryPracticeSession, binaryPracticeEscape, renderBinaryPractice, 'binary');
}

function renderBinaryCompletion() {
  return renderPracticeFinalCompletion(binaryPracticeSession, 'binary', binaryPracticeEscape, 'binary');
}

function renderBinaryPractice() {
  const session = binaryPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  const completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Tìm kiếm nhị phân';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · TÌM KIẾM';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép các nhánh, tự thu hẹp khoảng tìm, sửa chương trình và đối chiếu dữ liệu.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : BINARY_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : BINARY_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${BINARY_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = BINARY_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${binaryPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-binary-session .bidir-data-pill');
  const visibleTarget = stage === 2 ? BINARY_PRACTICE_CHALLENGE_TARGET : session.program.target;
  if (pill) pill.textContent = `DỮ LIỆU · ${session.program.values.join(', ')} · target ${visibleTarget}`;
  const renderers = [renderBinaryStageOne, renderBinaryStageTwo, renderBinaryStageThree, renderBinaryStageFour, renderBinaryStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderBinaryCompletion() : renderers[stage]();
}
