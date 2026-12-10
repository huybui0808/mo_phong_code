function practiceFrameLabel(frame) {
  return String(frame?.label || frame?.summary || frame?.detail || 'Bước trong mô phỏng');
}

function practiceFrameAnswer(frame) {
  return practiceFrameLabel(frame);
}

function shufflePracticeOptions(options) {
  const result = [...options];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makePracticeQuestion(type, frames, sourceIndex, nextIndex, prompt, answer, options, extras = {}) {
  const source = frames[sourceIndex] || {};
  const next = frames[nextIndex] || {};
  return {
    key: `${type}:${sourceIndex}:${nextIndex}`,
    type,
    sourceIndex,
    nextIndex,
    prompt,
    answer: String(answer),
    options: options ? shufflePracticeOptions([...new Set(options.map(String))]) : null,
    context: extras.context || source.detail || source.summary || source.label || '',
    hint: extras.hint || source.detail || 'Đọc trạng thái hiện tại và xem dòng C++ đang chạy.',
    explanation: extras.explanation || next.detail || next.summary || next.label || '',
    retryLimit: extras.retryLimit || 0,
    variableName: extras.variableName || '',
    codeFrameIndex: extras.codeFrameIndex ?? sourceIndex,
    practicePlan: extras.practicePlan || '',
  };
}

function buildCpuPracticeQuestions(lessonId, frames) {
  const kind = lessonDetails[lessonId]?.kind;
  const questions = [];
  frames.forEach((frame, index) => {
    const next = frames[index + 1];
    if (!next) return;
    if (lessonId === 'switch-case' && frame.scene?.switchView?.phase === 'evaluate') {
      const { choice, selectedCase } = frame.scene.switchView;
      const answer = selectedCase === 'default' ? 'Vào nhánh default' : `Vào case ${selectedCase}`;
      const options = ['Vào case 1', 'Vào case 2', 'Vào case 3', 'Vào nhánh default'];
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        `choice = ${choice}: switch sẽ chuyển tới nhánh nào?`, answer, options,
        { hint: 'So sánh choice với các nhãn case; nếu không nhãn nào khớp thì chọn default.',
          explanation: `${choice >= 1 && choice <= 3 ? `choice khớp case ${choice}` : 'choice không khớp case 1, 2 hoặc 3'} nên luồng đi vào ${answer.toLowerCase()}.` }));
    } else if (kind === 'bubble' && frame.phase === 'compare') {
      const answer = next.phase === 'swap' ? 'Đổi chỗ' : 'Giữ nguyên';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Hai phần tử đang so sánh có cần đổi chỗ không?', answer,
        ['Đổi chỗ', 'Giữ nguyên'], { hint: frame.detail, explanation: next.detail }));
    } else if (kind === 'selection' && frame.phase === 'compare') {
      const answer = next.phase === 'update-min' ? 'Cập nhật min hiện tại' : 'Giữ min hiện tại';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Ứng viên này có thay min đang chọn không?', answer,
        ['Cập nhật min hiện tại', 'Giữ min hiện tại'], { hint: frame.detail, explanation: next.detail }));
    } else if (kind === 'insertion' && frame.phase === 'compare') {
      const answer = next.phase === 'shift' ? 'Dịch phần tử sang phải' : 'Dừng dịch và đặt key';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Điều kiện while cho biết cần làm gì với key?', answer,
        ['Dịch phần tử sang phải', 'Dừng dịch và đặt key'], { hint: frame.detail, explanation: next.detail }));
    } else if (kind === 'condition' && frame.scene?.phase === 'evaluate') {
      const answer = /TRUE|if/i.test(next.label || '') ? 'Đi vào nhánh if' : 'Đi vào nhánh else';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Điều kiện vừa xét sẽ đưa chương trình vào nhánh nào?', answer,
        ['Đi vào nhánh if', 'Đi vào nhánh else'], { hint: frame.detail, explanation: next.detail }));
    }
  });
  return questions;
}

function buildPositionPracticeQuestions(frames) {
  const questions = [];
  frames.forEach((frame, index) => {
    const next = frames[index + 1];
    if (!next) return;
    const currentScene = frame.scene || {};
    const nextScene = next.scene || {};
    const slots = currentScene.insertionSlots || currentScene.slots;
    const position = next.insertionIndex ?? next.position ?? nextScene.insertionIndex ?? nextScene.position;
    const alreadyThere = Boolean(next.duplicate || next.alreadyExists || nextScene.duplicate || nextScene.alreadyExists);
    if (!Array.isArray(slots) || (!Number.isInteger(position) && !alreadyThere)) return;
    const options = alreadyThere
      ? [...slots.map((_, slotIndex) => `Vị trí ${slotIndex + 1}`), 'Đã có rồi, bỏ qua']
      : slots.map((_, slotIndex) => `Vị trí ${slotIndex + 1}`);
    const answer = alreadyThere ? 'Đã có rồi, bỏ qua' : `Vị trí ${position + 1}`;
    if (!options.includes(answer)) return;
    questions.push(makePracticeQuestion('position', frames, index, index + 1,
      'Giá trị mới nên được đặt ở đâu?', answer, options,
      { hint: frame.detail, explanation: next.detail }));
  });
  return questions;
}

function practiceInteger(value) {
  if (Number.isSafeInteger(value)) return value;
  const text = String(value ?? '').trim().split(/→|->/).at(-1).trim();
  return /^[-+]?\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
}

function practiceVariableLabel(name) {
  const labels = {
    stdout: 'kết quả in ra',
    'đã lấy': 'giá trị vừa lấy khỏi hàng đợi',
    'a[i]': 'phần tử đang xét',
    '√n': 'giới hạn căn bậc hai của n',
  };
  return labels[name] || name;
}

const PRACTICE_VARIABLE_PRIORITIES = Object.freeze({
  loop: ['total', 'sum'],
  'break-continue': ['sum', 'x'],
  'sum-n': ['sum', 'total'],
  'multiplication-table': ['kết quả', 'product', 'row', 'col'],
  'prime-check': ['isPrime', 'divisor', 'd', '√n'],
  'pattern-rectangle': ['row', 'col'],
  'pattern-butterfly': ['row', 'col', 'width'],
  'array-sum': ['total', 'sum'],
  'find-max': ['min', 'max', 'minValue', 'maxValue', 'minIndex', 'maxIndex'],
  'reverse-array': ['left', 'right'],
  frequency: ['count', 'target'],
  matrix: ['row', 'col'],
  'substring-search': ['start', 'j'],
  'char-frequency': ['count', 'target', 'i'],
  'gcd-euclid': ['a', 'b', 'result'],
  queue: ['đã lấy', 'first', 'front', 'size'],
  bubble: ['i', 'j'],
  insertion: ['key', 'j', 'i'],
  'merge-sort': ['left', 'right', 'mid', 'i', 'j', 'n'],
  'quick-sort': ['pivot', 'left', 'right', 'i', 'j'],
  'two-sum': ['left', 'right', 'sum'],
});

function practiceVariablePriority(lessonId, name, active) {
  const preferred = PRACTICE_VARIABLE_PRIORITIES[lessonId] || [];
  const rank = preferred.indexOf(name);
  if (rank >= 0) return 100 - rank * 4 + Number(active);
  const isLoopIndex = ['i', 'j', 'row', 'col', 'left', 'right'].includes(name);
  return (isLoopIndex ? 20 : 60) + Number(active);
}

function traceVariableValues(frame) {
  const values = new Map();
  for (const item of frame?.vars || []) {
    if (!Array.isArray(item) || item.length < 2) continue;
    const value = practiceInteger(item[1]);
    if (value !== null) values.set(String(item[0]), { value, active: Boolean(item[3]), description: String(item[2] || '') });
  }
  for (const name of ['sum', 'total', 'best', 'min', 'max', 'count', 'result', 'i', 'j', 'n', 'left', 'right', 'mid']) {
    const value = practiceInteger(frame?.[name]);
    if (value !== null && !values.has(name)) values.set(name, { value, active: true, description: name });
  }
  return values;
}

function buildVariablePracticeQuestions(lessonId, frames, dataset = null) {
  const questions = [];
  if (lessonDetails[lessonId]?.kind === 'loop') {
    frames.forEach((frame, index) => {
      const next = frames[index + 1];
      if (frame.phase !== 'condition' || !frame.condition || next?.phase !== 'body') return;
      const value = dataset?.values?.[frame.i] ?? '—';
      questions.push(makePracticeQuestion('variable', frames, index, index + 1,
        'total sau dòng lệnh này bằng bao nhiêu?', next.sum,
        null, {
          context: `Lượt i = ${frame.i} · a[${frame.i}] = ${value} · total trước bước này = ${frame.sum}.`,
          hint: `Cộng total hiện tại với a[${frame.i}].`,
          explanation: next.detail,
          retryLimit: 1,
          variableName: 'total',
          codeFrameIndex: index + 1,
        }));
    });
    return questions;
  }

  frames.forEach((frame, index) => {
    const next = frames[index + 1];
    if (!next) return;
    const before = traceVariableValues(frame);
    const after = traceVariableValues(next);
    const changes = [...after.entries()].filter(([name, item]) => !before.has(name) || before.get(name).value !== item.value);
    if (!changes.length) return;
    changes.sort((left, right) =>
      practiceVariablePriority(lessonId, right[0], right[1].active)
        - practiceVariablePriority(lessonId, left[0], left[1].active));
    const [name, item] = changes[0];
    const label = practiceVariableLabel(name);
    questions.push(makePracticeQuestion('variable', frames, index, index + 1,
      `Giá trị mới của ${label} sau dòng lệnh là bao nhiêu?`, item.value,
      null, {
        context: frame.detail || frame.summary || frame.label,
        hint: `Theo dõi ${name} ở bảng trạng thái và áp dụng dòng C++ đang chạy.`,
        explanation: next.detail,
        retryLimit: 1,
        variableName: label,
        codeFrameIndex: index + 1,
      }));
  });
  return questions;
}

function buildCharFrequencyApplyQuestion(frames, dataset) {
  const [text, target] = dataset?.stringPair || [];
  if (typeof text !== 'string' || typeof target !== 'string' || !target.length) return [];
  const sourceIndex = frames.findIndex(frame => /^Khởi tạo bộ đếm/i.test(frame.label || ''));
  const outputIndex = frames.findIndex(frame => /^In số lần xuất hiện/i.test(frame.label || ''));
  const codeFrameIndex = frames.findIndex(frame => /count tăng lên/i.test(frame.detail || ''));
  if (sourceIndex < 0 || outputIndex < 0 || codeFrameIndex < 0) return [];
  const count = [...text].filter(character => character === target).length;
  return [makePracticeQuestion('variable', frames, sourceIndex, outputIndex,
    `Khi quét hết chuỗi, count sẽ bằng bao nhiêu?`, count, null, {
      context: `text = “${text}” · target = “${target}” · count bắt đầu từ 0.`,
      hint: 'Đếm mỗi vị trí có ký tự bằng target một lần; các ký tự khác giữ nguyên count.',
      explanation: `Có ${count} ký tự “${target}” trong chuỗi, nên count = ${count} trước khi in kết quả.`,
      retryLimit: 1,
      variableName: 'count',
      codeFrameIndex,
    })];
}

function selectPredictionTransitions(frames, limit = 8) {
  const count = Math.max(0, frames.length - 1);
  if (count <= limit) return Array.from({ length: count }, (_, index) => index);
  const selected = new Set();
  for (let slot = 0; slot < limit; slot++) {
    selected.add(Math.round(slot * (count - 1) / (limit - 1)));
  }
  return [...selected].sort((a, b) => a - b);
}

const PRACTICE_PREDICTION_PROMPTS = Object.freeze({
  loop: 'Phần tử đang xét sẽ tác động thế nào tới total?',
  'break-continue': 'Sau điều kiện này, vòng lặp sẽ đi theo hướng nào?',
  'sum-n': 'Sau lượt cộng này, tổng sẽ chuyển sang bước nào?',
  'multiplication-table': 'Ô tiếp theo của bảng sẽ được xử lý thế nào?',
  'prime-check': 'Phép thử ước tiếp theo sẽ đưa ta tới thao tác nào?',
  'pattern-rectangle': 'Vị trí đang xét sẽ được xử lý thế nào tiếp theo?',
  'pattern-butterfly': 'Phần tiếp theo của hình sẽ được vẽ ở đâu?',
  'nested-loops': 'Bước tiếp theo khi vẽ sẽ xử lý hàng hoặc cột nào?',
  'array-sum': 'Sau khi đọc ô này, thao tác nào cập nhật tổng?',
  'find-max': 'Giá trị đang xét có làm đổi min hoặc max đang giữ không?',
  'reverse-array': 'Sau cặp đầu mút này, thao tác tiếp theo là gì?',
  frequency: 'Giá trị này có làm bộ đếm tăng không?',
  matrix: 'Sau khi chọn ô này, thao tác nào diễn ra tiếp?',
  'substring-search': 'Sau lần so khớp này, đoạn tìm kiếm sẽ được xử lý ra sao?',
  factorial: 'Lời gọi này chạm điều kiện dừng hay gọi tiếp n − 1?',
  'gcd-euclid': 'Phép chia Euclid tiếp theo cập nhật cặp số thế nào?',
  queue: 'Hàng đợi sẽ thêm hay lấy phần tử nào tiếp theo?',
  bubble: 'Cặp liền kề đang xét sẽ đổi chỗ hay giữ nguyên?',
  insertion: 'Điều kiện while yêu cầu dịch phần tử hay đặt key?',
  'merge-sort': 'Lượt trộn tiếp theo sẽ lấy phần tử nào?',
  'quick-sort': 'Lượt phân hoạch tiếp theo sẽ xử lý pivot ra sao?',
  'two-sum': 'Tổng hai đầu mút cho biết cần dịch con trỏ nào?',
  binary: 'So sánh tại mid sẽ giữ lại nửa nào của dãy?',
  'linear-search': 'Phần tử tiếp theo có khớp giá trị cần tìm không?',
  'switch-case': 'Giá trị lựa chọn sẽ dẫn chương trình vào nhánh nào?',
  condition: 'Điều kiện đang xét sẽ đưa chương trình vào nhánh đúng hay sai?',
  'do-while': 'Sau thân vòng lặp, chương trình kiểm tra điều kiện ra sao?',
  palindrome: 'Hai ký tự ở hai đầu có cho phép tiếp tục kiểm tra không?',
  anagram: 'Ký tự tiếp theo làm bảng đếm thay đổi thế nào?',
  'char-frequency': 'Ký tự đang xét tiếp theo có làm count tăng không?',
  'function-parameters': 'Lời gọi tiếp theo truyền giá trị nào vào hàm?',
  fibonacci: 'Lời gọi Fibonacci tiếp theo mở nhánh nào?',
  pointer: 'Bước kế tiếp thay đổi hoặc đọc ô nhớ nào qua con trỏ?',
  'pointer-deref': 'Lệnh tiếp theo đọc hoặc ghi ô nhớ nào?',
  'reference-function': 'Thay đổi này sẽ tác động biến gốc thế nào?',
  'pointer-swap': 'Lượt đổi chỗ tiếp theo cập nhật ô nhớ nào?',
  casts: 'Phép toán kế tiếp đang xử lý phần nguyên hay phần thập phân?',
  linkedlist: 'Bước tiếp theo làm gì với node mà current đang trỏ tới?',
  operators: 'Phép tính với hai giá trị này cho kết quả nào?',
  scope: 'Lệnh tiếp theo đọc biến thuộc phạm vi nào?',
  'complexity-basics': 'Lượt tiếp theo làm bộ đếm thao tác thay đổi ra sao?',
});

const PRACTICE_ACTION_PREDICTION_LESSONS = Object.freeze({
  stack: 'Stack', graph: 'BFS', grid: 'BFS trên lưới', queens: 'Thuật toán N quân hậu',
  hanoi: 'Tháp Hà Nội', knapsack: 'Bài toán ba lô 0/1', tree: 'Duyệt preorder',
  oop: 'Ví dụ hướng đối tượng', variables: 'Chương trình', io: 'Luồng nhập xuất',
  precedence: 'Biểu thức', 'base-summary': 'Chương trình tính total',
  'backtracking-basics': 'Hàm search', 'dynamic-array': 'Mảng động',
  'memory-lifetime': 'Quản lý bộ nhớ', 'doubly-linked-list': 'Danh sách liên kết kép',
  'bst-search': 'Tìm kiếm trên BST', 'heap-priority': 'Max-heap', 'hash-table': 'Bảng băm',
  'choose-structure': 'Bài toán chọn cấu trúc dữ liệu',
  'sorting-comparison': 'Bảng so sánh thuật toán sắp xếp',
  'graph-representation': 'Biểu diễn đồ thị', dfs: 'DFS',
  'connected-components': 'Đếm thành phần liên thông', dijkstra: 'Dijkstra',
  'mst-prim': 'Prim', 'coin-change': 'Bài toán đổi tiền', lis: 'LIS', lcs: 'LCS',
  'encapsulation-inheritance': 'Ví dụ đóng gói và kế thừa',
  polymorphism: 'Ví dụ đa hình', 'oop-summary': 'Ví dụ hướng đối tượng',
  'kruskal-dsu': 'Kruskal với DSU', 'topological-sort': 'Kahn',
  'edit-distance': 'Bảng edit distance',
});

function practicePredictionPrompt(lessonId, nextFrame = null) {
  const nextLabel = String(nextFrame?.label || nextFrame?.summary || '');
  const actionLesson = PRACTICE_ACTION_PREDICTION_LESSONS[lessonId];
  if (actionLesson) return `Trong ${actionLesson}, bước kế tiếp là thao tác nào?`;
  if (lessonId === 'linkedlist') {
    if (/^kiểm tra current/i.test(nextLabel)) return 'Bước kế tiếp kiểm tra điều kiện nào của current?';
    if (/^đi tới node/i.test(nextLabel)) return 'current sẽ chuyển tới giá trị nào ở mắt xích kế tiếp?';
    return 'Bước tiếp theo làm gì với node mà current đang trỏ tới?';
  }
  if (lessonId === 'pointer') {
    if (/^cho p giữ địa chỉ/i.test(nextLabel)) return 'Con trỏ p sẽ nhận địa chỉ của ô nhớ nào?';
    if (/^ghi giá trị qua p/i.test(nextLabel)) return 'Lệnh qua *p sắp làm thay đổi giá trị nào?';
    if (/^chuyển p/i.test(nextLabel)) return 'Sau bước này, p trỏ tới ô nhớ nào?';
  }
  if (lessonId === 'char-frequency') {
    if (/^xét/i.test(nextLabel)) return 'Ký tự nào của chuỗi sẽ được xét tiếp theo?';
    if (/^in\b/i.test(nextLabel)) return 'Sau khi xét hết chuỗi, chương trình làm gì với count?';
    if (/^kết thúc/i.test(nextLabel)) return 'Sau khi in count, chương trình thực hiện bước nào?';
  }
  if (lessonId === 'casts' && /^nâng/i.test(nextLabel)) return 'Toán hạng nào sẽ được đổi từ int sang double?';
  if (lessonId === 'casts' && /^tạo kết quả double/i.test(nextLabel)) return 'Sau khi đổi kiểu, bước kế tiếp tính kết quả nào?';
  if (/^(kiểm tra|xét điều kiện|so sánh|đánh giá|điều kiện)/i.test(nextLabel)) {
    if (lessonId === 'find-max') return 'Giá trị nào sẽ được so sánh tiếp theo?';
    if (lessonId === 'pattern-rectangle' || lessonId === 'pattern-butterfly') return 'Ô nào của hình sẽ được xét tiếp?';
    if (lessonId === 'substring-search') return 'Vị trí nào của chuỗi sẽ được so khớp tiếp?';
    if (lessonId === 'break-continue') return 'Điều kiện nào sẽ được kiểm tra tiếp?';
    return 'Điều kiện hoặc giá trị nào sẽ được xét tiếp?';
  }
  if (lessonDetails[lessonId]?.kind === 'pattern') {
    if (/^(in|vẽ|cout|ghi|đặt)/i.test(nextLabel)) return 'Ô nào sẽ nhận ký tự tiếp theo?';
    if (/^(chuyển|sang hàng|kết thúc hàng)/i.test(nextLabel)) return 'Vòng lặp sẽ chuyển sang hàng nào tiếp theo?';
    return 'Bước tiếp theo khi vẽ sẽ xử lý vị trí nào?';
  }
  if (/^(tăng|giảm|lùi|chạy\s*(\+\+|--)|\+\+|--|dịch|cập nhật|left tăng|right giảm)/i.test(nextLabel)) {
    if (lessonId === 'bubble') return 'Chỉ số j sẽ được cập nhật thế nào?';
    if (lessonId === 'insertion') return 'Bước này thay đổi chỉ số j hay dịch phần tử?';
    if (lessonId === 'reverse-array') return 'Hai chỉ số đầu mút sẽ tiến lại gần nhau ra sao?';
    if (lessonId === 'two-sum') return 'Con trỏ nào sẽ được dịch để tiếp tục tìm?';
    if (lessonId === 'binary') return 'Khoảng đang xét sẽ thu hẹp về phía nào?';
    if (lessonId === 'linear-search') return 'Chỉ số i sẽ chuyển tới ô nào tiếp theo?';
    if (lessonId === 'merge-sort') return 'Chỉ số trộn nào sẽ tiến tới phần tử kế tiếp?';
    return 'Biến hoặc chỉ số nào sẽ thay đổi ở bước kế tiếp?';
  }
  return PRACTICE_PREDICTION_PROMPTS[lessonId] || 'Sau trạng thái đang hiển thị, thao tác nào diễn ra tiếp?';
}

function buildPredictionPracticeQuestions(lessonId, frames) {
  const questions = [];
  for (const sourceIndex of selectPredictionTransitions(frames)) {
    const nextIndex = sourceIndex + 1;
    const answer = practiceFrameAnswer(frames[nextIndex]);
    const distractors = [];
    for (let distance = 2; distance < frames.length && distractors.length < 2; distance++) {
      const candidateIndex = (sourceIndex + distance) % frames.length;
      if (candidateIndex === nextIndex) continue;
      const candidate = practiceFrameLabel(frames[candidateIndex]);
      if (candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
    }
    if (distractors.length < 2) {
      for (let index = 0; index < frames.length && distractors.length < 2; index++) {
        if (index === nextIndex || index === sourceIndex) continue;
        const candidate = String(frames[index]?.summary || frames[index]?.detail || '');
        if (candidate && candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
      }
    }
    if (distractors.length < 2) continue;
    questions.push(makePracticeQuestion('prediction', frames, sourceIndex, nextIndex,
      practicePredictionPrompt(lessonId, frames[nextIndex]), answer, [answer, ...distractors], {
        hint: 'Nhìn trạng thái đang tô sáng và dòng C++ tương ứng trước khi chọn.',
        explanation: frames[nextIndex]?.detail,
      }));
  }
  return questions;
}

function makeLessonStateQuestion(lessonId, frames, dataset) {
  if (lessonId === 'casts' && dataset?.values?.length >= 2 && dataset.values[1] !== 0) {
    const index = frames.findIndex(frame => /Lưu vào whole/i.test(frame.label || ''));
    const frame = frames[index];
    if (frame) {
      const [numerator, denominator] = dataset.values;
      const answer = Math.trunc(numerator / denominator);
      const options = [...new Set([answer, answer + 1, answer - 1])];
      return makePracticeQuestion('state', frames, index, index,
        'Phép chia hai số int ghi giá trị nào vào whole?', answer, options,
        { context: frame.detail, hint: 'Với hai toán hạng int, C++ bỏ phần lẻ về phía 0.',
          explanation: `whole nhận ${numerator} / ${denominator} = ${answer}; phép chia double ở bước sau mới giữ phần lẻ.` });
    }
  }
  if (lessonId === 'linkedlist' && dataset?.values?.length >= 3) {
    const index = frames.findIndex(frame => /^Chèn /.test(frame.label || ''));
    const frame = frames[index];
    if (frame) {
      const value = dataset.values.at(-1);
      const head = dataset.values[0];
      let alternative = value + 1;
      if (alternative === head) alternative++;
      return makePracticeQuestion('state', frames, index, index,
        'Node mới được nối vào danh sách mang giá trị nào?', value,
        [value, head, alternative],
        { context: frame.detail, hint: 'Đọc giá trị của node mới trước khi theo dõi các liên kết next.',
          explanation: `Node mới chứa ${value}; dữ liệu trong node không làm thay đổi các node cũ.` });
    }
  }
  if (lessonDetails[lessonId]?.kind === 'pattern') {
    const index = frames.findIndex(frame => Array.isArray(frame.scene?.active)
      && frame.scene.active.length === 2
      && Array.isArray(frame.scene.rows));
    const frame = frames[index];
    if (frame) {
      const [rowIndex, colIndex] = frame.scene.active;
      const rowCount = frame.scene.rows.length;
      const colCount = Math.max(0, ...frame.scene.rows.map(row => Array.isArray(row) ? row.length : 0));
      const row = rowIndex + 1;
      const col = colIndex + 1;
      const answer = `Hàng ${row}, cột ${col}`;
      const alternatives = [
        `Hàng ${row}, cột ${col < colCount ? col + 1 : Math.max(1, col - 1)}`,
        `Hàng ${row < rowCount ? row + 1 : Math.max(1, row - 1)}, cột ${col}`,
      ];
      const options = [...new Set([answer, ...alternatives])];
      if (options.length === 3) {
        return makePracticeQuestion('state', frames, index, index,
          'Mô phỏng đang xét ô nào trong hình?', answer, options,
          { context: frame.detail || frame.label, hint: 'Đọc hàng và cột đang được tô sáng.',
            explanation: `${answer} là vị trí đang được xử lý.` });
      }
    }
  }
  if (lessonId === 'linear-search') {
    const index = frames.findIndex(frame => Number.isInteger(frame.scene?.active)
      && Array.isArray(frame.scene?.values));
    const frame = frames[index];
    if (frame) {
      const value = frame.scene.values[frame.scene.active];
      const answer = String(value);
      const alternatives = [...new Set((dataset?.values || []).slice(0, -1)
        .filter(item => String(item) !== answer).map(String))].slice(0, 2);
      if (alternatives.length === 2) {
        return makePracticeQuestion('state', frames, index, index,
          'Ô a[i] đang được xét chứa giá trị nào?', answer, [answer, ...alternatives],
          { context: `i = ${frame.scene.active} · target = ${frame.scene.target} · ${frame.detail}`,
            hint: 'Đọc số trong ô đang được viền sáng.',
            explanation: `a[${frame.scene.active}] = ${answer}; đây là giá trị đang so với target.` });
      }
    }
  }
  if (lessonId === 'switch-case') {
    const index = frames.findIndex(frame => frame.scene?.switchView?.phase === 'evaluate');
    const frame = frames[index];
    const choice = Number(frame?.scene?.switchView?.choice);
    if (frame && Number.isSafeInteger(choice)) {
      const options = [...new Set([choice, ...[1, 2, 3, 0].filter(value => value !== choice).slice(0, 2)])];
      return makePracticeQuestion('state', frames, index, index,
        'Biểu thức switch đang đọc choice bằng bao nhiêu?', choice, options,
        { context: frame.detail, hint: 'Đọc giá trị choice ở bộ chọn nhánh.',
          explanation: `switch xét choice = ${choice} để tìm case phù hợp.` });
    }
  }
  if (lessonId === 'pointer-swap') {
    const index = frames.findIndex(frame => Array.isArray(frame.vars)
      && frame.vars.some(item => item[0] === '*a')
      && frame.vars.some(item => item[0] === '*b'));
    const frame = frames[index];
    const first = practiceInteger(frame?.vars?.find(item => item[0] === '*a')?.[1]);
    const second = practiceInteger(frame?.vars?.find(item => item[0] === '*b')?.[1]);
    if (frame && first !== null && second !== null) {
      let distractor = first + 1;
      while (distractor === first || distractor === second) distractor++;
      return makePracticeQuestion('state', frames, index, index,
        'Ô nhớ x, được trỏ bởi *a, đang giữ giá trị nào?', first,
        [first, second, distractor],
        { context: frame.detail, hint: 'Theo mũi tên *a tới ô nhớ x.',
          explanation: `*a trỏ tới x và x đang giữ ${first}.` });
    }
  }
  if (lessonId === 'scope') {
    const index = frames.findIndex(frame => frame.scene?.phase === 'inner-init');
    const frame = frames[index];
    const inner = practiceInteger(frame?.scene?.innerValue);
    const outer = practiceInteger(frame?.scene?.outerValue);
    if (frame && inner !== null && outer !== null) {
      let alternative = inner + 1;
      if (alternative === outer) alternative++;
      return makePracticeQuestion('state', frames, index, index,
        'Trong khối if, tên score đang thấy có giá trị nào?', inner,
        [inner, outer, alternative],
        { context: frame.detail, hint: 'Trong khối if, score cục bộ che tên score bên ngoài.',
          explanation: `Tên score trong khối đang đọc biến cục bộ: ${inner}; score ngoài vẫn là ${outer}.` });
    }
  }
  if (lessonId === 'factorial') {
    const index = frames.findIndex(frame => /factorial\(\d+\)/i.test(frame.label || ''));
    if (index < 0) return null;
    const match = String(frames[index].label).match(/factorial\((\d+)\)/i);
    const value = Number(match?.[1]);
    if (!Number.isSafeInteger(value)) return null;
    const options = [value, value + 1, value + 2].map(String);
    return makePracticeQuestion('state', frames, index, index,
      'Lời gọi factorial đang giữ n bằng bao nhiêu?', value, options,
      { context: frames[index].detail, hint: 'Đọc tham số n trong lời gọi đang nằm trên ngăn xếp.',
        explanation: `Khung lời gọi hiện tại là factorial(${value}); n = ${value}.` });
  }
  if (lessonId === 'function-parameters') {
    const index = frames.findIndex(frame => frame.scene?.phase === 'bind-parameter');
    const frame = frames[index];
    const value = practiceInteger(frame?.scene?.argument);
    if (!frame || value === null) return null;
    return makePracticeQuestion('state', frames, index, index,
      'Khi vào square(int x), tham số x nhận giá trị nào?', value,
      [value, value + 1, value + 2],
      { context: frame.detail,
        hint: 'Tham số x nhận bản sao của đối số được truyền vào hàm.',
        explanation: `argument = ${value}; vì truyền bằng giá trị, x bắt đầu bằng một bản sao bằng ${value}.` });
  }
  if (lessonId === 'insertion') {
    const index = frames.findIndex(frame => frame.phase === 'take');
    const detail = String(frames[index]?.detail || '');
    const match = detail.match(/key\s*=\s*(-?\d+)/i) || detail.match(/a\[\d+\]\s*=\s*(-?\d+)/i);
    const value = Number(match?.[1]);
    if (index < 0 || !Number.isSafeInteger(value)) return null;
    const alternatives = [...new Set((dataset?.values || []).filter(item => item !== value).map(String))].slice(0, 2);
    while (alternatives.length < 2) {
      const candidate = String(value + alternatives.length + 1);
      if (candidate !== String(value) && !alternatives.includes(candidate)) alternatives.push(candidate);
    }
    return makePracticeQuestion('state', frames, index, index,
      'Giá trị nào đang được giữ làm key ngoài mảng?', value, [String(value), ...alternatives],
      { context: detail, hint: 'Ô trống trong mảng giữ vị trí; key đang được giữ riêng để chèn sau.',
        explanation: `key = ${value}; giá trị này sẽ được đặt lại sau khi mở đúng vị trí.` });
  }
  return null;
}

function buildStateReadingPracticeQuestions(lessonId, frames, dataset = null) {
  const lessonQuestion = makeLessonStateQuestion(lessonId, frames, dataset);
  if (lessonQuestion) return [lessonQuestion];
  const questions = [];
  const valuesByFrame = frames.map(traceVariableValues);
  const sampleIndices = new Set(selectPredictionTransitions(frames, 16));
  if (frames.length) sampleIndices.add(frames.length - 1);
  for (const index of sampleIndices) {
    const frame = frames[index];
    const current = valuesByFrame[index];
    const candidate = [...current.entries()].sort((left, right) => Number(right[1].active) - Number(left[1].active))[0];
    if (!candidate) continue;
    const [name, item] = candidate;
    const alternatives = new Set();
    for (const values of valuesByFrame) {
      const sameVariable = values.get(name);
      if (sameVariable && sameVariable.value !== item.value) alternatives.add(String(sameVariable.value));
      for (const [otherName, otherItem] of values) {
        if (otherName !== name && otherItem.value !== item.value) alternatives.add(String(otherItem.value));
      }
    }
    const wrong = [...alternatives].slice(0, 2);
    if (!wrong.length) continue;
    questions.push(makePracticeQuestion('state', frames, index, index,
      `${name} đang có giá trị nào ở trạng thái này?`, item.value,
      [String(item.value), ...wrong], {
        context: frame.detail || frame.summary || frame.label || 'Quan sát mô phỏng hiện tại.',
        hint: `Tìm ${name} trong dải biến hoặc nhãn của mô hình.`,
        explanation: `${name} = ${item.value}. ${frame.detail || frame.summary || ''}`,
      }));
  }
  return questions;
}

function buildSourceLinePracticeQuestions(lessonId, frames, dataset) {
  const lesson = lessonDetails[lessonId];
  if (!lesson) return [];
  const program = withPracticeState(lessonId, dataset, () => {
    const source = buildLessonProgram(lessonId, dataValues, stringInput);
    return {
      formatted: formatCppLines(source.lines),
      offset: source.offset || 0,
    };
  });
  const lines = program.formatted.lines;
  const sourceToDisplay = program.formatted.sourceToDisplay;
  const usableLines = lines
    .map((line, lineIndex) => ({ line: String(line).trim(), lineIndex }))
    .filter(item => item.line && !/^[{};,]+$/.test(item.line));
  const questions = [];

  for (const index of selectPredictionTransitions(frames, 8)) {
    const frame = frames[index];
    const next = frames[index + 1];
    if (!next) continue;
    let sourceModel = null;
    let codeFrameIndex = index + 1;
    let correctIndex;
    if (lessonId === 'sorting-comparison') {
      const nextModels = next.scene?.sortingComparison?.models || [];
      const currentModels = frame.scene?.sortingComparison?.models || [];
      sourceModel = nextModels.find(model => model.state?.codeLines?.length);
      if (!sourceModel) {
        sourceModel = currentModels.find(model => model.state?.codeLines?.length);
        codeFrameIndex = index;
      }
      const sourceNumber = sourceModel?.state?.codeLines?.[0];
      if (!Number.isInteger(sourceNumber)) continue;
      const mapped = sourceToDisplay[sourceNumber - 1];
      if (!Number.isInteger(mapped)) continue;
      correctIndex = mapped + (sourceModel.state.codeLineOffsets?.[sourceNumber] || 0);
    } else {
      const codeFrame = next.line === false ? frame : next;
      codeFrameIndex = codeFrame === next ? index + 1 : index;
      const fallbackLine = lesson.lineForStep?.[Math.min(codeFrameIndex, (lesson.lineForStep?.length || 1) - 1)];
      const rawLine = codeFrame.line === false ? null : (codeFrame.line ?? fallbackLine ?? 0);
      const sourceLine = Number.isInteger(rawLine) ? rawLine + program.offset : -1;
      if (sourceLine < 0) continue;
      const mappedIndex = Math.min(sourceLine, sourceToDisplay.length - 1);
      correctIndex = sourceToDisplay[mappedIndex] ?? mappedIndex;
    }
    if (correctIndex < 0 || correctIndex >= lines.length) continue;
    const correctLine = lines[correctIndex];
    if (correctLine === undefined) continue;
    const answer = `${correctIndex + 1}. ${String(correctLine).trim()}`;
    const distractors = usableLines
      .filter(item => item.lineIndex !== correctIndex && item.line !== String(correctLine).trim())
      .sort((left, right) => Math.abs(left.lineIndex - correctIndex) - Math.abs(right.lineIndex - correctIndex))
      .slice(0, 2)
      .map(item => `${item.lineIndex + 1}. ${item.line}`);
    if (distractors.length < 2) continue;
    const prompt = sourceModel
      ? `Trong mô hình ${sourceModel.name}, dòng C++ nào thực hiện bước kế tiếp?`
      : 'Dòng C++ nào thực hiện bước kế tiếp trong mô phỏng?';
    const question = makePracticeQuestion('source-line', frames, index, index + 1,
      prompt, answer,
      [answer, ...distractors], {
        context: frame.detail || frame.summary || frame.label || 'So sánh trạng thái trước và sau bước kế tiếp.',
        hint: 'Đối chiếu thay đổi trong mô phỏng với ý nghĩa của từng dòng code.',
        explanation: `Dòng ${correctIndex + 1}: ${String(correctLine).trim()}. ${next.detail || next.summary || ''}`,
      });
    question.codeFrameIndex = codeFrameIndex;
    if (sourceModel) question.sourceModelId = sourceModel.id;
    questions.push(question);
  }
  return questions;
}

function findPracticeComparison(line) {
  const control = String(line).match(/^\s*(if|while|for)\s*\(/);
  if (!control) return null;
  const open = String(line).indexOf('(', control.index);
  let depth = 1;
  let close = -1;
  for (let index = open + 1; index < line.length; index++) {
    if (line[index] === '(') depth++;
    else if (line[index] === ')' && --depth === 0) {
      close = index;
      break;
    }
  }
  if (close < 0) return null;

  const sections = [];
  let start = open + 1;
  depth = 0;
  for (let index = start; index < close; index++) {
    if (line[index] === '(') depth++;
    else if (line[index] === ')') depth--;
    else if (line[index] === ';' && depth === 0) {
      sections.push({ start, end: index });
      start = index + 1;
    }
  }
  sections.push({ start, end: close });
  const condition = control[1] === 'for' ? sections[1] : sections[0];
  if (!condition) return null;

  for (let index = condition.start; index < condition.end; index++) {
    const operator = ['<=', '>=', '==', '!=', '<', '>'].find(token => line.startsWith(token, index));
    if (!operator) continue;
    const before = line[index - 1] || '';
    const after = line[index + operator.length] || '';
    if (/[<>!=]/.test(before) || /[<>!=]/.test(after)) continue;
    return { operator, start: index, end: index + operator.length };
  }
  return null;
}

function buildCodeRepairPracticeQuestions(sourceQuestions) {
  const replacements = {
    '<': ['>', '<='],
    '<=': ['>', '<'],
    '>': ['<', '>='],
    '>=': ['<', '>'],
    '==': ['!=', '<'],
    '!=': ['==', '>'],
  };
  const questions = [];
  for (const source of sourceQuestions) {
    const numberedLine = String(source.answer).match(/^(\d+)\.\s*(.*)$/);
    if (!numberedLine) continue;
    const correctLine = numberedLine[2];
    const comparison = findPracticeComparison(correctLine);
    if (!comparison) continue;
    const wrongLines = replacements[comparison.operator]
      .map(operator => `${correctLine.slice(0, comparison.start)}${operator}${correctLine.slice(comparison.end)}`);
    if (wrongLines.some(line => line === correctLine)) continue;
    questions.push({
      ...source,
      key: `code-repair:${source.key}`,
      type: 'code-repair',
      prompt: 'Dấu so sánh trong dòng này đã bị sửa. Chọn phiên bản đúng.',
      answer: correctLine,
      options: shufflePracticeOptions([correctLine, ...wrongLines]),
      context: 'Dòng đang hiện trong khung code có một dấu so sánh sai. Hãy đối chiếu với trạng thái mô phỏng.',
      hint: 'Tính thử hai vế của điều kiện rồi chọn dấu phù hợp với trace.',
      explanation: `Dòng đúng là: ${correctLine}. ${source.explanation}`,
      displayCodeLine: wrongLines[0],
      displayLineNumber: Number(numberedLine[1]),
    });
  }
  return questions;
}

function practiceQuestionProgress(question, frameCount) {
  return frameCount > 1 ? question.sourceIndex / (frameCount - 1) : 0;
}

function pickPracticeStageQuestion(pools, target, usedTransitions, frameCount) {
  for (const pool of pools) {
    const choices = (pool || []).filter(question => question
      && !usedTransitions.has(`${question.sourceIndex}:${question.nextIndex}`));
    if (!choices.length) continue;
    choices.sort((left, right) =>
      Math.abs(practiceQuestionProgress(left, frameCount) - target)
        - Math.abs(practiceQuestionProgress(right, frameCount) - target)
    );
    const selected = choices[0];
    usedTransitions.add(`${selected.sourceIndex}:${selected.nextIndex}`);
    return selected;
  }
  return null;
}

function practiceDatasetDescription(dataset) {
  if (dataset?.stringInput) return `“${dataset.stringInput}”`;
  if (dataset?.stringPair?.length) return dataset.stringPair.join(' · ');
  if (dataset?.values?.length) return `[${dataset.values.join(', ')}]`;
  return 'dữ liệu hiện tại của bài';
}

function buildGuidedPracticeQuestions(lessonId, frames, dataset, challengeFrames = frames, challengeDataset = dataset) {
  const predictions = buildPredictionPracticeQuestions(lessonId, frames);
  const challengePredictions = challengeFrames === frames
    ? predictions
    : buildPredictionPracticeQuestions(lessonId, challengeFrames);
  const states = buildStateReadingPracticeQuestions(lessonId, frames, dataset);
  const specializedState = buildSpecializedStatePracticeQuestion(lessonId, frames);
  const decisions = [
    ...buildCpuPracticeQuestions(lessonId, frames),
    ...buildPositionPracticeQuestions(frames),
  ];
  const variables = buildVariablePracticeQuestions(lessonId, frames, dataset);
  const charFrequencyApply = lessonId === 'char-frequency'
    ? buildCharFrequencyApplyQuestion(frames, dataset)
    : [];
  const switchDecisions = lessonId === 'switch-case'
    ? decisions.filter(question => question.type === 'cpu')
    : [];
  const codeLines = buildSourceLinePracticeQuestions(lessonId, frames, dataset);
  const codeRepairs = buildCodeRepairPracticeQuestions(codeLines);
  const specializedApply = buildSpecializedApplyPracticeQuestion(lessonId, frames, dataset);
  const isReviewedLesson = Array.isArray(PRACTICE_READY_LESSON_IDS)
    && PRACTICE_READY_LESSON_IDS.includes(lessonId);
  const challengeAvailable = JSON.stringify(dataset) !== JSON.stringify(challengeDataset);
  const stagePlan = [
    { id: 'read', target: 0.1, pools: [specializedState ? [specializedState] : [], states, predictions] },
    { id: 'predict', target: 0.3, pools: [predictions] },
    { id: 'source', target: 0.5, pools: [codeLines, predictions] },
    { id: 'apply', target: 0.7, pools: isReviewedLesson
      ? specializedApply ? [[specializedApply], codeRepairs, variables, decisions]
        : lessonId === 'switch-case'
        ? [switchDecisions, codeRepairs, variables, decisions]
        : lessonId === 'char-frequency'
          ? [charFrequencyApply, codeRepairs, variables, decisions]
          : [codeRepairs, variables, decisions]
      : [codeRepairs, variables, decisions, predictions] },
    { id: 'challenge', target: 0.75, pools: [challengePredictions, predictions] },
  ];
  const challengeCount = challengeFrames.length;
  const used = new Set();
  let prediction = null;
  return stagePlan.map((stage, index) => {
    let selected;
    if (stage.id === 'source' && prediction) {
      selected = codeLines.find(question => question.sourceIndex === prediction.sourceIndex
        && question.nextIndex === prediction.nextIndex) || null;
    } else if (stage.id === 'challenge' && challengeAvailable) {
      selected = pickPracticeStageQuestion(stage.pools, stage.target, new Set(), challengeCount);
    } else {
      const stageUsed = stage.id === 'apply' ? new Set() : used;
      selected = pickPracticeStageQuestion(stage.pools, stage.target, stageUsed,
        stage.id === 'challenge' ? challengeCount : frames.length);
    }
    if (!selected) return null;
    if (stage.id === 'predict') prediction = selected;
    if (stage.id !== 'source' && stage.id !== 'challenge' && stage.id !== 'apply') {
      used.add(`${selected.sourceIndex}:${selected.nextIndex}`);
    }
    const question = { ...selected, options: selected.options ? [...selected.options] : null };
    question.stageId = stage.id;
    question.stageIndex = index;
    question.stageLabel = PRACTICE_STEP_LABELS[index];
    if (stage.id === 'apply' && isReviewedLesson && !question.practicePlan) {
      question.practicePlan = `apply:${lessonId}:trace`;
    }
    if (stage.id === 'challenge') {
      question.traceSource = challengeAvailable ? 'challenge' : 'main';
      question.prompt = challengeAvailable
        ? `Dữ liệu mới ${practiceDatasetDescription(challengeDataset)}: ${question.prompt}`
        : question.prompt;
      question.context = challengeAvailable
        ? 'Trace được dựng lại bằng một bộ dữ liệu hợp lệ khác của cùng bài.'
        : 'Dữ liệu của bài là cố định; bước này dùng một checkpoint khác chưa xuất hiện trong lượt.';
    }
    return question;
  }).filter(Boolean);
}
