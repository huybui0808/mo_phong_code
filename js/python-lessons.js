/* Python versions of the lesson programs, with source-line links back to C++. */
function pythonAnchorMap(cppLines, pythonLines, anchors) {
  const pairs = [], cppSearchFrom = new Map(), pythonSearchFrom = new Map();
  for (const [cppNeedle, pythonNeedle] of anchors) {
    const startAt = cppSearchFrom.get(cppNeedle) ?? 0;
    let cppIndex = cppLines.findIndex((line, index) => index >= startAt && line.includes(cppNeedle));
    if (cppIndex < 0) cppIndex = cppLines.findIndex(line => line.includes(cppNeedle));
    const pythonStart = pythonSearchFrom.get(pythonNeedle) ?? 0;
    let pythonIndex = pythonLines.findIndex((line, index) => index >= pythonStart && line.trim().startsWith(pythonNeedle));
    if (pythonIndex < 0) pythonIndex = pythonLines.findIndex(line => line.trim().startsWith(pythonNeedle));
    if (cppIndex >= 0 && pythonIndex >= 0) {
      pairs.push([cppIndex, pythonIndex]);
      cppSearchFrom.set(cppNeedle, cppIndex + 1);
      pythonSearchFrom.set(pythonNeedle, pythonIndex + 1);
    }
  }
  if (!pairs.length) return cppLines.map((_, index) => Math.min(index, pythonLines.length - 1));
  return cppLines.map((_, index) => {
    let closest = pairs[0];
    for (const pair of pairs) if (Math.abs(pair[0] - index) < Math.abs(closest[0] - index)) closest = pair;
    return closest[1];
  });
}

function pythonOverride(lines, cppProgram, anchors) {
  return { lines, sourceToDisplay: pythonAnchorMap(cppProgram.lines, lines, anchors), offset: 0 };
}

function pythonSpecialProgram(id, values, cppProgram) {
  if(typeof pythonAddedLessonProgram==='function'){
    const added=pythonAddedLessonProgram(id,values,cppProgram);
    if(added)return added;
  }
  const list = values || [];
  const value = (index, fallback) => Number.isFinite(Number(list[index])) ? Number(list[index]) : fallback;
  const sourceArray = list.length ? `[${list.join(', ')}]` : '[]';
  const cases = {
    variables: () => pythonOverride([
      'if __name__ == "__main__":',
      '    age = 16',
      '    height = 1.62',
      '    grade = "A"',
      '    passed = True',
      '    print(age, height, grade, str(passed).lower(), sep=" ")',
      '    # Python returns normally after printing.'
    ], cppProgram, [['int main()', 'if __name__'], ['int age =', 'age ='], ['double height =', 'height ='], ["char grade =", 'grade ='], ['bool passed =', 'passed ='], ['cout << age', 'print(age'], ['return 0;', '# Python returns']]),
    io: () => pythonOverride([
      'if __name__ == "__main__":',
      '    age = None  # Khai báo biến trước khi đọc dữ liệu.',
      '    age = int(input())',
      '    print("Tuổi: ", age, sep="", end="")',
      '    # Chương trình kết thúc tự nhiên sau khi in.'
    ], cppProgram, [['int age;', 'age = None'], ['cin >> age;', 'age = int(input())'], ['cout << "Tuổi: " << age;', 'print("Tuổi: "'], ['return 0;', '# Chương trình kết thúc']]),
    'base-summary': () => pythonOverride([
      'if __name__ == "__main__":',
      '    price = 12',
      '    count = 3',
      '    total = price * count',
      '    print(total, sep="", end="")',
      '    # Python returns normally after printing.'
    ], cppProgram, [['int main()', 'if __name__'], ['int price =', 'price = 12'], ['int count =', 'count = 3'], ['int total =', 'total = price * count'], ['cout << total;', 'print(total'], ['return 0;', '# Python returns normally']]),
    pointer: () => pythonOverride([
      '# Python không có con trỏ thô; p giữ tên ô nhớ đang được tham chiếu.',
      `memory = {"x": ${value(0, 5)}, "y": ${value(1, 9)}}`,
      'p = None',
      'p = "x"',
      'memory[p] = memory[p] + 3',
      'p = "y"',
      'print(memory[p])'
    ], cppProgram, [['int x =', 'memory ='], ['int* p', 'p = None'], ['p = &x', 'p = "x"'], ['*p =', 'memory[p] ='], ['p = &y', 'p = "y"'], ['cout << *p', 'print(memory[p])']]),
    operators: () => {
      const a = value(0, 17), b = value(1, 5), quotient = Math.trunc(a / b), remainder = a - quotient * b;
      const lines = [`a, b = ${a}, ${b}`, 'sum = a + b', 'quotient = int(a / b)  # C++ chia số nguyên: bỏ phần lẻ về 0', 'remainder = a - quotient * b  # giữ dấu phần dư như C++', 'ratio = a / b', 'print(f"{sum}, {quotient}, {remainder}, {ratio:.2f}")', '# Python returns normally after printing.'];
      return pythonOverride(lines, cppProgram, [['int a =', 'a, b ='], ['int sum', 'sum ='], ['int quotient', 'quotient ='], ['int remainder', 'remainder ='], ['double ratio', 'ratio ='], ['cout << sum', 'print(f"'], ['<< fixed << setprecision(2)', 'print(f"'], ['return 0;', '# Python returns normally']]);
    },
    precedence: () => pythonOverride([
      'if __name__ == "__main__":',
      '    a, b, c = 2, 3, 4',
      '    x = a + b * c',
      '    y = (a + b) * c',
      '    print(x, y)',
      '    # Python returns normally after printing.'
    ], cppProgram, [['int a = 2, b = 3, c = 4;', 'a, b, c ='], ['int x = a + b * c;', 'x ='], ['int y = (a + b) * c;', 'y ='], ['cout << x', 'print(x'], ['return 0;', '# Python returns']]),
    casts: () => pythonOverride([
      'whole = 7 // 2', 'exact = 7.0 / 2', 'pi = 3.14159', 'print(whole, exact, pi)',
      '# Python returns normally after printing.'
    ], cppProgram, [['int whole', 'whole ='], ['double exact', 'exact ='], ['const double pi', 'pi ='], ['cout << whole', 'print(whole'], ['return 0;', '# Python returns']]),
    scope: () => pythonOverride([
      'score = 60',
      'if True:',
      '    inner_score = 90',
      '    print(inner_score, end="")',
      '# C++ hết vòng đời biến cục bộ khi đóng khối; Python if không tạo scope mới.',
      'print(score, end="")',
      '# Python returns normally after printing.'
    ], cppProgram, [['int score = 60', 'score = 60'], ['if (true)', 'if True:'], ['int score = 90', 'inner_score ='], ['cout << score;', 'print(inner_score'], ['}', '# C++ hết vòng đời'], ['cout << score;', 'print(score'], ['return 0;', '# Python returns']]),
    matrix: () => {
      const rows = Math.max(1, Math.min(5, value(0, 2))), cols = Math.max(1, Math.min(5, value(1, 3)));
      const lines = [
        `rows, cols = ${rows}, ${cols}`,
        'a = [[row * cols + col + 1 for col in range(cols)] for row in range(rows)]',
        'for row in range(rows):', '    for col in range(cols):',
        '        print((" " if col > 0 else "") + str(a[row][col]), end="")', '    print()'
      ];
      return pythonOverride(lines, cppProgram, [['int a[', 'rows, cols ='], ['for (int row', 'for row'], ['for (int col', 'for col'], ['cout << (col == 0', 'print(a[row][col]'], ["cout << '\\n'", 'print()']]);
    },
    stack: () => pythonOverride([
      `values = ${sourceArray}`,
      'stack = []', 'for value in values:', '    stack.append(value)',
      'while stack:', '    top_value = stack[-1]', '    stack.pop()'
    ], cppProgram, [['int a[]', 'values ='], ['stack<int>', 'stack ='], ['for (int x', 'for value'], ['s.push(x)', 'stack.append'], ['while (!s.empty())', 'while stack'], ['s.top()', 'top_value'], ['s.pop()', 'stack.pop']]),
    queue: () => {
      const items = list.length ? list : [4, 7];
      return pythonOverride([
        'from collections import deque', `values = [${items.join(', ')}]`, 'queue = deque()',
        'for value in values:', '    queue.append(value)', 'while queue:', '    first = queue[0]', '    queue.popleft()'
      ], cppProgram, [['int a[]', 'values ='], ['queue<int>', 'queue ='], ['for (int x', 'for value'], ['q.push(x)', 'queue.append(value)'], ['while (!q.empty())', 'while queue'], ['q.front()', 'first ='], ['q.pop()', 'queue.popleft()']]);
    },
    graph: () => pythonOverride([
      'labels = ["A", "B", "C", "D", "E", "F"]',
      'graph = [[1, 2], [0, 3, 4], [0, 4, 5], [1], [1, 2, 5], [2, 4]]',
      'start = 0', 'queue = [start]', 'visited = [False] * len(graph)', 'distance = [-1] * len(graph)',
      'visited[start] = True', 'distance[start] = 0', 'while queue:', '    u = queue.pop(0)',
      '    print(labels[u], end=" ")', '    for v in graph[u]:', '        if not visited[v]:',
      '            visited[v] = True', '            distance[v] = distance[u] + 1', '            queue.append(v)', 'print()'
    ], cppProgram, [['const int n', 'labels ='], ['vector<vector<int>> graph', 'graph ='], ['queue<int> q', 'queue ='], ['vector<bool> visited', 'visited ='], ['vector<int> distance', 'distance ='], ['visited[start]', 'visited[start]'], ['while (!q.empty())', 'while queue'], ['int u = q.front()', 'u = queue.pop'], ['cout << labels[u]', 'print(labels[u]'], ['for (int v : graph[u])', 'for v in graph[u]']]),
    'pointer-deref': () => pythonOverride([
      '# Dùng dict để mô phỏng ô nhớ có tên; p là khóa trỏ tới ô score.',
      `memory = {"score": ${value(0, 72)}}`,
      'p = "score"',
      'print(memory[p], end="")',
      'memory[p] += 8',
      'print(memory[p])'
    ], cppProgram, [['int score', 'memory ='], ['int* p', 'p ='], ['cout << *p;', 'print(memory[p])'], ['*p += 8', 'memory[p] += 8'], ["cout << *p <<", 'print(memory[p])']]),
    'reference-function': () => pythonOverride([
      '# List cho phép hàm cập nhật giá trị mà biến score cùng tham chiếu.',
      `score = [${value(0, 5)}]`,
      'def add_one(value):',
      '    value[0] += 1',
      'add_one(score)'
    ], cppProgram, [['void addOne', 'def add_one'], ['++value', 'value[0] +='], ['int score', 'score ='], ['addOne(score)', 'add_one(score)']]),
    'pointer-swap': () => pythonOverride([
      '# List một phần tử đóng vai trò ô nhớ có thể sửa qua tham chiếu.',
      `x = [${value(0, 3)}]`,
      `y = [${value(1, 8)}]`,
      'def swap_values(a, b):',
      '    temp = a[0]',
      '    a[0] = b[0]',
      '    b[0] = temp',
      'swap_values(x, y)'
    ], cppProgram, [['void swap', 'def swap_values'], ['int temp', 'temp ='], ['*a = *b', 'a[0] ='], ['*b = temp', 'b[0] ='], ['swapValues(&x', 'swap_values(x']]),
    'dynamic-array': () => pythonOverride([
      '# Python tự quản lý vùng nhớ của list; không cần new[] / delete[].',
      'n = 3',
      'a = [None] * n',
      'a[0], a[1], a[2] = 4, 7, 2',
      'del a',
      '# Khi không còn dùng, Python tự thu hồi vùng nhớ.'
    ], cppProgram, [['int n', 'n ='], ['new int[n]', 'a ='], ['a[0] =', 'a[0],'], ['delete[]', 'del a'], ['a = nullptr', '# Khi']]),
    'memory-lifetime': () => pythonOverride([
      '# Python trả về giá trị; không trả địa chỉ biến cục bộ đã hết phạm vi.',
      'def make_value():',
      '    local = 5',
      '    return local',
      'p = make_value()',
      'del p'
    ], cppProgram, [['int* makeValue', 'def make_value'], ['int local', 'local ='], ['return &local', 'return local'], ['new int(5)', 'p ='], ['delete p', 'del p']]),
    linkedlist: () => {
      const initial = list.length > 1 ? list.slice(0, -1) : [3, 8, 12];
      const added = list.length > 1 ? list.at(-1) : 6;
      const lines = [
        'class Node:', '    def __init__(self, value):', '        self.value = value', '        self.next = None',
        `initial = [${initial.join(', ')}]`, 'head = Node(initial[0])', 'cursor = head',
        'for value in initial[1:]:', '    cursor.next = Node(value)', '    cursor = cursor.next',
        `added = Node(${added})`, 'added.next = head.next', 'head.next = added', 'current = head',
        'while current is not None:', '    print(current.value, end=" ")', '    current = current.next', 'print()'
      ];
      return pythonOverride(lines, cppProgram, [['struct Node', 'class Node:'], ['int initial[]', 'initial ='], ['make_unique<Node>(initial[0])', 'head ='], ['for (int i = 1', 'for value'], ['cursor->next', 'cursor.next ='], ['make_unique<Node>(6)', 'added ='], ['added->next', 'added.next'], ['Node* current', 'current ='], ['while (current', 'while current'], ['cout << current->value', 'print(current.value'], ['current = current->next', 'current = current.next']]);
    },
    grid: () => pythonOverride([
      'rows, cols = 4, 4',
      'walls = [[False, False, False, False], [False, False, False, True], [False, False, False, False], [True, False, True, False]]',
      'def walkable(p):', '    r, c = p', '    return 0 <= r < rows and 0 <= c < cols and not walls[r][c]',
      'def neighbors(p):', '    r, c = p', '    return [(r-1,c), (r+1,c), (r,c-1), (r,c+1)]',
      'start = (0, 0)', 'visited = [[False] * cols for _ in range(rows)]', 'q = [start]',
      'visited[start[0]][start[1]] = True', 'while q:', '    p = q.pop(0)', '    for v in neighbors(p):',
      '        if walkable(v) and not visited[v[0]][v[1]]:', '            visited[v[0]][v[1]] = True', '            q.append(v)'
    ], cppProgram, [['const int rows', 'rows, cols'], ['bool walls', 'walls ='], ['bool walkable', 'def walkable'], ['vector<Cell> neighbors', 'def neighbors'], ['Cell start', 'start ='], ['vector<vector<bool>> visited', 'visited ='], ['queue<Cell> q', 'q ='], ['visited[start', 'visited[start'], ['while (!q.empty())', 'while q:'], ['Cell p = q.front()', 'p = q.pop'], ['for (Cell v', 'for v'], ['walkable(v)', 'if walkable(v)']]),
    queens: () => pythonOverride([
      `n = ${value(0, 4)}`,
      'board = [-1] * n',
      'def solve(row):',
      '    if row == n:',
      '        return True',
      '    for col in range(n):',
      '        if all(board[r] != col and abs(board[r] - col) != row - r for r in range(row)):',
      '            board[row] = col',
      '            if solve(row + 1):',
      '                return True',
      '            board[row] = -1',
      '    return False',
      'if solve(0):',
      '    print(*board)'
    ], cppProgram, [['const int n', 'n ='], ['vector<int> board', 'board ='], ['bool solve(int row)', 'def solve(row):'], ['if (row == n)', 'if row == n:'], ['for (int col', 'for col'], ['board[row] = col', 'board[row] = col'], ['bool safe', 'if all('], ['if (solve(0))', 'if solve(0):']]),
    'prime-check': () => {
      const n = Math.max(0, value(0, 17));
      return pythonOverride([
        `n = ${n}`, 'prime = n >= 2', 'for d in range(2, int(n ** 0.5) + 1):',
        '    if n % d == 0:', '        prime = False', '        break',
        'print("La so nguyen to" if prime else "Hop so")'
      ], cppProgram, [['int n', 'n ='], ['bool prime', 'prime ='], ['for (int d', 'for d'], ['if (n % d', 'if n % d'], ['prime = false', 'prime = False'], ['cout << (prime', 'print("La so nguyen to"']]);
    },
    'complexity-basics': () => {
      const n = value(0, 8);
      const lines = [
        `n = ${n}`, 'steps = 0', 'steps += 1', 'print("O(1):", steps)',
        'steps = 0', 'for i in range(n):', '    steps += 1', 'print("O(n):", steps)',
        'steps = 0', 'for i in range(n):', '    for j in range(n):', '        steps += 1', 'print("O(n^2):", steps)',
        'steps = 0', 'width = 1', 'while width < n:', '    steps += 1', '    width *= 2', 'print("O(log n):", steps)',
        'steps = 0', 'for i in range(n):', '    width = 1', '    while width < n:', '        steps += 1', '        width *= 2', 'print("O(n log n):", steps)'
      ];
      lines.push('# Python returns normally after printing.');
      return pythonOverride(lines, cppProgram, [['const int n', 'n ='], ['++steps', 'steps +='], ['for (int i', 'for i'], ['for (int j', 'for j'], ['for (int width', 'width = 1'], ['width *= 2', 'width *= 2'], ['cout << "O(1)', 'print("O(1):"'], ['cout << "O(n):', 'print("O(n):"'], ['cout << "O(n^2)', 'print("O(n^2):"'], ['cout << "O(log n)', 'print("O(log n):"'], ['cout << "O(n log n)', 'print("O(n log n):"'], ['return 0;', '# Python returns normally after printing']]);
    },
    tree: () => pythonOverride([
      'class Node:', '    def __init__(self, value):', '        self.value = value', '        self.left = None', '        self.right = None',
      'def visit(node):', '    print(node.value, end=" ")',
      'def preorder(node):', '    if node is None:', '        return', '    visit(node)', '    preorder(node.left)', '    preorder(node.right)',
      'a, b, c, d, e, f = [Node(name) for name in "ABCDEF"]',
      'a.left, a.right = b, c', 'b.left, b.right = d, e', 'c.right = f',
      'preorder(a)', 'print()'
    ], cppProgram, [['struct Node', 'class Node:'], ['void visit', 'def visit'], ['void preorder', 'def preorder'], ['if (node == nullptr)', 'if node is None'], ['Node a{', 'a, b, c'], ['a.left=&b', 'a.left,'], ['preorder(&a)', 'preorder(a)']]),
    oop: () => pythonOverride([
      'class Student:', '    def __init__(self):', '        self.name = ""', '        self.score = 0',
      '    def introduce(self):', '        print(f"Xin chào, mình là {self.name}", end="")',
      'linh = Student()', 'linh.name = "Linh"', 'minh = Student()', 'minh.name = "Minh"', 'linh.introduce()'
    ], cppProgram, [['class Student', 'class Student:'], ['string name', 'self.name'], ['int score', 'self.score'], ['void introduce', 'def introduce'], ['cout << "Xin chào', 'print(f"Xin chào'], ['Student linh', 'linh ='], ['linh.name =', 'linh.name ='], ['Student minh', 'minh ='], ['linh.introduce', 'linh.introduce']]),
    'doubly-linked-list': () => pythonOverride([
      'class Node:', '    def __init__(self, value):', '        self.value = value', '        self.prev = None', '        self.next = None',
      'before, after, inserted = Node(3), Node(8), Node(6)',
      'current, node = before, inserted', 'current.next = after', 'after.prev = current',
      'node.prev = current', 'node.next = current.next', 'current.next.prev = node',
      'current.next = node', 'print(current.next.value)'
    ], cppProgram, [['struct Node', 'class Node:'], ['Node before', 'before, after'], ['Node* current', 'current, node'], ['current->next = &after', 'current.next'], ['node->prev', 'node.prev'], ['node->next', 'node.next'], ['current->next->prev', 'current.next.prev'], ['current->next = node', 'current.next ='], ['cout << current->next', 'print(current.next.value)']]),
    'hash-table': () => pythonOverride([
      'capacity = 10', 'table = [[] for _ in range(capacity)]',
      'key = 12', 'bucket = key % capacity', 'table[bucket].append(key)',
      'key = 22', 'bucket = key % capacity', 'table[bucket].append(key)',
      'found = key in table[bucket]', 'print(found)'
    ], cppProgram, [['int capacity', 'capacity ='], ['vector<vector<int>> table', 'table ='], ['int key = 12', 'key = 12'], ['table[bucket].push_back(key)', 'table[bucket].append'], ['int key = 22', 'key = 22'], ['bool found', 'found ='], ['cout << boolalpha', 'print(found)']]),
    'bst-search': () => pythonOverride([
      'class Node:', '    def __init__(self, value):', '        self.value = value', '        self.left = None', '        self.right = None',
      'root, n3, n10, n1, n6 = [Node(v) for v in (8, 3, 10, 1, 6)]',
      'root.left, root.right = n3, n10', 'n3.left, n3.right = n1, n6', 'target = 6', 'cur = root',
      'while cur is not None and cur.value != target:', '    if target < cur.value:', '        cur = cur.left', '    else:', '        cur = cur.right',
      'print(cur.value if cur is not None else -1)'
    ], cppProgram, [['struct Node', 'class Node:'], ['Node root', 'root, n3'], ['root.left=&n3', 'root.left,'], ['Node* rootPtr', 'target ='], ['Node* cur', 'cur = root'], ['while (cur', 'while cur'], ['if (target <', 'if target <'], ['cur = cur->left', 'cur = cur.left'], ['cout << (cur ?', 'print(cur.value if']]),
    'heap-priority': () => pythonOverride([
      'import heapq',
      'values = [4, 9, 6, 2]',
      'pq = []',
      'for value in values:',
      '    heapq.heappush(pq, -value)  # số âm tạo max-heap',
      'top_value = -pq[0]',
      'heapq.heappop(pq)'
    ], cppProgram, [['priority_queue', 'pq ='], ['int values[]', 'values ='], ['for (int x', 'for value'], ['pq.push', 'heapq.heappush'], ['pq.top()', 'top_value'], ['pq.pop()', 'heapq.heappop']]),
    'choose-structure': () => pythonOverride([
      'values = []                 # Truy cập theo chỉ số',
      'waiting = []                # Hàng đợi FIFO',
      'history = []                # Ngăn xếp LIFO',
      'counts = {}                 # Tra cứu theo khóa'
    ], cppProgram, [['vector<int> values', 'values ='], ['queue<int> waiting', 'waiting ='], ['stack<int> history', 'history ='], ['unordered_map', 'counts =']]),
    'graph-representation': () => pythonOverride([
      'n = 3',
      'edges = [(0, 1), (0, 2), (1, 2)]',
      'adj = [[] for _ in range(n)]',
      'matrix = [[False] * n for _ in range(n)]',
      'for u, v in edges:',
      '    adj[u].append(v)',
      '    matrix[u][v] = True',
      '    adj[v].append(u)',
      '    matrix[v][u] = True'
    ], cppProgram, [['const int n', 'n ='], ['vector<Edge> edges', 'edges ='], ['vector<vector<int>> adj', 'adj ='], ['vector<vector<bool>> matrix', 'matrix ='], ['for (auto edge', 'for u, v'], ['adj[edge.u]', 'adj[u]'], ['adj[edge.v]', 'adj[v]']]),
    dfs: () => pythonOverride([
      'graph = [[1, 2], [0, 3], [0, 3], [1, 2]]',
      'seen = [False] * len(graph)', 'order = []', 'stack = [0]', 'seen[0] = True',
      'while stack:', '    u = stack.pop()', '    order.append(u)',
      '    for v in reversed(graph[u]):', '        if not seen[v]:', '            seen[v] = True', '            stack.append(v)',
      'print(*(chr(ord("A") + u) for u in order))'
    ], cppProgram, [['vector<vector<int>> graph', 'graph ='], ['vector<bool> seen', 'seen ='], ['vector<int> order', 'order ='], ['stack<int> st', 'stack ='], ['st.push(start)', 'stack ='], ['while (!st.empty())', 'while stack:'], ['int u = st.top()', 'u = stack.pop()'], ['for (int i =', 'for v in reversed'], ['if (!seen[v])', 'if not seen[v]:'], ["cout << char('A'", 'print(*(chr']]),
    'connected-components': () => pythonOverride([
      'graph = [[1, 2], [0, 2], [0, 1], [4], [3]]',
      'visited = [False] * len(graph)',
      'def dfs(u):', '    visited[u] = True', '    for v in graph[u]:', '        if not visited[v]:', '            dfs(v)',
      'components = 0', 'for u in range(len(graph)):', '    if not visited[u]:', '        components += 1', '        dfs(u)',
      'print(components)'
    ], cppProgram, [['const int n', 'graph ='], ['vector<vector<int>> graph', 'graph ='], ['bool visited', 'visited ='], ['void dfs(int u)', 'def dfs(u):'], ['visited[u] = true', 'visited[u] = True'], ['int components', 'components ='], ['for (int u =', 'for u in range'], ['++components', 'components +='], ['cout << components', 'print(components)']]),
    dijkstra: () => pythonOverride([
      'import heapq',
      'adj = [[(1, 4), (2, 1)], [(3, 1)], [(1, 2), (3, 2)], []]',
      'n, start, INF = 4, 0, float("inf")',
      'dist = [INF] * n', 'pq = []', 'dist[start] = 0', 'heapq.heappush(pq, (0, start))',
      'while pq:', '    d, u = heapq.heappop(pq)', '    if d != dist[u]:', '        continue',
      '    for v, weight in adj[u]:', '        if dist[v] > d + weight:', '            dist[v] = d + weight', '            heapq.heappush(pq, (dist[v], v))',
      'print("dist:", *dist)'
    ], cppProgram, [['vector<vector<pair<int,int>>> adj', 'adj ='], ['priority_queue<pair', 'pq ='], ['dist[s] = 0', 'dist[start] ='], ['while (!pq.empty())', 'while pq:'], ['auto [d,u]', 'd, u ='], ['for (auto [v,w]', 'for v, weight'], ['dist[v] = d + w', 'dist[v] =']]),
    'coin-change': () => {
      const amount = Math.max(0, value(0, 6)), coins = list.slice(1).map(Number).filter(coin => coin > 0);
      const lines = [
        `coins = [${coins.join(', ')}]`, `amount = ${amount}`, 'INF = amount + 1',
        'dp = [INF] * (amount + 1)', 'used_by = [-1] * (amount + 1)', 'dp[0] = 0',
        'for x in range(1, amount + 1):', '    for coin in coins:',
        '        if x >= coin and dp[x - coin] != INF:', '            candidate = dp[x - coin] + 1',
        '            if candidate < dp[x]:', '                dp[x] = candidate', '                used_by[x] = coin',
        'if dp[amount] == INF:', '    print(-1)', 'else:', '    chosen = []', '    x = amount',
        '    while x > 0:', '        chosen.append(used_by[x])', '        x -= used_by[x]',
        '    chosen.reverse()', '    print(dp[amount])', '    print(*chosen)'
      ];
      return pythonOverride(lines, cppProgram, [['vector<int> coins', 'coins ='], ['const int amount', 'amount ='], ['const int INF', 'INF ='], ['vector<int> dp', 'dp ='], ['vector<int> usedBy', 'used_by ='], ['dp[0]', 'dp[0]'], ['for (int x', 'for x'], ['for (int j', 'for coin'], ['x >= coin', 'if x >= coin'], ['const int candidate', 'candidate ='], ['usedBy[x] =', 'used_by[x] ='], ['if (dp[amount] == INF)', 'if dp[amount] == INF'], ['vector<int> chosen', 'chosen ='], ['for (int x = amount', 'while x > 0:'], ['reverse(chosen', 'chosen.reverse()'], ['cout << dp[amount]', 'print(dp[amount])']]);
    },
    lis: () => {
      const lines = [
        `a = ${sourceArray}`, 'n = len(a)', 'dp = [1] * n', 'prev = [-1] * n',
        'for i in range(n):', '    for j in range(i):', '        if a[j] < a[i]:', '            candidate = dp[j] + 1',
        '            if candidate > dp[i]:', '                dp[i] = candidate', '                prev[i] = j',
        'best = 0', 'for k in range(1, n):', '    if dp[k] > dp[best]:', '        best = k',
        'sequence = []', 'at = best', 'while at != -1:', '    sequence.append(a[at])', '    at = prev[at]',
        'sequence.reverse()', 'print("LIS length =", len(sequence))', 'print("Sequence:", *sequence)'
      ];
      return pythonOverride(lines, cppProgram, [['vector<int> a', 'a ='], ['const int n', 'n ='], ['vector<int> dp', 'dp ='], ['vector<int> prev', 'prev ='], ['for (int i', 'for i'], ['for (int j', 'for j'], ['if (a[j] < a[i])', 'if a[j] < a[i]:'], ['const int candidate', 'candidate ='], ['if (candidate >', 'if candidate >'], ['int best', 'best ='], ['for (int k', 'for k'], ['vector<int> sequence', 'sequence ='], ['for (int at =', 'while at'], ['sequence.push_back', 'sequence.append'], ['reverse(sequence', 'sequence.reverse()'], ['cout << "LIS length', 'print("LIS length']]);
    },
    lcs: () => {
      const pair = typeof stringPairInput !== 'undefined' ? (stringPairInput[id] || ['ABCD', 'ACD']) : ['ABCD', 'ACD'];
      const lines = [
        `a = ${JSON.stringify(pair[0])}`, `b = ${JSON.stringify(pair[1])}`, 'm, n = len(a), len(b)',
        'dp = [[0] * (n + 1) for _ in range(m + 1)]',
        'for i in range(1, m + 1):', '    for j in range(1, n + 1):',
        '        if a[i - 1] == b[j - 1]:', '            dp[i][j] = dp[i - 1][j - 1] + 1',
        '        else:', '            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])',
        'i, j = m, n', 'reversed_lcs = []', 'while i > 0 and j > 0:',
        '    if a[i - 1] == b[j - 1]:', '        reversed_lcs.append(a[i - 1])', '        i -= 1', '        j -= 1',
        '    elif dp[i - 1][j] >= dp[i][j - 1]:', '        i -= 1', '    else:', '        j -= 1',
        'lcs = "".join(reversed(reversed_lcs))', 'print("LCS length =", dp[m][n])', 'print("LCS =", lcs)'
      ];
      return pythonOverride(lines, cppProgram, [['string a', 'a ='], ['string b', 'b ='], ['const int m', 'm, n ='], ['vector<vector<int>> dp', 'dp ='], ['for (int i', 'for i'], ['for (int j', 'for j'], ['if (a[i - 1]', 'if a[i - 1]'], ['dp[i][j] = dp[i - 1][j - 1]', 'dp[i][j] = dp[i - 1][j - 1]'], ['int i = m', 'i, j ='], ['string reversedLcs', 'reversed_lcs ='], ['while (i > 0', 'while i > 0'], ['reversedLcs.push_back', 'reversed_lcs.append'], ['reverse(reversedLcs', 'lcs ='], ['cout << "LCS length', 'print("LCS length']]);
    },
    'backtracking-basics': () => pythonOverride([
      'path = []', 'choices = [3, 1]',
      'def complete(k):', '    return k == 2',
      'def valid(x):', '    return not path or x > path[-1]',
      'def save():', '    print(*path, sep="")',
      'def search(k):', '    if complete(k):', '        save()', '        return True',
      '    for x in choices:', '        if valid(x):', '            path.append(x)',
      '            if search(k + 1):', '                return True', '            path.pop()',
      '    return False',
      'if __name__ == "__main__":', '    search(0)'
    ], cppProgram, [['vector<int> path', 'path ='], ['choices{', 'choices ='], ['bool complete', 'def complete'], ['bool valid', 'def valid'], ['void save', 'def save'], ['bool search', 'def search'], ['if (complete', 'if complete'], ['save()', 'save()'], ['for (int x', 'for x'], ['path.push_back', 'path.append'], ['path.pop_back', 'path.pop()'], ['int main()', 'if __name__']]),
    'mst-prim': () => pythonOverride([
      'import heapq',
      'graph = [[] for _ in range(4)]',
      'def add_edge(u, v, weight):', '    graph[u].append((weight, v))', '    graph[v].append((weight, u))',
      'add_edge(0, 1, 1)', 'add_edge(1, 2, 2)', 'add_edge(0, 2, 3)', 'add_edge(2, 3, 4)',
      'visited = [False] * 4', 'pq = []', 'mst = []', 'total_weight = 0', 'start = 0', 'visited[start] = True',
      'for edge in graph[start]:', '    heapq.heappush(pq, edge)',
      'while pq and len(mst) < len(graph) - 1:', '    weight, to = heapq.heappop(pq)', '    if visited[to]:', '        continue',
      '    visited[to] = True', '    mst.append((weight, to))', '    total_weight += weight',
      '    for next_weight, next_to in graph[to]:', '        if not visited[next_to]:', '            heapq.heappush(pq, (next_weight, next_to))',
      'print(total_weight)'
    ], cppProgram, [['struct Edge', 'import heapq'], ['int n = 4', 'graph ='], ['auto addEdge', 'def add_edge'], ['graph[u].push_back', 'graph[u].append'], ['addEdge(0, 1', 'add_edge(0, 1'], ['vector<bool> visited', 'visited ='], ['priority_queue<Edge', 'pq ='], ['while (!pq.empty()', 'while pq'], ['Edge edge = pq.top()', 'weight, to ='], ['visited[edge.to]', 'if visited[to]'], ['cout << totalWeight', 'print(total_weight)']]),
    'knapsack': () => pythonKnapsackProgram(list, cppProgram),
    'encapsulation-inheritance': () => pythonOverride([
      'class Animal:', '    def __init__(self, name):', '        self.__name = name',
      '    def name_label(self):', '        return self.__name',
      '    def speak(self):', '        print(f"{self.name_label()} makes a sound")',
      'class Dog(Animal):', '    def bark(self):', '        print(f"{self.name_label()} barks")',
      'dog = Dog("Milo")', 'dog.speak()', 'dog.bark()'
    ], cppProgram, [['class Animal', 'class Animal:'], ['string name', 'self.__name'], ['nameLabel()', 'def name_label'], ['return name', 'return self.__name'], ['void speak', 'def speak'], ['cout << nameLabel', 'print(f"{self.name_label()} makes'], ['class Dog', 'class Dog(Animal):'], ['void bark', 'def bark'], ['cout << nameLabel', 'print(f"{self.name_label()} barks'], ['Dog dog', 'dog = Dog']]),
    polymorphism: () => pythonShapeProgram(cppProgram, false),
    'oop-summary': () => pythonShapeProgram(cppProgram, true)
  };
  return cases[id]?.() || null;
}

function pythonKnapsackProgram(values, cppProgram) {
  const capacity = Math.max(0, Number(values[0] ?? 5));
  const items = [];
  for (let i = 1; i + 1 < values.length; i += 2) items.push([Number(values[i]), Number(values[i + 1])]);
  if (!items.length) items.push([2, 3], [3, 4], [4, 5]);
  return pythonOverride([
    `items = ${JSON.stringify(items)}`,
    `capacity = ${capacity}`,
    'dp = [0] * (capacity + 1)',
    'for weight, value in items:',
    '    for current in range(capacity, weight - 1, -1):',
    '        candidate = dp[current - weight] + value',
    '        dp[current] = max(dp[current], candidate)',
    'print(dp[capacity])'
  ], cppProgram, [['Item items[]', 'items ='], ['int capacity', 'capacity ='], ['vector<int> dp', 'dp ='], ['for (const Item', 'for weight'], ['for (int c =', 'for current'], ['int candidate', 'candidate ='], ['dp[c] = max', 'dp[current]'], ['cout << dp[capacity]', 'print(dp[capacity])']]);
}

function pythonShapeProgram(cppProgram, showInterface) {
  const lines = [
    'class Shape:', '    def area(self):', '        raise NotImplementedError',
    'class Rectangle(Shape):', '    def __init__(self, width, height):', '        self.width = width', '        self.height = height',
    '    def area(self):', '        return self.width * self.height',
    'rectangle = Rectangle(4, 3)', 'shape = rectangle',
    'print(shape.area())'
  ];
  const anchors = [['class Shape', 'class Shape:'], ['virtual double area', 'def area(self):'], ['class Rectangle', 'class Rectangle(Shape):'], ['double width', 'self.width'], ['double height', 'self.height'], ['Rectangle(double', 'def __init__'], ['double area() const override', 'return self.width'], ['Rectangle rectangle', 'rectangle ='], [showInterface ? 'Shape& item' : 'Shape* shape', 'shape = rectangle'], ['cout << shape->area', 'print(shape.area())'], ['cout << item.area', 'print(shape.area())']];
  return pythonOverride(lines, cppProgram, anchors);
}

function pythonReplaceExpression(source) {
  let text = source.trim().replace(/;\s*$/, '');
  text = text.replace(/\bchar\('A'\s*\+\s*([^()]+)\)/g, (_, expression) => 'chr(ord("A") + ' + expression + ')');
  const preservedStrings = [];
  text = text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, value => {
    const marker = '__PYTHON_STRING_' + preservedStrings.length + '__';
    preservedStrings.push(value);
    return marker;
  });
  text = text.replace(/std::/g, '');
  text = text.replace(/static_cast<\s*(?:int|size_t|long long)\s*>\(([^()]*(?:\([^()]*\)[^()]*)?)\)/g, (_, expr) => {
    const size = /^(\w+)\.size\(\)$/.exec(expr.trim());
    return size ? `len(${size[1]})` : expr.trim();
  });
  text = text.replace(/sizeof\((\w+)\)\s*\/\s*sizeof\(\1\[0\]\)/g, 'len($1)');
  text = text.replace(/([A-Za-z_]\w*)\.size\(\)/g, 'len($1)');
  text = text.replace(/([A-Za-z_]\w*)\.empty\(\)/g, '(not $1)');
  text = text.replace(/([A-Za-z_]\w*)\.front\(\)/g, '$1[0]');
  text = text.replace(/([A-Za-z_]\w*)\.back\(\)/g, '$1[-1]');
  text = text.replace(/([A-Za-z_]\w*)\.top\(\)/g, '$1[-1]');
  text = text.replace(/([A-Za-z_]\w*)\.first\b/g, '$1[0]').replace(/([A-Za-z_]\w*)\.second\b/g, '$1[1]');
  text = text.replace(/->/g, '.').replace(/\bnullptr\b/g, 'None').replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False');
  text = text.replace(/\bstatic_cast<[^>]+>\(([^()]*)\)/g, '$1');
  text = text.replace(/\(int\)\s*len\(([^()]*)\)/g, 'len($1)');
  text = text.replace(/\bboolalpha\s*<<\s*/g, '');
  text = text.replace(/&&/g, ' and ').replace(/\|\|/g, ' or ').replace(/!(?!=)/g, 'not ');
  text = text.replace(/\b([A-Za-z_]\w*)\.push_back\(/g, '$1.append(').replace(/\b([A-Za-z_]\w*)\.push\(/g, '$1.append(');
  text = text.replace(/\b([A-Za-z_]\w*)\.pop_back\(\)/g, '$1.pop()');
  text = text.replace(/\breverse\((\w+)\.begin\(\),\s*\1\.end\(\)\)/g, '$1.reverse()');
  text = text.replace(/\bswap\(([^,]+),\s*([^)]+)\)/g, '$1, $2 = $2, $1');
  text = text.replace(/\)\s*\/\s*2\b/g, ') // 2');
  text = text.replace(/([A-Za-z_]\w*)\s*=\s*([^()?]+)\?\s*([^:()]+)\s*:\s*([^()]+)/g, '$1 = $3 if $2 else $4');
  text = text.replace(/\(([^()?]+)\?\s*([^:()]+)\s*:\s*([^()]+)\)/g, '($2 if $1 else $3)');
  text = text.replace(/([^()?]+)\?\s*([^:()]+)\s*:\s*([^()]+)/g, '($2 if $1 else $3)');
  text = text.replace(/\s+/g, ' ').trim();
  text = pythonSanitizeIdentifiers(text);
  preservedStrings.forEach((value, index) => {
    text = text.replace('__PYTHON_STRING_' + index + '__', value);
  });
  return text;
}

function pythonSanitizeIdentifiers(source) {
  const reserved = new Map([['from', 'from_']]);
  let output = '', quote = '', escaped = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      output += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") { quote = char; output += char; continue; }
    const identifier = /^[A-Za-z_]\w*/.exec(source.slice(index));
    if (identifier) {
      output += reserved.get(identifier[0]) || identifier[0];
      index += identifier[0].length - 1;
    } else output += char;
  }
  return output;
}

function pythonPrint(source) {
  const match = /^(?:std::)?cout\s*<<\s*(.*)$/.exec(source);
  if (!match) return null;
  const raw = match[1].replace(/;\s*$/, '');
  const parts = [];
  let current = '', quote = '', depth = 0;
  for (let index = 0; index < raw.length; index++) {
    const char = raw[index], next = raw[index + 1];
    if (quote) { current += char; if (char === '\\') { current += next || ''; index++; } else if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") { quote = char; current += char; continue; }
    if ('([{'.includes(char)) depth++;
    if (')]}'.includes(char)) depth--;
    if (char === '<' && next === '<' && depth === 0) { parts.push(current.trim()); current = ''; index++; continue; }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  let end = '""';
  if (parts.at(-1) === "'\\n'" || parts.at(-1) === 'endl' || parts.at(-1) === 'std::endl') { parts.pop(); end = '"\\n"'; }
  else if (parts.at(-1) === "' '") { parts.pop(); end = '" "'; }
  const increments = [];
  const args = parts.filter(part=>part!=='boolalpha'&&part!=='std::boolalpha').map(part=>{
    const postfix = /^(\w+)\+\+$/.exec(part.replace(/\s/g,''));
    if (postfix) { increments.push(`${postfix[1]} += 1`); return postfix[1]; }
    return pythonReplaceExpression(part);
  }).filter(part => part && part !== "'\\n'");
  const printCall = !args.length && end === '"\\n"' ? 'print()' : `print(${args.join(', ') || "''"}, sep="", end=${end})`;
  return `${printCall}${increments.length?'; '+increments.join('; '):''}`;
}

function pythonMultiDeclaration(source) {
  const line = source.trim().replace(/;\s*$/, '');
  const declaration = /^(?:const\s+)?(?:unsigned\s+)?(?:long\s+long|long|int|double|float|bool|char|string|auto|size_t)\s+(.+)$/.exec(line);
  if (!declaration || !declaration[1].includes(',')) return null;
  const parts = [], text = declaration[1];
  let current = '', quote = '', depth = 0, escaped = false;
  for (const char of text) {
    if (quote) { current += char; if (escaped) escaped = false; else if (char === '\\') escaped = true; else if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") { quote = char; current += char; continue; }
    if ('([{'.includes(char)) depth++;
    else if (')]}'.includes(char)) depth--;
    if (char === ',' && depth === 0) { parts.push(current.trim()); current = ''; }
    else current += char;
  }
  if (current.trim()) parts.push(current.trim());
  if (parts.length < 2 || parts.some(part => !/^\w+\s*=/.test(part))) return null;
  const names = parts.map(part => part.slice(0, part.indexOf('=')).trim());
  const values = parts.map(part => pythonReplaceExpression(part.slice(part.indexOf('=') + 1)));
  const isInputCopies = values.every(value => value === 'input');
  return isInputCopies
    ? `${names.join(', ')} = ${values.map(value => `${value}.copy()`).join(', ')}`
    : `${names.join(', ')} = ${values.join(', ')}`;
}

function pythonTypeDeclaration(source) {
  let text = source.trim().replace(/;\s*$/, '');
  text = text.replace(/^(?:const\s+)?(?:unsigned\s+)?(?:long\s+long|long|int|double|float|bool|char|string|auto|size_t)\s+/, '');
  text = text.replace(/^(?:const\s+)?(?:vector|stack|queue|priority_queue|unordered_map|pair)<.*?>\s+/, '');
  text = text.replace(/^(?:const\s+)?(?:[A-Za-z_]\w*)\s*&\s*/, '');
  text = text.replace(/\b(?:const|final|override)\b/g, '').trim();
  return text;
}

function pythonForHeader(header) {
  const range = /^for\s*\(\s*(?:const\s+)?(?:int|size_t|auto|long long|[A-Za-z_]\w*)\s*[*&]?\s+(\w+)\s*:\s*(.+)\)$/.exec(header);
  if (range) return `for ${pythonSanitizeIdentifiers(range[1])} in ${pythonReplaceExpression(range[2])}:`;
  const match = /^for\s*\((.*);(.*);(.*)\)$/.exec(header);
  if (!match) return null;
  const [, initial, condition, update] = match.map(part => part.trim());
  const init = /^(?:(?:const\s+)?(?:int|size_t|long long|auto)\s+)?(\w+)\s*=\s*(.+)$/.exec(initial);
  const loopInit = /^\s*(?:const\s+)?int\s+\w+\s*=\s*[^,]+,\s*n\s*=\s*sizeof\(a\)\s*\/\s*sizeof\(a\[0\]\)\s*$/;
  let name, start;
  if (loopInit.test(initial)) { name = 'i'; start = '1'; }
  else if (init) { name = init[1]; start = pythonReplaceExpression(init[2]); }
  else {
    const conditionOnly = /^(\w+)\s*(<|<=|>|>=)\s*(.+)$/.exec(condition);
    if (!conditionOnly) return null;
    name = conditionOnly[1]; start = name;
  }
  const compare = new RegExp(`^${name}\\s*(<=|>=|<|>)\\s*(.+)$`).exec(condition);
  if (!compare) return null;
  const stop = loopInit.test(initial) ? 'len(a)' : pythonReplaceExpression(compare[2]);
  const increment = update.trim();
  let step = 1;
  if (/^(?:--\w+|\w+--)$/.test(increment)) step = -1;
  else {
    const subtract = /^\w+\s*-=?\s*(\d+)$/.exec(increment);
    if (subtract && increment.includes('-')) step = -Number(subtract[1]);
    const add = new RegExp(`^${name}\\s*\\+=\\s*(\\d+)$`).exec(increment);
    const assignAdd = new RegExp(`^${name}\\s*=\\s*${name}\\s*\\+\\s*(\\d+)$`).exec(increment);
    const assignSubtract = new RegExp(`^${name}\\s*=\\s*${name}\\s*-\\s*(\\d+)$`).exec(increment);
    if (add || assignAdd) step = Number((add || assignAdd)[1]);
    if (assignSubtract) step = -Number(assignSubtract[1]);
  }
  const operator = compare[1];
  let end = stop;
  if (operator === '<=') end = `(${stop}) + 1`;
  if (operator === '>') end = `(${stop}) - 1`;
  if (operator === '>=') end = `(${stop}) - 1`;
  return step < 0 ? `for ${name} in range(${start}, ${end}, ${step}):` : `for ${name} in range(${start}, ${end}):`;
}

function pythonConvertLine(id, source, insideMain, forcedIndent) {
  const sourceIndent = (source.match(/^\s*/) || [''])[0].length;
  const indent = Number.isInteger(forcedIndent) ? forcedIndent : sourceIndent + (insideMain && sourceIndent === 0 ? 4 : 0);
  const pad = ' '.repeat(indent);
  let line = source.trim().replace(/^}\s*/, '');
  if (!line || line.startsWith('#include') || line === 'using namespace std;' || line === 'return 0;' || line === 'return 0') return [];
  if (line.startsWith('//')) return [`${pad}#${line.slice(2)}`];
  if (/^int\s+main\s*\(\)\s*\{?$/.test(line)) return [`${pad}if __name__ == "__main__":`];
  if (line === '}' || line === '};' || line === 'public:' || line === 'private:' || line === 'protected:') return [];
  if (line.startsWith('struct ') || line.startsWith('class ')) return [];
  if (line === '{') return [];
  if (line.startsWith('for ')) {
    const control = pythonControlHead(line);
    if (control) {
      const converted = pythonForHeader(control.head.replace(/\s*\{\s*$/, ''));
      if (converted) {
        if (!control.tail || control.tail === '{') return [`${pad}${converted}`];
        const body = pythonInlineBody(id, control.tail);
        return [`${pad}${converted} ${body || 'pass'}`];
      }
    }
  }
  const control = pythonControlHead(line);
  const condition = control && /^(else\s+if|if|while)\s*\((.*)\)$/.exec(control.head.replace(/\s*\{\s*$/, ''));
  if (condition) {
    const keyword = condition[1] === 'else if' ? 'elif' : condition[1];
    const head = `${keyword} ${pythonReplaceExpression(condition[2])}:`;
    if (!control.tail || control.tail === '{') return [`${pad}${head}`];
    const body = pythonInlineBody(id, control.tail);
    return [`${pad}${head} ${body || 'pass'}`];
  }
  if (/^else\s*\{?$/.test(line)) return [`${pad}else:`];
  const inlineElse = /^else\s+(.+)$/.exec(line);
  if (inlineElse) {
    const body = pythonInlineBody(id, inlineElse[1]);
    return [`${pad}else: ${body || 'pass'}`];
  }
  const cout = pythonPrint(line);
  if (cout) return [`${pad}${cout}`];
  if (/^cin\s*>>/.test(line)) {
    const names = line.replace(/^cin\s*>>\s*/, '').replace(/;$/, '').split(/\s*>>\s*/).map(name => pythonSanitizeIdentifiers(name.trim())).filter(Boolean);
    if (names.length > 1) return [`${pad}${names.join(', ')} = map(int, input().split())`];
    return [`${pad}${names[0] || 'value'} = int(input())`];
  }
  if (/^return\b/.test(line)) return [`${pad}return ${pythonReplaceExpression(line.slice(6))}`.replace(/\s+$/, '')];
  const increment = /^(?:\+\+\s*(\w+)|(\w+)\s*\+\+|--\s*(\w+)|(\w+)\s*--);?$/.exec(line);
  if (increment) {
    const name = increment[1] || increment[2] || increment[3] || increment[4];
    return [`${pad}${name} ${increment[1] || increment[2] ? '+=' : '-='} 1`];
  }
  const nestedVector = /^vector\s*<\s*vector\s*<\s*\w+\s*>\s*>\s*(\w+)\s*\((.*)\);?$/.exec(line);
  if (nestedVector) {
    const args = nestedVector[2].split(',').map(item => item.trim());
    if (args.length === 2) {
      const fill = /vector\s*<.*>\s*\((.*)\)/.exec(args[1])?.[1] || '0';
      return [`${pad}${nestedVector[1]} = [[${pythonReplaceExpression(fill)} for _ in range(${pythonReplaceExpression(args[0])})] for _ in range(${pythonReplaceExpression(args[0])})]`];
    }
    return [`${pad}${nestedVector[1]} = [[] for _ in range(${pythonReplaceExpression(args[0])})]`];
  }
  const vector = /^vector\s*<.*>\s*(\w+)\s*(?:\((.*)\)|=\s*\{(.*)\}|\{(.*)\})?;?$/.exec(line);
  if (vector) {
    const name = vector[1], args = vector[2], literal = vector[3] ?? vector[4];
    if (literal !== undefined) return [`${pad}${name} = [${literal.replace(/[{}]/g, '')}]`];
    if (args !== undefined) {
      const parts = args.split(',').map(item => item.trim());
      if (parts.length === 2) return [`${pad}${name} = [${pythonReplaceExpression(parts[1])}] * (${pythonReplaceExpression(parts[0])})`];
      if (parts.length === 1 && parts[0]) return [`${pad}${name} = [None] * (${pythonReplaceExpression(parts[0])})`];
    }
    return [`${pad}${name} = []`];
  }
  if (/^(?:stack|queue)<.*?>\s+\w+;?$/.test(line)) return [`${pad}${line.match(/\s(\w+);?$/)[1]} = []`];
  if (/^priority_queue</.test(line)) return [`${pad}pq = []  # Python dùng heapq trong bài này`];
  const appendPostfix = /^([A-Za-z_]\w*)\.(?:push_back|append)\(([A-Za-z_]\w*)\[([A-Za-z_]\w*)\+\+\]\);?$/.exec(line);
  if (appendPostfix) return [`${pad}${appendPostfix[1]}.append(${appendPostfix[2]}[${appendPostfix[3]}])`, `${pad}${appendPostfix[3]} += 1`];
  line = line.replace(/\s*\{\s*$/, ' {');
  const functionHeader = /^(?:long\s+long|unsigned\s+long\s+long|void|int|bool|double|float|string|auto|[A-Za-z_]\w*(?:\s*<.*>)?(?:\s*[*&])?)\s+([A-Za-z_]\w*)\s*\((.*)\)\s*\{?;?$/.exec(line);
  if (functionHeader && !/^(if|for|while|switch)$/.test(functionHeader[1])) {
    if (line.endsWith(';')) return [];
    const params = functionHeader[2].split(',').map(param => param.trim()).filter(Boolean).map(param => pythonSanitizeIdentifiers(param.match(/([A-Za-z_]\w*)\s*$/)?.[1] || '')).join(', ');
    return [`${pad}def ${functionHeader[1]}(${params}):`];
  }
  const multi = pythonMultiDeclaration(line);
  if (multi) return [`${pad}${multi}`];
  const bare = /^(?:const\s+)?(int|double|float|bool|string|char|long\s+long)\s+(\w+)\s*;?$/.exec(line);
  if (bare) return [`${pad}${bare[2]} = ${bare[1] === 'bool' ? 'False' : bare[1] === 'string' || bare[1] === 'char' ? '""' : '0'}`];
  line = pythonTypeDeclaration(line);
  const cArray = /^([A-Za-z_]\w*)(?:\[\d+\])+\s*=\s*(\{.*\})$/.exec(line);
  if (cArray) return [`${pad}${cArray[1]} = ${cArray[2].replace(/\{/g, '[').replace(/\}/g, ']')}`];
  line = line.replace(/\b(?:int|double|bool|string|char|auto|size_t|long long)\s+/g, '');
  line = line.replace(/([A-Za-z_]\w*)\s*\[\]\s*=\s*\{([^{}]*)\}/, '$1 = [$2]');
  line = line.replace(/([A-Za-z_]\w*)\s*\{([^{}]*)\}/, '$1 = [$2]');
  line = line.replace(/\{\s*([^{}]*)\s*\}/g, '[$1]');
  line = pythonReplaceExpression(line);
  line = line.replace(/\s*,\s*/g, ', ');
  return line ? [`${pad}${line}`] : [];
}

function pythonInlineBody(id, tail) {
  let body = String(tail).trim();
  if (body.startsWith('{') && body.endsWith('}')) body = body.slice(1, -1).trim();
  const statements = splitPythonSourceLine(body).map(part => pythonConvertLine(id, part, false)[0]?.trim()).filter(Boolean);
  return statements.join('; ');
}

function pythonStructuralBraces(source) {
  const clean = String(source).replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$/g, '');
  const line = clean.trim().replace(/^(?:}\s*)+/, '').trim();
  const isBlock = line === '{' || /^(?:if\b|else\b|for\b|while\b|switch\b|class\b|struct\b|int\s+main\s*\(|(?:long\s+long|unsigned\s+long\s+long|void|int|bool|double|float|string|auto|[A-Za-z_]\w*(?:\s*<.*>)?(?:\s*[*&])?)\s+[A-Za-z_]\w*\s*\([^;]*\)\s*\{)/.test(line);
  const leadingCloses = (clean.match(/^\s*(}+)/)?.[1] || '').length;
  if (!isBlock) return { leadingCloses, opens: 0, closes: 0, isBlock: false };
  return {
    leadingCloses,
    opens: (clean.match(/{/g) || []).length,
    closes: (clean.match(/}/g) || []).length,
    isBlock: true
  };
}

function buildPythonLessonProgram(id, values, inputText, cppProgram) {
  const special = pythonSpecialProgram(id, values, cppProgram);
  if (special) return special;
  const pythonLines = [], sourceRanges = [];
  let scopeDepth = 0, pendingIndent = null;
  for (let index = 0; index < cppProgram.lines.length; index++) {
    const source = String(cppProgram.lines[index]);
    const sourceIndent = (source.match(/^\s*/) || [''])[0].length;
    const braces = pythonStructuralBraces(source);
    scopeDepth = Math.max(0, scopeDepth - braces.leadingCloses);
    const indentLevel = Math.max(scopeDepth, Math.ceil(sourceIndent / 4), pendingIndent ?? 0);
    const converted = splitPythonSourceLine(source).flatMap(part => pythonConvertLine(id, part, false, indentLevel * 4));
    const start = pythonLines.length;
    pythonLines.push(...converted);
    sourceRanges[index] = converted.length ? start : null;
    pendingIndent = null;
    if (braces.isBlock) scopeDepth = Math.max(0, scopeDepth + braces.opens - (braces.closes - braces.leadingCloses));
    if (braces.opens === 0 && converted.some(line => /^(?:\s*)(?:if|elif|else|for|while)\b.*:\s*$/.test(line))) pendingIndent = indentLevel + 1;
  }
  if (!pythonLines.some(line => line.trim())) pythonLines.push('# Chưa có bản Python cho bài này.');
  const nearest = sourceRanges.map((mapped, index) => {
    if (mapped !== null) return mapped;
    for (let distance = 1; distance < sourceRanges.length; distance++) {
      if (index - distance >= 0 && sourceRanges[index - distance] !== null) return sourceRanges[index - distance];
      if (index + distance < sourceRanges.length && sourceRanges[index + distance] !== null) return sourceRanges[index + distance];
    }
    return 0;
  });
  return { lines: pythonLines, sourceToDisplay: nearest, offset: 0 };
}

function pythonControlHead(source) {
  const match = /^(?:for|if|else\s+if|while)\s*\(/.exec(source);
  if (!match) return null;
  const start = source.indexOf('(', match.index), quoteStart = '';
  let quote = quoteStart, depth = 0, escaped = false;
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if (quote) { if (escaped) escaped = false; else if (char === '\\') escaped = true; else if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === '(') depth++;
    else if (char === ')' && --depth === 0) return { head: source.slice(0, index + 1).trim(), tail: source.slice(index + 1).trim() };
  }
  return null;
}

function splitPythonSourceLine(source) {
  const original = String(source), indent = (original.match(/^\s*/) || [''])[0], line = original.slice(indent.length), parts = [];
  let current = '', depth = 0, quote = '', escaped = false;
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (quote) { current += char; if (escaped) escaped = false; else if (char === '\\') escaped = true; else if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") { quote = char; current += char; continue; }
    if (char === '/' && line[index + 1] === '/') { current += line.slice(index); break; }
    if ('([{'.includes(char)) depth++;
    else if (')]}'.includes(char)) depth--;
    if (char === ';' && depth === 0) { if (current.trim()) parts.push(indent + current.trim() + ';'); current = ''; continue; }
    current += char;
  }
  if (current.trim()) parts.push(indent + current.trim());
  return parts.length ? parts : [line];
}
