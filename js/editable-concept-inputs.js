/* Editable inputs for the simple concept lessons that previously used fixed examples. */
const editableConceptDefaults={
  variables:[16],io:[16],casts:[7,2],scope:[60,90],'base-summary':[12,3],
  'switch-case':[3],'do-while':[3]
};
const editableConceptConfigs={
  variables:{type:'scalar',label:'Tuổi age',description:'Nhập một số nguyên từ 0 đến 120.',min:0,max:120,placeholder:'Ví dụ: 18'},
  io:{type:'scalar',label:'Số nguyên sẽ đọc từ stdin',description:'Nhập một số nguyên từ 0 đến 120 để cin đọc vào age.',min:0,max:120,placeholder:'Ví dụ: 18'},
  casts:{type:'pair',label:'Hai số nguyên a, b',description:'Nhập hai số nguyên từ −1000 đến 1000; b phải khác 0.',min:-1000,max:1000,nonZeroIndices:[1],placeholder:'Ví dụ: 7, 2'},
  scope:{type:'pair',label:'score ngoài, score trong',description:'Nhập hai số nguyên từ −1000 đến 1000.',min:-1000,max:1000,placeholder:'Ví dụ: 60, 90'},
  'base-summary':{type:'pair',label:'Đơn giá price, số lượng count',description:'Nhập hai số nguyên không âm từ 0 đến 1000.',min:0,max:1000,placeholder:'Ví dụ: 12, 3'},
  'switch-case':{type:'scalar',label:'Giá trị choice',description:'Nhập số nguyên từ 0 đến 9; 1–3 chọn case, số khác đi vào default.',min:0,max:9,placeholder:'Ví dụ: 2'},
  'do-while':{type:'scalar',label:'Ngưỡng dừng',description:'Nhập ngưỡng từ 1 đến 6 cho điều kiện count < ngưỡng.',min:1,max:6,placeholder:'Ví dụ: 5'},
  'char-frequency':{type:'string-target',label:'Chuỗi cần đếm; ký tự mục tiêu',description:'Nhập chuỗi 1–12 ký tự chữ/số, dấu ; rồi đúng một ký tự mục tiêu. Ví dụ: ABAA; A',placeholder:'ABAA; A'},
  anagram:{type:'string-pair',label:'Hai chuỗi cần so sánh',description:'Nhập hai chuỗi chữ/số, mỗi chuỗi 1–6 ký tự, ngăn bằng dấu chấm phẩy.',placeholder:'LISTEN; SILENT'},
  'substring-search':{type:'string-pair',label:'Chuỗi văn bản; mẫu cần tìm',description:'Nhập chuỗi văn bản và mẫu, mỗi chuỗi 1–6 ký tự, ngăn bằng dấu chấm phẩy.',placeholder:'BANANA; ANA'}
};
for(const [id,config] of Object.entries(editableConceptConfigs)){
  if(lessonDetails[id])lessonDetails[id].dataInput=config;
  if(editableConceptDefaults[id])savedNumberData[id]=[...editableConceptDefaults[id]];
}
Object.assign(stringPairInput,{
  'char-frequency':['ABAA','A'],
  anagram:['AB','BA'],
  'substring-search':['BANANA','ANA']
});

function editableNumbers(id,values){
  const defaults=editableConceptDefaults[id]||[];
  return defaults.map((fallback,index)=>Number.isSafeInteger(Number(values?.[index]))?Number(values[index]):fallback);
}
function editableStringPair(id){
  const fallback=id==='anagram'?['AB','BA']:id==='substring-search'?['BANANA','ANA']:['ABAA','A'];
  const pair=stringPairInput[id]||fallback;
  return [String(pair[0]||fallback[0]),String(pair[1]||fallback[1])];
}
function editableFrame(label,detail,summary,line,vars,scene){return{label,detail,summary,line,vars,scene};}
function cppNumber(value){return String(Number(value.toPrecision(6)));}

expandedTraceFactories.variables=values=>{
  const age=editableNumbers('variables',values)[0],slots=typedMemorySlots.map(slot=>({...slot}));
  slots[0].value=String(age);
  const output=`${age} 1.62 A true`;
  const phases=[
    ['Chuẩn bị khai báo age',`Literal ${age} còn ở mã nguồn; ô nhớ age chưa được khởi tạo.`,`chuẩn bị age = ${age}`,0,[],'age'],
    ['Khởi tạo age',`int age = ${age} ghi giá trị vào ô nhớ kiểu int.`,`age = ${age}`,0,['age'],'age'],
    ['Khởi tạo height','double height = 1.62 ghi giá trị thực vào đúng ô nhớ.','height = 1.62',1,['age','height'],'height'],
    ['Khởi tạo grade',"char grade = 'A' lưu ký tự A vào grade.",'grade = A',2,['age','height','grade'],'grade'],
    ['Khởi tạo passed','bool passed = true lưu trạng thái true.','passed = true',3,['age','height','grade','passed'],'passed'],
    ['In các biến',`cout in bốn biến theo thứ tự: ${output}.`,`stdout = ${output}`,4,['age','height','grade','passed'],'stdout'],
    ['Kết thúc chương trình','return 0 kết thúc main; các ô nhớ và stdout giữ nguyên.', 'return 0',5,['age','height','grade','passed'],null]
  ];
  return phases.map(([label,detail,summary,line,stored,focus],index)=>{
    const done=index===phases.length-1,printed=index>=5;
    return editableFrame(label,detail,summary,line,[
      ['ô nhớ',`${stored.length}/4`,'Biến có giá trị',true],
      ['đang xét',focus||'—','Dòng đang thực hiện',Boolean(focus)],
      ['stdout',printed?'4 giá trị':'chưa in','Dữ liệu được in',printed]
    ],{slots,stored,focus,expression:focus&&focus!=='stdout'?`${focus} = ${slots.find(slot=>slot.id===focus)?.value||''}`:focus==='stdout'?'cout → stdout':done?'return 0':'main()',output:printed?output:null,done});
  });
};

expandedTraceFactories.io=values=>{
  const age=editableNumbers('io',values)[0],input=String(age),output=`Tuổi: ${age}`;
  const phases=[
    ['Khai báo age',`int age; tạo ô nhớ chưa khởi tạo. Số ${age} đang chờ ở stdin.`,'age chưa gán',0,'declaring'],
    ['Đọc bằng cin',`cin >> age lấy ${age} từ stdin rồi ghi vào biến age.`,`age = ${age}`,1,'reading'],
    ['In bằng cout',`cout đưa “Tuổi: ${age}” ra stdout; age vẫn giữ ${age}.`,output,2,'printing'],
    ['Kết thúc chương trình',`return 0 kết thúc main sau khi đã in “Tuổi: ${age}”.`,'return 0',3,'done']
  ];
  return phases.map(([label,detail,summary,line,phase])=>{
    const inputConsumed=phase!=='declaring',hasOutput=phase==='printing'||phase==='done',done=phase==='done';
    return editableFrame(label,detail,summary,line,[
      ['stdin',inputConsumed?'đã đọc':input,'Dữ liệu đầu vào',phase==='declaring'||phase==='reading'],
      ['age',inputConsumed?input:'chưa gán','Ô nhớ int',phase==='reading'],
      ['stdout',hasOutput?output:'trống','Màn hình kết quả',phase==='printing']
    ],{phase,inputValue:input,inputConsumed,ageValue:inputConsumed?input:null,outputPrefix:hasOutput?'Tuổi: ':'',outputValue:hasOutput?input:null,done,expression:['int age;','cin >> age;','cout << "Tuổi: " << age;','return 0;'][line]});
  });
};

expandedTraceFactories.casts=values=>{
  const [a,b]=editableNumbers('casts',values),whole=Math.trunc(a/b),exact=cppNumber(a/b),pi='3.14159';
  const phases=[
    ['Xét phép chia nguyên',`Hai toán hạng ${a} và ${b} đều là int; phép chia nguyên chuẩn bị chạy.`,`${a} int · ${b} int`,0,'integer-ready'],
    ['Tạo kết quả nguyên',`Phép chia int cắt phần lẻ về 0: ${a} / ${b} = ${whole}.`,`${a} / ${b} = ${whole}`,0,'integer-result'],
    ['Lưu vào whole',`Giá trị ${whole} được ghi vào whole; hai toán hạng vẫn giữ nguyên.`,`whole = ${whole}`,0,'whole-stored'],
    [`Nâng ${b} từ int sang double`,`Ở phép chia thực, ${a} được chuyển sang double; C++ nâng ${b} thành ${Number(b).toFixed(1)} trước phép chia.`,`${b} int → ${Number(b).toFixed(1)} double`,1,'promote-two'],
    ['Tạo kết quả double',`${a}.0 / ${Number(b).toFixed(1)} cho kết quả ${exact}.`,`${a}.0 / ${Number(b).toFixed(1)} = ${exact}`,1,'exact-result'],
    ['Lưu vào exact',`Giá trị double ${exact} được ghi vào exact; whole vẫn là ${whole}.`,`exact = ${exact}`,1,'exact-stored'],
    ['Đọc literal của pi','Literal 3.14159 khởi tạo biến const double pi; sau đó chỉ được đọc.','const double pi = 3.14159',2,'pi-source'],
    ['Khóa ô nhớ pi','Giá trị 3.14159 được ghi vào pi và ô nhớ chuyển sang chỉ đọc.','pi = 3.14159 · chỉ đọc',2,'pi-stored'],
    ['In whole',`cout sao chép ${whole} vào ô stdout đầu tiên.`,`stdout: ${whole}`,3,'print-whole'],
    ['In exact',`cout nối ${exact} sau một dấu cách.`,`stdout: ${whole} ${exact}`,3,'print-exact'],
    ['In pi và xuống dòng',`cout nối 3.14159; stdout là ${whole} ${exact} 3.14159.`,`stdout: ${whole} ${exact} 3.14159`,3,'print-pi'],
    ['Kết thúc chương trình','return 0 kết thúc main sau khi đã in đủ ba giá trị.','return 0',4,'done']
  ];
  return phases.map(([label,detail,summary,line,phase],index)=>{
    const wholeStored=index>=2,exactStored=index>=5,piStored=index>=7,outputCount=Math.max(0,Math.min(3,index-7));
    const output=[String(whole),exact,pi].slice(0,outputCount).join(' ');
    return editableFrame(label,detail,summary,line,[
      ['whole',wholeStored?String(whole):'chưa lưu','int · chia nguyên',wholeStored],
      ['exact',exactStored?exact:'chưa lưu','double · chia thực',exactStored],
      ['pi',piStored?'3.14159 · const':'chưa khởi tạo','double · chỉ đọc',piStored],
      ['stdout',outputCount?output:'trống','các giá trị đã in',outputCount>0]
    ],{phase,a,b,whole:String(whole),exact,pi,wholeStored,exactStored,piStored,outputCount,outputText:output,done:phase==='done'});
  });
};

expandedTraceFactories.scope=values=>{
  const [outer,inner]=editableNumbers('scope',values);
  return scopeLifetimePhases.map(phase=>{
    const replaceNumbers=value=>String(value).replace(/\b60\b/g,String(outer)).replace(/\b90\b/g,String(inner));
    const output=phase.output.map(item=>({...item,value:String(item.source==='inner'?inner:outer)}));
    const activeScope=phase.done?'đóng':['enter','inner-source','inner-init','output-inner'].includes(phase.phase)?'if':'main()';
    const innerValue=phase.innerState==='stored'?String(inner):phase.innerState==='expired'?'hết':phase.innerState==='source'?'tạo':'—';
    const visibleValue=phase.visibleScope==='inner'?String(inner):phase.visibleScope==='outer'?String(outer):'—';
    const outputText=output.map(item=>item.value).join('')||'trống';
    return editableFrame(phase.label,replaceNumbers(phase.detail),replaceNumbers(phase.summary),phase.line,[
      ['scope',activeScope,'Khối đang hoạt động',true],
      ['score',visibleValue,'Tên hiện hành',visibleValue!=='—'],
      ['score if',innerValue,'Biến cục bộ if',phase.innerState!=='absent'&&phase.innerState!=='open'],
      ['stdout',outputText,'Các giá trị đã in',output.length>0]
    ],{phase:phase.phase,visibleScope:phase.visibleScope,outerStored:phase.phase!=='outer-source',outerExpired:!!phase.done,innerState:phase.innerState,outerValue:String(outer),innerValue:String(inner),output,done:!!phase.done});
  });
};

expandedTraceFactories['base-summary']=values=>{
  const [price,count]=editableNumbers('base-summary',values),total=price*count;
  const phases=[
    ['Gán đơn giá',`price nhận giá trị ${price}; số tiền đơn vị nằm trên thẻ giá.`,`price = ${price}`,0,'price'],
    ['Gán số lượng',`count nhận giá trị ${count}; hai giá trị nguồn được giữ riêng trước khi tính.`,`count = ${count}`,1,'count'],
    ['Tính tích',`Đọc price và count rồi tính ${price} × ${count} = ${total}; đây là giá trị tạm.`,`${price} × ${count} = ${total}`,2,'evaluate'],
    ['Ghi thành tiền',`Ghi kết quả ${total} vào total; price và count vẫn giữ nguyên.`,`total = ${total}`,2,'store'],
    ['In phiếu',`cout sao chép total = ${total} sang stdout.`,`stdout = ${total}`,3,'print'],
    ['Kết thúc main','return 0 kết thúc chương trình sau khi đã in thành tiền.','return 0',4,'done']
  ];
  return phases.map(([label,detail,summary,line,phase])=>{
    const countStored=phase!=='price',calculated=['evaluate','store','print','done'].includes(phase),totalStored=['store','print','done'].includes(phase),outputPrinted=['print','done'].includes(phase);
    const operandsAt=phase==='count'?'source':calculated?'calculator':null,resultAt=outputPrinted?'receipt':totalStored?'total':phase==='evaluate'?'calculator':null;
    return editableFrame(label,detail,summary,line,[
      ['price / count',countStored?`${price} / ${count}`:`${price} / —`,'Hai ô nguồn · int',true],
      ['total',totalStored?String(total):calculated?'chưa lưu':'chưa tính','Giá × số lượng',totalStored],
      ['stdout',outputPrinted?String(total):'chưa in','Phiếu đầu ra',outputPrinted]
    ],{phase,price,count,total,countStored,calculated,totalStored,outputPrinted,operandsAt,resultAt,done:phase==='done'});
  });
};

function switchResult(choice){return choice===1?'Thứ Hai':choice===2?'Thứ Ba':choice===3?'Thứ Tư':'Không hợp lệ';}
completionTraceFactories['switch-case']=values=>{
  const choice=editableNumbers('switch-case',values??savedNumberData['switch-case'])[0],result=switchResult(choice),matched=choice>=1&&choice<=3,selectedCase=matched?choice:'default';
  const selectedLine=matched?7+(choice-1)*3:16,assignLine=selectedLine+1,breakLine=selectedLine+2;
  const cases=[{value:1,label:'Thứ Hai'},{value:2,label:'Thứ Ba'},{value:3,label:'Thứ Tư'},{value:'default',label:'Không hợp lệ'}];
  const make=(label,detail,summary,line,phase,currentResult='—',output='—')=>{
    const dispatched=['dispatch','assign','break','output','done'].includes(phase),status=item=>!dispatched?'pending':item.value===selectedCase?(phase==='dispatch'?'matched':'selected'):'bypassed';
    const note=item=>!dispatched?'Chờ switch chọn nhánh':item.value===selectedCase?item.value==='default'?'Không có case khớp · chọn default':`Đích nhảy trực tiếp · choice = ${choice}`:item.value==='default'?'Bỏ qua · đã có case khớp':`Bỏ qua · switch nhảy thẳng tới ${selectedCase==='default'?'default':`case ${choice}`}`;
    const variables=[
      ['choice',choice,'Giá trị điều phối',phase==='initialize-choice'||phase==='evaluate'],
      ['case',phase==='dispatch'?selectedCase==='default'?'default':choice:dispatched?'đã chọn':'—','Nhãn được chọn',phase==='dispatch'],
      ['result',currentResult==='—'?'chưa gán':currentResult,'Kết quả nhánh',currentResult!=='—'],
      ['stdout',output==='—'?'chưa in':output,'Đầu ra',output!=='—']
    ];
    if(phase==='done')variables[1]=['return',0,'Kết thúc main',true];
    return editableFrame(label,detail,summary,line,variables,{switchView:{choice,phase,result:currentResult,output,selectedCase,flowLocation:phase==='evaluate'?'selector':phase==='dispatch'||phase==='assign'?'case':phase==='break'?'break':phase==='output'?'stdout':phase==='done'?'return':null,transferLocation:phase==='dispatch'?'case':phase==='assign'||phase==='break'?'result':phase==='output'||phase==='done'?'stdout':null,cases:cases.map(item=>({...item,status:status(item),note:note(item)}))}});
  };
  return[
    make('Gán giá trị cho choice',`Chương trình khởi tạo biến điều phối bằng ${choice}.`,`choice = ${choice}`,4,'initialize-choice'),
    make('Khai báo result','Biến nhận kết quả được tạo và ban đầu là chuỗi rỗng.','result = ""',5,'initialize-result','""'),
    make('Đọc biểu thức switch',`switch đọc choice = ${choice} để chọn đúng một nhãn case.`,`switch (choice) → ${choice}`,6,'evaluate'),
    make(`Nhảy tới ${selectedCase==='default'?'default':`case ${choice}`}`,matched?`Giá trị ${choice} khớp case ${choice}; các nhánh còn lại bị bỏ qua.`:`Không case 1–3 nào khớp ${choice}; luồng chuyển tới default.`,`choice = ${choice} → ${selectedCase==='default'?'default':`case ${choice}`}`,selectedLine,'dispatch'),
    make('Gán kết quả cho nhánh',`Nhánh được chọn gán “${result}” vào result.`,`result = "${result}"`,assignLine,'assign',result),
    make('break thoát switch',`break đưa luồng ra khỏi switch sau khi gán “${result}”.`,'break → ra khỏi switch',breakLine,'break',result),
    make('In kết quả',`cout ghi “${result}” và ký tự xuống dòng ra stdout.`,`stdout = ${result}\\n`,20,'output',result,result),
    make('Kết thúc chương trình','return 0 kết thúc main sau khi kết quả đã được in.','return 0',21,'done',result,result)
  ];
};

completionTraceFactories['do-while']=values=>{
  const threshold=editableNumbers('do-while',values??savedNumberData['do-while'])[0],frames=[],output=[];
  const vars=(count,iteration,condition,active=false)=>[['count',count,'Giá trị hiện tại',active],['lượt',iteration,'Số lần vào thân'],['while',condition,'Kiểm tra sau thân'],['stdout',output.length?output.join('\\n')+'\\n':'chưa in','Đầu ra']];
  const add=(label,detail,summary,line,phase,count,iteration,decision,testCount,location,valueLocation=null,activeStatement='')=>{
    const view={phase,count,iteration,decision,testCount,threshold,outputValues:[...output],flowLocation:location,valueLocation,currentValue:valueLocation==='stdout'?output.at(-1):valueLocation==='body'?count:null,activeStatement};
    frames.push(editableFrame(label,detail,summary,line,vars(count,iteration,decision===null?'chưa kiểm tra':`${testCount} < ${threshold} → ${decision?'đúng':'sai'}`,activeStatement==='increment'||activeStatement==='condition'),{doWhileView:view}));
  };
  add('Khởi tạo count','count bắt đầu bằng 1; thân vòng lặp chưa chạy.','count = 1',3,'initialize',1,0,null,null,null,null);
  add('Vào thân do lần đầu','Lệnh do đưa chương trình vào thân trước khi kiểm tra điều kiện.','do → thân lần 1',4,'body-first',1,1,null,null,'body','body','entry');
  let count=1,iteration=1;
  while(true){
    output.push(count);
    add(`In count = ${count}`,`cout đưa ${count} ra stdout trước khi kiểm tra điều kiện.`,`stdout: ${output.join(', ')}`,5,iteration===1?'output-first':'output-second',count,iteration,null,null,'body','stdout','output');
    count++;
    add(`Tăng count lên ${count}`,`++count đưa giá trị từ ${count-1} lên ${count}; điều kiện sẽ đọc giá trị mới.`,`count: ${count-1} → ${count}`,6,iteration===1?'increment-first':'increment-second',count,iteration,null,null,'body',null,'increment');
    const decision=count<threshold;
    add(`Kiểm tra ${count} < ${threshold}`,decision?`${count} < ${threshold} đúng nên luồng quay lại thân do.`:`${count} < ${threshold} sai nên vòng lặp kết thúc.`,`${count} < ${threshold} → ${decision?'đúng · lặp lại':'sai · thoát vòng'}`,7,decision?'condition-true':'condition-false',count,iteration,decision,count,'condition',decision?'body':null,'condition');
    if(!decision)break;
    iteration++;
  }
  add('Kết thúc chương trình','return 0 kết thúc main sau khi thân do đã chạy ít nhất một lần.','return 0',8,'finish',count,iteration,false,count,'exit',null,'exit');
  return frames;
};

function stringAlgorithmFrame(label,detail,summary,line,vars,view){return editableFrame(label,detail,summary,line,vars,{stringAlgorithmView:view});}
function makeCharFrequencyTrace(pair){
  const [text,target]=pair,chars=Array.from(text),matches=[],frames=[];let count=0;
  const vars=(index,charValue,matched)=>[['i',index??'—','Vị trí đang xét',index!==null],['text[i]',charValue??'—','Ký tự hiện tại',charValue!==null],['target',target,'Ký tự cần đếm',false],['count',count,'Số lần xuất hiện',true]];
  const view=(phase,index=null,output=null)=>({type:'char-frequency',phase,text,target,index,count,matches:[...matches],output});
  frames.push(stringAlgorithmFrame('Khởi tạo bộ đếm',`Chuỗi ${text} cần đếm ký tự ${target}; count bắt đầu bằng 0.`,'count = 0',6,vars(null,null,false),view('initialize')));
  chars.forEach((character,index)=>{
    const match=character===target;if(match){count++;matches.push(index);}
    frames.push(stringAlgorithmFrame(`Xét ${character} ở vị trí ${index}`,`${character} ${match?'bằng':'khác'} ${target}; ${match?'count tăng lên '+count:'count giữ nguyên bằng '+count}.`,`${character} ${match?'==':'!='} ${target} → count = ${count}`,8,vars(index,character,match),view(match?'match':'skip',index)));
  });
  frames.push(stringAlgorithmFrame('In số lần xuất hiện',`cout in ${count} ra stdout rồi xuống dòng.`,`stdout = ${count}`,10,vars(null,null,true),view('output',null,count)));
  frames.push(stringAlgorithmFrame('Kết thúc chương trình','return 0 kết thúc main sau khi kết quả đã được in.','return 0',11,vars(null,null,true),view('done',null,count)));
  return frames;
}
completionTraceFactories['char-frequency']=()=>makeCharFrequencyTrace(editableStringPair('char-frequency'));

function makeAnagramTrace(pair){
  const [first,second]=pair,frames=[],balance={};
  const keys=[...new Set([...(first||''),...(second||'')])];keys.forEach(key=>balance[key]=0);
  const vars=(character=null,same=null)=>[
    ['ch',character??'—','Ký tự đang xử lý',character!==null],
    ['balance',character===null?'0':String(balance[character]??0),'Số dư ký tự hiện tại',character!==null],
    ['đã xét',character===null?'—':`${character}`,'Ký tự đang cập nhật',character!==null],
    ['same',same===null?'chưa so':same,'Hai chuỗi có cùng tần suất',same!==null]
  ];
  const add=(label,detail,summary,line,phase,activeString=null,index=null,same=null,output=null)=>{
    const currentKey=activeString===null?null:(activeString==='first'?first:second)[index];
    frames.push(stringAlgorithmFrame(label,detail,summary,line,vars(currentKey,same),{type:'anagram',phase,first,second,activeString,index,balance:{...balance},currentKey,same,output}));
  };
  add('Khởi tạo số dư ký tự',`Hai chuỗi ${first} và ${second} được so sánh bằng bộ đếm tần suất.`,'balance = 0',8,'initialize');
  for(let index=0;index<first.length;index++){
    const ch=first[index];balance[ch]=(balance[ch]||0)+1;
    add(`Cộng ký tự ${ch} của chuỗi đầu`,`first[${index}] là ${ch}; balance[${ch}] tăng lên ${balance[ch]}.`,`balance[${ch}] = ${balance[ch]}`,9,'count-first','first',index);
  }
  for(let index=0;index<second.length;index++){
    const ch=second[index];balance[ch]=(balance[ch]||0)-1;
    add(`Trừ ký tự ${ch} của chuỗi sau`,`second[${index}] là ${ch}; balance[${ch}] giảm xuống ${balance[ch]}.`,`balance[${ch}] = ${balance[ch]}`,10,'subtract-second','second',index);
  }
  const same=Object.values(balance).every(value=>value===0);
  add('So sánh các tần suất',same?'Mọi số dư đều bằng 0 nên hai chuỗi là anagram.':'Có ít nhất một số dư khác 0 nên hai chuỗi không phải anagram.',`same = ${same}`,11,'compare',null,null,same);
  add('In kết quả',`cout in ${same?'true':'false'} ra stdout rồi xuống dòng.`,`stdout = ${same}`,12,'output',null,null,same,same);
  add('Kết thúc chương trình','return 0 kết thúc main sau khi đã in kết quả.','return 0',13,'done',null,null,same,same);
  return frames;
}
completionTraceFactories.anagram=()=>makeAnagramTrace(editableStringPair('anagram'));

function makeSubstringTrace(pair){
  const [text,pattern]=pair,frames=[];let found=-1;
  const vars=(start,j,character=null,terminal=null)=>{
    if(terminal==='output')return[['found',found,'Chỉ số đầu tiên hoặc -1',true],['start',start,'Vị trí tìm thấy',found>=0],['stdout',String(found),'Kết quả được in',true],['return','chưa chạy','main() chưa kết thúc',false]];
    if(terminal==='done')return[['found',found,'Chỉ số đầu tiên hoặc -1',true],['stdout',String(found),'Kết quả đã in',true],['return',0,'main() đã kết thúc',true]];
    return[['start',start,'Vị trí bắt đầu cửa sổ',true],['j',j,'Ký tự trong pattern',j!==null],['text[start+j]',character??'—','Ký tự đang so sánh',character!==null],['found',found,'Chỉ số đầu tiên hoặc -1',true]];
  };
  const view=(phase,start=0,j=0,output=null)=>({type:'substring-search',phase,text,pattern,start,j,found,output});
  frames.push(stringAlgorithmFrame('Khởi tạo vị trí tìm kiếm',`text là ${text}, pattern là ${pattern}; found bắt đầu bằng -1.`,`start = 0 · found = -1`,7,vars(0,0),view('initialize')));
  let matched=false;
  for(let start=0;start+pattern.length<=text.length;start++){
    let j=0;
    while(j<pattern.length&&text[start+j]===pattern[j]){
      const character=text[start+j];
      const nextJ=j+1;
      frames.push(stringAlgorithmFrame(`Khớp ký tự ở vị trí ${start+j}`,`text[${start}+${j}] và pattern[${j}] đều là ${character}; j tăng lên ${nextJ}.`,`${character} == ${character} · j = ${nextJ}`,11,vars(start,nextJ,character),view('compare',start,j)));
      j=nextJ;
    }
    if(j===pattern.length){
      found=start;matched=true;
      frames.push(stringAlgorithmFrame(`Ghi nhận vị trí khớp đầu tiên`,`Đủ ${pattern.length} ký tự; found nhận ${start} rồi dừng tìm kiếm.`,`found = ${start} · break`,13,vars(start,j),view('found',start,j)));
      break;
    }
    if(j<pattern.length&&start+j<text.length){
      const character=text[start+j];
      frames.push(stringAlgorithmFrame(`Ký tự khác tại cửa sổ ${start}`,`text[${start+j}] là ${character}, khác pattern[${j}] là ${pattern[j]}; bỏ cửa sổ này.`,`${character} != ${pattern[j]} · cửa sổ ${start} sai`,11,vars(start,j,character),view('mismatch',start,j)));
    }
    frames.push(stringAlgorithmFrame(`Kiểm tra cửa sổ ${start}`,`${j} ${j===pattern.length?'=':'!='} ${pattern.length}; ${j===pattern.length?'đã đủ pattern.':'chưa khớp toàn bộ mẫu.'}`,`${j} ${j===pattern.length?'=':'!='} ${pattern.length} → ${j===pattern.length?'đã khớp':'chưa đủ pattern'}`,12,vars(start,j),view('not-found',start,j)));
    const next=start+1;
    if(next+pattern.length<=text.length){
      frames.push(stringAlgorithmFrame(`Trượt sang vị trí ${next}`,`++start đưa cửa sổ tới vị trí ${next}; j sẽ đặt lại 0.`,`start = ${next} · j = 0`,15,vars(next,0),view('advance',next,0)));
    }
  }
  if(!matched&&text.length<pattern.length||!matched&&text.length-pattern.length>=0&&frames.at(-1)?.scene?.stringAlgorithmView?.phase!=='advance'){
    frames.push(stringAlgorithmFrame('Hết vị trí cần thử','Không còn cửa sổ nào đủ dài cho pattern; found vẫn bằng -1.','while → sai · không còn cửa sổ',9,vars(Math.max(0,text.length-pattern.length+1),0),view('no-window',Math.max(0,text.length-pattern.length+1),0)));
  }
  frames.push(stringAlgorithmFrame('In chỉ số tìm thấy',`cout ghi ${found} ra stdout rồi xuống dòng.`,`stdout = ${found}`,17,vars(found>=0?found:0,pattern.length,null,'output'),view('output',Math.max(0,found),pattern.length,found)));
  frames.push(stringAlgorithmFrame('Kết thúc main','return 0 kết thúc chương trình sau khi đã in kết quả.','return 0',18,vars(found>=0?found:0,pattern.length,null,'done'),view('done',Math.max(0,found),pattern.length,found)));
  return frames;
}
completionTraceFactories['substring-search']=()=>makeSubstringTrace(editableStringPair('substring-search'));

const defaultEditableCode=getConfigurableLessonCode;
getConfigurableLessonCode=function(id,values){
  const [a,b]=editableNumbers(id,values);
  if(id==='variables')return[
    `int age = ${a};`,'double height = 1.62;',"char grade = 'A';",'bool passed = true;',"cout << age << ' ' << height << ' ' << grade << ' ' << boolalpha << passed << '\\n';",'return 0;'
  ];
  if(id==='casts')return[
    `int whole = ${a} / ${b};`,`double exact = static_cast<double>(${a}) / ${b};`,'const double pi = 3.14159;',"cout << whole << ' ' << exact << ' ' << pi << '\\n';",'return 0;'
  ];
  if(id==='scope')return[
    `int score = ${a};`,'if (true) {',`    int score = ${b};`,'    cout << score;','}', 'cout << score;','return 0;'
  ];
  if(id==='base-summary')return[
    `int price = ${a};`,`int count = ${b};`,'int total = price * count;','cout << total;','return 0;'
  ];
  if(id==='switch-case')return switchCaseCode.map(line=>line==='    int choice = 3;'?`    int choice = ${a};`:line);
  if(id==='do-while')return doWhileCode.map(line=>line==='    } while (count < 3);'?`    } while (count < ${a});`:line);
  if(id==='char-frequency'){
    const [text,target]=editableStringPair(id);
    return ['#include <iostream>','#include <string>','using namespace std;','int main() {',`    const string text = "${text}";`,`    const char target = '${target}';`,'    int count = 0;','    for (int i = 0; i < static_cast<int>(text.size()); ++i) {','        if (text[i] == target) ++count;','    }',"    cout << count << '\\n';",'    return 0;','}'];
  }
  if(id==='anagram'){
    const [first,second]=editableStringPair(id);
    return ['#include <algorithm>','#include <array>','#include <iostream>','#include <string>','using namespace std;','int main() {',`    const string first = "${first}";`,`    const string second = "${second}";`,'    array<int, 128> balance{};',"    for (char ch : first) ++balance[static_cast<unsigned char>(ch)];","    for (char ch : second) --balance[static_cast<unsigned char>(ch)];",'    const bool same = all_of(balance.begin(), balance.end(), [](int value) { return value == 0; });',"    cout << boolalpha << same << '\\n';",'    return 0;','}'];
  }
  if(id==='substring-search'){
    const [text,pattern]=editableStringPair(id);
    return ['#include <iostream>','#include <string>','using namespace std;','int main() {',`    const string text = "${text}";`,`    const string pattern = "${pattern}";`,'    int found = -1;','    int start = 0;','    int j = 0;','    while (start + static_cast<int>(pattern.size()) <= static_cast<int>(text.size())) {','        j = 0;','        while (j < static_cast<int>(pattern.size()) && text[start + j] == pattern[j]) ++j;','        if (j == static_cast<int>(pattern.size())) {','            found = start; break;','        }','        ++start;','    }',"    cout << found << '\\n';",'    return 0;','}'];
  }
  return defaultEditableCode(id,values);
};

const defaultPythonSpecialProgram=pythonSpecialProgram;
pythonSpecialProgram=function(id,values,cppProgram){
  const nums=editableNumbers(id,values),[a,b]=nums;
  if(id==='variables')return pythonOverride(['if __name__ == "__main__":',`    age = ${a}`,'    height = 1.62','    grade = "A"','    passed = True','    print(age, height, grade, str(passed).lower(), sep=" ")','    # Python returns normally after printing.'],cppProgram,[['int main()','if __name__'],['int age =','age ='],['double height =','height ='],["char grade =",'grade ='],['bool passed =','passed ='],['cout << age','print(age'],['return 0;','# Python returns']]);
  if(id==='casts')return pythonOverride([`a, b = ${a}, ${b}`,'whole = int(a / b)  # C++ chia nguyên, cắt về 0','exact = a / b','pi = 3.14159','print(f"{whole} {exact:.6g} {pi:.6g}")','# Python returns normally after printing.'],cppProgram,[['int whole','whole ='],['double exact','exact ='],['const double pi','pi ='],['cout << whole','print(f"'],['return 0;','# Python returns']]);
  if(id==='scope')return pythonOverride([`score = ${a}`,'if True:',`    inner_score = ${b}`,'    print(inner_score, end="")','# C++ hết vòng đời biến cục bộ khi đóng khối; Python if không tạo scope mới.','print(score, end="")','# Python returns normally after printing.'],cppProgram,[['int score =','score ='],['if (true)','if True:'],['int score =','inner_score ='],['cout << score;','print(inner_score'],['}','# C++ hết vòng đời'],['cout << score;','print(score'],['return 0;','# Python returns']]);
  if(id==='base-summary')return pythonOverride(['if __name__ == "__main__":',`    price = ${a}`,`    count = ${b}`,'    total = price * count','    print(total, sep="", end="")','    # Python returns normally after printing.'],cppProgram,[['int main()','if __name__'],['int price =','price ='],['int count =','count ='],['int total =','total = price * count'],['cout << total;','print(total'],['return 0;','# Python returns normally']]);
  if(id==='switch-case')return pythonOverride(['# Python 3.10+: match/case.',`choice = ${a}`,'result = ""','match choice:','    case 1:','        result = "Thứ Hai"','        # Không cần break.','    case 2:','        result = "Thứ Ba"','        # Không cần break.','    case 3:','        result = "Thứ Tư"','        # Không cần break.','    case _:','        result = "Không hợp lệ"','        # Không cần break.','print(result)','# C++ return 0 kết thúc main.'],cppProgram,[['int choice =','choice ='],['string result;','result ='],['switch (choice)','match choice:'],['case 1:','case 1:'],['result = "Thứ Hai"','result = "Thứ Hai"'],['break;','# Không cần break.'],['case 2:','case 2:'],['result = "Thứ Ba"','result = "Thứ Ba"'],['break;','# Không cần break.'],['case 3:','case 3:'],['result = "Thứ Tư"','result = "Thứ Tư"'],['break;','# Không cần break.'],['default:','case _:'],['result = "Không hợp lệ"','result = "Không hợp lệ"'],['break;','# Không cần break.'],['cout << result','print(result)'],['return 0;','# C++ return 0']]);
  if(id==='do-while')return pythonOverride(['# Python không có do-while; kiểm tra sau thân.','count = 1','while True:','    print(count)','    count += 1',`    if count >= ${a}:`,'        break','# C++ return 0 kết thúc main.'],cppProgram,[['int count =','count ='],['do {','while True:'],['cout << count','print(count)'],['++count;','count +='],['} while (count <','if count >='],['return 0;','# C++ return 0']]);
  if(id==='char-frequency'){
    const [text,target]=editableStringPair(id);
    return pythonOverride([`text = "${text}"`,`target = "${target}"`,'count = 0','for i, char in enumerate(text):','    if char == target:','        count += 1','print(count)','# C++ return 0 kết thúc main.'],cppProgram,[['const string text','text ='],['const char target','target ='],['int count = 0','count = 0'],['for (int i','for i, char'],['if (text[i] == target)','if char == target:'],['cout << count','print(count)'],['return 0;','# C++ return 0']]);
  }
  if(id==='anagram'){
    const [first,second]=editableStringPair(id);
    return pythonOverride([`first = "${first}"`,`second = "${second}"`,'balance = {}','for char in first:','    balance[char] = balance.get(char, 0) + 1','for char in second:','    balance[char] = balance.get(char, 0) - 1','same = all(value == 0 for value in balance.values())','print("true" if same else "false")','# C++ return 0 kết thúc main.'],cppProgram,[['const string first','first ='],['const string second','second ='],['balance{}','balance = {}'],['for (char ch : first)','for char in first:'],['++balance','balance[char] ='],['for (char ch : second)','for char in second:'],['--balance','balance[char] ='],['const bool same','same = all('],['cout << boolalpha','print("true"'],['return 0;','# C++ return 0']]);
  }
  if(id==='substring-search'){
    const [text,pattern]=editableStringPair(id);
    return pythonOverride([`text = "${text}"`,`pattern = "${pattern}"`,'found = -1','start = 0','j = 0','while start + len(pattern) <= len(text):','    j = 0','    while j < len(pattern) and text[start + j] == pattern[j]:','        j += 1','    if j == len(pattern):','        found = start','        break','    start += 1','print(found)','# C++ return 0 kết thúc main.'],cppProgram,[['const string text','text ='],['const string pattern','pattern ='],['int found = -1','found = -1'],['int start = 0','start = 0'],['int j = 0','j = 0'],['while (start +','while start +'],['j = 0;','j = 0'],['while (j <','while j <'],['++j;','j += 1'],['if (j ==','if j =='],['found = start','found = start'],['break;','break'],['++start;','start += 1'],['cout << found','print(found)'],['return 0;','# C++ return 0']]);
  }
  return defaultPythonSpecialProgram(id,values,cppProgram);
};
