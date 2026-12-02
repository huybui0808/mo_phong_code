/* New, step-by-step lesson traces. Each scene is tied to the code operation it teaches. */
const expandedTraceFactories={};

function registerFlow(id,title,chapter,summary,code,steps,level='CƠ BẢN'){
  const lesson={title,category:chapterData.find(x=>x.id===chapter)?.title.toLocaleUpperCase('vi')||'CODE CƠ BẢN',summary,caption:'Dữ liệu → thao tác → kết quả',kind:'valueFlow',level,chapter,code,steps};
  extraLessonDetails[id]=lesson;lessonDetails[id]=lesson;
}
function flowFrame(label,detail,summary,line,slots,expression,result,focus){
  return [label,detail,summary,line,[['bước',label,'Thao tác hiện tại',true],['biểu thức',expression||'—','Lệnh đang chạy',!!expression],['kết quả',result??'đang xử lý','Giá trị sau thao tác',result!==undefined&&result!==null]],{slots,expression,result,focus}];
}

registerFlow('variables','Biến và kiểu dữ liệu','base','Tạo biến có kiểu rõ ràng, lưu giá trị vào ô nhớ và cập nhật đúng biến.',
  ['int age = 16;','double height = 1.62;','char grade = \'A\';','bool passed = true;'],[
    flowFrame('Khai báo age','int dành một ô nhớ số nguyên và gán giá trị 16.','age = 16',0,[['age','16','int · số nguyên','active'],['height','—','double · số thực'],['grade','—','char · ký tự'],['passed','—','bool · đúng/sai']],'int age = 16',null,'age'),
    flowFrame('Lưu height','double giữ được phần thập phân 1.62 trong ô nhớ height.','height = 1.62',1,[['age','16','int · số nguyên','done'],['height','1.62','double · số thực','active'],['grade','—','char · ký tự'],['passed','—','bool · đúng/sai']],'height = 1.62',null,'height'),
    flowFrame('Lưu grade','char lưu một ký tự duy nhất, ở đây là chữ A.','grade = A',2,[['age','16','int · số nguyên','done'],['height','1.62','double · số thực','done'],['grade','A','char · ký tự','active'],['passed','—','bool · đúng/sai']],'grade = \'A\'',null,'grade'),
    flowFrame('Lưu trạng thái passed','bool chỉ nhận true hoặc false. Giá trị hiện tại là true.','passed = true',3,[['age','16','int · số nguyên','done'],['height','1.62','double · số thực','done'],['grade','A','char · ký tự','done'],['passed','true','bool · đúng/sai','active']],'passed = true','4 biến đã có giá trị','passed')
  ]);

registerFlow('io','Nhập xuất với cin / cout','base','cin đưa dữ liệu vào biến; cout đọc biến và in kết quả ra màn hình.',
  ['int age;','cin >> age;','cout << "Tuổi: " << age;'],[
    flowFrame('Chờ dữ liệu','Biến age đã được khai báo nhưng chưa nhận dữ liệu.','age chưa có giá trị',0,[['stdin','16','Người dùng nhập'],['age','chưa gán','Ô nhớ int','active'],['stdout','trống','Màn hình kết quả']],'int age;',null,'age'),
    flowFrame('Đọc bằng cin','Toán tử >> lấy số 16 từ stdin và ghi vào biến age.','cin >> age',1,[['stdin','đã đọc 16','Dữ liệu đầu vào','done'],['age','16','Ô nhớ int','active'],['stdout','trống','Chưa in']],'cin >> age',null,'age'),
    flowFrame('In bằng cout','cout đọc age rồi gửi chuỗi “Tuổi: 16” ra stdout.','Tuổi: 16',2,[['stdin','16','Đã đọc','done'],['age','16','Giữ nguyên','done'],['stdout','Tuổi: 16','Kết quả được in','active']],'cout << age','Tuổi: 16','stdout')
  ]);

registerFlow('operators','Toán tử số học','base','Toán tử nhận hai giá trị, tính kết quả rồi lưu vào biến mới.',
  ['int a = 17, b = 5;','int sum = a + b;','int rem = a % b;','double ratio = 17.0 / 5;'],[
    flowFrame('Đọc hai số','a và b đang ở hai ô riêng; chưa có phép tính nào chạy.','a = 17, b = 5',0,[['a','17','Số thứ nhất','active'],['b','5','Số thứ hai','active'],['sum','—','Chưa tính'],['rem','—','Chưa tính']],'17 và 5',null,'a'),
    flowFrame('Cộng hai số','17 + 5 bằng 22; kết quả được lưu ở sum.','sum = 22',1,[['a','17','Giữ nguyên','done'],['b','5','Giữ nguyên','done'],['17 + 5','22','Phép cộng','active'],['sum','22','Giá trị mới','done']],'a + b','22','sum'),
    flowFrame('Lấy phần dư','17 chia 5 được 3 dư 2; toán tử % lấy phần dư 2.','rem = 2',2,[['17','17','Số bị chia'],['5','5','Số chia'],['17 % 5','2','Phần dư','active'],['rem','2','Giá trị mới','done']],'a % b','2','rem'),
    flowFrame('Chia số thực','17.0 khiến phép chia giữ phần thập phân, kết quả là 3.4.','ratio = 3.4',3,[['17.0','17.0','double'],['5','5','int được đổi kiểu'],['17.0 / 5','3.4','Phép chia','active'],['ratio','3.4','Giá trị mới','done']],'17.0 / 5','3.4','ratio')
  ]);

expandedTraceFactories.operators=values=>{
  const [a=17,b=5]=values,sum=a+b,quotient=Math.trunc(a/b),remainder=a%b,ratio=(a/b).toFixed(2);
  const frames=[
    flowFrame('Đọc hai số',`Hai ô đầu vào giữ a = ${a} và b = ${b}. Chưa có kết quả phép tính nào được ghi.`,`a = ${a}, b = ${b}`,4,[['a',a,'Số thứ nhất','active'],['b',b,'Số thứ hai','active'],['sum','—','Chưa tính'],['quotient','—','Chưa chia nguyên'],['remainder','—','Chưa lấy phần dư'],['ratio','—','Chưa chia thực']],`a = ${a}, b = ${b}`,null,'a'),
    flowFrame('Cộng hai số',`${a} + ${b} = ${sum}; phép cộng tạo một giá trị mới trong biến sum.`,`sum = ${sum}`,5,[['a',a,'Giữ nguyên','done'],['b',b,'Giữ nguyên','done'],[`${a} + ${b}`,sum,'Phép cộng','active'],['sum',sum,'Kết quả đã lưu','done']],'a + b',String(sum),'sum'),
    flowFrame('Chia nguyên',`Với hai số nguyên, C++ bỏ phần thập phân bằng cách tiến về 0: ${a} / ${b} = ${quotient}.`,`quotient = ${quotient}`,6,[['a',a,'Số bị chia','done'],['b',b,'Số chia','done'],[`${a} / ${b}`,quotient,'Chia nguyên · bỏ phần lẻ','active'],['quotient',quotient,'Kết quả int','done']],'a / b',String(quotient),'quotient'),
    flowFrame('Lấy phần dư',`${a} = ${quotient} × ${b} + ${remainder}; vì vậy a % b = ${remainder}. Trong C++, phần dư mang dấu của số bị chia a.`,`remainder = ${remainder}`,7,[['a',a,'Số bị chia','done'],['b',b,'Số chia','done'],[`${a} % ${b}`,remainder,'Phần dư','active'],['remainder',remainder,'Kết quả int','done']],'a % b',String(remainder),'remainder'),
    flowFrame('Chia thực',`Đổi a sang double trước khi chia để giữ phần lẻ: ${a} / ${b} ≈ ${ratio}.`,`ratio = ${ratio}`,8,[['a',a,'Đổi sang double','done'],['b',b,'Mẫu số · khác 0','done'],[`double(${a}) / ${b}`,ratio,'Chia thực','active'],['ratio',ratio,'Kết quả double','done']],'static_cast<double>(a) / b',ratio,'ratio'),
    flowFrame('In các kết quả',`Chương trình in lần lượt tổng, thương nguyên, phần dư và thương thực: ${sum}, ${quotient}, ${remainder}, ${ratio}.`,`stdout = ${sum}, ${quotient}, ${remainder}, ${ratio}`,9,[['sum',sum,'Tổng','done'],['quotient',quotient,'Thương nguyên','done'],['remainder',remainder,'Phần dư','done'],['ratio',ratio,'Thương thực','done'],['stdout',`${sum}, ${quotient}, ${remainder}, ${ratio}`,'Dòng kết quả','active']],'cout << sum << quotient << remainder << ratio',`${sum}, ${quotient}, ${remainder}, ${ratio}`,'stdout')
  ];
  return frames.map(([label,detail,summary,line,vars,scene])=>({label,detail,summary,line,vars,scene}));
};

registerFlow('casts','Ép kiểu và hằng số','base','Phép ép kiểu đổi cách biểu diễn giá trị; const khóa biến sau khi khởi tạo.',
  ['int whole = 7 / 2;','double exact = 7.0 / 2;','const double pi = 3.14159;'],[
    flowFrame('Chia số nguyên','Cả hai toán hạng là int nên phần thập phân bị bỏ: 7 / 2 bằng 3.','whole = 3',0,[['7','7','int'],['2','2','int'],['7 / 2','3','Chia nguyên','active'],['whole','3','int']],'7 / 2','3','whole'),
    flowFrame('Giữ phần thập phân','7.0 là double; phép chia cho kết quả 3.5.','exact = 3.5',1,[['7.0','7.0','double'],['2','2.0','được nâng kiểu'],['7.0 / 2','3.5','Chia thực','active'],['exact','3.5','double']],'7.0 / 2','3.5','exact'),
    flowFrame('Tạo hằng số pi','const cho phép đọc pi nhưng không cho gán giá trị mới sau đó.','pi = 3.14159',2,[['whole','3','int'],['exact','3.5','double'],['pi','3.14159','const double','active']],'const double pi','3.14159','pi')
  ]);

registerFlow('precedence','Biểu thức và thứ tự ưu tiên','base','Dấu ngoặc và thứ tự ưu tiên quyết định biểu thức được tính theo từng cụm nào.',
  ['int a = 2, b = 3, c = 4;','int x = a + b * c;','int y = (a + b) * c;'],[
    flowFrame('Đọc biểu thức','Phép nhân có ưu tiên cao hơn phép cộng.','2 + 3 × 4',0,[['a','2','Toán hạng'],['b','3','Toán hạng'],['c','4','Toán hạng'],['x','—','Chưa tính']],'a + b * c',null,'b'),
    flowFrame('Tính phép nhân trước','3 × 4 được tính trước và tạo giá trị trung gian 12.','3 × 4 = 12',1,[['3 × 4','12','Cụm được tính trước','active'],['2 + 12','chờ','Phép cộng chờ'],['x','—','Chưa gán']],'b * c','12','b'),
    flowFrame('Cộng phần còn lại','Cộng 2 + 12 và lưu x = 14.','x = 14',1,[['2 + 12','14','Phép cộng cuối','active'],['x','14','Kết quả','done']],'a + (b * c)','14','x'),
    flowFrame('Dấu ngoặc đổi thứ tự','Trong y, ngoặc buộc tính 2 + 3 trước; sau đó nhân 5 × 4.','y = 20',2,[['2 + 3','5','Trong ngoặc','done'],['5 × 4','20','Phép nhân sau','active'],['y','20','Kết quả','done']],'(a + b) * c','20','y')
  ]);

registerFlow('scope','Phạm vi biến','base','Biến cục bộ chỉ sống trong khối khai báo; biến ngoài khối giữ giá trị riêng.',
  ['int score = 60;','if (true) {','    int score = 90;','    cout << score;','}','cout << score;'],[
    flowFrame('Tạo score bên ngoài','Biến ngoài khối được tạo với giá trị 60.','score ngoài = 60',0,[['KHỐI NGOÀI','score = 60','còn hiệu lực','active'],['KHỐI if','chưa vào','chưa tạo biến'],['đang thấy','score ngoài','phạm vi hiện tại']],'int score = 60',null,'outer'),
    flowFrame('Đi vào khối if','Mở phạm vi lồng bên trong; biến score mới chưa được khai báo.','vào khối if',1,[['KHỐI NGOÀI','score = 60','vẫn còn hiệu lực','done'],['KHỐI if','đang mở','phạm vi mới','active'],['đang thấy','score ngoài','chưa che khuất']],'if (true)',null,'inner'),
    flowFrame('Tạo score cục bộ','Biến score = 90 che khuất score ngoài chỉ bên trong khối if.','score trong = 90',2,[['KHỐI NGOÀI','score = 60','giữ nguyên'],['KHỐI if','score = 90','biến cục bộ','active'],['đang thấy','score trong','phạm vi hiện tại']],'int score = 90',null,'inner'),
    flowFrame('Rời khối if','Biến cục bộ kết thúc vòng đời; score bên ngoài lại được nhìn thấy.','score ngoài = 60',4,[['KHỐI NGOÀI','score = 60','được dùng lại','active'],['KHỐI if','đã đóng','score trong đã hết hạn'],['đang thấy','score ngoài','phạm vi hiện tại']],'cout << score','60','outer')
  ]);

registerFlow('base-summary','Bài tập tổng hợp nền tảng','base','Theo dõi biến, phép tính và đầu ra trong một chương trình ngắn.',
  ['int price = 12;','int count = 3;','int total = price * count;','cout << total;'],[
    flowFrame('Khởi tạo giá','price nhận giá trị 12.','price = 12',0,[['price','12','int · đơn giá','active'],['count','—','int · số lượng'],['total','—','int · thành tiền'],['stdout','trống','đầu ra']],'price = 12',null,'price'),
    flowFrame('Khởi tạo số lượng','count nhận giá trị 3.','count = 3',1,[['price','12','giữ nguyên','done'],['count','3','số lượng','active'],['total','—','chưa tính'],['stdout','trống','đầu ra']],'count = 3',null,'count'),
    flowFrame('Nhân để tính tổng','12 × 3 bằng 36; gán vào total.','total = 36',2,[['12 × 3','36','phép tính','active'],['total','36','đã gán','done']],'price * count','36','total'),
    flowFrame('In thành tiền','cout đọc total và gửi 36 ra màn hình.','stdout = 36',3,[['total','36','giữ nguyên','done'],['stdout','36','đã in','active']],'cout << total','36','stdout')
  ]);

function registerArray(id,title,chapter,summary,code,mode,defaultValues=[4,1,7,3,9],level='CƠ BẢN'){
  const lesson={title,category:chapterData.find(x=>x.id===chapter)?.title.toLocaleUpperCase('vi')||'MẢNG · DUYỆT',summary,caption:'Mảng → con trỏ → kết quả',kind:'arrayLab',level,chapter,code,dataInput:true,mode};extraLessonDetails[id]=lesson;lessonDetails[id]=lesson;savedNumberData[id]=[...defaultValues];
  expandedTraceFactories[id]=values=>buildArrayTrace(mode,values);
}
function arrayFrame(label,detail,summary,line,vars,scene){return{label,detail,summary,line,vars,scene};}
function buildArrayTrace(mode,values,targetOverride=undefined){
  const frames=[],arr=[...values],ids=arr.map((_,i)=>i),outcome=[];
  const add=(label,detail,summary,line,vars,scene,codeDisplayOffset)=>{
    const frame=arrayFrame(label,detail,summary,line,vars,scene);
    if(Number.isInteger(codeDisplayOffset))frame.codeDisplayOffset=codeDisplayOffset;
    frames.push(frame);
  };
  const base={values:[...arr],ids:[...ids],active:null,secondary:null,checked:[],output:[],note:''};
  if(mode==='sum'){
    let total=0;add('Bắt đầu duyệt mảng','i bắt đầu ở ô 0; total được khởi tạo bằng 0.','total = 0',0,[['i','0','Ô sắp đọc',true],['total','0','Tổng tích lũy',true]],{...base,active:0,total});
    for(let i=0;i<arr.length;i++){const before=total;total+=arr[i];add(`Cộng a[${i}]`,`Đọc ${arr[i]} tại a[${i}] rồi cộng vào total: ${before} + ${arr[i]} = ${total}.`,`total = ${total}`,2,[['i',i,'Chỉ số hiện tại',true],['a[i]',arr[i],'Giá trị đang đọc',true],['total',total,'Sau phép cộng',true]],{...base,active:i,checked:[...Array(i).keys()],total,output:[...outcome,arr[i]]});outcome.push(arr[i]);}
    add('Kết thúc vòng lặp',`Đã đọc đủ ${arr.length} ô. Tổng là ${total}.`,`total = ${total}`,1,[['i',arr.length,'Đã hết mảng',true],['total',total,'Tổng cuối cùng',true]],{...base,active:null,checked:arr.map((_,i)=>i),total,output:[...outcome],done:true});
  }else if(mode==='minmax'){
    let minIndex=0,maxIndex=0;
    add('Khởi tạo min và max','Lấy a[0] làm giá trị nhỏ nhất và lớn nhất tạm thời.','min = max = a[0]',0,[['min',arr[0],'Bắt đầu tại a[0]',true],['max',arr[0],'Bắt đầu tại a[0]',true]],{...base,active:0,minIndex,maxIndex});
    for(let i=1;i<arr.length;i++){
      const updatesMin=arr[i]<arr[minIndex];
      add(`Kiểm tra min với a[${i}]`,`${arr[i]} ${updatesMin?'<':'≥'} min ${arr[minIndex]}; ${updatesMin?'đi vào nhánh cập nhật.':'điều kiện sai, min không đổi.'}`,`a[${i}] < minValue`,2,[['i',i,'Ô đang xét',true],['a[i]',arr[i],'Ứng viên',true],['min',arr[minIndex],`Trước khi xét · a[${minIndex}]`,false]],{...base,active:i,checked:Array.from({length:i},(_,k)=>k),minIndex,maxIndex,phase:'check-min'},-1);
      if(updatesMin){
        minIndex=i;
        add('Cập nhật min',`Gán minValue = a[${i}] = ${arr[i]}. Ô a[${i}] trở thành mốc nhỏ nhất mới.`,`minValue = a[${i}]`,2,[['a[i]',arr[i],'Giá trị được gán',true],['min',arr[i],`Mốc mới · a[${i}]`,true]],{...base,active:i,checked:Array.from({length:i},(_,k)=>k),minIndex,maxIndex,phase:'update-min'},0);
      }
      const updatesMax=arr[i]>arr[maxIndex];
      add(`Kiểm tra max với a[${i}]`,`${arr[i]} ${updatesMax?'>':'≤'} max ${arr[maxIndex]}; ${updatesMax?'đi vào nhánh cập nhật.':'điều kiện sai, max không đổi.'}`,`a[${i}] > maxValue`,3,[['i',i,'Ô đang xét',true],['a[i]',arr[i],'Ứng viên',true],['max',arr[maxIndex],`Trước khi xét · a[${maxIndex}]`,false]],{...base,active:i,checked:Array.from({length:i},(_,k)=>k),minIndex,maxIndex,phase:'check-max'},-1);
      if(updatesMax){
        maxIndex=i;
        add('Cập nhật max',`Gán maxValue = a[${i}] = ${arr[i]}. Ô a[${i}] trở thành mốc lớn nhất mới.`,`maxValue = a[${i}]`,3,[['a[i]',arr[i],'Giá trị được gán',true],['max',arr[i],`Mốc mới · a[${i}]`,true]],{...base,active:i,checked:Array.from({length:i},(_,k)=>k),minIndex,maxIndex,phase:'update-max'},0);
      }
    }
    add('Báo kết quả',`Giá trị nhỏ nhất là ${arr[minIndex]}, lớn nhất là ${arr[maxIndex]}.`,`min ${arr[minIndex]} · max ${arr[maxIndex]}`,5,[['min',arr[minIndex],`a[${minIndex}]`,true],['max',arr[maxIndex],`a[${maxIndex}]`,true]],{...base,active:null,checked:arr.map((_,i)=>i),minIndex,maxIndex,done:true});
  }else if(mode==='linear'){
    const target=targetOverride??(arr.includes(7)?7:arr.at(-1)),customTarget=targetOverride!==undefined;let found=-1;add('Đặt i ở đầu dãy',`Tìm ${target} bằng cách kiểm tra lần lượt từ a[0].`,`target = ${target}`,0,[['i','0','Bắt đầu tìm',true],['target',target,'Giá trị cần tìm',true]],{...base,active:0,target});
    for(let i=0;i<arr.length;i++){const same=arr[i]===target;add(same?'Khớp giá trị':`Thử a[${i}]`,`So sánh ${arr[i]} với ${target}: ${same?'bằng nhau, dừng tìm':'khác nhau, chuyển sang ô kế tiếp'}.`,same?`a[${i}] = ${target}`:`${arr[i]} ≠ ${target}`,customTarget?4:2,[['i',i,'Ô đang xét',true],['a[i]',arr[i],'Giá trị hiện tại',true],['target',target,'Mục tiêu',false]],{...base,active:i,checked:Array.from({length:i},(_,k)=>k),target,found:same?i:null});if(same){found=i;break;}}
    const checkedCount=found>=0?found+1:arr.length;
    add(found>=0?'Đã tìm thấy': 'Không có trong dãy',found>=0?`${target} nằm tại chỉ số ${found}. Các ô phía sau không cần đọc.`:`Không ô nào bằng ${target}; đã kiểm tra đủ ${arr.length} ô.`,found>=0?`return ${found}`:'return -1',customTarget?5:3,[['kết quả',found,'Chỉ số hoặc -1',true],['target',target,'Giá trị tìm',false]],{...base,active:found<0?null:found,checked:Array.from({length:checkedCount},(_,k)=>k),target,found:found>=0?found:null,done:true});
  }else if(mode==='reverse'){
    let left=0,right=arr.length-1;add('Đặt hai đầu mảng','left và right đứng ở hai đầu; mỗi lượt đổi cặp rồi tiến vào giữa.','left = 0 · right = n - 1',0,[['left',left,'Đầu đoạn',true],['right',right,'Cuối đoạn',true]],{...base,left,right});
    while(left<right){
      const leftValue=arr[left],rightValue=arr[right];
      add('Chọn cặp hai đầu',`Đang xét vị trí ${left} có giá trị ${leftValue} và vị trí ${right} có giá trị ${rightValue}.`,`a[${left}] ↔ a[${right}]`,1,[['left',left,'Ô trái',true],['right',right,'Ô phải',true]],{values:[...arr],ids:[...ids],active:left,secondary:right,left,right});
      [arr[left],arr[right]]=[rightValue,leftValue];[ids[left],ids[right]]=[ids[right],ids[left]];
      add('Đổi chỗ hai ô',`Đổi ${rightValue} với ${leftValue} bằng một phép swap.`,`swap(a[left], a[right])`,2,[['a[left]',arr[left],'Đã đổi',true],['a[right]',arr[right],'Đã đổi',true]],{values:[...arr],ids:[...ids],active:left,secondary:right,left,right,swap:true});
      left++;right--;
      add('Thu hai con trỏ',`left tăng lên ${left}, right giảm còn ${right}.`,`left++ · right--`,3,[['left',left,'Đầu mới',true],['right',right,'Cuối mới',true]],{values:[...arr],ids:[...ids],active:left<right?left:null,secondary:left<right?right:null,left,right,checked:Array.from({length:left},(_,i)=>i).concat(Array.from({length:left},(_,i)=>arr.length-1-i))});
    }
    add('Mảng đã đảo ngược','Hai con trỏ gặp nhau; thứ tự mảng đã được đảo.','Hoàn tất',5,[['mảng',arr.join(', '),'Thứ tự mới',true]],{values:[...arr],ids:[...ids],active:null,checked:arr.map((_,i)=>i),output:[...arr],result:`mảng = [${arr.join(', ')}]`,done:true});
  }else if(mode==='frequency'){
    const target=targetOverride??(arr.includes(2)?2:arr[0]);let count=0;add('Khởi tạo bộ đếm','count bắt đầu bằng 0 trước khi duyệt.','count = 0',2,[['target',target,'Số cần đếm',true],['count',0,'Số lần gặp',true]],{...base,target,count,phase:'initialize'});
    arr.forEach((v,i)=>{
      const match=v===target,checked=Array.from({length:i},(_,k)=>k);
      add(match?'So sánh · điều kiện đúng':'So sánh · điều kiện sai',`${v} ${match?'bằng':'khác'} ${target}; ${match?'đi vào thân if để tăng count.':'bỏ qua thân if, count giữ nguyên '+count+'.'}`,`a[${i}] == target`,5,[['i',i,'Ô đang xét',true],['a[i]',v,'Giá trị hiện tại',true],['target',target,'Giá trị cần đếm',false],['count',count,'Trước khi xét',false]],{...base,active:i,checked,target,count,match,phase:'compare'});
      if(match){
        count++;
        add('Tăng bộ đếm',`a[${i}] khớp target; thực hiện ++count nên count = ${count}.`,'++count',6,[['i',i,'Ô khớp',true],['count',count,'Sau khi tăng',true]],{...base,active:i,checked,target,count,match:true,phase:'increment'});
      }
    });
    add('Kết thúc đếm',`${target} xuất hiện ${count} lần trong dãy.`,`count = ${count}`,9,[['target',target,'Giá trị cần đếm',false],['count',count,'Kết quả cuối',true]],{...base,active:null,checked:arr.map((_,i)=>i),target,count,done:true,phase:'done'});
  }else if(mode==='sumToN'){
    const n=Math.max(1,Math.min(10,Math.trunc(arr.length))),seq=Array.from({length:n},(_,i)=>i+1);
    const checkedThrough=count=>Array.from({length:count},(_,index)=>index);
    let sum=0,i=1;
    add('Khởi tạo sum','Biến sum được gán 0 trước khi vòng lặp bắt đầu.','sum = 0',4,
      [['sum',0,'Tổng ban đầu',true],['n',n,'Giới hạn vòng lặp',false]],
      {values:seq,active:null,checked:[],total:sum,result:'sum = 0',phase:'initialize-sum',i});
    add('Khởi tạo i','Vòng for bắt đầu với i = 1; chưa có số nào được cộng.','i = 1',5,
      [['i',i,'Giá trị bắt đầu',true],['sum',sum,'Chưa thay đổi',false]],
      {values:seq,active:null,checked:[],total:sum,result:`sum = ${sum}`,phase:'initialize-index',i});
    while(i<=n){
      const index=i-1,prior=checkedThrough(index);
      add('Kiểm tra điều kiện vòng lặp',`i = ${i}; ${i} <= ${n} là đúng nên lượt này được chạy.`,`${i} <= n → đúng`,5,
        [['i',i,'Lượt hiện tại',true],['n',n,'Giới hạn',false],['sum',sum,'Trước khi cộng',false]],
        {values:seq,active:index,checked:prior,output:seq.slice(0,i-1),total:sum,result:`sum = ${sum}`,phase:'condition',i});
      const before=sum;sum+=i;
      add(`Cộng ${i} vào sum`,`Thực hiện sum += i: ${before} + ${i} = ${sum}.`,`sum += i`,6,
        [['i',i,'Giá trị được cộng',true],['sum',sum,'Sau phép cộng',true]],
        {values:seq,active:index,checked:prior,total:sum,output:seq.slice(0,i),result:`sum = ${sum}`,phase:'body',i});
      i++;
      add('Tăng i',`Thân vòng lặp xong; ++i đưa chỉ số lên ${i}.`, '++i',5,
        [['i',i,'Giá trị sau tăng',true],['sum',sum,'Giữ nguyên',false]],
        {values:seq,active:null,checked:checkedThrough(i-1),total:sum,output:seq.slice(0,i-1),result:`sum = ${sum}`,phase:'increment',i});
    }
    add('Điều kiện sai · vòng lặp dừng',`i = ${i}; ${i} <= ${n} là sai nên for kết thúc.`,`i <= n → sai`,5,
      [['i',i,'Giá trị kiểm tra cuối',true],['n',n,'Giới hạn',false],['sum',sum,'Tổng giữ nguyên',false]],
      {values:seq,active:null,checked:checkedThrough(n),total:sum,output:[...seq],result:`sum = ${sum}`,phase:'stop',i});
    add('In tổng',`cout đưa ${sum} ra đầu ra; tổng các số từ 1 đến ${n} đã hoàn tất.`,`cout << sum`,8,
      [['sum',sum,'Giá trị được in',true],['output',sum,'Đầu ra chương trình',true]],
      {values:seq,active:null,checked:checkedThrough(n),total:sum,output:[...seq],result:`sum = ${sum}`,phase:'output',i,done:true});
  }else if(mode==='breakContinue'){
    let sum=0,stoppedAt=-1;
    const prefix=end=>Array.from({length:end},(_,index)=>index);
    add('Khởi tạo sum','sum được gán 0 trước khi bắt đầu vòng lặp.','Bắt đầu vòng for',4,
      [['sum',0,'Giá trị khởi tạo',true]],{...base,sum,phase:'initialize',result:'sum = 0'});
    for(let i=0;i<arr.length;i++){
      const value=arr[i],checked=prefix(i);
      add(`Lấy phần tử a[${i}]`,`Vòng for lấy giá trị ${value} ở vị trí ${i}; bắt đầu lượt mới, sum vẫn bằng ${sum}.`,`x = ${value} · a[${i}]`,5,
        [['i',i,'Vị trí trong dãy',true],['x',value,'Giá trị lượt này',true],['sum',sum,'Trước khi xử lý',false]],
        {...base,active:i,checked,sum,phase:'iterate',i,x:value});
      const mustBreak=value===7;
      add(`Kiểm tra x == 7 tại a[${i}]`,`${value} ${mustBreak?'==':'!='} 7; ${mustBreak?'đi vào nhánh break.':'không break, tiếp tục kiểm tra số lẻ.'}`,`x == 7 → ${mustBreak?'đúng':'sai'}`,6,
        [['x',value,'Đang so sánh',true],['sum',sum,'Chưa thay đổi',false]],
        {...base,active:i,checked,sum,phase:'check-break',i,x:value,breakCondition:mustBreak});
      if(mustBreak){
        stoppedAt=i;
        add('Thực hiện break',`break kết thúc vòng for tại a[${i}] = 7; các phần tử phía sau không được đọc.`,`break · dừng tại a[${i}]`,7,
          [['x',value,'Giá trị làm dừng vòng lặp',true],['sum',sum,'Giữ nguyên',false]],
          {...base,active:i,checked,sum,phase:'break',i,x:value,stopped:true,stoppedAt});
        break;
      }
      const isOdd=Math.abs(value%2)===1;
      add(`Kiểm tra x là số lẻ tại a[${i}]`,`${value} ${isOdd?'là số lẻ':'là số chẵn'}; ${isOdd?'đi vào nhánh continue.':'đi tiếp tới lệnh cộng.'}`,`x % 2 != 0 → ${isOdd?'đúng':'sai'}`,9,
        [['x',value,'Đang kiểm tra',true],['sum',sum,'Chưa thay đổi',false]],
        {...base,active:i,checked,sum,phase:'check-continue',i,x:value,isOdd});
      if(isOdd){
        add('Thực hiện continue',`continue bỏ qua lệnh cộng ở lượt này; vòng for chuyển thẳng tới phần tử kế tiếp.`,`continue · bỏ qua a[${i}]`,10,
          [['x',value,'Bị bỏ qua vì lẻ',true],['sum',sum,'Không đổi',false]],
          {...base,active:i,checked:prefix(i+1),sum,phase:'continue',i,x:value,isOdd,skipped:i});
        continue;
      }
      const before=sum;sum+=value;
      add(`Cộng x = ${value}`,`Thực hiện sum += x: ${before} + ${value} = ${sum}.`,`sum = ${sum}`,12,
        [['x',value,'Giá trị được cộng',true],['sum',sum,'Sau phép cộng',true]],
        {...base,active:i,checked:prefix(i+1),sum,phase:'add',i,x:value});
    }
    const checkedCount=stoppedAt>=0?stoppedAt+1:arr.length;
    add('In tổng',stoppedAt>=0?`Vòng lặp đã dừng bằng break tại a[${stoppedAt}]; tổng các số chẵn trước đó là ${sum}.`:`Vòng lặp đã đi hết ${arr.length} phần tử; số lẻ được bỏ qua và tổng các số chẵn là ${sum}.`,`cout << sum · ${sum}`,14,
      [['sum',sum,'Kết quả cuối',true],['đã đọc',checkedCount,'Số phần tử đã kiểm tra',false],['stdout',sum,'Đầu ra',true]],
      {...base,active:null,checked:prefix(checkedCount),sum,stoppedAt:stoppedAt>=0?stoppedAt:null,phase:'output',result:`sum = ${sum}`,done:true});
  }
  return frames;
}

registerArray('array-sum','Duyệt và tính tổng mảng','arrays','Dùng chỉ số i đọc từng ô; total nhận tổng cộng dồn sau mỗi lượt.',
  ['int total = 0;','for (int i = 0; i < n; ++i) {','    total += a[i];','}'],'sum',[2,5,1,4]);
registerArray('find-max','Tìm min / max','arrays','Giữ chỉ số nhỏ nhất và lớn nhất hiện tại; cập nhật khi gặp giá trị phù hợp.',
  ['int minValue = a[0], maxValue = a[0];','for (int i = 1; i < n; ++i) {','    if (a[i] < minValue) minValue = a[i];','    if (a[i] > maxValue) maxValue = a[i];','}'],'minmax',[5,2,8,1,6]);
registerArray('linear-search','Tìm kiếm tuyến tính','arrays','Kiểm tra từng phần tử từ trái sang phải cho tới khi tìm thấy target.',
  ['int index = -1;','for (int i = 0; i < n; ++i)','    if (a[i] == target) { index = i; break; }','return index;'],'linear',[3,8,4,7,2]);
registerArray('reverse-array','Đảo ngược mảng','arrays','Hai con trỏ đổi cặp đầu-cuối rồi tiến dần vào giữa mảng.',
  ['int left = 0, right = n - 1;','while (left < right) {','    swap(a[left], a[right]);','    ++left; --right;','}'],'reverse',[2,5,1,4,8]);
registerArray('frequency','Đếm tần suất','arrays','Duyệt dãy và tăng count mỗi khi phần tử hiện tại bằng target.',
  ['int count = 0;','for (int i = 0; i < n; ++i) {','    if (a[i] == target) {','        ++count;','    }','}','return count;'],'frequency',[2,5,2,1,2,4]);
registerArray('sum-n','Tổng từ 1 đến n','loops','Mỗi vòng tăng i một đơn vị và cộng i vào biến sum.',
  ['#include <iostream>','using namespace std;','int main() {','    int n = 5;','    int sum = 0;','    for (int i = 1; i <= n; ++i) {','        sum += i;','    }','    cout << sum;','    return 0;','}'],'sumToN',[1,2,3,4,5]);
lessonDetails['sum-n'].dataInput=false;
extraLessonDetails['sum-n'].dataInput=false;
lessonDetails['sum-n'].caption='Vòng for → biến sum';
registerArray('break-continue','break và continue','loops','continue bỏ phần còn lại của lượt hiện tại; break kết thúc vòng lặp.',
  ['#include <iostream>','using namespace std;','int main() {','    int a[] = {2, 3, 4, 5, 7, 8};','    int sum = 0;','    for (int x : a) {','        if (x == 7) {','            break;','        }','        if (x % 2 != 0) {','            continue;','        }','        sum += x;','    }','    cout << sum;','    return 0;','}'],'breakContinue',[2,3,4,5,7,8]);
lessonDetails['break-continue'].caption='Vòng for → kiểm tra → điều khiển luồng';

function registerStatic(id,title,chapter,summary,caption,kind,code,steps,level='CƠ BẢN'){
  const lesson={title,category:chapterData.find(x=>x.id===chapter)?.title.toLocaleUpperCase('vi')||chapter.toLocaleUpperCase('vi'),summary,caption,kind,level,chapter,code,steps};extraLessonDetails[id]=lesson;lessonDetails[id]=lesson;
}

registerStatic('multiplication-table','Bảng cửu chương','loops','Hai vòng lặp tạo từng phép nhân theo hàng và cột.','Vòng ngoài → vòng trong → ô kết quả','pattern',
  ['for (int row = 1; row <= 3; ++row)','    for (int col = 1; col <= 4; ++col)','        cout << row * col;'],[
    ['Bắt đầu hàng 1','row đứng ở hàng đầu tiên. col sẽ lần lượt chạy qua bốn cột.','row = 1',0,[['row','1','Hàng hiện tại',true],['col','—','Chờ vòng trong',false]],{rows:[[null,null,null,null],[null,null,null,null],[null,null,null,null]],active:[0,0]}],
    ['Tính 1 × 1','Hai chỉ số đang ở hàng 1, cột 1; ô nhận giá trị 1.','1 × 1 = 1',2,[['row','1','Vòng ngoài',false],['col','1','Vòng trong',true],['kết quả','1','Ô vừa in',true]],{rows:[[1,null,null,null],[null,null,null,null],[null,null,null,null]],active:[0,0]}],
    ['Tính hết hàng 1','Vòng trong lần lượt đi tới cột 4; hàng đầu có các tích 1, 2, 3, 4.','1 × 4 = 4',2,[['row','1','Không đổi',false],['col','4','Cuối hàng',true]],{rows:[[1,2,3,4],[null,null,null,null],[null,null,null,null]],active:[0,3]}],
    ['Chuyển sang hàng 2','Vòng trong kết thúc, row tăng; phép nhân bắt đầu lại từ cột 1.','row = 2',0,[['row','2','Hàng mới',true],['col','1','Vòng trong khởi động lại',true]],{rows:[[1,2,3,4],[2,null,null,null],[null,null,null,null]],active:[1,0]}],
    ['Hoàn thành bảng','Các hàng 1, 2, 3 đều có đủ bốn tích.','3 × 4 = 12',2,[['số ô','12','3 hàng × 4 cột',true],['trạng thái','xong','Vòng lặp kết thúc',true]],{rows:[[1,2,3,4],[2,4,6,8],[3,6,9,12]],active:null,done:true}]
  ]);

registerStatic('nested-loops','Vẽ mẫu bằng vòng lặp lồng','loops','Vòng trong in số ký tự theo hàng; vòng ngoài chuyển xuống hàng tiếp theo.','row → col → hình tam giác','pattern',
  ['for (int row = 1; row <= 4; ++row) {','    for (int col = 1; col <= row; ++col)','        cout << "*";','    cout << endl;','}'],[
    ['Bắt đầu hàng 1','row = 1 nên vòng trong cần in một dấu sao.','row = 1',0,[['row','1','Hàng hiện tại',true],['col','1','Cột trong hàng',true]],{rows:['*   ','    ','    ','    '],active:[0,0]}],
    ['In hàng thứ hai','row = 2; col chạy 1 rồi 2, tạo hai dấu sao.','**',1,[['row','2','Vòng ngoài',true],['col','1 → 2','Vòng trong',true]],{rows:['*   ','**  ','    ','    '],active:[1,1]}],
    ['In hàng thứ ba','Vòng trong lặp ba lượt; số sao của hàng bằng row.','***',1,[['row','3','Vòng ngoài',true],['col','1 → 3','Ba lượt',true]],{rows:['*   ','**  ','*** ','    '],active:[2,2]}],
    ['Hoàn tất hình','Hàng cuối có bốn dấu sao; mẫu tăng dần theo từng hàng.','* / ** / *** / ****',3,[['row','4','Hàng cuối',true],['mẫu','4 hàng','Đã in xong',true]],{rows:['*   ','**  ','*** ','****'],active:null,done:true}]
  ]);

[
  ['pattern-rectangle','Vẽ hình chữ nhật bằng vòng lặp','Hai vòng for đi qua từng hàng và cột; mỗi ô đều in một dấu sao.','row × col → hình chữ nhật',[
    '#include <iostream>','using namespace std;','int main() {','    for (int row = 1; row <= 4; ++row) {','        for (int col = 1; col <= 6; ++col) {','            cout << "*";','        }','        cout << endl;','    }','    return 0;','}'
  ]],
  ['pattern-inverted-triangle','Vẽ tam giác ngược bằng vòng lặp','Mỗi hàng in ít dấu sao hơn hàng trước; vòng trong dừng sớm dần.','row → số sao giảm dần',[
    '#include <iostream>','using namespace std;','int main() {','    for (int row = 1; row <= 4; ++row) {','        for (int col = 1; col <= 4 - row + 1; ++col) {','            cout << "*";','        }','        cout << endl;','    }','    return 0;','}'
  ]],
  ['pattern-pyramid','Vẽ kim tự tháp bằng vòng lặp','Mỗi hàng căn giữa; vòng trong in dấu sao ở giữa và khoảng trắng hai bên.','khoảng trắng → dấu sao → đỉnh',[
    '#include <iostream>','using namespace std;','int main() {','    for (int row = 1; row <= 4; ++row) {','        for (int col = 1; col <= 2 * 4 - 1; ++col) {','            if (col >= 4 - row + 1 && col <= 4 + row - 1) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}'
  ]],
  ['pattern-diamond','Vẽ hình thoi bằng vòng lặp','Số hàng tăng tới giữa rồi giảm; khoảng cách tới tâm quyết định ô in sao.','nửa trên → hàng giữa → nửa dưới',[
    '#include <iostream>','using namespace std;','int main() {','    for (int row = 1; row <= 2 * 4 - 1; ++row) {','        int width = row <= 4 ? row : 2 * 4 - row;','        for (int col = 1; col <= 2 * 4 - 1; ++col) {','            if (col >= 4 - width + 1 && col <= 4 + width - 1) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}'
  ]],
  ['pattern-hollow-square','Vẽ hình vuông rỗng bằng vòng lặp','Chỉ in sao ở hàng đầu, hàng cuối, cột đầu và cột cuối; bên trong in khoảng trắng.','viền ngoài → phần giữa rỗng',[
    '#include <iostream>','using namespace std;','int main() {','    for (int row = 1; row <= 4; ++row) {','        for (int col = 1; col <= 4; ++col) {','            if (row == 1 || row == 4 || col == 1 || col == 4) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}'
  ]],
  ['pattern-x','Vẽ chữ X bằng vòng lặp','Hai đường chéo chọn các ô được in sao; các ô còn lại giữ khoảng trắng.','row = col hoặc row + col = n + 1',[
    '#include <iostream>','using namespace std;','int main() {','    for (int row = 1; row <= 4; ++row) {','        for (int col = 1; col <= 4; ++col) {','            if (row == col || row + col == 4 + 1) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}'
  ]]
].forEach(([id,title,summary,caption,code])=>registerStatic(id,title,'loops',summary,caption,'pattern',code,[]));

[
  ['pattern-right-triangle','Vẽ tam giác căn phải bằng vòng lặp','Vòng trong luôn xét đủ n cột; điều kiện bỏ khoảng trắng bên trái để tạo cạnh chéo.','khoảng trắng trái → cạnh phải',[ '#include <iostream>','using namespace std;','int main() {','    int n = 5;','    for (int row = 1; row <= n; ++row) {','        for (int col = 1; col <= n; ++col) {','            if (col >= n - row + 1) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-inverted-pyramid','Vẽ kim tự tháp ngược bằng vòng lặp','Mỗi hàng thu hẹp dải sao vào giữa; số khoảng trắng hai bên tăng dần.','dải rộng → thu hẹp vào giữa',[ '#include <iostream>','using namespace std;','int main() {','    int n = 5;','    for (int row = 1; row <= n; ++row) {','        for (int col = 1; col <= 2 * n - 1; ++col) {','            if (col >= row && col <= 2 * n - row) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-hollow-pyramid','Vẽ kim tự tháp rỗng bằng vòng lặp','Chỉ in hai cạnh xiên; riêng hàng cuối in liền để đóng đáy.','hai cạnh → khép đáy',[ '#include <iostream>','using namespace std;','int main() {','    int n = 5;','    for (int row = 1; row <= n; ++row) {','        for (int col = 1; col <= 2 * n - 1; ++col) {','            if (col == n - row + 1 || col == n + row - 1 || row == n) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-hollow-diamond','Vẽ hình thoi rỗng bằng vòng lặp','Độ rộng tăng tới giữa rồi giảm; mỗi hàng chỉ in hai vị trí tạo cạnh.','hai cạnh mở ra rồi khép',[ '#include <iostream>','using namespace std;','int main() {','    int n = 4;','    for (int row = 1; row <= 2 * n - 1; ++row) {','        int width = row <= n ? row : 2 * n - row;','        for (int col = 1; col <= 2 * n - 1; ++col) {','            if (col == n - width + 1 || col == n + width - 1) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-butterfly','Vẽ hình cánh bướm bằng vòng lặp','Hai vùng sao ở hai bên mở rộng tới giữa, rồi thu lại đối xứng.','hai cánh mở → khép',[ '#include <iostream>','using namespace std;','int main() {','    int n = 4;','    for (int row = 1; row <= 2 * n - 1; ++row) {','        int width = row <= n ? row : 2 * n - row;','        for (int col = 1; col <= 2 * n; ++col) {','            if (col <= width || col > 2 * n - width) {','                cout << "*";','            } else {','                cout << " ";','            }','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-checkerboard','Vẽ bàn cờ caro bằng vòng lặp','Kiểm tra tính chẵn lẻ của row + col để đổi màu ô theo dạng bàn cờ.','row + col chẵn/lẻ → màu ô',[ '#include <iostream>','using namespace std;','int main() {','    int n = 5;','    for (int row = 1; row <= n; ++row) {','        for (int col = 1; col <= n; ++col) {','            if ((row + col) % 2 == 0) {','                cout << "#";','            } else {','                cout << ".";','            }','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-floyd-triangle','Tam giác Floyd bằng vòng lặp','Biến value tăng liên tục qua các hàng để điền số tự nhiên vào tam giác.','1 → 2, 3 → 4, 5, 6',[ '#include <iostream>','using namespace std;','int main() {','    int n = 5;','    int value = 1;','    for (int row = 1; row <= n; ++row) {','        for (int col = 1; col <= row; ++col) {','            cout << value++ << " ";','        }','        cout << endl;','    }','    return 0;','}' ]],
  ['pattern-number-triangle','Tam giác số lặp bằng vòng lặp','Mỗi hàng in lại số thứ tự của hàng đó đúng row lần.','row = 1 → 2 2 → 3 3 3',[ '#include <iostream>','using namespace std;','int main() {','    int n = 5;','    for (int row = 1; row <= n; ++row) {','        for (int col = 1; col <= row; ++col) {','            cout << row << " ";','        }','        cout << endl;','    }','    return 0;','}' ]]
].forEach(([id,title,summary,caption,code])=>registerStatic(id,title,'loops',summary,caption,'pattern',code,[]));

registerStatic('prime-check','Kiểm tra số nguyên tố','loops','Chỉ cần thử ước từ 2 đến căn bậc hai; một ước chia hết đủ để kết luận hợp số.','n → thử các ước → kết luận','numberLab',
  ['int n = 17;','bool prime = true;','for (int d = 2; d * d <= n; ++d)','    if (n % d == 0) prime = false;'],[
    ['Chọn số cần kiểm tra','Số 17 lớn hơn 1; bắt đầu thử ước d = 2.','n = 17',0,[['n','17','Số đang kiểm tra',true],['d','2','Ước thử đầu tiên',true],['prime','true','Chưa có ước chia hết',false]],{n:17,divisors:[2,3,4],tested:[],active:2,prime:true}],
    ['Thử ước 2','17 chia 2 dư 1; 2 không phải ước của 17.','17 % 2 = 1',2,[['d','2','Ước đang thử',true],['d*d','4','Nhỏ hơn 17',false],['prime','true','Chưa tìm thấy ước',false]],{n:17,divisors:[2,3,4],tested:[2],active:2,prime:true}],
    ['Thử ước 3','17 chia 3 dư 2; tiếp tục vì chưa tìm thấy ước.','17 % 3 = 2',2,[['d','3','Ước đang thử',true],['d*d','9','Nhỏ hơn 17',false],['prime','true','Chưa tìm thấy ước',false]],{n:17,divisors:[2,3,4],tested:[2,3],active:3,prime:true}],
    ['Kiểm tra điều kiện d*d','Với d = 4, 4 × 4 = 16 vẫn không vượt 17; phép chia vẫn còn dư.','17 % 4 = 1',2,[['d','4','Ước đang thử',true],['d*d','16','≤ 17',true],['prime','true','Chưa tìm thấy ước',false]],{n:17,divisors:[2,3,4],tested:[2,3,4],active:4,prime:true}],
    ['Kết luận số nguyên tố','Các ước thử tới căn bậc hai đều không chia hết; 17 là số nguyên tố.','prime = true',3,[['n','17','Số đã kiểm tra',true],['prime','true','Kết luận cuối',true]],{n:17,divisors:[2,3,4],tested:[2,3,4],active:null,prime:true,done:true}]
  ]);

registerStatic('matrix','Ma trận hai chiều','arrays','Hai chỉ số row và col chọn một ô; chương trình duyệt từng hàng rồi từng cột.','row × col → ô ma trận','matrixLab',
  ['#include <iostream>','using namespace std;','int main() {','    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};','    for (int row = 0; row < 2; ++row) {','        for (int col = 0; col < 3; ++col) {','            cout << (col == 0 ? "" : " ") << a[row][col];','        }',"        cout << '\\n';",'    }','    return 0;','}'],[
  ]);

