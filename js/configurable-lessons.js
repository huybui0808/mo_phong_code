/* Bài mẫu có đầu vào thay đổi được và trace được tính lại đúng theo đầu vào. */
const configurableLessonInputs={
  operators:{type:'pair',label:'Hai số nguyên a, b',description:'Nhập hai số nguyên từ −1000 đến 1000; b phải khác 0 để phép chia và chia dư hợp lệ.',min:-1000,max:1000,nonZeroIndices:[1],placeholder:'Ví dụ: 17, 5'},
  loop:{type:'array',label:'Dãy số cần cộng dồn',min:-1000000,max:1000000,placeholder:'Ví dụ: 2, 5, 1, 4'},
  bubble:{type:'array',label:'Dãy số cần sắp xếp bằng Bubble Sort',minItems:2,min:-1000000,max:1000000,placeholder:'Ví dụ: 5, 2, 8, 1, 6'},
  selection:{type:'array',label:'Dãy số cần sắp xếp bằng Selection Sort',minItems:2,min:-1000000,max:1000000,placeholder:'Ví dụ: 5, 2, 8, 1, 6'},
  insertion:{type:'array',label:'Dãy số cần sắp xếp bằng Insertion Sort',minItems:2,min:-1000000,max:1000000,placeholder:'Ví dụ: 5, 2, 8, 1, 6'},
  fibonacci:{type:'scalar',label:'Số hạng n',min:0,max:8,placeholder:'Ví dụ: 6'},
  'gcd-euclid':{type:'pair',label:'Hai số a, b',min:0,max:999,placeholder:'Ví dụ: 48, 18'},
  'prime-check':{type:'scalar',label:'Số cần kiểm tra n',min:0,max:1000000000,placeholder:'Ví dụ: 1000003'},
  'multiplication-table':{type:'pair',label:'Số hàng, số cột',min:1,max:6,placeholder:'Ví dụ: 4, 5'},
  'nested-loops':{type:'scalar',label:'Số hàng n',min:1,max:10,placeholder:'Ví dụ: 5'},
  'pattern-rectangle':{type:'scalar',label:'Kích thước n',min:2,max:10,placeholder:'Ví dụ: 4'},
  'pattern-inverted-triangle':{type:'scalar',label:'Số hàng n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'pattern-pyramid':{type:'scalar',label:'Chiều cao n',min:2,max:10,placeholder:'Ví dụ: 4'},
  'pattern-diamond':{type:'scalar',label:'Nửa chiều cao n',min:2,max:10,placeholder:'Ví dụ: 4'},
  'pattern-hollow-square':{type:'scalar',label:'Cạnh n',min:3,max:10,placeholder:'Ví dụ: 5'},
  'pattern-x':{type:'scalar',label:'Cạnh n',min:3,max:10,placeholder:'Ví dụ: 5'},
  'pattern-right-triangle':{type:'scalar',label:'Số hàng n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'pattern-inverted-pyramid':{type:'scalar',label:'Chiều cao n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'pattern-hollow-pyramid':{type:'scalar',label:'Chiều cao n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'pattern-hollow-diamond':{type:'scalar',label:'Nửa chiều cao n',min:2,max:10,placeholder:'Ví dụ: 4'},
  'pattern-butterfly':{type:'scalar',label:'Nửa chiều cao n',min:2,max:10,placeholder:'Ví dụ: 4'},
  'pattern-checkerboard':{type:'scalar',label:'Số hàng và cột n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'pattern-floyd-triangle':{type:'scalar',label:'Số hàng n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'pattern-number-triangle':{type:'scalar',label:'Số hàng n',min:2,max:10,placeholder:'Ví dụ: 5'},
  'sum-n':{type:'scalar',label:'Giới hạn n',min:1,max:10,placeholder:'Ví dụ: 8'},
  condition:{type:'pair',label:'Điểm; ngưỡng đạt',min:0,max:100,placeholder:'Ví dụ: 82, 60'},
  matrix:{type:'pair',label:'Số hàng, số cột',min:1,max:5,placeholder:'Ví dụ: 3, 4'},
  'linear-search':{type:'array-target',label:'Dãy số; mục tiêu tìm',min:-1000000,max:1000000,placeholder:'Ví dụ: 3, 8, 4, 7, 2; 7'},
  'break-continue':{type:'array',label:'Dãy số (gặp 7 thì dừng, bỏ qua số lẻ)',min:-1000000,max:1000000,placeholder:'Ví dụ: 2, 3, 4, 5, 7, 8'},
  frequency:{type:'array-target',label:'Dãy số; giá trị cần đếm',min:-1000000,max:1000000,placeholder:'Ví dụ: 2, 5, 2, 1, 2, 4; 2'},
  binary:{type:'sorted-target',label:'Dãy tăng dần; mục tiêu tìm',min:-1000000,max:1000000,placeholder:'Ví dụ: 1, 3, 5, 7, 9; 7'},
  'two-sum':{type:'sorted-target',label:'Dãy tăng dần; tổng cần tìm',min:-1000000,max:1000000,placeholder:'Ví dụ: 1, 2, 4, 7, 11; 9'},
  hanoi:{type:'scalar',label:'Số đĩa n',min:1,max:8,description:'Nhập số đĩa từ 1 đến 8; 8 đĩa cần 255 lần chuyển.',placeholder:'Ví dụ: 4'},
  knapsack:{type:'knapsack',label:'Sức chứa; khối lượng:giá trị từng món',placeholder:'Ví dụ: 5; 2:3, 3:4, 4:5'},
  'knapsack-classic':{type:'knapsack',label:'Ba lô cổ điển · sức chứa; khối lượng:giá trị từng món',placeholder:'Ví dụ: 5; 2:3, 3:4, 4:5'},
  pointer:{type:'pair',label:'Giá trị x, y',min:-1000,max:1000,placeholder:'Ví dụ: 5, 9'},
  'find-number-max':{type:'array',label:'Dãy số cần tìm lớn nhất',minItems:1,min:-1000000,max:1000000,placeholder:'Ví dụ: 2, 9, 4, 7'},
  'merge-sort':{type:'array',label:'Dãy số cần sắp xếp bằng Merge Sort',minItems:2,min:-1000000,max:1000000,placeholder:'Ví dụ: 5, 2, 8, 1'},
  'quick-sort':{type:'array',label:'Dãy số cần sắp xếp bằng Quick Sort',minItems:2,min:-1000000,max:1000000,placeholder:'Ví dụ: 5, 2, 8, 1, 6'},
  'heap-priority':{type:'array',label:'Dãy số đưa vào max-heap',min:-1000000,max:1000000,placeholder:'Ví dụ: 4, 9, 6, 2'},
  'pointer-deref':{type:'scalar',label:'Giá trị score ban đầu',min:-1000,max:1000,placeholder:'Ví dụ: 72'},
  'reference-function':{type:'scalar',label:'Giá trị score ban đầu',min:-1000,max:1000,placeholder:'Ví dụ: 5'},
  'function-parameters':{type:'scalar',label:'Đối số truyền vào square()',min:-100,max:100,placeholder:'Ví dụ: 4'},
  'pointer-swap':{type:'pair',label:'Giá trị x, y',min:-1000,max:1000,placeholder:'Ví dụ: 3, 8'},
  'coin-change':{type:'coin-change',label:'Số tiền; các mệnh giá',placeholder:'Ví dụ: 6; 1, 3, 4'},
  lis:{type:'array',label:'Dãy số cần tìm dãy con tăng',minItems:1,min:-99,max:99,placeholder:'Ví dụ: 3, 1, 2, 5'},
  lcs:{type:'string-pair',label:'Hai chuỗi cần so sánh',placeholder:'Ví dụ: ABCD; ACD'},
  queens:{type:'scalar',label:'Kích thước bàn cờ n × n',min:4,max:8,placeholder:'Ví dụ: 5'},
  queue:{type:'array',label:'Dãy số đưa vào hàng đợi',min:-1000000,max:1000000,placeholder:'Ví dụ: 4, 7, 2, 5'},
  stack:{type:'array',label:'Dãy số lần lượt đưa vào ngăn xếp',min:-1000000,max:1000000,placeholder:'Ví dụ: 2, 5, 1, 4'},
  linkedlist:{type:'array',label:'Các node ban đầu; giá trị chèn cuối',description:'Nhập ít nhất 2 số: các số trước dấu phẩy cuối tạo danh sách, số cuối là node mới.',minItems:2,min:-1000000,max:1000000,placeholder:'Ví dụ: 3, 8, 12, 6'}
};
const configurableLessonDefaults={operators:[17,5],bubble:[5,2,8,1,6],selection:[5,2,8,1,6],insertion:[5,2,8,1,6],stack:[2,5,1,4],fibonacci:[4],'gcd-euclid':[48,18],'prime-check':[17],'multiplication-table':[3,4],'nested-loops':[4],'pattern-rectangle':[4],'pattern-inverted-triangle':[5],'pattern-pyramid':[4],'pattern-diamond':[4],'pattern-hollow-square':[5],'pattern-x':[5],'pattern-right-triangle':[5],'pattern-inverted-pyramid':[5],'pattern-hollow-pyramid':[5],'pattern-hollow-diamond':[4],'pattern-butterfly':[4],'pattern-checkerboard':[5],'pattern-floyd-triangle':[5],'pattern-number-triangle':[5],'sum-n':[5],condition:[82,60],matrix:[2,3],'linear-search':[3,8,4,7,2,7],'break-continue':[2,3,4,5,7,8],frequency:[2,5,2,1,2,4,2],binary:[1,3,5,7,9,11,13,9],'two-sum':[1,2,4,7,11,9],hanoi:[3],knapsack:[5,2,3,3,4,4,5],'knapsack-classic':[5,2,3,3,4,4,5],pointer:[5,9],'find-number-max':[2,9,4,7],'merge-sort':[5,2,8,1],'quick-sort':[5,2,8,1,6],'heap-priority':[4,9,6,2],'pointer-deref':[72],'reference-function':[5],'function-parameters':[4],'pointer-swap':[3,8],'coin-change':[6,1,3,4],lis:[3,1,2,5],queens:[4],queue:[4,7,2,5],linkedlist:[3,8,12,6]};
for(const [id,config] of Object.entries(configurableLessonInputs)){
  const lesson=lessonDetails[id];if(!lesson)continue;
  lesson.dataInput=config;if(configurableLessonDefaults[id])savedNumberData[id]=[...configurableLessonDefaults[id]];
}
const configurableFrame=(label,detail,summary,line,vars,scene)=>({label,detail,summary,line,vars,scene});
const boardLane=(title,items)=>({title,items:items.map((item,i)=>typeof item==='string'?{id:`${title}-${i}`,value:item}:{...item})});

completionTraceFactories['function-parameters']=values=>{
  const argument=Math.trunc(values[0]??4),result=argument*argument;
  const lanes=(callValue,paramValue,returnValue)=>[
    boardLane('NƠI GỌI',[{id:'call',label:'square(argument)',value:callValue}]),
    boardLane('KHUNG HÀM',[{id:'param',label:'x · tham số',value:paramValue},{id:'return',label:'giá trị trả về',value:returnValue}])
  ];
  const scene=(phase,active,confirmed,callValue,paramValue,returnValue,extra={})=>({
    phase,argument,lanes:lanes(callValue,paramValue,returnValue),active,confirmed,warning:[],...extra
  });
  return[
    configurableFrame(`Khởi tạo argument = ${argument}`,`main tạo biến cục bộ argument và lưu ${argument}; đây là đối số thực tế sẽ truyền cho square.`,`argument = ${argument}`,6,[['argument',argument,'Biến tại nơi gọi',true],['answer','chưa khai báo','Chưa chạy lệnh gán',false]],scene('initialize-argument',['call'],[],`argument = ${argument}`,'chưa được tạo','chưa có',{callCaption:'biến cục bộ vừa khởi tạo',returnCaption:'chưa gọi hàm',note:'argument là biến ở nơi gọi; nó vẫn tồn tại khi square chạy.'})),
    configurableFrame(`Gọi square(argument)`,`Biểu thức gọi square dùng đối số ${argument}; giá trị này sẽ được sao chép vào tham số x.`,`square(${argument})`,7,[['argument',argument,'Đối số tại nơi gọi',false],['x','chưa nhận','Chờ tạo khung hàm',false],['answer','chưa được gán','Chờ kết quả',false]],scene('call-function',['call'],[],`square(${argument})`,'đang chờ','chưa có',{motion:'argument',motionValue:argument,callCaption:'đối số thực tế',returnCaption:'hàm chưa trả kết quả',note:'Lời gọi chuyển quyền thực thi vào square; giá trị argument được truyền theo giá trị.'})),
    configurableFrame(`Tạo khung square(int x)`,`Hàm bắt đầu chạy; tham số x nhận bản sao ${argument}. argument ở main vẫn giữ nguyên ${argument}.`,`x = ${argument}`,2,[['argument',argument,'Biến gọi hàm · không đổi',false],['x',argument,'Bản sao trong khung hàm',true],['answer','chưa được gán','Chờ hàm trả về',false]],scene('bind-parameter',['param'],['call'],`square(${argument})`,`x = ${argument}`,'đang tính',{callCaption:'argument vẫn giữ nguyên',returnCaption:'hàm đang tính',note:'Vì tham số là int x (truyền bằng giá trị), x là bản sao độc lập của argument.'})),
    configurableFrame(`Tính x × x rồi return ${result}`,`${argument} × ${argument} = ${result}; return gửi giá trị này về biểu thức gọi và kết thúc khung square.`,`return ${result}`,3,[['x',argument,'Tham số trong square',false],['x * x',result,'Giá trị biểu thức',true],['return',result,'Đang rời khung hàm',true]],scene('return-value',['return'],['call','param'],`square(${argument})`,`x = ${argument}`,String(result),{motion:'return',motionValue:result,callCaption:'đang nhận giá trị trả về',returnCaption:'kết quả từ x * x',note:'Giá trị trả về đi ngược về biểu thức gọi; khung square kết thúc.'})),
    configurableFrame(`Gán kết quả vào answer`,`square trả ${result}; phép gán ở main hoàn tất: answer = ${result}. argument vẫn bằng ${argument}.`,`answer = ${result}`,7,[['argument',argument,'Giữ nguyên sau lời gọi',false],['answer',result,'Nhận giá trị trả về',true]],scene('assign-answer',['call'],['param','return'],`answer = ${result}`,`x = ${argument}`,String(result),{callCaption:'đã nhận return',returnCaption:'đã trả về',note:`Biểu thức square(argument) có giá trị ${result}, được lưu vào answer.`})),
    configurableFrame(`In answer = ${result}`,`cout << answer đưa ${result} ra màn hình; dữ liệu đầu ra của chương trình hiện là ${result}.`,`cout << ${result}`,8,[['answer',result,'Giá trị được in',false],['cout',result,'Đã ghi ra màn hình',true]],scene('print-result',['output'],['call','param','return'],`answer = ${result}`,`x = ${argument}`,String(result),{output:result,callCaption:'giá trị đã tính',returnCaption:'đã trả về',note:'cout đọc answer và in giá trị ra console.'})),
    configurableFrame('Kết thúc main',`return 0 kết thúc main thành công; console giữ nguyên kết quả ${result}.`,'return 0',9,[['answer',result,'Kết quả cuối',false],['return',0,'main kết thúc bình thường',true]],scene('return-main',['output'],['call','param','return'],`answer = ${result}`,`x = ${argument}`,String(result),{output:result,done:true,callCaption:'main đã kết thúc',returnCaption:'giá trị hàm đã trả',note:'return 0 kết thúc chương trình; kết quả đã in không đổi.'}))
  ];
};

completionTraceFactories.pointer=values=>{
  const startX=values[0]??5,y=values[1]??9,updatedX=startX+3;
  return [
    configurableFrame('Tạo hai ô nhớ và con trỏ rỗng',`x nhận ${startX}, y nhận ${y}; p = nullptr nên chưa có địa chỉ đích.`,`x = ${startX} · y = ${y} · p = nullptr`,0,[['x',startX,'Giá trị ban đầu'],['y',y,'Giá trị ban đầu'],['p','nullptr','Chưa trỏ tới ô nhớ']],{x:startX,y,target:null}),
    configurableFrame('Cho p giữ địa chỉ của x','Toán tử &x lấy địa chỉ ô x. p nhận địa chỉ đó, còn giá trị x chưa đổi.','p = &x',2,[['x',startX,'Không đổi'],['&x','0x100','Địa chỉ của x'],['p','0x100','Đang trỏ tới x']],{x:startX,y,target:'x'}),
    configurableFrame('Ghi giá trị qua p',`*p truy cập ô mà p đang trỏ tới. Vì p trỏ x, x tăng từ ${startX} lên ${updatedX}.`,`*p = ${updatedX}`,3,[['x',updatedX,'Đã đổi qua *p'],['y',y,'Không thay đổi'],['*p',updatedX,'Giá trị tại địa chỉ p']],{x:updatedX,y,target:'x',write:true}),
    configurableFrame('Chuyển p sang ô y',`p nhận &y nên đổi đích sang y. x vẫn bằng ${updatedX}, y vẫn bằng ${y}.`,'p = &y',4,[['x',updatedX,'Ô nhớ độc lập'],['y',y,'Đích mới của p'],['p','0x200','Đang trỏ tới y']],{x:updatedX,y,target:'y'})
  ];
};

completionTraceFactories.queue=values=>{
  const items=[],frames=[configurableFrame('Hàng đợi đang rỗng','Queue chưa có phần tử; các giá trị đầu vào sẽ được thêm ở cuối hàng.','queue rỗng',1,[['front','—','Lấy ở đầu'],['back','—','Thêm ở cuối'],['size',0,'Số phần tử']],{items:[]})];
  values.forEach((value,index)=>{items.push(value);frames.push(configurableFrame(`Đưa ${value} vào cuối hàng`,`push(${value}) thêm phần tử ở cuối. Queue giữ nguyên thứ tự vào trước, ra trước.`,`push(${value})`,3,[['front',items[0],'Phần tử ra trước'],['back',items.at(-1),'Phần tử mới nhất'],['size',items.length,'Số phần tử']],{items:[...items],enter:value,index}))});
  while(items.length){const first=items[0];frames.push(configurableFrame(`Đọc phần tử đầu · ${first}`,`front() đọc ${first} trước khi pop() xóa nó khỏi queue.`,`front = ${first}`,6,[['first',first,'Giá trị vừa đọc'],['front',first,'Đang ở đầu hàng'],['size',items.length,'Chưa xóa']],{items:[...items],reading:first}));items.shift();frames.push(configurableFrame(`Lấy ${first} khỏi đầu hàng`,`${first} là phần tử vào sớm nhất nên được lấy ra trước.`,`pop() · còn ${items.length}`,7,[['đã lấy',first,'FIFO'],['front',items[0]??'—','Đầu hàng mới'],['size',items.length,'Còn lại']],{items:[...items],leave:first}))}
  frames.push(configurableFrame('Queue đã rỗng','Mọi phần tử được lấy ra đúng thứ tự đã thêm vào.','FIFO · hoàn tất',5,[['front','—','Không còn phần tử'],['size',0,'Queue rỗng']],{items:[],done:true}));return frames;
};

completionTraceFactories.linkedlist=values=>{
  const input=Array.isArray(values)&&values.length?values:[0,1];
  const initial=input.length>1?input.slice(0,-1):input,added=input.length>1?input.at(-1):(input[0]??0)+1;
  const original=[...initial],successor=original[1]??'nullptr',linked=[original[0],added,...original.slice(1)],frames=[];
  const makeScene=(phase,{nodes=linked,current=null,visited=[],stdout='',addedIndex=-1,detached=false,head=original[0],...extra}={})=>({
    phase,nodes:[...nodes],added,addedNext:successor,addedIndex,detached,current,visited:[...visited],stdout,head,...extra
  });
  const shownOutput=stdout=>stdout.trimEnd()||'chưa có';
  frames.push(configurableFrame('Danh sách ban đầu','Các node ban đầu đã nối theo thứ tự '+original.join(' → ')+' → nullptr. Giá trị cuối của đầu vào sẽ được chèn sau head.','head → '+original.join(' → '),11,[['head',original[0],'Đầu danh sách'],['số node',original.length,'Danh sách ban đầu'],['node mới',added,'Giá trị cần chèn']],makeScene('initial',{nodes:original,highlight:0})));
  frames.push(configurableFrame('Tạo node mới','Cấp phát node '+added+' riêng. Node chưa thuộc danh sách và chưa nối next.','storage.push_back(make_unique<Node>('+added+'))',12,[['node mới',added,'Đã cấp phát'],['added','chưa gán','Chưa lấy địa chỉ node'],['head',original[0],'Không đổi']],makeScene('create',{nodes:original,detached:true,highlight:0})));
  frames.push(configurableFrame('Lấy địa chỉ node mới','added nhận địa chỉ của node vừa cấp phát; các mối nối của danh sách cũ chưa đổi.','Node* added = storage.back().get()',13,[['added',added,'Địa chỉ node mới'],['next(added)','nullptr','Chưa nối'],['head',original[0],'Không đổi']],makeScene('bind-added',{nodes:original,detached:true,highlight:0})));
  const target=successor==='nullptr'?'nullptr':'node 2 · data '+successor,targetShort=successor==='nullptr'?'nullptr':'node2='+successor;
  frames.push(configurableFrame('Nối node mới tới node kế','added->next nhận địa chỉ '+target+'. Danh sách cũ vẫn giữ nguyên cho đến khi đổi next của head.','added->next = head->next',14,[['added',added,'Node mới'],['next(added)',targetShort,'Địa chỉ node kế'],['head',original[0],'Danh sách cũ còn nguyên']],makeScene('link-added',{nodes:original,detached:true,highlight:0})));
  frames.push(configurableFrame('Chèn '+added+' sau head','head->next đổi sang node '+added+'; từ node mới đi tiếp tới '+[successor,...original.slice(2)].join(' → ')+'.','head->next = added',15,[['head',original[0],'Đầu danh sách'],['next(head)',added,'Mối nối mới'],['next(added)',targetShort,'Phần đuôi được giữ']],makeScene('insert-after-head',{nodes:linked,addedIndex:1,highlight:1})));
  frames.push(configurableFrame('Bắt đầu duyệt','current nhận head nên đang đứng ở node đầu tiên, giá trị '+linked[0]+'.','current = head',16,[['current',linked[0],'Node đang đứng'],['đã in','0 / '+linked.length,'Số node đã xuất'],['stdout','chưa có','Kết quả hiện tại']],makeScene('set-current',{current:0,addedIndex:1,highlight:0})));
  let index=0,visited=[],stdout='';
  while(index<linked.length){
    const value=linked[index];
    frames.push(configurableFrame('Kiểm tra current != nullptr','current đang trỏ tới node '+value+' nên điều kiện đúng và vòng lặp tiếp tục.','current != nullptr → đúng',17,[['current',value,'Node đang xét'],['điều kiện','đúng','Vào thân vòng lặp'],['đã in',visited.length+' / '+linked.length,'Node đã xuất'],['stdout',shownOutput(stdout),'Kết quả hiện tại']],makeScene('condition',{current:index,visited,stdout,addedIndex:1,condition:true})));
    stdout+=String(value)+' ';
    frames.push(configurableFrame('In node '+value,'cout ghi giá trị '+value+' theo thứ tự liên kết; current chưa đổi cho đến dòng kế tiếp.','cout << current->value',18,[['current',value,'Giá trị đang in'],['stdout',shownOutput(stdout),'Kết quả đã ghi'],['đã in',visited.length+' / '+linked.length,'Node đã xuất']],makeScene('output-node',{current:index,visited,stdout,addedIndex:1,highlight:index})));
    visited=[...visited,index];
    index++;
    const next=index<linked.length?linked[index]:'nullptr';
    frames.push(configurableFrame(next==='nullptr'?'Đi tới nullptr':'Đi tới node '+next,'current->next chuyển sang '+next+'; node vừa in được xác nhận đã xử lý.','current = current->next',19,[['current',next,'Đích của next'],['đã in',visited.length+' / '+linked.length,'Số node đã xuất'],['stdout',shownOutput(stdout),'Kết quả hiện tại']],makeScene('advance',{current:index<linked.length?index:null,visited,stdout,addedIndex:1})));
  }
  frames.push(configurableFrame('Dừng duyệt tại nullptr','Sau node cuối, current nhận nullptr nên điều kiện while sai; mọi node đã được xuất đúng một lần.','current != nullptr → sai',17,[['current','nullptr','Điểm dừng'],['điều kiện','sai','Thoát vòng lặp'],['đã in',visited.length+' / '+linked.length,'Tổng node đã xuất'],['stdout',shownOutput(stdout),'Kết quả cuối']],makeScene('condition',{current:null,visited,stdout,addedIndex:1,condition:false,done:true})));
  const finalStdout=stdout+String.fromCharCode(10);
  frames.push(configurableFrame('Xuống dòng kết quả','cout << \\n kết thúc dòng đầu ra sau khi đã in '+linked.length+' node.','cout << \'\\n\';',21,[['stdout',shownOutput(stdout)+' ↵','Kết quả và xuống dòng'],['đã in',linked.length+' / '+linked.length,'Mọi node đã xuất']],makeScene('newline',{current:null,visited,stdout:finalStdout,addedIndex:1,done:true})));
  frames.push(configurableFrame('Kết thúc chương trình','return 0 kết thúc main; storage tự giải phóng các node khi rời phạm vi.','return 0',22,[['return',0,'Mã kết thúc bình thường'],['stdout',shownOutput(stdout),'Kết quả đã in'],['số node',linked.length,'Danh sách vừa duyệt']],makeScene('exit',{current:null,visited,stdout:finalStdout,addedIndex:1,done:true,exit:true})));
  return frames;
};

function tokensLane(title,tokens){
  return boardLane(title,tokens.map(token=>({id:token.id,label:token.label||'',value:String(token.value)})));
}
function conceptScene(lanes,active=[],confirmed=[],note=''){
  return{lanes,active,confirmed,warning:[],note};
}

completionTraceFactories['find-number-max']=values=>{
  const input=Array.isArray(values)&&values.length?values.map(Number):[0],n=input.length;
  const data=input.map((value,index)=>({id:`max-${index}`,label:`a[${index}]`,value}));
  let bestIndex=null,checks=0;
  const makeScene=(phase,{index=null,activeIndex=null,checked=[],condition=null,comparison=null,note=''}={})=>({
    ...conceptScene([
      tokensLane('DÃY ĐẦU VÀO',data),
      boardLane('MỐC LỚN NHẤT',[{id:'max-register',label:bestIndex===null?'chưa khởi tạo':`a[${bestIndex}]`,value:bestIndex===null?'chưa khởi tạo':String(input[bestIndex])}])
    ],activeIndex===null?[]:[data[activeIndex].id],checked.map(i=>data[i].id),note),
    max:{phase,index,activeIndex,checked:[...checked],bestIndex,condition,comparison,checks}
  });
  const currentBest=()=>bestIndex===null?'chưa khởi tạo':input[bestIndex];
  const frames=[];
  frames.push(configurableFrame('Khai báo dãy đầu vào',`Tạo mảng a gồm ${n} số; chưa bắt đầu tìm giá trị lớn nhất.`,`a[0..${n-1}] đã sẵn sàng`,3,[['n','chưa tính','Số phần tử',false],['best','chưa khởi tạo','Chưa có mốc lớn nhất',false]],makeScene('declare-array',{note:'Chương trình tạo dãy đầu vào trước khi khởi tạo biến và duyệt mảng.'})));
  frames.push(configurableFrame('Tính số phần tử',`n = ${n}, nên các chỉ số hợp lệ là từ 0 đến ${n-1}.`,`n = ${n}`,4,[['n',n,'Số phần tử trong mảng',true],['best','chưa khởi tạo','Chưa có mốc lớn nhất',false]],makeScene('initialize-n',{note:`Mảng có ${n} phần tử; vòng lặp sẽ bắt đầu từ chỉ số 1.`})));
  bestIndex=0;
  frames.push(configurableFrame('Khởi tạo mốc ban đầu',`Gán best = a[0] = ${input[0]}; đây là mốc để so sánh các phần tử còn lại.`,`best = a[0] = ${input[0]}`,5,[['best',input[0],'Mốc lớn nhất hiện tại · a[0]',true]],makeScene('initialize-best',{activeIndex:0,note:'Ô đầu tiên làm mốc; các ô sau sẽ được so sánh với mốc này.'})));
  frames.push(configurableFrame('Khởi tạo chỉ số i',`Đặt i = 1 để bắt đầu từ phần tử kế tiếp; a[0] đã được dùng làm mốc.`,`i = 1`,6,[['i',1,'Chỉ số phần tử đang xét',true],['best',currentBest(),'Mốc hiện tại · a[0]',false]],makeScene('initialize-i',{index:1,checked:[0],note:'Bắt đầu duyệt từ a[1] vì a[0] đã khởi tạo best.'})));
  for(let i=1;i<n;i++){
    const checked=Array.from({length:i},(_,index)=>index);
    frames.push(configurableFrame(`Kiểm tra vòng lặp: ${i} < ${n}`,`Điều kiện i < n là đúng nên chương trình vào lượt xét a[${i}].`,`i < n → đúng`,6,[['i',i,'Chỉ số hiện tại',true],['điều kiện',`${i} < ${n} → đúng`,'Điều kiện vòng lặp',true],['best',currentBest(),'Mốc trước lượt này',false]],makeScene('loop-condition',{index:i,checked,condition:true,note:`i=${i} còn nhỏ hơn n=${n}; tiếp tục vào thân vòng lặp.`})));
    const previousBest=input[bestIndex],candidate=input[i],updated=candidate>previousBest;
    checks++;
    frames.push(configurableFrame(updated?`So sánh: ${candidate} > ${previousBest}`:`So sánh: ${candidate} ≤ ${previousBest}`,`Kiểm tra a[${i}] > best: ${candidate} > ${previousBest} là ${updated?'đúng':'sai'}.${updated?' Chương trình sẽ cập nhật best ở lệnh kế tiếp.':' Giữ nguyên best.'}`,`a[${i}] > best → ${updated?'đúng':'sai'}`,7,[['i',i,'Chỉ số đang xét',true],['a[i]',candidate,`Giá trị tại a[${i}]`,true],['best',previousBest,`Mốc trước khi so sánh · a[${bestIndex}]`,false],['điều kiện',updated?'đúng':'sai','Kết quả phép so sánh',true]],makeScene('compare',{index:i,activeIndex:i,checked,condition:updated,comparison:updated,note:updated?'Ứng viên lớn hơn mốc hiện tại.':'Ứng viên không vượt mốc hiện tại; best được giữ nguyên.'})));
    if(updated){
      bestIndex=i;
      frames.push(configurableFrame(`Cập nhật best = ${candidate}`,`Vì điều kiện đúng, gán best = a[${i}] = ${candidate}. Mốc mới nằm ở vị trí a[${i}].`,`best = a[${i}] = ${candidate}`,8,[['i',i,'Chỉ số đang xét',true],['best',candidate,`Mốc mới · a[${i}]`,true]],makeScene('update',{index:i,activeIndex:i,checked,condition:true,comparison:true,note:'Giá trị lớn hơn thay thế mốc best cũ.'})));
    }
    frames.push(configurableFrame(`Tăng i: ${i} → ${i+1}`,`Kết thúc lượt xét a[${i}], thực hiện ++i để chuyển tới chỉ số ${i+1}.`,`++i → ${i+1}`,6,[['i',i+1,'Chỉ số cho lượt kế tiếp',true],['best',currentBest(),'Mốc hiện tại',false],['số lần so sánh',checks,'Đã xét các phần tử sau a[0]',false]],makeScene('increment',{index:i+1,checked:[...checked,i],note:`a[${i}] đã được xét; lượt sau kiểm tra i=${i+1}.`})));
  }
  const allChecked=Array.from({length:n},(_,index)=>index);
  frames.push(configurableFrame(`Kiểm tra vòng lặp: ${n} < ${n}`,`Điều kiện i < n là sai; vòng lặp kết thúc sau ${checks} phép so sánh.`,`i < n → sai`,6,[['i',n,'Chỉ số làm vòng lặp dừng',true],['điều kiện',`${n} < ${n} → sai`,'Điều kiện vòng lặp',true],['best',currentBest(),'Mốc sau cùng',false],['số lần so sánh',checks,'Tổng số phép so sánh',false]],makeScene('loop-exit',{index:n,checked:allChecked,condition:false,note:'Không còn phần tử nào chưa xét; giữ lại best cuối cùng.'})));
  frames.push(configurableFrame('Xuất kết quả lớn nhất',`In giá trị best = ${input[bestIndex]} tại a[${bestIndex}].`,`Max = ${input[bestIndex]}`,11,[['best',currentBest(),`Kết quả · a[${bestIndex}]`,true],['số lần so sánh',checks,'Tổng số phép so sánh',false]],makeScene('print',{index:n,checked:allChecked,note:'Giá trị lớn nhất được gửi ra đầu ra chương trình.'})));
  frames.push(configurableFrame('Kết thúc chương trình','return 0 kết thúc main sau khi đã in kết quả.','return 0',12,[['best',currentBest(),`Kết quả · a[${bestIndex}]`,false],['số lần so sánh',checks,'Tổng số phép so sánh',false]],makeScene('return',{index:n,checked:allChecked,note:'Chương trình kết thúc bình thường.'})));
  return frames;
};

completionTraceFactories['pointer-deref']=values=>{
  const score=values[0]??72,updated=score+8;
  const make=(label,detail,summary,line,scoreValue,pValue,active)=>{const deref=pValue==='chưa gán'?'—':scoreValue;return configurableFrame(label,detail,summary,line,
    [['score',scoreValue,'Ô nhớ tại 0x100',active==='score'],['p',pValue==='chưa gán'?'chưa gán':'0x100','Địa chỉ đang giữ',active==='p'],['*p',deref,'Giá trị tại địa chỉ p',active==='deref']],
    conceptScene([boardLane('Ô NHỚ',[{id:'score-cell',label:'score · 0x100',value:String(scoreValue)}]),boardLane('CON TRỎ',[{id:'pointer-p',label:'p',value:pValue}]),boardLane('ĐỌC QUA *p',[{id:'dereference',label:'*p',value:String(deref)}])],[active==='score'?'score-cell':active==='p'?'pointer-p':'dereference'],[],detail));};
  return[
    make('Tạo biến score',`Ô nhớ score nhận giá trị ${score}.`,`score = ${score}`,0,score,'chưa gán','score'),
    make('Cho p giữ địa chỉ score','p nhận &score nên giữ địa chỉ 0x100; giá trị score chưa đổi.','p = &score',1,score,'0x100','p'),
    make('Đọc giá trị qua con trỏ','Toán tử * truy cập ô nhớ tại địa chỉ p; vì vậy *p đọc được score.','*p = '+score,2,score,'0x100','deref'),
    make('Ghi qua *p',`Lệnh *p += 8 cập nhật cùng ô nhớ; score đổi từ ${score} thành ${updated}.`,`score = ${updated}`,3,updated,'0x100','score')
  ];
};

completionTraceFactories['reference-function']=values=>{
  const before=values[0]??5,after=before+1;
  const make=(label,detail,summary,line,score,phase)=>configurableFrame(label,detail,summary,line,
    [['score',score,'Biến ở nơi gọi',phase==='write'],['value',phase==='call'?'chưa vào hàm':score,'Tham chiếu tới score',phase==='alias'||phase==='write'],['địa chỉ',phase==='alias'?'giống nhau':'—','value là bí danh',phase==='alias']],
    conceptScene([boardLane('NƠI GỌI',[{id:'origin-score',label:'score',value:String(score)}]),boardLane('HÀM addOne',[{id:'reference-value',label:'value &',value:phase==='call'?'chờ':String(score)}])],[phase==='call'?'origin-score':'reference-value'],[],phase==='alias'?'value và score cùng tham chiếu một ô nhớ.':''));
  return[
    make('Chuẩn bị biến ở nơi gọi',`score bắt đầu bằng ${before}.`,'score = '+before,3,before,'call'),
    make('Truyền score bằng tham chiếu','Tham số int& value trở thành bí danh của score; không tạo bản sao.','addOne(score)',4,before,'alias'),
    make('Tăng value trong hàm',`++value cũng tăng score vì hai tên cùng trỏ tới một biến.`,`++value · score = ${after}`,1,after,'write'),
    make('Trở về nơi gọi',`Hàm kết thúc; score giữ giá trị mới ${after}.`,`score = ${after}`,4,after,'return')
  ];
};

completionTraceFactories['pointer-swap']=values=>{
  const [x,y]=values,temp=x;
  const make=(label,detail,summary,line,a,b,t,phase)=>configurableFrame(label,detail,summary,line,
    [['*a',a,'Giá trị tại x',phase==='write-x'],['*b',b,'Giá trị tại y',phase==='write-y'],['temp',t,'Giá trị tạm',phase==='save']],
    conceptScene([boardLane('Ô NHỚ',[{id:'swap-x',label:'x · *a',value:String(a)},{id:'swap-y',label:'y · *b',value:String(b)}]),boardLane('CON TRỎ',[{id:'swap-p',label:'a',value:'&x'},{id:'swap-q',label:'b',value:'&y'}]),boardLane('TEMP',[{id:'swap-temp',label:'temp',value:t===null?'—':String(t)}])],phase==='save'?['swap-x','swap-temp']:phase==='write-x'?['swap-y','swap-x']:phase==='write-y'?['swap-temp','swap-y']:[],[],detail));
  return[
    make('Hai con trỏ nhận địa chỉ',`a trỏ x = ${x}; b trỏ y = ${y}.`,'a = &x · b = &y',5,x,y,null,'start'),
    make('Lưu giá trị x vào temp',`temp giữ ${x} để x có thể nhận giá trị còn lại.`,'temp = *a',1,x,y,temp,'save'),
    make('Chép y sang x',`Gán *a = *b nên x nhận ${y}; temp vẫn giữ ${x}.`,'*a = *b',2,y,y,temp,'write-x'),
    make('Chép temp sang y',`Gán *b = temp; hai giá trị đã đổi chỗ thành x = ${y}, y = ${x}.`,'*b = temp',3,y,x,temp,'write-y')
  ];
};

completionTraceFactories['merge-sort']=values=>{
  const original=values.map((value,index)=>({id:`merge-${index}`,label:`a[${index}]`,value})),frames=[];
  const scene=(left,right,output,active=[])=>conceptScene([
    tokensLane('NỬA TRÁI',left),tokensLane('NỬA PHẢI',right),tokensLane('KẾT QUẢ ĐANG TRỘN',output)
  ],active,output.map(item=>item.id),'Merge Sort giữ thứ tự trong từng nửa rồi trộn hai đầu đã xếp.');
  const add=(label,detail,summary,line,left,right,output,active=[])=>frames.push(configurableFrame(label,detail,summary,line,
    [['trái',left.map(x=>x.value).join(', ')||'—','Nửa đang trộn',false],['phải',right.map(x=>x.value).join(', ')||'—','Nửa đang trộn',false],['đã ghép',output.map(x=>x.value).join(', ')||'—','Kết quả tạm',!!output.length]],scene(left,right,output,active)));
  function sort(part){
    if(part.length<=1){add('Đoạn một phần tử đã có thứ tự',`${part[0].value} đứng một mình nên tự tạo thành đoạn đã xếp.`,`[${part[0].value}]`,0,part,[],[],[part[0].id]);return part;}
    const mid=Math.floor(part.length/2),leftInput=part.slice(0,mid),rightInput=part.slice(mid);
    add('Chia mảng thành hai nửa',`Tách [${part.map(x=>x.value).join(', ')}] thành [${leftInput.map(x=>x.value).join(', ')}] và [${rightInput.map(x=>x.value).join(', ')}].`,`n = ${part.length} → ${leftInput.length} + ${rightInput.length}`,0,leftInput,rightInput,[]);
    const left=sort(leftInput),right=sort(rightInput),merged=[];let i=0,j=0;
    while(i<left.length||j<right.length){
      if(i<left.length&&j<right.length){
        const a=left[i],b=right[j];add('So sánh hai đầu đoạn',`${a.value} ${a.value<=b.value?'≤':'>'} ${b.value}; lấy ${a.value<=b.value?a.value:b.value} trước để giữ thứ tự tăng dần.`,`a = ${a.value} · b = ${b.value}`,3,left.slice(i),right.slice(j),merged,[a.id,b.id]);
      }
      const takeLeft=j>=right.length||(i<left.length&&left[i].value<=right[j].value),chosen=takeLeft?left[i++]:right[j++];merged.push(chosen);
      add(`Đưa ${chosen.value} vào dãy ghép`,`Lấy ${chosen.value} từ nửa ${takeLeft?'trái':'phải'} và nối vào kết quả đã có thứ tự.`,`merge → ${merged.map(x=>x.value).join(', ')}`,3,left.slice(i),right.slice(j),merged,[chosen.id]);
    }
    return merged;
  }
  const sorted=sort(original);
  frames.push(configurableFrame('Merge Sort hoàn tất',`Dãy tăng dần là [${sorted.map(x=>x.value).join(', ')}].`,`[${sorted.map(x=>x.value).join(', ')}]`,2,[['n',values.length,'Số phần tử',false],['kết quả',sorted.map(x=>x.value).join(', '),'Đã trộn xong',true]],scene([],[],sorted,sorted.map(x=>x.id))));
  return frames;
};

completionTraceFactories['quick-sort']=values=>{
  const arr=values.map((value,index)=>({id:`quick-${index}`,label:`a[${index}]`,value})),frames=[];
  const makeScene=(lo=null,hi=null,pivot=null,active=[])=>conceptScene([
    tokensLane('MẢNG ĐANG XỬ LÝ',arr.map((item,index)=>({...item,label:`a[${index}]`}))),
    boardLane('PIVOT',[{id:'quick-pivot',label:pivot===null?'chưa chọn':'mốc',value:pivot===null?'—':String(pivot)}]),
    boardLane('KHOẢNG',[{id:'quick-range',label:'left → right',value:lo===null?'—':`${lo} → ${hi}`}])
  ],[...active,...(pivot===null?[]:['quick-pivot'])],[],pivot===null?'Mỗi lần phân hoạch đưa pivot về đúng vị trí cuối cùng của nó.':`Các giá trị ≤ ${pivot} đi trái; giá trị lớn hơn đi phải.`);
  const add=(label,detail,summary,line,lo,hi,pivot,active=[])=>frames.push(configurableFrame(label,detail,summary,line,
    [['left',lo??'—','Đầu đoạn',lo!==null],['right',hi??'—','Cuối đoạn',hi!==null],['pivot',pivot??'—','Mốc phân hoạch',pivot!==null]],makeScene(lo,hi,pivot,active)));
  add('Bắt đầu Quick Sort',`Sắp xếp ${values.length} phần tử; mỗi đoạn chọn phần tử cuối làm pivot.`,`[${values.join(', ')}]`,0,0,arr.length-1,null);
  function partition(lo,hi){
    if(lo>=hi)return;
    const pivot=arr[hi].value;let boundary=lo;
    add(`Chọn pivot = ${pivot}`,`Lấy a[${hi}] = ${pivot} làm pivot cho đoạn [${lo}, ${hi}].`,`pivot = ${pivot}`,0,lo,hi,pivot,[arr[hi].id]);
    for(let j=lo;j<hi;j++){
      const item=arr[j],movesLeft=item.value<=pivot;
      add(`So sánh ${item.value} với pivot`,`${item.value} ${movesLeft?'≤':'>'} ${pivot}; ${movesLeft?'đưa số này về phía trái pivot.':'giữ số này ở phía phải pivot.'}`,`${item.value} ${movesLeft?'≤':'>'} ${pivot}`,1,lo,hi,pivot,[item.id]);
      if(movesLeft){if(boundary!==j)[arr[boundary],arr[j]]=[arr[j],arr[boundary]];boundary++;if(boundary-1!==j)add(`Đưa ${item.value} sang trái`,`${item.value} nằm trong nhóm không lớn hơn pivot; vùng trái tăng thêm một ô.`,`swap · ranh giới = ${boundary}`,0,lo,hi,pivot,[item.id]);}
    }
    [arr[boundary],arr[hi]]=[arr[hi],arr[boundary]];
    add(`Đặt pivot tại a[${boundary}]`,`Mọi số bên trái không lớn hơn ${pivot}; mọi số bên phải lớn hơn ${pivot}. Pivot không cần xét lại.`,`pivot → a[${boundary}]`,0,lo,hi,pivot,[arr[boundary].id]);
    partition(lo,boundary-1);partition(boundary+1,hi);
  }
  partition(0,arr.length-1);
  add('Quick Sort hoàn tất',`Dãy sau phân hoạch đệ quy là [${arr.map(x=>x.value).join(', ')}].`,`[${arr.map(x=>x.value).join(', ')}]`,1,null,null,null,arr.map(item=>item.id));
  frames.at(-1).vars=[['kết quả',arr.map(x=>x.value).join(', '),'Dãy tăng dần',true],['n',values.length,'Số phần tử',false]];
  return frames;
};

completionTraceFactories['heap-priority']=values=>{
  const heap=[],removed=[],frames=[],makeScene=(active=[])=>conceptScene([
    tokensLane('MAX-HEAP · MẢNG',heap.map((item,index)=>({...item,label:`[${index}]` }))),
    tokensLane('ĐÃ LẤY RA',removed.map((item,index)=>({...item,label:`#${index+1}`})))
  ],active,removed.map(item=>item.id),'Gốc heap luôn giữ giá trị lớn nhất; push/pop giữ lại tính chất cha ≥ con.');
  const add=(label,detail,summary,line,active=[])=>frames.push(configurableFrame(label,detail,summary,line,
    [['heap',heap.map(x=>x.value).join(', ')||'rỗng','Thứ tự level-order',true],['top',heap[0]?.value??'—','Giá trị lớn nhất',!!heap.length],['đã lấy',removed.map(x=>x.value).join(', ')||'—','Thứ tự pop',false]],makeScene(active)));
  add('Khởi tạo max-heap','Thêm từng số bằng push; phần tử lớn nhất sẽ nổi lên gốc.','priority_queue<int>',0);
  values.forEach((value,index)=>{
    const item={id:`heap-${index}`,label:`[${heap.length}]`,value};heap.push(item);let child=heap.length-1;
    add(`push(${value})`,`Đưa ${value} vào cuối mảng heap.`,`push(${value})`,1,[item.id]);
    while(child>0){const parent=Math.floor((child-1)/2),p=heap[parent],c=heap[child];
      add('So sánh với nút cha',`${p.value} ${p.value>=c.value?'≥':'<'} ${c.value}; ${p.value>=c.value?'đã thỏa max-heap.':'đổi hai nút để số lớn hơn lên trên.'}`,`${p.value} ${p.value>=c.value?'≥':'<'} ${c.value}`,1,[p.id,c.id]);
      if(p.value>=c.value)break;[heap[parent],heap[child]]=[heap[child],heap[parent]];add('Đổi nút với cha',`${c.value} lớn hơn ${p.value}; đưa ${c.value} lên gần gốc.`,`swap · ${c.value} ↔ ${p.value}`,1,[c.id,p.id]);child=parent;
    }
  });
  while(heap.length){
    const top=heap[0];removed.push(top);
    if(heap.length===1){heap.pop();add(`pop() lấy ${top.value}`,`${top.value} là phần tử lớn nhất còn lại; heap trở thành rỗng.`,`top = ${top.value} · pop()`,2,[top.id]);break;}
    const last=heap.pop();heap[0]=last;add(`pop() lấy ${top.value}`,`Trả ${top.value}; chuyển phần tử cuối ${last.value} lên gốc rồi vun heap xuống.`,`top = ${top.value} · pop()`,3,[top.id,last.id]);
    let parent=0;
    while(true){const left=parent*2+1,right=left+1;if(left>=heap.length)break;let child=left;if(right<heap.length&&heap[right].value>heap[left].value)child=right;
      add('Tìm con lớn nhất',`So sánh cha ${heap[parent].value} với con lớn hơn ${heap[child].value}.`,`parent = ${heap[parent].value} · child = ${heap[child].value}`,3,[heap[parent].id,heap[child].id]);
      if(heap[parent].value>=heap[child].value)break;[heap[parent],heap[child]]=[heap[child],heap[parent]];add('Vun heap xuống',`${heap[parent].value} lớn hơn nên được đổi lên cha; tiếp tục kiểm tra nhánh dưới.`,`swap · ${heap[parent].value} ↔ ${heap[child].value}`,3,[heap[parent].id,heap[child].id]);parent=child;
    }
  }
  add('Đã lấy hết max-heap',`Các giá trị được pop theo thứ tự lớn đến nhỏ: ${removed.map(x=>x.value).join(', ')}.`,`top/pop · hoàn tất`,3,removed.map(item=>item.id));return frames;
};

completionTraceFactories['coin-change']=values=>{
  const amount=values[0]??6,coins=values.slice(1),INF=amount+1,dp=Array(amount+1).fill(INF),usedBy=Array(amount+1).fill(-1),frames=[];let dpReady=false,usedReady=false;
  const chosen=[];
  const phaseNames={
    'main-start':'Bắt đầu main','declare-coins':'Tạo dãy mệnh giá','coin-count':'Đếm số mệnh giá','set-amount':'Nhận số tiền cần đổi','set-inf':'Chọn giá trị vô nghiệm','init-dp':'Cấp bảng dp','init-used':'Cấp bảng truy vết','set-zero':'Đặt dp[0] = 0',
    'outer-condition':'Kiểm tra x ≤ amount','inner-condition':'Kiểm tra j < coinCount','read-coin':'Đọc coins[j]','fit-condition':'Kiểm tra coin ≤ x','previous-condition':'Kiểm tra dp[x - coin] đã tới được','candidate-condition':'So candidate với dp[x]','make-candidate':'Tạo số đồng ứng viên','update-dp':'Cập nhật dp[x]','remember-coin':'Ghi mệnh giá truy vết','inner-increment':'Tăng j','inner-exit':'Kết thúc vòng mệnh giá','outer-increment':'Tăng x','outer-exit':'Kết thúc vòng số tiền',
    'result-condition':'Kiểm tra có đổi được không','print-impossible':'In trạng thái không thể đổi','create-chosen':'Tạo dãy truy vết','backtrack-condition':'Kiểm tra x > 0','backtrack-push':'Lấy đồng cuối cùng','backtrack-decrement':'Lùi về số tiền còn lại','backtrack-exit':'Kết thúc truy vết','reverse-chosen':'Đảo dãy đồng đã chọn','print-count':'In số đồng tối thiểu','chosen-count':'Đếm số đồng trong nghiệm','output-condition':'Kiểm tra còn đồng để in','output-coin':'In một đồng trong nghiệm','output-increment':'Chuyển tới đồng kế tiếp','output-exit':'Kết thúc vòng in','output-newline':'Xuống dòng kết quả','exit':'Kết thúc chương trình'
  };
  const sourceLine={
    'main-start':4,'declare-coins':5,'coin-count':6,'set-amount':7,'set-inf':8,'init-dp':9,'init-used':10,'set-zero':11,
    'outer-condition':12,'inner-condition':13,'read-coin':14,'fit-condition':15,'previous-condition':15,'candidate-condition':17,'make-candidate':16,'update-dp':18,'remember-coin':19,'inner-increment':13,'inner-exit':13,'outer-increment':12,'outer-exit':12,
    'result-condition':24,'print-impossible':25,'create-chosen':27,'backtrack-condition':28,'backtrack-push':29,'backtrack-decrement':28,'backtrack-exit':28,'reverse-chosen':31,'print-count':32,'chosen-count':33,'output-condition':34,'output-coin':35,'output-increment':34,'output-exit':34,'output-newline':37,'exit':39
  };
  const scene=(state={})=>{
    const x=state.x??null,j=state.j??null,k=state.k??null,focusJ=Object.hasOwn(state,'focusJ')?state.focusJ:j,focusK=Object.hasOwn(state,'focusK')?state.focusK:k,done=Boolean(state.done),chosenIds=done?coins.map((coin,index)=>chosen.includes(coin)?`coin-${index}`:null).filter(Boolean):[];
    const validFocusJ=Number.isInteger(focusJ)&&focusJ>=0&&focusJ<coins.length;
    const lanes=[
      tokensLane('MỆNH GIÁ',coins.map((coin,index)=>({id:`coin-${index}`,label:`coin[${index}]`,value:String(coin)}))),
      boardLane('ĐỒNG ĐANG XÉT',[{id:'coin-active',label:validFocusJ?`coin[${focusJ}]`:j===null?'chờ xét':`j = ${j} · hết`,value:validFocusJ?String(coins[focusJ]):'—'}])
    ];
    if(state.candidate!==null&&state.candidate!==undefined)lanes.push(boardLane('SỐ ĐỒNG ỨNG VIÊN',[{id:'candidate-value',label:'candidate',value:String(state.candidate)}]));
    if(done&&chosen.length)lanes.push(tokensLane('NGHIỆM TRUY VẾT',chosen.map((coin,index)=>({id:`chosen-${index}`,label:`đồng ${index+1}`,value:String(coin)}))));
    else if(done)lanes.push(boardLane('KẾT QUẢ',[{id:'change-result',label:state.possible===false?'không có nghiệm':'số đồng',value:state.possible===false?'không thể đổi':amount===0?'0 đồng':'—'}]));
    const active=[];
    if(validFocusJ)active.push(`coin-${focusJ}`,'coin-active');
    if(focusK!==null&&done&&chosen[focusK]!==undefined)active.push(`chosen-${focusK}`);
    if(state.candidate!==null&&state.candidate!==undefined)active.push('candidate-value');
    return{
      heading:'Mệnh giá → số đồng tối thiểu',lanes,active,confirmed:chosenIds,
      table:{caption:'Tiền',columns:Array.from({length:amount+1},(_,index)=>String(index)),rows:[{label:'dp',values:dp.map(value=>dpReady?(value===INF?'∞':String(value)):'—')},{label:'usedBy',values:usedBy.map(value=>usedReady&&value>0?String(value):usedReady?'—':'—')}],active:!dpReady||x===null||x<0||x>amount?null:{row:state.activeRow??0,col:x}},
      done,phase:state.phase,condition:state.condition??null,candidate:state.candidate??null,possible:state.possible??null,
      note:state.note||'Với mỗi x, thử từng mệnh giá; dp[x] giữ cách dùng ít đồng nhất.'
    };
  };
  const emit=(phase,detail,state={})=>{
    const x=state.x??null,j=state.j??null,k=state.k??null,coin=state.coinValue??(j===null||j<0||j>=coins.length?null:coins[j]),validX=x!==null&&x>=0&&x<=amount,dpValue=validX?dp[x]:null;
    let vars;
    if(phase.startsWith('backtrack-'))vars=[['x',x??'—','Số tiền còn cần truy vết',x!==null],['coin',coin??'—','Mệnh giá lấy từ usedBy',coin!==null],['đã lấy',chosen.length,'Số đồng trong chosen',false],['dp[x]',!dpReady||dpValue===null?'—':dpValue===INF?'∞':dpValue,'Ít đồng cho x',validX]];
    else if(phase.startsWith('output-')||phase==='print-count'||phase==='chosen-count')vars=[['k',k??'—','Chỉ số đồng đang in',k!==null],['coin',coin??'—','Mệnh giá trong nghiệm',coin!==null],['đã chọn',chosen.length,'Số đồng của nghiệm',false],['dp[amount]',dp[amount]===INF?'∞':dp[amount],'Số đồng tối thiểu',dp[amount]!==INF]];
    else if(phase==='make-candidate'||phase==='candidate-condition'||phase==='update-dp'||phase==='remember-coin')vars=[['x',x??'—','Số tiền đang tạo',x!==null],['coin',coin??'—','Mệnh giá đang thử',coin!==null],['candidate',state.candidate??'—','Số đồng nếu dùng coin này',state.candidate!==undefined],['dp[x]',!dpReady||dpValue===null?'—':dpValue===INF?'∞':dpValue,'Ít đồng nhất hiện tại',validX]];
    else if(['fit-condition','previous-condition','result-condition','outer-condition','inner-condition','outer-exit','inner-exit','backtrack-condition','backtrack-exit','output-condition','output-exit'].includes(phase))vars=[['x',x??'—','Chỉ số / số tiền đang xét',x!==null],['coin',coin??'—','Mệnh giá đang thử',coin!==null],['điều kiện',state.condition===true?'đúng':state.condition===false?'sai':'—','Kết quả tại dòng đang chạy',state.condition!==undefined],['dp[x]',!dpReady||dpValue===null?'—':dpValue===INF?'∞':dpValue,'Giá trị tại ô đang xét',validX]];
    else if(j!==null)vars=[['x',x??'—','Số tiền đang tạo',x!==null],['j',j,'Chỉ số mệnh giá',true],['coin',coin??'—','Mệnh giá đang thử',coin!==null],['dp[x]',!dpReady||dpValue===null?'—':dpValue===INF?'∞':dpValue,'Ít đồng nhất hiện tại',validX]];
    else vars=[['amount',amount,'Số tiền mục tiêu',false],['coinCount',coins.length,'Số mệnh giá',false],['INF',INF,'Giá trị chưa tạo được',phase==='set-inf'],['dp[0]',dpReady?dp[0]:'chưa cấp phát','Điểm bắt đầu',phase==='set-zero']];
    const summary=state.summary||phaseNames[phase]||phase;
    frames.push(configurableFrame(state.label||phaseNames[phase]||phase,detail,summary,sourceLine[phase],vars,scene({...state,phase})));
  };
  emit('main-start','main bắt đầu chạy; bảng và dữ liệu đầu vào sẽ được chuẩn bị.');
  emit('declare-coins',`coins chứa các ${coins.length} mệnh giá: ${coins.join(', ')}.`);
  emit('coin-count',`coinCount = ${coins.length}; j sẽ chạy từ 0 đến ${coins.length-1}.`);
  emit('set-amount',`Số tiền mục tiêu amount = ${amount}.`);
  emit('set-inf',`INF = amount + 1 = ${INF}; mọi số tiền chưa tạo được sẽ giữ giá trị này.`);
  dpReady=true;
  emit('init-dp',`Tạo ${amount+1} ô dp và gán ban đầu bằng ∞.`);
  usedReady=true;
  emit('init-used','Tạo usedBy để ghi mệnh giá cuối cùng dùng trong nghiệm tốt nhất.');
  dp[0]=0;emit('set-zero','dp[0] = 0 vì không cần đồng nào để tạo số tiền 0.',{x:0});
  for(let x=1;x<=amount;x++){
    emit('outer-condition',`Kiểm tra ${x} ≤ ${amount}: đúng, bắt đầu tạo dp[${x}].`,{x,condition:true});
    for(let j=0;j<coins.length;j++){
      const coin=coins[j];
      emit('inner-condition',`Kiểm tra ${j} < ${coins.length}: đúng, còn mệnh giá coin[${j}].`,{x,j,condition:true});
      emit('read-coin',`Đọc coin[${j}] = ${coin} để thử tạo ${x}.`,{x,j});
      const fits=x>=coin;
      emit('fit-condition',`Kiểm tra ${x} ≥ ${coin}: ${fits?'đúng':'sai'}.${fits?' Tiếp tục kiểm tra số tiền còn lại.':' Điều kiện && dừng tại đây nên không đọc dp[x - coin].'}`,{x,j,condition:fits});
      let reachable=false;
      if(fits){reachable=dp[x-coin]!==INF;emit('previous-condition',`dp[${x-coin}] = ${dp[x-coin]===INF?'∞':dp[x-coin]} ${reachable?'khác':'bằng'} INF (${INF}): ${reachable?'đúng':'sai'}.`,{x,j,condition:reachable});}
      if(fits&&reachable){
        const candidate=dp[x-coin]+1,old=dp[x];
        emit('make-candidate',`Tạo candidate = dp[${x-coin}] + 1 = ${candidate}.`,{x,j,candidate});
        const improves=candidate<old;
        emit('candidate-condition',`Kiểm tra ${candidate} < dp[${x}] (${old===INF?'∞':old}): ${improves?'đúng':'sai'}.`,{x,j,candidate,condition:improves});
        if(improves){
          dp[x]=candidate;emit('update-dp',`Ghi dp[${x}] = ${candidate}; cách mới dùng ít đồng hơn.`,{x,j,candidate,updated:true});
          usedBy[x]=coin;emit('remember-coin',`usedBy[${x}] = ${coin}; ghi mệnh giá cuối để truy ngược nghiệm.`,{x,j,candidate,activeRow:1,updated:true});
        }
      }
      emit('inner-increment',`Kết thúc lượt coin[${j}]; ++j chuyển j thành ${j+1}.`,{x,j:j+1,focusJ:null,coinValue:coin,condition:null});
    }
    emit('inner-exit',`Kiểm tra ${coins.length} < ${coins.length}: sai; đã thử hết mệnh giá cho x = ${x}.`,{x,j:coins.length,condition:false});
    emit('outer-increment',`Kết thúc dp[${x}]; ++x chuyển x thành ${x+1}.`,{x:x+1});
  }
  emit('outer-exit',`Kiểm tra ${amount+1} ≤ ${amount}: sai; mọi số tiền đã được xét.`,{x:amount+1,condition:false});
  const possible=dp[amount]!==INF;
  emit('result-condition',`Kiểm tra dp[${amount}] == INF: ${possible?'sai, có cách đổi':'đúng, không có cách đổi'}.`,{x:amount,condition:!possible,possible,done:!possible});
  if(!possible){
    emit('print-impossible',`In -1 để báo không thể ghép đúng ${amount}.`,{x:amount,possible:false,done:true});
  }else{
    emit('create-chosen','Tạo vector chosen rỗng để lưu nghiệm theo thứ tự truy ngược.',{x:amount});
    let x=amount;
    while(x>0){
      emit('backtrack-condition',`Kiểm tra ${x} > 0: đúng, còn số tiền cần lần ngược.`,{x,condition:true});
      const coin=usedBy[x];
      if(!(coin>0&&coin<=x))throw new Error(`coin-change trace mất usedBy[${x}]`);
      chosen.push(coin);emit('backtrack-push',`Lấy coin ${coin} từ usedBy[${x}] và thêm vào chosen.`,{x,coinValue:coin,activeRow:1,condition:true});
      x-=coin;emit('backtrack-decrement',`Biểu thức cập nhật x -= ${coin}; số tiền còn lại là ${x}.`,{x,coinValue:coin,condition:true});
    }
    emit('backtrack-exit','Kiểm tra x > 0: sai vì đã lần về dp[0].',{x:0,condition:false});
    chosen.reverse();emit('reverse-chosen',`Đảo thứ tự truy ngược: ${chosen.join(' + ')||'không cần đồng nào'}.`,{x:0,done:true});
    emit('print-count',`In dp[${amount}] = ${dp[amount]} đồng là số lượng tối thiểu.`,{x:amount,done:true});
    emit('chosen-count',`chosenCount = ${chosen.length}; chuẩn bị in từng mệnh giá của nghiệm.`,{x:amount,done:true});
    for(let k=0;k<chosen.length;k++){
      emit('output-condition',`Kiểm tra ${k} < ${chosen.length}: đúng, còn đồng thứ ${k+1}.`,{x:amount,k,condition:true,done:true});
      emit('output-coin',`In mệnh giá ${chosen[k]} ở chosen[${k}].`,{x:amount,k,condition:true,done:true});
      emit('output-increment',`Tăng k từ ${k} lên ${k+1}.`,{x:amount,k:k+1,focusK:null,coinValue:chosen[k],condition:true,done:true});
    }
    emit('output-exit',`Kiểm tra ${chosen.length} < ${chosen.length}: sai; đã in hết các mệnh giá.`,{x:amount,k:chosen.length,condition:false,done:true});
    emit('output-newline','Xuống dòng sau khi đã in xong toàn bộ nghiệm.',{x:amount,done:true,possible:true});
  }
  emit('exit','return 0 kết thúc main bình thường sau khi in kết quả.',{x:amount,done:true,possible});
  frames.at(-1).vars=[['amount',amount,'Số tiền mục tiêu',false],['dp[amount]',possible?dp[amount]:'∞','Số đồng tối thiểu',true],['nghiệm',possible?chosen.join(' + ')||'rỗng':'không có','Mệnh giá truy vết',true],['return',0,'main kết thúc',false]];
  return frames;
};

completionTraceFactories.lis=values=>{
  const arr=[...values],n=arr.length,dp=Array(n).fill(1),previous=Array(n).fill(-1),frames=[];
  let dpReady=false,prevReady=false,best=0,sequenceIndices=[],sequenceValues=[],outputIndex=0;
  const scene=state=>{
    const i=Number.isInteger(state.i)?state.i:null,j=Number.isInteger(state.j)?state.j:null,k=Number.isInteger(state.k)?state.k:null;
    const activeI=i!==null&&i>=0&&i<n?i:null,activeK=k!==null&&k>=0&&k<n?k:null;
    const primary=activeI??activeK,related=Number.isInteger(state.relatedIndex)?state.relatedIndex:j;
    const active=primary===null?[]:[`lis-a-${primary}`,`lis-prev-${primary}`];
    const relatedIds=related===null||related===primary?[]:[`lis-a-${related}`,`lis-prev-${related}`];
    const completed=state.completedIndices||[];
    return{
      heading:'Xét từng cặp vị trí → dựng dãy tăng',phase:state.phase,i,j,k,best,
      active,related:relatedIds,confirmed:(state.done?sequenceIndices:completed).map(index=>`lis-a-${index}`),
      sourceIndex:Number.isInteger(state.sourceIndex)?state.sourceIndex:null,
      candidate:state.candidate??null,condition:state.condition,
      completedIndices:[...completed],sequence:sequenceValues.join(' → '),sequenceIndices:[...sequenceIndices],
      outputIndex,done:Boolean(state.done),
      lanes:[
        tokensLane('DÃY ĐẦU VÀO',arr.map((value,index)=>({id:`lis-a-${index}`,label:`a[${index}]`,value:String(value)}))),
        tokensLane('MỐC TRƯỚC · prev[]',previous.map((value,index)=>({id:`lis-prev-${index}`,label:`prev[${index}]`,value:prevReady?(value<0?'—':`a[${value}]`):'—'})))
      ],
      table:{caption:'i',columns:arr.map((_,index)=>`i=${index}`),rows:[{label:'dp',values:dpReady?dp.map(String):Array(n).fill('—')}],active:primary===null||!dpReady?null:{row:0,col:primary}},
      note:'dp[i] là độ dài tốt nhất kết thúc tại a[i]. Chỉ nối nếu a[j] < a[i]; prev[] dùng để truy lại nghiệm.'
    };
  };
  const defaultVars=state=>{
    const i=Number.isInteger(state.i)?state.i:null,j=Number.isInteger(state.j)?state.j:null,hasDp=i!==null&&i>=0&&i<n;
    return[['i',i??'—','Vị trí đang tính',i!==null],['j',j??'—','Vị trí đứng trước',j!==null],['a[j] < a[i]',state.increasing===undefined?'—':state.increasing?'đúng':'sai','Điều kiện tăng nghiêm ngặt',state.increasing!==undefined],['dp[i]',hasDp?dp[i]:'—','Độ dài tốt nhất hiện tại',hasDp]];
  };
  const emit=(phase,label,detail,summary,line,state={})=>{
    const current={...state,phase},vars=state.vars||defaultVars(current);
    frames.push(configurableFrame(label,detail,summary,line,vars,scene(current)));
  };
  const completed=[];
  emit('main-start','Vào hàm main','Chương trình bắt đầu; dãy đầu vào sẽ được đưa vào vector a.','Bắt đầu main()',4,{completedIndices:completed});
  emit('read-input','Đọc dãy đầu vào',`a nhận ${n} số: ${arr.join(', ')}.`,`a = {${arr.join(', ')}}`,5,{completedIndices:completed});
  emit('read-size',`Đếm ${n} phần tử`,`n lấy từ a.size(), nên chỉ số hợp lệ là 0 đến ${n-1}.`,`n = ${n}`,6,{completedIndices:completed});
  dpReady=true;emit('init-dp','Tạo bảng độ dài',`Mỗi phần tử tự nó tạo dãy tăng dài 1; dp = [${dp.join(', ')}].`,'dp = 1',7,{completedIndices:completed});
  prevReady=true;emit('init-prev','Tạo mốc truy ngược','Chưa có phần tử đứng trước nào được chọn; mọi prev[i] bắt đầu bằng -1.','prev = -1',8,{completedIndices:completed});
  let i=0;emit('outer-init','Khởi tạo chỉ số i','Vòng ngoài bắt đầu từ vị trí đầu tiên của dãy.','i = 0',9,{i,completedIndices:completed});
  while(true){
    const outer=i<n;
    emit('outer-condition',outer?`Kiểm tra i < n · ${i} < ${n}`:'Thoát vòng ngoài',outer?`Điều kiện đúng; bắt đầu tính dp[${i}].`:`Điều kiện sai; đã tính xong mọi vị trí.`,`i < ${n} → ${outer?'đúng':'sai'}`,9,{i,condition:outer,completedIndices:completed});
    if(!outer)break;
    let j=0;emit('inner-init',`Khởi tạo j cho i = ${i}`,'Bắt đầu từ chỉ số 0 để thử các vị trí đứng trước a[i].','j = 0',10,{i,j,completedIndices:completed});
    while(true){
      const inner=j<i;
      emit('inner-condition',inner?`Kiểm tra j < i · ${j} < ${i}`:'Hết vị trí đứng trước',inner?`j=${j} còn đứng trước i=${i}; có thể xét a[${j}].`:`j=${j} đã tới i=${i}; không còn vị trí trước để thử.`,`j < i → ${inner?'đúng':'sai'}`,10,{i,j,condition:inner,completedIndices:completed});
      if(!inner)break;
      const increasing=arr[j]<arr[i];
      emit('compare-values',`So sánh a[${j}] với a[${i}]`,`${arr[j]} ${increasing?'<':'≥'} ${arr[i]} nên ${increasing?'được phép thử nối':'không thể nối vì dãy phải tăng nghiêm ngặt'}.`,`a[${j}] < a[${i}] → ${increasing?'đúng':'sai'}`,11,{i,j,increasing,condition:increasing,completedIndices:completed});
      if(increasing){
        const candidate=dp[j]+1;
        emit('candidate','Tính độ dài ứng viên',`Nối dãy dài dp[${j}] = ${dp[j]} với a[${i}] tạo độ dài ${candidate}.`,`dp[${j}] + 1 = ${candidate}`,12,{i,j,increasing:true,candidate,sourceIndex:j,completedIndices:completed});
        const improves=candidate>dp[i];
        emit('candidate-condition',`So ứng viên với dp[${i}]`,`${candidate} ${improves?'>':'≤'} ${dp[i]} nên ${improves?'ứng viên tốt hơn':'giữ độ dài hiện tại'}.`,`candidate > dp[${i}] → ${improves?'đúng':'sai'}`,13,{i,j,increasing:true,candidate,sourceIndex:j,condition:improves,completedIndices:completed});
        if(improves){
          dp[i]=candidate;
          emit('update-dp',`Cập nhật dp[${i}]`,`Độ dài tốt nhất kết thúc tại a[${i}] đổi thành ${candidate}.`,`dp[${i}] = ${candidate}`,14,{i,j,increasing:true,candidate,sourceIndex:j,completedIndices:completed});
          previous[i]=j;
          emit('update-prev','Lưu vị trí predecessor',`prev[${i}] = ${j}; truy ngược từ a[${i}] sẽ quay về a[${j}].`,`prev[${i}] = ${j}`,15,{i,j,increasing:true,candidate,sourceIndex:j,completedIndices:completed});
        }
      }
      j++;emit('inner-increment',`Tăng j lên ${j}`,'++j chuyển sang vị trí đứng trước kế tiếp, rồi quay lại điều kiện vòng trong.',`++j → ${j}`,10,{i,j,condition:j<i,completedIndices:completed});
    }
    completed.push(i);i++;emit('outer-increment',`Hoàn tất vị trí ${i-1}`,`Đã xét mọi j < ${i-1}; ++i chuyển sang vị trí ${i}.`,`++i → ${i}`,9,{i,condition:i<n,completedIndices:completed});
  }
  best=0;emit('init-best','Đặt vị trí lớn nhất tạm thời','Lấy vị trí 0 làm mốc; sẽ so sánh các độ dài dp còn lại.','best = 0',20,{completedIndices:completed,vars:[['best',0,'Vị trí kết thúc tạm',true],['dp[best]',dp[0],'Độ dài lớn nhất hiện tại',true]]});
  let k=1;emit('scan-init','Khởi tạo lượt tìm dp lớn nhất','Bắt đầu k từ 1 vì best đã giữ vị trí 0.','k = 1',21,{k,sourceIndex:best,completedIndices:completed,vars:[['best',best,'Vị trí kết thúc tạm',true],['dp[best]',dp[best],'Độ dài hiện tại',true],['k',k,'Vị trí đem so',true],['dp[k]',dp[k]??'—','Độ dài tại k',k<n]]});
  while(true){
    const scanning=k<n;
    emit('scan-condition',scanning?`Kiểm tra k < n · ${k} < ${n}`:'Kết thúc tìm vị trí lớn nhất',scanning?`Còn vị trí k=${k}; đem dp[${k}] so với dp[${best}].`:`Đã tới cuối bảng; best=${best} giữ độ dài lớn nhất.`,`k < ${n} → ${scanning?'đúng':'sai'}`,21,{k,relatedIndex:scanning?best:null,condition:scanning,completedIndices:completed,vars:[['best',best,'Vị trí kết thúc tạm',true],['dp[best]',dp[best],'Độ dài hiện tại',true],['k',scanning?k:'—','Vị trí đem so',scanning],['dp[k]',scanning?dp[k]:'—','Độ dài tại k',scanning]]});
    if(!scanning)break;
    const better=dp[k]>dp[best];
    emit('scan-compare',`So dp[${k}] với dp[${best}]`,`${dp[k]} ${better?'>':'≤'} ${dp[best]} nên ${better?'chọn k làm mốc mới':'giữ best hiện tại'}.`,`dp[${k}] > dp[${best}] → ${better?'đúng':'sai'}`,22,{k,relatedIndex:best,condition:better,completedIndices:completed,vars:[['best',best,'Vị trí lớn nhất',true],['dp[best]',dp[best],'Độ dài hiện tại',true],['k',k,'Vị trí đem so',true],['dp[k]',dp[k],'Ứng viên',true]]});
    if(better){best=k;emit('scan-update-best',`Chọn vị trí ${best}`,`dp[${k}] = ${dp[k]} lớn hơn mốc cũ; best chuyển thành ${best}.`,`best = ${best}`,23,{k,completedIndices:completed,vars:[['best',best,'Vị trí lớn nhất',true],['dp[best]',dp[best],'Độ dài hiện tại',true],['k',k,'Vị trí đem so',true],['dp[k]',dp[k],'Ứng viên mới',true]]});}
    k++;emit('scan-increment',`Tăng k lên ${k}`,'Chuyển sang ô dp kế tiếp để kiểm tra độ dài.',`++k → ${k}`,21,{k,relatedIndex:k<n?best:null,condition:k<n,completedIndices:completed,vars:[['best',best,'Vị trí lớn nhất',true],['dp[best]',dp[best],'Độ dài hiện tại',true],['k',k<n?k:'—','Vị trí đem so',k<n],['dp[k]',k<n?dp[k]:'—','Độ dài tại k',k<n]]});
  }
  emit('init-sequence','Tạo dãy kết quả rỗng','Tạo sequence để nhận các phần tử khi lần ngược từ best qua prev[].','sequence',26,{completedIndices:completed,vars:[['best',best,'Vị trí cuối của nghiệm',true],['sequence','rỗng','Đang truy ngược',true],['LIS',dp[best],'Độ dài lớn nhất',true]]});
  let at=best;emit('backtrack-init','Đặt at tại vị trí cuối',`Bắt đầu truy ngược từ best=${best}, giá trị ${arr[best]}.`,`at = best = ${best}`,27,{i:at,completedIndices:completed,vars:[['at',at,'Vị trí đang truy ngược',true],['a[at]',arr[at],'Giá trị sẽ lấy',true],['sequence','rỗng','Các giá trị lấy ngược',false]]});
  while(true){
    const hasNode=at!==-1;
    emit('backtrack-condition',hasNode?`Kiểm tra at != -1 · at = ${at}`:'Dừng truy ngược · at = -1',hasNode?`at=${at} còn hợp lệ; lấy a[${at}] rồi lần theo prev[${at}].`:'Đã tới mốc -1; phần tử đầu của dãy không có predecessor.',`at != -1 → ${hasNode?'đúng':'sai'}`,27,{i:at,condition:hasNode,completedIndices:completed,vars:[['at',at,'Mốc truy ngược',true],['a[at]',hasNode?arr[at]:'—','Giá trị hiện tại',hasNode],['prev[at]',hasNode?(previous[at]<0?'—':previous[at]):'—','Vị trí tiếp theo',hasNode]]});
    if(!hasNode)break;
    sequenceIndices.push(at);sequenceValues.push(arr[at]);
    emit('backtrack-push',`Lấy a[${at}] = ${arr[at]}`,`Đưa ${arr[at]} vào sequence theo chiều ngược: ${sequenceValues.join(' → ')}.`,`push ${arr[at]}`,28,{i:at,completedIndices:completed,vars:[['at',at,'Vị trí được lấy',true],['a[at]',arr[at],'Giá trị vừa lấy',true],['sequence',sequenceValues.join(' → '),'Đang theo chiều ngược',true]]});
    at=previous[at];emit('backtrack-next',`Đi theo prev → ${at}`,at<0?'prev trỏ tới -1; lần kiểm tra sau sẽ dừng.':`prev đưa at về vị trí ${at}, giá trị ${arr[at]}.`,`at = prev[at] = ${at}`,27,{i:at,condition:at!==-1,completedIndices:completed,vars:[['at',at,'Vị trí kế tiếp',true],['prev',at,'Mốc trong mảng',true],['sequence',sequenceValues.join(' → '),'Đang theo chiều ngược',true]]});
  }
  sequenceIndices.reverse();sequenceValues.reverse();
  emit('reverse-sequence','Đảo thứ tự dãy truy ngược',`Dãy được thu từ cuối về đầu; reverse đưa nghiệm về thứ tự ban đầu: ${sequenceValues.join(' → ')}.`,`reverse(sequence)`,30,{completedIndices:completed,vars:[['LIS',dp[best],'Độ dài lớn nhất',true],['sequence',sequenceValues.join(' → '),'Một nghiệm hợp lệ',true],['prev[]','đã lần ngược','Mốc truy vết',true]]});
  emit('print-length','In độ dài LIS',`sequence có ${sequenceValues.length} phần tử, đúng bằng độ dài dãy con tăng dài nhất.`,`LIS = ${sequenceValues.length}`,31,{completedIndices:completed,vars:[['LIS',sequenceValues.length,'Độ dài kết quả',true],['sequence',sequenceValues.join(' → '),'Một nghiệm hợp lệ',true],['đã in',0,'Số giá trị đã in',true]]});
  emit('print-label','In nhãn dãy con','Xuất chữ “Sequence:” trước khi ghi từng giá trị.','Sequence:',32,{completedIndices:completed,vars:[['LIS',sequenceValues.length,'Độ dài kết quả',true],['sequence',sequenceValues.join(' → '),'Nghiệm sẽ in',true],['đã in',0,'Số giá trị đã in',true]]});
  outputIndex=0;
  for(;outputIndex<sequenceValues.length;){
    emit('output-condition',`Kiểm tra còn phần tử để in · ${outputIndex} < ${sequenceValues.length}`,`Vòng range-for còn ${sequenceValues.length-outputIndex} giá trị trong sequence.`,`còn ${sequenceValues.length-outputIndex} giá trị`,33,{completedIndices:completed,vars:[['value','—','Giá trị hiện tại',false],['đã in',outputIndex,'Số giá trị đã in',true],['còn lại',sequenceValues.length-outputIndex,'Số giá trị chưa in',true]]});
    const value=sequenceValues[outputIndex],index=sequenceIndices[outputIndex];
    emit('output-value',`In giá trị ${value}`,`Ghi sequence[${outputIndex}] = ${value} ra màn hình.`,`cout << ${value}`,34,{i:index,completedIndices:completed,vars:[['value',value,'Giá trị đang in',true],['đã in',outputIndex+1,'Số giá trị đã in',true],['sequence',sequenceValues.join(' → '),'Nghiệm hoàn chỉnh',true]]});
    outputIndex++;emit('output-increment',`Chuyển sang phần tử thứ ${outputIndex+1}`,'Range-for lấy phần tử kế tiếp trong sequence.',`đã in ${outputIndex}`,33,{completedIndices:completed,vars:[['đã in',outputIndex,'Số giá trị đã in',true],['còn lại',sequenceValues.length-outputIndex,'Số giá trị chưa in',true]]});
  }
  emit('output-condition','Kết thúc vòng in dãy','Hết phần tử trong sequence; vòng range-for dừng.','Hết sequence',33,{completedIndices:completed,vars:[['đã in',outputIndex,'Số giá trị đã in',true],['LIS',sequenceValues.length,'Độ dài nghiệm',true],['sequence',sequenceValues.join(' → '),'Đã in đủ',true]]});
  emit('output-newline','Xuống dòng sau kết quả','Đã in độ dài và toàn bộ một dãy con tăng dài nhất.','Xuống dòng',36,{completedIndices:completed,vars:[['LIS',sequenceValues.length,'Độ dài kết quả',true],['sequence',sequenceValues.join(' → '),'Một nghiệm hợp lệ',true]]});
  emit('exit','Kết thúc chương trình','return 0 kết thúc main sau khi in kết quả.','return 0',37,{completedIndices:completed,done:true,vars:[['LIS',sequenceValues.length,'Độ dài lớn nhất',true],['sequence',sequenceValues.join(' → '),'Một nghiệm',true],['return',0,'main kết thúc',true]]});
  return frames;
};
completionTraceFactories.lcs=()=>{
  const [a,b]=stringPairInput.lcs||['ABCD','ACD'],m=a.length,n=b.length,dp=Array.from({length:m+1},()=>Array(n+1).fill(0)),frames=[];
  const allCells=()=>Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>({row:i,col:j})));
  const table=(i=null,j=null,related=[])=>({caption:'DP',columns:['∅',...Array.from(b)],rows:[{label:'∅',values:dp[0].map(String)},...Array.from(a,(char,r)=>({label:char,values:dp[r+1].map(String)}))],active:Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<=m&&j>=0&&j<=n?{row:i,col:j}:null,related});
  const scene=(i=null,j=null,{phase='setup',relatedCells=[],completedCells=[],tracePath=[],matchedCells=[],matchedPairs=[],direction='',reversed='',result=null,done=false}={})=>{
    const validA=Number.isInteger(i)&&i>0&&i<=m,validB=Number.isInteger(j)&&j>0&&j<=n;
    const active=validA?[`lcs-a-${i-1}`]:[],related=validB?[`lcs-b-${j-1}`]:[];
    const confirmed=matchedPairs.flatMap(([ai,bj])=>[`lcs-a-${ai}`,`lcs-b-${bj}`]);
    const visibleCompleted=phase.startsWith('backtrack')||phase.startsWith('output')||phase==='reverse'||phase==='exit'?allCells():completedCells;
    const resolvedMatches=matchedCells.length?matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1}));
    return{heading:'Hai chuỗi → bảng quy hoạch động',phase,lanes:[
      tokensLane('CHUỖI A',Array.from(a,(char,index)=>({id:`lcs-a-${index}`,label:`A[${index}]`,value:char}))),
      tokensLane('CHUỖI B',Array.from(b,(char,index)=>({id:`lcs-b-${index}`,label:`B[${index}]`,value:char})))
    ],active,related,confirmed,table:table(i,j,relatedCells),completedCells:visibleCompleted,tracePath,matchedCells:resolvedMatches,direction,reversed,result,length:dp[m][n],done,note:phase.startsWith('backtrack')?'Theo bảng từ dp[m][n]: ký tự bằng nhau thì đi chéo; khác nhau thì về ô có giá trị lớn hơn phía trên/trái.':'Mỗi ô dp[i][j] lưu độ dài chung dài nhất của hai tiền tố kết thúc tại A[i−1], B[j−1].'};
  };
  const emit=(label,detail,summary,line,vars,i=null,j=null,options={})=>frames.push(configurableFrame(label,detail,summary,line-1,vars,scene(i,j,options)));
  const conditionVars=(i,j,condition,cell='—')=>[['i',i,'Vị trí chuỗi A',true],['j',j,'Vị trí chuỗi B',true],['điều kiện',condition,'Kết quả kiểm tra',true],['ô DP',cell,'Giá trị đang xét',cell!=='—']];
  emit('Vào hàm main','Chương trình bắt đầu thực hiện từ main.','int main()',6,[['giai đoạn','chuẩn bị','Khởi tạo dữ liệu',false]],null,null,{phase:'setup'});
  emit('Đọc chuỗi A',`Gán chuỗi thứ nhất: A = “${a}”.`,`A = “${a}”`,7,[['A',a,'Chuỗi thứ nhất',true],['độ dài',a.length,'Số ký tự',false]],null,null,{phase:'setup'});
  emit('Đọc chuỗi B',`Gán chuỗi thứ hai: B = “${b}”.`,`B = “${b}”`,8,[['A',a,'Chuỗi thứ nhất',false],['B',b,'Chuỗi thứ hai',true]],null,null,{phase:'setup'});
  emit('Lấy độ dài A',`m = ${m}; các hàng của bảng biểu diễn tiền tố của A.`,`m = ${m}`,9,[['m',m,'Độ dài A',true],['n',n,'Độ dài B',false]],null,null,{phase:'setup'});
  emit('Lấy độ dài B',`n = ${n}; các cột của bảng biểu diễn tiền tố của B.`,`n = ${n}`,10,[['m',m,'Độ dài A',false],['n',n,'Độ dài B',true]],null,null,{phase:'setup'});
  emit('Khởi tạo bảng DP',`Tạo bảng ${(m+1)} × ${(n+1)} và đặt các ô ban đầu bằng 0; hàng/cột rỗng là cơ sở.`,`dp[0][j] = dp[i][0] = 0`,11,[['m',m,'Độ dài A',false],['n',n,'Độ dài B',false],['ô cơ sở',0,'Tiền tố rỗng',true]],null,null,{phase:'initialize',completedCells:allCells().filter(cell=>cell.row===0||cell.col===0)});
  let i=1;emit('Khởi tạo i',`Bắt đầu vòng ngoài với i = 1, tức xét tiền tố A đầu tiên.`,`i = 1`,12,[['i',i,'Vòng ngoài',true],['m',m,'Giới hạn A',false]],i,null,{phase:'outer-init',completedCells:allCells().filter(cell=>cell.row===0||cell.col===0)});
  while(true){
    const outer=i<=m;emit('Kiểm tra i ≤ m',`i = ${i}, m = ${m}; điều kiện i ≤ m là ${outer?'đúng':'sai'}.`,`${i} ≤ ${m} · ${outer?'ĐÚNG':'SAI'}`,12,[['i',i,'Vòng ngoài',true],['m',m,'Giới hạn A',false],['điều kiện',outer?'đúng':'sai','i ≤ m',true]],outer?i:null,null,{phase:'outer-condition',completedCells:allCells().filter(cell=>cell.row===0||cell.row<=Math.min(i-1,m))});
    if(!outer)break;
    let j=1;emit('Khởi tạo j',`Với tiền tố A kết thúc ở ${i}, bắt đầu cột j = 1.`,`j = 1`,13,[['i',i,'Vòng ngoài',true],['j',j,'Vòng trong',true]],i,j,{phase:'inner-init',completedCells:allCells().filter(cell=>cell.row===0||cell.row<i)});
    while(true){
      const inner=j<=n;emit('Kiểm tra j ≤ n',`j = ${j}, n = ${n}; điều kiện j ≤ n là ${inner?'đúng':'sai'}.`,`${j} ≤ ${n} · ${inner?'ĐÚNG':'SAI'}`,13,[['i',i,'Vòng ngoài',true],['j',j,'Vòng trong',true],['điều kiện',inner?'đúng':'sai','j ≤ n',true]],inner?i:null,inner?j:null,{phase:'inner-condition',completedCells:allCells().filter(cell=>cell.row===0||cell.row<i||cell.row===i&&cell.col<j)});
      if(!inner)break;
      const match=a[i-1]===b[j-1],relatedCells=match?[{row:i-1,col:j-1}]:[{row:i-1,col:j},{row:i,col:j-1}];
      emit('So sánh hai ký tự',`A[${i-1}] = “${a[i-1]}” ${match?'bằng':'khác'} B[${j-1}] = “${b[j-1]}”.`,`A[${i-1}] ${match?'==':'!='} B[${j-1}]`,14,conditionVars(i,j,match?'bằng nhau':'khác nhau',`dp[${i}][${j}]`),i,j,{phase:'compare',relatedCells,completedCells:allCells().filter(cell=>cell.row===0||cell.row<i||cell.row===i&&cell.col<j)});
      dp[i][j]=match?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
      if(match)emit('Lấy ô chéo rồi cộng 1',`Ký tự khớp; dp[${i}][${j}] = dp[${i-1}][${j-1}] + 1 = ${dp[i][j]}.`,`dp[${i}][${j}] = ${dp[i][j]}`,15,conditionVars(i,j,'đúng',String(dp[i][j])),i,j,{phase:'fill-match',relatedCells,completedCells:[...allCells().filter(cell=>cell.row===0||cell.row<i||cell.row===i&&cell.col<j),{row:i,col:j}]});
      else emit('Chọn giá trị lớn hơn',`Ký tự khác nhau; so dp[${i-1}][${j}] = ${dp[i-1][j]} với dp[${i}][${j-1}] = ${dp[i][j-1]}, lấy ${dp[i][j]}.`,`dp[${i}][${j}] = max(...) = ${dp[i][j]}`,17,conditionVars(i,j,'sai',String(dp[i][j])),i,j,{phase:'fill-max',relatedCells,completedCells:[...allCells().filter(cell=>cell.row===0||cell.row<i||cell.row===i&&cell.col<j),{row:i,col:j}]});
      j++;emit('Tăng j',`Tăng j lên ${j} để xét cặp ký tự kế tiếp trong hàng này.`,`++j → ${j}`,13,[['i',i,'Vòng ngoài',false],['j',j,'Vòng trong',true],['ô DP',`hàng ${i}`,'Đang đi từ trái sang phải',false]],i,j<=n?j:null,{phase:'inner-increment',completedCells:allCells().filter(cell=>cell.row===0||cell.row<i||cell.row===i&&cell.col<j)});
    }
    i++;emit('Tăng i',`Đã hoàn tất hàng ${i-1}; tăng i lên ${i} để xử lý tiền tố A tiếp theo.`,`++i → ${i}`,12,[['i',i,'Vòng ngoài',true],['m',m,'Giới hạn A',false],['hàng xong',i-1,'Đã tính đủ',true]],i<=m?i:null,null,{phase:'outer-increment',completedCells:allCells().filter(cell=>cell.row<=Math.min(i-1,m))});
  }
  i=m;emit('Đặt i về cuối chuỗi A','Bắt đầu truy ngược từ ô cuối cùng của bảng.','i = m',21,[['i',i,'Vị trí truy ngược',true],['m',m,'Độ dài A',false]],i,n,{phase:'backtrack-init',tracePath:[{row:i,col:n}]});
  let j=n;emit('Đặt j về cuối chuỗi B','Con trỏ thứ hai bắt đầu tại ký tự cuối cùng của B.','j = n',22,[['i',i,'Vị trí A',false],['j',j,'Vị trí B',true]],i,j,{phase:'backtrack-init',tracePath:[{row:i,col:j}]});
  let reversed='',result='',tracePath=[{row:i,col:j}],matchedPairs=[];
  emit('Tạo vùng kết quả đảo','Ký tự sẽ được thu thập từ cuối về đầu, sau đó đảo lại một lần.','string reversedLcs',23,[['i',i,'Vị trí A',false],['j',j,'Vị trí B',false],['đã lấy',0,'Ký tự khớp',false]],i,j,{phase:'backtrack-init',tracePath:[...tracePath]});
  while(true){
    const active=i>0&&j>0;emit('Kiểm tra i > 0 và j > 0',`i = ${i}, j = ${j}; còn cả hai tiền tố để truy ngược: ${active?'có':'không'}.`,`i > 0 && j > 0 · ${active?'ĐÚNG':'SAI'}`,24,[['i',i,'Vị trí A',i>0],['j',j,'Vị trí B',j>0],['điều kiện',active?'đúng':'sai','while',true],['đã lấy',reversed.split('').reverse().join('')||'∅','LCS đang dựng',false]],active?i:null,active?j:null,{phase:'backtrack-condition',tracePath:[...tracePath],matchedPairs:[...matchedPairs],reversed});
    if(!active)break;
    const match=a[i-1]===b[j-1],relatedCells=match?[{row:i-1,col:j-1}]:[{row:i-1,col:j},{row:i,col:j-1}];
    emit('So sánh khi truy ngược',`A[${i-1}] = “${a[i-1]}” ${match?'bằng':'khác'} B[${j-1}] = “${b[j-1]}”.`,`A[${i-1}] ${match?'==':'!='} B[${j-1}]`,25,conditionVars(i,j,match?'bằng nhau':'khác nhau',`dp[${i}][${j}]`),i,j,{phase:'backtrack-compare',relatedCells,tracePath:[...tracePath],matchedPairs:[...matchedPairs],reversed});
    if(match){
      reversed+=a[i-1];matchedPairs=[...matchedPairs,[i-1,j-1]];
      emit('Ghi nhận ký tự chung',`Thêm “${a[i-1]}” vào kết quả đảo; lần theo đường chéo từ (${i}, ${j}) tới (${i-1}, ${j-1}).`,`reversedLcs += “${a[i-1]}”`,26,[['i',i,'Trước khi lùi',true],['j',j,'Trước khi lùi',true],['ký tự',a[i-1],'Đã khớp',true],['đã lấy',reversed.split('').reverse().join(''),'Đọc xuôi tạm thời',false]],i,j,{phase:'backtrack-match',relatedCells:[{row:i-1,col:j-1}],tracePath:[...tracePath],matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1})),matchedPairs:[...matchedPairs],reversed,direction:'↖ chéo'});
      i--;j--;tracePath=[...tracePath,{row:i,col:j}];emit('Đi chéo về ô nguồn',`Hai ký tự đã khớp; giảm đồng thời i và j về (${i}, ${j}) để lần theo ô chéo.`,`--i; --j → (${i}, ${j})`,27,[['i',i,'Vị trí A mới',true],['j',j,'Vị trí B mới',true],['ký tự',a[i],'Đã khớp',true],['đã lấy',reversed.split('').reverse().join(''),'LCS tạm',false]],i,j,{phase:'backtrack-move',tracePath:[...tracePath],matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1})),matchedPairs:[...matchedPairs],reversed,direction:'↖ chéo'});
    }else{
      const up=dp[i-1][j],left=dp[i][j-1],goUp=up>=left;
      emit('So độ dài phía trên và bên trái',`dp[${i-1}][${j}] = ${up}; dp[${i}][${j-1}] = ${left}. ${goUp?'Đi lên (hòa thì ưu tiên lên).':'Đi sang trái vì giá trị lớn hơn.'}`,`${up} ${goUp?'>=':'<'} ${left}`,28,[['i',i,'Vị trí A',true],['j',j,'Vị trí B',true],['trên',up,'dp[i−1][j]',true],['trái',left,'dp[i][j−1]',true]],i,j,{phase:'backtrack-direction',relatedCells:[{row:i-1,col:j},{row:i,col:j-1}],tracePath:[...tracePath],matchedPairs:[...matchedPairs],reversed,direction:goUp?'↑ lên':'← trái'});
      if(goUp){i--;tracePath=[...tracePath,{row:i,col:j}];emit('Đi lên một hàng',`Ô phía trên giữ độ dài ${dp[i][j]}; bỏ A[${i}] khỏi đường truy vết và giảm i.`,`--i → ${i}`,29,[['i',i,'Vị trí A mới',true],['j',j,'Vị trí B',false],['đã lấy',reversed.split('').reverse().join('')||'∅','LCS tạm',true]],i,j,{phase:'backtrack-move',tracePath:[...tracePath],matchedPairs:[...matchedPairs],reversed,direction:'↑ lên'});}
      else{j--;tracePath=[...tracePath,{row:i,col:j}];emit('Đi sang trái một cột',`Ô bên trái giữ độ dài ${dp[i][j]}; bỏ B[${j}] khỏi đường truy vết và giảm j.`,`--j → ${j}`,31,[['i',i,'Vị trí A',false],['j',j,'Vị trí B mới',true],['đã lấy',reversed.split('').reverse().join('')||'∅','LCS tạm',true]],i,j,{phase:'backtrack-move',tracePath:[...tracePath],matchedPairs:[...matchedPairs],reversed,direction:'← trái'});}
    }
  }
  result=reversed.split('').reverse().join('');
  emit('Đảo kết quả thu thập được',`Đọc ngược “${reversed||'∅'}” theo thứ tự ban đầu, được LCS “${result||'∅'}”.`,`reverse(reversedLcs)`,34,[['đã lấy',reversed||'∅','Thứ tự ngược',false],['LCS',result||'∅','Thứ tự đúng',true],['độ dài',dp[m][n],'dp[m][n]',false]],null,null,{phase:'reverse',tracePath:[...tracePath],matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1})),matchedPairs:[...matchedPairs],reversed,result,done:true});
  emit('In độ dài LCS',`In dp[${m}][${n}] = ${dp[m][n]} ra console.`,`LCS length = ${dp[m][n]}`,35,[['độ dài',dp[m][n],'Kết quả DP',true],['LCS',result||'∅','Nghiệm truy vết',false]],null,null,{phase:'output-length',tracePath:[...tracePath],matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1})),matchedPairs:[...matchedPairs],result,done:true});
  emit('In chuỗi con chung',`In một nghiệm LCS: “${result||'∅'}”.`,`LCS = “${result||'∅'}”`,36,[['LCS',result||'∅','Kết quả cuối',true],['độ dài',dp[m][n],'Số ký tự',false]],null,null,{phase:'output-sequence',tracePath:[...tracePath],matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1})),matchedPairs:[...matchedPairs],result,done:true});
  emit('Kết thúc chương trình','return 0 kết thúc main sau khi in kết quả.','return 0',37,[['return',0,'main đã kết thúc',true],['LCS',result||'∅','Kết quả được in',false]],null,null,{phase:'exit',tracePath:[...tracePath],matchedCells:matchedPairs.map(([ai,bj])=>({row:ai+1,col:bj+1})),matchedPairs:[...matchedPairs],result,done:true});
  return frames;
};

completionTraceFactories.queens=values=>{
  const n=Math.max(4,Math.min(8,Math.trunc(values[0]??4))),placed=Array(n).fill(-1),frames=[];
  const scene=(queens=[],row=null,col=null,conflict=false,solved=false,backtrack=null)=>({n,queens:[...queens],tryCell:row===null?null:{row,col},conflict,solved,backtrack});
  const add=(label,detail,summary,line,row=null,col=null,conflict=false,backtrack=null,solved=false,includeCurrent=false)=>frames.push({label,detail,summary,line,vars:[['n',n,'Kích thước bàn cờ',false],['row',row??'—','Hàng đang thử',row!==null],['col',col??'—','Cột đang thử',col!==null],['đã đặt',placed.filter(value=>value>=0).length,`Trong tổng số ${n} quân`,solved]],scene:scene(placed.slice(0,solved?n:backtrack!==null?backtrack:row===null?placed.filter(value=>value>=0).length:row+(includeCurrent?1:0)),row,col,conflict,solved,backtrack)});
  const safe=(row,col)=>{for(let r=0;r<row;r++)if(placed[r]===col||Math.abs(placed[r]-col)===row-r)return false;return true;};
  add('Bắt đầu trên bàn cờ trống',`Đặt ${n} quân hậu trên bàn ${n} × ${n}; mỗi hàng có đúng một quân, không quân nào được ăn nhau.`,`solve(row = 0)`,0);
  function search(row){
    if(row===n){add('Tìm thấy cách đặt hợp lệ',`Đã đặt đủ ${n} quân; không có hai quân nào chung cột hoặc đường chéo.`,`nghiệm = [${placed.join(', ')}]`,3,null,null,false,null,true);return true;}
    for(let col=0;col<n;col++){
      const ok=safe(row,col);add(ok?`Thử hàng ${row}, cột ${col}`:`Ô (${row}, ${col}) bị tấn công`,ok?`Cột ${col} và hai đường chéo không xung đột với các quân trước. Đánh dấu ô để đặt thử.`:`Cột ${col} hoặc đường chéo đang bị quân ở hàng trước khống chế; bỏ ô này.`,`safe(${row}, ${col}) → ${ok?'true':'false'}`,5,row,col,!ok);
      if(!ok)continue;
      placed[row]=col;add(`Đặt hậu tại (${row}, ${col})`,`Ghi board[${row}] = ${col}; chuyển sang tìm vị trí an toàn ở hàng ${row+1}.`,`board[${row}] = ${col}`,6,row,col,false,null,false,true);
      if(search(row+1))return true;
      placed[row]=-1;add(`Quay lui khỏi hàng ${row}`,`Các lựa chọn phía dưới không tạo được nghiệm; gỡ quân ở cột ${col} rồi thử cột kế tiếp.`,`board[${row}] = -1 · thử lại`,8,row,col,false,row);
    }
    return false;
  }
  search(0);return frames;
};

completionTraceFactories['sum-n']=values=>{
  const n=Math.max(1,Math.min(10,Math.trunc(values[0]??5)));
  return buildArrayTrace('sumToN',Array.from({length:n},(_,i)=>i+1));
};

completionTraceFactories['linear-search']=values=>buildArrayTrace('linear',values.slice(0,-1),values.at(-1));
completionTraceFactories.frequency=values=>buildArrayTrace('frequency',values.slice(0,-1),values.at(-1));

function buildBinarySearchTrace(values,target){
  const arr=[...values],frames=[],make=(label,detail,summary,line,left,right,mid,found=false,done=false)=>({label,detail,summary, line,vars:[['left',left,'Đầu khoảng đang xét',true],['mid',mid??'—','Vị trí giữa',mid!==null],['right',right,'Cuối khoảng đang xét',true],['target',target,'Giá trị cần tìm',false]],scene:{values:arr,left,right,mid,target,found:found?mid:null,done}});
  let left=0,right=arr.length-1;
  frames.push(make('Chuẩn bị tìm kiếm',`Dãy đã tăng dần gồm ${arr.length} số. Bắt đầu với toàn bộ chỉ số từ 0 đến ${right}.`,`left = 0 · right = ${right}`,3,left,right,null));
  while(left<=right){
    const mid=left+Math.floor((right-left)/2),value=arr[mid];
    frames.push(make(`Chọn phần tử giữa · mid = ${mid}`,`Khoảng [${left}, ${right}] có phần tử giữa a[${mid}] = ${value}. So sánh với target = ${target}.`,`a[${mid}] = ${value} · target = ${target}`,5,left,right,mid));
    if(value===target){frames.push(make('Đã tìm thấy mục tiêu',`a[${mid}] bằng ${target}; trả về chỉ số ${mid}.`,`return ${mid}`,6,left,right,mid,true,true));return frames;}
    if(value<target){const next=mid+1;frames.push(make('Bỏ nửa trái',`${value} < ${target}; các ô từ left đến mid không thể là đáp án. Dịch left tới ${next}.`,`left = mid + 1 = ${next}`,7,next,right,null));left=next;}
    else{const next=mid-1;frames.push(make('Bỏ nửa phải',`${value} > ${target}; các ô từ mid đến right không thể là đáp án. Lùi right về ${next}.`,`right = mid - 1 = ${next}`,8,left,next,null));right=next;}
  }
  frames.push(make('Không tìm thấy',`Khoảng tìm kiếm đã rỗng; ${target} không có trong dãy.`,`result = -1`,10,left,right,null,false,true));return frames;
}
completionTraceFactories.binary=values=>buildBinarySearchTrace(values.slice(0,-1),values.at(-1));

function buildTwoSumTrace(values,target){
  const arr=values.map(Number),goal=Number(target),frames=[],eliminated=new Set(),output=[];
  let left=null,right=null,sum=null,comparedPair=null,resultIndices=null,targetReady=false,condition=null,comparisons=0;
  const valueId=index=>`value-${index}`;
  const vars=()=>[
    ['left',left??'—','Chỉ số đầu dãy',Number.isInteger(left)],
    ['right',right??'—','Chỉ số cuối dãy',Number.isInteger(right)],
    ['sum',sum??'—','Tổng vừa tính',sum!==null],
    ['target',targetReady?goal:'—','Tổng cần tìm',false]
  ];
  const add=(phase,label,detail,line,extra={})=>{
    const active=extra.active||[],confirmed=resultIndices?resultIndices.map(valueId):[];
    const scene={
      id:'two-sum',phase,heading:'Hai con trỏ → điều chỉnh tổng',
      lanes:[boardLane('DÃY ĐÃ XẾP',arr.map((value,index)=>({id:valueId(index),label:`a[${index}]`,value:String(value)})))],
      left,right,sum,target:targetReady?goal:null,targetReady,condition,
      comparedPair:comparedPair?{...comparedPair}:null,resultIndices:resultIndices?[...resultIndices]:null,
      eliminated:[...eliminated].sort((a,b)=>a-b),comparisons,active,confirmed,warning:[],
      output:[...output],done:Boolean(extra.done),found:Boolean(resultIndices),
      showPointers:extra.showPointers!==false,
      note:extra.note||detail
    };
    frames.push(configurableFrame(label,detail,extra.summary||label,line,vars(),scene));
  };
  const idsForPair=(pair=comparedPair)=>pair?[valueId(pair.left),valueId(pair.right)]:[];
  add('declare-array','Đọc dãy đầu vào',`Mảng đã được sắp tăng gồm ${arr.length} số. Đây là điều kiện để loại bỏ một phía mỗi lượt.`,0,{summary:`a[0..${arr.length-1}]`});
  add('read-size','Lấy số phần tử',`n = ${arr.length}; chỉ số cuối của dãy là n - 1 = ${arr.length-1}.`,1,{summary:`n = ${arr.length}`});
  targetReady=true;
  add('set-target',`Nạp mục tiêu ${goal}`,`Chương trình cần tìm hai phần tử khác vị trí có tổng bằng ${goal}.`,2,{summary:`target = ${goal}`});
  left=0;
  add('init-left','Đặt left ở đầu dãy','left bắt đầu tại chỉ số 0, nơi có giá trị nhỏ nhất vì dãy tăng dần.',3,{summary:'left = 0'});
  right=arr.length-1;
  add('init-right','Đặt right ở cuối dãy',`right bắt đầu tại chỉ số ${right}, nơi có giá trị lớn nhất của dãy.`,4,{summary:`right = ${right}`});
  add('init-result','Khởi tạo kết quả rỗng','Chưa biết cặp nào phù hợp; result giữ (-1, -1) cho đến khi tìm thấy.',5,{summary:'result = {-1, -1}'});
  while(true){
    condition=left<right;
    add('loop-condition',`Kiểm tra left < right · ${condition?'ĐÚNG':'SAI'}`,condition?`left = ${left}, right = ${right}; còn hai vị trí khác nhau để xét.`:`left = ${left}, right = ${right}; hai con trỏ đã gặp nhau nên không còn cặp hai phần tử nào để thử.`,6,{summary:`${left} < ${right} · ${condition?'ĐÚNG':'SAI'}`,note:condition?'while tiếp tục vì còn hai vị trí khác nhau.':'while dừng vì các con trỏ đã gặp nhau.',showPointers:condition});
    if(!condition)break;
    sum=arr[left]+arr[right];comparedPair={left,right,leftValue:arr[left],rightValue:arr[right],sum};comparisons++;
    add('compute-sum',`Tính tổng hai đầu · ${arr[left]} + ${arr[right]} = ${sum}`,`Đọc a[${left}] = ${arr[left]} và a[${right}] = ${arr[right]}, rồi gán sum = ${sum}. Chưa thay đổi hai con trỏ.`,7,{summary:`sum = ${sum}`,active:idsForPair()});
    condition=sum===goal;
    add('check-equal',`Kiểm tra sum == target · ${condition?'ĐÚNG':'SAI'}`,`${sum} ${condition?'bằng':'khác'} ${goal}; ${condition?'đã tìm thấy cặp ở hai chỉ số khác nhau.':'chưa thể kết luận, cần xét hướng dịch con trỏ.'}`,8,{summary:`${sum} == ${goal} · ${condition?'ĐÚNG':'SAI'}`,active:[...idsForPair(),'target']});
    if(condition){
      resultIndices=[left,right];
      add('save-result','Lưu hai chỉ số kết quả',`result = {${left}, ${right}}; lưu chỉ số để C++ có thể in đúng cặp sau vòng lặp.`,9,{summary:`result = {${left}, ${right}}`,active:[...idsForPair(),'target']});
      add('break-loop','Thoát vòng lặp bằng break','Cặp đã được lưu nên break kết thúc while ngay tại đây.',10,{summary:'break',active:idsForPair()});
      break;
    }
    add('close-equality-check','Kết thúc nhánh sum == target','Điều kiện bằng nhau sai; tiếp tục kiểm tra tổng đang nhỏ hơn hay lớn hơn target.',11,{summary:'kết thúc if'});
    condition=sum<goal;
    add('check-direction',`Kiểm tra sum < target · ${condition?'ĐÚNG':'SAI'}`,condition?`${sum} < ${goal}; cần tăng tổng nên dịch left sang phải.`:`${sum} không nhỏ hơn ${goal}; vì không bằng target nên sum > target. Dịch right sang trái.`,12,{summary:`${sum} < ${goal} · ${condition?'ĐÚNG':'SAI'}`,active:idsForPair()});
    if(condition){
      const oldLeft=left;eliminated.add(oldLeft);left++;
      add('advance-left',`Tăng left · ${oldLeft} → ${left}`,`Vì ${comparedPair.sum} < ${goal}, mọi cặp dùng a[${oldLeft}] còn nhỏ hơn mục tiêu. Đánh dấu ô này đã loại và chuyển left tới ${left}.`,13,{summary:`++left → ${left}`,active:[valueId(left)],note:`Ô a[${oldLeft}] bị loại; left tiến một ô.`});
    }else{
      add('enter-else','Chọn nhánh else',`sum < target sai và sum == target cũng sai, do đó tổng hiện tại lớn hơn target.`,14,{summary:'else'});
      const oldRight=right;eliminated.add(oldRight);right--;
      add('advance-right',`Giảm right · ${oldRight} → ${right}`,`Vì ${comparedPair.sum} > ${goal}, mọi cặp dùng a[${oldRight}] đều quá lớn. Đánh dấu ô này đã loại và lùi right tới ${right}.`,15,{summary:`--right → ${right}`,active:[valueId(right)],note:`Ô a[${oldRight}] bị loại; right lùi một ô.`});
    }
    sum=null;comparedPair=null;
    add('close-direction-check','Kết thúc nhánh điều chỉnh','Đã cập nhật đúng một con trỏ; các ô còn lại vẫn giữ nguyên thứ tự trong mảng.',16,{summary:'kết thúc if / else'});
    add('close-loop-body','Kết thúc một lượt while','sum chỉ tồn tại trong thân while vừa đóng; lượt kế tiếp sẽ tính tổng mới từ hai vị trí hiện tại.',17,{summary:'lặp lại while'});
  }
  condition=resultIndices===null;
  add('check-result',`Kiểm tra result.first == -1 · ${condition?'ĐÚNG':'SAI'}`,condition?'Không có cặp nào được lưu; chương trình sẽ in thông báo không tìm thấy.':`result đã lưu chỉ số (${resultIndices[0]}, ${resultIndices[1]}); chương trình sẽ in chỉ số và giá trị của cặp.`,18,{summary:`result.first == -1 · ${condition?'ĐÚNG':'SAI'}`,showPointers:false});
  if(condition){
    output.push('Không tìm thấy cặp phù hợp.');
    add('print-not-found','In thông báo không tìm thấy','result.first bằng -1 nên chỉ in thông báo, không truy cập mảng bằng chỉ số âm.',19,{summary:'cout << "Not found"',showPointers:false});
  }else{
    add('enter-result-else','Chọn nhánh có kết quả','result.first khác -1; dùng hai chỉ số đã lưu để đọc mảng an toàn.',20,{summary:'else',showPointers:false});
    output.push(`Chỉ số: (${resultIndices[0]}, ${resultIndices[1]})`);
    add('print-indices','In hai chỉ số 0-based',`In result.first = ${resultIndices[0]} và result.second = ${resultIndices[1]}.`,21,{summary:'cout · chỉ số',active:resultIndices.map(valueId),showPointers:false});
    output.push(`Giá trị: (${arr[resultIndices[0]]}, ${arr[resultIndices[1]]})`);
    add('print-values','In hai giá trị đã tìm',`Đọc a[${resultIndices[0]}] = ${arr[resultIndices[0]]} và a[${resultIndices[1]}] = ${arr[resultIndices[1]]}; tổng của chúng bằng ${goal}.`,22,{summary:'cout · giá trị',active:resultIndices.map(valueId),showPointers:false});
  }
  add('close-output-branch','Kết thúc nhánh in kết quả','Nhánh phù hợp đã in xong; chương trình chuẩn bị kết thúc main.',23,{summary:'kết thúc if / else',showPointers:false});
  add('return','Kết thúc main','return 0 kết thúc chương trình sau khi đã in đúng kết quả hoặc thông báo không tìm thấy.',24,{summary:'return 0',done:true,showPointers:false});
  add('exit-main','Thoát hàm main','Dấu ngoặc đóng kết thúc hàm main.',25,{summary:'}',done:true,showPointers:false});
  return frames;
}
completionTraceFactories['two-sum']=values=>buildTwoSumTrace(values.slice(0,-1),values.at(-1));

completionTraceFactories.knapsack=values=>{
  const capacity=Math.max(1,Math.min(8,Math.trunc(values[0]??5))),items=[];
  for(let i=1;i+1<values.length;i+=2)items.push({weight:values[i],value:values[i+1]});
  const dp=Array(capacity+1).fill(0),rows=[[...dp]],frames=[];
  const chosenFor=processed=>{let c=capacity;const chosen=[];for(let i=processed;i>0;i--){if(rows[i][c]!==rows[i-1][c]&&items[i-1].weight<=c){chosen.push(i);c-=items[i-1].weight;}}return chosen.reverse();};
  const scene=(processed,{activeItem=null,activeCapacity=null,phase='idle',candidate=null,solved=false,working=null}={})=>({capacity,items:items.map(item=>({...item})),dp:[...rows.slice(0,processed+1).map(row=>[...row]),...(working?[working]:[])],workingRow:Boolean(working),chosen:chosenFor(processed),processed,item:activeItem,activeItemIndex:activeItem,activeCapacity,phase,candidate,solved});
  frames.push(configurableFrame('Khởi tạo bảng ba lô',`Tạo dp[0..${capacity}] với giá trị ban đầu bằng 0; mỗi món chỉ được lấy tối đa một lần.`,`dp[0..${capacity}] = 0`,7,[['capacity',capacity,'Sức chứa tối đa',true],['số món',items.length,'Danh sách đầu vào',false],[`dp[${capacity}]`,0,'Giá trị tốt nhất hiện tại',true]],scene(0)));
  items.forEach((item,index)=>{
    const itemNumber=index+1,finished=index===items.length-1;
    frames.push(configurableFrame(`Chọn món ${itemNumber} · ${item.weight} kg`,`${item.value} điểm. Bắt đầu xét món này; vòng sức chứa chạy từ ${capacity} giảm dần để mỗi món chỉ được lấy một lần.`,`item ${itemNumber} · (${item.weight}, ${item.value})`,9,[['món',itemNumber,'Đang xét',true],['khối lượng',`${item.weight} kg`,'Giới hạn sức chứa',false],['dp[capacity]',dp[capacity],'Giá trị tốt nhất hiện tại',false]],scene(index,{activeItem:index,phase:'select'})));
    if(item.weight>capacity){
      rows.push([...dp]);
      frames.push(configurableFrame(`Điều kiện c ≥ ${item.weight} sai · bỏ món ${itemNumber}`,`Khởi tạo c = ${capacity}. Vì ${capacity} < ${item.weight}, điều kiện c ≥ weight sai ngay; không chạy thân vòng lặp và bảng không đổi.`,`c = ${capacity} < ${item.weight} · SAI`,10,[['món',itemNumber,'Đang xét',true],['c',capacity,'Sức chứa đầu vòng',true],['điều kiện','sai','c ≥ weight',true],[`dp[${capacity}]`,dp[capacity],'Giữ nguyên',false]],scene(index,{activeItem:index,activeCapacity:capacity,phase:'condition'})));
      frames.push(configurableFrame(finished?'Kết thúc vòng lặp món':`Hoàn tất món ${itemNumber}`,finished?`Đã xét đủ ${itemNumber} món; bước kế tiếp in giá trị tốt nhất ${dp[capacity]}.`:`Món ${itemNumber} không vừa nên không đổi bảng. Vòng ngoài chuyển sang món ${itemNumber+1}.`,`đã xét ${itemNumber} món`,14,[['đã xét',itemNumber,`trong ${items.length} món`,true],[`dp[${capacity}]`,dp[capacity],'Giá trị tốt nhất',finished]],scene(itemNumber,{phase:'item-complete',solved:finished})));
      return;
    }
    for(let c=capacity;c>=item.weight;c--){
      const previousC=c===capacity?null:c+1;
      frames.push(configurableFrame(`Kiểm tra c ≥ ${item.weight} tại c = ${c}`,`${previousC===null?`Khởi tạo c = capacity = ${capacity}`:`Sau --c, ${previousC} → ${c}`}; kiểm tra ${c} ≥ ${item.weight}: đúng, có thể xét sức chứa này.`,`c = ${c} · ${c} ≥ ${item.weight} → ĐÚNG`,10,[['món',itemNumber,'Đang xét',true],['c',c,'Sức chứa đang xét',true],['điều kiện','đúng','c ≥ weight',true]],scene(index,{activeItem:index,activeCapacity:c,phase:'condition',working:[...dp]})));
      const before=dp[c],source=dp[c-item.weight],candidate=source+item.value,working=[...dp];
      frames.push(configurableFrame(`Tính ứng viên tại c = ${c}`,`Thực hiện dòng candidate: dp[${c-item.weight}] + ${item.value} = ${source} + ${item.value} = ${candidate}. Chưa ghi giá trị này vào bảng.`,`candidate = ${candidate}`,11,[['món',itemNumber,`${item.weight} kg · ${item.value} điểm`,true],['c',c,'Sức chứa đang xét',true],[`dp[${c-item.weight}]`,source,'Ô nguồn đã xử lý',false],['candidate',candidate,'Giá trị nếu lấy món',true]],scene(index,{activeItem:index,activeCapacity:c,phase:'candidate',candidate,working})));
      dp[c]=Math.max(before,candidate);
      frames.push(configurableFrame(dp[c]>before?`Ghi ứng viên vào dp[${c}]`:`Giữ dp[${c}]`,dp[c]>before?`So sánh ${before} với ${candidate}; max(${before}, ${candidate}) = ${dp[c]}, ghi kết quả vào dp[${c}].`:`So sánh ${before} với ${candidate}; max(${before}, ${candidate}) = ${dp[c]}, giữ giá trị cũ ở dp[${c}].`,`dp[${c}] = ${dp[c]}`,12,[['c',c,'Ô đang cập nhật',true],[`dp[${c}] cũ`,before,'Giá trị trước phép max',false],['candidate',candidate,'Giá trị vừa tính',false],[`dp[${c}] mới`,dp[c],dp[c]>before?'Nhận giá trị tốt hơn':'Giữ phương án cũ',true]],scene(index,{activeItem:index,activeCapacity:c,phase:'update',candidate,working:[...dp]})));
    }
    const stoppedAt=item.weight-1;
    frames.push(configurableFrame(`Điều kiện c ≥ ${item.weight} sai tại c = ${stoppedAt}`,`Sau khi xử lý c = ${item.weight}, --c giảm xuống ${stoppedAt}; ${stoppedAt} ≥ ${item.weight} là sai nên thoát vòng lặp trong.`,`c = ${stoppedAt} · ${stoppedAt} ≥ ${item.weight} → SAI`,10,[['món',itemNumber,'Vừa xét xong',true],['c',stoppedAt,'Sau --c',true],['điều kiện','sai','c ≥ weight',true]],scene(index,{activeItem:index,activeCapacity:stoppedAt,phase:'condition',working:[...dp]})));
    rows.push([...dp]);
    frames.push(configurableFrame(finished?'Kết thúc vòng lặp món':`Hoàn tất món ${itemNumber}`,finished?`Đã xét đủ ${itemNumber} món; sức chứa ${capacity} kg đang có giá trị tối ưu ${dp[capacity]}. Bước kế tiếp in kết quả.`:`Đã xét c từ ${capacity} xuống ${item.weight}; vòng ngoài chuyển sang món ${itemNumber+1}.`,`đã xét ${itemNumber} món · dp[${capacity}] = ${dp[capacity]}`,14,[['đã xét',itemNumber,`trong ${items.length} món`,true],['món được chọn',chosenFor(itemNumber).join(', ')||'chưa cần lấy','Một phương án tối ưu hiện tại',false],[`dp[${capacity}]`,dp[capacity],'Giá trị tốt nhất',finished]],scene(itemNumber,{phase:'item-complete',solved:finished})));
  });
  const chosen=chosenFor(items.length),totalWeight=chosen.reduce((sum,itemNumber)=>sum+items[itemNumber-1].weight,0);
  frames.push(configurableFrame(`In giá trị tối ưu · ${dp[capacity]}`,`cout in dp[${capacity}] = ${dp[capacity]}. Một phương án đạt giá trị này chọn món ${chosen.join(', ')||'không món nào'}, tổng khối lượng ${totalWeight} kg.`,`cout << ${dp[capacity]}`,15,[['capacity',capacity,'Sức chứa tối đa',false],['đã chọn',chosen.join(', ')||'không món nào','Một phương án tối ưu',false],['khối lượng',`${totalWeight} kg`,'Không vượt sức chứa',true],[`dp[${capacity}]`,dp[capacity],'Giá trị được in',true]],scene(items.length,{phase:'output',solved:true})));
  frames.push(configurableFrame('Kết thúc main',`return 0 kết thúc chương trình sau khi đã in ${dp[capacity]}.`,'return 0',16,[['kết quả',dp[capacity],'Đã in ra màn hình',true],['trạng thái','hoàn tất','main đã kết thúc',true]],scene(items.length,{phase:'exit',solved:true})));
  return frames;
};
completionTraceFactories['knapsack-classic']=values=>completionTraceFactories.knapsack(values);

completionTraceFactories.hanoi=values=>{
  const n=Math.max(1,Math.min(8,Math.trunc(values[0]??3))),names=['A','B','C'];
  const towers=[Array.from({length:n},(_,i)=>n-i),[],[]],frames=[],moves=[],callStack=[{id:'main',label:'main()',kind:'main'}];
  const copyTowers=()=>towers.map(peg=>[...peg]),copyStack=()=>callStack.map(frame=>({...frame}));
  const formatCall=(count,from,spare,to)=>`hanoi(${count}, ${names[from]}, ${names[spare]}, ${names[to]})`;
  const variables=(current=null)=>[
    ['n',current?.n??n,'Số đĩa trong khung đang chạy',true],
    ['độ sâu',current?.depth??0,'Mức lời gọi hiện tại',Boolean(current)],
    ['lượt',moves.length,`Trong ${2**n-1} lần chuyển tối thiểu`,moves.length>0],
    ['cọc',current?`${names[current.from]} → ${names[current.to]}`:'A → C','Nguồn → đích của lời gọi',Boolean(current)]
  ];
  const add=(label,detail,summary,line,phase,extra={})=>{
    const current=extra.currentCall||null,move=extra.move||null,solved=Boolean(extra.solved);
    const scene={
      towers:copyTowers(),move,n,solved,phase,phaseLabel:extra.phaseLabel||'',
      condition:extra.condition??null,callStack:copyStack(),activeCall:current?{...current}:null,
      pendingCall:extra.pendingCall?{...extra.pendingCall}:null,
      returnedCall:extra.returnedCall?{...extra.returnedCall}:null,
      moves:moves.map(item=>({...item})),done:solved
    };
    frames.push(configurableFrame(label,detail,summary,line,variables(current),scene));
  };
  add(`Khởi tạo n = ${n}`,`main tạo n = ${n}. Có ${n} đĩa ban đầu trên cọc A; B là cọc phụ và C là cọc đích.`,`n = ${n}`,13,'main-init',{phaseLabel:'CHUẨN BỊ · xếp đĩa lên cọc A'});
  add(`Gọi hanoi(${n}, A, B, C)`,`main gọi hàm để chuyển ${n} đĩa từ A sang C, dùng B làm cọc phụ. Lệnh gọi đang chờ hàm chạy xong.`,`hanoi(${n}, 'A', 'B', 'C')`,14,'main-call',{phaseLabel:'LỜI GỌI TỪ main',pendingCall:{id:'r',label:formatCall(n,0,1,2)}});
  function visit(count,from,spare,to,path){
    const current={id:path,label:formatCall(count,from,spare,to),kind:'hanoi',n:count,from,spare,to,depth:path.length};
    callStack.push(current);
    add(`Vào ${current.label}`,`Một khung lời gọi mới giữ n = ${count}, cọc nguồn ${names[from]}, cọc phụ ${names[spare]} và cọc đích ${names[to]}.`,`vào ${current.label}`,2,'enter',{currentCall:current,phaseLabel:'VÀO HÀM · tạo khung mới'});
    const isBase=count===1;
    add(`Kiểm tra n == 1 · ${isBase?'ĐÚNG':'SAI'}`,isBase?`n = 1 nên điều kiện đúng: chỉ cần chuyển đĩa ${count} từ ${names[from]} sang ${names[to]}.`:`n = ${count} nên điều kiện sai: trước hết chuyển ${count-1} đĩa nhỏ sang cọc phụ ${names[spare]}.`,`n == 1 → ${isBase?'đúng':'sai'}`,3,'condition',{currentCall:current,condition:isBase,phaseLabel:`ĐIỀU KIỆN · n = ${count} · ${isBase?'ĐÚNG':'SAI'}`});
    if(isBase){
      moveDisk(current,'base-move',4);
      add(`Trả khỏi ${current.label}`,`Lệnh return kết thúc khung cơ sở ${current.label}; quyền chạy quay về lời gọi đang chờ.`,`return · ${current.label}`,5,'base-return',{currentCall:current,returnedCall:current,phaseLabel:'ĐANG RETURN · khung cơ sở'});
      callStack.pop();
      return;
    }
    const first={id:`${path}L`,label:formatCall(count-1,from,to,spare),kind:'pending'};
    add(`Gọi nhánh thứ nhất · ${first.label}`,`Chạy ${count-1} đĩa trên từ ${names[from]} sang ${names[spare]}; lời gọi hiện tại sẽ tạm chờ.`,`hanoi(${count-1}, ${names[from]}, ${names[to]}, ${names[spare]})`,7,'call-first',{currentCall:current,pendingCall:first,phaseLabel:'GỌI ĐỆ QUY · chuyển chồng đĩa nhỏ'});
    visit(count-1,from,to,spare,first.id);
    moveDisk(current,'parent-move',8);
    const second={id:`${path}R`,label:formatCall(count-1,spare,from,to),kind:'pending'};
    add(`Gọi nhánh thứ hai · ${second.label}`,`Các đĩa nhỏ đã được dời khỏi ${names[from]}. Gọi hàm lần nữa để chuyển chúng từ ${names[spare]} lên ${names[to]}.`,`hanoi(${count-1}, ${names[spare]}, ${names[from]}, ${names[to]})`,9,'call-second',{currentCall:current,pendingCall:second,phaseLabel:'GỌI ĐỆ QUY · chuyển chồng đĩa lên đích'});
    visit(count-1,spare,from,to,second.id);
    add(`Trả khỏi ${current.label}`,`Cả hai lời gọi con đã xong; khung ${current.label} trả quyền chạy về cho cha.`,`return · ${current.label}`,10,'recursive-return',{currentCall:current,returnedCall:current,phaseLabel:'ĐANG RETURN · hai nhánh đã xong'});
    callStack.pop();
  }
  function moveDisk(current,phase,line){
    const disk=towers[current.from].pop();
    if(disk!==current.n)throw new Error(`Hanoi invariant failed: expected disk ${current.n}, got ${disk}`);
    const targetTop=towers[current.to].at(-1);
    if(targetTop!==undefined&&targetTop<disk)throw new Error(`Hanoi invariant failed: disk ${disk} cannot be placed on ${targetTop}`);
    towers[current.to].push(disk);
    const move={disk,from:current.from,to:current.to,label:`đĩa ${disk} · ${names[current.from]} → ${names[current.to]}`};
    moves.push(move);
    const solved=moves.length===2**n-1;
    add(`Chuyển đĩa ${disk} · ${names[current.from]} → ${names[current.to]}`,`Nhấc đĩa ${disk} khỏi cọc ${names[current.from]}, đưa ngang qua các cọc rồi hạ xuống cọc ${names[current.to]}. Câu lệnh xuất chuyển động này đúng là dòng C++ đang sáng.`,`đĩa ${disk}: ${names[current.from]} → ${names[current.to]}`,line,phase,{currentCall:current,move:[disk,current.from,current.to],phaseLabel:`DI CHUYỂN VẬT THỂ · ${names[current.from]} → ${names[current.to]}`,solved});
  }
  visit(n,0,1,2,'r');
  add(`Kết thúc main · ${moves.length} lần chuyển`,`hanoi đã trả về sau ${moves.length} lần chuyển hợp lệ; toàn bộ ${n} đĩa đã nằm đúng thứ tự trên cọc C. return 0 kết thúc chương trình.`,`return 0`,15,'exit',{phaseLabel:'HOÀN TẤT · toàn bộ đĩa ở cọc C',solved:true});
  return frames;
};

completionTraceFactories.fibonacci=values=>{
  const n=Math.max(0,Math.min(8,Math.trunc(values[0]??4))),memo=[0,1];for(let i=2;i<=n;i++)memo[i]=memo[i-1]+memo[i-2];
  const returned=new Set(),results=new Map(),frames=[];
  const scene=(activePath,pendingPath,phase,done=false)=>{const resultMap=Object.fromEntries(results),isReturning=['base-return','sum-return'].includes(phase)&&activePath&&activePath!=='r';return{fibTree:{n,activePath,pendingPath,phase,returned:[...returned],results:resultMap,returning:isReturning?{path:activePath,parentPath:activePath.slice(0,-1),value:resultMap[activePath]}:null,done},active:activePath?[`fib-call-${activePath}`]:[],confirmed:[...returned].map(path=>`fib-call-${path}`),done};};
  const add=(label,detail,summary,line,path,depth,phase,options={})=>frames.push(configurableFrame(label,detail,summary,line,options.vars||[['n',path?kValue(path):n,'Tham số của khung hiện tại',true],['độ sâu',depth,'Số lời gọi đang chờ',false],['trả về','đang chờ','Giá trị truyền về khung cha',false]],scene(options.activePath===undefined?path:options.activePath,options.pendingPath??null,phase,Boolean(options.done))));
  const pathValues=new Map([['r',n]]),kValue=path=>pathValues.get(path);
  add(`main gọi fib(${n})`,`main truyền input = ${n} vào lời gọi fib(input); nút gốc sắp được mở.`,`fib(${n})`,12,'',0,'main-call',{activePath:null,pendingPath:'r',vars:[['input',n,'Đối số tại main',true],['kết quả','đang chờ','Giá trị fib(input)',false]]});
  const visit=(k,path)=>{
    pathValues.set(path,k);
    add(`Mở khung fib(${k})`,`Lời gọi fib(${k}) bắt đầu một khung riêng ở độ sâu ${path.length-1}.`,`vào fib(${k})`,2,path,path.length-1,'enter',{vars:[['n',k,'Tham số của khung hiện tại',true],['độ sâu',path.length-1,'Số lời gọi đang chờ',true],['left','chưa tạo','Kết quả fib(n - 1)',false],['right','chưa tạo','Kết quả fib(n - 2)',false]]});
    const base=k<=1;
    add(`Kiểm tra điều kiện ở fib(${k})`,base?`n = ${k} ≤ 1 nên hàm trả n ngay, không gọi thêm.`:`${k} > 1 nên không dừng; chương trình cần tính hai lời gọi nhỏ hơn.`,base?'Trả n ngay':'Tiếp tục với hai nhánh',3,path,path.length-1,'condition',{vars:[['n',k,'Giá trị đang kiểm tra',true],['điều kiện',base?'đúng':'sai','',true],['trả về',base?k:'đang chờ','Giá trị của khung',base]]});
    let value;
    if(base){
      value=k;results.set(path,value);returned.add(path);
      add(`Trả ${value} từ fib(${k})`,`Điều kiện cơ sở trả đúng giá trị n = ${value}; khung fib(${k}) đóng lại.`,`return ${value}`,4,path,path.length-1,'base-return',{done:path==='r',vars:[['n',k,'Khung vừa trả về',true],['kết quả',value,'Giá trị truyền về cha',true],['đã trả',returned.size,'Số khung hoàn tất',false]]});
      return value;
    }
    const leftPath=`${path}L`,rightPath=`${path}R`;
    add(`Gọi nhánh trái fib(${k-1})`,`Dòng 7 gọi fib(${k-1}); khung fib(${k}) vẫn chờ và chưa tính nhánh phải.`,`left = fib(${k-1})`,6,path,path.length-1,'call-left',{pendingPath:leftPath,vars:[['n',k,'Khung cha đang chờ',true],['left','đang gọi',`fib(${k-1})`,true],['right','chưa gọi','fib(n - 2)',false]]});
    const left=visit(k-1,leftPath);
    add(`Gọi nhánh phải fib(${k-2})`,`Nhánh trái trả ${left}; chương trình tiếp tục gọi fib(${k-2}) để lấy nhánh phải.`,`right = fib(${k-2})`,7,path,path.length-1,'call-right',{pendingPath:rightPath,vars:[['n',k,'Khung cha đang chờ',true],['left',left,'Kết quả nhánh trái',true],['right','đang gọi',`fib(${k-2})`,true]]});
    const right=visit(k-2,rightPath);
    value=left+right;results.set(path,value);returned.add(path);
    add(`Cộng hai nhánh của fib(${k})`,`${left} + ${right} = ${value}; fib(${k}) trả tổng này về khung cha.`,`return left + right = ${value}`,8,path,path.length-1,'sum-return',{done:path==='r',vars:[['n',k,'Khung vừa tính xong',true],['left',left,'Kết quả fib(n - 1)',false],['right',right,'Kết quả fib(n - 2)',false],['kết quả',value,'Tổng trả về',true]]});
    return value;
  };
  visit(n,'r');
  frames.push(configurableFrame(`In fib(${n}) = ${memo[n]}`,`Lời gọi gốc trả ${memo[n]}; cout ghi kết quả ra màn hình.`,`cout << ${memo[n]}`,12,[['input',n,'Đối số của fib',false],['kết quả',memo[n],'Giá trị được in',true]],scene(null,null,'print',true)));
  frames.push(configurableFrame('Kết thúc main','return 0 kết thúc chương trình sau khi đã in kết quả Fibonacci.','return 0',13,[['fib(n)',memo[n],'Kết quả cuối',false],['trạng thái','hoàn tất','main đã kết thúc',true]],scene(null,null,'exit',true)));
  if(frames.length)frames.at(-2).detail=`Toàn bộ ${returned.size} lời gọi đã trả về; fib(${n}) = ${memo[n]}. Một số fib(k) được tính lại ở các nhánh khác nhau.`;
  return frames;
};

completionTraceFactories['gcd-euclid']=values=>{
  const firstA=Math.abs(Math.trunc(values[0]??48)),firstB=Math.abs(Math.trunc(values[1]??18));
  const gcdSequence=[{a:firstA,b:firstB}],operations=[];let a=firstA,b=firstB,turn=0;
  while(b!==0&&turn++<64){const remainder=a%b;operations.push({a,b,remainder});[a,b]=[b,remainder];gcdSequence.push({a,b});}
  const finalIndex=gcdSequence.length-1,result=gcdSequence[finalIndex].a;
  const currentScene=(index,phase,extra={})=>({gcdSequence,currentPair:[gcdSequence[index]?.a??result,gcdSequence[index]?.b??0],currentIndex:index,phase,...extra});
  const stackAt=depth=>gcdSequence.slice(0,depth+1).map(pair=>({a:pair.a,b:pair.b}));
  const pairVars=(pair,depth,extras=[])=>[['a',pair.a,'Tham số a trong lời gọi hiện tại',true],['b',pair.b,'Tham số b trong lời gọi hiện tại',true],...extras,['độ sâu',depth,'Số khung gcd đang chờ',false]];
  const frames=[configurableFrame(`Gọi gcd(${firstA}, ${firstB})`,`main gọi gcd(${firstA}, ${firstB}) và chờ giá trị trả về để gán cho result.`,`result = gcd(${firstA}, ${firstB})`,8,pairVars(gcdSequence[0],0),currentScene(0,'call',{callStack:stackAt(0),active:['a','b'],note:'Khung gcd đầu tiên được tạo từ lời gọi trong main.'}))];
  gcdSequence.forEach((pair,index)=>{
    const isBase=pair.b===0;
    frames.push(configurableFrame(`Kiểm tra b == 0 · (${pair.a}, ${pair.b})`,`${pair.b} ${isBase?'=':'≠'} 0 nên điều kiện ${isBase?'đúng':'sai'}${isBase?'; chương trình vào nhánh trả về a.':'; tiếp tục tính phần dư rồi gọi đệ quy.'}`,`b == 0 · ${isBase?'đúng':'sai'}`,2,pairVars(pair,index,[['điều kiện',isBase?'đúng':'sai','b == 0',true]]),currentScene(index,'condition',{callStack:stackAt(index),active:['b'],confirmed:index?['a']:[],condition:isBase,phaseLabel:`ĐIỀU KIỆN · b == 0 · ${isBase?'ĐÚNG':'SAI'}`,note:isBase?'Đã tới điều kiện dừng của lời gọi sâu nhất.':'Vì b khác 0, lời gọi sẽ tiếp tục với (b, a % b).'})));
    if(!isBase){
      const operation=operations[index],next=gcdSequence[index+1];
      frames.push(configurableFrame(`Tính dư và gọi gcd(${next.a}, ${next.b})`,`${pair.a} % ${pair.b} = ${operation.remainder}; biểu thức return gcd(b, a % b) gọi tiếp gcd(${next.a}, ${next.b}).`,`return gcd(${next.a}, ${next.b})`,5,pairVars(next,index+1,[['r',operation.remainder,'Phần dư truyền thành b mới',true]]),currentScene(index+1,'recurse',{operation,callStack:stackAt(index+1),active:['r','a','b'],confirmed:['a'],phaseLabel:`PHÉP CHIA DƯ · ${pair.a} % ${pair.b} = ${operation.remainder}`,note:`Hai tham số của khung mới là a = ${next.a}, b = ${next.b}.`})));
    }
  });
  const basePair=gcdSequence[finalIndex];
  frames.push(configurableFrame(`Trả về ${basePair.a} từ nhánh cơ sở`,`b = 0 nên lệnh return a trả ${basePair.a} khỏi gcd(${basePair.a}, 0).`,`return ${basePair.a}`,3,pairVars(basePair,finalIndex,[['kết quả',result,'Giá trị rời khung cơ sở',true]]),currentScene(finalIndex,'base-return',{callStack:stackAt(finalIndex),active:['a'],confirmed:['b'],returnValue:result,phaseLabel:`NHÁNH CƠ SỞ · return a = ${result}`,note:`Giá trị ${result} bắt đầu quay ngược qua các lời gọi đang chờ.`})));
  for(let parent=finalIndex-1;parent>=0;parent--){
    const pair=gcdSequence[parent],child=gcdSequence[parent+1];
    frames.push(configurableFrame(`gcd(${pair.a}, ${pair.b}) nhận ${result}`,`Lời gọi gcd(${child.a}, ${child.b}) trả ${result}; biểu thức return gcd(...) chuyển nguyên giá trị đó về gcd(${pair.a}, ${pair.b}).`,`return gcd(${child.a}, ${child.b})`,5,pairVars(pair,parent,[['kết quả',result,'Giá trị nhận từ lời gọi con',true]]),currentScene(parent,'unwind',{callStack:stackAt(parent),active:['return'],confirmed:['a','b'],returnValue:result,phaseLabel:`TRẢ KẾT QUẢ · gcd(${pair.a}, ${pair.b}) ← ${result}`,note:`Khung gcd(${pair.a}, ${pair.b}) kết thúc và trả tiếp ${result}.`})));
  }
  frames.push(configurableFrame(`Gán result = ${result}`,`Lời gọi gcd(${firstA}, ${firstB}) đã trả ${result}; main lưu kết quả vào biến result.`,`result = gcd(${firstA}, ${firstB})`,8,[['result',result,'Kết quả nhận từ gcd',true],['ngăn xếp','rỗng','Các lời gọi đã trả xong',false]],currentScene(finalIndex,'main-result',{callStack:[],active:['result'],confirmed:['return'],result,phaseLabel:`MAIN NHẬN KẾT QUẢ · result = ${result}`})));
  frames.push(configurableFrame(`In gcd = ${result}`,`cout ghi ${result} ra màn hình sau khi toàn bộ lời gọi gcd đã trả về.`,`std::cout << result`,9,[['result',result,'Giá trị được in',false],['console',result,'Đầu ra',true]],currentScene(finalIndex,'output',{callStack:[],active:['output'],confirmed:['result'],result,phaseLabel:`KẾT QUẢ IN RA · ${result}`,done:true})));
  frames.push(configurableFrame('Kết thúc main','return 0 kết thúc chương trình sau khi đã in ước chung lớn nhất.','return 0',10,[['result',result,'Ước chung lớn nhất',false],['trạng thái','hoàn tất','main đã kết thúc',true]],currentScene(finalIndex,'exit',{callStack:[],active:['exit'],confirmed:['result'],result,phaseLabel:'KẾT THÚC CHƯƠNG TRÌNH',done:true})));
  return frames;
};

completionTraceFactories['prime-check']=values=>{
  const maxInput=1000000000,n=Math.max(0,Math.min(maxInput,Math.trunc(values[0]??17))),limit=Math.floor(Math.sqrt(n)),windowSize=5;
  const divisorWindow=center=>{
    const count=Math.min(windowSize,Math.max(0,limit-1));if(!count)return[];
    const start=Math.max(2,Math.min(limit-count+1,(center??limit)-Math.floor(count/2)));
    return Array.from({length:count},(_,index)=>start+index);
  };
  const frames=[configurableFrame('Nhận số n',`Chương trình nhận n = ${n}. Tiếp theo, biến prime được khởi tạo rồi vòng lặp mới bắt đầu.`,`n = ${n}`,3,[['n',n,'Số cần kiểm tra',true],['d','—','Chưa vào vòng lặp',false],['√n',limit,'Giới hạn trên',false],['đã thử',0,'Số ước đã thử',false],['prime','—','Chưa khởi tạo',false]],{n,limit,divisors:[],tested:[],testedCount:0,active:null,nextDivisor:null,phase:'input',prime:null})];
  const tested=[];let testedCount=0,factor=null,prime=null,d=2,condition=false;
  prime=n>=2;
  frames.push(configurableFrame('Khởi tạo biến prime',`Thực hiện prime = (n >= 2): ${n} ${prime?'≥':'<'} 2 nên prime = ${prime?'true':'false'}.`,`prime = ${prime?'true':'false'}`,4,[['n',n,'Số kiểm tra',false],['d','—','Chưa vào vòng lặp',false],['prime',prime?'true':'false','Giá trị vừa khởi tạo',true]],{n,limit,divisors:[],tested:[],testedCount,active:null,nextDivisor:null,phase:'initialize',prime}));
  const pushCondition=(label,previousD=null)=>{
    condition=d*d<=n;
    const center=condition?d:(testedCount?Math.max(2,Math.min(limit,previousD??d-1)):null);
    const divisorList=center===null?[]:divisorWindow(center);
    frames.push(configurableFrame(label,`${previousD===null?'Khởi tạo d = 2.':`Tăng d từ ${previousD} lên ${d}.`} Kiểm tra ${d} × ${d} = ${d*d} ${condition?'≤':'>'} ${n}; ${condition?'được vào thân vòng lặp.':'điều kiện sai nên thoát vòng lặp.'}`,`${d} × ${d} ${condition?'≤':'>'} ${n}`,5,[['n',n,'Số kiểm tra',false],['d',d,'Giá trị trong for',true],['d × d',d*d,`so với n = ${n}`,true],['đã thử',testedCount,`trong ${Math.max(0,limit-1)} ước`,false],['prime',prime?'true':'false','Biến trong chương trình',false]],{n,limit,conditionD:d,divisors:divisorList,tested:[...tested],testedCount,active:null,nextDivisor:condition?d:null,condition,phase:'condition',prime}));
  };
  pushCondition('Khởi tạo d và kiểm tra điều kiện');
  while(condition){
    const remainder=n%d,divisible=remainder===0;
    testedCount++;tested.push(d);if(tested.length>windowSize)tested.shift();
    if(divisible)factor=d;
    frames.push(configurableFrame(`Thử ước ${d}`,`${n} % ${d} = ${remainder}. ${divisible?'Dư 0 nên điều kiện if đúng; biến prime chưa đổi, sắp gán false.':'Dư khác 0 nên điều kiện if sai; prime vẫn giữ giá trị hiện tại.'}`,`${n} % ${d} = ${remainder}`,6,[['n',n,'Số đang xét',false],['d',d,'Ước đang thử',true],['d × d',d*d,`≤ ${n}`,true],['đã thử',testedCount,`trong ${Math.max(0,limit-1)} ước`,true],['prime',prime?'true':'false','Giá trị trước nhánh if',false]],{n,limit,divisors:divisorWindow(d),tested:[...tested],testedCount,active:d,nextDivisor:null,phase:'trial',hit:divisible,remainder,prime}));
    if(divisible){
      prime=false;
      frames.push(configurableFrame('Gán prime = false',`Vì ${n} chia hết cho ${d}, thân if gán prime = false; d là ước chứng minh n hợp số.`,`prime = false`,7,[['n',n,'Số đang xét',false],['d',d,'Ước tìm được',false],['n % d',0,'Chia hết',true],['prime','false','Vừa gán',true]],{n,limit,divisors:divisorWindow(d),tested:[...tested],testedCount,active:d,nextDivisor:null,phase:'assign',hit:true,remainder:0,factor:d,prime}));
      frames.push(configurableFrame('Dừng vòng lặp bằng break',`Lệnh break kết thúc vòng lặp ngay sau khi tìm thấy ước ${d}; các giá trị d lớn hơn không cần thử.`,`break · d = ${d}`,8,[['n',n,'Số đang kiểm tra',false],['d',d,'Ước gây dừng',true],['đã thử',testedCount,`trong ${Math.max(0,limit-1)} ước`,true],['prime','false','Đã xác định hợp số',true]],{n,limit,divisors:divisorWindow(d),tested:[...tested],testedCount,active:null,nextDivisor:null,phase:'break',hit:true,remainder:0,factor:d,prime}));
      break;
    }
    const previousD=d;d++;
    pushCondition('Tăng d và kiểm tra lại điều kiện',previousD);
  }
  const resultDivisor=factor??tested.at(-1)??null,resultRemainder=resultDivisor===null?null:n%resultDivisor;
  const resultDivisors=divisorWindow(resultDivisor??(tested.at(-1)??2));
  const conclusion=`prime = ${prime?'true':'false'}`;
  const explanation=n<2?`${n} nhỏ hơn 2 nên không phải số nguyên tố.`:factor?`${n} chia hết cho ${factor}; đã tìm thấy ước nên kết luận hợp số.`:`Đã thử đủ ${testedCount} ước tới ${limit}; không có số nào chia hết cho ${n}.`;
  const resultScene={n,limit,conditionD:factor===null?d:null,condition:factor===null?false:null,divisors:resultDivisors,tested:[...tested],testedCount,active:null,nextDivisor:null,resultDivisor,resultRemainder,factor,prime,phase:'done',done:true};
  const resultVars=[['n',n,'Số đã kiểm tra',false],['d',resultDivisor??'—','Ước cuối đã thử',resultDivisor!==null],['√n',limit,'Giới hạn d cần thử',limit>0],['đã thử',testedCount,`ước tới √n = ${limit}`,true],['prime',prime?'true':'false','Kết luận cuối',true]];
  frames.push(configurableFrame(prime?'Kết luận số nguyên tố':'Kết luận hợp số',explanation,conclusion,11,resultVars,resultScene));
  frames.push(configurableFrame('Kết thúc chương trình','Lệnh return 0 kết thúc main sau khi đã đưa kết quả ra màn hình.','return 0',12,resultVars,{...resultScene,phase:'exit',exit:true}));
  return frames;
};

completionTraceFactories['multiplication-table']=values=>{
  const rowCount=Math.max(1,Math.min(6,Math.trunc(values[0]??3))),colCount=Math.max(1,Math.min(6,Math.trunc(values[1]??4))),rows=Array.from({length:rowCount},()=>Array(colCount).fill(null)),frames=[];
  const add=(label,detail,summary,line,vars,active=null,done=false)=>frames.push(configurableFrame(label,detail,summary,line,vars,{rows:rows.map(row=>row.slice()),active,done}));
  add('Chuẩn bị tạo bảng','Hai vòng for sẽ đi qua '+rowCount+' hàng và '+colCount+' cột. Các ô được điền lần lượt từ trái sang phải rồi xuống hàng.','Bảng '+rowCount+' × '+colCount,3,[['row',1,'Hàng đầu tiên',true],['col',1,'Cột đầu tiên',true]]);
  for(let r=0;r<rowCount;r++){
    add('Bắt đầu hàng '+(r+1),'Vòng ngoài chọn row = '+(r+1)+'; vòng trong bắt đầu lại từ cột 1.','row = '+(r+1),3,[['row',r+1,'Vòng ngoài',true],['col',1,'Vòng trong',true]],[r,0]);
    for(let c=0;c<colCount;c++){
      const product=(r+1)*(c+1);
      add('Xét cột '+(c+1),'Giữ row = '+(r+1)+'; col = '+(c+1)+' chọn ô kế tiếp trong hàng.','row = '+(r+1)+', col = '+(c+1),4,[['row',r+1,'Hàng hiện tại',false],['col',c+1,'Cột đang xét',true]],[r,c]);
      rows[r][c]=product;
      add('In ô '+(r+1)+' × '+(c+1),'Lệnh cout ghi '+(r+1)+' × '+(c+1)+' = '+product+' vào đúng ô này. Các kết quả đã in vẫn được giữ lại.',(r+1)+' × '+(c+1)+' = '+product,5,[['row',r+1,'Hàng hiện tại',false],['col',c+1,'Cột hiện tại',false],['kết quả',product,'Ô vừa in',true]],[r,c]);
    }
    add('Xuống hàng '+(r+2),'Vòng trong đã đi hết '+colCount+' cột; cout << endl chuyển xuống hàng kế tiếp.','Kết thúc hàng '+(r+1),7,[['row',r+1,'Hàng vừa xong',true],['col',colCount,'Đã đi hết cột',true]]);
  }
  add('Hoàn thành bảng','Đã điền đủ '+(rowCount*colCount)+' ô. Vòng ngoài kết thúc sau hàng '+rowCount+'.','Bảng '+rowCount+' × '+colCount+' · xong',9,[['số ô',rowCount*colCount,'Hàng × cột',true],['trạng thái','xong','Đã in hết bảng',true]],null,true);
  return frames;
};

const loopPatternSpecs={
  'nested-loops':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>row,colLimit:'row',star:()=>true,condition:null,description:'Hàng r có r dấu sao.',final:'Tam giác vuông tăng dần'},
  'pattern-rectangle':{rows:n=>n,cols:n=>n+2,loopCols:(row,n)=>n+2,colLimit:'n + 2',star:()=>true,condition:null,description:'Mỗi hàng có cùng số cột; mọi ô đều in sao.',final:'Hình chữ nhật đặc'},
  'pattern-inverted-triangle':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>n-row+1,colLimit:'n - row + 1',star:()=>true,condition:null,description:'Sau mỗi hàng, vòng trong chạy ít hơn một lượt.',final:'Tam giác vuông giảm dần'},
  'pattern-pyramid':{rows:n=>n,cols:n=>2*n-1,loopCols:(row,n)=>2*n-1,colLimit:'2 * n - 1',star:(row,col,n)=>col>=n-row+1&&col<=n+row-1,condition:'col >= n - row + 1 && col <= n + row - 1',description:'Điều kiện chọn dải ô ở giữa; ngoài dải in khoảng trắng.',final:'Kim tự tháp căn giữa'},
  'pattern-diamond':{rows:n=>2*n-1,cols:n=>2*n-1,loopCols:(row,n)=>2*n-1,colLimit:'2 * n - 1',rowLimit:'2 * n - 1',star:(row,col,n)=>{const width=row<=n?row:2*n-row;return col>=n-width+1&&col<=n+width-1;},condition:'col >= n - width + 1 && col <= n + width - 1',widthLine:true,description:'width tăng tới hàng giữa rồi giảm; hai khoảng trắng giữ hình cân giữa.',final:'Hình thoi đối xứng'},
  'pattern-hollow-square':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>n,colLimit:'n',star:(row,col,n)=>row===1||row===n||col===1||col===n,condition:'row == 1 || row == n || col == 1 || col == n',description:'Điều kiện chỉ chọn bốn cạnh; các ô giữa in khoảng trắng.',final:'Hình vuông rỗng'},
  'pattern-x':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>n,colLimit:'n',star:(row,col,n)=>row===col||row+col===n+1,condition:'row == col || row + col == n + 1',description:'Một trong hai đường chéo quyết định ô được in sao.',final:'Hình chữ X'},
  'pattern-right-triangle':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>n,colLimit:'n',star:(row,col,n)=>col>=n-row+1,condition:'col >= n - row + 1',description:'Mỗi hàng có khoảng trắng phía trước; dấu sao được căn sát phải.',final:'Tam giác vuông căn phải'},
  'pattern-inverted-pyramid':{rows:n=>n,cols:n=>2*n-1,loopCols:(row,n)=>2*n-1,colLimit:'2 * n - 1',star:(row,col,n)=>col>=row&&col<=2*n-row,condition:'col >= row && col <= 2 * n - row',description:'Dải dấu sao thu hẹp dần từ hàng đầu xuống đỉnh dưới.',final:'Kim tự tháp ngược'},
  'pattern-hollow-pyramid':{rows:n=>n,cols:n=>2*n-1,loopCols:(row,n)=>2*n-1,colLimit:'2 * n - 1',star:(row,col,n)=>col===n-row+1||col===n+row-1||row===n,condition:'col == n - row + 1 || col == n + row - 1 || row == n',description:'Mỗi hàng chỉ in hai cạnh xiên; hàng cuối nối kín phần đáy.',final:'Kim tự tháp rỗng'},
  'pattern-hollow-diamond':{rows:n=>2*n-1,cols:n=>2*n-1,loopCols:(row,n)=>2*n-1,colLimit:'2 * n - 1',rowLimit:'2 * n - 1',star:(row,col,n)=>{const width=row<=n?row:2*n-row;return col===n-width+1||col===n+width-1;},condition:'col == n - width + 1 || col == n + width - 1',widthLine:true,description:'Hai cạnh chéo mở rộng rồi khép lại quanh hàng giữa.',final:'Hình thoi rỗng'},
  'pattern-butterfly':{rows:n=>2*n-1,cols:n=>2*n,loopCols:(row,n)=>2*n,colLimit:'2 * n',star:(row,col,n)=>{const width=row<=n?row:2*n-row;return col<=width||col>2*n-width;},condition:'col <= width || col > 2 * n - width',widthLine:true,rowLimit:'2 * n - 1',widthExpression:'2 * n - row',description:'Hai cánh mở dần tới hàng giữa rồi thu lại; khoảng trống ở giữa thay đổi theo hàng.',final:'Hình cánh bướm'},
  'pattern-checkerboard':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>n,colLimit:'n',star:(row,col)=>((row+col)%2===0),condition:'(row + col) % 2 == 0',outputSymbol:'#',emptyOutput:'.',emptyExpression:'"."',description:'Tính chẵn lẻ của row + col chọn luân phiên ô sáng và ô tối.',final:'Bàn cờ caro'},
  'pattern-floyd-triangle':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>row,colLimit:'row',star:()=>true,valueAt:(row,col,n,counter)=>counter,advanceValue:true,initializer:'int value = 1;',outputExpression:'value++ << " "',description:'Mỗi ô ghi số kế tiếp; số đếm không đặt lại khi sang hàng mới.',final:'Tam giác Floyd'},
  'pattern-number-triangle':{rows:n=>n,cols:n=>n,loopCols:(row,n)=>row,colLimit:'row',star:()=>true,valueAt:row=>row,outputExpression:'row << " "',description:'Vòng ngoài chọn số hàng; vòng trong in lại số hàng đó.',final:'Tam giác số lặp'}
};
function buildLoopPatternCode(id,n){
  const spec=loopPatternSpecs[id];if(!spec)return null;
  const lines=['#include <iostream>','using namespace std;','int main() {',`    int n = ${n};`];
  if(spec.initializer)lines.push(`    ${spec.initializer}`);
  const outerLine=lines.length;lines.push(`    for (int row = 1; row <= ${spec.rowLimit||'n'}; ++row) {`);
  let widthLine=null;if(spec.widthLine){widthLine=lines.length;lines.push(`        int width = row <= n ? row : ${spec.widthExpression||'2 * n - row'};`);}
  const loopLine=lines.length;lines.push(`        for (int col = 1; col <= ${spec.colLimit}; ++col) {`);
  let conditionLine=loopLine,starLine,spaceLine=null;
  const statement=expression=>`${spec.condition?'                ':'            '}cout << ${expression??'"*"'};`;
  if(spec.condition){conditionLine=lines.length;lines.push(`            if (${spec.condition}) {`);starLine=lines.length;lines.push(statement(spec.outputExpression??`"${spec.outputSymbol||'*'}"`));lines.push('            } else {');spaceLine=lines.length;lines.push(statement(spec.emptyExpression??'" "'));lines.push('            }');}
  else{starLine=lines.length;lines.push(statement(spec.outputExpression??'"*"'));}
  const innerCloseLine=lines.length;lines.push('        }');const newlineLine=lines.length;lines.push('        cout << endl;');const outerCloseLine=lines.length;lines.push('    }','    return 0;','}');
  return{lines,outerLine,widthLine,loopLine,conditionLine,starLine,spaceLine,newlineLine,outerCloseLine};
}
function buildLoopPatternTrace(id,values){
  const spec=loopPatternSpecs[id],config=configurableLessonInputs[id],raw=Math.trunc(values[0]??configurableLessonDefaults[id]?.[0]??4),n=Math.max(config.min,Math.min(config.max,raw));
  const rowCount=spec.rows(n),colCount=spec.cols(n),rows=Array.from({length:rowCount},()=>Array(colCount).fill(null)),frames=[],code=buildLoopPatternCode(id,n);let outputCounter=1;
  const snapshot=active=>({rows:rows.map(row=>[...row]),active,done:false});
  const add=(label,detail,summary,line,row=null,col=null,done=false)=>{
    const vars=[['row',row===null?'—':row,'Vòng ngoài',row!==null],['col',col===null?'—':col,'Vòng trong',col!==null],['hình',spec.final,'Dạng đang in',true]];
    if(spec.advanceValue)vars.push(['value',outputCounter,'Bộ đếm liên tục',true]);
    frames.push(configurableFrame(label,detail,summary,line,vars,{...snapshot(row===null?null:[row-1,col-1]),done}));
  };
  add('Chuẩn bị vẽ '+spec.final.toLocaleLowerCase('vi'),`n = ${n}; vòng ngoài tạo ${rowCount} hàng, các hàng có tối đa ${colCount} cột. ${spec.description}`,`n = ${n} · ${rowCount} hàng`,code.outerLine);
  for(let row=1;row<=rowCount;row++){
    const iterations=spec.loopCols(row,n);
    add('Bắt đầu hàng '+row,`row = ${row}; vòng trong sẽ đi qua ${iterations} ô rồi in xuống dòng.`,`row = ${row}`,code.outerLine,row,iterations?1:null);
    if(['pattern-diamond','pattern-hollow-diamond','pattern-butterfly'].includes(id)&&code.widthLine!==null){
      const width=row<=n?row:2*n-row,explanation=row<=n?`row = ${row} ≤ n, nên width = row = ${width}.`:`row = ${row} > n, nên width = 2 × ${n} − ${row} = ${width}.`;
      frames.push(configurableFrame('Tính độ rộng hàng '+row,explanation,code.lines[code.widthLine].trim(),code.widthLine,[['row',row,'Vòng ngoài',true],['width',width,'Độ rộng hàng',true],['col','—','Vòng trong chưa chạy',false],['hình',spec.final,'Dạng đang vẽ',true]],{rows:rows.map(current=>[...current]),active:null,done:false}));
    }
    for(let col=1;col<=iterations;col++){
      const printsMark=spec.condition?spec.star(row,col,n):true,output=printsMark?String(spec.valueAt?spec.valueAt(row,col,n,outputCounter):(spec.outputSymbol||'*')):String(spec.emptyOutput??' '),hasVisibleOutput=output.trim().length>0,outputLabel=hasVisibleOutput?`In ${output.trim()}`:'In khoảng trắng';
      const test=spec.condition?`${spec.condition} là ${printsMark?'đúng':'sai'}.`:spec.valueAt?(spec.advanceValue?`value = ${output.trim()} trước khi in; bộ đếm không đặt lại khi sang hàng mới.`:id==='pattern-number-triangle'?`Vòng ngoài giữ row = ${row}; mỗi lượt của vòng trong đều in lại số nguyên ${row}.`:`Vòng trong ghi giá trị ${output.trim()} vào vị trí kế tiếp.`):`Vòng trong còn chạy vì col = ${col} ≤ ${iterations}.`;
      const cellDetail=spec.advanceValue?`Ô (${row},${col}) sắp nhận ${output.trim()}; sau lệnh hậu tăng value++ thì value = ${outputCounter+1}.`:id==='pattern-number-triangle'?`Ô này sẽ nhận số nguyên row = ${row}; row giữ nguyên trong suốt hàng này.`:hasVisibleOutput?`Ô này sẽ in ký tự ${JSON.stringify(output)}.`:'Ô này in khoảng trắng để giữ vị trí.';
      add(spec.condition?'Xét điều kiện tại ô '+row+','+col:(spec.valueAt?'Ghi giá trị tại ô '+row+','+col:'Chọn ô '+row+','+col),`${test} ${cellDetail}`,hasVisibleOutput?`ô nhận ${output.trim()}`:'ô nhận khoảng trắng',code.conditionLine,row,col);
      rows[row-1][col-1]=output;if(printsMark&&spec.advanceValue)outputCounter++;
      const expression=printsMark?(spec.outputExpression||`"${spec.outputSymbol||'*'}"`):(spec.emptyExpression||'" "');
      const outputDetail=spec.advanceValue?`cout << value++ ghi ${output.trim()} vào hàng ${row}, cột ${col}; sau khi in, value tăng lên ${outputCounter} cho ô tiếp theo.`:id==='pattern-number-triangle'?`cout ghi số nguyên ${row} vào hàng ${row}, cột ${col}; row giữ nguyên nên các cột còn lại của hàng cũng in ${row}.`:hasVisibleOutput?`cout ghi ký tự ${JSON.stringify(output)} vào hàng ${row}, cột ${col}; ký tự đã in giữ nguyên vị trí.`:`cout ghi khoảng trắng vào hàng ${row}, cột ${col}; khoảng trắng giữ vị trí của hình.`;
      add(outputLabel,outputDetail,`cout << ${expression}`,printsMark?code.starLine:(code.spaceLine??code.starLine),row,col);
    }
    add('Xuống dòng sau hàng '+row,`Vòng trong đã hoàn thành ${iterations} lượt; cout << endl chuyển sang hàng kế tiếp.`,`Hết hàng ${row}`,code.newlineLine,row,iterations||null);
  }
  const printed=id==='pattern-number-triangle'?rows.map((row,index)=>row.slice(0,index+1).join(' ')).join(' / '):rows.map(row=>row.map(value=>value===null?' ':value).join('').trimEnd()).join(' / ');
  const completionLine=['nested-loops','pattern-rectangle','pattern-inverted-triangle','pattern-pyramid','pattern-diamond','pattern-hollow-square','pattern-x','pattern-right-triangle','pattern-inverted-pyramid','pattern-hollow-pyramid','pattern-hollow-diamond','pattern-butterfly','pattern-checkerboard','pattern-floyd-triangle','pattern-number-triangle'].includes(id)?code.outerCloseLine+1:code.outerCloseLine;
  const completionDetail=id==='pattern-checkerboard'?`Đã in đủ ${rowCount} hàng. Ô có row + col chẵn in #; ô có tổng lẻ in dấu chấm .`:id==='pattern-floyd-triangle'?`Đã in đủ ${rowCount} hàng và ${outputCounter-1} số liên tiếp từ 1 đến ${outputCounter-1}. value++ không đặt lại khi sang hàng; value hiện là ${outputCounter}.`:id==='pattern-number-triangle'?`Đã in đủ ${rowCount} hàng và ${rowCount*(rowCount+1)/2} số. Mỗi hàng row in số nguyên row đúng row lần; row đổi ở vòng ngoài, col quyết định số lượt in.`:`Đã in đủ ${rowCount} hàng. Vị trí của từng dấu sao được quyết định bởi giới hạn vòng lặp và điều kiện của bài.`;
  const completionVars=[['n',n,'Kích thước đầu vào',false],['số hàng',rowCount,'Hình đã hoàn tất',true],['dạng hình',spec.final,'Kết quả',true]];
  if(spec.advanceValue)completionVars.splice(1,0,['value',outputCounter,'value sau lần in cuối',true]);
  frames.push(configurableFrame('Hoàn thành '+spec.final.toLocaleLowerCase('vi'),completionDetail,printed,completionLine,completionVars,{rows:rows.map(row=>[...row]),active:null,done:true}));
  return frames;
}
Object.keys(loopPatternSpecs).forEach(id=>completionTraceFactories[id]=values=>buildLoopPatternTrace(id,values));
completionTraceFactories.matrix=values=>{
  const rowCount=Math.max(1,Math.min(5,Math.trunc(values[0]??2))),colCount=Math.max(1,Math.min(5,Math.trunc(values[1]??3))),matrix=Array.from({length:rowCount},(_,r)=>Array.from({length:colCount},(_,c)=>r*colCount+c+1));
  const frames=[],visited=[],outputRows=[],currentOutput=[];
  const snapshot=(phase,row=null,col=null,extra={})=>({matrix,phase,row,col,active:null,visited:visited.map(cell=>[...cell]),read:null,condition:null,readCount:visited.length,outputRows:outputRows.map(line=>[...line]),currentOutput:[...currentOutput],...extra});
  const add=(label,detail,summary,line,vars,phase,row=null,col=null,extra={})=>frames.push(configurableFrame(label,detail,summary,line,vars,snapshot(phase,row,col,extra)));
  add('Khởi tạo ma trận',`Nạp ma trận ${rowCount} × ${colCount}. Chưa chạy vòng lặp nên row và col chưa có giá trị.`,`Ma trận ${rowCount} × ${colCount}`,3,[['số hàng',rowCount,'Kích thước đã nạp',false],['số cột',colCount,'Kích thước đã nạp',false],['số ô',rowCount*colCount,'Cần đọc',false]],'initialize');
  for(let row=0;row<rowCount;row++){
    const rowCondition=`${row} < ${rowCount}`;
    add(row===0?'Khởi tạo row và kiểm tra điều kiện':`Kiểm tra row = ${row}`,row===0?`for khởi tạo row = 0; kiểm tra ${rowCondition} nên được vào thân vòng ngoài.`:`Sau ++row, kiểm tra ${rowCondition}; vòng ngoài chọn hàng ${row}.`,`row = ${row} < ${rowCount}`,4,[['row',row,'Vòng ngoài',true],['row < số hàng',rowCondition+' · đúng','Điều kiện for',true],['đã đọc',visited.length,'Số ô đã in',false]],'outer-condition',row,null,{condition:true});
    add(`Khởi tạo col = 0`,`Vòng trong đặt col = 0 và kiểm tra 0 < ${colCount}; bắt đầu từ ô đầu hàng ${row}.`,`col = 0 < ${colCount}`,5,[['row',row,'Giữ hàng hiện tại',false],['col',0,'Khởi tạo vòng trong',true],['col < số cột',`0 < ${colCount} · đúng`,'Điều kiện for',true]],'inner-init',row,0,{condition:true,active:[row,0]});
    for(let col=0;col<colCount;col++){
      const value=matrix[row][col];currentOutput.push(value);
      add(`In a[${row}][${col}]`,`cout đọc a[${row}][${col}] = ${value}, ghi giá trị này vào dòng đầu ra hiện tại.`,`cout << ${value}`,6,[['row',row,'Hàng hiện tại',false],['col',col,'Cột hiện tại',true],['a[row][col]',value,'Giá trị vừa in',true],['đã đọc',visited.length+1,`trong ${rowCount*colCount} ô`,false]],'read',row,col,{active:[row,col],read:[row,col],readCount:visited.length+1});
      visited.push([row,col]);
      const nextCol=col+1;
      add(`Tăng col lên ${nextCol}`,`Thực hiện ++col sau khi in a[${row}][${col}]. Bước kế tiếp sẽ kiểm tra col < ${colCount}.`,`++col → ${nextCol}`,5,[['row',row,'Giữ hàng hiện tại',false],['col',nextCol,'Sau phép tăng ++col',true],['đã đọc',visited.length,`trong ${rowCount*colCount} ô`,false]],'inner-increment',row,nextCol);
      const colContinues=nextCol<colCount;
      add(`Kiểm tra col < ${colCount}`,`col = ${nextCol}; ${nextCol} < ${colCount} là ${colContinues?'đúng nên đọc ô kế tiếp':'sai nên thoát vòng trong'}.`,`${nextCol} < ${colCount} → ${colContinues?'đúng':'sai'}`,5,[['row',row,'Vòng ngoài',false],['col',nextCol,'Vòng trong',true],['col < số cột',`${nextCol} < ${colCount} · ${colContinues?'đúng':'sai'}`,'Điều kiện for',true],['đã đọc',visited.length,`trong ${rowCount*colCount} ô`,false]],'inner-condition',row,nextCol,{condition:colContinues,active:colContinues?[row,nextCol]:null});
    }
    outputRows.push([...currentOutput]);currentOutput.length=0;
    add(`Xuống dòng sau hàng ${row}`,`Vòng trong đã hết cột; cout << '\\n' kết thúc dòng ${row+1} của kết quả.`,`cout << '\\n'`,8,[['row',row,'Hàng vừa in',false],['đầu ra',outputRows.at(-1).join(' '),'Dòng vừa hoàn tất',true],['đã đọc',visited.length,`trong ${rowCount*colCount} ô`,false]],'newline',row,null);
    const nextRow=row+1;
    add(`Tăng row lên ${nextRow}`,`Thực hiện ++row sau khi in xong hàng ${row}. Giá trị vòng ngoài chuyển thành ${nextRow}.`,`++row → ${nextRow}`,4,[['row',nextRow,'Sau phép tăng ++row',true],['đã đọc',visited.length,`trong ${rowCount*colCount} ô`,false]],'outer-increment',nextRow,null);
  }
  add('Điều kiện row sai',`row = ${rowCount}; ${rowCount} < ${rowCount} là sai nên vòng ngoài kết thúc.`,`row < ${rowCount} → sai`,4,[['row',rowCount,'Giá trị làm dừng vòng ngoài',true],['đã đọc',visited.length,`trong ${rowCount*colCount} ô`,false]],'outer-condition',rowCount,null,{condition:false});
  add('Kết thúc chương trình','return 0 kết thúc main sau khi đã in đủ các hàng của ma trận.','return 0',10,[['đã đọc',visited.length,'Toàn bộ ma trận',true],['dòng kết quả',outputRows.length,'Đã xuống dòng đủ',true]],'exit',null,null,{done:true});
  return frames;
};

function getConfigurableLessonCode(id,values){
  const [a=0,b=0]=values;
  const descending=sortDirectionFor(id)==='desc',selectionIndex=descending?'maxIndex':'minIndex';
  if(id==='complexity-basics')return buildComplexityCode(a||8);
  if(id==='bubble')return ['#include <iostream>','#include <utility>','#include <vector>','using namespace std;','int main() {',`    vector<int> a = {${values.join(', ')}};`,'    const int n = a.size();','    int i = 0;','    for (; i < n - 1; ++i) {','        int j = 0;','        for (; j < n - i - 1; ++j) {',`            if (a[j] ${descending?'<':'>'} a[j + 1]) {`,'                swap(a[j], a[j + 1]);','            }','        }','    }',"    for (int value : a) cout << value << ' ';","    cout << '\\n';",'    return 0;','}'];
  if(id==='selection')return ['#include <iostream>','#include <utility>','using namespace std;','int main() {',`    int a[] = {${values.join(', ')}};`,`    const int n = ${values.length};`,'    for (int i = 0; i < n - 1; ++i) {',`        int ${selectionIndex} = i;`,'        for (int j=i+1; j<n; ++j) {',`            if (a[j] ${descending?'>':'<'} a[${selectionIndex}]) {`,`                ${selectionIndex} = j;`,'            }','        }',`        if (${selectionIndex} != i) {`,`            swap(a[i], a[${selectionIndex}]);`,'        }','    }','    for (int value : a) {','        cout << value << \' \';','    }',"    cout << '\\n';",'    return 0;','}'];
  if(id==='hanoi'){
    const n=Math.max(1,Math.min(8,Math.trunc(a||3)));
    return ['#include <iostream>','using namespace std;','void hanoi(int n, char from, char spare, char to) {','    if (n == 1) {','        cout << "Move disk " << n << ": " << from << " -> " << to << endl;','        return;','    }','    hanoi(n - 1, from, to, spare);','    cout << "Move disk " << n << ": " << from << " -> " << to << endl;','    hanoi(n - 1, spare, from, to);','    return;','}','int main() {',`    int n = ${n};`,"    hanoi(n, 'A', 'B', 'C');",'    return 0;','}'];
  }
  if(id==='break-continue')return ['#include <iostream>','using namespace std;','int main() {',`    int a[] = {${values.join(', ')}};`,'    int sum = 0;','    for (int x : a) {','        if (x == 7) {','            break;','        }','        if (x % 2 != 0) {','            continue;','        }','        sum += x;','    }','    cout << sum;','    return 0;','}'];
  if(id==='function-parameters')return ['#include <iostream>','using namespace std;','int square(int x) {','    return x * x;','}','int main() {',`    int argument = ${a};`,'    int answer = square(argument);','    cout << answer;','    return 0;','}'];
  if(id==='operators')return ['#include <iomanip>','#include <iostream>','using namespace std;','int main() {',`    int a = ${a}, b = ${b};`,'    int sum = a + b;','    int quotient = a / b;','    int remainder = a % b;','    double ratio = static_cast<double>(a) / b;','    cout << sum << ", " << quotient << ", " << remainder << ", "','         << fixed << setprecision(2) << ratio << \'\\n\';','    return 0;','}'];
  if(id==='coin-change'){
    const amount=values[0]??6,coins=values.slice(1);
    return ['#include <algorithm>','#include <iostream>','#include <vector>','using namespace std;','int main() {',`    vector<int> coins = {${coins.join(', ')}};`,'    const int coinCount = static_cast<int>(coins.size());',`    const int amount = ${amount};`,'    const int INF = amount + 1;','    vector<int> dp(amount + 1, INF);','    vector<int> usedBy(amount + 1, -1);','    dp[0] = 0;','    for (int x = 1; x <= amount; ++x) {','        for (int j = 0; j < coinCount; ++j) {','            const int coin = coins[j];','            if (x >= coin && dp[x - coin] != INF) {','                const int candidate = dp[x - coin] + 1;','                if (candidate < dp[x]) {','                    dp[x] = candidate;','                    usedBy[x] = coin;','                }','            }','        }','    }','    if (dp[amount] == INF) {','        cout << -1 << \'\\n\';','    } else {','        vector<int> chosen;','        for (int x = amount; x > 0; x -= usedBy[x]) {','            chosen.push_back(usedBy[x]);','        }','        reverse(chosen.begin(), chosen.end());','        cout << dp[amount] << \'\\n\';','        const int chosenCount = static_cast<int>(chosen.size());','        for (int k = 0; k < chosenCount; ++k) {','            cout << chosen[k] << \' \';','        }','        cout << \'\\n\';','    }','    return 0;','}'];
  }
  if(id==='lis')return ['#include <algorithm>','#include <iostream>','#include <vector>','using namespace std;','int main() {',`    vector<int> a = {${values.join(', ')}};`,'    const int n = static_cast<int>(a.size());','    vector<int> dp(n, 1);','    vector<int> prev(n, -1);','    for (int i = 0; i < n; ++i) {','        for (int j = 0; j < i; ++j) {','            if (a[j] < a[i]) {','                const int candidate = dp[j] + 1;','                if (candidate > dp[i]) {','                    dp[i] = candidate;','                    prev[i] = j;','                }','            }','        }','    }','    int best = 0;','    for (int k = 1; k < n; ++k) {','        if (dp[k] > dp[best]) {','            best = k;','        }','    }','    vector<int> sequence;','    for (int at = best; at != -1; at = prev[at]) {','        sequence.push_back(a[at]);','    }','    reverse(sequence.begin(), sequence.end());','    cout << "LIS length = " << sequence.size() << \'\\n\';','    cout << "Sequence: ";','    for (int value : sequence) {','        cout << value << \' \';','    }','    cout << \'\\n\';','    return 0;','}'];
  if(id==='lcs'){
    const [first,second]=stringPairInput.lcs||['ABCD','ACD'];
    return ['#include <algorithm>','#include <iostream>','#include <string>','#include <vector>','using namespace std;','int main() {',`    string a = "${first}";`,`    string b = "${second}";`,'    const int m = static_cast<int>(a.size());','    const int n = static_cast<int>(b.size());','    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));','    for (int i = 1; i <= m; ++i) {','        for (int j = 1; j <= n; ++j) {','            if (a[i - 1] == b[j - 1]) {','                dp[i][j] = dp[i - 1][j - 1] + 1;','            } else {','                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);','            }','        }','    }','    int i = m;','    int j = n;','    string reversedLcs;','    while (i > 0 && j > 0) {','        if (a[i - 1] == b[j - 1]) {','            reversedLcs.push_back(a[i - 1]);','            --i; --j;','        } else if (dp[i - 1][j] >= dp[i][j - 1]) {','            --i;','        } else {','            --j;','        }','    }','    reverse(reversedLcs.begin(), reversedLcs.end());','    cout << "LCS length = " << dp[m][n] << \'\\n\';','    cout << "LCS = " << reversedLcs << \'\\n\';','    return 0;','}'];
  }
  if(id==='queens')return [`const int n = ${a};`,'vector<int> board(n, -1);','bool safe(int row, int col);','bool solve(int row) {','    if (row == n) return true;','    for (int col = 0; col < n; ++col)','        if (safe(row, col)) {','            board[row] = col;','            if (solve(row + 1)) return true;','            board[row] = -1;','        }','    return false;','}'];
  if(id==='pointer')return [`int x = ${a}, y = ${b};`,'int* p = nullptr;','p = &x;','*p = x + 3;','p = &y;'];
  if(id==='find-number-max')return ['#include <iostream>','using namespace std;','int main() {',`    int a[] = {${values.join(', ')}};`,'    const int n = sizeof(a) / sizeof(a[0]);','    int best = a[0];','    for (int i = 1; i < n; ++i) {','        if (a[i] > best) {','            best = a[i];','        }','    }','    cout << "Max = " << best << \'\\n\';','    return 0;','}'];
  if(id==='merge-sort')return [`int a[] = {${values.join(', ')}};`,'if (left == right) return;','mergeSort(a, left, mid);','mergeSort(a, mid + 1, right);','merge(a, left, mid, right);'];
  if(id==='quick-sort')return [`int a[] = {${values.join(', ')}};`,'int p = partition(a, left, right);','quickSort(a, left, p - 1);','quickSort(a, p + 1, right);'];
  if(id==='heap-priority')return [`priority_queue<int> pq;`,`int values[] = {${values.join(', ')}};`,'for (int x : values) pq.push(x);','int topValue = pq.top();','pq.pop();'];
  if(id==='pointer-deref')return [`int score = ${a};`,'int* p = &score;','cout << *p;','*p += 8;'];
  if(id==='reference-function')return ['void addOne(int& value) {','    ++value;','}',`int score = ${a};`,'addOne(score);'];
  if(id==='pointer-swap')return ['void swap(int* a, int* b) {','    int temp = *a;','    *a = *b;','    *b = temp;','}',`int x = ${a}, y = ${b};`,'swap(&x, &y);'];
  if(id==='queue')return [`int a[] = {${values.join(', ')}};`,'queue<int> q;','for (int x : a) {','    q.push(x);','}','while (!q.empty()) {','    int first = q.front();','    q.pop();','}'];
  if(id==='linkedlist'){
    const initial=values.length>1?values.slice(0,-1):values,added=values.length>1?values.at(-1):(values[0]??0)+1;
    return [`int initial[] = {${initial.join(', ')}};`,'int n = sizeof(initial) / sizeof(initial[0]);','vector<unique_ptr<Node>> storage;','storage.reserve(n + 1);','storage.push_back(make_unique<Node>(initial[0]));','Node* head = storage.back().get();','Node* cursor = head;','for (int i = 1; i < n; ++i) {','    storage.push_back(make_unique<Node>(initial[i]));','    cursor->next = storage.back().get();','    cursor = cursor->next;','}','storage.push_back(make_unique<Node>('+added+'));','Node* added = storage.back().get();','added->next = head->next;','head->next = added;','Node* current = head;'];
  }
  if(id==='knapsack'||id==='knapsack-classic'){const capacity=values[0],items=[];for(let i=1;i+1<values.length;i+=2)items.push(`{${values[i]}, ${values[i+1]}}`);return ['#include <algorithm>','#include <iostream>','#include <vector>','using namespace std;','struct Item { int weight, value; };',`Item items[] = {${items.join(', ')}};`,`int capacity = ${capacity};`,'vector<int> dp(capacity + 1, 0);','int main() {','    for (const Item& item : items) {','        for (int c = capacity; c >= item.weight; --c) {','            int candidate = dp[c - item.weight] + item.value;','            dp[c] = max(dp[c], candidate);','        }','    }','    cout << dp[capacity] << \'\\n\';','    return 0;','}'];}
  if(id==='linear-search')return [`int a[] = {${values.slice(0,-1).join(', ')}};`,`int target = ${values.at(-1)};`,'int n = sizeof(a) / sizeof(a[0]); int index = -1;','for (int i = 0; i < n; ++i)','    if (a[i] == target) { index = i; break; }','cout << index;'];
  if(id==='frequency')return [`int a[] = {${values.slice(0,-1).join(', ')}};`,`int target = ${values.at(-1)};`,'int count = 0;','int n = sizeof(a) / sizeof(a[0]);','for (int i = 0; i < n; ++i) {','    if (a[i] == target) {','        ++count;','    }','}','cout << count;'];
  if(id==='binary')return [`int a[] = {${values.slice(0,-1).join(', ')}};`,'int n = sizeof(a) / sizeof(a[0]);',`int target = ${values.at(-1)};`,'int left = 0, right = n - 1, result = -1;','while (left <= right) {','    int mid = left + (right-left)/2;','    if (a[mid] == target) { result = mid; break; }','    if (a[mid] < target) left = mid + 1;','    else right = mid - 1;','}','cout << result;'];
  if(id==='two-sum')return [
    `int a[] = {${values.slice(0,-1).join(', ')}};`,
    'int n = sizeof(a) / sizeof(a[0]);',
    `int target = ${values.at(-1)};`,
    'int left = 0;',
    'int right = n - 1;',
    'pair<int, int> result{-1, -1};',
    'while (left < right) {',
    '    int sum = a[left] + a[right];',
    '    if (sum == target) {',
    '        result = {left, right};',
    '        break;',
    '    }',
    '    if (sum < target) {',
    '        ++left;',
    '    } else {',
    '        --right;',
    '    }',
    '}',
    'if (result.first == -1) {',
    '    cout << "Not found\\n";',
    '} else {',
    '    cout << "Indices: (" << result.first << ", " << result.second << ")\\n";',
    '    cout << "Values: (" << a[result.first] << ", " << a[result.second] << ")\\n";',
    '}'
  ];
  if(id==='fibonacci')return ['#include <iostream>','using namespace std;','long long fib(int n) {','    if (n <= 1) {','        return n;','    }','    long long left = fib(n - 1);','    long long right = fib(n - 2);','    return left + right;','}','int main() {',`    int input = ${a};`,`    cout << fib(input) << '\\n';`,'    return 0;','}'];
  if(id==='gcd-euclid')return ['#include <iostream>','int gcd(int a, int b) {','    if (b == 0) {','        return a;','    }','    return gcd(b, a % b);','}','int main() {',`    int result = gcd(${a}, ${b});`,'    std::cout << result << \'\\n\';','    return 0;','}'];
  if(id==='prime-check')return ['#include <iostream>','using namespace std;','int main() {',`    int n = ${a};`,'    bool prime = n >= 2;','    for (int d = 2; d * d <= n; ++d) {','        if (n % d == 0) {','            prime = false;','            break;','        }','    }','    cout << (prime ? "La so nguyen to" : "Hop so");','    return 0;','}'];
  if(id==='sum-n')return ['#include <iostream>','using namespace std;','int main() {',`    int n = ${a};`,'    int sum = 0;','    for (int i = 1; i <= n; ++i) {','        sum += i;','    }','    cout << sum;','    return 0;','}'];
  if(id==='multiplication-table')return ['#include <iostream>','using namespace std;','int main() {',`    for (int row = 1; row <= ${a}; ++row) {`,`        for (int col = 1; col <= ${b}; ++col) {`,'            cout << row * col << " ";','        }','        cout << endl;','    }','    return 0;','}'];
  if(loopPatternSpecs[id])return buildLoopPatternCode(id,a).lines;
  if(id==='matrix'){let value=1;const rows=Array.from({length:a},()=>Array.from({length:b},()=>value++));return ['#include <iostream>','using namespace std;','int main() {',`    int a[${a}][${b}] = { ${rows.map(row=>`{${row.join(', ')}}`).join(', ')} };`,`    for (int row = 0; row < ${a}; ++row) {`,`        for (int col = 0; col < ${b}; ++col) {`,'            cout << (col == 0 ? "" : " ") << a[row][col];','        }',"        cout << '\\n';",'    }','    return 0;','}'];}
  return null;
}
