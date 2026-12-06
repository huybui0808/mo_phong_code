/* Fixed string-algorithm lesson models are registered here. */
const charFrequencyCode=[
  '#include <iostream>','#include <string>','using namespace std;','int main() {',
  '    const string text = "ABAA";',"    const char target = 'A';",'    int count = 0;',
  '    for (int i = 0; i < static_cast<int>(text.size()); ++i) {',
  '        if (text[i] == target) ++count;','    }',"    cout << count << '\\n';",
  '    return 0;','}'
];
const charFrequencyData={text:'ABAA',target:'A',matches:[0,2,3]};
const charFrequencyScene=(phase,index=null,count=0,output=null)=>({
  stringAlgorithmView:{type:'char-frequency',phase,text:charFrequencyData.text,target:charFrequencyData.target,index,count,matches:charFrequencyData.matches,output}
});
const charFrequencyVariables=(index,charValue,count,match)=>[
  ['i',index??'—','Vị trí đang xét',index!==null],
  ['text[i]',charValue??'—','Ký tự hiện tại',charValue!==null],
  ['target',charFrequencyData.target,'Ký tự cần đếm',false],
  ['count',count,'Số lần xuất hiện',true]
];
registerConcept({id:'char-frequency',title:'Đếm tần suất ký tự',chapter:'arrays',summary:'Duyệt chuỗi một lần; chỉ tăng bộ đếm khi ký tự hiện tại trùng ký tự cần tìm.',caption:'Chuỗi → so sánh ký tự → bộ đếm',level:'CƠ BẢN',code:charFrequencyCode,lanes:[],frames:[
  f('Khởi tạo bộ đếm','Chuỗi ABAA cần đếm ký tự A; count bắt đầu bằng 0.','count = 0',6,charFrequencyVariables(null,null,0,null),null,['count'],[],[],'Chưa ký tự nào được xét.',charFrequencyScene('initialize')),
  f('Xét A ở vị trí 0','text[0] bằng target nên chạy ++count; số lần đếm tăng lên 1.','A == A → count = 1',8,charFrequencyVariables(0,'A',1,true),null,['scanner','count'],[],[],'Một lần xuất hiện đã được ghi nhận.',charFrequencyScene('match',0,1)),
  f('Xét B ở vị trí 1','B khác A nên điều kiện sai; count giữ nguyên bằng 1.','B != A → count = 1',8,charFrequencyVariables(1,'B',1,false),null,['scanner'],['count'],[],'Ký tự khác mục tiêu không làm đổi bộ đếm.',charFrequencyScene('skip',1,1)),
  f('Xét A ở vị trí 2','Ký tự tiếp theo trùng target; count tăng từ 1 lên 2.','A == A → count = 2',8,charFrequencyVariables(2,'A',2,true),null,['scanner','count'],[],[],'Bộ đếm chỉ tăng ở vị trí khớp.',charFrequencyScene('match',2,2)),
  f('Xét A ở vị trí 3','Ký tự cuối cũng là A; count tăng lên 3 và chuỗi đã duyệt hết.','A == A → count = 3',8,charFrequencyVariables(3,'A',3,true),null,['scanner','count'],[],[],'Không còn ký tự nào phía sau vị trí 3.',charFrequencyScene('match',3,3)),
  f('In số lần xuất hiện','cout in 3 ra stdout rồi xuống dòng.','stdout = 3',10,charFrequencyVariables(null,null,3,true),null,['stdout'],['count'],[],'Chuỗi ABAA có đúng ba ký tự A.',charFrequencyScene('output',null,3,3)),
  f('Kết thúc chương trình','return 0 kết thúc main sau khi kết quả đã được in.','return 0',11,charFrequencyVariables(null,null,3,true),null,['exit'],['stdout','count'],[],'Kết quả cuối vẫn là 3.',charFrequencyScene('done',null,3,3))
]});

const anagramCode=[
  '#include <algorithm>','#include <array>','#include <iostream>','#include <string>','using namespace std;','int main() {',
  '    const string first = "AB";','    const string second = "BA";','    array<int, 26> balance{};',
  "    for (char ch : first) ++balance[ch - 'A'];", "    for (char ch : second) --balance[ch - 'A'];",
  '    const bool same = all_of(balance.begin(), balance.end(), [](int value) { return value == 0; });',
  "    cout << boolalpha << same << '\\n';",'    return 0;','}'
];
const anagramData={first:'AB',second:'BA'};
const anagramScene=(phase,activeString=null,index=null,balanceA=0,balanceB=0,same=null,output=null)=>({
  stringAlgorithmView:{type:'anagram',phase,first:anagramData.first,second:anagramData.second,activeString,index,balance:{A:balanceA,B:balanceB},currentKey:activeString==='first'?anagramData.first[index]:activeString==='second'?anagramData.second[index]:null,same,output}
});
const anagramVariables=(character,balanceA,balanceB,same)=>[
  ['ch',character??'—','Ký tự đang xử lý',character!==null],
  ['balance[A]',balanceA,'Số dư tần suất A',balanceA!==0],
  ['balance[B]',balanceB,'Số dư tần suất B',balanceB!==0],
  ['same',same===null?'chưa so':same,'Hai tần suất có cân bằng',same!==null]
];
registerConcept({id:'anagram',title:'Kiểm tra hai chuỗi đảo chữ',chapter:'arrays',summary:'Cộng tần suất của chuỗi đầu, trừ chuỗi sau; mọi số dư bằng 0 nghĩa là hai chuỗi là anagram.',caption:'Chuỗi A → số dư ký tự ← chuỗi B',level:'CƠ BẢN',code:anagramCode,lanes:[],frames:[
  f('Khởi tạo số dư ký tự','Hai chuỗi AB và BA cần so sánh; balance bắt đầu bằng 26 số 0.','balance[26] = 0',8,anagramVariables(null,0,0,null),null,['balance'],[],[],'Chưa ký tự nào được cộng hoặc trừ.',anagramScene('initialize')),
  f('Cộng ký tự A của chuỗi đầu','Ký tự A xuất hiện ở first[0], nên balance[A] tăng từ 0 lên 1.','balance[A] = 1',9,anagramVariables('A',1,0,null),null,['scanner','balance'],[],[],'Chuỗi đầu tạm thời dư một chữ A.',anagramScene('count-first','first',0,1,0)),
  f('Cộng ký tự B của chuỗi đầu','Ký tự B xuất hiện ở first[1], nên balance[B] cũng tăng lên 1.','balance[B] = 1',9,anagramVariables('B',1,1,null),null,['scanner','balance'],[],[],'Chuỗi đầu hiện có một A và một B.',anagramScene('count-first','first',1,1,1)),
  f('Trừ ký tự B của chuỗi sau','Ký tự B xuất hiện ở second[0]; số dư B giảm về 0.','balance[B] = 0',10,anagramVariables('B',1,0,null),null,['scanner','balance'],[],[],'Hai chuỗi đã cân bằng ở ký tự B.',anagramScene('subtract-second','second',0,1,0)),
  f('Trừ ký tự A của chuỗi sau','Ký tự A xuất hiện ở second[1]; số dư A cũng về 0.','balance[A] = 0',10,anagramVariables('A',0,0,null),null,['scanner','balance'],[],[],'Mọi ký tự có số dư bằng 0.',anagramScene('subtract-second','second',1,0,0)),
  f('So sánh các tần suất','all_of kiểm tra cả 26 ô; không ô nào khác 0 nên hai chuỗi dùng cùng ký tự.','same = true',11,anagramVariables(null,0,0,true),null,['balance','decision'],[],[],'Thứ tự ký tự không ảnh hưởng kết quả.',anagramScene('compare',null,null,0,0,true)),
  f('In kết quả','cout in true ra stdout rồi xuống dòng.','stdout = true',12,anagramVariables(null,0,0,true),null,['stdout'],[],[],'Kết quả được in trước khi main kết thúc.',anagramScene('output',null,null,0,0,true,true)),
  f('Kết thúc chương trình','return 0 kết thúc main sau khi in true.','return 0',13,anagramVariables(null,0,0,true),null,['exit'],['stdout'],[],'AB và BA là anagram của nhau.',anagramScene('done',null,null,0,0,true,true))
]});

const substringSearchCode=[
  '#include <iostream>','#include <string>','using namespace std;','int main() {',
  '    const string text = "BANANA";','    const string pattern = "ANA";','    int found = -1;','    int start = 0;','    int j = 0;',
  '    while (start + static_cast<int>(pattern.size()) <= static_cast<int>(text.size())) {',
  '        j = 0;','        while (j < static_cast<int>(pattern.size()) && text[start + j] == pattern[j]) ++j;',
  '        if (j == static_cast<int>(pattern.size())) {','            found = start; break;','        }',
  '        ++start;','    }',"    cout << found << '\\n';",'    return 0;','}'
];
const substringSearchData={text:'BANANA',pattern:'ANA'};
const substringSearchScene=(phase,start=0,j=0,found=-1,output=null)=>({
  stringAlgorithmView:{type:'substring-search',phase,text:substringSearchData.text,pattern:substringSearchData.pattern,start,j,found,output}
});
const substringSearchVariables=(start,j,character,found)=>[
  ['start',start,'Vị trí bắt đầu cửa sổ',true],
  ['j',j,'Ký tự trong pattern',j!==null],
  ['text[start+j]',character??'—','Ký tự đang so sánh',character!==null],
  ['found',found,'Chỉ số đầu tiên hoặc -1',true]
];
registerConcept({id:'substring-search',title:'Tìm chuỗi con',chapter:'arrays',summary:'Trượt cửa sổ trên chuỗi; so từng ký tự và dừng tại vị trí khớp đầu tiên.',caption:'Cửa sổ → so ký tự → chỉ số đầu tiên',level:'CƠ BẢN',code:substringSearchCode,lanes:[],frames:[
  f('Khởi tạo vị trí tìm kiếm','text là BANANA, pattern là ANA; found bắt đầu bằng -1 và cửa sổ đầu ở 0.','start = 0 · found = -1',7,substringSearchVariables(0,0,null,-1),null,['window'],[],[],'Chỉ số kết quả dùng quy ước bắt đầu từ 0.',substringSearchScene('initialize')),
  f('So ký tự đầu ở cửa sổ 0','text[0] là B, pattern[0] là A; vòng trong dừng vì ký tự đầu không khớp.','B != A · cửa sổ 0 sai',11,substringSearchVariables(0,0,'B',-1),null,['text-scan','pattern-scan'],[],[],'Chưa tăng j vì điều kiện while sai ngay ở ký tự đầu.',substringSearchScene('mismatch',0,0,-1)),
  f('Kiểm tra cửa sổ 0 chưa đủ pattern','j = 0 khác độ dài pattern 3 nên nhánh tìm thấy không chạy.','0 != 3 → chưa khớp',12,substringSearchVariables(0,0,null,-1),null,['window'],[],[],'Vòng lặp chuyển sang thử vị trí bắt đầu tiếp theo.',substringSearchScene('not-found',0,0,-1)),
  f('Trượt sang vị trí 1','++start đưa cửa sổ tới ANA; j được đặt lại 0 ở đầu lượt kế.','start = 1 · j = 0',15,substringSearchVariables(1,0,null,-1),null,['window'],[],[],'Cửa sổ bắt đầu tại text[1].',substringSearchScene('advance',1,0,-1)),
  f('Khớp ký tự đầu tiên','text[1] và pattern[0] đều là A; j tăng lên 1.','A == A · j = 1',11,substringSearchVariables(1,1,'A',-1),null,['text-scan','pattern-scan'],[],[],'So sánh cùng vị trí tương đối trong cửa sổ.',substringSearchScene('compare',1,0,-1)),
  f('Khớp ký tự thứ hai','text[2] và pattern[1] đều là N; j tăng lên 2.','N == N · j = 2',11,substringSearchVariables(1,2,'N',-1),null,['text-scan','pattern-scan'],[],[],'Hai ký tự đầu của pattern đã khớp liên tiếp.',substringSearchScene('compare',1,1,-1)),
  f('Khớp ký tự thứ ba','text[3] và pattern[2] đều là A; j tăng lên 3, bằng độ dài pattern.','A == A · j = 3',11,substringSearchVariables(1,3,'A',-1),null,['text-scan','pattern-scan'],[],[],'Toàn bộ cửa sổ text[1..3] khớp ANA.',substringSearchScene('compare',1,2,-1)),
  f('Ghi nhận vị trí khớp đầu tiên','Điều kiện j == pattern.size() đúng; found nhận 1 rồi break dừng tìm kiếm.','found = 1 · break',13,substringSearchVariables(1,3,null,1),null,['found','exit'],[],[],'Không xét các vị trí xuất hiện sau vị trí khớp đầu tiên.',substringSearchScene('found',1,3,1)),
  f('In chỉ số tìm thấy','cout ghi found = 1 ra stdout và xuống dòng.','stdout = 1',17,substringSearchVariables(1,3,null,1),null,['stdout'],[],[],'Kết quả được in trước khi main kết thúc.',substringSearchScene('output',1,3,1,1)),
  f('Kết thúc main','return 0 kết thúc chương trình sau khi đã in kết quả.','return 0',18,[['found',1,'Chỉ số đã tìm thấy',false],['stdout','1','Kết quả được giữ lại',true],['return',0,'Mã kết thúc bình thường',true]],null,['exit'],['stdout'],[],'stdout không đổi khi main kết thúc.',substringSearchScene('done',1,3,1,1))
]});
