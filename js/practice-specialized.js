const PRACTICE_SPECIAL_STATE_PLANS = Object.freeze({
  graph: { names: ['queue', 'lớp'], prompt: 'Queue BFS đang chứa những đỉnh nào?', distractors: ['A, B', 'A, C'] },
  tree: { names: ['current', 'stdout'], prompt: 'Biến current đang trỏ tới nút nào?', distractors: ['nullptr', 'A'] },
  oop: { names: ['name', 'đối tượng'], prompt: 'Thuộc tính name của đối tượng đang có giá trị nào?', distractors: ['Linh', 'Minh'] },
  variables: { names: ['đang xét'], prompt: 'Chương trình đang khởi tạo biến nào?', distractors: ['age', 'height'] },
  io: { names: ['stdin'], prompt: 'Dữ liệu trong stdin hiện đã được đọc chưa?', distractors: ['chưa đọc', 'đã đọc'] },
  'base-summary': { names: ['price / count', 'total'], prompt: 'Phiếu đang giữ đơn giá và số lượng nào?', distractors: ['6 / 4', '5 / 3'] },
  'dynamic-array': { names: ['a'], prompt: 'Con trỏ a hiện giữ địa chỉ hoặc trạng thái nào?', distractors: ['0x300', 'nullptr', 'con trỏ treo'] },
  'memory-lifetime': { names: ['heap'], prompt: 'Vùng nhớ heap đang ở trạng thái nào?', distractors: ['đang được cấp phát', 'đã giải phóng', 'chưa cấp phát'] },
  'graph-representation': { names: ['adj[A]', 'matrix'], prompt: 'Danh sách kề của A đang ghi trạng thái nào?', distractors: ['∅', 'B', 'B, C'] },
  dfs: { names: ['top', 'u'], prompt: 'Đỉnh nào đang ở đầu stack DFS?', distractors: ['A', 'B', 'C'] },
  knapsack: { names: ['món'], prompt: 'Chương trình đang xét món số mấy?', distractors: ['1', '2', '3'] },
  'encapsulation-inheritance': { names: ['name'], prompt: 'Thuộc tính name đang được khai báo với mức truy cập nào?', distractors: ['private', 'protected', 'public'] },
  'kruskal-dsu': { names: ['parent'], prompt: 'Mảng parent đang có trạng thái nào?', distractors: ['0 1 2 3 4', '0 0 2 3 4', '0 0 0 0'] },
  'topological-sort': { names: ['indegree', 'queue'], prompt: 'Các đỉnh hiện còn bao nhiêu cạnh đi vào?', distractors: ['0 0 2 1 2', '0 1 1 0 2', '0 0 0 0 0'] },
  'sorting-comparison': { names: ['lượt mô phỏng'], prompt: 'Ba mô hình đang ở lượt mô phỏng nào?', distractors: ['0 / 12', '4 / 12', '12 / 12'] },
});

function practiceVarText(frame, name) {
  const item = frame?.vars?.find(entry => String(entry?.[0]) === name);
  return item ? String(item[1]) : null;
}

function practiceUniqueOptions(answer, alternatives) {
  return [...new Set([String(answer), ...alternatives.map(String).filter(value => value !== String(answer))])].slice(0, 3);
}

function makeSpecialPracticeState(lessonId, frames, index, prompt, answer, options, hint, explanation) {
  if (index < 0 || !frames[index] || options.length < 3) return null;
  return makePracticeQuestion('state', frames, index, index, prompt, answer, options, {
    context: frames[index].detail || frames[index].summary || frames[index].label,
    hint,
    explanation,
    practicePlan: `state:${lessonId}`,
  });
}

function buildSpecializedStatePracticeQuestion(lessonId, frames) {
  if (lessonId === 'stack') {
    const index = frames.findIndex(frame => Array.isArray(frame.stack) && frame.stack.length > 1);
    const stack = frames[index]?.stack || [];
    if (index >= 0) {
      const answer = String(stack.at(-1));
      const alternatives = [...stack.slice(0, -1).reverse(), 'rỗng'];
      let filler = Number(answer) + 1;
      while (alternatives.filter(value => String(value) !== answer).length < 2) {
        const candidate = String(filler++);
        if (candidate !== answer && !alternatives.map(String).includes(candidate)) alternatives.push(candidate);
      }
      const options = practiceUniqueOptions(answer, alternatives);
      return makeSpecialPracticeState(lessonId, frames, index,
        'Nếu gọi top(), phần tử nào đang ở đỉnh stack?', answer, options,
        'Stack lấy phần tử vào sau cùng trước; đọc khối trên cùng của mô hình.',
        `Đỉnh stack là ${answer}; top() chỉ đọc phần tử này, chưa xóa nó.`);
    }
  }
  if (lessonId === 'variables') {
    const index = frames.findIndex(frame => frame.scene?.focus && frame.scene?.slots?.length);
    const frame = frames[index];
    const slot = frame?.scene?.slots?.find(item => item.id === frame.scene.focus);
    if (slot) {
      const answer = `${slot.name} · ${slot.typeLabel}`;
      const options = practiceUniqueOptions(answer, frame.scene.slots
        .filter(item => item.id !== slot.id).map(item => `${item.name} · ${item.typeLabel}`));
      return makeSpecialPracticeState(lessonId, frames, index,
        'Ô nhớ đang được khởi tạo thuộc biến và kiểu dữ liệu nào?', answer, options,
        'Đối chiếu tên ô nhớ đang sáng với nhãn kiểu nằm ngay dưới tên biến.',
        `${slot.name} được khai báo là ${slot.type}; ô nhớ chỉ nhận giá trị theo kiểu đó.`);
    }
  }
  if (lessonId === 'memory-lifetime') {
    const index = frames.findIndex(frame => practiceVarText(frame, 'heap') === 'đã giải phóng');
    if (index >= 0) return makeSpecialPracticeState(lessonId, frames, index,
      'Vùng nhớ heap đang ở trạng thái nào?', 'đã giải phóng',
      ['đã giải phóng', 'đang được cấp phát', 'chưa cấp phát'],
      'Đọc trạng thái khối nhớ trong mô hình và đối chiếu với thao tác delete.',
      'Khối heap đã được giải phóng; địa chỉ cũ không còn được truy cập.');
  }
  if (lessonId === 'io') {
    const index = frames.findIndex(frame => ['chưa đọc', 'đã đọc'].includes(practiceVarText(frame, 'stdin')));
    const frame = frames[index];
    const answer = practiceVarText(frame, 'stdin');
    if (frame && answer) return makeSpecialPracticeState(lessonId, frames, index,
      'Dữ liệu trong stdin hiện đã được đọc chưa?', answer,
      ['chưa đọc', 'đã đọc', 'đã in ra'],
      'Theo dõi trạng thái inputConsumed của luồng stdin.',
      `stdin đang ở trạng thái “${answer}”.`);
  }
  if (lessonId === 'choose-structure') {
    const index = 0;
    const answer = String(frames[index]?.label || '');
    const options = practiceUniqueOptions(answer, frames.slice(1).map(frame => frame.label || ''));
    return makeSpecialPracticeState(lessonId, frames, index,
      'Yêu cầu dữ liệu nào đang được mô tả ở bước này?', answer, options,
      'Đọc thao tác cần hỗ trợ trong thẻ đang sáng.',
      `${answer} là nhu cầu được mô tả ở trạng thái đang chọn.`);
  }
  if (lessonId === 'sorting-comparison') {
    const index = Math.min(1, frames.length - 1);
    const count = frames[index]?.scene?.sortingComparison?.models?.length;
    if (Number.isInteger(count)) {
      const answer = `${count} thuật toán`;
      return makeSpecialPracticeState(lessonId, frames, index,
        'Có bao nhiêu mô hình sắp xếp đang chạy song song?', answer,
        [answer, `${count - 1} thuật toán`, `${count + 1} thuật toán`],
        'Đếm các hàng thuật toán trong bảng so sánh.',
        `Bảng đang chạy ${count} mô hình trên cùng dãy đầu vào.`);
    }
  }
  const plan = PRACTICE_SPECIAL_STATE_PLANS[lessonId];
  if (!plan) return null;
  for (const name of plan.names) {
    const observed = frames.map((frame, index) => ({ index, value: practiceVarText(frame, name) }))
      .filter(item => item.value !== null);
    const unique = [...new Set(observed.map(item => item.value))];
    if (!observed.length) continue;
    const selected = observed.find(item => unique.filter(value => value !== item.value).length >= 2)
      || observed.find(item => unique.some(value => value !== item.value));
    if (!selected) continue;
    const alternatives = unique.filter(value => value !== selected.value);
    for (const fallback of plan.distractors) if (alternatives.length < 2 && fallback !== selected.value && !alternatives.includes(fallback)) alternatives.push(fallback);
    const options = practiceUniqueOptions(selected.value, alternatives);
    if (options.length < 3) continue;
    return makeSpecialPracticeState(lessonId, frames, selected.index,
      plan.prompt, selected.value, options,
      `Đọc giá trị của ${name} ở bảng trạng thái tại khung đang sáng.`,
      `${name} đang là “${selected.value}” trong trạng thái này.`);
  }
  return null;
}

function practiceApplyChoice(lessonId, frames, index, prompt, answer, options, hint, explanation) {
  const choices = practiceUniqueOptions(answer, options);
  if (index < 0 || !frames[index] || choices.length < 3 || !choices.includes(String(answer))) return null;
  const question = makePracticeQuestion('cpu', frames, index, index, prompt, answer, choices, {
    context: frames[index].detail || frames[index].summary || frames[index].label,
    hint,
    explanation,
    practicePlan: `apply:${lessonId}`,
  });
  question.codeFrameIndex = index;
  return question;
}

function practiceApplyNumber(lessonId, frames, index, prompt, answer, hint, explanation, variableName = '') {
  const value = practiceInteger(answer);
  if (index < 0 || value === null) return null;
  const question = makePracticeQuestion('variable', frames, index, index, prompt, value, null, {
    context: frames[index].detail || frames[index].summary || frames[index].label,
    hint,
    explanation,
    retryLimit: 1,
    variableName,
    practicePlan: `apply:${lessonId}`,
  });
  question.codeFrameIndex = index;
  return question;
}

function practiceFrameVariableValue(frame, names) {
  for (const name of names) {
    const item = frame?.vars?.find(entry => String(entry?.[0]) === name);
    if (item) return { name, value: item[1] };
  }
  return null;
}

function practiceLastNumber(frames, names) {
  for (let index = frames.length - 1; index >= 0; index--) {
    const found = practiceFrameVariableValue(frames[index], names);
    const value = practiceInteger(found?.value);
    if (value !== null) return { index, value, name: found.name };
  }
  return null;
}

function buildSpecializedApplyPracticeQuestion(lessonId, frames, dataset) {
  const lastIndex = frames.length - 1;
  const last = frames[lastIndex] || {};
  if (lessonId === 'pointer') {
    const value = practiceInteger(last.scene?.y);
    return practiceApplyNumber(lessonId, frames, lastIndex,
      'Sau khi p nhận &y, đọc *p sẽ cho giá trị nào?', value,
      'p trỏ tới ô y; toán tử * đọc giá trị đang lưu trong ô đó.',
      `p trỏ tới y nên *p = y = ${value}.`, '*p');
  }
  if (lessonId === 'condition') {
    const index = frames.findIndex(frame => frame.scene?.phase === 'evaluate');
    const scene = frames[index]?.scene;
    if (scene) {
      const answer = scene.passes ? 'Đạt yêu cầu' : 'Cần cố gắng';
      return practiceApplyChoice(lessonId, frames, index,
        `score = ${scene.score}, ngưỡng = ${scene.threshold}: result nhận nội dung nào?`, answer,
        ['Đạt yêu cầu', 'Cần cố gắng', 'Chưa gán'],
        'So sánh score với ngưỡng; chỉ một nhánh gán giá trị cho result.',
        `Điều kiện ${scene.passes ? 'đúng' : 'sai'} nên result nhận “${answer}”.`);
    }
  }
  if (lessonId === 'stack') {
    const index = frames.findIndex(frame => Array.isArray(frame.stack) && frame.stack.length >= 3);
    const stack = frames[index]?.stack || [];
    const answer = String(stack.at(-1));
    const alternatives = [...new Set([...stack.slice(0, -1).map(String), 'stack rỗng'])]
      .filter(value => value !== answer);
    let filler = (practiceInteger(answer) ?? 0) + 1;
    while (alternatives.length < 2) {
      const candidate = String(filler++);
      if (candidate !== answer && !alternatives.includes(candidate)) alternatives.push(candidate);
    }
    return practiceApplyChoice(lessonId, frames, index, 'Nếu gọi POP ngay lúc này, giá trị nào được lấy ra trước?', answer,
      alternatives, 'LIFO lấy phần tử được PUSH gần nhất.',
      `POP lấy ${answer}; các phần tử được đưa vào sau sẽ ra trước.`);
  }
  if (lessonId === 'graph') {
    const index = frames.findIndex(frame => /^Xếp [A-F] vào lớp/.test(frame.label || ''));
    const answer = frames[index]?.label?.match(/^Xếp ([A-F])/i)?.[1];
    return practiceApplyChoice(lessonId, frames, index, 'BFS phát hiện và đưa đỉnh nào vào queue ở bước này?', answer,
      ['A', 'B', 'C', 'D', 'E', 'F'], 'BFS thêm đỉnh kề chưa thăm vào cuối queue.',
      `${answer} được phát hiện từ đỉnh đang mở rộng và được thêm vào queue.`);
  }
  if (lessonId === 'grid') {
    const index = frames.findIndex((frame, i) => i > 0 && /^Thăm ô/.test(frame.label || '') && !/cuối/.test(frame.label || ''));
    const answer = frames[index]?.label?.match(/Thăm ô (\d+)/)?.[1];
    const alternatives = Array.from({ length: 4 }, (_, offset) => String((Number(answer) + offset + 1) % 16));
    return practiceApplyChoice(lessonId, frames, index, 'Ô nào đang được lấy khỏi queue để tiếp tục tô mê cung?', answer,
      alternatives, 'BFS luôn lấy ô ở đầu queue trước khi thêm các ô kề.',
      `Ô ${answer} là ô đang ở đầu queue và được xử lý trong lượt này.`);
  }
  if (lessonId === 'queens') {
    const index = frames.findIndex(frame => frame.scene?.tryCell && frame.scene?.conflict !== undefined);
    const frame = frames[index];
    if (frame) {
      const answer = frame.scene.conflict ? 'Bỏ qua ô đang bị tấn công' : 'Đặt hậu vào ô an toàn';
      return practiceApplyChoice(lessonId, frames, index, 'Ô thử hiện tại có được đặt quân hậu không?', answer,
        ['Đặt hậu vào ô an toàn', 'Bỏ qua ô đang bị tấn công', 'Kết thúc tìm kiếm'],
        'Một ô hợp lệ không trùng cột và không nằm trên đường chéo của hậu đã đặt.',
        `${frame.scene.conflict ? 'Ô này bị tấn công nên không đặt hậu.' : 'Ô này an toàn nên có thể đặt hậu.'}`);
    }
  }
  if (lessonId === 'hanoi') {
    const nValue = practiceLastNumber(frames, ['n']);
    const n = Number(frames.find(frame => practiceFrameVariableValue(frame, ['n']))?.vars?.find(item => item[0] === 'n')?.[1]);
    if (Number.isSafeInteger(n) && n > 0 && n <= 8) {
      const moves = (2 ** n) - 1;
      return practiceApplyNumber(lessonId, frames, nValue?.index ?? 0,
        `Với ${n} đĩa, số lượt di chuyển tối thiểu theo 2ⁿ − 1 là bao nhiêu?`, moves,
        'Mỗi bài toán chuyển n đĩa gồm hai lời gọi n−1 và một lần chuyển đĩa lớn nhất.',
        `2^${n} − 1 = ${moves} lượt di chuyển.`, 'số lượt tối thiểu');
    }
  }
  if (lessonId === 'knapsack') {
    const index = frames.findIndex(frame => frame.scene?.phase === 'candidate' && Number.isFinite(frame.scene.candidate));
    const frame = frames[index];
    if (frame) return practiceApplyNumber(lessonId, frames, index,
      'Nếu lấy món đang xét, điểm ứng viên dp[c − w] + value bằng bao nhiêu?', frame.scene.candidate,
      'Đọc candidate sau khi lấy giá trị ô nguồn và cộng điểm của món hiện tại.',
      `candidate = ${frame.scene.candidate}; bước ghi DP sẽ so sánh ứng viên này với phương án bỏ món.`, 'candidate');
    const table = last.scene?.dp;
    const best = Array.isArray(table) ? practiceInteger(table.at(-1)?.at(-1)) : null;
    if (best !== null) return practiceApplyNumber(lessonId, frames, lastIndex,
      'Sau khi xét các món, giá trị tối đa tại sức chứa của ba lô là bao nhiêu?', best,
      'Đọc ô cuối của hàng DP ứng với tất cả món và sức chứa tối đa.',
      `dp[n][capacity] = ${best}; đây là giá trị tốt nhất không vượt sức chứa.`, 'dp[capacity]');
  }
  if (lessonId === 'tree') {
    const order = String(last.scene?.visited || []).split(',').filter(Boolean);
    const answer = order[1] || 'B';
    return practiceApplyChoice(lessonId, frames, 2, 'Trong preorder, nút nào được thăm ngay sau gốc A?', answer,
      ['B', 'C', 'D', 'F'], 'Preorder thăm nút hiện tại, rồi đi nhánh trái trước nhánh phải.',
      `Thứ tự mẫu bắt đầu A → ${answer}; nút con trái được xử lý trước.`);
  }
  if (lessonId === 'oop') {
    const answer = `Xin chào, mình là ${last.scene?.minhName || 'Minh'}`;
    return practiceApplyChoice(lessonId, frames, lastIndex, 'Lời gọi minh.introduce() sẽ in lời chào nào?', answer,
      ['Xin chào, mình là Linh', 'Xin chào, mình là Minh', 'Xin chào, mình là Student'],
      'Phương thức đọc thuộc tính name trên đúng đối tượng gọi nó.',
      `minh.introduce() đọc minh.name = ${last.scene?.minhName || 'Minh'} nên tạo lời chào tương ứng.`);
  }
  if (lessonId === 'variables') {
    const slot = last.scene?.slots?.find(item => item.id === 'height');
    const answer = slot?.typeLabel || 'SỐ THỰC';
    return practiceApplyChoice(lessonId, frames, lastIndex, 'Giá trị height = 1.62 cần kiểu dữ liệu nào để giữ phần thập phân?', answer,
      ['SỐ NGUYÊN', 'SỐ THỰC', 'KÝ TỰ'], 'Kiểu int không giữ phần lẻ của một số thập phân.',
      'height được khai báo là double, nên giữ được phần thập phân 1.62.');
  }
  if (lessonId === 'io') {
    const value = practiceInteger(last.scene?.outputValue);
    return practiceApplyNumber(lessonId, frames, lastIndex,
      'Sau khi cin đọc dữ liệu, age được cout in ra bằng bao nhiêu?', value,
      'cin chuyển số từ stdin vào age; cout đọc chính giá trị đang lưu trong age.',
      `age nhận ${value} từ stdin và cout in lại giá trị đó.`, 'age');
  }
  if (lessonId === 'precedence') {
    const value = practiceInteger(last.scene?.y);
    return practiceApplyNumber(lessonId, frames, lastIndex,
      'Tính xong toàn bộ biểu thức, y nhận giá trị nào?', value,
      'Thực hiện phép nhân trong ngoặc trước, sau đó nhân với c ở ngoài ngoặc.',
      `Giá trị y trong trace cuối cùng là ${value}.`, 'y');
  }
  if (lessonId === 'base-summary') {
    const value = practiceInteger(last.scene?.total);
    return practiceApplyNumber(lessonId, frames, lastIndex,
      'Thành tiền bằng đơn giá nhân số lượng: total là bao nhiêu?', value,
      'Dùng đúng price và count đang có trong phiếu rồi nhân hai số.',
      `price × count được ghi thành total = ${value}.`, 'total');
  }
  if (lessonId === 'backtracking-basics') {
    const index = frames.findIndex(frame => /điều kiện:false|điều kiện: false/i.test((frame.vars || []).map(item => item.join(':')).join(' ')));
    return practiceApplyChoice(lessonId, frames, index >= 0 ? index : 0,
      'Khi điều kiện chọn tiếp đã sai, search cần làm gì?', 'Quay lui về lựa chọn trước',
      ['Quay lui về lựa chọn trước', 'Gọi sâu thêm một mức', 'Giữ lựa chọn sai trong path'],
      'Một lựa chọn không thỏa điều kiện phải được bỏ khỏi path trước khi thử lựa chọn kế tiếp.',
      'Backtracking hoàn tác lựa chọn hiện tại để khôi phục trạng thái trước đó.');
  }
  if (lessonId === 'dynamic-array') {
    return practiceApplyChoice(lessonId, frames, lastIndex,
      'Sau delete[] a, cách nào loại bỏ địa chỉ treo khỏi biến con trỏ?', 'Gán a = nullptr',
      ['Gán a = nullptr', 'Gọi delete[] lần nữa', 'Đọc tiếp a[0]'],
      'delete[] giải phóng vùng heap nhưng không tự xóa giá trị địa chỉ đang nằm trong a.',
      'Gán nullptr làm rõ rằng a không còn trỏ tới vùng nhớ đã giải phóng.');
  }
  if (lessonId === 'memory-lifetime') {
    return practiceApplyChoice(lessonId, frames, lastIndex,
      'Sau khi vùng heap đã được giải phóng, thao tác an toàn tiếp theo là gì?', 'Đặt p = nullptr và không dereference',
      ['Đặt p = nullptr và không dereference', 'Đọc *p thêm một lần', 'Gọi delete p lần nữa'],
      'Sau delete, địa chỉ cũ không còn hợp lệ; không đọc hay giải phóng lần thứ hai.',
      'Đưa con trỏ về nullptr giúp tránh dùng lại địa chỉ đã giải phóng.');
  }
  if (lessonId === 'doubly-linked-list') {
    const index = frames.findIndex(frame => /Gán node->prev/.test(frame.label || ''));
    const answer = 'node->prev = prev';
    return practiceApplyChoice(lessonId, frames, index,
      'Để node mới biết mắt xích đứng trước nó, cần gán dòng nào?', answer,
      ['node->prev = prev', 'prev->next = node', 'node->next = prev'],
      'Danh sách liên kết đôi lưu hai hướng riêng: node.prev đi ngược, node.next đi xuôi.',
      'node->prev cần trỏ về prev; sau đó mới nối các next tương ứng.');
  }
  if (lessonId === 'bst-search') {
    const index = frames.findIndex((frame, i) => /So sánh target/.test(frame.label || '') && frames[i + 1]);
    const nextLabel = frames[index + 1]?.label || '';
    const answer = /trái/i.test(nextLabel) ? 'Đi sang cây con trái' : /phải/i.test(nextLabel) ? 'Đi sang cây con phải' : 'Đã tìm thấy nút';
    return practiceApplyChoice(lessonId, frames, index,
      'Sau phép so sánh target với nút hiện tại, tìm kiếm đi đâu?', answer,
      ['Đi sang cây con trái', 'Đi sang cây con phải', 'Đã tìm thấy nút'],
      'BST đưa target nhỏ hơn sang trái, lớn hơn sang phải, bằng thì dừng.',
      `Trace tiếp theo cho biết: ${nextLabel}.`);
  }
  if (lessonId === 'heap-priority') {
    const popped = practiceVarText(last, 'đã lấy');
    const answer = popped?.match(/-?\d+/)?.[0];
    if (answer) {
      const values = [...new Set(frames.flatMap(item => (practiceVarText(item, 'đã lấy') || '').match(/-?\d+/g) || []))];
      let filler = Number(answer) + 1;
      while (values.filter(value => value !== answer).length < 2) values.push(String(filler++));
      return practiceApplyChoice(lessonId, frames, lastIndex, 'Max-heap pop lấy giá trị nào ra đầu tiên?', answer,
        values, 'Max-heap giữ phần tử lớn nhất ở root, nên lượt pop đầu lấy giá trị lớn nhất.',
        `Trace pop bắt đầu bằng ${answer}; đó là giá trị lớn nhất ở root.`);
    }
  }
  if (lessonId === 'hash-table') {
    const frameIndex = frames.findIndex(frame => Number.isInteger(frame.scene?.bucketIndex));
    const frame = frames[frameIndex];
    const formula = String(frame?.scene?.hashFormula || '');
    const key = formula.match(/^(-?\d+)\s*%/)?.[1] || practiceVarText(frame, 'key') || 'đang xét';
    if (frame) return practiceApplyNumber(lessonId, frames, frameIndex,
      `Khóa ${key} được đặt vào bucket nào?`, frame.scene.bucketIndex,
      'Tính key % capacity để tìm chỉ số bucket.',
      `${formula || `${key} % ${frame.scene.capacity}`} → bucket ${frame.scene.bucketIndex}.`, 'bucket');
  }
  if (lessonId === 'choose-structure') {
    return practiceApplyChoice(lessonId, frames, 0,
      'Cần truy cập phần tử thứ i nhiều lần trong thời gian hằng số. Nên dùng gì?', 'Mảng',
      ['Mảng', 'Queue', 'Bảng băm'],
      'Chọn theo thao tác chính: truy cập chỉ số, FIFO hay tra cứu theo khóa.',
      'Mảng hỗ trợ truy cập trực tiếp bằng chỉ số i.');
  }
  if (lessonId === 'sorting-comparison') {
    return practiceApplyChoice(lessonId, frames, lastIndex,
      'Thuật toán nào sau mỗi lượt cố định phần tử nhỏ nhất còn lại vào đầu đoạn?', 'Chọn trực tiếp',
      ['Nổi bọt', 'Chọn trực tiếp', 'Chèn vào đoạn đã xếp'],
      'Tìm min trong đoạn chưa xếp rồi đổi với đầu đoạn là đặc trưng của Selection Sort.',
      'Mô hình “Chọn trực tiếp” thực hiện đúng thao tác này.');
  }
  if (lessonId === 'graph-representation') {
    const matrix = last.scene?.representation?.matrix || last.scene?.matrix;
    if (Array.isArray(matrix) && matrix.length > 1) {
      const answer = String(matrix[0][1]);
      return practiceApplyChoice(lessonId, frames, lastIndex,
        'Trong ma trận kề cuối trace, ô [A][B] cho giá trị nào?', answer,
        ['0', '1', '2'], 'Với đồ thị không trọng số, ô bằng 1 khi có cạnh và 0 khi không có cạnh.',
        `matrix[A][B] = ${answer} trong trạng thái cuối của biểu diễn.`);
    }
  }
  if (lessonId === 'dfs') {
    const index = frames.findIndex(frame => Array.isArray(frame.scene?.dfsState?.stack) && frame.scene.dfsState.stack.length >= 2);
    const stack = frames[index]?.scene?.dfsState?.stack || [];
    const answer = String(stack.at(-1));
    return practiceApplyChoice(lessonId, frames, index,
      'DFS dùng stack: đỉnh nào được lấy ra tiếp theo?', answer,
      [...stack.slice(0, -1), 'stack rỗng'], 'DFS tiếp tục từ phần tử trên cùng của stack.',
      `${answer} đang ở đỉnh stack nên được xử lý tiếp theo.`);
  }
  if (lessonId === 'connected-components') {
    const number = practiceLastNumber(frames, ['số nhóm']);
    return practiceApplyNumber(lessonId, frames, number?.index ?? -1,
      'Sau khi duyệt hết đồ thị, có bao nhiêu thành phần liên thông?', number?.value,
      'Mỗi lần bắt đầu DFS/BFS từ một đỉnh chưa thăm sẽ mở một thành phần mới.',
      `Bộ đếm kết thúc ở ${number?.value} thành phần.`, 'số nhóm');
  }
  if (lessonId === 'dijkstra') {
    const repairs = buildCodeRepairPracticeQuestions(buildSourceLinePracticeQuestions(lessonId, frames, dataset));
    const relaxRepair = repairs.find(question => /dist\[v\].*d \+ w/.test(question.answer));
    if (relaxRepair) {
      return {
        ...relaxRepair,
        prompt: 'Điều kiện relax bị sửa sai. Chọn lại điều kiện chỉ cập nhật khi đường mới ngắn hơn.',
        context: 'Đọc dist[v] hiện tại và so sánh với d + w trước khi cập nhật.',
        hint: 'Chỉ thay dist[v] khi đường đi mới có tổng trọng số nhỏ hơn giá trị đang lưu.',
        practicePlan: `apply:${lessonId}`,
      };
    }
    const index = frames.findIndex(frame => /Cập nhật dist|relax/i.test(`${frame.label || ''} ${frame.detail || ''}`));
    if (index >= 0) return practiceApplyChoice(lessonId, frames, index,
      'Khi đường đi qua u có tổng nhỏ hơn dist[v], cần làm gì?', 'Cập nhật dist[v] và đẩy khoảng cách mới vào priority_queue',
      ['Cập nhật dist[v] và đẩy khoảng cách mới vào priority_queue', 'Giữ dist[v] cũ', 'Đánh dấu v đã thăm ngay'],
      'Dijkstra chỉ cập nhật khi tìm được khoảng cách ngắn hơn khoảng cách đang lưu.',
      'Một khoảng cách mới tốt hơn phải được lưu và đưa vào hàng đợi ưu tiên.');
  }
  if (lessonId === 'mst-prim') {
    const total = practiceLastNumber(frames, ['tổng']);
    return practiceApplyNumber(lessonId, frames, total?.index ?? -1,
      'Tổng trọng số của cây khung nhỏ nhất trong trace là bao nhiêu?', total?.value,
      'Chỉ cộng trọng số của cạnh được nhận vào cây; cạnh tạo chu trình không được cộng.',
      `Tổng trọng số sau các cạnh được nhận là ${total?.value}.`, 'tổng');
  }
  if (lessonId === 'coin-change') {
    const result = practiceLastNumber(frames, ['dp[amount]']);
    const amount = practiceInteger(practiceFrameVariableValue(frames.at(-1), ['amount'])?.value);
    if (result && amount !== null) return practiceApplyNumber(lessonId, frames, result.index,
      `Cần ít nhất bao nhiêu đồng để đổi đúng ${amount}?`, result.value,
      'Đọc dp[amount] sau khi mọi mệnh giá đã được xét; đây là số xu tối thiểu cho số tiền mục tiêu.',
      `dp[${amount}] = ${result.value}, nên cần tối thiểu ${result.value} đồng.`, 'dp[amount]');
    const dpNames = [...new Set(frames.flatMap(frame => (frame.vars || []).map(item => String(item[0]))))]
      .filter(name => /^dp\[\d+\]$/.test(name));
    const cell = practiceLastNumber(frames, dpNames);
    return practiceApplyNumber(lessonId, frames, cell?.index ?? -1,
      `Ô ${cell?.name || 'dp[x]'} đang lưu ít đồng xu nhất là bao nhiêu?`, cell?.value,
      'Mỗi ô dp[x] giữ số xu nhỏ nhất để đổi đúng x; ô vô nghiệm được giữ riêng.',
      `${cell?.name || 'Ô DP'} có giá trị ${cell?.value} trong trace.`, cell?.name || 'dp');
  }
  if (lessonId === 'lis') {
    const index = frames.findIndex(frame => frame.scene?.phase === 'candidate' && practiceFrameVariableValue(frame, ['dp[i]']));
    const value = practiceInteger(practiceFrameVariableValue(frames[index], ['dp[i]'])?.value);
    const best = practiceLastNumber(frames, ['LIS', 'best']);
    if (value === null && best) return practiceApplyNumber(lessonId, frames, best.index,
      'Độ dài của dãy con tăng dài nhất trong lượt này là bao nhiêu?', best.value,
      'Đọc kết quả LIS sau khi đã xét mọi cặp i, j.',
      `Kết quả của trace là độ dài ${best.value}.`, 'LIS');
    return practiceApplyNumber(lessonId, frames, index,
      'Độ dài dãy con tăng tốt nhất kết thúc tại i đang là bao nhiêu?', value,
      'Nếu a[j] < a[i], ứng viên mới là dp[j] + 1; giữ giá trị lớn nhất.',
      `dp[i] = ${value} tại ô đang được tính.`, 'dp[i]');
  }
  if (lessonId === 'lcs') {
    const index = frames.findIndex(frame => /dp\[i\]\[j\]/i.test(frame.label || '') || frame.scene?.activeCell);
    const value = practiceInteger(practiceFrameVariableValue(frames[index], ['dp[i][j]', 'dp'] )?.value);
    const finalValue = practiceInteger(last.scene?.length ?? last.scene?.result);
    return practiceApplyNumber(lessonId, frames, index >= 0 && value !== null ? index : lastIndex,
      'Độ dài LCS được lưu trong ô đang xét là bao nhiêu?', value ?? finalValue,
      'Ký tự trùng thì lấy đường chéo cộng 1; khác nhau thì chọn lớn hơn giữa ô trên và ô trái.',
      `Giá trị DP tương ứng là ${value ?? finalValue}.`, 'dp[i][j]');
  }
  if (lessonId === 'encapsulation-inheritance') {
    return practiceApplyChoice(lessonId, frames, lastIndex,
      'Mã trong main có thể đọc trực tiếp thuộc tính name được khai báo private không?', 'Không · cần phương thức public để truy cập',
      ['Không · cần phương thức public để truy cập', 'Có · private dùng được ở mọi nơi', 'Chỉ cần đổi đối tượng sang Dog'],
      'private giới hạn truy cập bên trong lớp khai báo; lớp con cũng không được đọc trực tiếp.',
      'Dùng getter public để cung cấp quyền đọc có kiểm soát.');
  }
  if (lessonId === 'polymorphism' || lessonId === 'oop-summary') {
    const width = practiceLastNumber(frames, ['width', 'w']);
    const height = practiceLastNumber(frames, ['height', 'h']);
    const area = width && height ? width.value * height.value : null;
    return practiceApplyNumber(lessonId, frames, lastIndex,
      'Gọi area() qua đối tượng Rectangle trả về diện tích bao nhiêu?', area,
      'Rectangle dùng width × height; virtual dispatch chọn phần cài đặt của lớp thực tế.',
      `${width?.value} × ${height?.value} = ${area}; lời gọi chạy Rectangle::area().`, 'area');
  }
  if (lessonId === 'kruskal-dsu') {
    const view = last.scene?.graphAlgorithmView;
    const accepted = view?.accepted?.length;
    const total = practiceInteger(view?.total);
    return practiceApplyNumber(lessonId, frames, lastIndex,
      `Kruskal đã nhận bao nhiêu cạnh vào cây khung?`, accepted,
      'Dừng khi đã nhận n − 1 cạnh; cạnh nối hai đỉnh cùng gốc sẽ bị bỏ.',
      `Cây cuối có ${accepted} cạnh được nhận và tổng trọng số ${total}.`, 'cạnh được nhận');
  }
  if (lessonId === 'topological-sort') {
    const index = frames.findIndex(frame => Array.isArray(frame.scene?.graphAlgorithmView?.queue)
      && frame.scene.graphAlgorithmView.queue.length > 0);
    const queue = frames[index]?.scene?.graphAlgorithmView?.queue || [];
    const answer = String(queue[0]);
    return practiceApplyChoice(lessonId, frames, index,
      'Kahn sẽ lấy đỉnh nào trước từ queue?', answer,
      [...queue.slice(1), ...['A', 'B', 'C', 'D', 'E'].filter(node => !queue.includes(node))],
      'Chỉ đỉnh có indegree bằng 0 mới được đưa vào queue; queue xử lý theo FIFO.',
      `${answer} đang ở đầu queue nên được lấy ra trước.`);
  }
  if (lessonId === 'edit-distance') {
    const distance = practiceInteger(last.scene?.dpAlgorithmView?.distance);
    return practiceApplyNumber(lessonId, frames, lastIndex,
      'Theo bảng Levenshtein, cần ít nhất bao nhiêu phép sửa để đổi source thành target?', distance,
      'Đọc dp[m][n] ở góc cuối bảng; đó là số thao tác tối thiểu.',
      `dp[m][n] = ${distance}, nên cần tối thiểu ${distance} thao tác.`, 'distance');
  }

  return null;
}
