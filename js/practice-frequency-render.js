const FREQUENCY_PRACTICE_STAGE_NAMES = Object.freeze(['Ghép code', 'Chọn nhánh', 'Đếm trực tiếp', 'Sửa & test', 'Thử thách']);
const FREQUENCY_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình; các dòng ngoài phần đếm vẫn hiện đầy đủ.'],
  ['Giai đoạn 2 · Chọn nhánh', 'Đọc từng giá trị trong trace rồi quyết định điều kiện có làm count tăng hay không.'],
  ['Giai đoạn 3 · Đếm trực tiếp', 'Dùng target trên một dãy mới; chọn từng ô đóng góp vào count.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong cả chương trình, sau đó chạy tám bộ dữ liệu.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];
const CHAR_FREQUENCY_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh vào phần đếm ký tự; toàn bộ chương trình vẫn được giữ làm ngữ cảnh.'],
  ['Giai đoạn 2 · Chọn nhánh', 'Theo trace từng ký tự và chọn nhánh khi ký tự có hoặc không trùng target.'],
  ['Giai đoạn 3 · Đếm trực tiếp', 'Chọn từng ký tự trùng target trong một chuỗi mới để tự tính count.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa điều kiện trong toàn bộ chương trình rồi thử tám chuỗi và ký tự đích.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];

function frequencyPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderFrequencyTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slots = frequencyPracticeSlots(frequencyPracticeSession), bank = frequencyPracticeBank(frequencyPracticeSession);
    const slotNumber = slots.findIndex(slot => slot.id === id) + 1;
    const piece = bank.find(item => item.id === frequencyPracticeSession.program.fill[id]);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const label = piece ? `Vị trí ${slotNumber}: ${frequencyPracticeEscape(piece.text)}` : `Ô trống ${slotNumber}`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-frequency-action="slot" data-slot="${id}" aria-label="${label}" title="Ô trống">${piece ? frequencyPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-frequency-action="clear-slot" data-slot="${id}" aria-label="Bỏ code khỏi vị trí ${slotNumber}">×</span>` : ''}</button>`;
  }).join('');
}

function renderFrequencyStageOne() {
  const session = frequencyPracticeSession, state = session.interaction;
  const characterMode = isCharacterFrequencyPractice(session), slots = frequencyPracticeSlots(session), bank = frequencyPracticeBank(session);
  const source = buildFrequencyPracticeSessionSource(session);
  const total = Object.keys(session.program.fill).length, complete = session.progress.completedStages[0];
  const title = state.fillReviewVisible ? state.fillError ? 'Cần ghép lại' : 'Chương trình đã nối' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const message = state.fillReviewVisible ? state.fillMessage : characterMode
    ? 'Ba ô trống nằm trong phần đếm ký tự.' : 'Bốn ô trống nằm trong phần đếm số lần xuất hiện.';
  const action = state.fillReviewVisible ? `<button class="${complete ? 'primary-button' : 'small-button'}" type="button" data-frequency-action="${complete ? 'next-stage' : 'retry-fill'}">${complete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-frequency-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>${characterMode ? 'char-frequency.cpp' : 'frequency.cpp'}</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${total}/${slots.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" tabindex="0" aria-label="Toàn bộ chương trình ${characterMode ? 'đếm tần suất ký tự' : 'đếm tần suất số'}; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderFrequencyTemplateLine(line, state.fillFeedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${state.fillReviewVisible ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${state.fillReviewVisible ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Code có thể dùng</b></span><small>${bank.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${bank.map(piece => {
          const used = Object.values(session.program.fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${state.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-frequency-action="piece" data-piece="${piece.id}" aria-label="${frequencyPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${frequencyPracticeEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-action-row"><span class="bidir-inline-status">Kéo code vào ô trống hoặc chọn code rồi chọn ô.</span><span>${total}/${slots.length} vị trí đã đặt</span></div>
      </div><div class="bidir-fill-back ${state.fillReviewVisible ? (state.fillError ? 'is-error' : 'is-success') : ''}" ${state.fillReviewVisible ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${state.fillReviewVisible ? state.fillError ? '!' : '✓' : '·'}</span><b>${title}</b><p>${frequencyPracticeEscape(message)}</p>${action}</div>
    </div></aside>
  </section>`;
}

function renderFrequencyStageOneValueRail(frame, isInteractive = false, characterMode = isCharacterFrequencyPractice()) {
  const used = new Set(frame.checked || []), selected = new Set(frame.selected || []);
  const noun = characterMode ? 'ký tự' : 'phần tử', sourceName = characterMode ? 'text' : 'a';
  return `<div class="frequency-array-rail" style="--frequency-count:${frame.values.length}" role="${isInteractive ? 'group' : 'list'}" aria-label="${characterMode ? 'Chuỗi ký tự' : 'Dãy số'} cần đếm">${frame.values.map((value, index) => {
    const classes = ['frequency-cell', index === frame.active ? 'is-active' : '', used.has(index) ? 'is-checked' : '', selected.has(index) ? 'is-selected' : '', index === frame.wrongIndex ? 'is-miss' : ''].filter(Boolean).join(' ');
    const reference = `${sourceName}[${index}]`, body = `<b>${frequencyPracticeEscape(value)}</b><small>${characterMode ? `i = ${index}` : reference}</small>`;
    return isInteractive
      ? `<button type="button" class="${classes}" data-frequency-action="element" data-index="${index}" aria-label="Chọn ${noun} ${reference} bằng ${value}${selected.has(index) ? ', đã thêm vào count' : ''}" ${frame.done || selected.has(index) ? 'disabled' : ''}>${body}</button>`
      : `<div class="${classes}" role="listitem" aria-label="${noun} ${reference} bằng ${value}">${body}</div>`;
  }).join('')}</div>`;
}

function renderFrequencyCodeRail(source, activeLine, title, status) {
  return `<aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>${title}</b></span><small>${status}</small></div><div class="bidir-code-list">${source.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></aside>`;
}

function renderFrequencyStageTwo() {
  const session = frequencyPracticeSession, state = session.interaction;
  const characterMode = isCharacterFrequencyPractice(session), sourceName = characterMode ? 'text' : 'a';
  const frame = session.execution.compareEvents[state.branchIndex];
  const activeLine = !characterMode && state.branchSolved && frame.matches
    ? session.execution.result.parsed.lines.increment : session.execution.result.parsed.lines.condition;
  const feedback = state.branchResult;
  const card = { values: frequencyPracticeItems(session), active: frame.i, checked: Array.from({ length: frame.i }, (_, i) => i) };
  return `<section class="bidir-trace-workspace practice-frequency-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint frequency-decision-card"><div class="bidir-card-heading"><span><i>01</i><b>${characterMode ? 'Ký tự' : 'Phần tử'} ${state.branchIndex + 1}/${session.execution.compareEvents.length}</b></span><small>i = ${frame.i} · count = ${frame.countBefore}</small></div>
      ${renderFrequencyStageOneValueRail(card, false, characterMode)}<div class="frequency-target-pill"><span>${characterMode ? 'ký tự đích' : 'target'}</span><b>${frame.target}</b><span>đang xét</span><b>${sourceName}[${frame.i}] = ${frequencyPracticeEscape(frame.value)}</b></div>
      <h4>${sourceName}[i] == target</h4><p>${frequencyPracticeEscape(frame.lessonFrame?.detail || 'Nhánh này có làm count tăng không?')}</p>
      <div class="bidir-choice-grid"><button type="button" class="small-button" data-frequency-action="branch" data-choice="increase" ${state.branchSolved ? 'disabled' : ''}>Tăng count</button><button type="button" class="small-button" data-frequency-action="branch" data-choice="keep" ${state.branchSolved ? 'disabled' : ''}>Giữ nguyên count</button></div>
      ${feedback ? `<div class="bidir-feedback ${feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${feedback.good ? 'Đúng nhánh' : 'Thử lại'}</b><span>${frequencyPracticeEscape(feedback.message)}</span></div>` : ''}
      ${state.branchSolved ? `<button type="button" class="primary-button" data-frequency-action="branch-next">${state.branchIndex === session.execution.compareEvents.length - 1 ? (characterMode ? 'Đếm một chuỗi mới →' : 'Đếm một dãy mới →') : (characterMode ? 'Xét ký tự tiếp →' : 'Xét phần tử tiếp →')}</button>` : ''}
      <p class="frequency-practice-note">${characterMode ? 'Trace ký tự lấy từ chương trình bài học; count chỉ đổi khi text[i] trùng target.' : 'Dãy và target lấy từ chương trình vừa ghép; count chỉ đổi khi điều kiện đúng.'}</p></article></div>
    ${renderFrequencyCodeRail(session.execution.result.source, activeLine, 'Dòng C++ tương ứng', state.branchSolved ? frame.matches ? 'vào thân if' : 'bỏ qua thân if' : 'đang xét điều kiện')}</section>`;
}

function renderFrequencyStageThree() {
  const session = frequencyPracticeSession, action = session.interaction.action;
  const characterMode = isCharacterFrequencyPractice(session), sourceName = characterMode ? 'text' : 'a';
  const rail = { values: action.values, active: action.wrongIndex, checked: [], selected: [...action.selected], wrongIndex: action.wrongIndex, done: action.done };
  const line = action.done ? session.execution.challenge.parsed.lines.output
    : action.feedback?.good === false ? session.execution.challenge.parsed.lines.condition
      : session.execution.challenge.parsed.lines.increment;
  const lineStatus = action.done ? 'count đã hoàn tất' : action.feedback?.good === false ? 'so sánh · không khớp' : 'mỗi khớp tăng 1';
  return `<section class="bidir-step-three practice-frequency-step-three"><div class="bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>${characterMode ? 'Đếm trên chuỗi mới' : 'Đếm trên dãy mới'}</b></span><small>${action.done ? 'đã hoàn tất' : `${action.selected.length} ${characterMode ? 'ký tự' : 'ô'} đã chọn`}</small></div>
      <div class="frequency-target-pill"><span>${characterMode ? 'ký tự đích' : 'target'}</span><b>${action.target}</b><span>count</span><b>${action.selected.length}</b></div>
      ${renderFrequencyStageOneValueRail(rail, true, characterMode)}
      <p class="bidir-action-instruction">${characterMode ? 'Chọn từng ký tự trùng target. Mỗi ký tự đúng làm count tăng một lần.' : 'Chọn từng ô có giá trị bằng target. Mỗi ô được chọn đúng sẽ làm count tăng một lần.'}</p>
      ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${frequencyPracticeEscape(action.feedback.title)}</b><span>${frequencyPracticeEscape(action.feedback.message)}</span></div>` : ''}
      ${action.done ? `<div class="frequency-finish-banner" role="status"><span>✓</span><b>Đếm đủ · count = ${action.selected.length}</b><small>${characterMode ? `${action.text} có ${action.selected.length} ký tự ${action.target}.` : `[${action.values.join(', ')}] có ${action.selected.length} lần xuất hiện của ${action.target}.`}</small></div><button type="button" class="primary-button" data-frequency-action="next-stage">Sang giai đoạn 4 →</button>` : ''}
    </div>${renderFrequencyCodeRail(session.execution.challenge.source, line, 'Dòng đang thực hiện', lineStatus)}</section>`;
}

function renderFrequencyRepairCode(source, editable, assessment) {
  const count = assessment.repairLineIndices.length;
  return `<div class="bidir-repair-editor" role="group" tabindex="0" aria-label="Toàn bộ chương trình C++ với ${count} dòng có thể sửa">${source.map((line, index) => {
    if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
    const confirmed = assessment.repairConfirmedLines[index] === true, wrong = assessment.repairConfirmedLines[index] === false;
    const indent = line.match(/^ */)[0].length;
    return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''} ${wrong ? 'is-wrong' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-frequency-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-frequency-repair-line="${index}" value="${frequencyPracticeEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
  }).join('')}</div>`;
}

function renderFrequencyStageFour() {
  const session = frequencyPracticeSession, assessment = session.assessment;
  const characterMode = isCharacterFrequencyPractice(session), tests = frequencyPracticeTests(session);
  const editable = new Set(assessment.repairLineIndices), passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  const repairCount = assessment.repairLineIndices.length, fixedCount = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
  return `<section class="bidir-step-four practice-frequency-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>${characterMode ? 'char-frequency.cpp' : 'frequency.cpp'}</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · ${repairCount} ${repairCount === 1 ? 'dòng cần sửa' : 'dòng cần sửa'}</span><small>${fixedCount}/${repairCount} đúng</small></div>
      ${renderFrequencyRepairCode(assessment.repairSource, editable, assessment)}
      ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${fixedCount}/${repairCount} dòng đúng</b><span>${frequencyPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
      <div class="bidir-action-row"><span class="bidir-inline-status">${characterMode ? 'Đối chiếu text[i] với ký tự target.' : 'Kiểm tra nhánh so sánh và lượng count được cộng.'}</span><button type="button" class="primary-button" data-frequency-action="check-repair">${characterMode ? 'Kiểm tra dòng sửa' : 'Kiểm tra hai dòng'}</button></div>
    </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${tests.length} ca đã chạy</small></div><p>${characterMode ? 'Thử ký tự không xuất hiện, lặp liền/kề, chuỗi một ký tự và độ dài biên.' : 'Thử target vắng mặt, lặp nhiều lần, số âm và dãy một phần tử.'}</p>
      <div class="bidir-test-result-list">${tests.map(test => { const result = assessment.testResults.get(test.id), inputLabel = characterMode ? `${test.text} · target = ${test.target}` : `[${test.values.join(', ')}] · target = ${test.target}`; return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${frequencyPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>${frequencyPracticeEscape(inputLabel)}</p>${result ? `<small>count = ${result.actual ?? result.error} · cần ${result.expected}</small>` : ''}</article>`; }).join('')}</div>
      ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${tests.length} ca đạt</b><span>${frequencyPracticeEscape(assessment.testMessage)}</span></div>` : ''}
      <div class="bidir-action-row"><button type="button" class="primary-button" data-frequency-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${tests.length} ca test</button>${assessment.testResults.size === tests.length && passed === tests.length ? '<button type="button" class="primary-button" data-frequency-action="next-stage">Sang thử thách →</button>' : ''}</div>
    </aside></section>`;
}

function renderFrequencyStageFive() {
  return renderPracticeFinalChallenge(frequencyPracticeSession.program.lessonId, frequencyPracticeSession, frequencyPracticeEscape, renderFrequencyPractice, 'frequency');
}

function renderFrequencyCompletion() {
  return renderPracticeFinalCompletion(frequencyPracticeSession, frequencyPracticeSession.program.lessonId, frequencyPracticeEscape, 'frequency');
}

function renderFrequencyPractice() {
  const session = frequencyPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, completed = session.progress.completed;
  const characterMode = isCharacterFrequencyPractice(session), intros = characterMode ? CHAR_FREQUENCY_PRACTICE_STAGE_INTROS : FREQUENCY_PRACTICE_STAGE_INTROS;
  $('#bidir-session-title').textContent = characterMode ? 'Đếm tần suất ký tự' : 'Đếm tần suất';
  $('#bidir-session-title').previousElementSibling.textContent = characterMode ? 'BÀI THỰC HÀNH THEO MẪU · CHUỖI' : 'BÀI THỰC HÀNH THEO MẪU · MẢNG';
  $('#bidir-session-title').nextElementSibling.textContent = characterMode ? 'Ghép chương trình, xét từng ký tự và kiểm thử bộ đếm.' : 'Ghép chương trình, xét từng phần tử và kiểm thử bộ đếm.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : intros[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : intros[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${FREQUENCY_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = FREQUENCY_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index], current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${frequencyPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-frequency-session .bidir-data-pill');
  const activeData = stage === 2 ? (characterMode ? CHAR_FREQUENCY_PRACTICE_CHALLENGE : FREQUENCY_PRACTICE_CHALLENGE) : session.program;
  if (pill) pill.textContent = characterMode
    ? `CHUỖI · ${activeData.text} · KÝ TỰ ${activeData.target}${stage === 2 ? ' · CHUỖI MỚI' : ''}`
    : `DÃY · ${activeData.values.join(', ')} · TARGET ${activeData.target}${stage === 2 ? ' · DÃY MỚI' : ''}`;
  const renderers = [renderFrequencyStageOne, renderFrequencyStageTwo, renderFrequencyStageThree, renderFrequencyStageFour, renderFrequencyStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderFrequencyCompletion() : renderers[stage]();
}
