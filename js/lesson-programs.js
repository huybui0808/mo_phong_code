/* Complete lesson snippets as runnable C++17 programs while keeping each
   original traceable snippet contiguous for renderCode's source-line offset. */
function completeLessonProgram(id, snippet, values = [], inputText = '') {
  if (snippet.some(line => /^\s*int\s+main\s*\(/.test(line))) return null;
  const simple = (headers, before = [], after = []) => {
    const prefix = [...headers, 'using namespace std;', 'int main() {', ...before];
    return { lines: [...prefix, ...snippet, ...after, '    return 0;', '}'], offset: prefix.length };
  };
  const headers = ['#include <iostream>'];
  switch (id) {
    case 'insertion':
      return simple(['#include <iostream>'], [], [
        '    for (int value : a) cout << value << \' \';', '    cout << \'\\n\';'
      ]);
    case 'factorial': {
      const prefix = ['#include <iostream>', 'using namespace std;'];
      const n = Math.max(0, Math.min(8, Number(values[0] ?? 4)));
      return { lines: [...prefix, ...snippet, 'int main() {', `    const int n = ${n};`,
        '    cout << factorial(n) << \'\\n\';', '    return 0;', '}'], offset: prefix.length };
    }
    case 'stack': return simple(['#include <iostream>', '#include <stack>']);
    case 'pointer': return simple(headers, [], ['    cout << *p << \'\\n\';']);
    case 'queue': return simple(['#include <iostream>', '#include <queue>']);
    case 'linkedlist': {
      const prefix = ['#include <iostream>', '#include <memory>', '#include <vector>',
        'using namespace std;',
        'struct Node { int value; Node* next = nullptr; explicit Node(int v) : value(v) {} };', 'int main() {'];
      return { lines: [...prefix, ...snippet,
        '    while (current != nullptr) {',
        '        cout << current->value << \' \';',
        '        current = current->next;',
        '    }',
        '    cout << \'\\n\';',
        '    return 0;', '}'], offset: prefix.length };
    }
    case 'graph': return simple(['#include <iostream>', '#include <queue>', '#include <vector>']);
    case 'grid': {
      const prefix = ['#include <iostream>', '#include <queue>', '#include <utility>', '#include <vector>',
        'using namespace std;', 'using Cell = pair<int, int>;',
        'const int rows = 4, cols = 4;',
        'bool walls[rows][cols] = {{false,false,false,false},{false,false,false,true},{false,false,false,false},{true,false,true,false}};',
        'bool walkable(Cell p) { return p.first >= 0 && p.first < rows && p.second >= 0 && p.second < cols && !walls[p.first][p.second]; }',
        'vector<Cell> neighbors(Cell p) { return {{p.first-1,p.second},{p.first+1,p.second},{p.first,p.second-1},{p.first,p.second+1}}; }',
        'int main() {', '    Cell start{0,0};', '    vector<vector<bool>> visited(rows, vector<bool>(cols, false));'];
      const body = snippet.map(line => line.replace('visited[start]', 'visited[start.first][start.second]')
        .replace('visited[v]', 'visited[v.first][v.second]'));
      return { lines: [...prefix, ...body, '    return 0;', '}'], offset: prefix.length };
    }
    case 'queens': {
      const prefix = ['#include <cstdlib>', '#include <iostream>', '#include <vector>', 'using namespace std;'];
      const suffix = ['bool safe(int row, int col) {',
        '    for (int r = 0; r < row; ++r) if (board[r] == col || abs(board[r] - col) == row - r) return false;',
        '    return true;', '}', 'int main() {',
        '    if (solve(0)) for (int row = 0; row < n; ++row) cout << board[row] << \' \';',
        '    cout << \'\\n\';', '    return 0;', '}'];
      return { lines: [...prefix, ...snippet, ...suffix], offset: prefix.length };
    }
    case 'condition':
      return simple(['#include <iostream>', '#include <string>'], [], ['    cout << result << \'\\n\';']);
    case 'tree': {
      const prefix = ['#include <iostream>', '#include <string>', 'using namespace std;',
        'struct Node { string value; Node* left = nullptr; Node* right = nullptr; };',
        'void visit(Node* node) { cout << node->value << \' \'; }'];
      const suffix = ['int main() {',
        '    Node a{"A"}, b{"B"}, c{"C"}, d{"D"}, e{"E"}, f{"F"};',
        '    a.left=&b; a.right=&c; b.left=&d; b.right=&e; c.right=&f;',
        '    preorder(&a); cout << \'\\n\';', '    return 0;', '}'];
      return { lines: [...prefix, ...snippet, ...suffix], offset: prefix.length };
    }
    case 'oop': return simple(['#include <iostream>', '#include <string>']);
    case 'variables': {
      const prefix = [...headers, 'using namespace std;', 'int main() {'];
      return { lines: [...prefix, ...snippet, '}'], offset: prefix.length };
    }
    case 'io': {
      const prefix = [...headers, 'using namespace std;', 'int main() {'];
      return { lines: [...prefix, ...snippet, '}'], offset: prefix.length };
    }
    case 'casts': {
      const prefix = [...headers, 'using namespace std;', 'int main() {'];
      return { lines: [...prefix, ...snippet, '}'], offset: prefix.length };
    }
    case 'precedence': {
      const prefix = [...headers, 'using namespace std;', 'int main() {'];
      return { lines: [...prefix, ...snippet, '}'], offset: prefix.length };
    }
    case 'scope': {
      const prefix=[...headers,'using namespace std;','int main() {'];
      return {lines:[...prefix,...snippet,'}'],offset:prefix.length};
    }
    case 'base-summary': {
      const prefix = [...headers, 'using namespace std;', 'int main() {'];
      return { lines: [...prefix, ...snippet, '}'], offset: prefix.length };
    }
    case 'backtracking-basics': {
      const prefix = ['#include <iostream>', '#include <vector>', 'using namespace std;',
        'vector<int> path;', 'const vector<int> choices{1,2,3};',
        'bool complete(int k) { return k == 3; }',
        'bool valid(int x) { return path.empty() || x > path.back(); }',
        'void save() { for (int x : path) cout << x; cout << \'\\n\'; }'];
      const body=snippet.map(line=>line.replace('if (complete()) save();','if (complete(k)) save();'));
      return { lines: [...prefix, ...body, 'int main() { search(0); return 0; }'], offset: prefix.length };
    }
    case 'pointer-deref': return simple(headers, [], ['    cout << *p << \'\\n\';']);
    case 'reference-function': {
      const body = snippet.map((line, index) => index === 0 ? '    auto addOne = [](int& value) {' : index === 2 ? '    };' : line);
      const prefix=[...headers,'using namespace std;','int main() {'];
      return {lines:[...prefix,...body,'    return 0;','}'],offset:prefix.length};
    }
    case 'pointer-swap': {
      const body = snippet.map((line, index) => index === 0 ? '    auto swapValues = [](int* a, int* b) {' : index === 4 ? '    };' : line.replace('swap(&x, &y);','swapValues(&x, &y);'));
      const prefix=[...headers,'using namespace std;','int main() {'];
      return {lines:[...prefix,...body,'    return 0;','}'],offset:prefix.length};
    }
    case 'dynamic-array': return simple(['#include <iostream>']);
    case 'doubly-linked-list': {
      const prefix = ['#include <iostream>', 'using namespace std;',
        'struct Node { int value; Node* prev = nullptr; Node* next = nullptr; };',
        'int main() {', '    Node first{1}, currentNode{2}, nextNode{3}, inserted{9};',
        '    Node* current = &currentNode; Node* node = &inserted;',
        '    first.next = current; current->prev = &first; current->next = &nextNode; nextNode.prev = current;'];
      return { lines: [...prefix, ...snippet, '    cout << current->next->value << \'\\n\';', '    return 0;', '}'], offset: prefix.length };
    }
    case 'bst-search': {
      const prefix = ['#include <iostream>', 'using namespace std;',
        'struct Node { int value; Node* left = nullptr; Node* right = nullptr; };',
        'int main() {', '    Node root{8}, n3{3}, n10{10}, n1{1}, n6{6};',
        '    root.left=&n3; root.right=&n10; n3.left=&n1; n3.right=&n6;',
        '    Node* rootPtr = &root; int target = 6;'];
      const body = snippet.map(line => line.replace('root;', 'rootPtr;'));
      return { lines: [...prefix, ...body, '    cout << (cur ? cur->value : -1) << \'\\n\';', '    return 0;', '}'], offset: prefix.length };
    }
    case 'heap-priority': return simple(['#include <iostream>', '#include <queue>']);
    case 'choose-structure': return simple(['#include <queue>', '#include <stack>', '#include <string>', '#include <unordered_map>', '#include <vector>']);
    case 'graph-representation': return simple(['#include <vector>']);
    case 'dfs': return simple(['#include <iostream>', '#include <stack>', '#include <vector>']);
    case 'connected-components': {
      const prefix = ['#include <iostream>', '#include <vector>', 'using namespace std;',
        'const int n = 5;', 'vector<vector<int>> graph{{1,2},{0,2},{0,1},{4},{3}};',
        'bool visited[n]{};',
        'void dfs(int u) { visited[u] = true; for (int v : graph[u]) if (!visited[v]) dfs(v); }'];
      return { lines: [...prefix, 'int main() {', ...snippet, '    cout << components << \'\\n\';', '    return 0;', '}'], offset: prefix.length + 1 };
    }
    case 'dijkstra': {
      const before = ['    const int n = 4, s = 0, INF = 1e9;',
        '    vector<vector<pair<int,int>>> adj{{{1,4},{2,1}},{{3,1}},{{1,2},{3,2}}, {}};',
        '    vector<int> dist(n, INF);',
        '    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;'];
      const body = ['dist[s] = 0; pq.push({0, s});', 'while (!pq.empty()) {', '    auto [d,u] = pq.top(); pq.pop();',
        '    if (d != dist[u]) continue;',
        '    for (auto [v,w] : adj[u]) {',
        '        if (dist[v] > d + w) { dist[v] = d + w; pq.push({dist[v], v}); }',
        '    }', '}'];
      const result = simple(['#include <functional>', '#include <iostream>', '#include <queue>', '#include <utility>', '#include <vector>'], before,
        ['    cout << "dist: "; for (int value : dist) if (value >= INF) cout << "INF "; else cout << value << \' \';', '    cout << \'\\n\';']);
      const oldLen = snippet.length;
      const bodyStart = result.offset;
      result.lines.splice(bodyStart, oldLen, ...body);
      result.offset = bodyStart;
      return result;
    }
    default:
      return null;
  }
}

function buildLessonProgram(id, values, inputText = '') {
  const lesson = lessonDetails[id], arrayLine = `int a[] = {${values.join(', ')}};`;
  let lines = getConfigurableLessonCode(id, values) || [...lesson.code], offset = 0;
  const insertion = { insertion: [arrayLine,
    'for (int i = 1, n = sizeof(a) / sizeof(a[0]); i < n; ++i) {',
    '    int key = a[i];', '    int j = i - 1;',
    `    while (j >= 0 && a[j] ${sortDirectionFor(id)==='desc'?'<':'>'} key) {`, '        a[j + 1] = a[j];',
    '        --j;', '    }', '    a[j + 1] = key;', '}'] };
  if (lesson.kind === 'stack') lines = [arrayLine,'stack<int> s;','for (int x : a) {','    s.push(x);','}','while (!s.empty()) {','    int topValue = s.top();','    s.pop();','}'];
  else if (lesson.kind === 'loop') {
    lines=['#include <iostream>','using namespace std;','int main() {',`    ${arrayLine}`,'    int total = 0;',`    for (int i = 0; i < ${values.length}; ++i) {`,'        total += a[i];','    }',"    cout << total << '\\n';",'    return 0;','}']; offset=3;
  } else if (lesson.kind === 'condition') lines=[`int score = ${values[0]??82};`,`int passingScore = ${values[1]??60};`,'string result;','if (score >= passingScore) {','    result = "Đạt";','} else {','    result = "Cần cố gắng";','}'];
  else if (insertion[lesson.kind]) lines=insertion[lesson.kind];
  if (lesson.kind === 'palindrome') {
    lines=['#include <iostream>','#include <string>','using namespace std;','bool isPalindrome(const string& word) {','    int left = 0, right = static_cast<int>(word.size()) - 1;','    while (left < right) {','        if (word[left] != word[right]) return false;','        ++left; --right;','    }','    return true;','}','int main() {',`    cout << boolalpha << isPalindrome("${inputText}");`,'    return 0;','}']; offset=3;
  } else if (['linear-search','frequency','binary','two-sum'].includes(id)) {
    lines=['#include <iostream>','#include <utility>','using namespace std;','int main() {',...lines.map(line=>`    ${line}`),'    return 0;','}']; offset=4;
  } else if (['array-sum','find-max'].includes(id)) {
    const output=id==='array-sum'?'    cout << total;':'    cout << "Min: " << minValue << ", Max: " << maxValue;';
    lines=['#include <iostream>','using namespace std;','int main() {',`    int a[] = {${values.join(', ')}};`,'    int n = sizeof(a) / sizeof(a[0]);',...lines.map(line=>`    ${line}`),output,'    return 0;','}']; offset=5;
  } else if (id==='reverse-array') {
    const body=lines.map((line,index)=>`${index===2||index===3?'        ':'    '}${line.trim()}`);
    lines=['#include <algorithm>','#include <iostream>','using namespace std;','int main() {',`    int a[] = {${values.join(', ')}};`,'    int n = sizeof(a) / sizeof(a[0]);',...body,"    for (int i = 0; i < n; ++i) cout << a[i] << ' ';",'    return 0;','}']; offset=6;
  }
  const completed=completeLessonProgram(id,lines,values,inputText);
  if(completed){lines=completed.lines;offset=completed.offset;}
  return {lines,offset};
}
