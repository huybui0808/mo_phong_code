/* Fixed control-flow lesson models are registered here. */
function switchCaseScene(phase='initialize-choice',result='—',output='—'){
  const dispatched=['dispatch','assign','break','output','done'].includes(phase);
  const flowLocation=phase==='evaluate'?'selector':phase==='dispatch'||phase==='assign'?'case':phase==='break'?'break':phase==='output'?'stdout':phase==='done'?'return':null;
  const transferLocation=phase==='dispatch'?'case':phase==='output'||phase==='done'?'stdout':result==='Thứ Tư'?'result':null;
  const status=value=>{
    if(!dispatched)return'pending';
    if(value==='default')return'bypassed';
    if(value===3)return phase==='dispatch'?'matched':'selected';
    return'bypassed';
  };
  const explanation=value=>{
    if(value==='default')return dispatched?'Bỏ qua · đã có case khớp':'Chỉ dùng khi không case nào khớp';
    if(!dispatched)return'Chờ switch chọn nhánh';
    return value===3?'Đích nhảy trực tiếp · choice = 3':'Bỏ qua · switch nhảy thẳng tới case 3';
  };
  return{switchView:{choice:3,phase,result,output,flowLocation,transferLocation,cases:[
    {value:1,label:'Thứ Hai',status:status(1),note:explanation(1)},
    {value:2,label:'Thứ Ba',status:status(2),note:explanation(2)},
    {value:3,label:'Thứ Tư',status:status(3),note:explanation(3)},
    {value:'default',label:'Không hợp lệ',status:status('default'),note:explanation('default')}
  ]}};
}

const switchCaseCode=[
  '#include <iostream>','#include <string>','using namespace std;','int main() {',
  '    int choice = 3;','    string result;','    switch (choice) {',
  '        case 1:','            result = "Thứ Hai";','            break;',
  '        case 2:','            result = "Thứ Ba";','            break;',
  '        case 3:','            result = "Thứ Tư";','            break;',
  '        default:','            result = "Không hợp lệ";','            break;',
  '    }','    cout << result << \'\\n\';','    return 0;','}'
];

registerConcept({id:'switch-case',title:'switch / case / default',chapter:'loops',summary:'switch chọn đúng một nhánh theo giá trị; break đưa luồng ra khỏi switch.',caption:'Một giá trị → một case → một kết quả',level:'CƠ BẢN',code:switchCaseCode,
  lanes:[lane('GIÁ TRỊ',[card('choice','3','choice')]),lane('KẾT QUẢ',[card('result','chưa gán','result')])],frames:[
    f('Gán giá trị cho choice','Chương trình khởi tạo biến điều phối bằng 3.','choice = 3',4,[['choice',3,'Giá trị điều phối',true],['case','—','Chưa chọn'],['result','—','Chưa gán'],['stdout','chưa in','Đầu ra']],null,['choice'],[],[],'Các nhãn case chưa được chọn.',switchCaseScene('initialize-choice')),
    f('Khai báo result','Biến nhận kết quả được tạo và ban đầu là chuỗi rỗng.','result = ""',5,[['choice',3,'Giá trị điều phối'],['result','""','Chuỗi rỗng',true],['case','—','Chưa chọn'],['stdout','chưa in','Đầu ra']],null,['result'],['choice'],[],'Chưa nhánh nào chạy và stdout vẫn rỗng.',switchCaseScene('initialize-result','""')),
    f('Đọc biểu thức switch','switch lấy giá trị hiện tại của choice để chọn nhãn case phù hợp.','switch (choice) → 3',6,[['choice',3,'Giá trị được đọc',true],['case','điều phối','Chọn nhãn phù hợp'],['result','—','Chưa gán'],['stdout','chưa in','Đầu ra']],null,['switch'],['choice'],[],'C++ chọn đích theo giá trị switch; không chạy các case như những phép if nối tiếp.',switchCaseScene('evaluate')),
    f('Nhảy thẳng tới case 3','Giá trị 3 khớp nhãn case 3; luồng chuyển thẳng tới đó, bỏ qua case 1, case 2 và default.','choice = 3 → case 3',13,[['choice',3,'Giá trị điều phối'],['case',3,'Nhãn được chọn',true],['result','—','Chưa gán'],['luồng','đang vào case 3','Nhảy trực tiếp',true]],null,['case-3'],['case-1','case-2','default'],[],'Chỉ nhánh case 3 được thực hiện.',switchCaseScene('dispatch')),
    f('Gán kết quả cho nhánh','Lệnh trong case 3 gán chuỗi “Thứ Tư” vào biến result.','result = "Thứ Tư"',14,[['choice',3,'Giá trị điều phối'],['case',3,'Thân nhánh'],['result','Thứ Tư','Kết quả nhánh',true],['stdout','chưa in','Đầu ra']],null,['result'],['case-1','case-2','case-3'],[],'Giá trị đi từ nhánh đã chọn vào biến result.',switchCaseScene('assign','Thứ Tư')),
    f('break thoát switch','break đưa luồng ra khỏi switch sau lệnh gán; không chạy default tiếp nối.','break → ra khỏi switch',15,[['choice',3,'Giá trị điều phối'],['case',3,'Đã xong'],['result','Thứ Tư','Giữ nguyên'],['luồng','ra khỏi switch','break',true]],null,['break'],['result'],[],'Default đã bị bỏ qua vì case 3 khớp; break kết thúc switch.',switchCaseScene('break','Thứ Tư')),
    f('In kết quả','cout ghi result và ký tự xuống dòng ra stdout.','stdout = Thứ Tư\\n',20,[['result','Thứ Tư','Giá trị được in'],['stdout','Thứ Tư','Đầu ra',true]],null,['stdout'],['result'],[],'Đầu ra thực tế là “Thứ Tư” rồi xuống dòng.',switchCaseScene('output','Thứ Tư','Thứ Tư')),
    f('Kết thúc chương trình','return 0 kết thúc main sau khi kết quả đã được in.','return 0',21,[['result','Thứ Tư','Kết quả cuối'],['stdout','Thứ Tư','Đã in'],['return',0,'Mã kết thúc',true]],null,['exit'],['result','stdout'],[],'Chương trình kết thúc bình thường.',switchCaseScene('done','Thứ Tư','Thứ Tư'))
  ]
});

const doWhileCode=[
  '#include <iostream>','using namespace std;','int main() {',
  '    int count = 1;','    do {','        cout << count << \'\\n\';',
  '        ++count;','    } while (count < 3);','    return 0;','}'
];
const doWhileScene=(phase,count,iteration,decision,testCount,outputValues,flowLocation,valueLocation=null,activeStatement='')=>({
  doWhileView:{phase,count,iteration,decision,testCount,outputValues,flowLocation,valueLocation,currentValue:valueLocation?count:null,activeStatement}
});
const doWhileVars=(count,iteration,condition,output,activeCount=false)=>[
  ['count',count,'Giá trị hiện tại',activeCount],
  ['lượt',iteration,'Số lần vào thân'],
  ['while',condition,'Kiểm tra sau thân'],
  ['stdout',output||'chưa in','Đầu ra']
];
registerConcept({id:'do-while',title:'Vòng lặp do-while',chapter:'loops',summary:'Thân do chạy trước; điều kiện while được kiểm tra sau mỗi lượt.',caption:'Thân → kiểm tra sau → lặp/thoát',level:'CƠ BẢN',code:doWhileCode,
  lanes:[lane('TRẠNG THÁI',[card('count',1,'count')]),lane('ĐẦU RA',[card('stdout','chưa in','stdout')])],frames:[
    f('Khởi tạo count','count bắt đầu bằng 1; thân vòng lặp chưa chạy.','count = 1',3,doWhileVars(1,0,'chưa kiểm tra','',true),null,['count'],[],[],'Lệnh do-while chưa kiểm điều kiện ở đây.',doWhileScene('initialize',1,0,null,null,[],null)),
    f('Vào thân do lần đầu','Lệnh do đưa chương trình vào thân ngay; điều kiện chưa được đọc.','do → thân lần 1',4,doWhileVars(1,1,'chưa kiểm tra','',true),null,['body'],['count'],[],'Đây là điểm khác với while: thân do chạy trước lần kiểm tra đầu tiên.',doWhileScene('body-first',1,1,null,null,[],'body','body','entry')),
    f('In count = 1','cout đưa giá trị hiện tại 1 ra stdout rồi xuống dòng.','stdout: 1',5,doWhileVars(1,1,'chưa kiểm tra','1\\n'),null,['output'],['count'],[],'Giá trị được in trước khi điều kiện while được kiểm tra.',doWhileScene('output-first',1,1,null,null,[1],'body','stdout','output')),
    f('Tăng count lên 2','++count chạy sau khi in, nên điều kiện sẽ đọc giá trị 2.','count: 1 → 2',6,doWhileVars(2,1,'chưa kiểm tra','1\\n',true),null,['increment'],['output'],[],'Thân lặp kết thúc; kế tiếp mới đến điều kiện while.',doWhileScene('increment-first',2,1,null,null,[1],'body',null,'increment')),
    f('Kiểm tra 2 < 3','Điều kiện đúng nên luồng quay lại đầu thân do cho lượt thứ hai.','2 < 3 → đúng · lặp lại',7,doWhileVars(2,1,'2 < 3 → đúng','1\\n',true),null,['condition'],['increment'],[],'Điều kiện được kiểm tra sau thân; đúng thì bắt đầu lượt kế tiếp.',doWhileScene('condition-true',2,1,true,2,[1],'condition','body','condition')),
    f('In count = 2','Lượt thứ hai in giá trị 2; lần in thứ nhất vẫn còn trong stdout.','stdout: 1, 2',5,doWhileVars(2,2,'2 < 3 → đúng','1\\n2\\n'),null,['output'],['condition'],[],'Luồng đã quay về thân do và tiếp tục sau lần kiểm tra đúng.',doWhileScene('output-second',2,2,true,2,[1,2],'body','stdout','output')),
    f('Tăng count lên 3','++count đưa giá trị lên 3; điều kiện 2 < 3 trước đó không được tính lại.','count: 2 → 3',6,doWhileVars(3,2,'2 < 3 → đúng (lượt trước)','1\\n2\\n',true),null,['increment'],['output'],[],'Sau bước tăng, chương trình mới đánh giá while với count = 3.',doWhileScene('increment-second',3,2,true,2,[1,2],'body',null,'increment')),
    f('Kiểm tra 3 < 3','Điều kiện sai nên vòng lặp kết thúc sau đúng hai lượt thân.','3 < 3 → sai · thoát vòng',7,doWhileVars(3,2,'3 < 3 → sai','1\\n2\\n',true),null,['condition-false'],['increment'],[],'Không quay lại thân; chương trình đi tiếp sau vòng lặp.',doWhileScene('condition-false',3,2,false,3,[1,2],'condition',null,'condition')),
    f('Kết thúc chương trình','return 0 kết thúc main sau khi vòng lặp in đủ hai dòng.','return 0',8,doWhileVars(3,2,'3 < 3 → sai','1\\n2\\n'),null,['exit'],['stdout'],[],'Đầu ra cuối gồm 1 rồi 2; thân đã chạy trước lần kiểm tra đầu tiên.',doWhileScene('finish',3,2,false,3,[1,2],'exit',null,'exit'))
  ]
});
