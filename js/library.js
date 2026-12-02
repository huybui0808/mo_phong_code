const loopPatternPreviewData={
  'pattern-rectangle':{family:'pattern-rectangle',caption:'MỖI HÀNG 6 SAO',rows:['######','######','######','######']},
  'pattern-inverted-triangle':{family:'pattern-inverted-triangle',caption:'MỖI HÀNG NGẮN DẦN',rows:['#####','####','###','##','#']},
  'pattern-pyramid':{family:'pattern-pyramid',caption:'TĂNG ĐỘ RỘNG TỪ ĐỈNH',rows:['....#....','...###...','..#####..','.#######.','#########']},
  'pattern-diamond':{family:'pattern-diamond',caption:'MỞ RỘNG RỒI THU HẸP',rows:['....#....','...###...','..#####..','.#######.','#########','.#######.','..#####..','...###...','....#....']},
  'pattern-hollow-square':{family:'pattern-hollow-square',caption:'VIỀN SAO · GIỮA RỖNG',rows:['######','#....#','#....#','#....#','######']},
  'pattern-x':{family:'pattern-x',caption:'HAI ĐƯỜNG CHÉO',rows:['#...#','.#.#.','..#..','.#.#.','#...#']},
  'pattern-right-triangle':{family:'pattern-right',caption:'CĂN PHẢI · KHOẢNG TRẮNG → SAO',rows:['....#','...##','..###','.####','#####']},
  'pattern-inverted-pyramid':{family:'pattern-inverted-pyramid',caption:'DẢI SAO THU HẸP DẦN',rows:['#########',' ######## ','  #######  ','   #####   ','    ###    ']},
  'pattern-hollow-pyramid':{family:'pattern-hollow-pyramid',caption:'CẠNH XIÊN · ĐÓNG ĐÁY',rows:['....#....','...#.#...','..#...#..','.#.....#.','#########']},
  'pattern-hollow-diamond':{family:'pattern-hollow-diamond',caption:'HAI CẠNH · TĂNG RỒI GIẢM',rows:['....#....','...#.#...','..#...#..','.#.....#.','#.......#','.#.....#.','..#...#..','...#.#...','....#....']},
  'pattern-butterfly':{family:'pattern-butterfly',caption:'HAI CÁNH · MỞ RỒI KHÉP',rows:['#......#','##....##','###..###','########','###..###','##....##','#......#']},
  'pattern-checkerboard':{family:'pattern-checkerboard',caption:'CHẴN / LẺ → Ô LUÂN PHIÊN',rows:['#.#.#','.#.#.','#.#.#','.#.#.','#.#.#']},
  'pattern-floyd-triangle':{family:'pattern-floyd',caption:'SỐ ĐẾM LIÊN TỤC QUA TỪNG HÀNG',rows:[['1'],['2','3'],['4','5','6'],['7','8','9','10'],['11','12','13','14','15']]},
  'pattern-number-triangle':{family:'pattern-number-triangle',caption:'SỐ HÀNG ĐƯỢC LẶP LẠI',rows:[['1'],['2','2'],['3','3','3'],['4','4','4','4'],['5','5','5','5','5']]}
};
const lessonPreviewOverrides={
  'loop':{caption:'VÒNG LẶP ĐỌC TỪNG Ô · total CỘNG DỒN',art:'<div class="mini-specific mini-loop-accumulate"><div class="mini-specific-row"><i>i = 0</i><i>1</i><i>2</i><i>3</i></div><div class="mini-specific-row"><i>total = 2</i><i>7</i><i>8</i><i class="focus">12</i></div><small>a[i] = 2, 5, 1, 4</small></div>'},
  'tree':{caption:'PREORDER · THĂM GỐC RỒI SANG TRÁI, PHẢI',art:'<div class="mini-specific mini-tree-traversal"><div class="mini-specific-row"><i class="focus">A</i></div><div class="mini-specific-row"><i>B</i><i>C</i></div><div class="mini-specific-row"><i>D</i><i>E</i><i>F</i></div><b>A → B → D → E → C → F</b></div>'},
  'dfs':{caption:'DFS · ĐI SÂU RỒI QUAY LUI',art:'<div class="mini-specific mini-dfs-exact"><div class="mini-specific-row"><i>A</i><span>→</span><i>B</i><span>→</span><i class="focus">D</i><span>↩</span><i>C</i></div><b>thứ tự thăm: A → B → D → C</b><small>stack lưu các đỉnh còn chờ</small></div>'},
  'pointer':{caption:'p = nullptr → &x · *p SỬA x · RỒI TRỎ SANG y',art:'<div class="mini-specific mini-pointer-route"><div class="mini-specific-row"><i>x = 5</i><i>y = 9</i><span>·</span><i>p = nullptr</i></div><div class="mini-specific-row"><i>p = &amp;x</i><span>→</span><i class="focus">*p = 8 · x = 8</i></div><div class="mini-specific-row"><i>p = &amp;y</i><span>→</span><i>*p đọc 9</i></div></div>'},
  'knapsack':{caption:'DP BA LÔ · capacity = 5 · KẾT QUẢ 7',art:'<div class="mini-specific mini-knapsack-dp"><small>dp[c] · c = 0…5</small><div class="mini-specific-grid"><i>0</i><i>0</i><i>3</i><i>4</i><i>5</i><i class="focus">7</i></div><b>dp[5] = 7 · chọn món 2kg + 3kg</b></div>'},
  'knapsack-classic':{caption:'BA LÔ 5kg · CHỌN MÓN 2kg VÀ 3kg',art:'<div class="mini-specific mini-knapsack-classic"><div class="mini-specific-row"><i class="chosen">2kg · 3đ</i><i class="chosen">3kg · 4đ</i></div><div class="mini-specific-row"><i class="soft">4kg · 5đ</i><small>không vừa khi ghép</small></div><b>tổng 5kg · giá trị tối đa 7</b></div>'},
  'doubly-linked-list':{caption:'CHÈN 6 · SỬA prev VÀ next Ở HAI PHÍA',art:'<div class="mini-specific mini-doubly-exact"><div class="mini-specific-row"><i>3</i><span>⇄</span><i class="focus">6</i><span>⇄</span><i>8</i></div><small>3 ⇄ 8 · nút 6 được nối vào giữa</small></div>'},
  'graph':{caption:'BFS · LAN THEO TỪNG LỚP',art:'<div class="mini-specific mini-bfs"><div class="mini-specific-row"><i class="focus">A</i><span>→</span><i>B</i><i>C</i></div><div class="mini-specific-row"><i>D</i><i>E</i><i>F</i><small>lớp kế tiếp</small></div><b>queue: B, C → D, E, F</b></div>'},
  'precedence':{caption:'NHÂN TRƯỚC · CỘNG SAU',art:'<div class="mini-specific mini-precedence"><div class="mini-specific-row"><i>2</i><b>+</b><i class="focus">3 × 4</i><b>=</b><i>14</i></div><div class="mini-specific-row"><i>(2 + 3) × 4</i><b>=</b><i>20</i><small>ngoặc đổi thứ tự</small></div></div>'},
  'find-number-max':{caption:'DUYỆT DÃY · CẬP NHẬT GIÁ TRỊ LỚN NHẤT',art:'<div class="mini-specific mini-max-only"><div class="mini-specific-row"><i>2</i><i class="focus">9</i><i>4</i><i>7</i></div><b>max = 9</b><small>so sánh từng phần tử</small></div>'},
  'function-parameters':{caption:'square(4) → x = 4 → 16',art:'<div class="mini-specific mini-parameters"><div class="mini-specific-row"><i>square(4)</i><span>→</span><i class="focus">x = 4</i></div><div class="mini-specific-row"><i>x × x</i><span>→</span><i>16</i></div><small>đối số vào tham số · giá trị trả về</small></div>'},
  'gcd-euclid':{caption:'CHIA LẤY DƯ · ĐẾN KHI b = 0',art:'<div class="mini-specific mini-gcd"><div class="mini-specific-row"><i>48, 18</i><span>→</span><i>18, 12</i><span>→</span><i>12, 6</i></div><div class="mini-specific-row"><i>6, 0</i><b>→ gcd = 6</b></div></div>'},
  'fibonacci':{caption:'fib(n) GỌI fib(n−1) VÀ fib(n−2)',art:'<div class="mini-specific mini-fibonacci"><div class="mini-specific-row"><i>fib(4)</i><span>↙</span><span>↘</span></div><div class="mini-specific-row"><i class="focus">fib(3)</i><i>fib(2)</i></div><small>mỗi nhánh tiếp tục giảm n</small></div>'},
  'pointer-deref':{caption:'p GIỮ ĐỊA CHỈ · *p ĐỌC / GHI GIÁ TRỊ',art:'<div class="mini-specific mini-deref"><div class="mini-specific-row"><i>p = 0x04</i><span>→</span><i class="focus">[0x04] = 72</i></div><b>*p = 72</b><small>giải tham chiếu để truy cập ô nhớ</small></div>'},
  'reference-function':{caption:'THAM CHIẾU value CÙNG Ô VỚI score',art:'<div class="mini-specific mini-reference"><div class="mini-specific-row"><i>score = 5</i><span>← cùng ô →</span><i class="focus">value &amp;</i></div><div class="mini-specific-row"><i>++value</i><span>→</span><i>score = 6</i></div></div>'},
  'memory-lifetime':{caption:'BIẾN CỤC BỘ HẾT HẠN · HEAP TỚI delete',art:'<div class="mini-specific mini-lifetime"><div class="mini-specific-row"><i class="soft">local = 5</i><span>ra khỏi hàm → hết hạn</span></div><div class="mini-specific-row"><i class="focus">new int(5)</i><span>delete p → giải phóng</span></div><small>hai vùng nhớ có vòng đời khác nhau</small></div>'},
  'matrix':{caption:'MA TRẬN 2 × 3 · row × col',art:'<div class="mini-specific mini-matrix"><div class="mini-specific-grid"><i>0,0</i><i class="focus">0,1</i><i>0,2</i><i>1,0</i><i>1,1</i><i>1,2</i></div><small>2 hàng · 3 cột</small></div>'},
  'multiplication-table':{caption:'BẢNG 3 × 4 · row × col = value',art:'<div class="mini-specific mini-times-exact"><div class="mini-specific-grid"><i>1</i><i>2</i><i>3</i><i>4</i><i>2</i><i>4</i><i>6</i><i>8</i><i>3</i><i>6</i><i>9</i><i class="focus">12</i></div><b>3 × 4 = 12</b></div>'},
  'prime-check':{caption:'17 · THỬ ƯỚC ĐẾN √17 ≈ 4,1',art:'<div class="mini-specific mini-prime"><div class="mini-specific-row"><i>17</i><span>thử chia cho</span><i>2</i><i>3</i><i class="focus">4</i></div><b>không có ước · là số nguyên tố</b></div>'},
  'linear-search':{caption:'TÌM 7 · DỪNG Ở LẦN GẶP ĐẦU',art:'<div class="mini-specific mini-linear-search"><div class="mini-specific-row"><i class="soft">3</i><i class="soft">8</i><i class="soft">4</i><i class="focus">7 ✓</i><i>2</i><i>7</i></div><small>target = 7 · chỉ số 3</small></div>'},
  'two-sum':{caption:'HAI CON TRỎ THU HẸP · DỪNG KHI TỔNG = 9',art:'<div class="mini-specific mini-two-sum"><div class="mini-specific-row"><i>1 + 11 = 12</i><span>→</span><i>1 + 7 = 8</i></div><div class="mini-specific-row focus-row"><i class="chosen">2 + 7 = 9</i><b>✓</b></div><small>hai con trỏ tiến vào giữa dãy đã sắp xếp</small></div>'},
  'sorting-comparison':{caption:'CÙNG DÃY · BA CÁCH CHỌN PHẦN TỬ',art:'<div class="mini-specific mini-sort-compare"><div class="mini-specific-row"><small>Bubble</small><i class="focus">5 ↔ 2</i><span>cặp kề</span></div><div class="mini-specific-row"><small>Selection</small><i>min = 1</i><span>đưa về đầu</span></div><div class="mini-specific-row"><small>Insertion</small><i>key = 2</i><span>dịch rồi chèn</span></div></div>'},
  'break-continue':{caption:'continue BỎ QUA SỐ LẺ · break GẶP 7',art:'<div class="mini-specific mini-loop-control"><div class="mini-specific-row"><i>2 · cộng</i><i class="focus">3 · bỏ qua</i><i>4 · cộng</i></div><div class="mini-specific-row"><i>5 · bỏ qua</i><i>7 · dừng</i><i class="soft">8 · chưa tới</i></div><b>continue ↷ · break ⏹</b></div>'},
  'connected-components':{caption:'HAI NHÓM TÁCH RỜI · DFS MỞ LẠI',art:'<div class="mini-specific mini-components"><div class="mini-specific-row component-group"><i class="focus">A</i><i>B</i><i>C</i><small>tam giác · nhóm 1</small></div><div class="mini-specific-row component-group"><i>D</i><i>E</i><small>một cạnh · nhóm 2</small></div></div>'},
  'graph-representation':{caption:'CÙNG TAM GIÁC · DANH SÁCH KỀ ĐỦ CẠNH',art:'<div class="mini-specific mini-adjacency-exact"><div class="mini-specific-row"><i>A</i><span>↔</span><i>B</i><span>↔</span><i>C</i><span>↔ A</span></div><div class="mini-specific-row"><small>A: B, C</small><small>B: A, C</small><small>C: A, B</small></div></div>'},
  'dijkstra':{caption:'CẠNH CÓ TRỌNG SỐ · KHOẢNG CÁCH CUỐI',art:'<div class="mini-specific mini-dijkstra"><div class="mini-specific-row"><i>A · 0</i><span>—1→</span><i class="focus">C · 1</i></div><div class="mini-specific-row"><i>C</i><span>↙ 2</span><i>B · 3</i><span>↘ 2</span><i>D · 3</i></div><small>A → C → B = 3 · A → C → D = 3</small></div>'},
  'mst-prim':{caption:'PRIM CHỌN A—B · B—C · C—D',art:'<div class="mini-specific mini-prim"><div class="mini-specific-row"><i>A</i><span>—1—</span><i class="focus">B</i><span>—2—</span><i>C</i><span>—4—</span><i>D</i></div><b>tổng trọng số = 1 + 2 + 4 = 7</b><small>A—C · 3 bị bỏ qua vì nặng hơn</small></div>'},
  'lis':{caption:'DÃY TĂNG DÀI NHẤT · 1 → 2 → 5',art:'<div class="mini-specific mini-lis-exact"><div class="mini-specific-row"><i>3</i><i>1</i><i>2</i><i>5</i></div><div class="mini-specific-row"><i class="soft">3</i><i class="chosen">1</i><i class="chosen">2</i><i class="focus chosen">5</i></div><b>độ dài = 3</b></div>'},
  'lcs':{caption:'ABCD VÀ ACD · LCS = ACD · DÀI 3',art:'<div class="mini-specific mini-lcs-exact"><div class="mini-specific-row"><i class="focus">A</i><i class="soft">B</i><i class="chosen">C</i><i class="chosen">D</i></div><div class="mini-specific-row"><i class="chosen">A</i><i class="chosen">C</i><i class="chosen">D</i></div><b>dp[4][3] = 3</b></div>'},
  'stack':{caption:'STACK · TOP Ở TRÊN · pop() LẤY 4',art:'<div class="mini-specific mini-stack-exact"><div class="mini-specific-column"><i>2</i><i>5</i><i>1</i><i class="focus">4 · TOP</i></div><b>pop() → 4</b></div>'},
  'queue':{caption:'QUEUE FIFO · ĐẦU RA TRƯỚC · CUỐI VÀO SAU',art:'<div class="mini-specific mini-queue-exact"><small>FRONT · lấy</small><div class="mini-specific-row"><i class="focus">4</i><i>7</i><i>2</i><i>5</i></div><small>BACK · thêm</small></div>'},
  'linkedlist':{caption:'CHÈN 6 SAU 3 · 3 → 6 → 8 → 12',art:'<div class="mini-specific mini-linked-exact"><div class="mini-specific-row"><i>3</i><span>→</span><i class="focus">6</i><span>→</span><i>8</i><span>→</span><i>12</i><span>→ null</span></div><small>cập nhật next để nối nút mới</small></div>'},
  'heap-priority':{caption:'MAX-HEAP · LẤY 9 · VUN LẠI 6, 4, 2',art:'<div class="mini-specific mini-heap-exact"><div class="mini-specific-row"><i class="focus">9</i><span>↓ pop</span><i>6</i></div><div class="mini-specific-row"><i>6</i><span>↙</span><i>4</i><span>↘</span><i>2</i></div><small>max-heap còn lại sau khi vun</small></div>'},
  'encapsulation-inheritance':{caption:'ANIMAL GIỮ DỮ LIỆU · DOG KẾ THỪA speak()',art:'<div class="mini-specific mini-inheritance-exact"><div class="mini-specific-row"><i>Animal<small>private: dữ liệu</small><small>public: speak()</small></i><span>↓ kế thừa</span><i class="focus">Dog<small>thêm bark()</small></i></div></div>'},
  'polymorphism':{caption:'Shape* GỌI area() · RECTANGLE OVERRIDE',art:'<div class="mini-specific mini-poly-exact"><div class="mini-specific-row"><i>Shape*</i><span>area() →</span><i class="focus">Rectangle<small>4 × 3</small></i></div><b>kiểu thật quyết định hàm · diện tích 12</b></div>'},
  'oop-summary':{caption:'SHAPE& → RECTANGLE → area() = 12',art:'<div class="mini-specific mini-oop-summary"><div class="mini-specific-row"><i>Shape&</i><span>→</span><i class="focus">Rectangle</i><span>→</span><i>12</i></div><small>lớp trừu tượng · lớp cụ thể · kết quả</small></div>'}
};
function renderLoopPatternMini(id){
  const pattern=loopPatternPreviewData[id];if(!pattern)return null;
  const rows=pattern.rows.map(row=>Array.isArray(row)?row:[...row]),columns=Math.max(...rows.map(row=>row.length));
  const marks=rows.flatMap((row,r)=>row.map((value,c)=>value===' '?null:[r,c]).filter(Boolean)),focus=marks[Math.floor(marks.length*.65)];
  const cells=rows.map((row,r)=>Array.from({length:columns},(_,c)=>{
    const value=row[c]??' ',kind=value===' '?'space':value==='.'?'alternate':'filled',current=focus?.[0]===r&&focus?.[1]===c;
    return `<i class="${kind}${current?' current':''}${/^\d+$/.test(value)?' numeric':''}" style="--step-delay:${(r*columns+c)*12}ms;grid-row:${r+1};grid-column:${c+1}">${value===' '||value==='.'?'':escapeHtml(value)}</i>`;
  }).join('')).join('');
  return `<div class="mini-loop-demo" style="--mini-loop-cols:${columns};--mini-loop-rows:${rows.length}">${cells}</div>`;
}
function renderLessonPreview(item){
  const id=item.id||'',kind=item.ready?lessonDetails[id].kind:'',chapter=item.chapter.id;
  let family='array',caption='DỮ LIỆU → THAO TÁC';
  if(id==='variables'){family='variables';caption='KIỂU DỮ LIỆU → Ô NHỚ';}
  else if(id==='io'){family='io';caption='cin → BIẾN → cout';}
  else if(['operators','precedence'].includes(id)){family='operators';caption='TOÁN HẠNG → PHÉP TÍNH → KẾT QUẢ';}
  else if(id==='casts'){family='casts';caption='ĐỔI KIỂU → ĐỔI CÁCH LƯU';}
  else if(id==='scope'){family='scope';caption='KHỐI LỒNG → PHẠM VI BIẾN';}
  else if(id==='base-summary'){family='summary';caption='DỮ LIỆU → TÍNH TIỀN → IN';}
  else if(id==='hash-table'){family='hash';caption='KHÓA → HÀM BĂM → BUCKET';}
  else if(id==='choose-structure'){family='structures';caption='THAO TÁC → CẤU TRÚC PHÙ HỢP';}
  else if(id==='complexity-basics'){family='complexity';caption='n TĂNG → SỐ PHÉP TOÁN';}
  if(id==='insertion'){family='sort';caption='GIỮ KEY → DỊCH → CHÈN';}
  else if(id==='bubble'){family='bubble-sort';caption='SO SÁNH CẶP KỀ → ĐỔI CHỖ';}
  else if(id==='selection'){family='selection-sort';caption='TÌM MIN → ĐƯA VỀ ĐẦU';}
  else if(id==='merge-sort'){family='merge-sort';caption='CHIA ĐOẠN → TRỘN CÓ THỨ TỰ';}
  else if(id==='quick-sort'){family='quick-sort';caption='PIVOT → PHÂN HOẠCH';}
  else if(id==='sorting-comparison'){family='sort';caption='SO SÁNH CÁCH SẮP XẾP';}
  else if(id==='hanoi'){family='hanoi';caption='NHẤC → CHUYỂN → HẠ';}
  else if(id==='palindrome'){family='string';caption='CHỮ / SỐ → HAI ĐẦU → GIỮA';}
  else if(id==='queens'){family='board';caption='THỬ NƯỚC → QUAY LUI';}
  else if(['graph','grid','dfs','connected-components','dijkstra','mst-prim','graph-representation'].includes(id)){family='graph';caption='NÚT → CẠNH → DUYỆT';}
  else if(id==='binary'){family='binary';caption='left · mid · right → THU NỬA DÃY';}
  else if(id==='two-sum'){family='two-sum';caption='HAI CON TRỎ → SO TỔNG';}
  else if(id==='linear-search'){family='linear-search';caption='SO TỪNG Ô → DỪNG KHI KHỚP';}
  else if(id==='frequency'){family='frequency';caption='GẶP target → TĂNG count';}
  else if(id==='reverse-array'){family='reverse';caption='HAI ĐẦU → ĐỔI CẶP → VÀO GIỮA';}
  else if(['find-max','find-number-max'].includes(id)){family='minmax';caption='SO SÁNH → CẬP NHẬT MAX';}
  else if(['tree','bst-search','heap-priority'].includes(id)){family='tree';caption='GỐC → NHÁNH → NÚT';}
  else if(['pointer','pointer-deref','reference-function','pointer-swap','dynamic-array','memory-lifetime'].includes(id)){family='memory';caption='ĐỊA CHỈ → Ô NHỚ';}
  else if(['stack','queue','linkedlist','doubly-linked-list'].includes(id)){family='linear';caption=id.includes('queue')?'FIFO · VÀO SAU / RA TRƯỚC':'THÊM → LẤY / NỐI';}
  else if(['knapsack','knapsack-classic','coin-change','lis','lcs'].includes(id)||chapter==='graphs'&&kind==='conceptLab'){family='dp';caption='BÀI TOÁN → BẢNG GIÁ TRỊ';}
  else if(['condition','break-continue'].includes(id)){family='branch';caption='ĐIỀU KIỆN → NHÁNH';}
  else if(['oop','oop-summary','polymorphism','encapsulation-inheritance'].includes(id)){family='oop';caption='KHUÔN LỚP → ĐỐI TƯỢNG';}
  else if(id==='multiplication-table'||id==='matrix'||id==='nested-loops'||kind==='pattern'||kind==='matrixLab'){family='matrix';caption='HÀNG × CỘT → Ô';}
  else if(['factorial','fibonacci','gcd-euclid','function-parameters','backtracking-basics'].includes(id)){family='recursion';caption='GỌI HÀM → TRẢ KẾT QUẢ';}
  else if(kind==='numberLab'){family='number';caption='THỬ ƯỚC → KẾT LUẬN';}
  else if(['loop','array-sum','find-max','find-number-max','linear-search','reverse-array','frequency','sum-n'].includes(id)||kind==='arrayLab'){family='array';caption=id==='loop'||id==='array-sum'?'CON TRỎ → TỔNG':'CHỈ SỐ → Ô MẢNG';}
  if(loopPatternPreviewData[id]){family=loopPatternPreviewData[id].family;caption=loopPatternPreviewData[id].caption;}
  else if(id==='sum-n'){family='sum-range';caption='1 → N · CỘNG DỒN VÀO SUM';}
  else if(id==='nested-loops'){family='pattern';caption='VÒNG NGOÀI → HÀNG · VÒNG TRONG → Ô';}
  else if(id==='multiplication-table'){family='times-table';caption='ROW × COL → Ô TÍCH';}
  else if(id==='matrix'){family='matrix';caption='ROW · COL → Ô MA TRẬN';}
  else if(id==='prime-check'||kind==='numberLab'){family='number';caption='THỬ ƯỚC → KẾT LUẬN NGUYÊN TỐ';}
  else if(id==='stack'){family='stack';caption='PUSH Ở ĐỈNH · POP TỪ ĐỈNH';}
  else if(id==='queue'){family='queue';caption='PUSH_BACK → FRONT · FIFO';}
  else if(id==='linkedlist'){family='linked';caption='NODE → NEXT → NODE';}
  else if(id==='doubly-linked-list'){family='doubly-linked';caption='PREV ← NODE → NEXT';}
  else if(id==='factorial'){family='factorial';caption='GỌI SÂU → TRẢ NGƯỢC';}
  else if(id==='graph-representation'){family='graph-storage';caption='CẠNH → DANH SÁCH / MA TRẬN KỀ';}
  else if(id==='dfs'){family='graph-dfs';caption='ĐI SÂU → STACK NHỚ ĐƯỜNG VỀ';}
  else if(id==='grid'){family='maze';caption='Ô KỀ → QUEUE → LAN RỘNG';}
  else if(id==='dijkstra'){family='weighted-graph';caption='TRỌNG SỐ → DISTANCE TỐT HƠN';}
  else if(id==='mst-prim'){family='mst';caption='CHỌN CẠNH NHẸ · KHÔNG TẠO CHU TRÌNH';}
  else if(id==='coin-change'){family='coin-change';caption='MỆNH GIÁ → SỐ ĐỒNG ÍT NHẤT';}
  else if(id==='lis'){family='lis';caption='SO SÁNH TRƯỚC → NỐI DÃY TĂNG';}
  else if(id==='lcs'){family='lcs';caption='HAI CHUỖI → BẢNG CHUNG';}
  else if(id==='bst-search'){family='bst';caption='NHỎ ĐI TRÁI · LỚN ĐI PHẢI';}
  else if(id==='heap-priority'){family='heap';caption='ĐỈNH LỚN NHẤT → VUN HEAP';}
  else if(id==='backtracking-basics'){family='backtrack';caption='THỬ NHÁNH → NGÕ CỤT → QUAY LẠI';}
  else if(id==='pointer-swap'){family='pointer-swap';caption='HAI ĐỊA CHỈ → ĐỔI GIÁ TRỊ GỐC';}
  else if(id==='dynamic-array'){family='dynamic-array';caption='NEW[] → CÁC Ô LIỀN NHAU → DELETE[]';}
  else if(id==='encapsulation-inheritance'){family='inheritance';caption='LỚP CHA → LỚP CON';}
  else if(id==='polymorphism'){family='polymorphism';caption='CÙNG LỜI GỌI → HÀNH VI THEO KIỂU';}
  else if(!item.ready){
    const title=item.title.toLocaleLowerCase('vi');
    if(title.includes('bảng băm'))family='hash';
    else if(title.includes('cấu trúc phù hợp'))family='structures';
    else if(title.includes('độ phức tạp'))family='complexity';
    else if(title.includes('đồ thị')||title.includes('dijkstra')||title.includes('cây khung'))family='graph';
    else if(title.includes('chuỗi'))family='string';
    else if(title.includes('con trỏ')||title.includes('bộ nhớ')||title.includes('tham chiếu'))family='memory';
    else if(title.includes('cây')||title.includes('heap'))family='tree';
    else if(title.includes('đệ quy')||title.includes('hàm'))family='recursion';
    else if(title.includes('sắp xếp')||title.includes('tìm kiếm'))family='sort';
    else if(title.includes('vòng lặp')||title.includes('tổng'))family='sum-range';
    else if(title.includes('if')||title.includes('switch')||title.includes('break'))family='branch';
    else if(title.includes('bài toán cái túi')||title.includes('đổi tiền'))family='dp';
    else if(title.includes('lớp')||title.includes('đa hình')||title.includes('oop'))family='oop';
  }
  const specificPreview=lessonPreviewOverrides[id];
  if(specificPreview){family='lesson-specific';caption=specificPreview.caption;}
  const art={
    variables:'<div class="mini-type-cards"><i><b>16</b><small>int</small></i><i><b>1.6</b><small>double</small></i><i><b>A</b><small>char</small></i><i><b>true</b><small>bool</small></i></div><span class="mini-flow-arrow">→</span><div class="mini-memory-stack"><span>age = 16</span><span>height = 1.6</span></div>',
    io:'<div class="mini-terminal stdin"><small>stdin</small><b>16 ↵</b></div><span class="mini-flow-arrow">→</span><div class="mini-io-variable"><small>age</small><b>16</b></div><span class="mini-flow-arrow">→</span><div class="mini-terminal stdout"><small>stdout</small><b>Tuổi: 16</b></div>',
    operators:'<div class="mini-expression"><i>17</i><b>+</b><i>5</i><span>=</span><strong>22</strong></div><div class="mini-expression secondary"><i>17</i><b>%</b><i>5</i><span>=</span><strong>2</strong></div>',
    casts:'<div class="mini-cast-row"><i><b>7 / 2</b><small>int</small><strong>3</strong></i><span>→</span><i><b>7.0 / 2</b><small>double</small><strong>3.5</strong></i></div><div class="mini-const-lock">🔒 const pi = 3.14</div>',
    scope:'<div class="mini-scope-outer"><small>khối ngoài</small><b>score = 60</b><div class="mini-scope-inner"><small>if · khối trong</small><b>score = 90</b></div></div><span class="mini-scope-arrow">↘ rời khối: thấy lại 60</span>',
    summary:'<div class="mini-summary-row"><i>giá 12</i><b>×</b><i>3 món</i><b>=</b><strong>36</strong></div><span class="mini-summary-output">cout → 36</span>',
    sort:'<div class="mini-sort-bars"><i style="--h:31%">5</i><i class="emphasis" style="--h:74%">2</i><i class="emphasis two" style="--h:52%">8</i><i style="--h:37%">1</i><i class="settled" style="--h:88%">6</i></div><span class="mini-sort-arrow">↔</span><span class="mini-sort-key">key</span>',
    'bubble-sort':'<div class="mini-sort-row"><i class="compare">5</i><i class="compare second">2</i><i>8</i><i>1</i><span class="mini-sort-row-arrow">↔</span></div>',
    'selection-sort':'<div class="mini-sort-row selection"><i>5</i><i>2</i><i>8</i><i class="minimum">1<small>min</small></i><span class="mini-selection-arrow">↓ về đầu</span></div>',
    'merge-sort':'<div class="mini-merge"><div class="mini-merge-row top"><i>5</i><i>2</i><i>8</i><i>1</i></div><span>↙ chia · trộn ↘</span><div class="mini-merge-row bottom"><i>1</i><i>2</i><i>5</i><i>8</i></div></div>',
    'quick-sort':'<div class="mini-quick"><div class="mini-quick-row"><i>2</i><i>1</i><i class="pivot">5<small>pivot</small></i><i>8</i><i>6</i></div><div class="mini-quick-zones"><span>≤ pivot</span><span>pivot</span><span>≥ pivot</span></div></div>',
    array:'<span class="mini-pointer">▼ i</span><div class="mini-array"><i>2</i><i class="active">5</i><i>1</i><i>4</i></div><span class="mini-flow-arrow">↓</span><span class="mini-bowl"><small>total</small><b>12</b></span>',
    'linear-search':'<div class="mini-search-row"><span class="mini-search-pointer">i</span><i class="checked">3</i><i class="checked">8</i><i class="found">4 ✓</i><i>7</i><i>2</i><span class="mini-search-target">target = 4</span></div>',
    frequency:'<div class="mini-frequency-row"><div><i class="target">2</i><i>5</i><i class="target">2</i><i>1</i><i class="target">2</i></div><span>2 = target? · mỗi lần đúng: ++count</span><strong>count <b>3</b></strong></div>',
    reverse:'<div class="mini-reverse-row"><span>left</span><span>right</span><div><i class="end">1</i><i>4</i><i>5</i><i class="end">2</i></div><b>↔</b></div>',
    minmax:'<div class="mini-minmax"><i style="--h:36%">3</i><i class="low" style="--h:23%">1<small>min</small></i><i style="--h:69%">6</i><i class="high" style="--h:88%">8<small>max</small></i></div>',
    matrix:'<div class="mini-grid">'+Array.from({length:12},(_,i)=>`<i class="${[1,5,9].includes(i)?'active':''}">${i+1}</i>`).join('')+'</div><span class="mini-grid-pointer">row × col</span>',
    string:'<span class="mini-char-pointer left">left ↓</span><div class="mini-string"><i>A</i><i>1</i><i class="active">1</i><i>A</i></div><span class="mini-char-pointer right">↑ right</span>',
    hanoi:'<div class="mini-rods"><i class="rod"><b class="disk d3"></b><b class="disk d2"></b><b class="disk d1"></b></i><i class="rod"></i><i class="rod target"><b class="disk d1"></b></i></div><span class="mini-motion-arrow">↗</span>',
    board:'<div class="mini-chess">'+Array.from({length:16},(_,i)=>`<i class="${[1,7,8,14].includes(i)?`queen${i===1?' focus':''}`:''}">${[1,7,8,14].includes(i)?'♛':''}</i>`).join('')+'</div><span class="mini-branch-note">an toàn ✓</span>',
    graph:'<div class="mini-graph"><i class="node n1">A</i><i class="node n2">B</i><i class="node n3">C</i><i class="node n4">D</i><i class="edge e1"></i><i class="edge e2"></i><i class="edge e3"></i><i class="edge e4"></i></div><span class="mini-queue">[B, C]</span>',
    tree:'<div class="mini-tree"><i class="node root">8</i><i class="node l">4</i><i class="node r">12</i><i class="node ll">2</i><i class="node rr">10</i><i class="edge e1"></i><i class="edge e2"></i><i class="edge e3"></i><i class="edge e4"></i></div><span class="mini-tree-order">left · root · right</span>',
    binary:'<div class="mini-binary"><div class="mini-binary-markers"><i>left</i><i>mid</i><i>right</i></div><div class="mini-binary-cells"><i>1</i><i>3</i><i>5</i><i class="mid">7</i><i>9</i><i>11</i><i>13</i></div><div class="mini-binary-range"></div></div><span class="mini-binary-note">mid = 7 < 9 · bỏ nửa trái</span>',
    'two-sum':'<div class="mini-two-sum"><span class="mini-two-pointer left">L</span><span class="mini-two-pointer right">R</span><div class="mini-two-cells"><i>1</i><i>2</i><i>4</i><i>7</i><i>11</i></div><div class="mini-two-equation">1 + 11 = 12 <b>↓</b> 2 + 7 = 9 ✓</div></div>',
    memory:'<div class="mini-pointer-card">p <b>0x04</b><span>↘</span></div><div class="mini-memory-cell"><small>0x04</small><b>72</b><em>score</em></div>',
    linear:'<div class="mini-linear"><i>2</i><i class="active">5</i><i>8</i><i>1</i></div><span class="mini-linear-arrow">→</span><div class="mini-linear-result">TOP / FRONT</div>',
    dp:'<div class="mini-items"><i>◆<small>2kg</small></i><i>●<small>3kg</small></i><i>▲<small>4kg</small></i></div><span class="mini-flow-arrow">↓</span><div class="mini-dp-grid">'+Array.from({length:12},(_,i)=>`<i class="${[5,9].includes(i)?'active':''}">${i%5}</i>`).join('')+'</div>',
    branch:'<span class="mini-input-token">score = 82</span><span class="mini-diamond">≥ 60?</span><div class="mini-branches"><i>TRUE</i><i>FALSE</i></div>',
    oop:'<div class="mini-class">class Student<small>name · score · act()</small></div><span class="mini-flow-arrow">↓</span><div class="mini-objects"><i>Linh</i><i>Minh</i></div>',
    recursion:'<div class="mini-call-tree"><i class="root">f(n)</i><span></span><i>f(n−1)</i><i>f(n−2)</i><span></span><b>↗ kết quả</b></div>',
    'sum-range':'<div class="mini-sum-range"><div class="mini-sum-numbers"><i>1</i><i>2</i><i class="current">3</i><i>4</i><i>5</i></div><span class="mini-sum-arrow">↓</span><div class="mini-sum-bowl"><small>sum</small><b>1 + 2 + 3 = 6</b></div></div>',
    pattern:'<div class="mini-pattern"><small>i = 1</small><div><i>●</i></div><div><i>●</i><i>●</i></div><div><i>●</i><i class="current">●</i><i>●</i></div><b>j chạy trong từng hàng</b></div>',
    'times-table':'<div class="mini-times"><div class="mini-times-head"><i>×</i><i>1</i><i>2</i><i>3</i></div><div><i>1</i><i>1</i><i>2</i><i>3</i></div><div><i class="current">2</i><i>2</i><i>4</i><i class="current">6</i></div><b>row × col = value</b></div>',
    number:'<div class="mini-number"><div class="mini-number-card"><small>SỐ CẦN XÉT</small><b>29</b></div><span>√29 ≈ 5</span><div class="mini-divisors"><i>2</i><i>3</i><i class="current">4</i><i>5</i></div><strong>không chia hết ✓</strong></div>',
    stack:'<div class="mini-stack-visual"><small>TOP ↓</small><i>8</i><i class="top">5</i><i>2</i><b>push(5) · pop() lấy 5</b></div>',
    queue:'<div class="mini-queue-visual"><small>FRONT · ra trước</small><div><i class="front">4</i><span>→</span><i>7</i><span>→</span><i class="back">9</i></div><b>vào cuối · lấy ở đầu</b></div>',
    linked:'<div class="mini-linked-visual"><i><small>data</small><b>3</b><em>next →</em></i><span>→</span><i class="current"><small>data</small><b>8</b><em>next →</em></i><span>→</span><i><small>data</small><b>12</b><em>null</em></i></div>',
    'doubly-linked':'<div class="mini-doubly-visual"><small>prev ← data → next</small><div><i>3</i><span>⇄</span><i class="current">8</i><span>⇄</span><i>12</i></div><b>hai chiều liên kết</b></div>',
    factorial:'<div class="mini-factorial"><div><i>fact(4)</i><span>↓</span><i>fact(3)</i><span>↓</span><i>fact(2)</i><span>↓</span><i class="base">fact(1) = 1</i></div><b>1 → 2 → 6 → 24</b></div>',
    'graph-storage':'<div class="mini-storage"><div class="mini-graph mini-graph-small"><i class="node n1">A</i><i class="node n2">B</i><i class="node n3">C</i><i class="edge e1"></i><i class="edge e2"></i><i class="edge e3"></i></div><span>→</span><div class="mini-adjacency"><i>A: B, C</i><i>B: A</i><i>C: A</i></div></div>',
    'graph-dfs':'<div class="mini-dfs-visual"><div class="mini-graph"><i class="node n1">A</i><i class="node n2">B</i><i class="node n3">C</i><i class="node n4">D</i><i class="edge e1"></i><i class="edge e2"></i><i class="edge e3"></i><i class="edge e4"></i></div><b>A → B → D</b><small>STACK · đi sâu trước</small></div>',
    'weighted-graph':'<div class="mini-weighted"><div class="mini-graph"><i class="node n1">A</i><i class="node n2">B</i><i class="node n3">C</i><i class="node n4">D</i><i class="edge e1"></i><i class="edge e2"></i><i class="edge e3"></i><i class="edge e4"></i></div><div class="mini-distance"><i>A 0</i><i>B 4</i><i class="best">C 7</i><i>D ∞</i></div></div>',
    mst:'<div class="mini-mst"><div class="mini-graph"><i class="node n1">A</i><i class="node n2">B</i><i class="node n3">C</i><i class="node n4">D</i><i class="edge e1 selected"></i><i class="edge e2"></i><i class="edge e3 selected"></i><i class="edge e4"></i></div><b>2 + 3 + 4 · không khép vòng</b></div>',
    maze:'<div class="mini-maze">'+Array.from({length:16},(_,i)=>`<i class="${![7,12,14].includes(i)?'path':''} ${[7,12,14].includes(i)?'wall':''} ${i===15?'current':''}">${i===0?'S':i===15?'Đ':''}</i>`).join('')+'</div><b>BFS tô 13 ô tới được</b>',
    'coin-change':'<div class="mini-coins"><div><i>1</i><i class="current">3</i><i>4</i><small>mệnh giá</small></div><span>→</span><div class="mini-coin-table"><i>0</i><i>1</i><i>2</i><i>1</i><i class="current">2</i><i>2</i></div><b>dp[6] = 2 đồng</b></div>',
    lis:'<div class="mini-lis"><div><i>3</i><i class="chosen">4</i><i>1</i><i class="chosen">2</i><i class="chosen">8</i></div><span>↘ nối dãy tăng</span><b>3 → 4 → 8 · độ dài 3</b></div>',
    lcs:'<div class="mini-lcs"><div><span>A</span><span>B</span><span>C</span><span>D</span></div><div><span>B</span><span class="match">C</span><span>D</span></div><div class="mini-lcs-grid"><i>0</i><i>1</i><i>1</i><i>1</i><i>0</i><i>1</i><i class="match">2</i><i>2</i><i>0</i><i>1</i><i>2</i><i class="match">3</i></div><b>chuỗi chung dài nhất</b></div>',
    bst:'<div class="mini-bst"><div><i>8</i><span>↙</span><span>↘</span><i class="current">4</i><i>12</i><span>↙</span><span>↘</span><i>2</i><i>6</i></div><b>7 &lt; 8 · đi trái</b></div>',
    heap:'<div class="mini-heap"><div><i class="top">9</i><i>7</i><i>8</i><i>2</i><i>4</i><i>3</i><i>5</i></div><div><i>9</i><i>7</i><i class="current">8</i><i>2</i><i>4</i><i>3</i><i>5</i></div><b>lấy max → vun lại</b></div>',
    backtrack:'<div class="mini-backtrack"><div><i>chọn A</i><span>↙</span><span>↘</span><i class="current">chọn B</i><i>thử C</i><span>↶ quay lui</span></div><b>ngõ cụt → gỡ lựa chọn</b></div>',
    'pointer-swap':'<div class="mini-pointer-swap"><div><i>p → <b>a = 2</b></i><i>q → <b>b = 7</b></i></div><span>swap(*p, *q)</span><div class="after"><i>a = 7</i><i>b = 2</i></div></div>',
    'dynamic-array':'<div class="mini-dynamic-array"><small>new int[3]</small><div><i>4</i><i>7</i><i>2</i></div><span>delete[] a → nullptr</span></div>',
    inheritance:'<div class="mini-inheritance"><div>Animal<small>sound()</small></div><span>↓ inherits</span><div class="children"><i>Dog</i><i>Cat</i></div></div>',
    polymorphism:'<div class="mini-poly"><div>Animal* pet</div><span>sound()</span><div class="children"><i>🐕 gâu</i><i>🐈 meo</i></div></div>',
    hash:'<div class="mini-hash"><span>hash(key)</span><i>↓</i><div><b>0</b><b>1</b><b class="current">2 · key</b><b>3</b></div><small>bucket · xử lý va chạm</small></div>',
    structures:'<div class="mini-structures"><i>ARRAY<small>index</small></i><i>STACK<small>LIFO</small></i><i>QUEUE<small>FIFO</small></i><i>HASH<small>key</small></i></div>',
    complexity:'<div class="mini-complexity"><div class="axes"><i>O(1)</i><i>O(log n)</i><i>O(n)</i><i>O(n²)</i></div><div class="curve linear"></div><div class="curve quadratic"></div><small>kích thước n → số thao tác</small></div>'
  }[family];
  const previewArt=specificPreview?.art||renderLoopPatternMini(id)||art||'<div class="mini-array"><i>input</i><i class="active">step</i><i>output</i></div>';
  return `<div class="lesson-preview preview-${family}" role="img" aria-label="Hình minh họa: ${escapeHtml(item.title)}"><div class="preview-world">${previewArt}</div><span class="preview-caption">${escapeHtml(caption)}</span></div>`;
}

function renderCatalog(){
  const categoryFilter=$('#category-filter'),current=categoryFilter.value||'all';categoryFilter.innerHTML='<option value="all">Tất cả chủ đề</option>'+chapterData.map(ch=>`<option value="${ch.id}">${escapeHtml(ch.title)}</option>`).join('');categoryFilter.value=current;
  const search=($('#search-lessons').value||'').trim().toLocaleLowerCase('vi'),status=$('#status-filter').value,selectedCat=categoryFilter.value;
  const entries=[],seenLessonIds=new Set();chapterData.forEach(ch=>ch.lessons.forEach((id,index)=>{if(seenLessonIds.has(id))return;seenLessonIds.add(id);const lesson=lessonDetails[id],ready=Boolean(lesson);entries.push({title:lesson?.title||id,chapter:ch,ready,id,desc:lesson?.summary||ch.desc,index});}));
  Object.entries(lessonDetails).forEach(([id,lesson])=>{if(seenLessonIds.has(id))return;const chapter=chapterData.find(item=>item.id===lesson.chapter)||chapterData[0];entries.push({title:lesson.title,chapter,ready:true,id,desc:lesson.summary,index:Number.MAX_SAFE_INTEGER});});
  const filtered=entries.filter(item=>(selectedCat==='all'||item.chapter.id===selectedCat)&&(status==='all'||(status==='ready'?item.ready:!item.ready))&&(!search||`${item.title} ${item.chapter.title} ${item.desc}`.toLocaleLowerCase('vi').includes(search)));
  const readyCount=new Set(entries.filter(x=>x.ready).map(x=>x.id)).size;$('#library-ready-count').textContent=readyCount;
  $('#result-count').textContent=`${filtered.length} bài trong lộ trình · ${readyCount} mô phỏng tương tác riêng biệt`;
  $('#lesson-grid').innerHTML=filtered.map(item=>`<article class="lesson-card ${item.ready?'ready':'planned'}"><div class="lesson-card-top"><span class="section-kicker">${escapeHtml(item.chapter.title.toLocaleUpperCase('vi'))}</span><span class="lesson-status">${item.ready?'CÓ MÔ PHỎNG':'TRONG LỘ TRÌNH'}</span></div>${renderLessonPreview(item)}<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.desc)}</p>${item.ready?`<button type="button" class="small-button" data-open-lesson="${item.id}">Mở mô phỏng →</button>`:'<span class="planned-label">Dự kiến bổ sung theo lộ trình</span>'}</article>`).join('')||'<p class="empty-result">Chưa tìm thấy bài phù hợp. Thử từ khóa hoặc chương khác nhé.</p>';
  $$('[data-open-lesson]').forEach(btn=>btn.addEventListener('click',()=>{setLesson(btn.dataset.openLesson);showView('simulation');}));
}

function showView(name){
  const nextView=document.getElementById(`view-${name}`);if(!nextView)return;
  const changed=!nextView.classList.contains('active'),firstEntry=nextView.dataset.hasEntered!=='true';stopPlayback();
  $$('.view').forEach(view=>{const active=view===nextView;view.hidden=!active;view.classList.toggle('active',active);view.classList.remove('is-entering','enter-home','enter-simulation','enter-library','enter-practice','enter-compare');});
  $$('.nav-link').forEach(button=>button.classList.toggle('active',button.dataset.view===name));
  if(name==='library')renderCatalog();if(name==='simulation')renderSimulation();if(name==='compare')renderCompare();window.scrollTo({top:0,behavior:'smooth'});
  if((changed||firstEntry)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){void nextView.offsetWidth;nextView.classList.add('is-entering',`enter-${name}`);}
  nextView.dataset.hasEntered='true';
}

