/* Explicit graph and dynamic-programming lessons added in the 91-lesson rollout. */
const lessonSourceLine=(lines,needle)=>lines.findIndex(line=>line.includes(needle));

const kruskalDsuCode=[
  '#include <algorithm>','#include <iostream>','#include <numeric>','#include <vector>','using namespace std;',
  'struct Edge { int u; int v; int weight; };','class DSU {','public:','    vector<int> parent, rank;',
  '    explicit DSU(int n) : parent(n), rank(n, 0) { iota(parent.begin(), parent.end(), 0); }',
  '    int find(int x) {','        if (parent[x] != x) parent[x] = find(parent[x]);','        return parent[x];','    }',
  '    bool unite(int a, int b) {','        a = find(a); b = find(b);','        if (a == b) return false;','        if (rank[a] < rank[b]) swap(a, b);','        parent[b] = a;','        if (rank[a] == rank[b]) ++rank[a];','        return true;','    }','};','int main() {','    DSU demo(5);',
  '    demo.find(0);','    demo.find(1);','    demo.unite(0, 1);','    demo.find(2);','    demo.find(3);','    demo.unite(2, 3);',
  '    demo.find(1);','    demo.find(2);','    demo.unite(0, 2);','    demo.find(3);','    demo.find(4);',
  '    demo.unite(3, 4);','    demo.find(4);','    demo.unite(1, 4);',
  '    DSU dsu(4);','    vector<Edge> edges{{0,1,1},{1,2,2},{0,2,3},{2,3,4},{1,3,5}};',
  '    sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) { return a.weight < b.weight; });',
  '    int total = 0;','    vector<Edge> chosen;','    for (const Edge& edge : edges) {','        if (dsu.unite(edge.u, edge.v)) {',
  '            chosen.push_back(edge);','            total += edge.weight;','        }','        if (chosen.size() == 3) break;','    }',
  "    cout << total << '\\n';",'    return 0;','}'
];
const krLine=needle=>lessonSourceLine(kruskalDsuCode,needle);
const dsuParent=[0,1,2,3,4],dsuRanks=[0,0,0,0,0],dsuForest=[];
const kruskalFrames=[];
function kruskalScene(phase,{parent=dsuParent,ranks=dsuRanks,forest=dsuForest,active=null,candidate=null,stage='dsu',edges=[],accepted=[],rejected=[],total=0,chosen=0,output=null}={}){
  return {graphAlgorithmView:{type:'kruskal-dsu',phase,stage,nodes:stage==='kruskal'?['A','B','C','D']:['A','B','C','D','E'],parent:[...parent],ranks:[...ranks],
    edges:edges.map(edge=>({...edge})),forest:forest.map(edge=>({...edge})),active,candidate:candidate?{...candidate}:null,accepted:accepted.map(edge=>({...edge})),rejected:rejected.map(edge=>({...edge})),total,chosen,output}};
}
function emitKruskal(title,detail,summary,line,phase,active=null,view={}){
  const parent=view.parent||dsuParent,ranks=view.ranks||dsuRanks;
  const vars=[['thao tác',phase,'Pha hiện tại',true],['đang xét',active??'—','Nút hoặc cạnh',active!==null],
    ['parent',parent.join(' '),'Gốc đại diện theo chỉ số',true],['rank',ranks.join(' '),'Độ cao ước lượng',true]];
  kruskalFrames.push({label:title,detail,summary,line,vars,scene:{heading:'DSU → Kruskal',...kruskalScene(phase,{...view,active})}});
}
const dsuEdge=(u,v,status='accepted',linkChild=null)=>({u,v,status,weight:null,linkChild});
emitKruskal('Tạo DSU cho năm nút','Mỗi nút bắt đầu làm gốc của chính nó; mọi rank bằng 0.','parent = [0,1,2,3,4]',krLine('DSU demo(5)'), 'initialize',null);
emitKruskal('Tìm gốc của A','find(0) trả 0 vì A đang là gốc của chính nó.','find(A) = A',krLine('demo.find(0)'), 'find', 'A');
emitKruskal('Tìm gốc của B','find(1) trả 1; A và B vẫn thuộc hai tập riêng.','find(B) = B',krLine('demo.find(1)'), 'find', 'B');
emitKruskal('Bắt đầu unite(A, B)','Hai gốc khác nhau nên union-by-rank có thể nối hai tập.','root(A) ≠ root(B)',krLine('demo.unite(0, 1)'), 'union-check','A—B',{candidate:dsuEdge('A','B','candidate','B')});
dsuParent[1]=0;dsuRanks[0]=1;dsuForest.push(dsuEdge('A','B'));
emitKruskal('Nối B vào gốc A','Hai rank bằng nhau nên parent[B] = A và rank[A] tăng lên 1.','parent[B] = A · rank[A] = 1',krLine('demo.unite(0, 1)'), 'union-join','A—B');
emitKruskal('Tìm gốc của C','C vẫn là gốc riêng trước phép hợp tiếp theo.','find(C) = C',krLine('demo.find(2)'), 'find','C');
emitKruskal('Tìm gốc của D','D cũng đang ở một tập riêng.','find(D) = D',krLine('demo.find(3)'), 'find','D');
emitKruskal('Bắt đầu unite(C, D)','C và D có cùng rank 0 nên phép hợp sẽ tăng rank của C.','root(C) ≠ root(D)',krLine('demo.unite(2, 3)'), 'union-check','C—D',{candidate:dsuEdge('C','D','candidate','D')});
dsuParent[3]=2;dsuRanks[2]=1;dsuForest.push(dsuEdge('C','D'));
emitKruskal('Nối D vào gốc C','parent[D] trỏ tới C; cạnh C—D thể hiện hai nút cùng tập.','parent[D] = C · rank[C] = 1',krLine('demo.unite(2, 3)'), 'union-join','C—D');
emitKruskal('Tìm gốc của B','B đi một bước tới A; find trả đại diện A.','find(B) = A',krLine('demo.find(1)'), 'find','B');
emitKruskal('Tìm gốc của C','C là đại diện của tập thứ hai.','find(C) = C',krLine('demo.find(2)'), 'find','C');
emitKruskal('Bắt đầu unite(A, C)','Hai tập có cùng rank 1 nên gốc C sẽ nối vào gốc A.','root(A) ≠ root(C)',krLine('demo.unite(0, 2)'), 'union-check','A—C',{candidate:dsuEdge('A','C','candidate','C')});
dsuParent[2]=0;dsuRanks[0]=2;
dsuForest.push(dsuEdge('A','C'));
emitKruskal('Hợp nhất hai tập lớn','C trở thành con của A; D hiện đi theo đường D → C → A.','parent[C] = A · rank[A] = 2',krLine('demo.unite(0, 2)'), 'union-join','A—C');
emitKruskal('Lần theo đường từ D','find(3) đi qua C rồi tới A trước khi nén đường đi.','D → C → A',krLine('demo.find(3)'), 'path-before','D');
dsuParent[3]=0;
emitKruskal('Nén đường đi của D','find gán thẳng parent[D] = A để các lần tìm sau ngắn hơn.','parent[D] = A',krLine('demo.find(3)'), 'path-compress','D');
emitKruskal('Tìm gốc của E','E chưa nối vào các nút khác nên root(E) = E.','find(E) = E',krLine('demo.find(4)'), 'find','E');
dsuParent[4]=0;dsuForest.push(dsuEdge('D','E'));
emitKruskal('Nối tập của D với E','root(D) là A; E được nối vào gốc A có rank lớn hơn.','parent[E] = A',krLine('demo.unite(3, 4)'), 'union-join','D—E');
emitKruskal('Kiểm tra phép hợp trùng','B và E đã cùng gốc A nên unite trả false; không thêm cạnh chu trình.','root(B) = root(E) = A',krLine('demo.unite(1, 4)'), 'same-set','B—E',{candidate:dsuEdge('B','E','rejected')});

const kruskalEdges=[{u:'A',v:'B',weight:1,status:'pending'},{u:'B',v:'C',weight:2,status:'pending'},
  {u:'A',v:'C',weight:3,status:'pending'},{u:'C',v:'D',weight:4,status:'pending'},{u:'B',v:'D',weight:5,status:'pending'}];
const kruskalParent=[0,1,2,3],kruskalRanks=[0,0,0,0];
const picked=[],discarded=[];
const graphView=(phase,activeEdge=null,total=0,output=null)=>({stage:'kruskal',parent:kruskalParent,ranks:kruskalRanks,edges:kruskalEdges,forest:picked,candidate:activeEdge,
  accepted:picked,rejected:discarded,total,chosen:picked.length,output});
emitKruskal('Nạp các cạnh của đồ thị','Đồ thị có bốn đỉnh; mỗi cạnh mang một trọng số.','AB=1 · BC=2 · AC=3 · CD=4 · BD=5',krLine('vector<Edge> edges'), 'edge-list',null,graphView('edge-list'));
kruskalEdges.sort((a,b)=>a.weight-b.weight);
emitKruskal('Sắp cạnh theo trọng số','Kruskal xét cạnh nhẹ trước để tìm cây khung nhỏ nhất.','AB → BC → AC → CD → BD',krLine('sort(edges.begin()'), 'sorted-edges',null,graphView('sorted-edges'));
emitKruskal('Khởi tạo DSU và tổng','Mỗi đỉnh bắt đầu ở tập riêng; total = 0 và chưa chọn cạnh nào.','total = 0 · chosen = 0',krLine('DSU dsu(4)'), 'mst-initialize',null,graphView('mst-initialize'));
let mstTotal=0;
const ab={...kruskalEdges[0],status:'accepted'};kruskalEdges[0].status='accepted';kruskalParent[1]=0;kruskalRanks[0]=1;
emitKruskal('Nhận AB từ unite','Hai gốc khác nhau nên unite trả true; parent[B] nối về A.','unite(A,B) = true · parent[B] = A',krLine('if (dsu.unite'), 'accept', 'AB',graphView('accept',ab,mstTotal));
picked.push(ab);
emitKruskal('Ghi AB vào chosen','push_back ghi AB vào cây; tổng vẫn 0 trước lệnh cộng trọng số.','chosen = [AB] · total = 0',krLine('chosen.push_back'), 'push-edge','AB',graphView('push-edge',ab,mstTotal));
mstTotal=1;
emitKruskal('Cộng trọng số AB','Lệnh total += edge.weight cộng trọng số 1 của AB.','total = 1',krLine('total += edge.weight'), 'add-weight','AB',graphView('add-weight',ab,mstTotal));
const bc={...kruskalEdges[1],status:'accepted'};kruskalEdges[1].status='accepted';kruskalParent[2]=0;
emitKruskal('Nhận BC từ unite','B đã có gốc A; C có gốc riêng nên unite trả true và parent[C] = A.','unite(B,C) = true · parent[C] = A',krLine('if (dsu.unite'), 'accept','BC',graphView('accept',bc,mstTotal));
picked.push(bc);
emitKruskal('Ghi BC vào chosen','push_back thêm BC; total chưa đổi cho đến lệnh kế tiếp.','chosen = [AB, BC] · total = 1',krLine('chosen.push_back'), 'push-edge','BC',graphView('push-edge',bc,mstTotal));
mstTotal=3;
emitKruskal('Cộng trọng số BC','Lệnh total += edge.weight cộng 2, thành 1 + 2 = 3.','total = 3',krLine('total += edge.weight'), 'add-weight','BC',graphView('add-weight',bc,mstTotal));
const ac={...kruskalEdges[2],status:'rejected'};kruskalEdges[2].status='rejected';discarded.push(ac);
emitKruskal('Bỏ cạnh AC · tạo chu trình','A và C đã nối qua A—B—C nên unite trả false.','unite(A,C) = false · bỏ AC',krLine('if (dsu.unite'), 'reject','AC',graphView('reject',ac,mstTotal));
const cd={...kruskalEdges[3],status:'accepted'};kruskalEdges[3].status='accepted';kruskalParent[3]=0;
emitKruskal('Nhận CD từ unite','D ở tập riêng; unite trả true và nối parent[D] về A.','unite(C,D) = true · parent[D] = A',krLine('if (dsu.unite'), 'accept','CD',graphView('accept',cd,mstTotal));
picked.push(cd);
emitKruskal('Ghi CD vào chosen','push_back thêm CD; total vẫn là 3 cho đến khi cộng trọng số 4.','chosen = [AB, BC, CD] · total = 3',krLine('chosen.push_back'), 'push-edge','CD',graphView('push-edge',cd,mstTotal));
mstTotal=7;
emitKruskal('Cộng trọng số CD','Lệnh total += edge.weight cộng 4, nên tổng cuối là 7.','total = 3 + 4 = 7',krLine('total += edge.weight'), 'add-weight','CD',graphView('add-weight',cd,mstTotal));
emitKruskal('Kiểm tra đã đủ ba cạnh','chosen.size() == 3 là đúng nên không cần xét cạnh BD.','chosen.size() == 3 → true',krLine('if (chosen.size()'), 'chosen-check','CD',graphView('chosen-check',cd,mstTotal));
emitKruskal('Thoát vòng lặp bằng break','Nhánh điều kiện đúng chạy break; cây khung đã đủ n−1 cạnh.','break · chosen = 3',krLine('break;'), 'break','CD',graphView('break',cd,mstTotal));
emitKruskal('In tổng nhỏ nhất','cout ghi tổng 7 ra stdout và xuống dòng.','stdout = 7',krLine('cout << total'), 'output',null,graphView('output',null,mstTotal,7));
emitKruskal('Kết thúc main','return 0 kết thúc chương trình sau khi đã in kết quả.','main đã kết thúc',krLine('return 0;'), 'done',null,graphView('done',null,mstTotal,7));
registerConcept({id:'kruskal-dsu',title:'DSU và Kruskal',chapter:'graphs',summary:'DSU gộp các tập bằng union-by-rank và nén đường đi; Kruskal dùng nó để nhận cạnh nhẹ, bỏ cạnh tạo chu trình.',caption:'Tập rời → cây khung nhỏ nhất',level:'TRUNG CẤP',code:kruskalDsuCode,lanes:[],frames:kruskalFrames});

const topologicalCode=[
  '#include <iostream>','#include <queue>','#include <string>','#include <vector>','using namespace std;','int main() {',
  "    const vector<char> nodes{'A','B','C','D','E'};",
  '    const vector<vector<int>> graph{{2},{2,3},{4},{4},{}};',
  '    vector<int> indegree{0,0,2,1,2};','    queue<char> ready;','    string order;',
  '    for (char node : nodes) {',
  "        if (indegree[node - 'A'] == 0) ready.push(node);",'    }',
  '    while (!ready.empty()) {',
  '        char u = ready.front(); ready.pop(); order.push_back(u);',
  "        for (int v : graph[u - 'A']) {",'            --indegree[v];','            if (indegree[v] == 0) {',
  "                ready.push(static_cast<char>('A' + v));",'            }','        }','    }',
  "    cout << order << '\\n';",'    return 0;','}'
];
const topoLine=needle=>lessonSourceLine(topologicalCode,needle);
const topoEdges=[{u:'A',v:'C',status:'pending'},{u:'B',v:'C',status:'pending'},{u:'B',v:'D',status:'pending'},{u:'C',v:'E',status:'pending'},{u:'D',v:'E',status:'pending'}];
const topoFrames=[];
let topoIndegree=[0,0,2,1,2],topoQueue=[],topoOrder=[];
function topoState(phase,active=null,edge=null,output=null,nextEdge=null){return {graphAlgorithmView:{type:'topological-sort',phase,nodes:['A','B','C','D','E'],edges:topoEdges.map(item=>({...item})),indegree:[...topoIndegree],queue:[...topoQueue],order:[...topoOrder],active,activeEdge:edge?{...edge}:null,nextEdge:nextEdge?{...nextEdge}:null,output}};}
function emitTopo(title,detail,summary,line,phase,active=null,edge=null,output=null,nextEdge=null){
  topoFrames.push({label:title,detail,summary,line,vars:[['đỉnh',active??'—','Đỉnh đang xử lý',active!==null],['indegree',topoIndegree.join(' '),'Số cạnh đi vào còn lại',true],['queue',topoQueue.join(', ')||'rỗng','Các đỉnh sẵn sàng',true],['thứ tự',topoOrder.join(' ')||'chưa có','Kết quả topo hiện tại',topoOrder.length>0]],scene:{heading:'Kahn · Topological sort',...topoState(phase,active,edge,output,nextEdge)}});
}
emitTopo('Khởi tạo đồ thị và indegree','Cạnh đi theo A→C, B→C,D, C→E và D→E; indegree đếm cạnh đi vào.','indegree = [0,0,2,1,2]',topoLine('vector<int> indegree'),'initialize');
topoQueue=['A','B'];
emitTopo('Tìm đỉnh indegree 0','A và B có indegree bằng 0 nên nhánh điều kiện thêm cả hai vào queue.','queue = [A, B]',topoLine("if (indegree[node - 'A'] == 0)"),'seed');
topoQueue=['B'];topoOrder=['A'];
emitTopo('Lấy A khỏi queue và ghi vào order','A rời đầu queue, được nối vào thứ tự; cạnh A→C là cạnh kế tiếp.','order = A',topoLine('char u = ready.front()'),'dequeue','A',null,null,topoEdges[0]);
topoIndegree[2]=1;topoEdges[0].status='processed';
emitTopo('Giảm indegree C qua A→C','C còn cạnh B→C nên indegree giảm từ 2 xuống 1.','indegree[C] = 2 → 1',topoLine('--indegree[v]'),'decrement','A',topoEdges[0]);
emitTopo('Kiểm tra C đã sẵn sàng chưa','Điều kiện sai vì indegree[C] = 1; C chưa được đưa vào queue.','1 != 0 · queue = [B]',topoLine('if (indegree[v] == 0)'),'condition','A',topoEdges[0]);
topoQueue=[];topoOrder=['A','B'];
emitTopo('Lấy B khỏi queue và ghi vào order','B là đỉnh sẵn sàng tiếp theo; cạnh B→C được xét trước B→D.','order = A B',topoLine('char u = ready.front()'),'dequeue','B',null,null,topoEdges[1]);
topoIndegree[2]=0;topoEdges[1].status='processed';
emitTopo('Giảm indegree C qua B→C','C mất cạnh đi vào cuối cùng nên indegree chuyển từ 1 xuống 0.','indegree[C] = 1 → 0',topoLine('--indegree[v]'),'decrement','B',topoEdges[1]);
emitTopo('Kiểm tra C đã sẵn sàng','Điều kiện đúng vì indegree[C] = 0; bước này chỉ quyết định nhánh.','0 == 0 · enqueue C kế tiếp',topoLine('if (indegree[v] == 0)'),'condition','B',topoEdges[1]);
topoQueue=['C'];
emitTopo('Đưa C vào cuối queue','C được nối sau các đỉnh đang chờ; tiếp tục xét cạnh B→D.','queue = [C]',topoLine("ready.push(static_cast<char>('A' + v))"),'enqueue','B',topoEdges[1],null,topoEdges[2]);
topoIndegree[3]=0;topoEdges[2].status='processed';
emitTopo('Giảm indegree D qua B→D','D chỉ có cạnh B→D nên indegree chuyển từ 1 xuống 0.','indegree[D] = 1 → 0',topoLine('--indegree[v]'),'decrement','B',topoEdges[2]);
emitTopo('Kiểm tra D đã sẵn sàng','Điều kiện đúng vì indegree[D] = 0; bước này chưa enqueue.','0 == 0 · enqueue D kế tiếp',topoLine('if (indegree[v] == 0)'),'condition','B',topoEdges[2]);
topoQueue=['C','D'];
emitTopo('Đưa D vào cuối queue','C đứng trước D vì được giải phóng trước.','queue = [C, D]',topoLine("ready.push(static_cast<char>('A' + v))"),'enqueue','B',topoEdges[2]);
topoQueue=['D'];topoOrder=['A','B','C'];
emitTopo('Lấy C khỏi queue và ghi vào order','C được xử lý trước D; cạnh C→E vẫn còn làm indegree[E] bằng 2.','order = A B C',topoLine('char u = ready.front()'),'dequeue','C',null,null,topoEdges[3]);
topoIndegree[4]=1;topoEdges[3].status='processed';
emitTopo('Giảm indegree E qua C→E','E còn cạnh D→E nên indegree giảm từ 2 xuống 1.','indegree[E] = 2 → 1',topoLine('--indegree[v]'),'decrement','C',topoEdges[3]);
emitTopo('Kiểm tra E đã sẵn sàng chưa','Điều kiện sai vì indegree[E] = 1; E vẫn phải chờ cạnh D→E.','1 != 0 · queue = [D]',topoLine('if (indegree[v] == 0)'),'condition','C',topoEdges[3]);
topoQueue=[];topoOrder=['A','B','C','D'];
emitTopo('Lấy D khỏi queue và ghi vào order','D đứng đầu queue; cạnh D→E sẽ làm lần cập nhật indegree cuối.','order = A B C D',topoLine('char u = ready.front()'),'dequeue','D',null,null,topoEdges[4]);
topoIndegree[4]=0;topoEdges[4].status='processed';
emitTopo('Giảm indegree E qua D→E','Không còn cạnh đi vào E sau lần giảm này.','indegree[E] = 1 → 0',topoLine('--indegree[v]'),'decrement','D',topoEdges[4]);
emitTopo('Kiểm tra E đã sẵn sàng','Điều kiện đúng vì indegree[E] = 0; bước kế tiếp mới thêm E.','0 == 0 · enqueue E kế tiếp',topoLine('if (indegree[v] == 0)'),'condition','D',topoEdges[4]);
topoQueue=['E'];
emitTopo('Đưa E vào cuối queue','E là đỉnh còn lại duy nhất và sẽ được xử lý sau.','queue = [E]',topoLine("ready.push(static_cast<char>('A' + v))"),'enqueue','D',topoEdges[4]);
topoQueue=[];topoOrder=['A','B','C','D','E'];
emitTopo('Lấy E khỏi queue và ghi vào order','E hoàn tất chuỗi thứ tự topo; queue vừa rỗng.','order = A B C D E',topoLine('char u = ready.front()'),'dequeue','E');
emitTopo('Queue rỗng · thoát vòng lặp','Điều kiện while sai; toàn bộ năm đỉnh đã được xử lý.','ready.empty() = true · order = ABCDE',topoLine('while (!ready.empty())'),'loop-exit','E');
emitTopo('In thứ tự topo','cout ghi ABCDE và newline ra stdout.','stdout = ABCDE',topoLine('cout << order'),'output','E',null,'ABCDE');
emitTopo('Kết thúc main','return 0 kết thúc chương trình sau khi đã in kết quả.','main đã kết thúc',topoLine('return 0;'),'done','E',null,'ABCDE');
registerConcept({id:'topological-sort',title:'Sắp xếp topo',chapter:'graphs',summary:'Thuật toán Kahn lấy đỉnh indegree 0, xóa các cạnh đi ra và thêm đỉnh mới sẵn sàng vào queue.',caption:'Indegree → queue → thứ tự',level:'TRUNG CẤP',code:topologicalCode,lanes:[],frames:topoFrames});

const editDistanceCode=[
  '#include <algorithm>','#include <iostream>','#include <string>','#include <vector>','using namespace std;','int main() {',
  '    const string source = "CAT";','    const string target = "CUT";',
  '    const int n = static_cast<int>(source.size()), m = static_cast<int>(target.size());',
  '    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));',
  '    for (int i = 0; i <= n; ++i) dp[i][0] = i;','    for (int j = 0; j <= m; ++j) dp[0][j] = j;',
  '    for (int i = 1; i <= n; ++i) {','        for (int j = 1; j <= m; ++j) {',
  '            if (source[i - 1] == target[j - 1]) dp[i][j] = dp[i - 1][j - 1];',
  '            else dp[i][j] = 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});','        }','    }',
  '    const int distance = dp[n][m];','    int i = n, j = m;','    while (i > 0 || j > 0) {',
  '        if (i > 0 && j > 0 && source[i - 1] == target[j - 1] && dp[i][j] == dp[i - 1][j - 1]) { --i; --j; }',
  '        else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + 1) { --i; --j; }',
  '        else if (i > 0 && dp[i][j] == dp[i - 1][j] + 1) --i;','        else --j;','    }',
  "    cout << distance << '\\n';",'    return 0;','}'
];
const editLine=needle=>lessonSourceLine(editDistanceCode,needle);
const editFrames=[],editCells=[{row:0,col:0}],editTrace=[];
let editDp=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
function editScene(phase,active=null,{completed=editCells,trace=editTrace,operation='',value=null,distance=null,output=null}={}){
  return {dpAlgorithmView:{type:'edit-distance',phase,source:'CAT',target:'CUT',rows:['∅','C','A','T'],columns:['∅','C','U','T'],dp:editDp.map(row=>[...row]),active:active?{...active}:null,
    cursor:active?{...active}:(['print','done'].includes(phase)&&trace.length?{...trace[trace.length-1]}:null),
    completed:completed.map(cell=>({...cell})),trace:trace.map(cell=>({...cell})),operation,value,distance,output}};
}
function emitEdit(title,detail,summary,line,phase,active=null,vars=[],options={}){
  editFrames.push({label:title,detail,summary,line,vars:vars.slice(0,4),scene:{heading:'Edit distance · Levenshtein',...editScene(phase,active,options)}});
}
emitEdit('Tạo bảng DP 4 × 4','Hàng đầu và cột đầu biểu diễn so sánh chuỗi với tiền tố rỗng.','dp có chỉ số 0..3',editLine('vector<vector<int>> dp'), 'initialize',null,[['source','CAT','Chuỗi ban đầu',true],['target','CUT','Chuỗi cần đổi',true],['kích thước','4 × 4','Bao gồm tiền tố rỗng',true]]);
editDp=[[0,0,0,0],[1,0,0,0],[2,0,0,0],[3,0,0,0]];editCells.push({row:1,col:0},{row:2,col:0},{row:3,col:0});
emitEdit('Khởi tạo cột đầu','dp[i][0]=i là xóa i ký tự để về tiền tố rỗng của chuỗi đích.','cột gốc = 0,1,2,3',editLine('for (int i = 0; i <= n'), 'base-column',null,[['i','0..3','Độ dài tiền tố source',true],['dp[3][0]','3','Xóa CAT',true]],{completed:editCells,operation:'dp[i][0] = i'});
editDp[0]=[0,1,2,3];editCells.push({row:0,col:1},{row:0,col:2},{row:0,col:3});
emitEdit('Khởi tạo hàng đầu','dp[0][j]=j là chèn j ký tự từ tiền tố rỗng của chuỗi gốc.','hàng gốc = 0,1,2,3',editLine('for (int j = 0; j <= m'), 'base-row',null,[['j','0..3','Độ dài tiền tố target',true],['dp[0][3]','3','Chèn CUT',true]],{completed:editCells,operation:'dp[0][j] = j'});
const editSpecs=[
  {i:1,j:1,a:'C',b:'C',value:0,equal:true,calc:'ký tự bằng nhau · chép dp[0][0] = 0'},
  {i:1,j:2,a:'C',b:'U',value:1,equal:false,calc:'min(xóa 2, chèn 0, thay 0) + 1 = 1'},
  {i:1,j:3,a:'C',b:'T',value:2,equal:false,calc:'min(xóa 3, chèn 1, thay 2) + 1 = 2'},
  {i:2,j:1,a:'A',b:'C',value:1,equal:false,calc:'min(xóa 0, chèn 3, thay 1) + 1 = 1'},
  {i:2,j:2,a:'A',b:'U',value:1,equal:false,calc:'min(xóa 1, chèn 1, thay 0) + 1 = 1'},
  {i:2,j:3,a:'A',b:'T',value:2,equal:false,calc:'min(xóa 2, chèn 1, thay 1) + 1 = 2'},
  {i:3,j:1,a:'T',b:'C',value:2,equal:false,calc:'min(xóa 1, chèn 4, thay 2) + 1 = 2'},
  {i:3,j:2,a:'T',b:'U',value:2,equal:false,calc:'min(xóa 1, chèn 2, thay 1) + 1 = 2'},
  {i:3,j:3,a:'T',b:'T',value:1,equal:true,calc:'ký tự bằng nhau · chép dp[2][2] = 1'}
];
for(const spec of editSpecs){
  editDp[spec.i][spec.j]=spec.value;editCells.push({row:spec.i,col:spec.j});
  const line=editLine(spec.equal?'if (source[i - 1]':'else dp[i][j]');
  emitEdit(`Tính dp[${spec.i}][${spec.j}]` ,`So sánh ${spec.a} với ${spec.b}; ${spec.calc}.`,`${spec.a} / ${spec.b} → ${spec.value}`,line,spec.equal?'match':'edit',{row:spec.i,col:spec.j},
    [['i',spec.i,'Độ dài tiền tố source',true],['j',spec.j,'Độ dài tiền tố target',true],['ký tự',`${spec.a} / ${spec.b}`,'Cặp đang so',true],['dp[i][j]',spec.value,'Chi phí nhỏ nhất',true]],{completed:editCells,operation:spec.calc,value:spec.value});
}
emitEdit('Đọc khoảng cách cuối','dp[3][3] là số thao tác tối thiểu để đổi CAT thành CUT.','distance = dp[3][3] = 1',editLine('const int distance'), 'result',{row:3,col:3},[['source','CAT','Chuỗi ban đầu',true],['target','CUT','Chuỗi đích',true],['distance',1,'Số thao tác tối thiểu',true]],{completed:editCells,operation:'khoảng cách Levenshtein',value:1,distance:1});
editTrace.push({row:3,col:3});
emitEdit('Bắt đầu truy vết ngược','Bắt đầu từ dp[3][3]; đi theo ô đã tạo ra giá trị hiện tại.','(3,3) → (2,2)',editLine('while (i > 0'), 'trace-start',{row:3,col:3},[['i',3,'Tiền tố source',true],['j',3,'Tiền tố target',true],['thao tác','đang truy vết','Từ phải sang trái',true]],{completed:editCells,trace:editTrace,operation:'điểm bắt đầu',distance:1});
editTrace.push({row:2,col:2});
emitEdit('Giữ ký tự T trùng nhau','T ở hai chuỗi giống nhau; đi chéo từ dp[3][3] về dp[2][2] mà không tăng chi phí.','T = T · không thêm thao tác',editLine('source[i - 1] == target[j - 1] && dp'), 'trace-match',{row:2,col:2},[['ký tự','T = T','Khớp',true],['chi phí','0','Không tăng',true],['đường đi','(3,3) → (2,2)','Đi chéo',true]],{completed:editCells,trace:editTrace,operation:'giữ T',distance:1});
editTrace.push({row:1,col:1});
emitEdit('Thay A bằng U','dp[2][2] = dp[1][1] + 1; truy vết ghi nhận một phép thay ký tự.','A → U · +1',editLine('else if (i > 0 && j > 0'), 'trace-replace',{row:1,col:1},[['ký tự','A → U','Thay một ký tự',true],['chi phí',1,'Phép thay duy nhất',true],['đường đi','(2,2) → (1,1)','Đi chéo',true]],{completed:editCells,trace:editTrace,operation:'thay A bằng U',distance:1});
editTrace.push({row:0,col:0});
emitEdit('Giữ ký tự C trùng nhau','C khớp C ở đầu hai chuỗi; truy vết tới gốc (0,0).','C = C · truy vết xong',editLine('source[i - 1] == target[j - 1] && dp'), 'trace-match',{row:0,col:0},[['ký tự','C = C','Khớp',true],['gốc','(0,0)','Đã về điểm đầu',true],['thao tác','1 phép thay','A → U',true]],{completed:editCells,trace:editTrace,operation:'giữ C',distance:1});
emitEdit('In khoảng cách','cout ghi distance và ký tự xuống dòng vào stdout.','stdout = 1',editLine('cout << distance'), 'print',null,[['distance',1,'Số thao tác tối thiểu',true],['đã truy vết','CAT → CUT','Một phép thay',true]],{completed:editCells,trace:editTrace,operation:'cout << distance << newline',value:1,distance:1,output:1});
emitEdit('Kết thúc main','return 0 kết thúc chương trình sau khi đã in khoảng cách.','main đã kết thúc',editLine('return 0;'), 'done',null,[['distance',1,'Số thao tác tối thiểu',true],['stdout','1','Đã in xong',true]],{completed:editCells,trace:editTrace,operation:'return 0',value:1,distance:1,output:1});
registerConcept({id:'edit-distance',title:'Khoảng cách chỉnh sửa',chapter:'graphs',summary:'Bảng Levenshtein tính số lần chèn, xóa hoặc thay ký tự ít nhất; truy vết ngược cho thấy phép thay A bằng U.',caption:'Hai chuỗi → bảng DP → đường truy vết',level:'TRUNG CẤP',code:editDistanceCode,lanes:[],frames:editFrames});
