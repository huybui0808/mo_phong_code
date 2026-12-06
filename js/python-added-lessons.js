/* Explicit Python programs and source anchors for the new lesson models. */
function pythonAddedLessonProgram(id,values,cppProgram){
  if(id==='char-frequency')return pythonOverride([
    'text = "ABAA"','target = "A"','count = 0',
    'for i, char in enumerate(text):','    if char == target:','        count += 1',
    'print(count)','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['const string text','text ='],['const char target','target ='],['int count = 0','count = 0'],
    ['for (int i','for i, char'],['if (text[i] == target)','if char == target:'],
    ['cout << count','print(count)'],['return 0;','# C++ return 0']
  ]);
  if(id==='anagram')return pythonOverride([
    'first = "AB"','second = "BA"','balance = {}',
    'for char in first:','    balance[char] = balance.get(char, 0) + 1',
    'for char in second:','    balance[char] = balance.get(char, 0) - 1',
    'same = all(value == 0 for value in balance.values())','print("true" if same else "false")','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['const string first','first ='],['const string second','second ='],['array<int, 26> balance','balance ='],
    ['for (char ch : first)','for char in first:'],['++balance[','balance[char] ='],
    ['for (char ch : second)','for char in second:'],['--balance[','balance[char] ='],
    ['const bool same','same = all('],['cout << boolalpha','print("true"'],['return 0;','# C++ return 0']
  ]);
  if(id==='substring-search')return pythonOverride([
    'text = "BANANA"','pattern = "ANA"','found = -1','start = 0','j = 0',
    'while start + len(pattern) <= len(text):','    j = 0',
    '    while j < len(pattern) and text[start + j] == pattern[j]:','        j += 1',
    '    if j == len(pattern):','        found = start','        break','    start += 1',
    'print(found)','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['const string text','text ='],['const string pattern','pattern ='],['int found = -1','found = -1'],
    ['int start = 0','start = 0'],['int j = 0','j = 0'],['while (start +','while start +'],
    ['while (j <','while j <'],['++j;','j += 1'],['if (j ==','if j =='],
    ['found = start','found = start'],['break;','break'],['++start;','start += 1'],
    ['cout << found','print(found)'],['return 0;','# C++ return 0']
  ]);
  if(id==='kruskal-dsu')return pythonOverride([
    'class DSU:',
    '    def __init__(self, size):','        self.parent = list(range(size))','        self.rank = [0] * size',
    '    def find(self, node):','        if self.parent[node] != node:','            self.parent[node] = self.find(self.parent[node])','        return self.parent[node]',
    '    def union(self, left, right):','        left = self.find(left)','        right = self.find(right)','        if left == right: return False',
    '        if self.rank[left] < self.rank[right]: left, right = right, left','        self.parent[right] = left',
    '        if self.rank[left] == self.rank[right]: self.rank[left] += 1','        return True',
    'demo = DSU(5)','demo.find(0)','demo.find(1)','demo.union(0, 1)','demo.find(2)','demo.find(3)','demo.union(2, 3)',
    'demo.find(1)','demo.find(2)','demo.union(0, 2)','demo.find(3)','demo.find(4)','demo.union(3, 4)','demo.find(4)','demo.union(1, 4)',
    'edges = [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4), (1, 3, 5)]',
    'edges.sort(key=lambda edge: edge[2])','dsu = DSU(4)','total = 0','chosen = []',
    'for left, right, weight in edges:','    if dsu.union(left, right):','        chosen.append((left, right, weight))','        total += weight',
    '    if len(chosen) == 3: break','print(total)','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['class DSU','class DSU:'],['vector<int> parent, rank','self.parent ='],['int find(int x)','def find(self, node):'],
    ['bool unite(int a, int b)','def union(self, left, right):'],['DSU demo(5)','demo = DSU(5)'],
    ['demo.find(0)','demo.find(0)'],['demo.find(1)','demo.find(1)'],['demo.unite(0, 1)','demo.union(0, 1)'],
    ['demo.find(2)','demo.find(2)'],['demo.find(3)','demo.find(3)'],['demo.unite(2, 3)','demo.union(2, 3)'],
    ['demo.find(1)','demo.find(1)'],['demo.find(2)','demo.find(2)'],['demo.unite(0, 2)','demo.union(0, 2)'],
    ['demo.find(3)','demo.find(3)'],['demo.find(4)','demo.find(4)'],['demo.unite(3, 4)','demo.union(3, 4)'],
    ['demo.unite(1, 4)','demo.union(1, 4)'],['vector<Edge> edges','edges ='],['sort(edges.begin()','edges.sort'],
    ['DSU dsu(4)','dsu = DSU'],['int total = 0','total = 0'],['vector<Edge> chosen','chosen = []'],
    ['for (const Edge& edge','for left, right, weight'],['if (dsu.unite','if dsu.union'],['chosen.push_back','chosen.append'],['total += edge.weight','total += weight'],
    ['chosen.size() == 3','if len(chosen)'],['cout << total','print(total)'],['return 0;','# C++ return 0']
  ]);
  if(id==='topological-sort')return pythonOverride([
    'from collections import deque','nodes = "ABCDE"',
    'graph = {"A": ["C"], "B": ["C", "D"], "C": ["E"], "D": ["E"], "E": []}',
    'indegree = {"A": 0, "B": 0, "C": 2, "D": 1, "E": 2}',
    'ready = deque()','order = ""','for node in nodes:',
    '    if indegree[node] == 0: ready.append(node)','while ready:',
    '    node = ready.popleft(); order += node','    for neighbor in graph[node]:',
    '        indegree[neighbor] -= 1','        if indegree[neighbor] == 0:',
    '            ready.append(neighbor)','print(order)','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['const vector<char> nodes','nodes ='],['const vector<vector<int>> graph','graph ='],['vector<int> indegree','indegree ='],
    ['queue<char> ready','ready = deque()'],['string order','order ='],['for (char node : nodes)','for node in nodes:'],
    ["if (indegree[node - 'A'] == 0)",'if indegree[node] == 0:'],['while (!ready.empty())','while ready:'],
    ['char u = ready.front()','node = ready.popleft(); order += node'],
    ['for (int v : graph','for neighbor in graph[node]:'],['--indegree[v]','indegree[neighbor] -= 1'],
    ['if (indegree[v] == 0)','if indegree[neighbor] == 0:'],
    ["ready.push(static_cast<char>('A' + v))",'ready.append(neighbor)'],['cout << order','print(order)'],['return 0;','# C++ return 0']
  ]);
  if(id==='edit-distance')return pythonOverride([
    'source = "CAT"','target = "CUT"','n, m = len(source), len(target)',
    'dp = [[0] * (m + 1) for _ in range(n + 1)]',
    'for i in range(n + 1): dp[i][0] = i','for j in range(m + 1): dp[0][j] = j',
    'for i in range(1, n + 1):','    for j in range(1, m + 1):',
    '        if source[i - 1] == target[j - 1]: dp[i][j] = dp[i - 1][j - 1]',
    '        else: dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])',
    'distance = dp[n][m]','i, j = n, m','while i > 0 or j > 0:',
    '    if i > 0 and j > 0 and source[i - 1] == target[j - 1] and dp[i][j] == dp[i - 1][j - 1]: i -= 1; j -= 1',
    '    elif i > 0 and j > 0 and dp[i][j] == dp[i - 1][j - 1] + 1: i -= 1; j -= 1',
    '    elif i > 0 and dp[i][j] == dp[i - 1][j] + 1: i -= 1','    else: j -= 1',
    'print(distance)','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['const string source','source ='],['const string target','target ='],['const int n =','n, m ='],
    ['vector<vector<int>> dp','dp ='],['for (int i = 0; i <= n','for i in range(n + 1)'],['for (int j = 0; j <= m','for j in range(m + 1)'],
    ['for (int i = 1; i <= n','for i in range(1'],['for (int j = 1; j <= m','for j in range(1'],
    ['if (source[i - 1]','if source[i - 1]'],['else dp[i][j]','else: dp[i][j]'],['const int distance','distance ='],
    ['int i = n, j = m','i, j = n, m'],['while (i > 0 || j > 0)','while i > 0'],
    ['source[i - 1] == target[j - 1] && dp','if i > 0'],['else if (i > 0 && j > 0','elif i > 0'],
    ['else if (i > 0 && dp','elif i > 0'],['else --j','else: j -= 1'],['cout << distance','print(distance)'],['return 0;','# C++ return 0']
  ]);
  if(id==='do-while')return pythonOverride([
    '# Python không có do-while; kiểm tra sau thân.',
    'count = 1','while True:','    print(count)','    count += 1',
    '    if count >= 3:','        break','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['int count =','count ='],['do {','while True:'],['cout << count','print(count)'],
    ['++count;','count += 1'],['} while (count < 3);','if count >= 3:'],['return 0;','# C++ return 0']
  ]);
  if(id==='switch-case')return pythonOverride([
    '# Python 3.10+: match/case.',
    'choice = 3','result = ""','match choice:','    case 1:','        result = "Thứ Hai"',
    '        # Không cần break.',
    '    case 2:','        result = "Thứ Ba"',
    '        # Không cần break.',
    '    case 3:','        result = "Thứ Tư"',
    '        # Không cần break.',
    '    case _:','        result = "Không hợp lệ"',
    '        # Không cần break.',
    'print(result)','# C++ return 0 kết thúc main.'
  ],cppProgram,[
    ['int choice =','choice ='],['string result;','result ='],['switch (choice)','match choice:'],
    ['case 1:','case 1:'],['result = "Thứ Hai"','result = "Thứ Hai"'],['break;','# Không cần break.'],
    ['case 2:','case 2:'],['result = "Thứ Ba"','result = "Thứ Ba"'],['break;','# Không cần break.'],
    ['case 3:','case 3:'],['result = "Thứ Tư"','result = "Thứ Tư"'],['break;','# Không cần break.'],
    ['default:','case _:'],['result = "Không hợp lệ"','result = "Không hợp lệ"'],['break;','# Không cần break.'],
    ['cout << result','print(result)'],['return 0;','# C++ return 0']
  ]);
  return null;
}
