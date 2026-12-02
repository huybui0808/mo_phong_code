/* Data-driven traces for divide-and-conquer sorting models. */
const semanticSortCodeBase = getConfigurableLessonCode;
getConfigurableLessonCode = function (id, values) {
  const descending=sortDirectionFor(id)==='desc',mergeOperator=descending?'>=':'<=',quickOperator=descending?'>=':'<=';
  if(id==='sorting-comparison'){
    const selectionIndex=descending?'maxIndex':'minIndex';
    return lessonDetails[id].code.map(line=>String(line)
      .replace('a[j] > a[j + 1]',`a[j] ${descending?'<':'>'} a[j + 1]`)
      .replace('a[j] < a[minIndex]',`a[j] ${descending?'>':'<'} a[${selectionIndex}]`)
      .replace('a[j] > key',`a[j] ${descending?'<':'>'} key`)
      .replaceAll('minIndex',selectionIndex)
      .replace('input{5, 2, 8, 1, 6}',`input{${values.join(', ')}}`));
  }
  if (id === 'merge-sort') {
    return [
      '#include <iostream>', '#include <vector>', 'using namespace std;',
      'void mergeRange(vector<int>& a, int left, int mid, int right) {',
      '    vector<int> temp;', '    int i = left, j = mid + 1;',
      '    while (i <= mid && j <= right) {',
      `        if (a[i] ${mergeOperator} a[j]) {`,
      '            temp.push_back(a[i++]);',
      '        } else {',
      '            temp.push_back(a[j++]);',
      '        }',
      '    }', '    while (i <= mid) {',
      '        temp.push_back(a[i++]);',
      '    }', '    while (j <= right) {',
      '        temp.push_back(a[j++]);',
      '    }', '    for (int offset = 0; offset < (int)temp.size(); ++offset) {',
      '        a[left + offset] = temp[offset];', '    }', '}',
      'void mergeSort(vector<int>& a, int left, int right) {',
      '    if (left >= right) {',
      '        return;',
      '    }',
      '    int mid = left + (right - left) / 2;',
      '    mergeSort(a, left, mid);', '    mergeSort(a, mid + 1, right);',
      '    mergeRange(a, left, mid, right);', '}',
      'int main() {', `    vector<int> a{${values.join(', ')}};`,
      '    mergeSort(a, 0, (int)a.size() - 1);',
      '    for (int value : a) {', '        cout << value << " ";', '    }',
      '    cout << \'\\n\';', '    return 0;', '}'
    ];
  }
  if (id === 'quick-sort') {
    return [
      '#include <algorithm>', '#include <iostream>', '#include <vector>', 'using namespace std;',
      'int partition(vector<int>& a, int left, int right) {',
      '    int pivot = a[right];', '    int boundary = left - 1;',
      '    for (int j = left; j < right; ++j) {',
      `        if (a[j] ${quickOperator} pivot) {`, '            ++boundary;',
      '            swap(a[boundary], a[j]);', '        }', '    }',
      '    swap(a[boundary + 1], a[right]);', '    return boundary + 1;', '}',
      'void quickSort(vector<int>& a, int left, int right) {',
      '    if (left >= right) return;',
      '    int p = partition(a, left, right);',
      '    quickSort(a, left, p - 1);', '    quickSort(a, p + 1, right);', '}',
      'int main() {', `    vector<int> a{${values.join(', ')}};`,
      '    quickSort(a, 0, (int)a.size() - 1);',
      '    for (int value : a) cout << value << " ";',
      '    cout << \'\\n\';', '    return 0;', '}'
    ];
  }
  return semanticSortCodeBase(id, values);
};

completionTraceFactories['merge-sort'] = (values,direction=sortDirectionFor('merge-sort')) => {
  const descending=direction==='desc',operator=descending?'>':'<',orderWord=descending?'giảm dần':'tăng dần';
  const original = values.map((value, index) => ({ id: `merge-${index}`, label: `a[${index}]`, value }));
  const frames = [], expanded = new Set(), completed = new Set(), tree = [];
  const rangeKey = (left, right) => `${left}-${right}`;
  function buildTree(left, right, depth = 0) {
    const key = rangeKey(left, right);
    const node = { id: `m-${key}`, key, left, right, depth, childLeft: null, childRight: null };
    tree.push(node);
    if (left < right) {
      const mid = Math.floor((left + right) / 2);
      node.childLeft = buildTree(left, mid, depth + 1).id;
      node.childRight = buildTree(mid + 1, right, depth + 1).id;
    }
    return node;
  }
  buildTree(0, original.length - 1);
  const makeScene = (left, right, output, active, range, phase, compareIds = []) => {
    const scene = conceptScene([
      tokensLane('NỬA TRÁI · ĐẦU CHƯA LẤY', left),
      tokensLane('NỬA PHẢI · ĐẦU CHƯA LẤY', right),
      tokensLane('DÃY ĐANG GHÉP', output)
    ], active, output.map(item => item.id), `Chia tới đoạn một phần tử; sau đó so hai đầu đã xếp và lấy số ${descending?'lớn':'nhỏ'} hơn.`);
    scene.semanticSort = {
      kind: 'merge', tree, values: original.map(item => item.value), direction,
      activeRange: rangeKey(range[0], range[1]),
      expandedRanges: [...expanded], completedRanges: [...completed], phase, compareIds,
      left: left.map(({ id, value }) => ({ id, value })),
      right: right.map(({ id, value }) => ({ id, value })),
      output: output.map(({ id, value }) => ({ id, value }))
    };
    return scene;
  };
  const add = (label, detail, summary, line, left, right, output, active, range, phase, compareIds = []) => {
    const scene = makeScene(left, right, output, active, range, phase, compareIds);
    frames.push(configurableFrame(label, detail, summary, line, [
      ['trái', left.map(item => item.value).join(', ') || '—', 'Đầu nửa trái chưa lấy', false],
      ['phải', right.map(item => item.value).join(', ') || '—', 'Đầu nửa phải chưa lấy', false],
      ['đã ghép', output.map(item => item.value).join(', ') || '—', 'Dãy tạm có thứ tự', output.length > 0]
    ], scene));
  };
  function sort(part, start) {
    const end = start + part.length - 1, key = rangeKey(start, end);
    if (part.length === 1) {
      completed.add(key);
      add('Đoạn một phần tử đã có thứ tự', `${part[0].value} đứng một mình nên tự tạo thành đoạn đã xếp; không cần so sánh thêm.`, `[${part[0].value}]`, 24, part, [], [], [part[0].id], [start, end], 'leaf');
      return part;
    }
    const mid = start + Math.floor(part.length / 2);
    const leftInput = part.slice(0, mid - start), rightInput = part.slice(mid - start);
    expanded.add(key);
    add('Chia mảng thành hai nửa', `Đoạn a[${start}..${end}] được tách thành [${leftInput.map(item => item.value).join(', ')}] và [${rightInput.map(item => item.value).join(', ')}].`, `a[${start}..${end}] → ${leftInput.length} + ${rightInput.length}`, 27, leftInput, rightInput, [], [], [start, end], 'split');
    const left = sort(leftInput, start), right = sort(rightInput, mid), merged = [];
    let i = 0, j = 0;
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length) {
        const a = left[i], b = right[j],leftFirst=descending?a.value>=b.value:a.value<=b.value,relation=descending?(leftFirst?'>=':'<'):(leftFirst?'≤':'>');
        add('So sánh hai đầu đoạn', `${a.value} ${relation} ${b.value}; chọn đầu ${descending?'lớn':'nhỏ'} hơn để dãy ghép vẫn ${orderWord}.`, `so sánh ${a.value} với ${b.value}`, 7, left.slice(i), right.slice(j), merged, [a.id, b.id], [start, end], 'compare', [a.id, b.id]);
      }
      const bothSidesRemain = i < left.length && j < right.length;
      const takeLeft = j >= right.length || (i < left.length && (descending?left[i].value>=right[j].value:left[i].value<=right[j].value));
      const chosen = takeLeft ? left[i++] : right[j++];
      merged.push(chosen);
      const sourceLine = bothSidesRemain ? (takeLeft ? 8 : 10) : (takeLeft ? 14 : 17);
      add(`Đưa ${chosen.value} vào dãy ghép`, `Lấy ${chosen.value} từ nửa ${takeLeft ? 'trái' : 'phải'}; các phần tử đã lấy được giữ nguyên thứ tự.`, `merge → ${merged.map(item => item.value).join(', ')}`, sourceLine, left.slice(i), right.slice(j), merged, [chosen.id], [start, end], 'merge', [chosen.id]);
    }
    completed.add(key);
    add('Ghép xong đoạn này', `Hai nửa đã được trộn thành [${merged.map(item => item.value).join(', ')}] tại a[${start}..${end}].`, `a[${start}..${end}] đã có thứ tự`, 30, [], [], merged, merged.map(item => item.id), [start, end], 'complete');
    return merged;
  }
  const sorted = sort(original, 0);
  const resultText=sorted.map(item=>item.value).join(', '),outputScene=(phase,printedCount=0)=>{
    const scene=makeScene([],[],sorted,[],[0,original.length-1],phase);
    scene.semanticSort.printedIds=sorted.slice(0,printedCount).map(item=>item.id);
    scene.semanticSort.stdout=sorted.slice(0,printedCount).map(item=>item.value).join(' ');
    return scene;
  };
  frames.push(configurableFrame('Mảng đã được sắp xếp',`mergeSort đã trả dãy [${resultText}] về main; chưa in ra stdout.`,resultText,34,
    [['n',values.length,'Số phần tử',false],['kết quả',resultText,'Dãy đã sắp xếp',true]],outputScene('sorted')));
  frames.push(configurableFrame('Bắt đầu in kết quả','Vòng for duyệt dãy đã xếp từ đầu tới cuối; mỗi giá trị sẽ được ghi ra stdout.','for (int value : a)',35,
    [['đã in','—','stdout đang rỗng',false],['còn lại',resultText,'Chưa ghi ra stdout',false],['n',values.length,'Số phần tử',false]],outputScene('print-start')));
  sorted.forEach((item,index)=>{
    const printed=sorted.slice(0,index+1),stdout=printed.map(value=>value.value).join(' ');
    frames.push(configurableFrame(`In ${item.value} ra stdout`,`cout ghi ${item.value} ra màn hình. Dãy đã xuất: ${stdout}.`,`cout << ${item.value}`,36,
      [['stdout',stdout,'Các giá trị đã in',true],['đang in',item.value,'Giá trị hiện tại',true],['còn lại',sorted.slice(index+1).map(value=>value.value).join(', ')||'—','Chưa in',false]],outputScene('print',index+1)));
  });
  frames.push(configurableFrame('Kết thúc vòng in',`for đã đi hết ${sorted.length} giá trị; stdout đang có ${resultText}.`,'Vòng for kết thúc',35,
    [['stdout',resultText,'Các giá trị đã in',true],['trạng thái','đã in đủ','Không còn phần tử',true]],outputScene('print-complete',sorted.length)));
  frames.push(configurableFrame('Xuống dòng kết quả',`cout << '\\n' kết thúc dòng ${resultText}.`,`${resultText}\\n`,38,
    [['stdout',resultText,'Kết quả',true],['dòng','đã kết thúc','Newline được in',true]],outputScene('newline',sorted.length)));
  frames.push(configurableFrame('Kết thúc chương trình','return 0 kết thúc main; dãy đã xếp và kết quả xuất ra được giữ nguyên.',`Hoàn tất · ${resultText}`,39,
    [['kết quả',resultText,'Đã in ra stdout',true],['n',values.length,'Số phần tử',false]],outputScene('exit',sorted.length)));
  return frames;
};

completionTraceFactories['quick-sort'] = (values,direction=sortDirectionFor('quick-sort')) => {
  const descending=direction==='desc',operator=descending?'>=':'<=',orderWord=descending?'giảm dần':'tăng dần';
  const arr = values.map((value, index) => ({ id: `quick-${index}`, label: `a[${index}]`, value }));
  const frames = [], plan = [], visited = new Set(), completed = new Set();
  const printedIds = [];
  let stdout = '';
  function planSort(work, left, right, path = 'r') {
    if (left > right) return null;
    const node = { id: path, left, right, depth: path.length - 1, childLeft: null, childRight: null, pivot: null, pivotIndex: null, base: left === right };
    plan.push(node);
    if (left === right) return node;
    const pivot = work[right].value;
    let boundary = left - 1;
    for (let j = left; j < right; j++) if (descending?work[j].value>=pivot:work[j].value<=pivot) {
      boundary++;
      [work[boundary], work[j]] = [work[j], work[boundary]];
    }
    const pivotIndex = boundary + 1;
    [work[pivotIndex], work[right]] = [work[right], work[pivotIndex]];
    node.pivot = pivot; node.pivotIndex = pivotIndex;
    if (left < pivotIndex) node.childLeft = planSort(work, left, pivotIndex - 1, path + 'L')?.id || null;
    if (pivotIndex < right) node.childRight = planSort(work, pivotIndex + 1, right, path + 'R')?.id || null;
    return node;
  }
  planSort(arr.map(item => ({ ...item })), 0, arr.length - 1);
  let activePath = 'r';
  const makeScene = (left, right, pivot, active, phase, currentId, boundary, pivotId, j = null) => {
    const lanes = [
      tokensLane('MẢNG ĐANG XỬ LÝ', arr.map((item, index) => ({ ...item, label: `a[${index}]` }))),
      boardLane('PIVOT', [{ id: 'quick-pivot', label: pivot === null ? 'chưa chọn' : 'mốc', value: pivot === null ? '—' : String(pivot) }]),
      boardLane('KHOẢNG', [{ id: 'quick-range', label: 'left → right', value: left === null ? '—' : `${left} → ${right}` }])
    ];
    const scene = conceptScene(lanes, [...active, ...(pivot === null ? [] : ['quick-pivot'])], [], pivot === null ? 'Mỗi pivot đặt đúng vị trí; sau đó chỉ gọi đệ quy ở hai đoạn còn lại.' : `Dải trái đã gom giá trị ${descending?'≥':'≤'} ${pivot}; dải phải giữ giá trị ${descending?'<':'>'} ${pivot}.`);
    scene.semanticSort = {
      kind: 'quick', direction, nodes: plan.map(node => ({ ...node, state: node.id === activePath ? 'active' : completed.has(node.id) ? 'confirmed' : visited.has(node.id) ? 'divided' : 'pending' })),
      activePath, activeRange: left === null ? null : [left, right], pivot, pivotId, currentId, boundary, j,
      array: arr.map(item => ({ id: item.id, value: item.value })), phase, stdout, printedIds: [...printedIds]
    };
    return scene;
  };
  const add = (label, detail, summary, line, left, right, pivot, active = [], phase = 'ready', currentId = null, boundary = null, pivotId = null, j = null) => {
    const scene = makeScene(left, right, pivot, active, phase, currentId, boundary, pivotId, j);
    frames.push(configurableFrame(label, detail, summary, line, [
      ['left', left ?? '—', 'Đầu đoạn', left !== null], ['right', right ?? '—', 'Cuối đoạn', right !== null],
      ['j', j ?? '—', 'Ô đang xét trong vòng lặp', j !== null], ['boundary', boundary ?? '—', `Ranh giới dải ${descending?'≥':'≤'} pivot`, boundary !== null]
    ], scene));
  };
  add('Bắt đầu chương trình', 'main bắt đầu chạy trước khi tạo mảng đầu vào.', 'int main()', 22, null, null, null, [], 'main-start');
  add('Tạo dãy đầu vào', `Mảng a nhận ${values.length} số: [${values.join(', ')}].`, `a = {${values.join(', ')}}`, 23, null, null, null, [], 'initialize-array');
  add('Gọi Quick Sort', `Gọi quickSort(a, 0, ${arr.length - 1}) để sắp xếp toàn bộ dãy.`, `quickSort(a, 0, ${arr.length - 1})`, 24, 0, arr.length - 1, null, [], 'call-root');
  function partition(left, right, path) {
    activePath = left <= right ? path : null;
    if (left <= right) visited.add(path);
    add(`Vào quickSort(${left}, ${right})`, left > right ? `Đoạn [${left}..${right}] rỗng; hàm vẫn được gọi rồi sẽ dừng ngay.` : `Bắt đầu xử lý đoạn a[${left}..${right}].`, `quickSort(${left}, ${right})`, 16, left, right, null, [], 'enter-call');
    const base = left >= right;
    add('Kiểm tra điều kiện dừng', `${left} ${base ? '≥' : '<'} ${right}; điều kiện ${base ? 'đúng' : 'sai'}${base ? ', không cần phân hoạch thêm.' : ', tiếp tục xử lý.'}`, `left ${base ? '≥' : '<'} right`, 17, left, right, null, left === right ? [arr[left].id] : [], 'base-check', null, null, null);
    if (base) {
      if (left === right) completed.add(path);
      activePath = null;
      add('Trả về khỏi đoạn cơ sở', left > right ? `Đoạn [${left}..${right}] rỗng nên return ngay, không đổi phần tử nào.` : `a[${left}] = ${arr[left].value} đứng một mình nên đã ở đúng vị trí.`, 'return;', 17, left, right, null, left === right ? [arr[left].id] : [], 'base-return', left === right ? arr[left].id : null, null, null);
      return;
    }
    add('Gọi partition', `Phân hoạch a[${left}..${right}] và nhận vị trí cuối của pivot.`, `partition(a, ${left}, ${right})`, 18, left, right, null, [], 'partition-call');
    const pivotId = arr[right].id, pivot = arr[right].value;
    let boundary = left - 1;
    add(`Chọn pivot = ${pivot}`, `Lấy phần tử cuối a[${right}] = ${pivot} làm mốc cho đoạn a[${left}..${right}].`, `pivot = ${pivot}`, 5, left, right, pivot, [pivotId], 'pivot', pivotId, boundary, pivotId);
    add('Khởi tạo ranh giới', `boundary = left - 1 = ${boundary}; chưa có giá trị nào được đưa vào dải ${descending?'≥':'≤'} ${pivot}.`, `boundary = ${boundary}`, 6, left, right, pivot, [], 'boundary-init', null, boundary, pivotId);
    for (let j = left; j < right; j++) {
      const item = arr[j], movesLeft = descending?item.value>=pivot:item.value<=pivot;
      add(`Kiểm tra lượt j = ${j}`, `j = ${j} < right = ${right}; vòng lặp xét a[${j}] = ${item.value}.`, `j = ${j} < ${right}`, 7, left, right, pivot, [item.id], 'loop-check', item.id, boundary, pivotId, j);
      const displayOperator=movesLeft?(descending?'≥':'≤'):(descending?'<':'>');
      add(`So sánh ${item.value} với pivot`, `${item.value} ${displayOperator} ${pivot}; ${movesLeft ? 'thuộc dải bên trái pivot.' : 'được giữ ở dải bên phải pivot.'}`, `${item.value} ${displayOperator} ${pivot}`, 8, left, right, pivot, [item.id], 'compare', item.id, boundary, pivotId, j);
      if (movesLeft) {
        boundary++;
        add(`Tăng boundary lên ${boundary}`, `Vì ${item.value} ${operator} ${pivot}, ranh giới tiến sang ô ${boundary}; dải trái tăng thêm một vị trí.`, `++boundary → ${boundary}`, 9, left, right, pivot, [item.id], 'boundary-increment', item.id, boundary, pivotId, j);
        const displaced = arr[boundary];
        [arr[boundary], arr[j]] = [arr[j], arr[boundary]];
        const selfSwap = boundary === j;
        add(selfSwap ? `Giữ ${item.value} tại a[${j}]` : `Đưa ${item.value} sang dải trái`, selfSwap ? `${item.value} đã đúng ranh giới; swap(a[${boundary}], a[${j}]) tự đổi với chính nó nên vị trí không đổi.` : `Đổi a[${boundary}] = ${displaced.value} với a[${j}] = ${item.value}; đưa ${item.value} sang trái pivot.`, selfSwap ? `swap · a[${j}] với chính nó` : `swap · boundary = ${boundary}`, 10, left, right, pivot, [item.id, ...(selfSwap ? [] : [displaced.id])], selfSwap ? 'self-swap' : 'move', item.id, boundary, pivotId, j);
      }
    }
    add('Kết thúc vòng lặp', `j = ${right} không còn nhỏ hơn right = ${right}; mọi phần tử trong đoạn đã được so sánh với pivot.`, 'j < right · sai', 7, left, right, pivot, [], 'loop-end', null, boundary, pivotId);
    const pivotIndex = boundary + 1;
    const displaced = arr[pivotIndex];
    [arr[pivotIndex], arr[right]] = [arr[right], arr[pivotIndex]];
    const pivotStays = pivotIndex === right;
    add(pivotStays ? `Giữ pivot tại a[${pivotIndex}]` : `Đặt pivot tại a[${pivotIndex}]`, pivotStays ? `Pivot ${pivot} đã nằm đúng ô; phép swap cuối đổi a[${right}] với chính nó.` : `Đổi pivot ${pivot} ở a[${right}] với ${displaced.value} ở a[${pivotIndex}]. Dải trái thỏa ${descending?'≥':'≤'} pivot; dải phải thỏa ${descending?'<':'>'} pivot.`, `swap pivot → a[${pivotIndex}]`, 13, left, right, pivot, [arr[pivotIndex].id], 'placed', arr[pivotIndex].id, pivotIndex, arr[pivotIndex].id);
    add(`Trả chỉ số pivot p = ${pivotIndex}`, `partition trả ${pivotIndex}; hai đoạn tiếp theo là [${left}..${pivotIndex - 1}] và [${pivotIndex + 1}..${right}].`, `return ${pivotIndex}`, 14, left, right, pivot, [arr[pivotIndex].id], 'partition-return', arr[pivotIndex].id, pivotIndex, arr[pivotIndex].id);
    const leftPath = path + 'L', rightPath = path + 'R';
    activePath = path;
    add(`Gọi đoạn trái [${left}..${pivotIndex - 1}]`, `quickSort xử lý nửa trái trước; đoạn rỗng cũng được gọi và dừng theo điều kiện cơ sở.`, `quickSort(a, left, p - 1)`, 19, left, right, pivot, [], 'call-left', null, pivotIndex, arr[pivotIndex].id);
    partition(left, pivotIndex - 1, leftPath);
    activePath = path;
    add(`Gọi đoạn phải [${pivotIndex + 1}..${right}]`, `Sau khi lời gọi trái trả về, Quick Sort xử lý đoạn bên phải pivot.`, `quickSort(a, p + 1, right)`, 20, left, right, pivot, [], 'call-right', null, pivotIndex, arr[pivotIndex].id);
    partition(pivotIndex + 1, right, rightPath);
    completed.add(path);
    activePath = null;
    add(`Kết thúc quickSort(${left}, ${right})`, `Hai lời gọi con đã trả về; đoạn a[${left}..${right}] đã được sắp xếp.`, 'kết thúc lời gọi', 21, left, right, pivot, [], 'return-call', null, pivotIndex, arr[pivotIndex].id);
  }
  partition(0, arr.length - 1, 'r');
  activePath = null;
  const resultText = arr.map(item => item.value).join(', ');
  add('Quick Sort hoàn tất', `Dãy sau phân hoạch là [${resultText}]; main tiếp tục tới vòng for để in từng phần tử.`, resultText, 24, null, null, null, arr.map(item => item.id), 'sorted');
  frames.at(-1).vars = [['kết quả', resultText, `Dãy ${orderWord}`, true], ['n', values.length, 'Số phần tử', false]];
  add('Bắt đầu vòng in', `Vòng for bắt đầu duyệt dãy đã sắp xếp ${orderWord} từ a[0].`, 'value : a', 25, null, null, null, [], 'print-start');
  arr.forEach((item, index) => {
    add(`In a[${index}] = ${item.value}`, `cout ghi ${item.value} ra stdout theo thứ tự ${orderWord}.`, `cout << ${item.value}`, 25, null, null, null, [item.id], 'print', item.id);
    stdout = stdout ? `${stdout} ${item.value}` : String(item.value);
    printedIds.push(item.id);
    frames.at(-1).scene.semanticSort.stdout = stdout;
    frames.at(-1).scene.semanticSort.printedIds = [...printedIds];
  });
  add('Kết thúc vòng in', `for đã duyệt đủ ${arr.length} phần tử; stdout đang có ${stdout}.`, 'vòng for kết thúc', 25, null, null, null, [], 'print-end');
  frames.at(-1).scene.semanticSort.stdout = stdout;
  frames.at(-1).scene.semanticSort.printedIds = [...printedIds];
  add('Xuống dòng kết quả', `cout << '\\n' kết thúc dòng ${stdout}.`, "cout << '\\n'", 26, null, null, null, [], 'newline');
  frames.at(-1).scene.semanticSort.stdout = stdout;
  frames.at(-1).scene.semanticSort.printedIds = [...printedIds];
  add('Kết thúc chương trình', `return 0 kết thúc main; kết quả ${stdout} được giữ nguyên trên stdout.`, 'return 0', 27, null, null, null, [], 'exit');
  frames.at(-1).scene.semanticSort.stdout = stdout;
  frames.at(-1).scene.semanticSort.printedIds = [...printedIds];
  frames.at(-1).vars = [['kết quả', resultText, `Dãy ${orderWord} đã in`, true], ['n', values.length, 'Số phần tử', false]];
  return frames;
};
