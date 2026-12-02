/* Additional concrete traces for every remaining lesson in the 9 chapter plan. */
const completionTraceFactories={};
function buildComplexityCode(inputN=8){
  const n=Math.max(2,Math.min(64,Math.trunc(Number(inputN)||8)));
  return ['#include <iostream>','using namespace std;','int main() {',`    const int n = ${n};`,'    long long steps = 0;','    ++steps;','    cout << "O(1): " << steps << \'\\n\';','    steps = 0;','    for (int i = 0; i < n; ++i) ++steps;','    cout << "O(n): " << steps << \'\\n\';','    steps = 0;','    for (int i = 0; i < n; ++i)','        for (int j = 0; j < n; ++j) ++steps;','    cout << "O(n^2): " << steps << \'\\n\';','    steps = 0;','    for (int width = 1; width < n; width *= 2) ++steps;','    cout << "O(log n): " << steps << \'\\n\';','    steps = 0;','    for (int i = 0; i < n; ++i)','        for (int width = 1; width < n; width *= 2) ++steps;','    cout << "O(n log n): " << steps << \'\\n\';','    return 0;','}'];
}
function registerConcept(def){
  const lesson={title:def.title,category:chapterData.find(c=>c.id===def.chapter)?.title.toLocaleUpperCase('vi')||'CODE',summary:def.summary,caption:def.caption,kind:'conceptLab',level:def.level||'TRUNG CẤP',chapter:def.chapter,code:def.code,dataInput:false,concept:def};
  lessonDetails[def.id]=lesson;extraLessonDetails[def.id]=lesson;
  completionTraceFactories[def.id]=(values)=>{
    if(def.id==='sorting-comparison'&&typeof buildSortingComparisonLesson==='function')return buildSortingComparisonLesson(values,sortDirectionFor(def.id));
    return def.frames.map((f,index)=>({
      label:f[0],detail:f[1],summary:f[2],line:f[3],vars:f[4],
      scene:{heading:def.caption,lanes:f[5]||def.lanes,active:f[6]||[],confirmed:f[7]||[],warning:f[8]||[],note:f[9]||'',complexityGraph:def.id==='complexity-basics'?{active:['linear','quadratic','logarithmic'][index]||'linear',focusN:8}:null,...(f[10]||{})},
    }));
  };
}
const lane=(title,items)=>({title,items:items.map((x,i)=>typeof x==='string'?{id:`${title}-${i}`,value:x}:x)});
const card=(id,value,label=value)=>({id,value,label});
const f=(title,detail,summary,line,vars,lanes,active=[],confirmed=[],warning=[],note='',extra={})=>[title,detail,summary,line,vars,lanes,active,confirmed,warning,note,extra];

completionTraceFactories.graph=()=>{
  const {labels,adjacency}=graphBfsTopology,line=graphBfsCodeLine;
  const visited=labels.map(()=>false),distance=labels.map(()=>-1),queue=[],processed=[],order=[],treeEdges=[],frames=[];
  const layers=()=>{
    const grouped=new Map();
    distance.forEach((value,index)=>{if(value<0)return;if(!grouped.has(value))grouped.set(value,[]);grouped.get(value).push(labels[index]);});
    return [...grouped.entries()].map(([depth,nodes])=>`Lớp ${depth}: ${nodes.join(', ')}`).join(' · ')||'chưa phát hiện đỉnh';
  };
  const emit=(labelText,detail,summary,sourceLine,{u=null,v=null,edge=null,phase='',condition,done=false}={})=>{
    const queueNames=queue.map(index=>labels[index]),distanceByName=Object.fromEntries(labels.map((name,index)=>[name,distance[index]]));
    frames.push({label:labelText,detail,summary,line:sourceLine,phase,condition,
      vars:[['u',u===null?'—':labels[u],'Đỉnh đang mở rộng',u!==null],['v',v===null?'—':labels[v],'Láng giềng đang xét',v!==null],
        ['queue',queueNames.join(', ')||'rỗng','Đầu ở trái · thêm cuối',true],['lớp',layers(),'Khoảng cách tính từ A',true]],
      scene:{discovered:labels.filter((_,index)=>visited[index]),processed:processed.map(index=>labels[index]),active:u===null?null:labels[u],neighbor:v===null?null:labels[v],
        queue:queueNames,distance:distanceByName,order:order.map(index=>labels[index]),treeEdges:treeEdges.map(([from,to])=>[labels[from],labels[to]]),edge:edge?edge.map(index=>labels[index]):null,phase,condition,done}});
  };

  emit('Thiết lập số đỉnh và điểm bắt đầu','Đồ thị có sáu đỉnh; start = 0 là A.','n = 6 · start = A',line.size,{phase:'setup-size'});
  emit('Gắn nhãn cho các đỉnh','Mảng labels đổi chỉ số 0–5 thành tên A–F để kết quả dễ đọc.','0 → A · … · 5 → F',line.labels,{phase:'setup-labels'});
  emit('Nạp danh sách kề','Mỗi hàng liệt kê các đỉnh nối trực tiếp; dữ liệu này cũng tạo các cạnh trên hình.','A: B,C · B: A,D,E · C: A,E,F · D: B · E: B,C,F · F: C,E',line.adjacency,{phase:'setup-graph'});
  emit('Tạo queue rỗng','Queue FIFO sẽ lấy ở đầu và thêm đỉnh mới vào cuối.','queue rỗng',line.queue,{phase:'setup-queue'});
  emit('Đặt mọi đỉnh là chưa thăm','visited ban đầu là false cho cả sáu đỉnh.','visited = false × 6',line.visited,{phase:'setup-visited'});
  emit('Đặt khoảng cách ban đầu là −1','−1 nghĩa là BFS chưa phát hiện được đường đi từ A tới đỉnh đó.','distance = [−1, −1, −1, −1, −1, −1]',line.distance,{phase:'setup-distance'});
  visited[0]=true;distance[0]=0;queue.push(0);
  emit('Đánh dấu A ở lớp 0 và thêm vào queue','Đánh dấu trước khi enqueue để một đỉnh không thể bị đưa vào queue nhiều lần.','visited[A] · distance[A] = 0 · push(A)',line.initializeStart,{phase:'initialize-start'});

  while(true){
    const hasWork=queue.length>0;
    emit(hasWork?'Queue còn đỉnh chờ':'Queue rỗng · điều kiện while sai',hasWork?`!q.empty() đúng; ${labels[queue[0]]} đang ở đầu hàng.`:'!q.empty() sai nên BFS kết thúc sau khi đã xử lý hết các đỉnh tới được.',hasWork?'!q.empty() → true':'!q.empty() → false',line.queueCheck,{phase:hasWork?'while-enter':'while-exit',condition:hasWork});
    if(!hasWork)break;
    const u=queue.shift();
    emit(`Lấy ${labels[u]} khỏi đầu queue`,`u nhận q.front() = ${labels[u]}, sau đó q.pop() bỏ đúng đỉnh đầu.`,`dequeue ${labels[u]}`,line.dequeue,{u,phase:'dequeue'});
    order.push(u);
    emit(`In ${labels[u]} theo thứ tự BFS`,`Đỉnh được xử lý khi rời queue nên stdout ghi ${labels[u]} ở đúng thứ tự FIFO.`,`stdout: ${order.map(index=>labels[index]).join(' → ')}`,line.printVertex,{u,phase:'stdout'});
    for(const v of adjacency[u]){
      emit(`Đọc láng giềng ${labels[v]}`,`Vì ${labels[u]} kề ${labels[v]}, vòng for lấy ${labels[v]} để kiểm tra tiếp theo.`,`${labels[u]} → ${labels[v]}`,line.neighborRead,{u,v,edge:[u,v],phase:'neighbor-read'});
      const isNew=!visited[v];
      emit(isNew?`${labels[v]} chưa được phát hiện`:`Bỏ qua ${labels[v]} · đã phát hiện`,isNew?`visited[${labels[v]}] là false nên được vào nhánh if.`:`visited[${labels[v]}] là true; bỏ qua để không enqueue trùng.`,`${labels[v]} chưa thăm → ${isNew?'vào nhánh':'bỏ qua'}`,line.visitedCheck,{u,v,edge:[u,v],phase:'visited-check',condition:isNew});
      if(!isNew)continue;
      visited[v]=true;distance[v]=distance[u]+1;queue.push(v);treeEdges.push([u,v]);
      emit(`Xếp ${labels[v]} vào lớp ${distance[v]}`,`Đánh dấu ${labels[v]}, đặt distance = distance[${labels[u]}] + 1 = ${distance[v]}, rồi thêm vào cuối queue.`,`visited · distance = ${distance[v]} · push(${labels[v]})`,line.discover,{u,v,edge:[u,v],phase:'discover'});
    }
    processed.push(u);
    emit(`Đã xét hết láng giềng của ${labels[u]}`,`Mọi đỉnh trong graph[${labels[u]}] đã được kiểm tra; ${labels[u]} rời trạng thái đang mở rộng.`,`hoàn tất lớp ${distance[u]} · ${labels[u]}`,line.finishNeighbors,{phase:'finish-neighbors'});
  }
  emit('Xuống dòng kết quả','cout << \'\\n\' hoàn tất dòng BFS vừa in.','stdout hoàn chỉnh',line.newline,{phase:'newline'});
  emit('Kết thúc chương trình','return 0 kết thúc main; thứ tự BFS là A → B → C → D → E → F.','return 0 · BFS hoàn tất',line.return,{phase:'done',done:true});
  return frames;
};

registerConcept({id:'find-number-max',title:'Tìm số lớn nhất',chapter:'loops',summary:'Duy trì một giá trị lớn nhất; mỗi lượt so sánh số kế tiếp rồi cập nhật khi cần.',caption:'Dãy số → mốc lớn nhất',code:['int best = a[0];','for (int i = 1; i < n; ++i)','    if (a[i] > best) best = a[i];'],lanes:[lane('DÃY',[2,9,4,7].map((v,i)=>card(`a${i}`,v,`a[${i}]`))),lane('MỐC',['best = 2'])],frames:[
f('Khởi tạo best','Lấy phần tử đầu tiên làm mốc tạm thời.','best = a[0] = 2',0,[['best',2,'Giá trị lớn nhất tạm',true]],null,['a0'],[],[], 'Mốc ban đầu là 2.'),
f('So sánh 9 với best','9 lớn hơn 2 nên best được cập nhật thành 9.','9 > 2 → best = 9',2,[['i',1,'Chỉ số hiện tại',true],['best',9,'Đã cập nhật',true]],null,['a1'],['a0'],[], 'Giữ lại giá trị lớn nhất đã gặp.'),
f('So sánh 4 rồi 7','Cả 4 và 7 đều nhỏ hơn 9; mốc best không đổi.','4 < 9 · 7 < 9',2,[['best',9,'Không đổi',false],['đã xét',4,'Hai ô còn lại',true]],null,['a2','a3'],['a0','a1'],[], 'Kết quả cuối cùng là 9.') ]});

registerConcept({id:'function-parameters',title:'Hàm và tham số',chapter:'recursion',summary:'Đối số được truyền vào tham số khi gọi hàm; hàm xử lý rồi trả giá trị về nơi gọi.',caption:'Lời gọi → tham số → giá trị trả về',code:['int square(int x) {','    return x * x;','}','int answer = square(4);'],lanes:[lane('NƠI GỌI',[card('call','square(4)','đối số = 4')]),lane('KHUNG HÀM',[card('param','x = —','tham số'),card('return','chờ','giá trị trả về')])],frames:[
f('Gọi square(4)','Chương trình truyền đối số 4 vào hàm square.','square(4)',3,[['đối số',4,'Giá trị truyền vào',true]],null,['call'],[],[], 'Đối số là giá trị cụ thể tại nơi gọi.'),
f('Gán vào tham số x','Khi vào hàm, tham số x nhận bản sao giá trị 4.','x = 4',0,[['x',4,'Tham số trong hàm',true]], [lane('NƠI GỌI',[card('call','square(4)','đối số = 4')]),lane('KHUNG HÀM',[card('param','x = 4','tham số'),card('return','chờ','giá trị trả về')])],['param'],['call']),
f('Tính và trả về','Hàm nhân x với chính nó rồi trả 16 về nơi gọi.','return 16',1,[['answer',16,'Nhận giá trị trả về',true]], [lane('NƠI GỌI',[card('call','answer = 16','đã nhận kết quả')]),lane('KHUNG HÀM',[card('param','x = 4','khung kết thúc'),card('return','16','đã trả về')])],['return'],['param','call'],'', 'Tham số cục bộ kết thúc khi hàm trả về.') ]});

registerConcept({id:'fibonacci',title:'Dãy Fibonacci',chapter:'recursion',summary:'Mỗi số Fibonacci được tính từ hai lời gọi nhỏ hơn; các lời gọi trả kết quả ngược lên cây.',caption:'Cây lời gọi → kết quả quay về',level:'TRUNG CẤP',code:['#include <iostream>','using namespace std;','long long fib(int n) {','    if (n <= 1) {','        return n;','    }','    long long left = fib(n - 1);','    long long right = fib(n - 2);','    return left + right;','}','int main() {','    int input = 4;','    cout << fib(input) << \'\\n\';','    return 0;','}'],lanes:[lane('LỜI GỌI',[card('n4','fib(4)','đang tính')]),lane('ĐIỂM DỪNG',[card('n1','fib(1) = 1'),card('n0','fib(0) = 0')]),lane('KẾT QUẢ',[card('res','chờ','fib(4)')])],frames:[
f('Mở rộng fib(4)','Vì 4 > 1, cần tính fib(3) + fib(2).','fib(4) = fib(3) + fib(2)',2,[['n',4,'Lời gọi hiện tại',true],['return','chờ','Hai nhánh con']],null,['n4'],[],[], 'Mỗi nhánh giảm n nên cuối cùng chạm n = 0 hoặc 1.'),
f('Chạm các điều kiện dừng','fib(1) trả 1 và fib(0) trả 0; không gọi tiếp.','fib(1)=1 · fib(0)=0',1,[['fib(1)',1,'Điểm dừng',true],['fib(0)',0,'Điểm dừng',true]],null,['n1','n0'],[],[], 'Các giá trị nhỏ nhất bắt đầu phép cộng khi quay về.'),
f('Trả kết quả lên cây','fib(2)=1, fib(3)=2; cuối cùng fib(4)=3.','2 + 1 = 3',2,[['fib(3)',2,'Đã tính',true],['fib(2)',1,'Đã tính',true],['fib(4)',3,'Kết quả',true]], [lane('LỜI GỌI',[card('n4','fib(4)','hoàn tất')]),lane('NHÁNH',[card('n3','fib(3) = 2'),card('n2','fib(2) = 1')]),lane('KẾT QUẢ',[card('res','3','fib(4)')])],['res'],['n1','n0','n4'],'', 'Minh họa n = 4; đệ quy ngây thơ tính lặp lại một số nhánh.') ]});

registerConcept({id:'gcd-euclid',title:'Ước chung lớn nhất',chapter:'recursion',summary:'Thuật toán Euclid thay (a, b) bằng (b, a % b) cho tới khi b bằng 0.',caption:'Cặp số → phép chia dư',code:['int gcd(int a, int b) {','    if (b == 0) return a;','    return gcd(b, a % b);','}'],lanes:[lane('CẶP HIỆN TẠI',[card('a','48','a'),card('b','18','b')]),lane('PHẦN DƯ',[card('r','—','a % b')])],frames:[
f('Bắt đầu với (48,18)','b chưa bằng 0 nên tính phần dư 48 % 18.','gcd(48,18)',0,[['a',48,'Số thứ nhất',true],['b',18,'Số thứ hai',true]],null,['a','b']),
f('Lặp với (18,12)','48 chia 18 dư 12; cặp mới là (18,12).','48 % 18 = 12',2,[['a',18,'Nhận b cũ',true],['b',12,'Nhận phần dư',true]], [lane('CẶP HIỆN TẠI',[card('a','18','a'),card('b','12','b')]),lane('PHÉP CHIA',[card('r','48 % 18 = 12','phần dư')])],['r']),
f('Dừng khi phần dư bằng 0','Chuỗi cặp là (48,18) → (18,12) → (12,6) → (6,0). Trả về 6.','gcd = 6',1,[['a',6,'Ước chung lớn nhất',true],['b',0,'Điều kiện dừng',true]], [lane('CẶP CUỐI',[card('a','6','a'),card('b','0','b')]),lane('KẾT QUẢ',[card('r','6','gcd')])],['r'],['a','b'],'', 'Mỗi phép lặp giữ nguyên ước chung của cặp số.') ]});

const backtrackingCppCode = ["#include <iostream>","#include <vector>","using namespace std;","vector<int> path;","const vector<int> choices{3, 1};","bool complete(int k) { return k == 2; }","bool valid(int x) { return path.empty() || x > path.back(); }","void save() { for (int x : path) cout << x; cout << '\\n'; }","bool search(int k) {","    if (complete(k)) {","        save();","        return true;","    }","    for (int x : choices) {","        if (valid(x)) {","            path.push_back(x);","            if (search(k + 1)) {","                return true;","            }","            path.pop_back();","        }","    }","    return false;","}","int main() {","    search(0);","    return 0;","}"];
function buildBacktrackingFrames() {
  const frames = [];
  const emit = (label, detail, line, k, branch, x, valid, path, active, warning = []) => {
    const pathText = path.length ? '[' + path.join(', ') + ']' : '[]';
    const branchText = branch ?? '—';
    const xText = x === null ? '—' : String(x);
    const validText = valid === null ? '—' : String(valid);
    const output = path.length === 2 ? '13' : 'chưa in';
    const lanes = [
      lane('CÂY LỰA CHỌN', [card('root','search(0)'),card('a','3 · ngõ cụt'),card('b','1 → 3'),card('dead','return false'),card('deeper','search(2)')]),
      lane('ĐƯỜNG ĐI', [card('path',pathText,'path hiện tại')])
    ];
    frames.push(f(label,detail,branchText + ' · path = ' + pathText,line,
      [['k',k,'Độ sâu',true],['x',xText,'Lựa chọn đang xét',x !== null],['điều kiện',validText,'complete / valid',valid !== null],['stdout',output,'Nghiệm đã in',output === '13']],
      lanes,active ? [active] : [],path.includes(1)?['root','b']:['root'],warning,'',
      {runtime:{path:[...path],output:output==='13'?['13']:[]}}));
  };
  emit('Kiểm tra điều kiện hoàn tất','search(0) nhận k = 0; k == 2 sai nên chưa gọi save().',9,0,'complete(0) = false',null,null,[],'root');
  emit('Thử lựa chọn 3','path rỗng nên valid(3) đúng; đây là nhánh A sẽ đi vào ngõ cụt.',14,0,'valid(3) = true',3,true,[],'root');
  emit('Thêm 3 vào path','path.push_back(3) ghi lựa chọn A trước khi gọi search(1).',15,0,'push 3',3,true,[3],'a');
  emit('Gọi search(1)','Lời gọi con nhận k = 1 và giữ path [3].',16,1,'search(1)',null,null,[3],'a');
  emit('Kiểm tra điều kiện hoàn tất','k = 1 chưa bằng 2; nhánh ngõ cụt không chạy save().',9,1,'complete(1) = false',null,null,[3],'a');
  emit('Thử lại lựa chọn 3','3 không lớn hơn phần tử cuối 3 nên valid(3) sai.',14,1,'valid(3) = false',3,false,[3],'dead',['path']);
  emit('Thử lựa chọn 1','1 cũng không lớn hơn 3; thân if bị bỏ qua.',14,1,'valid(1) = false',1,false,[3],'dead',['path']);
  emit('Trả false khỏi ngõ cụt','Không còn lựa chọn hợp lệ; search(1) trả false về lời gọi cha.',22,1,'return false',null,false,[3],'dead',['path']);
  emit('Gỡ lựa chọn 3','Lời gọi con trả false nên path.pop_back() khôi phục path rỗng.',19,0,'pop 3',null,null,[],'root',['a']);
  emit('Thử nhánh B với 1','Sau khi gỡ 3, valid(1) đúng và vòng for tiếp tục nhánh kế.',14,0,'valid(1) = true',1,true,[],'b');
  emit('Thêm 1 vào path','path.push_back(1) bắt đầu nhánh B.',15,0,'push 1',1,true,[1],'b');
  emit('Gọi search(1)','Nhánh B đi sâu với path [1].',16,1,'search(1)',null,null,[1],'b');
  emit('Kiểm tra điều kiện hoàn tất','k = 1 nên còn cần thêm một lựa chọn.',9,1,'complete(1) = false',null,null,[1],'b');
  emit('Thử lựa chọn 3','3 lớn hơn 1 nên valid(3) đúng.',14,1,'valid(3) = true',3,true,[1],'deeper');
  emit('Thêm 3 vào path','path.push_back(3) tạo đường đi [1, 3].',15,1,'push 3',3,true,[1,3],'deeper');
  emit('Gọi search(2)','Lời gọi sâu nhất nhận k = 2.',16,2,'search(2)',null,null,[1,3],'deeper');
  emit('Đủ điều kiện hoàn tất','k == 2 đúng nên chạy nhánh lưu nghiệm.',9,2,'complete(2) = true',null,true,[1,3],'deeper');
  emit('Lưu nghiệm','save() in path [1, 3] ra stdout.',10,2,'save() → 13',null,null,[1,3],'deeper');
  emit('Trả true từ lời gọi sâu','search(2) trả true sau khi đã lưu nghiệm.',11,2,'return true',null,null,[1,3],'deeper');
  emit('Nhận kết quả đệ quy','search(1) nhận true nên điều kiện if đúng.',16,1,'search(...) = true',null,true,[1,3],'b');
  emit('Trả true qua nhánh B','Lời gọi ở k = 1 trả true về search(0).',17,1,'return true',null,null,[1,3],'root');
  emit('Kết thúc chương trình','main kết thúc với return 0; stdout chứa nghiệm 13.',26,0,'return 0',null,null,[1,3],null);
  return frames;
}

registerConcept({id:'backtracking-basics',title:'Quay lui cơ bản',chapter:'recursion',summary:'Thử lựa chọn theo thứ tự; nếu nhánh không hoàn tất thì gỡ lại, rồi lưu nghiệm khi đủ độ sâu.',caption:'Thử → đi sâu → gỡ nhánh sai',level:'TRUNG CẤP',code:backtrackingCppCode,lanes:[lane('CÂY LỰA CHỌN',[card('root','bắt đầu'),card('a','nhánh A'),card('b','nhánh B')]),lane('ĐƯỜNG ĐI',[card('path','[]','path hiện tại')])],frames:buildBacktrackingFrames()});
registerConcept({id:'pointer-deref',title:'Con trỏ và toán tử *',chapter:'pointers',summary:'Toán tử * truy cập giá trị tại địa chỉ mà con trỏ đang giữ.',caption:'Địa chỉ p → giá trị *p',code:['int score = 72;','int* p = &score;','cout << *p;','*p = 80;'],lanes:[lane('Ô NHỚ',[card('score','72','score · 0x100')]),lane('CON TRỎ',[card('p','0x100','p giữ địa chỉ')]),lane('DEREFERENCE',[card('deref','72','*p đọc giá trị')])],frames:[
f('Lưu địa chỉ vào p','&score lấy địa chỉ ô score; p giữ 0x100.','p = &score',1,[['p','0x100','Địa chỉ',true]],null,['p']),
f('Đọc qua *p','p trỏ tới score nên *p đọc được 72.','*p → 72',2,[['p','0x100','Địa chỉ',false],['*p',72,'Giá trị tại địa chỉ',true]],null,['deref'],['p']),
f('Ghi qua *p','Gán *p = 80 cập nhật chính ô score; không tạo biến score mới.','score = 80',3,[['score',80,'Ô nhớ đã đổi',true],['*p',80,'Cùng một giá trị',true]], [lane('Ô NHỚ',[card('score','80','score · 0x100')]),lane('CON TRỎ',[card('p','0x100','p không đổi')]),lane('DEREFERENCE',[card('deref','80','*p')])],['score','deref'],['p'],'', 'Con trỏ và biến gốc cùng nhìn vào một ô nhớ.') ]});

registerConcept({id:'reference-function',title:'Tham chiếu trong hàm',chapter:'pointers',summary:'Tham số T& là bí danh của biến gọi hàm nên gán trong hàm đổi trực tiếp biến gốc.',caption:'Tham số tham chiếu ↔ biến gốc',code:['void addOne(int& value) {','    ++value;','}','int score = 5;','addOne(score);'],lanes:[lane('NƠI GỌI',[card('origin','score = 5','biến gốc')]),lane('HÀM',[card('ref','value','bí danh của score')])],frames:[
f('Truyền score vào hàm','Đối số score gắn với tham số tham chiếu value.','addOne(score)',4,[['score',5,'Trước khi gọi',true]],null,['origin','ref']),
f('Tham chiếu cùng ô nhớ','value không phải bản sao; nó là tên khác của score trong thân hàm.','value ↔ score',0,[['value',5,'Cùng ô nhớ',true]],null,['ref','origin']),
f('Tăng giá trị qua bí danh','++value làm score đổi từ 5 thành 6.','score = 6',1,[['score',6,'Đã thay đổi tại nơi gọi',true]], [lane('NƠI GỌI',[card('origin','score = 6','biến gốc')]),lane('HÀM',[card('ref','value = 6','bí danh')])],['origin','ref'],[],[],'Tham chiếu phải được gắn với một biến hợp lệ khi khởi tạo.') ]});

registerConcept({id:'pointer-swap',title:'Hoán đổi bằng con trỏ',chapter:'pointers',summary:'Hàm nhận địa chỉ hai biến; phép đổi qua *a và *b cập nhật các biến gốc.',caption:'Hai địa chỉ → ba bước swap',code:['void swap(int* a, int* b) {','    int temp = *a;','    *a = *b;','    *b = temp;','}','swap(&x, &y);'],lanes:[lane('Ô NHỚ',[card('x','3','x'),card('y','8','y')]),lane('TEMP',[card('temp','—','giá trị tạm')])],frames:[
f('Truyền hai địa chỉ','a trỏ tới x và b trỏ tới y.','swap(&x, &y)',5,[['a','&x','Địa chỉ x',true],['b','&y','Địa chỉ y',true]],null,['x','y']),
f('Giữ x trong temp','Sao chép *a (giá trị 3) vào temp trước khi ghi đè x.','temp = *a = 3',1,[['temp',3,'Giữ giá trị cũ của x',true]], [lane('Ô NHỚ',[card('x','3','x'),card('y','8','y')]),lane('TEMP',[card('temp','3','giá trị tạm')])],['temp'],['x','y']),
f('Ghi y vào x rồi temp vào y','Hai ô gốc đổi giá trị; con trỏ vẫn giữ nguyên địa chỉ của chúng.','x = 8 · y = 3',3,[['x',8,'Đã đổi',true],['y',3,'Đã đổi',true]], [lane('Ô NHỚ',[card('x','8','x'),card('y','3','y')]),lane('TEMP',[card('temp','3','đã dùng')])],['x','y'],[],[],'temp ngăn mất giá trị cũ khi phép gán ghi đè ô nhớ.') ]});

registerConcept({id:'dynamic-array',title:'Cấp phát mảng động',chapter:'pointers',summary:'new[] xin vùng nhớ theo kích thước lúc chạy; delete[] giải phóng đúng vùng đó.',caption:'Heap: cấp phát → dùng → giải phóng',level:'TRUNG CẤP',code:['int n = 3;','int* a = new int[n];','a[0] = 4; a[1] = 7; a[2] = 2;','delete[] a;','a = nullptr;'],lanes:[lane('STACK',[card('n','3','n'),card('a','nullptr','con trỏ')]),lane('HEAP',[card('block','chưa cấp phát','3 ô int')])],frames:[
f('Xin vùng nhớ trên heap','new int[n] tạo ba ô int liên tiếp; địa chỉ đầu được gán cho a.','a = new int[3]',1,[['n',3,'Kích thước',true],['a','0x300','Địa chỉ đầu vùng',true]], [lane('STACK',[card('n','3','n'),card('a','0x300','con trỏ a')]),lane('HEAP',[card('block','[ · ][ · ][ · ]','3 ô int đã cấp')])],['block','a']),
f('Ghi và đọc phần tử','Chỉ số 0, 1, 2 nằm trong vùng ba phần tử vừa cấp.','a[0..2] = 4,7,2',2,[['size',3,'Ô hợp lệ: 0 đến 2',true]], [lane('STACK',[card('a','0x300','con trỏ a')]),lane('HEAP',[card('block','[4][7][2]','3 ô đã dùng')])],['block'],['a']),
f('Giải phóng và xóa địa chỉ','delete[] trả vùng nhớ cho hệ thống; gán nullptr để a không còn giữ địa chỉ cũ.','delete[] a; a = nullptr',3,[['a','nullptr','Không còn trỏ vùng đã giải phóng',true]], [lane('STACK',[card('a','nullptr','an toàn hơn khi kiểm tra')]),lane('HEAP',[card('block','đã giải phóng','không được truy cập')])],['a'],[],['block'],'Dùng delete[] tương ứng với new[]; không dereference sau khi giải phóng.') ]});

registerConcept({id:'memory-lifetime',title:'Vòng đời vùng nhớ',chapter:'pointers',summary:'Biến cục bộ hết vòng đời khi rời khối; vùng new còn tồn tại tới khi delete.',caption:'Stack scope và heap lifetime',level:'TRUNG CẤP',code:['int* makeValue() {','    int local = 5;','    return &local; // sai','}','int* p = new int(5);','delete p;'],lanes:[lane('KHỐI HÀM',[card('local','5','biến cục bộ')]),lane('CON TRỎ',[card('p','địa chỉ','đích được trỏ')])],frames:[
f('Tạo biến local','local được lưu trong stack frame của hàm hiện tại.','local sống trong hàm',1,[['local',5,'Stack · còn hiệu lực',true]],null,['local']),
f('Rời hàm làm local hết hạn','Trả địa chỉ local ra ngoài tạo dangling pointer; ô nhớ không còn thuộc thời gian sống của biến.','địa chỉ local không hợp lệ',2,[['p','dangling','Không được dereference',true]], [lane('KHỐI HÀM',[card('local','đã hết vòng đời','stack frame bị lấy đi')]),lane('CON TRỎ',[card('p','địa chỉ cũ','không hợp lệ')])],['p'],[],['local'],'Không trả về địa chỉ của biến cục bộ.'),
f('Heap cần được giải phóng','new tạo vùng sống độc lập với khối hiện tại; delete kết thúc vòng đời vùng heap.','new → dùng → delete',5,[['heap','được cấp → giải phóng','Vòng đời tường minh',true]], [lane('HEAP',[card('block','new int(5) → delete','vùng nhớ được thu hồi')]),lane('QUY TẮC',[card('rule','một lần cấp · một lần giải phóng','tránh leak/dangling')])],['rule'],['block'],'', 'RAII và smart pointer trong C++ hiện đại giúp quản lý vòng đời an toàn hơn.') ]});
lessonDetails['memory-lifetime'].code=['int* makeValue() {','    int local = 5;','    return &local; // sai: địa chỉ biến stack sẽ hết hạn','}','int main() {','    int* p = new int(5);','    delete p;','    return 0;','}'];
lessonDetails['memory-lifetime'].concept.frames[2][3]=6;

const doublyLinkedListCode = ["#include <iostream>","using namespace std;","struct Node { int value; Node* prev = nullptr; Node* next = nullptr; };","int main() {","    Node before{3}, after{8}, inserted{6};","    Node* current = &before; Node* node = &inserted;","    current->next = &after; after.prev = current;","    node->prev = current;","    node->next = current->next;","    current->next->prev = node;","    current->next = node;","    cout << current->next->value << '\\n';","    return 0;","}"];
function buildDoublyLinkedListFrames() {
  const make = (label, detail, line, phase, nodePrev, nodeNext, afterPrev, active = [], confirmed = []) => {
    const lanes = [lane('DANH SÁCH', [card('a','3','trước'),card('b','6','node mới'),card('c','8','sau')])];
    return f(label,detail,'node->prev = ' + nodePrev + ' · node->next = ' + nodeNext,line,
      [['node.prev',nodePrev,'Con trỏ về trước',true],['node.next',nodeNext,'Con trỏ về sau',true],['prev(8)',afterPrev,'Con trỏ của node 8',afterPrev === '6']],
      lanes,active,confirmed,[], '', {listPhase:phase, nodePrev,nodeNext,afterPrev});
  };
  return [
    make('Danh sách ban đầu','3 nối hai chiều với 8; node 6 đang tách rời. Dòng kế tiếp bắt đầu nối node mới.',7,'baseline','nullptr','nullptr','3',[],['a','c']),
    make('Gán node->prev','node->prev = current nối node 6 về trước tới node 3.',7,'node-prev','3','nullptr','3',['b'],['a','c']),
    make('Gán node->next','node->next = current->next lưu node 8 làm nút kế tiếp của 6.',8,'node-next','3','8','3',['b'],['a','c']),
    make('Cập nhật prev của node 8','current->next->prev = node đổi prev(8) từ 3 sang 6; next(3) chưa đổi.',9,'after-prev','3','8','6',['b','c'],['a']),
    make('Nối next của node 3','current->next = node hoàn tất 3 ⇄ 6 ⇄ 8.',10,'complete','3','8','6',['a','b','c'],['a','b','c']),
    make('Đọc node kế tiếp','current->next->value đọc giá trị 6 và in ra stdout.',11,'complete','3','8','6',['a','b','c'],['a','b','c']),
    make('Kết thúc chương trình','return 0 kết thúc main sau khi đã in 6.',12,'complete','3','8','6',[],['a','b','c'])
  ];
}
registerConcept({id:'doubly-linked-list',title:'Danh sách liên kết đôi',chapter:'structures',summary:'Khi chèn node, cập nhật prev/next của node mới và hai node bên cạnh để giữ liên kết hai chiều.',caption:'prev ↔ data ↔ next',code:doublyLinkedListCode,lanes:[lane('TRƯỚC',[card('a','3','prev')]),lane('NODE MỚI',[card('b','6','prev / data / next')]),lane('SAU',[card('c','8','next')])],frames:buildDoublyLinkedListFrames()});
const bstSearchCode = ["#include <iostream>","using namespace std;","struct Node { int value; Node* left = nullptr; Node* right = nullptr; };","int main() {","    Node root{8}, n3{3}, n10{10}, n1{1}, n6{6};","    root.left=&n3; root.right=&n10; n3.left=&n1; n3.right=&n6;","    Node* rootPtr = &root; int target = 6;","    Node* cur = rootPtr;","    while (cur && cur->value != target) {","        if (target < cur->value) {","            cur = cur->left;","        } else {","            cur = cur->right;","        }","    }","    cout << (cur ? cur->value : -1) << '\\n';","    return 0;","}"];
function buildBSTSearchFrames() {
  const frames = [];
  const nodes = [card('n8','8','gốc'),card('n3','3','trái'),card('n10','10','phải'),card('n1','1','trái của 3'),card('n6','6','phải của 3')];
  const emit = (label, detail, line, cur, condition, active, confirmed = []) => {
    const lanes = [lane('CÂY',nodes),lane('ĐƯỜNG TÌM',[card('target','6','giá trị cần tìm')])];
    frames.push(f(label,detail,condition,line,
      [['cur',cur,'Nút đang xét',true],['target',6,'Mục tiêu',false],['điều kiện',condition,'Luồng điều khiển',true]],
      lanes,active?[active]:[],confirmed,[],''));
  };
  emit('Khởi tạo cur','cur bắt đầu tại root, có giá trị 8.',7,'8','cur = root','n8');
  emit('Kiểm tra while tại 8','cur khác nullptr và 8 khác target 6; vòng lặp tiếp tục.',8,'8','true','n8');
  emit('So sánh target với 8','6 < 8 là đúng; chọn nhánh trái.',9,'8','6 < 8 → true','n8');
  emit('Đi sang con trái','cur = cur->left chuyển từ 8 tới 3.',10,'3','cur = left','n3',['n8']);
  emit('Kiểm tra while tại 3','cur khác nullptr và 3 khác 6; vòng lặp tiếp tục.',8,'3','true','n3',['n8']);
  emit('So sánh target với 3','6 < 3 là sai; không chạy phép gán cur->left.',9,'3','6 < 3 → false','n3',['n8']);
  emit('Chọn nhánh else','Vì điều kiện sai, nhánh else sẽ cập nhật cur sang phải.',11,'3','else','n3',['n8']);
  emit('Đi sang con phải','cur = cur->right chuyển từ 3 tới nút 6.',12,'6','cur = right','n6',['n8','n3']);
  emit('Kiểm tra while tại 6','cur khác nullptr nhưng giá trị đã bằng target; điều kiện while sai.',8,'6','false','n6',['n8','n3']);
  emit('In giá trị tìm thấy','cout đọc cur->value và in 6 ra stdout.',15,'6','stdout = 6','n6',['n8','n3','n6']);
  emit('Kết thúc chương trình','return 0 kết thúc main sau khi tìm được 6.',16,'nullptr','return 0',null,['n8','n3','n6']);
  return frames;
}
registerConcept({id:'bst-search',title:'Cây tìm kiếm nhị phân',chapter:'structures',summary:'Mỗi vòng kiểm tra cur; so sánh target với nút rồi đi đúng một nhánh của BST.',caption:'So sánh tại nút → rẽ trái / phải',code:bstSearchCode,lanes:[lane('CÂY',[card('n8','8','gốc'),card('n3','3','trái'),card('n10','10','phải'),card('n1','1','trái của 3'),card('n6','6','phải của 3')]),lane('ĐƯỜNG TÌM',[card('target','6','giá trị cần tìm')])],frames:buildBSTSearchFrames()});
registerConcept({id:'heap-priority',title:'Heap và hàng đợi ưu tiên',chapter:'structures',summary:'Max-heap giữ cha không nhỏ hơn con; lấy phần tử lớn nhất ở gốc rồi vun lại heap.',caption:'Mảng heap ↔ cây cha-con',code:['priority_queue<int> pq;','pq.push(4); pq.push(9); pq.push(6);','int top = pq.top();','pq.pop();'],lanes:[lane('HEAP',[card('root','9','top'),card('left','4','con trái'),card('right','6','con phải')]),lane('MẢNG',[card('arr','[9, 4, 6]','lưu theo thứ tự level-order')])],frames:[
f('Đưa 4, 9, 6 vào heap','Sau khi vun, nút gốc chứa 9; mọi cha đều ≥ các con.','top = 9',1,[['top',9,'Phần tử lớn nhất',true]],null,['root']),
f('Lấy top','pq.top() chỉ đọc gốc, chưa xóa phần tử khỏi heap.','top() → 9',2,[['top',9,'Đọc gốc',true],['size',3,'Chưa giảm',false]],null,['root']),
f('pop và vun lại','Xóa gốc, đưa phần tử cuối lên rồi vun xuống để khôi phục thứ tự heap.','heap = [6, 4]',3,[['top',6,'Gốc mới',true],['size',2,'Còn hai phần tử',false]], [lane('HEAP',[card('root','6','top mới'),card('left','4','con')]),lane('MẢNG',[card('arr','[6, 4]','heap đã khôi phục')])],['root'],['left'],'', 'push và pop có độ phức tạp O(log n); top O(1).') ]});

registerConcept({id:'hash-table',title:'Bảng băm',chapter:'structures',summary:'Hàm băm ánh xạ khóa tới bucket; va chạm cần được xử lý thay vì ghi đè.',caption:'Khóa → hash → bucket',code:['int bucket = hash(key) % capacity;','table[bucket].push_back(key);','// tìm trong bucket để xử lý va chạm'],lanes:[lane('KHÓA',[card('k1','12','hash(12)'),card('k2','22','hash(22)')]),lane('BUCKET 2',[card('b2','12','đang chứa')])],frames:[
f('Tính bucket cho khóa 12','Ví dụ capacity = 10, hash(k) % 10 cho bucket 2.','12 → bucket 2',0,[['key',12,'Khóa cần lưu',true],['bucket',2,'Vị trí băm',true]],null,['k1']),
f('Khóa 22 cũng vào bucket 2','Hai khóa khác nhau cùng bucket là va chạm; không thể ghi đè phần tử 12.','22 → bucket 2 · collision',0,[['key',22,'Khóa mới',true],['collision','có','Cùng bucket',true]], [lane('BUCKET 2',[card('b2','12 → 22','danh sách xử lý va chạm')])],['k2','b2'],[],['k2']),
f('Tìm trong bucket','Băm khóa để tìm bucket, rồi so sánh khóa bên trong bucket đó.','bucket → so khóa',2,[['lookup',22,'Tìm đúng khóa',true]], [lane('BUCKET 2',[card('b2','12 → 22','22 được tìm thấy')]),lane('KẾT QUẢ',[card('found','true','khóa có tồn tại')])],['found'],['b2'],'', 'Hiệu năng trung bình gần O(1), nhưng có thể xấu khi va chạm nhiều.') ]});

lessonDetails['hash-table'].code=lessonDetails['hash-table'].concept.code=[
  '#include <iostream>','#include <vector>','using namespace std;','int main() {','    const int capacity = 10;','    vector<vector<int>> table(capacity);','    int key = 12;','    int bucket = key % capacity;','    table[bucket].push_back(key);','    key = 22;','    bucket = key % capacity;','    table[bucket].push_back(key);','    bool found = false;','    for (int value : table[bucket]) {','        if (value == key) {','            found = true;','        }','    }','    cout << boolalpha << found << \'\\n\';','    return 0;','}'
];
lessonDetails['hash-table'].concept.frames=(()=>{
    const key12=card('k12','12','key = 12'),key22=card('k22','22','key = 22');
    const stored12=card('k12','12','đã lưu'),stored22=card('k22','22','đã lưu');
    const makeLanes=(keys=[],bucketValues=[],found=null,stdout=null)=>{
      const lanes=[lane('KHÓA',keys),lane('BUCKET 2',bucketValues)];
      if(found!==null)lanes.push(lane('KẾT QUẢ',[card('found',String(found),`found = ${found}`)]));
      if(stdout!==null)lanes.push(lane('STDOUT',[card('stdout',stdout,'cout') ]));
      return lanes;
    };
    const extra=(bucketIndex,hashFormula,hashMessage,done=false)=>({capacity:10,bucketIndex,hashFormula,hashMessage,done});
    const lanes0=makeLanes(),lanes12=makeLanes([key12]),lanes12Stored=makeLanes([key12],[stored12]);
    const lanes22=makeLanes([card('k12','12','đã thêm'),key22],[stored12]);
    const lanesCollision=makeLanes([card('k12','12','đã thêm'),key22],[stored12,stored22]);
    const lanesNotFound=makeLanes([card('k12','12','đã thêm'),key22],[stored12,stored22],false);
    const lanesFound=makeLanes([card('k12','12','đã thêm'),key22],[stored12,stored22],true);
    const lanesPrinted=makeLanes([card('k12','12','đã thêm'),key22],[stored12,stored22],true,'true');
    return [
      f('Vào hàm main','Chương trình bắt đầu từ main; bảng băm và khóa chưa được tạo.','main()',3,[['chương trình','đang chạy','Điểm vào',true]],lanes0,[],[],[],'',extra(null,'bucket = key % capacity','Bắt đầu chương trình.')),
      f('Đặt dung lượng bảng','capacity được cố định là 10; chỉ số bucket hợp lệ từ 0 đến 9.','capacity = 10',4,[['capacity',10,'Số bucket',true]],lanes0,[],[],[],'',extra(null,'bucket = key % capacity','Chuẩn bị mười vị trí lưu khóa.')),
      f('Tạo các bucket rỗng','vector<vector<int>> tạo mười danh sách; mỗi bucket ban đầu chưa có khóa.','table có 10 bucket rỗng',5,[['capacity',10,'Số bucket',false],['table','10 danh sách rỗng','Bảng vừa tạo',true]],lanes0,[],[],[],'',extra(null,'bucket = key % capacity','Chưa có khóa nào được thêm.')),
      f('Gán khóa đầu tiên','Biến key nhận giá trị 12 trước khi tính vị trí băm.','key = 12',6,[['key',12,'Khóa hiện tại',true]],lanes12,['k12'],[],[],'',extra(null,'bucket = key % capacity','Đang xử lý khóa 12.')),
      f('Tính bucket của 12','12 % 10 bằng 2 nên khóa 12 sẽ được đưa vào bucket 2.','12 % 10 = 2',7,[['key',12,'Khóa hiện tại',true],['bucket',2,'Vị trí băm',true]],lanes12,['k12'],[],[],'',extra(2,'12 % 10 = 2','Bucket 2 đang trống.')),
      f('Thêm 12 vào bucket 2','push_back lưu khóa 12 trong danh sách tại chỉ số 2.','bucket 2 = [12]',8,[['key',12,'Khóa đã lưu',false],['bucket',2,'Vị trí băm',false],['số khóa',1,'Trong bucket 2',true]],lanes12Stored,['b2'],['k12'],[],'',extra(2,'12 % 10 = 2','Đã thêm 12 vào bucket 2.')),
      f('Gán khóa tiếp theo','key đổi thành 22; khóa 12 vẫn được giữ trong bảng.','key = 22',9,[['key',22,'Khóa hiện tại',true],['bucket',2,'Giá trị cũ còn giữ',false]],lanes22,['k22'],['k12'],[],'',extra(2,'bucket = key % capacity','Bucket 2 hiện vẫn chứa 12.')),
      f('Tính bucket của 22','22 % 10 cũng bằng 2; vị trí này đã có khóa 12.','22 % 10 = 2',10,[['key',22,'Khóa hiện tại',true],['bucket',2,'Vị trí băm',true],['đã có',12,'Khóa trong bucket',false]],lanes22,['k22'],['k12'],[],'',extra(2,'22 % 10 = 2','Bucket 2 đã chứa 12.')),
      f('Thêm 22 và giữ khóa 12','Va chạm không làm ghi đè dữ liệu: push_back nối 22 sau 12 trong cùng bucket.','bucket 2 = [12, 22]',11,[['key',22,'Khóa đã lưu',false],['bucket',2,'Vị trí băm',false],['collision','có','Bucket đã có 12',true]],lanesCollision,['k22'],['k12','b2'],[],'',extra(2,'22 % 10 = 2','Va chạm: giữ 12 và thêm 22.')),
      f('Khởi tạo kết quả tìm kiếm','found bắt đầu là false trước khi duyệt danh sách ở bucket 2.','found = false',12,[['key',22,'Khóa cần tìm',false],['bucket',2,'Bucket cần duyệt',false],['found',false,'Chưa tìm thấy',true]],lanesNotFound,['found'],['k12','k22'],[],'',extra(2,'22 % 10 = 2','Bắt đầu duyệt các khóa trong bucket 2.')),
      f('Lấy phần tử đầu tiên','Lượt đầu của for lấy value = 12 từ danh sách bucket 2.','value = 12',13,[['key',22,'Khóa cần tìm',false],['value',12,'Phần tử đang xét',true],['found',false,'Chưa khớp',false]],lanesNotFound,['k12'],['k22'],[],'',extra(2,'22 % 10 = 2','Đang xét khóa đầu tiên trong bucket.')),
      f('So sánh 12 với 22','Điều kiện value == key sai; chương trình tiếp tục sang phần tử kế tiếp.','12 != 22 → tiếp tục',14,[['key',22,'Khóa cần tìm',false],['value',12,'Phần tử đang xét',true],['so sánh','sai','12 == 22',true],['found',false,'Chưa khớp',false]],lanesNotFound,['k12'],['k22'],[],'',extra(2,'12 == 22 · sai','Khóa 12 không khớp 22.')),
      f('Lấy phần tử kế tiếp','Vòng for chuyển sang value = 22 trong cùng danh sách liên kết.','value = 22',13,[['key',22,'Khóa cần tìm',false],['value',22,'Phần tử đang xét',true],['found',false,'Chưa cập nhật',false]],lanesNotFound,['k22'],['k12'],[],'',extra(2,'22 % 10 = 2','Tiếp tục trong bucket 2.')),
      f('So sánh 22 với 22','Điều kiện value == key đúng; chương trình đi vào thân if.','22 == 22 → đúng',14,[['key',22,'Khóa cần tìm',false],['value',22,'Phần tử đang xét',true],['so sánh','đúng','22 == 22',true],['found',false,'Chưa gán true',false]],lanesNotFound,['k22'],['k12'],[],'',extra(2,'22 == 22 · đúng','Đã xác nhận phần tử trùng khóa cần tìm.')),
      f('Đánh dấu tìm thấy','Thân if gán found = true sau khi hai giá trị khớp nhau.','found = true',15,[['key',22,'Khóa cần tìm',false],['value',22,'Đã khớp',false],['found',true,'Đã tìm thấy',true]],lanesFound,['found','k22'],['k12'],[],'',extra(2,'found = true','Khóa 22 đã được tìm thấy.')),
      f('Kết thúc vòng duyệt','Bucket không còn phần tử nào; thoát for với found vẫn là true.','Hết bucket · found = true',13,[['key',22,'Khóa cần tìm',false],['value',22,'Phần tử cuối',false],['found',true,'Kết quả giữ lại',true]],lanesFound,['found'],['k12','k22'],[],'',extra(2,'22 % 10 = 2','Đã duyệt hết bucket 2.')),
      f('In kết quả','cout in found dưới dạng chữ true/false nhờ boolalpha.','stdout = true',18,[['found',true,'Khóa tồn tại',false],['stdout','true','Đã in',true]],lanesPrinted,['stdout','found'],['k12','k22'],[],'',extra(2,'22 % 10 = 2','Kết quả tìm kiếm được in ra.')),
      f('Kết thúc chương trình','return 0 kết thúc main; kết quả true được giữ lại sau khi thoát.','return 0 · stdout = true',19,[['return',0,'Mã kết thúc',true],['stdout','true','Kết quả cuối',false]],lanesPrinted,['stdout'],['found','k12','k22'],[],'',extra(2,'22 % 10 = 2','Chương trình đã kết thúc.',true))
    ];
})();

registerConcept({id:'choose-structure',title:'Chọn cấu trúc phù hợp',chapter:'structures',summary:'Chọn cấu trúc dựa vào thao tác chính: truy cập theo chỉ số, FIFO, LIFO hay tra cứu khóa.',caption:'Nhu cầu thao tác → cấu trúc',code:['vector<int> values;','queue<int> waiting;','stack<int> history;','unordered_map<string,int> counts;'],lanes:[lane('YÊU CẦU',[card('idx','truy cập theo chỉ số'),card('fifo','vào trước · ra trước'),card('lifo','vào sau · ra trước'),card('key','tra theo khóa')]),lane('LỰA CHỌN',[card('vector','vector'),card('queue','queue'),card('stack','stack'),card('map','unordered_map')])],frames:[
f('Cần lấy phần tử theo chỉ số','vector lưu liên tiếp và hỗ trợ truy cập a[i] nhanh.','index → vector',0,[['thao tác','a[i]','Truy cập theo vị trí',true]],null,['idx','vector']),
f('Cần xử lý theo thứ tự chờ','queue phù hợp khi phần tử đến trước phải được xử lý trước.','FIFO → queue',1,[['thao tác','front / push','Hàng đợi',true]],null,['fifo','queue']),
f('Cần tra cứu theo khóa','unordered_map ánh xạ khóa sang giá trị; cân nhắc map nếu cần thứ tự khóa.','key → map',3,[['thao tác','find(key)','Tra cứu khóa',true]],null,['key','map'],['idx','fifo','lifo'],'', 'Không có cấu trúc tốt nhất cho mọi thao tác; cân nhắc chi phí cập nhật và bộ nhớ.') ]});

registerConcept({id:'merge-sort',title:'Merge Sort',chapter:'sorting',summary:'Chia mảng làm đôi tới đoạn đơn, rồi trộn hai đoạn đã có thứ tự.',caption:'Chia đôi → trộn có thứ tự',level:'TRUNG CẤP',code:['mergeSort(left, mid);','mergeSort(mid + 1, right);','merge(left, mid, right);'],lanes:[lane('BAN ĐẦU',[card('all','[5, 2, 8, 1]')]),lane('SAU CHIA',[card('l','[5,2]'),card('r','[8,1]')]),lane('SAU TRỘN',[card('out','chưa trộn')])],frames:[
f('Chia mảng thành nửa','Tách [5,2,8,1] thành [5,2] và [8,1], rồi tiếp tục chia.','n = 4 → 2 + 2',0,[['độ sâu',1,'Mảng đã chia',true]],null,['all']),
f('Chạm các đoạn một phần tử','Đoạn chỉ có một số đã tự có thứ tự.','[5] [2] [8] [1]',0,[['đoạn nhỏ','4','Mỗi đoạn có một phần tử',true]], [lane('ĐOẠN ĐƠN',[card('a','[5]'),card('b','[2]'),card('c','[8]'),card('d','[1]')]),lane('QUY TẮC',[card('rule','một phần tử = đã xếp')])],['a','b','c','d']),
f('Trộn hai dãy đã xếp','So sánh đầu mỗi nửa: lấy 2, rồi 5; nửa kia lấy 1, rồi 8.','[2,5] + [1,8] → [1,2,5,8]',2,[['kết quả','[1,2,5,8]','Mảng tăng dần',true]], [lane('NỬA TRÁI',[card('l','[2,5]','đã xếp')]),lane('NỬA PHẢI',[card('r','[1,8]','đã xếp')]),lane('KẾT QUẢ',[card('out','[1,2,5,8]','đã trộn')])],['out'],['l','r'],'', 'Độ phức tạp O(n log n); cần bộ nhớ phụ O(n).') ]});

registerConcept({id:'quick-sort',title:'Quick Sort',chapter:'sorting',summary:'Chọn pivot, phân hoạch phần nhỏ hơn sang trái và lớn hơn sang phải, rồi sắp xếp đệ quy.',caption:'Pivot → phân hoạch hai phía',level:'TRUNG CẤP',code:['int p = partition(a, left, right);','quickSort(a, left, p - 1);','quickSort(a, p + 1, right);'],lanes:[lane('MẢNG',[card('a','[5, 2, 8, 1, 6]')]),lane('PIVOT',[card('p','5','chốt')]),lane('PHÂN HOẠCH',[card('lo','< 5'),card('hi','> 5')])],frames:[
f('Chọn pivot = 5','Lấy 5 làm mốc; các số nhỏ hơn sẽ được đưa về phía trái.','pivot = 5',0,[['pivot',5,'Mốc phân hoạch',true]],null,['p']),
f('Phân hoạch quanh pivot','Các phần tử 2 và 1 sang trái; 8 và 6 sang phải.','[2,1] | 5 | [8,6]',0,[['trái','2, 1','< pivot',true],['phải','8, 6','> pivot',true]], [lane('TRÁI',[card('lo','[2,1]','< 5')]),lane('PIVOT',[card('p','5','vị trí chốt')]),lane('PHẢI',[card('hi','[8,6]','> 5')])],['lo','hi','p']),
f('Sắp xếp đệ quy hai đoạn','Đệ quy hai phía cho ra [1,2] và [6,8]; pivot nằm giữa.','[1, 2, 5, 6, 8]',2,[['kết quả','[1,2,5,6,8]','Thứ tự tăng dần',true]], [lane('MẢNG ĐÃ XẾP',[card('a','[1, 2, 5, 6, 8]')])],['a'],[],[],'Partition tại chỗ thường dùng bộ nhớ phụ O(log n) trung bình; xấu nhất O(n²).') ]});

registerConcept({id:'sorting-comparison',title:'So sánh thuật toán sắp xếp',chapter:'sorting',summary:'Theo dõi từng phép so sánh và lần ghi mảng của ba thuật toán trên cùng một dãy, rồi đối chiếu kết quả.',caption:'Cùng dữ liệu · ba quy trình · công việc khác nhau',code:[
'#include <utility>','#include <vector>','using namespace std;','void bubbleSort(vector<int>& a) {','    int n = (int)a.size();','    for (int i = 0; i < n - 1; ++i) {','        for (int j = 0; j < n - i - 1; ++j) {','            if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);','        }','    }','}','void selectionSort(vector<int>& a) {','    int n = (int)a.size();','    for (int i = 0; i < n - 1; ++i) {','        int minIndex = i;','        for (int j = i + 1; j < n; ++j) {','            if (a[j] < a[minIndex]) minIndex = j;','        }','        if (minIndex != i) swap(a[i], a[minIndex]);','    }','}','void insertionSort(vector<int>& a) {','    int n = (int)a.size();','    for (int i = 1; i < n; ++i) {','        int key = a[i], j = i - 1;','        while (j >= 0 && a[j] > key) {','            a[j + 1] = a[j];','            --j;','        }','        a[j + 1] = key;','    }','}','int main() {','    vector<int> input{5, 2, 8, 1, 6};','    auto bubble = input, selection = input, insertion = input;','    bubbleSort(bubble);','    selectionSort(selection);','    insertionSort(insertion);','    return 0;','}'],lanes:[],frames:[
f('Cùng đầu vào','Ba thuật toán nhận bản sao độc lập của cùng một dãy.','[5, 2, 8, 1, 6]',0,[['đầu vào','5 phần tử','Giống nhau',true]]),
f('Theo dõi thao tác','Mỗi thuật toán có cách chọn cặp, tìm min hoặc dời key riêng.','so sánh từng thao tác',0,[['phép so sánh','đếm riêng từng thuật toán','trên dãy mẫu',true]]),
f('Đối chiếu kết quả','Cả ba cùng sắp xếp tăng dần; số lần so sánh và ghi mảng không giống nhau.','[1, 2, 5, 6, 8]',0,[['đầu ra','giống nhau','quy trình khác nhau',true]])]});
lessonDetails['sorting-comparison'].dataInput={type:'array',label:'Dãy số đang dùng',min:-1000000,max:1000000,placeholder:'Ví dụ: 5, 2, 8, 1, 6'};
savedNumberData['sorting-comparison']=[5,2,8,1,6];

registerConcept({id:'complexity-basics',title:'Độ phức tạp cơ bản',chapter:'base',summary:'Big-O mô tả cách số thao tác tăng khi kích thước dữ liệu n lớn dần.',caption:'n tăng → số thao tác tăng',code:buildComplexityCode(8),lanes:[lane('n = 4',[card('linear','4 bước'),card('quad','16 bước'),card('log','2 bước')]),lane('n = 8',[card('linear8','8 bước'),card('quad8','64 bước'),card('log8','3 bước')])],frames:[
f('Một vòng duyệt','Một thao tác cho mỗi phần tử nên số bước tăng tuyến tính theo n.','n bước → O(n)',0,[['mô hình','n','Tuyến tính',true]],null,['linear','linear8']),
f('Hai vòng lồng','Mỗi phần tử ngoài chạy qua n phần tử trong, tổng gần n × n.','n² bước → O(n²)',1,[['n = 8','64','Bình phương tăng nhanh',true]],null,['quad','quad8']),
f('Chia đôi phạm vi','Mỗi bước giảm một nửa; n = 8 cần khoảng 3 lần chia để còn một phần tử.','log₂(8) = 3',2,[['n = 8','3','Số lần chia đôi',true]],null,['log','log8'],['quad8'],'', 'Big-O bỏ hằng số và số hạng thấp; không phải thời gian chạy chính xác.') ]});

/* The complexity graph uses the same validated input path as other lessons. */
lessonDetails['complexity-basics'].dataInput={type:'scalar',label:'Kích thước dữ liệu n',description:'Nhập số nguyên n từ 2 đến 64 để xem số phép toán mẫu và vị trí trên đồ thị.',min:2,max:64,placeholder:'Ví dụ: 16'};
savedNumberData['complexity-basics']=[8];
lessonDetails['complexity-basics'].code=[
  ...buildComplexityCode(8)
];
completionTraceFactories['complexity-basics']=values=>{
  const n=Math.max(2,Math.min(64,Math.trunc(values[0]??8))),logSteps=Math.max(1,Math.ceil(Math.log2(n)));
  const frames=[],outputs=[];
  const emit=(label,detail,summary,line,vars,scene={})=>frames.push({label,detail,summary,line,vars,scene:{heading:`So sánh tăng trưởng tại n = ${n}`,complexityGraph:{active:'constant',focusN:n,domainN:n},active:[],confirmed:[],warning:[],note:'',...scene}});
  emit('Vào hàm main','Chương trình bắt đầu từ main trước khi thiết lập dữ liệu để so sánh.','int main()',2,[['chương trình','đang chạy','Điểm vào',true]]);
  emit('Đặt kích thước n',`n nhận giá trị ${n}; các vòng lặp dùng cùng kích thước này.`,`n = ${n}`,3,[['n',n,'Kích thước đầu vào',true]]);
  emit('Khởi tạo bộ đếm', 'steps bắt đầu bằng 0 trước khi đếm thao tác của mô hình đầu tiên.','steps = 0',4,[['n',n,'Kích thước đầu vào',false],['steps',0,'Bộ đếm',true]]);
  const models=[
    {id:'constant',label:'O(1)',name:'Hằng số',count:1,line:5,description:'Số phép toán không đổi theo n.'},
    {id:'linear',label:'O(n)',name:'Tuyến tính',count:n,line:8,description:`Một lượt qua ${n} phần tử cần ${n} bước.`},
    {id:'quadratic',label:'O(n²)',name:'Bậc hai',count:n*n,line:12,description:`Hai vòng lặp lồng nhau tạo ${n} × ${n} = ${n*n} bước.`},
    {id:'logarithmic',label:'O(log n)',name:'Logarit',count:logSteps,line:15,description:`Mỗi bước chia đôi phạm vi; C++ đếm ceil(log₂ n) = ${logSteps} lượt nguyên. Đồ thị dùng log₂ n liên tục.`},
    {id:'linearithmic',label:'O(n log n)',name:'Tuyến tính nhân logarit',count:n*logSteps,line:19,description:`C++ đếm n × ceil(log₂ n) = ${n*logSteps} thao tác nguyên; đồ thị dùng n·log₂ n liên tục.`}
  ];
  models.forEach((model,index)=>{
    const graph={active:model.id,focusN:n,domainN:n};
    emit(`${model.name} · ${model.label}`,`${model.description} Giá trị đang dùng: n = ${n}.`,`${model.count} phép toán mẫu · ${model.label}`,model.line,[['n',n,'Kích thước đầu vào',true],['mô hình',model.label,'Độ tăng trưởng',true],['bước mẫu',model.count,'Ước lượng theo công thức minh họa',false]],{complexityGraph:graph,active:[model.id],note:'Đây là mô hình tăng trưởng minh họa; Big-O bỏ qua hằng số và số hạng thấp.'});
    const outputLabel=model.id==='quadratic'?'O(n^2)':model.label;
    const output=`${outputLabel}: ${model.count}`;
    outputs.push(output);
    const outputLines=[6,9,13,16,20],resetLines=[7,10,14,17];
    emit(`In kết quả ${model.label}`,`cout ghi “${output}” ra stdout.`,output,outputLines[index],[['n',n,'Kích thước đầu vào',false],['mô hình',model.label,'Kết quả vừa in',true],['bước mẫu',model.count,'Số thao tác',false],['stdout',outputs.join(' · '),'Kết quả tích lũy',true]],{complexityGraph:graph,active:[model.id],note:`STDOUT · ${outputs.join(' · ')}`});
    if(index<models.length-1)emit('Đặt lại bộ đếm',`steps trở về 0 để đếm riêng mô hình tiếp theo: ${models[index+1].label}.`,'steps = 0',resetLines[index],[['mô hình kế',models[index+1].label,'Sắp được đếm',true],['steps',0,'Bộ đếm mới',true]],{complexityGraph:{active:models[index+1].id,focusN:n,domainN:n},note:'Bộ đếm được tách riêng cho từng mô hình.'});
  });
  emit('Kết thúc chương trình','return 0 kết thúc main sau khi đã in đủ năm kết quả.','return 0',21,[['n',n,'Kích thước đầu vào',false],['mô hình','đủ 5','Đã so sánh',true],['stdout','5 dòng','Đầu ra hoàn chỉnh',true],['return',0,'main đã kết thúc',true]],{complexityGraph:{active:'linearithmic',focusN:n,domainN:n},active:['linearithmic'],done:true,note:`STDOUT · ${outputs.join(' · ')}`});
  return frames;
};

const representationVertices=['A','B','C'];
const representationEdges=[{u:0,v:1,id:'e1'},{u:0,v:2,id:'e2'},{u:1,v:2,id:'e3'}];
const representationAdjacency=[[],[],[]],representationMatrix=Array.from({length:3},()=>[0,0,0]);
const representationSnapshot=()=>({adjacency:representationAdjacency.map(row=>[...row]),matrix:representationMatrix.map(row=>[...row])});
const representationFrames=[
  f('Định nghĩa một cạnh','Mỗi cạnh gồm hai chỉ số đỉnh u và v. Kiểu Edge là bản ghi dùng để lưu các cặp đầu vào.','struct Edge { u, v }',0,[['kiểu','Edge','Hai đầu mút',true]],null,[],[],[],'Chưa tạo đỉnh hoặc ghi cạnh vào cấu trúc nào.',{representation:representationSnapshot(),representationPhase:'setup'}),
  f('Tạo ba đỉnh','Đặt n = 3; các đỉnh 0, 1, 2 được hiển thị là A, B, C.','n = 3',1,[['n',3,'Số đỉnh',true],['đỉnh','A, B, C','Chỉ số 0, 1, 2',true]],null,[],[],[],'Các cạnh được xác định bằng chỉ số đỉnh.',{representation:representationSnapshot(),representationPhase:'setup'}),
  f('Đọc danh sách cạnh','Đồ thị có ba cạnh vô hướng A—B, A—C, B—C. Đây là dữ liệu đầu vào, chưa được chép vào hai cấu trúc.','E = {A—B, A—C, B—C}',2,[['đỉnh',3,'Tập nút',false],['cạnh',3,'Cạnh đầu vào',true]],null,['e1','e2','e3'],[],[],'Mỗi cạnh vô hướng sẽ được ghi theo cả hai chiều.',{representation:representationSnapshot(),representationPhase:'input'}),
  f('Tạo danh sách kề rỗng','Khởi tạo một vector láng giềng cho mỗi đỉnh. Chưa thêm cung nào.','adj = [∅, ∅, ∅]',3,[['adj[A]','∅','Chưa có láng giềng',true],['adj[B]','∅','Chưa có láng giềng',true],['adj[C]','∅','Chưa có láng giềng',true]],null,[],[],[],'Danh sách kề bắt đầu rỗng.',{representation:representationSnapshot(),representationPhase:'initialize-adjacency'}),
  f('Tạo ma trận kề toàn 0','Khởi tạo ma trận 3 × 3. Mỗi ô ban đầu biểu thị chưa có cạnh.','matrix = 0₃ₓ₃',4,[['matrix','3 × 3','Chín ô bằng 0',true]],null,[],[],[],'Đường chéo chính bằng 0 vì đồ thị không có khuyên.',{representation:representationSnapshot(),representationPhase:'initialize-matrix'})
];
const representationCompleted=new Set();
for(const edge of representationEdges){
  for(const [u,v,line] of [[edge.u,edge.v,6],[edge.v,edge.u,7]]){
    representationAdjacency[u].push(v);
    representationMatrix[u][v]=1;
    if(u===edge.v&&v===edge.u)representationCompleted.add(edge.id);
    const from=representationVertices[u],to=representationVertices[v];
    representationFrames.push(f(`Lưu ${from} → ${to}`,`Ghi ${to} vào danh sách kề của ${from} và đặt matrix[${from}][${to}] = 1. Cạnh vô hướng ${representationVertices[edge.u]}—${representationVertices[edge.v]} được chép theo từng chiều.`,`adj[${from}].push_back(${to}) · matrix[${from}][${to}] = 1`,line,[['cạnh',`${representationVertices[edge.u]}—${representationVertices[edge.v]}`,'Đang lưu',true],['chiều',`${from} → ${to}`,'Một chiều của cạnh',true],[`adj[${from}]`,representationAdjacency[u].map(index=>representationVertices[index]).join(', '),'Danh sách hiện tại',true],['ô ma trận',1,'Đã đánh dấu',true]],null,[edge.id,from,to],[...representationCompleted],[],'Cùng một thao tác ghi một láng giềng và một ô đối xứng của ma trận.',{representation:representationSnapshot(),representationPhase:'store-edge'}));
  }
}
representationFrames.push(f('Kết thúc chương trình','Đã lưu đủ sáu chiều có hướng tương ứng với ba cạnh vô hướng; adjacency list và ma trận kề biểu diễn cùng một đồ thị.','return 0',9,[['cạnh','3','Cạnh vô hướng',true],['cung',6,'Hai chiều mỗi cạnh',true],['cấu trúc','khớp','Danh sách và ma trận',true],['return',0,'main kết thúc',true]],null,[],['e1','e2','e3'],[],'Ma trận đối xứng; đường chéo chính bằng 0 vì không có khuyên.',{representation:representationSnapshot(),representationPhase:'done',done:true}));
registerConcept({id:'graph-representation',title:'Biểu diễn đồ thị',chapter:'graphs',summary:'Đồ thị có thể lưu bằng danh sách kề hoặc ma trận kề; lựa chọn ảnh hưởng bộ nhớ và thao tác.',caption:'Cùng cạnh → hai cách lưu',code:['struct Edge { int u; int v; };','const int n = 3;','vector<Edge> edges{{0,1},{0,2},{1,2}};','vector<vector<int>> adj(n);','vector<vector<bool>> matrix(n, vector<bool>(n, false));','for (auto edge : edges) {','    adj[edge.u].push_back(edge.v); matrix[edge.u][edge.v] = true;','    adj[edge.v].push_back(edge.u); matrix[edge.v][edge.u] = true;','}'],lanes:[lane('CẠNH',[card('e1','A—B'),card('e2','A—C'),card('e3','B—C')]),lane('DANH SÁCH KỀ',[card('a','A: B,C'),card('b','B: A,C'),card('c','C: A,B')]),lane('MA TRẬN',[card('m','0 1 1 / 1 0 1 / 1 1 0')])],frames:representationFrames});

function buildDfsFrames(){
  const names=['A','B','C','D'],adjacency=[[1,2],[0,3],[0,3],[1,2]];
  const edgeByPair={'0-1':'ab','0-2':'ac','1-3':'bd','2-3':'cd'};
  const edgeFor=(a,b)=>edgeByPair[`${Math.min(a,b)}-${Math.max(a,b)}`];
  const label=index=>names[index],stack=[],seen=new Set(),order=[],treeEdges=new Set(),frames=[];
  let current=null,neighbor=null,output='';
  const add=(phase,title,detail,summary,line,edgeId=null,activeNodes=[])=>{
    const stackText=stack.map(label).join(' · ')||'rỗng';
    const active=[...activeNodes];if(edgeId)active.push(edgeId);
    const discovered=[...seen].map(label),confirmed=[...new Set([...discovered,...treeEdges])];
    const lanes=[
      lane('ĐỒ THỊ',names.map((name,index)=>card(name,name,index===0?'đỉnh bắt đầu':name))),
      lane('TRẠNG THÁI',[
        card('s',stackText,stack.length?`STACK · đỉnh ${label(stack[stack.length-1])}`:'STACK'),
        card('visited',order.map(label).join(' → ')||'—','ĐÃ THĂM'),
        card('seen',discovered.join(', ')||'—','ĐÃ ĐÁNH DẤU')
      ])
    ];
    const vars=[
      ['top',stack.length?label(stack[stack.length-1]):'rỗng','Đỉnh stack',stack.length>0],
      ['u',current===null?'—':label(current),'Đang xử lý',current!==null],
      ['v',neighbor===null?'—':label(neighbor),'Láng giềng',neighbor!==null]
    ];
    frames.push(f(title,detail,summary,line,vars,lanes,active,confirmed,[], '',{
      done:phase==='return',
      dfsState:{phase,stack:stack.map(label),seen:discovered,order:order.map(label),current:current===null?null:label(current),neighbor:neighbor===null?null:label(neighbor),treeEdges:[...treeEdges],output,newline:phase==='newline'||phase==='return'}
    }));
  };

  add('setup-n','Chọn số đỉnh và điểm bắt đầu','Đồ thị có bốn đỉnh; DFS bắt đầu từ A (chỉ số 0).','n = 4 · start = A',0);
  add('setup-graph','Tạo danh sách kề','A nối B,C; B nối A,D; C nối A,D; D nối B,C.','graph = hình vuông A—B—D—C',1);
  add('setup-seen','Khởi tạo trạng thái thăm','Ban đầu chưa đỉnh nào được đánh dấu.','seen = [false, false, false, false]',2);
  add('setup-order','Tạo thứ tự duyệt rỗng','Mảng order sẽ lưu đỉnh được lấy khỏi stack.','order = []',3);
  add('setup-stack','Tạo stack rỗng','Stack lưu các đỉnh đã phát hiện đang chờ xử lý.','stack = []',4);
  stack.push(0);add('push-start','Đẩy A vào stack','Đưa đỉnh bắt đầu vào stack.','stack = [A]',5,null,[0]);
  seen.add(0);add('mark-start','Đánh dấu A','Đánh dấu ngay khi đưa vào stack để không xếp A lần nữa.','seen[A] = true',6,null,[0]);

  while(stack.length){
    add('while-check','Stack còn đỉnh chờ','Điều kiện while đúng; đỉnh trên cùng sẽ được xử lý tiếp.','stack không rỗng',7,null,[stack[stack.length-1]]);
    current=stack.pop();neighbor=null;
    add('pop','Lấy đỉnh trên cùng','Lấy '+label(current)+' ra khỏi stack.','u = '+label(current),8,null,[current]);
    order.push(current);
    add('visit','Ghi thứ tự thăm','Ghi '+label(current)+' vào cuối order.','order = '+order.map(label).join(' → '),9,null,[current]);
    const neighbors=adjacency[current];
    add('loop-start','Bắt đầu quét láng giềng','Stack là LIFO nên duyệt danh sách từ cuối về đầu; vị trí đầu tiên là '+(neighbors.length-1)+'.','i = '+(neighbors.length-1),10,null,[current]);
    for(let i=neighbors.length-1;i>=0;i--){
      const next=neighbors[i],edgeId=edgeFor(current,next);neighbor=next;
      add('neighbor-read','Đọc láng giềng '+label(next),'Tại i = '+i+', graph['+label(current)+'][i] là '+label(next)+'.','v = '+label(next),11,edgeId,[current,next]);
      if(!seen.has(next)){
        add('if-unseen',''+label(next)+' chưa được đánh dấu','Điều kiện !seen[v] đúng; chuẩn bị đưa '+label(next)+' vào stack.','!seen['+label(next)+'] = true',12,edgeId,[current,next]);
        seen.add(next);
        add('mark-neighbor','Đánh dấu '+label(next),'Đánh dấu trước khi push để một đỉnh chỉ được xếp một lần.','seen['+label(next)+'] = true',13,edgeId,[current,next]);
        stack.push(next);treeEdges.add(edgeId);
        add('push-neighbor','Đẩy '+label(next)+' vào stack',''+label(next)+' nằm trên cùng; đây sẽ là đỉnh được lấy tiếp theo.','top = '+label(next),14,edgeId,[current,next]);
      }else{
        add('skip-seen','Bỏ qua '+label(next),'Đỉnh này đã được đánh dấu khi đưa vào stack nên không xếp trùng.','seen['+label(next)+'] = true → bỏ qua',12,edgeId,[current,next]);
      }
    }
    neighbor=null;
    add('loop-end','Đã quét hết láng giềng','Chỉ số giảm xuống −1 nên vòng for kết thúc.','i = -1',10,null,[current]);
  }
  current=null;neighbor=null;
  add('while-end','Stack rỗng','Điều kiện while sai; cả bốn đỉnh đã được thăm.','stack = rỗng',7);
  for(const vertex of order){
    output+=label(vertex)+' ';
    add('output','In '+label(vertex),'In đỉnh kế tiếp theo thứ tự trong order.','stdout = "'+output+'"',19,null,[vertex]);
  }
  add('output-end','In xong thứ tự DFS','Vòng for đã in đủ bốn đỉnh trong order.','order đã hết phần tử',18);
  add('newline','Kết thúc dòng kết quả','Xuống dòng sau chuỗi đỉnh đã duyệt.','cout << "\\n"',21);
  add('return','Kết thúc main','Trả 0 sau khi hoàn tất DFS và in kết quả.','return 0',22);
  return frames;
}
const dfsCode=['    const int n = 4, start = 0;',
  '    vector<vector<int>> graph{{1,2},{0,3},{0,3},{1,2}};',
  '    vector<bool> seen(n, false);',
  '    vector<int> order;',
  '    stack<int> st;',
  '    st.push(start);',
  '    seen[start] = true;',
  '    while (!st.empty()) {',
  '        int u = st.top(); st.pop();',
  '        order.push_back(u);',
  '        for (int i = static_cast<int>(graph[u].size()) - 1; i >= 0; --i) {',
  '            int v = graph[u][i];',
  '            if (!seen[v]) {',
  '                seen[v] = true;',
  '                st.push(v);',
  '            }',
  '        }',
  '    }',
  '    for (int u : order) {',
  '        cout << char(\'A\' + u) << \' \';',
  '    }',
  '    cout << \'\\n\';'];
registerConcept({id:'dfs',title:'DFS và ngăn xếp',chapter:'graphs',summary:'DFS dùng stack để lưu các đỉnh chờ; đánh dấu ngay khi push để tránh trùng, đẩy láng giềng ngược thứ tự để giữ thứ tự A → B → D → C.',caption:'Ngăn xếp → đi sâu → quay lui',level:'TRUNG CẤP',code:dfsCode,lanes:[lane('ĐỒ THỊ',[card('A','A','đỉnh bắt đầu'),card('B','B'),card('C','C'),card('D','D')]),lane('TRẠNG THÁI',[card('s','rỗng','STACK'),card('visited','—','ĐÃ THĂM'),card('seen','—','ĐÃ ĐÁNH DẤU')])],frames:buildDfsFrames()});
const connectedComponentsCode=[
  '#include <iostream>',
  '#include <vector>',
  'using namespace std;',
  'const int n = 5;',
  'vector<vector<int>> graph{{1,2},{0,2},{0,1},{4},{3}};',
  'bool visited[n]{};',
  'void dfs(int u) {',
  '    visited[u] = true;',
  '    for (int v : graph[u]) {',
  '        if (!visited[v]) {',
  '            dfs(v);',
  '        }',
  '    }',
  '}',
  'int main() {',
  '    int components = 0;',
  '    for (int u = 0; u < n; ++u) {',
  '        if (!visited[u]) {',
  '            ++components;',
  '            dfs(u);',
  '        }',
  '    }',
  "    cout << components << '\\n';",
  '    return 0;',
  '}'
];

function buildConnectedComponentsFrames(){
  const names=['A','B','C','D','E'];
  const adjacency=[[1,2],[0,2],[0,1],[4],[3]];
  const edgeByPair={'0-1':'ab','0-2':'ac','1-2':'bc','3-4':'de'};
  const edgeFor=(a,b)=>edgeByPair[Math.min(a,b)+'-'+Math.max(a,b)];
  const visited=Array(names.length).fill(false),groups={1:[],2:[]},callStack=[],frames=[];
  let components=0,u=null,v=null,stdout='';
  const label=value=>value===null?'—':names[value];
  const emit=(phase,title,detail,summary,line,edgeId=null,activeNodes=[])=>{
    const active=activeNodes.map(node=>typeof node==='number'?label(node):node);
    if(edgeId)active.push(edgeId);
    const confirmed=[];
    const lanes=[
      lane('ĐỒ THỊ',names.map(name=>card(name,name))),
      lane('TRẠNG THÁI',[
        card('components',components,'SỐ NHÓM'),
        card('visited',names.filter((name,i)=>visited[i]).join(' · ')||'chưa có','ĐÃ THĂM'),
        card('calls',callStack.map(label).join(' → ')||'rỗng','NGĂN GỌI')
      ])
    ];
    for(let group=1;group<=components;group++){
      const members=groups[group].map(label);
      lanes.push(lane('NHÓM '+group,[card('g'+group,members.join(' · '),'thành phần '+group)]));
      confirmed.push('g'+group);
    }
    const groupState=Object.fromEntries(Object.entries(groups).map(([key,members])=>[key,members.map(label)]));
    const state={phase,u:label(u),v:label(v),components,
      visited:names.filter((name,i)=>visited[i]),groups:groupState,callStack:callStack.map(label),stdout};
    const vars=[
      ['số nhóm',components,'Thành phần đã mở',components>0],
      ['u',label(u),'Đỉnh đang xét',u!==null],
      ['v',label(v),'Láng giềng',v!==null],
      ['độ sâu',callStack.length,'Ngăn gọi DFS',callStack.length>0]
    ];
    frames.push(f(title,detail,summary,line,vars,lanes,active,confirmed,[],'',{
      done:phase==='return',componentsState:state
    }));
  };

  emit('setup-graph','Khởi tạo đồ thị mẫu','Có năm đỉnh và bốn cạnh: A—B, A—C, B—C, D—E; hai vùng không nối rời nhau.','graph = A—B—C và D—E',4,null,[0,1,2,3,4]);
  emit('setup-visited','Khởi tạo trạng thái visited','Mảng visited bắt đầu toàn false; chưa đỉnh nào thuộc một lần DFS.','visited = [false × 5]',5);
  emit('components-init','Khởi tạo bộ đếm','Đặt components về 0 trước khi xét lần lượt các đỉnh.','components = 0',15);
  const dfs=(current,groupNumber)=>{
    u=current;v=null;callStack.push(current);
    emit('dfs-enter','Gọi DFS tại '+label(current),'Mở một lời gọi dfs('+label(current)+') trong nhóm '+groupNumber+'.','dfs('+label(current)+')',6,null,[current]);
    visited[current]=true;
    groups[groupNumber].push(current);
    emit('mark-visited','Đánh dấu '+label(current),'Đặt visited['+label(current)+'] = true; nhờ đó đỉnh này không bị đếm lại.','visited['+label(current)+'] = true',7,null,[current]);
    for(const next of adjacency[current]){
      v=next;
      const edgeId=edgeFor(current,next);
      if(visited[next]){
        emit('neighbor-visited','Bỏ qua '+label(next),'Cạnh '+label(current)+'—'+label(next)+' dẫn tới đỉnh đã thăm; điều kiện !visited[v] sai.','visited['+label(next)+'] = true',9,edgeId,[current,next]);
      }else{
        emit('neighbor-unvisited','Đi sâu từ '+label(current)+' tới '+label(next),'Cạnh '+label(current)+'—'+label(next)+' dẫn tới đỉnh mới; điều kiện !visited[v] đúng.','!visited['+label(next)+'] = true',9,edgeId,[current,next]);
        emit('recursive-call','Gọi dfs('+label(next)+')','Gọi dfs('+label(next)+'); sau khi nhánh này xong, chương trình quay lại '+label(current)+'.','dfs('+label(next)+')',10,edgeId,[current,next]);
        dfs(next,groupNumber);
        u=current;v=next;
        emit('recursive-returned','Trở lại '+label(current),'Lời gọi dfs('+label(next)+') đã xong; tiếp tục xét các láng giềng của '+label(current)+'.','trở về dfs('+label(current)+')',10,edgeId,[current,next]);
      }
    }
    u=current;v=null;
    emit('dfs-return','Kết thúc DFS tại '+label(current),'Đã xét hết các láng giềng; hàm dfs quay lui về lời gọi trước.','hết láng giềng → return',13,null,[current]);
    callStack.pop();
  };

  for(let outer=0;outer<=names.length;outer++){
    u=outer;v=null;
    if(outer===names.length){
      emit('outer-exit','Vòng for kết thúc','u đã đạt n = 5 nên điều kiện u < n sai; toàn bộ đỉnh đã được xét.','u = 5 → dừng',16);
      break;
    }
    emit('outer-check','Xét đỉnh '+label(outer),'Vòng ngoài đang xét đỉnh '+label(outer)+' tại u = '+outer+'.','u = '+outer+' < n',16,null,[outer]);
    if(visited[outer]){
      emit('outer-visited',label(outer)+' đã thuộc nhóm','visited['+label(outer)+'] là true nên không tăng components và không mở DFS mới.','bỏ qua '+label(outer),17,null,[outer]);
    }else{
      emit('outer-unvisited',label(outer)+' chưa có nhóm','visited['+label(outer)+'] là false; bắt đầu một thành phần liên thông mới.','!visited['+label(outer)+'] = true',17,null,[outer]);
      components++;
      const group=components;
      emit('increment-components','Tạo nhóm '+group,'Tăng components lên '+group+'; lượt DFS sắp tới sẽ gom các đỉnh tới được từ '+label(outer)+'.','components = '+group,18,null,[outer]);
      emit('root-call','Bắt đầu DFS từ '+label(outer),'Gọi dfs('+label(outer)+') cho đỉnh chưa thăm đầu tiên của thành phần '+group+'.','dfs(u)',19,null,[outer]);
      dfs(outer,group);
      u=outer;v=null;
      emit('root-returned','Hoàn tất nhóm '+group,'DFS đã quay về vòng for; các đỉnh trong thành phần '+group+' đều đã đánh dấu.','trở về vòng for',19,null,[outer]);
    }
  }
  u=null;v=null;
  stdout=String(components)+'\\n';
  emit('print-components','In số thành phần','cout in số thành phần liên thông; đồ thị mẫu có 2 nhóm.','stdout = "'+stdout+'"',22);
  emit('return','Kết thúc chương trình','return 0 kết thúc main sau khi in kết quả.','return 0',23);
  return frames;
}

registerConcept({id:'connected-components',title:'Thành phần liên thông',chapter:'graphs',summary:'Duyệt DFS từ mỗi đỉnh chưa thăm; mỗi lượt duyệt tạo một thành phần liên thông mới.',caption:'Đỉnh chưa thăm → mở một DFS mới',level:'TRUNG CẤP',code:connectedComponentsCode,lanes:[lane('ĐỒ THỊ',['A','B','C','D','E'].map(name=>card(name,name))),lane('TRẠNG THÁI',[card('components',0,'SỐ NHÓM'),card('visited','chưa có','ĐÃ THĂM'),card('calls','rỗng','NGĂN GỌI')])],frames:buildConnectedComponentsFrames()});

const dijkstraCode = ["#include <functional>","#include <iostream>","#include <queue>","#include <utility>","#include <vector>","using namespace std;","int main() {","    const int n = 4, s = 0, INF = 1e9;","    vector<vector<pair<int,int>>> adj{{{1,4},{2,1}},{{3,1}},{{1,2},{3,2}}, {}};","    vector<int> dist(n, INF);","    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;","    dist[s] = 0; pq.push({0, s});","    while (!pq.empty()) {","        auto [d,u] = pq.top(); pq.pop();","        if (d != dist[u]) {","            continue;","        }","        for (auto [v,w] : adj[u]) {","            if (dist[v] > d + w) {","                dist[v] = d + w; pq.push({dist[v], v});","            }","        }","    }","    cout << \"dist: \" << dist[0] << ' ' << dist[1] << ' ' << dist[2] << ' ' << dist[3] << '\\n';","    return 0;","}"];
function buildDijkstraFrames() {
  const frames = [], dist = {A:'∞',B:'∞',C:'∞',D:'∞'}, pq = [], settled = [];
  const nodeOrder = {A:0,B:1,C:2,D:3};
  const queueText = () => pq.map(([value,node]) => '(' + value + ',' + node + ')').join(', ') || '∅';
  const emit = (label,detail,line,{u='—',d='—',edge='—',active=[],confirmed=[...settled],warning=[]}={}) => {
    const distanceLane = lane('ĐỈNH',Object.entries(dist).map(([name,value])=>card(name,name + ' · ' + value)));
    const priorityLane = lane('ƯU TIÊN',[card('pq',queueText(),'min-heap · khoảng cách nhỏ nhất trước')]);
    frames.push(f(label,detail,queueText(),line,
      [['u',u,'Đỉnh lấy ra',u!=='—'],['d',d,'Khoảng cách lấy ra',d!=='—'],['cạnh',edge,'Láng giềng đang xét',edge!=='—'],['PQ',queueText(),'Các bản ghi còn chờ',true]],
      [distanceLane,priorityLane],active,confirmed,warning,
      'Dijkstra dùng trọng số không âm; nếu một khoảng cách được cải thiện, bản ghi cũ vẫn ở PQ và sẽ bị bỏ qua khi lấy ra.'));
  };
  const insert = (value,node) => { pq.push([value,node]); pq.sort((a,b)=>a[0]-b[0]||nodeOrder[a[1]]-nodeOrder[b[1]]); };
  const pop = () => pq.shift();
  dist.A=0; insert(0,'A');
  emit('Khởi tạo khoảng cách','dist[A] = 0; các đỉnh khác là vô cực, rồi (0,A) được đưa vào PQ.',11,{u:'A',d:0,active:['A']});

  emit('PQ còn phần tử','while (!pq.empty()) là đúng; lấy bản ghi nhỏ nhất trước.',12);
  let [d,u]=pop();
  emit('Lấy (0,A)','pq.top()/pop() lấy đỉnh A với d = 0.',13,{u,d,active:['A']});
  emit('Kiểm tra bản ghi A','d == dist[A] nên bản ghi chưa cũ; có thể xét cạnh của A.',14,{u,d,active:['A']});
  settled.push('A');
  emit('Đọc cạnh A–B','adj[A] cho láng giềng B với trọng số 4.',17,{u,d,edge:'A–B · 4',active:['A','ab']});
  emit('So sánh đường tới B','∞ > 0 + 4 là đúng; nhánh cập nhật được chạy.',18,{u,d,edge:'dist[B] > d + 4 → true',active:['A','ab']});
  dist.B=4; insert(4,'B');
  emit('Cập nhật B','dist[B] = 4; đưa (4,B) vào PQ.',19,{u,d,edge:'B = 4',active:['B','ab']});
  emit('Đọc cạnh A–C','Cạnh kế tiếp từ A tới C có trọng số 1.',17,{u,d,edge:'A–C · 1',active:['A','ac']});
  emit('So sánh đường tới C','∞ > 0 + 1 là đúng; đường qua A cải thiện dist[C].',18,{u,d,edge:'dist[C] > d + 1 → true',active:['A','ac']});
  dist.C=1; insert(1,'C');
  emit('Cập nhật C','dist[C] = 1; PQ sắp lại để (1,C) đứng đầu.',19,{u,d,edge:'C = 1',active:['C','ac']});
  emit('Hết cạnh của A','Đã xử lý hai láng giềng; vòng for của A kết thúc.',21,{u:'A',d,active:['A'],confirmed:[...settled]});

  emit('PQ còn phần tử','Bản ghi (1,C) có khoảng cách nhỏ nhất.',12);
  [d,u]=pop();
  emit('Lấy (1,C)','Đỉnh C được lấy ra với d = 1.',13,{u,d,active:['C']});
  emit('Kiểm tra bản ghi C','d == dist[C], nên tiếp tục nới lỏng các cạnh của C.',14,{u,d,active:['C']});
  settled.push('C');
  emit('Đọc cạnh C–B','C tới B có trọng số 2.',17,{u,d,edge:'C–B · 2',active:['C','cb']});
  emit('So sánh đường tới B','dist[B] = 4 > 1 + 2 = 3; đây là đường tốt hơn.',18,{u,d,edge:'4 > 3 → true',active:['C','cb']});
  dist.B=3; insert(3,'B');
  emit('Cập nhật B','dist[B] giảm từ 4 xuống 3; (3,B) vào PQ, còn (4,B) cũ vẫn chờ.',19,{u,d,edge:'B = 3',active:['B','cb']});
  emit('Đọc cạnh C–D','C tới D có trọng số 2.',17,{u,d,edge:'C–D · 2',active:['C','cd']});
  emit('So sánh đường tới D','∞ > 1 + 2 = 3 là đúng.',18,{u,d,edge:'dist[D] > 3 → true',active:['C','cd']});
  dist.D=3; insert(3,'D');
  emit('Cập nhật D','dist[D] = 3; đưa (3,D) vào PQ.',19,{u,d,edge:'D = 3',active:['D','cd']});
  emit('Hết cạnh của C','Mọi láng giềng của C đã được xét.',21,{u:'C',d,active:['C'],confirmed:[...settled]});

  emit('PQ còn hai đỉnh mới','(3,B) và (3,D) là các khoảng cách nhỏ nhất hiện tại.',12);
  [d,u]=pop();
  emit('Lấy (3,B)','B được lấy trước D theo thứ tự cặp trong priority_queue.',13,{u,d,active:['B']});
  emit('Kiểm tra bản ghi B','d == dist[B] = 3; bản ghi hợp lệ.',14,{u,d,active:['B']});
  settled.push('B');
  emit('Đọc cạnh B–D','Đề xuất đường B→D dài 3 + 1 = 4.',17,{u,d,edge:'B–D · 1',active:['B','bd']});
  emit('Không cập nhật D','dist[D] = 3 không lớn hơn 4; điều kiện sai, giữ nguyên.',18,{u,d,edge:'3 > 4 → false',active:['B','bd']});
  emit('Hết cạnh của B','Vòng for của B kết thúc mà không cải thiện khoảng cách.',21,{u:'B',d,active:['B'],confirmed:[...settled]});

  emit('PQ còn (3,D)','Lấy đỉnh tiếp theo có khoảng cách 3.',12);
  [d,u]=pop();
  emit('Lấy (3,D)','D được lấy với khoảng cách hiện tại 3.',13,{u,d,active:['D']});
  emit('Kiểm tra bản ghi D','d == dist[D], nên bản ghi hợp lệ.',14,{u,d,active:['D']});
  settled.push('D');
  emit('Hết cạnh của D','D không có láng giềng; vòng for không chạy thân.',21,{u:'D',d,active:['D'],confirmed:[...settled]});

  emit('PQ còn bản ghi cũ','(4,B) còn lại nhưng dist[B] hiện là 3.',12);
  [d,u]=pop();
  emit('Lấy (4,B)','Bản ghi cũ được lấy ra sau khi B đã có khoảng cách 3.',13,{u,d,active:['B'],warning:['B']});
  emit('Phát hiện bản ghi cũ','d != dist[B] đúng vì 4 ≠ 3; nhánh continue được chọn.',14,{u,d,edge:'4 ≠ 3 → true',active:['B'],warning:['B']});
  emit('Bỏ qua bản ghi cũ','Thân if chạy continue; vòng for không xét các cạnh của B.',15,{u,d,edge:'continue',active:['B'],warning:['B']});
  emit('PQ rỗng','while (!pq.empty()) sai; thuật toán dừng sau khi mọi bản ghi đã xử lý.',12,{confirmed:[...settled]});
  emit('In khoảng cách cuối','dist là [0, 3, 1, 3]; đường ngắn nhất tới D đi qua C.',23,{confirmed:[...settled]});
  emit('Kết thúc chương trình','return 0 kết thúc main sau khi in dist: 0 3 1 3.',24,{confirmed:[...settled]});
  return frames;
}
registerConcept({id:'dijkstra',title:'Đường đi ngắn nhất Dijkstra',chapter:'graphs',summary:'Lấy bản ghi nhỏ nhất trong PQ; nới lỏng cạnh, bỏ bản ghi cũ và dừng khi hàng đợi rỗng.',caption:'PQ nhỏ nhất → relax cạnh',level:'NÂNG CAO',code:dijkstraCode,lanes:[lane('ĐỈNH',[card('A','A · 0'),card('B','B · ∞'),card('C','C · ∞'),card('D','D · ∞')]),lane('ƯU TIÊN',[card('pq','(0,A)','min-heap')])],frames:buildDijkstraFrames()});
const primCode = ["#include <iostream>","#include <vector>","#include <queue>","#include <functional>","using namespace std;","struct Edge { int weight; int to; bool operator>(const Edge& other) const { return weight > other.weight; } };","int main() {","    int n = 4, start = 0;","    vector<vector<Edge>> graph(n);","    auto addEdge = [&](int u, int v, int w) {","        graph[u].push_back({w, v});","        graph[v].push_back({w, u});","    };","    addEdge(0, 1, 1); addEdge(1, 2, 2); addEdge(0, 2, 3); addEdge(2, 3, 4);","    vector<bool> visited(n, false);","    priority_queue<Edge, vector<Edge>, greater<Edge>> pq;","    vector<Edge> mst;","    int totalWeight = 0;","    visited[start] = true;","    for (const Edge& edge : graph[start]) {","        pq.push(edge);","    }","    while (!pq.empty() && mst.size() < static_cast<size_t>(n - 1)) {","        Edge edge = pq.top(); pq.pop();","        if (visited[edge.to]) {","            continue;","        }","        visited[edge.to] = true;","        mst.push_back(edge); totalWeight += edge.weight;","        for (const Edge& next : graph[edge.to]) {","            if (!visited[next.to]) {","                pq.push(next);","            }","        }","    }","    cout << totalWeight << '\\n';","    return 0;","}"];
function buildPrimFrames() {
  const frames=[],visited=new Set(),mst=[],pq=[];
  const allEdges={e1:{id:'e1',from:'A',to:'B',weight:1},e2:{id:'e2',from:'B',to:'C',weight:2},e3:{id:'e3',from:'A',to:'C',weight:3},e4:{id:'e4',from:'C',to:'D',weight:4}};
  const queueText=()=>pq.map(edge=>edge.from+'—'+edge.to+' · '+edge.weight).join(', ')||'∅';
  const ordered=()=>pq.map(edge=>edge.weight+' '+edge.from+'→'+edge.to).join(' · ')||'∅';
  const emit=(label,detail,line,{u='—',edge=null,active=[],warning=[]}={})=>{
    const queueLane=lane('BIÊN ƯU TIÊN',pq.length?pq.map(item=>card(item.id,item.from+'—'+item.to+' · '+item.weight,item.weight===pq[0].weight?'nhẹ nhất':'')):[card('pq','∅','không còn cạnh')]);
    const mstLane=lane('MST',mst.length?mst.map(item=>card(item.id,item.from+'—'+item.to+' · '+item.weight,'đã chọn')):[card('tree','∅','chưa có cạnh')]);
    frames.push(f(label,detail,ordered(),line,
      [['u',u,'Đỉnh trong cây',u!=='—'],['cạnh',edge?edge.from+'—'+edge.to+' · '+edge.weight:'—','Đang xét',!!edge],['PQ',queueText(),'Cạnh biên',true],['tổng',mst.reduce((sum,item)=>sum+item.weight,0),'Trọng số MST',true]],
      [queueLane,mstLane],active,[...visited,...mst.map(item=>item.id)],warning,
      'Chọn cạnh nhẹ nhất nối cây hiện tại với một đỉnh chưa thăm.'));
  };
  const push=id=>{pq.push(allEdges[id]);pq.sort((a,b)=>a.weight-b.weight||a.id.localeCompare(b.id));};
  const pop=()=>pq.shift();
  visited.add('A');
  emit('Đưa A vào cây','visited[start] = true đặt A làm đỉnh đầu tiên.',18,{u:'A',active:['A']});
  emit('Bắt đầu duyệt cạnh A','Vòng for bắt đầu đọc các cạnh đi ra từ A.',19,{u:'A',active:['A']});
  push('e1');
  emit('Đưa A–B vào PQ','Lượt đầu của vòng for chạy pq.push(edge) cho cạnh trọng số 1.',20,{u:'A',edge:allEdges.e1,active:['A','e1']});
  push('e3');
  emit('Đưa A–C vào PQ','Lượt kế tiếp của vòng for đưa cạnh trọng số 3 vào hàng đợi.',20,{u:'A',edge:allEdges.e3,active:['A','e3']});
  emit('Hết cạnh của A','Đã đọc hết graph[A]; vòng for đóng lại.',21,{u:'A',active:['A']});
  emit('PQ còn cạnh','Điều kiện while đúng vì PQ có cạnh và MST chưa đủ ba cạnh.',22);
  let edge=pop();
  emit('Lấy A–B (1)','pq.top()/pop() lấy cạnh nhẹ nhất nối A tới B.',23,{u:'A',edge,active:['A','B','e1']});
  emit('Kiểm tra B','visited[B] là false nên nhánh continue không chạy.',24,{u:'A',edge,active:['B','e1']});
  visited.add('B');
  emit('Đánh dấu B','B vừa được nối vào cây; visited[B] đổi thành true.',27,{u:'B',edge,active:['B']});
  mst.push(edge);
  emit('Thêm A–B vào MST','Ghi nhận cạnh đã chọn; tổng trọng số tăng từ 0 lên 1.',28,{u:'B',edge,active:['e1']});
  emit('Xét láng giềng B–A','Vòng for đọc cạnh B–A; A đã nằm trong cây.',29,{u:'B',edge:allEdges.e1,active:['B','e1']});
  emit('Bỏ qua A','!visited[A] sai nên nhánh thêm cạnh không chạy.',30,{u:'B',edge:allEdges.e1,active:['A','e1']});
  emit('Xét láng giềng B–C','Vòng for đọc cạnh B–C; kiểm tra C trước khi thêm.',29,{u:'B',edge:allEdges.e2,active:['B','C','e2']});
  emit('Kiểm tra C chưa thăm','!visited[C] đúng; nhánh đưa cạnh B–C vào PQ sẽ chạy.',30,{u:'B',edge:allEdges.e2,active:['C','e2']});
  push('e2');
  emit('Đưa B–C vào PQ','Thân if chạy pq.push(next) với trọng số 2.',31,{u:'B',edge:allEdges.e2,active:['e2']});
  emit('Hết láng giềng của B','Vòng for kết thúc sau khi xét A và C.',33,{u:'B',active:['B']});
  emit('PQ còn cạnh','B–C (2) nhẹ nhất trong các cạnh biên.',22);
  edge=pop();
  emit('Lấy B–C (2)','Cạnh nhẹ nhất nối một đỉnh mới vào cây.',23,{u:'B',edge,active:['B','C','e2']});
  emit('Kiểm tra C','visited[C] là false nên tiếp tục thêm C.',24,{u:'B',edge,active:['C','e2']});
  visited.add('C');
  emit('Đánh dấu C','C vừa được đưa vào cây.',27,{u:'C',edge,active:['C']});
  mst.push(edge);
  emit('Thêm B–C vào MST','Tổng trọng số thành 1 + 2 = 3.',28,{u:'C',edge,active:['e2']});
  emit('Xét láng giềng C–B','B đã thuộc cây nên kiểm tra điều kiện thêm cạnh.',29,{u:'C',edge:allEdges.e2,active:['C','B','e2']});
  emit('Bỏ qua B','!visited[B] sai nên không đưa cạnh ngược vào PQ.',30,{u:'C',edge:allEdges.e2,active:['B','e2']});
  emit('Xét láng giềng C–A','A cũng đã nằm trong cây.',29,{u:'C',edge:allEdges.e3,active:['C','A','e3']});
  emit('Bỏ qua A','!visited[A] sai nên cạnh A–C không được thêm từ C.',30,{u:'C',edge:allEdges.e3,active:['A','e3']});
  emit('Xét láng giềng C–D','D chưa nằm trong cây; vòng for đưa tới điều kiện thêm cạnh.',29,{u:'C',edge:allEdges.e4,active:['C','D','e4']});
  emit('Kiểm tra D chưa thăm','!visited[D] đúng nên nhánh pq.push(next) được chạy.',30,{u:'C',edge:allEdges.e4,active:['D','e4']});
  push('e4');
  emit('Đưa C–D vào PQ','Thân if thêm cạnh trọng số 4 vào PQ.',31,{u:'C',edge:allEdges.e4,active:['e4']});
  emit('Hết láng giềng của C','Mọi cạnh đi ra khỏi C đã được kiểm tra.',33,{u:'C',active:['C']});
  emit('PQ còn cạnh','A–C (3) đứng trước C–D (4).',22);
  edge=pop();
  emit('Lấy A–C (3)','Hai đầu của cạnh đều đã thuộc cây.',23,{u:'A',edge,active:['A','C','e3']});
  emit('Phát hiện cạnh tạo chu trình','visited[C] đúng nên không thể nhận cạnh A–C.',24,{u:'A',edge,active:['A','C','e3'],warning:['e3']});
  emit('Bỏ qua cạnh A–C','Thân if chạy continue; A–C không được thêm vào MST.',25,{u:'A',edge,active:['A','C','e3'],warning:['e3']});
  emit('PQ còn C–D','Cạnh này là lựa chọn nhẹ nhất còn nối tới đỉnh ngoài cây.',22);
  edge=pop();
  emit('Lấy C–D (4)','Cạnh nối C với D được lấy ra khỏi PQ.',23,{u:'C',edge,active:['C','D','e4']});
  emit('Kiểm tra D','visited[D] là false nên D có thể vào cây.',24,{u:'C',edge,active:['D','e4']});
  visited.add('D');
  emit('Đánh dấu D','D trở thành thành viên thứ tư của cây.',27,{u:'D',edge,active:['D']});
  mst.push(edge);
  emit('Thêm C–D vào MST','Tổng trọng số thành 1 + 2 + 4 = 7; cây có ba cạnh.',28,{u:'D',edge,active:['e4']});
  emit('Xét láng giềng D–C','C đã thuộc cây nên cạnh ngược sẽ không được thêm.',29,{u:'D',edge:allEdges.e4,active:['D','C','e4']});
  emit('Bỏ qua C','!visited[C] sai nên nhánh thêm cạnh không chạy.',30,{u:'D',edge:allEdges.e4,active:['C','e4']});
  emit('Hết láng giềng của D','Vòng for cuối cùng kết thúc.',33,{u:'D',active:['D']});
  emit('Đủ n − 1 cạnh','MST đã có 3 cạnh; điều kiện size() < n - 1 sai nên while dừng.',22,{active:['A','B','C','D','e1','e2','e4']});
  emit('In tổng trọng số','cout ghi 7 ra stdout.',35,{active:['e1','e2','e4']});
  emit('Kết thúc chương trình','return 0 kết thúc main; cạnh A–C bị loại do tạo chu trình.',36,{active:['e1','e2','e4']});
  return frames;
}
registerConcept({id:'mst-prim',title:'Cây khung nhỏ nhất',chapter:'graphs',summary:'Prim nới rộng một cây từ A; mỗi vòng lấy cạnh biên nhẹ nhất và bỏ cạnh nối hai đỉnh đã thăm.',caption:'Cây hiện tại → cạnh biên nhẹ nhất',level:'NÂNG CAO',code:primCode,lanes:[lane('BIÊN ƯU TIÊN',[card('e1','A—B · 1'),card('e3','A—C · 3')]),lane('MST',[card('tree','∅','chưa có cạnh')])],frames:buildPrimFrames()});
registerConcept({id:'coin-change',title:'Đổi tiền',chapter:'graphs',summary:'DP một chiều lưu số đồng ít nhất để tạo mỗi số tiền; cập nhật từ các mệnh giá.',caption:'Mệnh giá → bảng số đồng nhỏ nhất',level:'NÂNG CAO',code:['dp[0] = 0;','for (int x = 1; x <= amount; ++x)','    for (int coin : coins)','        dp[x] = min(dp[x], dp[x-coin] + 1);'],lanes:[lane('COIN',[card('c1','1'),card('c3','3'),card('c4','4')]),lane('DP',[card('dp','0 1 2 1 1 2 2','tiền 0…6')])],frames:[
f('Khởi tạo dp[0]','Tạo 0 đồng cần 0 đồng xu; các giá trị còn lại ban đầu là vô cùng.','dp[0] = 0',0,[['dp[0]',0,'Điểm gốc',true],['amount',6,'Số tiền cần đổi',false]],null,['dp']),
f('Tính dp[4]','Với coin 4, dp[4] = dp[0] + 1 = 1 đồng; đây là phương án tốt nhất.','dp[4] = 1',3,[['x',4,'Số tiền đang tính',true],['dp[4]',1,'Một đồng 4',true]],null,['c4','dp']),
f('Tạo số tiền 6','Hai đồng 3 cho tổng 6 với 2 đồng; dp[6] = 2.','dp[6] = 2',3,[['amount',6,'Mục tiêu',true],['số đồng',2,'3 + 3',true]], [lane('MỆNH GIÁ',[card('c1','1'),card('c3','3','được chọn'),card('c4','4')]),lane('DP',[card('dp','dp[6] = 2','hai đồng xu')])],['dp','c3'],['c1','c4'],'', 'Bài toán vô nghiệm cần biểu diễn trạng thái không thể tạo được; ví dụ này có lời giải.') ]});

registerConcept({id:'lis',title:'Dãy con tăng dài nhất',chapter:'graphs',summary:'dp[i] lưu độ dài dãy con tăng dài nhất kết thúc tại a[i]; thử nối từ các vị trí trước.',caption:'So sánh các vị trí trước → cập nhật dp[i]',level:'NÂNG CAO',code:['for (int i = 0; i < n; ++i) {','    dp[i] = 1;','    for (int j = 0; j < i; ++j)','        if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);','}'],lanes:[lane('DÃY',[card('v0','3'),card('v1','1'),card('v2','2'),card('v3','5')]),lane('dp',[card('d0','1'),card('d1','1'),card('d2','2'),card('d3','3')])],frames:[
f('Mỗi vị trí bắt đầu độ dài 1','Một phần tử tự nó tạo thành dãy con tăng có độ dài 1.','dp[i] = 1',1,[['dp','[1,1,1,1]','Khởi tạo',true]],null,['d0','d1','d2','d3']),
f('Nối 1 trước 2','1 < 2 nên dãy kết thúc tại 2 nối được từ vị trí trước: độ dài 2.','dp[2] = dp[1] + 1 = 2',3,[['a[j]',1,'Nhỏ hơn a[i]',true],['a[i]',2,'Đang xét',true],['dp[i]',2,'Độ dài mới',true]],null,['v1','v2','d2'],['v0']),
f('Nối 3, 2 trước 5','Cả 3 và 2 nhỏ hơn 5; dãy dài nhất là 1,2,5 với độ dài 3.','LIS = [1,2,5]',3,[['dp cuối',3,'Độ dài lớn nhất',true],['dãy','1 → 2 → 5','Một nghiệm',true]], [lane('DÃY',[card('v0','3'),card('v1','1'),card('v2','2'),card('v3','5','kết thúc LIS')]),lane('ĐƯỜNG',[card('path','1 → 2 → 5','độ dài 3')])],['v1','v2','v3','path'],['d1','d2','d3'],'', 'DP O(n²) này tìm độ dài; khôi phục một dãy cần lưu predecessor.') ]});

registerConcept({id:'lcs',title:'LCS hai chuỗi',chapter:'graphs',summary:'dp[i][j] lưu độ dài chuỗi con chung dài nhất của hai tiền tố; ký tự bằng thì nối chéo.',caption:'Hai chuỗi → bảng DP tiền tố',level:'NÂNG CAO',code:['if (a[i-1] == b[j-1])','    dp[i][j] = dp[i-1][j-1] + 1;','else','    dp[i][j] = max(dp[i-1][j], dp[i][j-1]);'],lanes:[lane('CHUỖI A',[card('a','A B C D')]),lane('CHUỖI B',[card('b','A C D')]),lane('BẢNG',[card('dp','ô cuối = 3','LCS')])],frames:[
f('Tạo bảng tiền tố','Thêm hàng/cột rỗng để biểu diễn tiền tố độ dài 0.','dp[0][j] = dp[i][0] = 0',0,[['kích thước','(m+1) × (n+1)','Bảng',true]],null,['dp']),
f('Ký tự bằng nhau','Khi A[i-1] = B[j-1], nối ký tự đó vào LCS của hai tiền tố trước.','dp[i][j] = dp[i-1][j-1] + 1',1,[['A[i-1]','C','khớp',true],['B[j-1]','C','khớp',true]],null,['a','b']),
f('Khác nhau · lấy max hàng/cột','Nếu ký tự khác, bỏ một ký tự ở một trong hai chuỗi và giữ kết quả dài hơn.','max(dp[i-1][j], dp[i][j-1])',3,[['LCS','A C D','độ dài 3',true]], [lane('CHUỖI A',[card('a','A B C D')]),lane('CHUỖI B',[card('b','A C D')]),lane('KẾT QUẢ',[card('dp','A C D','một LCS')])],['dp'],[],[],'Một chuỗi con giữ thứ tự tương đối nhưng không bắt buộc liền kề.') ]});

registerConcept({id:'two-sum',title:'Hai con trỏ · Two Sum',chapter:'classics',summary:'Với dãy đã tăng, tổng nhỏ thì tăng left; tổng lớn thì giảm right.',caption:'Hai đầu mảng → điều chỉnh tổng',code:['int left = 0, right = n - 1;','while (left < right) {','    int sum = a[left] + a[right];','    if (sum == target) break;','    if (sum < target) ++left; else --right;','}'],lanes:[lane('DÃY ĐÃ XẾP',[card('a0','1'),card('a1','2'),card('a2','4'),card('a3','7'),card('a4','11')]),lane('MỤC TIÊU',[card('t','target = 9')])],frames:[
f('Chọn hai đầu','Tổng 1 + 11 = 12 lớn hơn 9; cần giảm right để tổng nhỏ lại.','1 + 11 > 9',4,[['left',0,'Giá trị 1',true],['right',4,'Giá trị 11',true],['sum',12,'Quá lớn',true]],null,['a0','a4']),
f('Dịch right sang trái','1 + 7 = 8 nhỏ hơn 9; tăng left để nâng tổng.','1 + 7 < 9',4,[['left',0,'Giữ',false],['right',3,'Giá trị 7',true],['sum',8,'Quá nhỏ',true]],null,['a0','a3']),
f('Tìm được cặp 2 và 7','2 + 7 = 9, hai con trỏ dừng; trả về hai vị trí.','indices = (1, 3)',3,[['a[left]',2,'Chỉ số 1',true],['a[right]',7,'Chỉ số 3',true],['sum',9,'Đúng target',true]],null,['a1','a3'],[],[],'Cách hai con trỏ cần mảng đã sắp xếp; hash map phù hợp khi cần giữ mảng gốc O(n).') ]});

registerConcept({id:'knapsack-classic',title:'Bài toán cái túi',chapter:'classics',summary:'Chọn hoặc bỏ từng món để tối đa hóa giá trị mà tổng khối lượng không vượt sức chứa.',caption:'Món đồ → giới hạn sức chứa',level:'NÂNG CAO',code:['struct Item { int weight; int value; };','vector<Item> items = {{2, 3}, {3, 4}, {4, 5}};','int capacity = 5;','vector<int> dp(capacity + 1, 0);','for (const Item& item : items)','    for (int w = capacity; w >= item.weight; --w)','        dp[w] = max(dp[w], dp[w - item.weight] + item.value);'],lanes:[lane('MÓN',[card('i1','2kg · 3đ'),card('i2','3kg · 4đ'),card('i3','4kg · 5đ')]),lane('BA LÔ',[card('bag','W = 5kg · giá trị tối đa 7')])],frames:[
f('Xét món 2kg · 3 điểm','Món 1 nằm vừa sức chứa từ 2 đến 5; giá trị tạm là 3.','dp[2..5] = 3',5,[['item','(2,3)','Khối lượng, giá trị',true]],null,['i1']),
f('Kết hợp món 2 với món 1','Sức chứa 5 nhận cả hai món: tổng 5kg và 7 điểm.','2 + 3 = 5kg · 3 + 4 = 7đ',6,[['đang chọn','món 1 + món 2','Tổng 5kg',true],['giá trị',7,'Tối ưu hiện tại',true]],null,['i1','i2']),
f('Món 3 không cải thiện W=5','Món 3 cho 5 điểm ở 4kg, nhưng 7 điểm từ hai món vẫn tốt hơn tại 5kg.','best = 7 điểm',6,[['đáp án','món 1 + 2','5kg · 7đ',true]],null,['i1','i2'],['i3'],'', 'Mỗi món chỉ dùng một lần vì vòng sức chứa chạy giảm dần.') ]});

registerConcept({id:'encapsulation-inheritance',title:'Đóng gói và kế thừa',chapter:'classics',summary:'Dữ liệu riêng được giữ trong Animal; Dog kế thừa giao diện speak() và thêm bark() công khai.',caption:'Animal → Dog · phạm vi truy cập và hành vi',code:[
  '#include <iostream>','#include <string>','using namespace std;','',
  'class Animal {','private:','    string name;','protected:','    string nameLabel() const {','        return name;','    }','public:','    explicit Animal(const string& value) : name(value) {}','    void speak() const {','        cout << nameLabel() << " makes a sound\\n";','    }','};','',
  'class Dog : public Animal {','public:','    using Animal::Animal;','    void bark() const {','        cout << nameLabel() << " barks\\n";','    }','};','',
  'int main() {','    Dog dog("Milo");','    dog.speak();','    dog.bark();','    return 0;','}'
],lanes:[
  lane('ANIMAL',[card('base','Animal','lớp cha'),card('name','private · name'),card('nameLabel','protected · nameLabel()'),card('speak','public · speak()')]),
  lane('DOG',[card('child','Dog : public Animal','lớp con'),card('bark','public · bark()','hành vi thêm')])
],frames:[
  f('Giữ name ở phạm vi private','name chỉ được đọc trực tiếp trong Animal; mã bên ngoài và lớp Dog không truy cập thẳng vào trường này.','private · name',6,[['name','private','Chỉ lớp Animal đọc trực tiếp',true],['nameLabel()','protected','Cổng truy cập cho lớp con',false]],null,['name']),
  f('Tạo helper protected','nameLabel() được lớp Dog gọi, còn mã bên ngoài không gọi trực tiếp được.','protected · nameLabel()',8,[['nameLabel()','protected','Animal và lớp con dùng được',true],['name','private','Ẩn bên trong Animal',false]],null,['nameLabel']),
  f('Công khai speak()','Animal cung cấp speak() làm giao diện công khai; phần cài đặt dùng helper để đọc name.','public · speak()',13,[['speak()','public','Giao diện lớp cha',true],['nameLabel()','protected','Dùng bên trong lớp',false]],null,['speak']),
  f('Kế thừa công khai Animal','Dog là một Animal; nó kế thừa speak() và các thành viên protected phù hợp, không truy cập trực tiếp name private.','class Dog : public Animal',18,[['quan hệ','Dog is-a Animal','Kế thừa công khai',true],['name','private','Không truy cập trực tiếp',false]],null,['base','child']),
  f('Khai báo bark() công khai','public: đặt bark() ở giao diện bên ngoài của Dog, vì vậy main có thể gọi dog.bark().','public · bark()',21,[['bark()','public','main gọi được',true],['nameLabel()','protected','Dog dùng bên trong',false]],null,['bark']),
  f('Tạo đối tượng Dog','using Animal::Animal cho phép Dog dùng constructor của Animal; name nhận giá trị Milo.','Dog dog("Milo")',27,[['đối tượng','Dog dog','Vừa tạo',true],['name','Milo','Lưu private trong Animal',false]],null,['child','name'],[],[],'Dog dùng constructor kế thừa từ Animal.',{runtime:{object:'Dog("Milo")',call:'main()',output:[]}}),
  f('Gọi speak() kế thừa','Lệnh dog.speak() chọn hàm public được kế thừa từ Animal.','dog.speak()',28,[['đối tượng','Dog dog','Đang gọi phương thức',false],['phương thức','Animal::speak()','Được kế thừa',true]],null,['speak'],[],[],'Luồng gọi đi từ main vào phương thức lớp cha.',{runtime:{object:'Dog("Milo")',call:'main() → Animal::speak()',output:[]}}),
  f('Animal::speak() in kết quả','Phương thức gọi nameLabel() trong phạm vi lớp rồi ghi “Milo makes a sound” ra cout.','cout · Milo makes a sound',14,[['nameLabel()','Milo','Đọc qua lớp Animal',true],['cout','makes a sound','Đã in',true]],null,['speak','nameLabel'],[],[],'name vẫn private; helper protected làm cầu nối an toàn.',{runtime:{object:'Dog("Milo")',call:'Animal::speak()',output:['Milo makes a sound']}}),
  f('Trở về main sau speak()','Dấu ngoặc đóng kết thúc speak(); luồng điều khiển quay lại ngay sau lệnh gọi.','return · Animal::speak()',15,[['phương thức','Animal::speak()','Đã trả về main',true],['stdout','Milo makes a sound','Giữ kết quả',false]],null,['speak'],[],[],'Đầu ra đã in vẫn được giữ trong console.',{runtime:{object:'Dog("Milo")',call:'Animal::speak() → main',output:['Milo makes a sound']}}),
  f('Gọi bark() của Dog','main gọi bark() công khai được khai báo riêng trong lớp Dog.','dog.bark()',29,[['đối tượng','Dog dog','Đang gọi phương thức',false],['phương thức','Dog::bark()','Hành vi lớp con',true]],null,['bark'],[],[],'Luồng gọi đi từ main vào phương thức của lớp con.',{runtime:{object:'Dog("Milo")',call:'main() → Dog::bark()',output:['Milo makes a sound']}}),
  f('Dog::bark() in kết quả','Dog dùng helper protected để đọc tên, sau đó tự bổ sung hành vi bark().','cout · Milo barks',22,[['nameLabel()','Milo','Đọc qua helper',true],['cout','barks','Đã in',true]],null,['bark','nameLabel'],[],[],'Dog dùng được helper protected nhưng không chạm trực tiếp vào name private.',{runtime:{object:'Dog("Milo")',call:'Dog::bark()',output:['Milo makes a sound','Milo barks']}}),
  f('Trở về main sau bark()','Dấu ngoặc đóng kết thúc bark(); cả hai dòng đầu ra vẫn còn trong console.','return · Dog::bark()',23,[['phương thức','Dog::bark()','Đã trả về main',true],['stdout','2 dòng','Đã in đủ',false]],null,['bark'],[],[],'Cả hai lời gọi đều đi qua hàm public.',{runtime:{object:'Dog("Milo")',call:'Dog::bark() → main',output:['Milo makes a sound','Milo barks']}}),
  f('Kết thúc main','return 0 kết thúc chương trình sau khi hai phương thức đã chạy.','return 0',30,[['đối tượng','Dog dog','Đã gọi đủ hai hàm',true],['stdout','2 dòng','Kết quả chương trình',true]],null,['dog'],[],[],'Chương trình C++17 hoàn chỉnh đã kết thúc.',{runtime:{object:'Dog("Milo")',call:'main() → return 0',output:['Milo makes a sound','Milo barks']}}),
  f('Thoát chương trình','Dấu ngoặc đóng kết thúc main; sơ đồ lớp và hai dòng stdout vẫn được giữ để xem kết quả cuối.','}',31,[['kết quả','thoát thành công','return 0',true],['stdout','2 dòng','Kết quả chương trình',true]],null,['dog'],[],[],'',{runtime:{object:'Dog("Milo")',call:'main() → kết thúc',output:['Milo makes a sound','Milo barks']}})
]});
registerConcept({id:'polymorphism',title:'Đa hình',chapter:'classics',summary:'Lời gọi area() qua con trỏ Shape chạy Rectangle::area() vì kiểu đối tượng thật là Rectangle.',caption:'Shape* → đối tượng Rectangle → dispatch ảo',code:[
  '#include <iostream>','using namespace std;','class Shape {','public:','    virtual double area() const = 0;','    virtual ~Shape() = default;','};','',
  'class Rectangle final : public Shape {','    double width;','    double height;','public:','    Rectangle(double w, double h) : width(w), height(h) {}','    double area() const override {','        return width * height;','    }','};','',
  'int main() {','    Rectangle rectangle(4, 3);','    Shape* shape = &rectangle;','    cout << shape->area() << \'\\n\';','    return 0;','}'
],lanes:[
  lane('KIỂU TĨNH',[card('ptr','Shape* shape','giao diện lớp cha')]),
  lane('KIỂU ĐỘNG',[card('obj','Rectangle','đối tượng thật · 4 × 3')]),
  lane('DISPATCH ẢO',[card('method','area()','chọn Rectangle::area()'),card('out','12','kết quả in')])
],frames:[
  f('Khai báo giao diện Shape','area() là hàm ảo thuần; Shape quy định thao tác chung và không tạo đối tượng trực tiếp.','virtual area() = 0',4,[['Shape','abstract','Không tạo trực tiếp',true],['area()','virtual','Giao diện lớp cha',true]],null,['shape']),
  f('Rectangle cài đặt area()','Rectangle cung cấp hàm area() với override; kiểu trả về và const khớp với hợp đồng của Shape.','area() override',13,[['lớp cha','Shape','Hợp đồng ảo',false],['lớp con','Rectangle','Cài đặt cụ thể',true]],null,['rect','method'],['shape']),
  f('Tạo hình chữ nhật','Đối tượng thật có chiều rộng 4 và chiều cao 3; vùng nhớ do biến cục bộ quản lý.','Rectangle(4, 3)',19,[['đối tượng','Rectangle','Đang tạo',true],['width',4,'Chiều rộng',false],['height',3,'Chiều cao',false]],null,['obj'],[],[],'Đối tượng nằm trong phạm vi main; không cần cấp phát động.' ,{runtime:{object:'Rectangle(4, 3)',call:'main()',output:[]}}),
  f('Gắn con trỏ lớp cha','shape có kiểu tĩnh Shape* nhưng địa chỉ trỏ tới rectangle, nên kiểu động vẫn là Rectangle.','Shape* shape = &rectangle',20,[['kiểu tĩnh','Shape*','Kiểu khai báo',true],['kiểu động','Rectangle','Đối tượng thật',true],['địa chỉ','&rectangle','Không sở hữu object',false]],null,['ptr','obj'],[],[],'Con trỏ không sở hữu đối tượng; rectangle vẫn còn sống trong main.',{runtime:{object:'Rectangle(4, 3)',call:'main() → shape trỏ tới rectangle',output:[]}}),
  f('Gọi area() qua Shape*','Cú pháp gọi dùng giao diện lớp cha; compiler cho phép vì area() được khai báo virtual.','shape->area()',21,[['con trỏ','Shape*','Giao diện gọi',true],['đích','area()','Chọn theo kiểu thật',false]],null,['ptr','method'],[],[],'Lệnh gọi chưa quyết định cứng hàm Rectangle ở nơi gọi.',{runtime:{object:'Rectangle(4, 3)',call:'main() → shape->area()',output:[]}}),
  f('Dispatch tới Rectangle','Khi chạy, bảng hàm ảo chọn Rectangle::area() theo kiểu đối tượng thật, không theo kiểu tĩnh Shape*.','Shape* → Rectangle::area()',13,[['kiểu tĩnh','Shape*','Giữ nguyên',false],['kiểu động','Rectangle','Chọn hàm này',true],['hàm chạy','Rectangle::area()','Dispatch ảo',true]],null,['method','obj'],['ptr'],[],'Đây là dispatch động: cùng lời gọi qua Shape* có thể chạy hàm lớp con khác nhau.',{runtime:{object:'Rectangle(4, 3)',call:'main() → Rectangle::area()',output:[]}}),
  f('Tính diện tích','Phần cài đặt lớp con nhân width × height; 4 × 3 tạo giá trị 12.','width * height = 12',14,[['width',4,'Thuộc tính Rectangle',false],['height',3,'Thuộc tính Rectangle',false],['diện tích',12,'Giá trị trả về',true]],null,['rect','method'],[],[],'Hàm chạy là Rectangle::area() dù con trỏ có kiểu Shape*.',{runtime:{object:'Rectangle(4, 3)',call:'Rectangle::area()',output:[]}}),
  f('Trả 12 về nơi gọi','Giá trị double 12 rời Rectangle::area() và quay về biểu thức shape->area() trong main.','return 12',15,[['hàm','Rectangle::area()','Đã trả về',true],['giá trị',12,'Quay lại main',true]],null,['method','out'],[],[],'Dispatch kết thúc sau khi hàm override trả giá trị.',{runtime:{object:'Rectangle(4, 3)',call:'Rectangle::area() → main()',output:[]}}),
  f('In diện tích','cout nhận giá trị 12 từ lời gọi ảo và in ra stdout.','cout << 12',21,[['shape->area()',12,'Giá trị nhận được',true],['stdout','12','Đã in',true]],null,['out','ptr'],[],[],'Kết quả tính từ lớp con đi qua giao diện lớp cha về nơi gọi.',{runtime:{object:'Rectangle(4, 3)',call:'main()',output:['12']}}),
  f('Kết thúc chương trình','return 0 kết thúc main; object cục bộ hết vòng đời và output vẫn được giữ lại để xem.','return 0',22,[['kết quả','12','Diện tích Rectangle',true],['trạng thái','hoàn tất','main đã kết thúc',true]],null,['out'],['ptr','obj','method'],[],'',{runtime:{object:'Rectangle(4, 3)',call:'main() → kết thúc',output:['12']}})
]});

registerConcept({id:'oop-summary',title:'Bài tập OOP tổng hợp',chapter:'classics',summary:'Rectangle đóng gói dữ liệu trong lớp con; lời gọi area() qua Shape& chạy hàm override và trả diện tích 12.',caption:'Lớp trừu tượng → lớp cụ thể → đối tượng → kết quả',code:[
  '#include <iostream>','using namespace std;','class Shape {','public:','    virtual double area() const = 0;','    virtual ~Shape() = default;','};','',
  'class Rectangle final : public Shape {','private:','    double width;','    double height;','public:','    Rectangle(double w, double h) : width(w), height(h) {}','    double area() const override {','        return width * height;','    }','};','',
  'int main() {','    Rectangle rectangle(4, 3);','    Shape& item = rectangle;','    cout << item.area() << \'\\n\';','    return 0;','}'
],lanes:[
  lane('LỚP CHA',[card('shape','Shape','giao diện area() ảo')]),
  lane('LỚP CON',[card('rect','Rectangle','private · width, height')]),
  lane('ĐỐI TƯỢNG',[card('object','rectangle','4 × 3')]),
  lane('KẾT QUẢ',[card('out','12','area()')])
],frames:[
  f('Khai báo hợp đồng Shape','Shape yêu cầu các lớp cụ thể cung cấp area(); hàm ảo thuần khiến Shape không thể tạo trực tiếp.','virtual area() = 0',4,[['Shape','abstract','Không tạo trực tiếp',true],['area()','virtual','Hợp đồng lớp cha',true]],null,['shape']),
  f('Đóng gói chiều rộng','width là dữ liệu private; mã bên ngoài chỉ tương tác qua constructor và giao diện area().','private · width',10,[['width',4,'Chỉ Rectangle truy cập trực tiếp',true],['height',3,'Đang giữ kín',false]],null,['rect'],['shape']),
  f('Khởi tạo thuộc tính','Constructor nhận w, h rồi gán vào hai trường riêng width và height.','width = 4 · height = 3',13,[['w',4,'Tham số constructor',true],['h',3,'Tham số constructor',true],['width',4,'Thuộc tính private',false],['height',3,'Thuộc tính private',false]],null,['rect']),
  f('Override giao diện area()','Rectangle triển khai area() với đúng kiểu trả về, const và tên hàm của lớp cha.','area() override',14,[['Shape::area()','virtual','Hàm cần cài đặt',false],['Rectangle::area()','override','Cài đặt lớp con',true]],null,['rect','shape']),
  f('Tạo đối tượng Rectangle','main tạo một đối tượng cục bộ; constructor lưu hai kích thước 4 và 3 vào dữ liệu private.','Rectangle rectangle(4, 3)',20,[['đối tượng','Rectangle','Đang tạo',true],['width',4,'private',false],['height',3,'private',false]],null,['object'],[],[],'Đối tượng cục bộ được tự dọn khi rời main.',{runtime:{object:'Rectangle(4, 3)',call:'main()',output:[]}}),
  f('Gắn tham chiếu Shape&','item có kiểu tĩnh Shape&, nhưng tham chiếu tới đúng đối tượng Rectangle vừa tạo.','Shape& item = rectangle',21,[['kiểu tĩnh','Shape&','Giao diện gọi',true],['kiểu động','Rectangle','Đối tượng thật',true],['đối tượng','rectangle','Vẫn còn sống',false]],null,['shape','object'],[],[],'Tham chiếu không tạo bản sao và không sở hữu đối tượng.',{runtime:{object:'Rectangle(4, 3)',call:'main() → item tham chiếu rectangle',output:[]}}),
  f('Gọi item.area()','main gọi hàm qua giao diện Shape&; area() đã được đánh dấu virtual.','item.area()',22,[['tham chiếu','Shape&','Kiểu tĩnh',true],['hàm','area()','Chọn theo kiểu thật',false]],null,['shape','out'],[],[],'Tên hàm tại nơi gọi không cần nhắc trực tiếp Rectangle.',{runtime:{object:'Rectangle(4, 3)',call:'main() → item.area()',output:[]}}),
  f('Dispatch sang Rectangle','Kiểu động của item là Rectangle nên virtual dispatch chọn Rectangle::area(), không có chuyển đổi sang đối tượng Shape mới.','Shape& → Rectangle::area()',14,[['kiểu tĩnh','Shape&','Giữ nguyên',false],['kiểu động','Rectangle','Chọn cài đặt',true],['hàm chạy','Rectangle::area()','Dispatch ảo',true]],null,['rect','out'],['shape'],[],'Đa hình dựa vào kiểu đối tượng thật tại thời điểm chạy.',{runtime:{object:'Rectangle(4, 3)',call:'main() → Rectangle::area()',output:[]}}),
  f('Đọc dữ liệu private','Hàm thành viên Rectangle đọc hai thuộc tính riêng rồi tính width × height = 12.','4 × 3 = 12',15,[['width',4,'Đọc bên trong Rectangle',false],['height',3,'Đọc bên trong Rectangle',false],['diện tích',12,'Giá trị trả về',true]],null,['rect','out'],[],[],'Mã main không truy cập trực tiếp vào width hoặc height.',{runtime:{object:'Rectangle(4, 3)',call:'Rectangle::area()',output:[]}}),
  f('Trả kết quả về main','Rectangle::area() trả 12 qua tham chiếu Shape& về nơi gọi.','return 12',15,[['hàm','Rectangle::area()','Đã trả',true],['giá trị',12,'Về main',true]],null,['out'],['rect'],[],'Hàm override trả cùng kiểu double như hợp đồng Shape.',{runtime:{object:'Rectangle(4, 3)',call:'Rectangle::area() → main()',output:[]}}),
  f('In diện tích','cout nhận kết quả của item.area() và ghi 12 ra stdout.','cout << 12',22,[['item.area()',12,'Giá trị nhận được',true],['stdout','12','Đã in',true]],null,['out'],[],[],'Đầu ra đến từ Rectangle::area() qua giao diện Shape&.',{runtime:{object:'Rectangle(4, 3)',call:'main()',output:['12']}}),
  f('Kết thúc chương trình','return 0 kết thúc main; kết quả 12 được giữ lại để xem sau khi object cục bộ hết vòng đời.','return 0',23,[['kết quả',12,'Diện tích Rectangle',true],['trạng thái','hoàn tất','main đã kết thúc',true]],null,['out'],['shape','rect','object'],[],'',{runtime:{object:'Rectangle(4, 3)',call:'main() → kết thúc',output:['12']}})
]});
