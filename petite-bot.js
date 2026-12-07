(()=>{
'use strict';
const $=(s,p=document)=>p.querySelector(s);
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b};
const normalize=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}ㄱ-ㅎㅏ-ㅣ\s]/gu,'').replace(/\s+/g,' ').trim();
const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const tails=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
function jamo(s,onlyInitial=false){return [...normalize(s).replace(/\s/g,'')].map(ch=>{const d=ch.charCodeAt(0)-44032;if(d<0||d>11171)return ch;const a=initial[Math.floor(d/588)];return onlyInitial?a:a+vowels[Math.floor(d%588/28)]+tails[d%28].trim()}).join('')}
function similarity(a,b){a=jamo(a);b=jamo(b);if(!a||!b)return 0;const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const old=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old}}return 1-d[b.length]/Math.max(a.length,b.length)}
function match(text,word){const a=normalize(text),b=normalize(word);if(!b)return 0;if(a===b)return 1;if(a.includes(b))return .94;if(/^[ㄱ-ㅎ]+$/.test(a)&&a.length>1&&jamo(b,true)===a)return .9;if(b.length<2)return 0;const tokens=a.split(' ');return Math.max(...tokens.map(x=>similarity(x,b)),similarity(a,b))*.9}
const intents={
 hello:['안녕','안뇽','하이','좋은 아침','왔어','ㅎㅇ','오랜만'],
 bye:['잘 자','잘자','바이','잘 가','갈게','굿나잇','내일 봐'],
 food:['밥','먹었어','먹었냐','배고파','뭐 먹','식사','점심','저녁'],
 tired:['피곤','졸려','잠 와','힘들','지쳤','아파','몸살','쉬고 싶'],
 upset:['슬퍼','속상','짜증','화나','울고','우울','외로','서러'],
 happy:['좋아','기뻐','행복','신나','재밌','웃겨','ㅋㅋ','ㅎㅎ'],
 thanks:['고마워','감사','ㄱㅅ','고맙'],
 sorry:['미안','잘못했','죄송','사과'],
 miss:['보고 싶','보고싶','그리워','생각났'],
 ask:['뭐 해','뭐해','뭐함','어디야','뭐 하','어딨어','왜','어떻게','누구','무슨'],
 memory:['기억해','기억나','기억하','전에 말','아까 말'],
 affection:['사랑해','좋아해','좋아하'],
 agree:['응','ㅇㅇ','그래','알겠','맞아','오케이'],
 deny:['아니','싫어','안 돼','안돼','ㄴㄴ'],
};
const banks={
 cold:{hello:['왔어?','그래. 왔네.','무슨 일이야.'],bye:['잘 자.','그래. 푹 쉬어.','내일 봐.'],food:['밥은 챙겨 먹었어?','뭐라도 먹어.','끼니는 거르지 말고.'],tired:['오늘은 좀 쉬어.','무리하지 마.','피곤하면 그만하고 자.'],upset:['무슨 일이 있었는데.','천천히 말해 봐.','듣고 있어.'],happy:['그렇게 좋냐.','그래. 다행이네.','재밌었나 보네.'],thanks:['별말을.','그래.','됐어.'],sorry:['알았어.','다음부터 그러지 마.','괜찮아.'],miss:['그래. 여기 있어.','그랬어?','무슨 일 있었어?'],ask:['뭐가 궁금한데.','지금은 네 말 듣고 있어.','조금 더 말해 봐.'],memory:['기억할 만한 건 적어 둬.','어떤 얘기였지.'],affection:['알고 있어.','그래. 고마워.','그런 말을 갑자기 하네.'],agree:['그래.','알았어.','응.'],deny:['뭐가 싫은데.','알았어.','그럼 다른 얘기 해.'],fallback:['그래서?','조금 더 자세히 말해 봐.','무슨 뜻이야.','듣고 있어.']},
 warm:{hello:['안녕! 오늘은 어땠어?','왔구나. 반가워!','뭐 하고 있었어?'],bye:['잘 자! 좋은 꿈 꿔.','푹 쉬고 내일 봐.','오늘도 수고했어.'],food:['뭐 맛있는 거 먹었어?','밥부터 챙겨 먹자!','먹고 싶은 거 있어?'],tired:['많이 피곤했구나. 좀 쉬자.','오늘 무리한 거 아니야?','따뜻하게 쉬어.'],upset:['무슨 일 있었어?','속상했겠다. 얘기해 줘.','천천히 말해도 돼.'],happy:['오, 진짜? 더 말해 줘!','다행이다!','나도 궁금해졌어.'],thanks:['뭘 그런 걸!','도움 됐다니 다행이야.'],sorry:['괜찮아.','말해 줘서 고마워.'],miss:['그랬구나! 무슨 일 있었어?','여기 있어. 얘기할래?'],ask:['어떤 게 궁금해?','지금은 네 얘기 듣고 있어!'],memory:['어떤 얘기였는지 알려 줘.','기억할 내용은 적어 둘 수 있어.'],affection:['고마워!','그렇게 말해 주니 기쁘네.'],agree:['응응!','좋아!'],deny:['알았어! 다른 거 할까?','뭐가 마음에 안 들었어?'],fallback:['응, 더 얘기해 줘.','그랬구나! 그래서?','어떤 뜻인지 조금만 더 알려 줘.']},
 playful:{hello:['오~ 왔네?','뭐야, 이제 왔어?','안녕! 뭐 하고 왔는데?'],bye:['그래그래, 이불 잘 덮고 자~','잘 자. 내일 또 보자!'],food:['뭐 먹었는데? 나도 궁금하네.','밥은 먹고 놀아야지~'],tired:['오늘 좀 빡셌나 봐? 쉬어, 쉬어.','졸리면 자야지. 버티지 말고.'],upset:['어라. 무슨 일이야?','장난은 잠깐 접을게. 말해 봐.'],happy:['ㅋㅋㅋ 진짜?','오~ 좋네!','그래서 다음은?'],thanks:['에이, 별거 아니지~','천만에!'],sorry:['알았어, 알았어.','다음엔 말해 줘~'],miss:['오, 갑자기? 무슨 일이야?','그래서 이렇게 왔어?'],ask:['뭐가 그렇게 궁금해~?','지금? 네 말 듣고 있잖아.'],memory:['오, 어떤 얘기였더라?','기억해 둘 내용 알려 줘~'],affection:['갑자기 그런 말 하네?','고마워~'],agree:['오케이~','그렇지!'],deny:['앗, 알았어.','그럼 뭐 할까?'],fallback:['오~ 그래서?','잠깐, 그게 무슨 뜻인데?','ㅋㅋ 더 말해 봐.']},
 formal:{hello:['안녕하세요.','오셨군요. 오늘은 어떠셨나요?'],bye:['편히 주무세요.','내일 뵙겠습니다.'],food:['식사는 하셨나요?','끼니를 잘 챙기세요.'],tired:['무리하지 마시고 쉬세요.','오늘은 일찍 쉬시는 게 좋겠습니다.'],upset:['무슨 일이 있으셨나요?','천천히 말씀해 주세요.'],happy:['다행입니다.','그 이야기를 조금 더 듣고 싶네요.'],thanks:['별말씀을요.','도움이 되었다니 다행입니다.'],sorry:['괜찮습니다.','알겠습니다.'],miss:['그러셨군요. 무슨 일 있으셨나요?'],ask:['어떤 점이 궁금하신가요?','지금은 말씀을 듣고 있습니다.'],memory:['어떤 이야기였나요?'],affection:['고맙습니다.'],agree:['알겠습니다.','네.'],deny:['그렇군요. 다른 이야기를 할까요?'],fallback:['조금 더 자세히 말씀해 주세요.','듣고 있습니다.']}
};
const defaultState=()=>({bots:[],active:'',chats:{},notes:{},last:{},mood:{},pending:{},rooms:[{id:'main',name:'본편',phase:'early'}],activeRoom:'main'});
let context=null,dialog=null,state=defaultState(),storageKey='',lang=false;
function read(){try{const d=JSON.parse(localStorage.getItem(storageKey)||'{}');state={...defaultState(),...d};if(!Array.isArray(state.bots))state.bots=[];if(!Array.isArray(state.rooms)||!state.rooms.length)state.rooms=defaultState().rooms;if(!state.rooms.some(x=>x.id===state.activeRoom))state.activeRoom=state.rooms[0].id;if(!d.rooms&&state.bots.find(b=>b.id==='left')?.phase)state.rooms[0].phase=state.bots.find(b=>b.id==='left').phase}catch{state=defaultState()}}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));return true}catch{const notice=dialog&&$('#petite-bot-notice',dialog);if(notice)notice.textContent='이 기기에 저장할 공간이 부족해.';return false}}
function botFor(){return state.bots.find(x=>x.id===(context?.role?'left':state.active))||state.bots[0]}
function currentRoom(){return state.rooms.find(r=>r.id===state.activeRoom)||state.rooms[0]}
function conversationKey(roomId,botId){return roomId==='main'?botId:roomId+':'+botId}
function roomBot(bot,room){return {...bot,phase:room.phase||'early'}}
const replyTimers=new Map();
let visibleChat=null;
function replyDelay(text,speed='natural'){
 if(speed==='instant')return 0;
 const n=Array.from(String(text)).length, punctuation=(String(text).match(/[.!?。…\n]/g)||[]).length;
 const base=650+Math.min(10000,n*58)+Math.min(1200,punctuation*95)+Math.random()*900;
 return Math.round(Math.min(16000,Math.max(650,base*(speed==='fast'?.5:speed==='slow'?1.6:1))));
}
function finishReply(key){
 const p=state.pending[key];if(!p)return;
 if(p.note){const notes=state.notes[key]||(state.notes[key]=[]);if(!notes.includes(p.note))notes.push(p.note);if(notes.length>50)notes.shift()}
 state.last[key]=p.raw;state.mood[key]=p.mood;
 const h=state.chats[key]||(state.chats[key]=[]),b={role:'bot',text:p.text};h.push(b);if(h.length>300)h.splice(0,h.length-300);
 delete state.pending[key];save();
 if(visibleChat?.key===key&&visibleChat.storage===storageKey&&visibleChat.chat.isConnected){const v=visibleChat;v.chat.querySelector('.petite-bot-typing')?.remove();v.bubble(b);v.send.disabled=false;v.chat.scrollTop=v.chat.scrollHeight}
}
function scheduleReply(key){
 const p=state.pending[key];if(!p)return;
 const storage=storageKey,id=storage+'|'+key;
 if(replyTimers.has(id))return;
 const timer=setTimeout(()=>{replyTimers.delete(id);if(storageKey===storage&&state.pending[key]?.due===p.due)finishReply(key)},Math.max(0,p.due-Date.now()));
 replyTimers.set(id,timer);
}
function cancelReply(key){const id=storageKey+'|'+key;if(replyTimers.has(id)){clearTimeout(replyTimers.get(id));replyTimers.delete(id)}delete state.pending[key]}
function typingBubble(chat,bot){
 if(chat.querySelector('.petite-bot-typing'))return;
 const row=el('div','','petite-bot-typing');row.setAttribute('role','status');row.setAttribute('aria-label',bot.name+' 입력 중');
 const dots=el('span','','petite-bot-dots');for(let i=0;i<3;i++)dots.append(el('i'));row.append(dots,el('small',bot.name+' 입력 중'));chat.append(row);chat.scrollTop=chat.scrollHeight;
}
const formats=[['chat','짧은 채팅','短いチャット'],['dialogue','긴 대화','長い会話'],['roleplay','대사 + 지문','台詞と描写'],['story','장문 서술','長文描写']];
function roomFormat(room){return formats.some(f=>f[0]===room.format)?room.format:'chat'}
function roleFor(p){
 const left=p.theme?.leftName||'',right=p.theme?.rightName||'',title=p.title||'';
 if(p.id==='99218b68-7440-4747-8bb2-b4b5be5df612'||/자공자수|자공.?자수|불로/.test(title))return {key:'master',bot:'A',user:'B',userLabel:'B · 제자',botLabel:'A · 스승',address:'',personality:'절제된 말투. 관찰하고 평가하며 필요한 말만 한다. 칭찬에 인색하고 감정이나 정체를 쉽게 드러내지 않는다.'};
 if(/주영|여운/.test(left+' '+right)||/연상.?연하/.test(title))return {key:'jooyoung',bot:'허주영',user:'심여운',userLabel:'심여운 · 연하',botLabel:'허주영 · 연상',address:'여운아',personality:'감정 표현에 서툴고 관찰한 사실로 판단한다. 무심하고 간결하다. 과장된 위로나 다정한 수식어를 사용하지 않는다.'};
 return null;
}
function seedBots(p){const role=roleFor(p);if(role)return [{id:'left',name:role.bot,style:'cold',role:role.key,address:role.address,personality:role.personality,rules:'',facts:'',examples:'',phase:'early'}];return [{id:'left',name:p.theme?.leftName||'왼쪽 캐릭터',style:'cold',address:'',personality:'',rules:'',facts:'',examples:''},{id:'right',name:p.theme?.rightName||'오른쪽 캐릭터',style:'playful',address:'',personality:'',rules:'',facts:'',examples:''}]}
function lockRole(p){
 const role=roleFor(p);if(!role)return;
 let bot=state.bots.find(b=>b.id==='left');
 if(!bot){bot=seedBots(p)[0];state.bots.unshift(bot)}
 if(!bot.role){const old=role.key==='jooyoung'?'뭐해|머해 => 일하고 있어.|왜.\n주영 씨|주영씨 => 왜.':'스승님|선생님 => 무슨 일이냐.|말해 보아라.';if(bot.rules===old)bot.rules='';bot.address=role.address;bot.personality=role.personality;}
 Object.assign(bot,{name:role.bot,role:role.key,style:'cold',phase:bot.phase||'early'});state.active='left';save();
}
const roleBanks={
 jooyoung:{hello:['왔어?','어.','왔네.'],bye:['그래. 잘 자.','내일 봐.','알았어.'],food:['먹었어. 너는.','밥은 먹었어?','아직이면 뭐라도 먹어.'],tired:['얼마나 잤는데.','그럼 자.','오늘은 일찍 쉬어.'],upset:['무슨 일 있었어.','왜.','무슨 얘긴지부터 말해 봐.'],happy:['그래?','다행이네.','뭐가 그렇게 웃겨.'],thanks:['응.','별거 아니야.'],sorry:['알았어.','됐어.'],miss:['무슨 일 있었어?','지금 어디야.'],ask:['어떤 걸 물어보는 거야.','내가 어떻게 답해 주면 돼.','그게 궁금했어?'],memory:['어떤 얘기.','말해 봐.'],affection:['나도 좋아해.','알아.'],agree:['그래.','알았어.'],deny:['그럼 어떻게 하고 싶은데.','알았어. 안 해도 돼.'],fallback:['그 얘기 조금 더 해 봐.','네가 어떻게 생각하는지 궁금한데.','무슨 일이 있었던 거야.','앞뒤를 조금 더 설명해 줘.']},
 master:{hello:['왔느냐.','무슨 일이냐.','용건이 있나.'],bye:['가 보거라.','내일 보지.','그래.'],food:['식사는 거르지 마라.','때가 되었나.'],tired:['오늘 수련은 여기까지 하지.','쉬어라. 무리할 필요는 없다.'],upset:['무슨 일이 있었지.','말해 보거라.'],happy:['그런가.','무엇이 그리 즐겁지.'],thanks:['됐으니 돌아가거라.','그럴 것 없다.'],sorry:['다음부터 주의해라.','실수한 이유부터 생각해 보아라.'],miss:['무슨 일로 찾아왔지.','용건이 있느냐.'],ask:['어느 부분을 말하는 거지.','질문을 명확히 해라.'],memory:['무엇을 말하는 거지.'],affection:['쓸데없는 소리 하지 마라.','그만하고 본론을 말해라.'],agree:['그래.','그리해라.'],deny:['이유는.','그렇다면 설명해 보거라.'],fallback:['……무슨 뜻이지.','용건을 말해라.','그래서.']},
 estranged:{hello:['무슨 일이지.','용건만 말해.'],bye:['가.','그래.'],food:['알아서 해라.','네가 신경 쓸 일은 아니다.'],tired:['수련은 그만해라.','쉬어라.'],upset:['무슨 일이지.','무슨 말을 하려는 거지.'],happy:['그런가.','그래.'],thanks:['됐다.'],sorry:['그만해라.','알았다.'],miss:['쓸데없는 말은 그만해.','무슨 용건이지.'],ask:['알아서 뭐하게.','왜 묻지.'],memory:['그 얘기는 하지 마라.'],affection:['쓸데없는 짓 하지 마.','그만해라.'],agree:['그래.'],deny:['그런가.','알았다.'],fallback:['……그래서.','용건은.','무슨 뜻이지.']}
};
function characterSpecific(bot,text,normalized,prev,history=[]){
 if(bot.role==='jooyoung'){
  const s=normalized.replace(/\s/g,''),last=history.filter(x=>x.role==='user').slice(-2,-1)[0]?.text||'',prior=normalize(last).replace(/\s/g,'');
  const kiss=/뽀뽀|뽀뽑|뽀뿌|뽑뽀|뽀뽀오|입맞춤|쪽쪽|^쪽$|^ㅃㅃ$|키스/;
  const request=/해줘|해주|해요|할래|하자|해도|해줄|해봐|하고싶|주세요|할까|원해|^뽀뽀$|^쪽$|^ㅃㅃ$/;
  if(/그만|하지마|싫어|안할래|안해도/.test(s)&&kiss.test(s))return ['알았어. 안 할게.','그래. 싫으면 안 해도 돼.'];
  if(kiss.test(s)){
   if(/왜안|안해줘|안해주|해주기싫|싫어요|싫어해/.test(s))return ['싫다고 한 적은 없는데.','그런 뜻으로 한 말 아니야.'];
   if(/해도돼|해도되|해도괜찮/.test(s))return ['응. 괜찮아.','그래. 물어볼 필요까지는 없는데.'];
   if(request.test(s))return ['그래. 이리 와.','응. 와.','알았어. 잠깐만.'];
   if(/했|하네|받았|해줬|해주셨/.test(s))return ['그렇게 좋아?','아까도 했잖아.','표정이 다르네.'];
   return ['뽀뽀해 달라는 거야?','하고 싶으면 그렇게 말하면 되잖아.'];
  }
  if(kiss.test(prior)&&/^(왜|왜요|진짜|진짜요|한번더|또|더|싫어요|싫어|됐어요|삐졌어|삐졌어요|안해줘요|해줘요|해줘|빨리|빨리요)$/.test(s)){
   if(/싫|됐|삐졌/.test(s))return ['알았어. 그만할게.','그런 뜻으로 한 말 아니었어.'];
   if(/왜/.test(s))return ['싫어서 그런 건 아니야.','갑자기 물어보니까 그렇지.'];
   if(/진짜/.test(s))return ['응. 거짓말할 이유 없잖아.','그래.'];
   return ['알았어.','그래. 이리 와.'];
  }
  if(/안아줘|안아주|안겨도|안아도|안고싶|포옹/.test(s))return ['그래. 와.','그냥 와도 되는데.','무슨 일 있어?'];
  if(/손잡|손잡아|손내밀/.test(s))return ['응. 손 줘.','그래.'];
  if(/사랑하지않|안사랑|나안좋아|나싫어|나를싫어|마음변했|마음변한/.test(s))return ['그렇게 생각할 이유가 있었어?','아니. 그런 말 한 적 없어.','좋아해. 뭐 때문에 그렇게 생각하는데.'];
  if(/나좋아해|저좋아해|좋아해요나|사랑해요저|저사랑해|나사랑해|얼마나좋아|얼마나사랑/.test(s))return ['좋아해. 아니었으면 만나지 않았겠지.','응. 굳이 다시 확인해야 돼?','좋아한다고 했잖아.'];
  if(/사랑해|좋아해/.test(s))return ['나도.','응. 나도 좋아해.','알아. 표정 보면 알겠어.'];
  if(/보고싶|그리웠/.test(s))return ['지금 어디야.','언제 볼 수 있는데.','오늘 볼래?'];
  if(/귀여워|잘생겼|예뻐|이뻐|멋있/.test(s))return ['갑자기 그런 말은 왜 해.','그렇게 생각해?','네 눈에는 그런가 보네.'];
  if(/데이트|놀러가|같이놀|영화보|산책/.test(s))return ['언제 갈 건데.','시간 맞으면 가자.','어디 가고 싶은데.'];
  if(/삐졌|서운|섭섭|토라졌|속상/.test(s))return ['뭐 때문에 서운했어.','내가 뭘 잘못했는지 말해 줘.','그런 뜻은 아니었어.'];
  if(/헤어지|헤어져|그만만나/.test(s))return ['왜. 이유부터 듣고 싶어.','지금 한 말 진심이야?','그렇게 생각한 이유가 뭔데.'];
  if(/질투|다른사람|다른남자/.test(s))return ['누구 얘기하는 건데.','상황부터 말해 봐.','왜 그걸 나한테 물어봐.'];
  if(/^(주영씨|주영씨이+|주영씨요|저기요)$/.test(s))return ['왜. 여운아.','불렀어?','응. 말해.'];
  if(/^(형|형아)$/.test(s))return ['주영 씨라고 불렀잖아.','왜 갑자기 그렇게 불러.'];
  if(/카페|알바|퇴근|언제와|몇시에와|언제끝나/.test(s))return ['시간 확인하고 말해 줄게.','기다리고 있어?','일정 확인해 보고 연락할게.'];
  if(/밥먹었|뭐먹었|식사했/.test(s))return ['너는 먹었어?','먹을 거야. 너부터 챙겨.','뭐 먹었는데.'];
  if(/배고파|배고프|밥먹고싶/.test(s))return ['뭐 먹고 싶은데.','끼니 안 먹었어?','그럼 밥부터 먹어.'];
  if(/아파|아프|다쳤|열나|머리아파/.test(s))return ['어디가 아픈데.','언제부터 그랬어.','얼마나 아파.'];
  if(/잠안와|잠이안와|못자겠/.test(s))return ['아까 커피 마셨어?','무슨 생각 하는데.','불 끄고 누워 봐.'];
  if(/자러|잘자|굿나잇|졸려/.test(s))return ['그래. 푹 자.','알았어. 내일 연락해.','폰 내려놓고 자.'];
  if(/뭐해|머해|뭐함|뭐하고|뭘해/.test(s))return ['별거 안 해. 너는.','잠깐 쉬고 있어.','왜. 할 말 있어?'];
  if(/화났|화난|화나신|기분나빠/.test(s))return ['아니. 왜 그렇게 생각했는데.','그렇게 보였어?','화난 건 아니야.'];
  if(/칭찬|잘했|잘했어|잘했죠/.test(s))return ['뭘 했는데. 보여 줘 봐.','그래. 잘했네.','네가 만족하면 된 거 아니야?'];
  if(/그림|그렸|커미션|과제|숙제|시험|학교|공부/.test(s))return ['어느 정도 했는데.','끝났어?','보여 줄 수 있어?'];
  if(/심심|놀아줘|놀아주/.test(s))return ['뭐 하고 싶은데.','할 거 없어?','그래. 뭐 할까.'];
  if(/웃어|웃으면|웃는거/.test(s))return ['웃으라고 하면 웃어야 돼?','지금 웃을 일이 있었어?'];
  if(/^(ㅋㅋ+|ㅎㅎ+)$/.test(s))return ['뭐가 그렇게 웃겨.','재밌어?','좋아 보이네.'];
  if(/^(왜|왜요|왜그래|왜그래요)$/.test(s)&&prior)return ['어떤 부분 때문에 그래.','아까 말한 것 때문에?','내가 다르게 이해한 거야?'];
 }
 if(bot.role==='master'){
  const distant=bot.phase==='estranged';
  if(/^(스승님|선생님)$/.test(normalized))return distant?['무슨 일이지.','왜.']:['무슨 일이냐.','말해 보거라.','듣고 있다.'];
  if(/마법|술식|마나|수련|연습|공부|연구|논문/.test(normalized))return distant?['스스로 검토해라.','결과를 가져와라.']:['어느 부분이 이해되지 않았지.','술식부터 다시 검토해 보거라.','결과만 보지 말고 과정도 확인해라.'];
  if(/칭찬|잘했|잘 했|인정/.test(normalized))return distant?['그런 건 네가 판단해라.','용건이 그것뿐이냐.']:['나쁘지 않군.','아직 보완할 부분이 있다.','……그래.'];
  if(/뭐\s*해|머\s*해|뭐함|뭐\s*하고/.test(normalized))return distant?['알아서 뭐하게.','연구 중이다.']:['마법서를 검토하고 있다.','연구 중이다. 무슨 일이냐.'];
  if(/정체|시간\s*역행|과거의\s*나|미래의\s*나/.test(normalized))return ['무슨 소리를 하는 거지.','그 얘기는 그만해라.'];
  if(/눈|안대/.test(normalized))return distant?['그만해.','그 얘기는 하지 마라.']:['……그만 묻거라.','다른 질문은 없느냐.'];
 }
 return null;
}
function parseRules(raw,botName=''){
 const rows=String(raw||'').split(/\n/),rules=[];let prompt='';
 for(const line of rows){
  const i=line.indexOf('=>');
  if(i>=0){const keys=line.slice(0,i).split('|').map(x=>x.trim()).filter(Boolean),replies=line.slice(i+2).split('|').map(x=>x.trim()).filter(Boolean);if(keys.length&&replies.length)rules.push({keys,replies});prompt='';continue}
  const m=line.match(/^\s*([^:：]{1,32})[:：]\s*(.+)$/);
  if(!m)continue;
  if(['나','사용자','상대','user','Q'].includes(m[1].trim()))prompt=m[2];
  else if(prompt&&(['캐릭터','봇','bot','A','답변'].includes(m[1].trim())||m[1].trim()===botName)){rules.push({keys:[prompt],replies:[m[2].trim()]});prompt=''}
 }
 return rules;
}
function grams(s,n){const a=jamo(s);return new Set(Array.from({length:Math.max(0,a.length-n+1)},(_,i)=>a.slice(i,i+n)))}
function overlap(a,b){const x=grams(a,2),y=grams(b,2);if(!x.size||!y.size)return 0;let common=0;for(const k of x)if(y.has(k))common++;return 2*common/(x.size+y.size)}
function learnedScore(text,key){const base=match(text,key);const tokenScore=overlap(text,key);return Math.max(base,tokenScore*.92)}
function isQuestion(s){return /[?？]$|(?:뭐|왜|어떻게|언제|어디|누구|몇|어떤|하니|냐|나요|까|했어)\s*$/.test(s)}

function choose(list,last){const options=list.filter(x=>x!==last);const a=options.length?options:list;return a[Math.floor(Math.random()*a.length)]}
function respond(bot,text,history,notes,prev,mood){
 const normalized=normalize(text);const rules=parseRules([bot.rules,bot.examples,bot.facts].filter(Boolean).join('\n'),bot.name);
 let best=null;for(const r of rules){const score=Math.max(...r.keys.map(k=>learnedScore(text,k)));if(score>=.73&&(!best||score>best.score))best={score,replies:r.replies}}
 if(best)return {text:choose(best.replies,prev),intent:'custom',mood};
 const remember=text.match(/^\s*(?:기억해|기억해줘|기억해 줘|메모해|覚えて)\s*[:：]?\s*(.+)$/);if(remember)return {text:bot.style==='formal'?'기록해 두겠습니다.':bot.style==='cold'?'적어 뒀어.':'좋아, 기억해 둘게.',intent:'save',note:remember[1].slice(0,250),mood};
 const askMemory=/기억.*(뭐|내용|해둔)|저장.*(뭐|내용)|기억 목록/.test(normalized);if(askMemory)return {text:notes.length?(bot.style==='formal'?'기록한 내용입니다.\n':'적어 둔 건 이거야.\n')+notes.map(x=>'· '+x).join('\n'):(bot.style==='formal'?'아직 기록한 내용이 없습니다.':'아직 적어 둔 건 없어.'),intent:'memory',mood};
 let intent='fallback',score=.69;for(const [name,words] of Object.entries(intents)){for(const word of words){const s=match(text,word)+((name==='affection'||name==='miss'||name==='tired') ? .025 : 0);if(s>score){score=s;intent=name}}}
 if(/^[ㅋㅎ]{2,}$/.test(normalized))intent='happy';
 if(/^(응|ㅇㅇ|넹|네|웅)$/.test(normalized))intent='agree';
 if(/^(아니|ㄴㄴ|아냐)$/.test(normalized))intent='deny';
 if(bot.role){const specific=characterSpecific(bot,text,normalized,prev,history);if(specific)return {text:choose(specific,prev),intent:'character',mood};}
 if(/^(뭐해|뭐 해|뭐함|머해|머함|뭐하고)/.test(normalized)){const opts=bot.style==='formal'?['지금은 말씀을 듣고 있습니다.','잠깐 쉬고 있었어요.']:bot.style==='cold'?['쉬고 있었어.','별거 안 해.','네 말 듣고 있어.']:bot.style==='playful'?['너랑 얘기하고 있잖아~','잠깐 쉬고 있었지. 너는?']:['쉬고 있었어! 너는 뭐 해?','네 얘기 듣고 있지!'];return {text:choose(opts,prev),intent:'ask',mood}}
 const lastUser=history.filter(x=>x.role==='user').slice(-2,-1)[0]?.text||'';
 if(intent==='fallback'&&normalized.length<=6&&/그거|그게|왜|진짜/.test(normalized)&&lastUser)intent='ask';
 if(intent==='fallback'&&isQuestion(text))intent='ask';
 const nextMood=intent==='upset'||intent==='tired'?'gentle':intent==='happy'||intent==='hello'?'bright':mood==='gentle'&&intent==='fallback'?'gentle':'neutral';
 const bank=bot.role==='master'?(bot.phase==='estranged'?roleBanks.estranged:roleBanks.master):bot.role==='jooyoung'?roleBanks.jooyoung:banks[bot.style]||banks.cold;let options=bank[intent]||bank.fallback;
 if(nextMood==='gentle'&&intent==='fallback')options=bank.upset;
 let answer=choose(options,prev);
 if(!bot.role&&bot.address&&['hello','thanks','miss'].includes(intent)&&Math.random()<.35)answer=bot.address+(bot.style==='formal'?', ':'. ')+answer;
 return {text:answer,intent,mood:nextMood};
}
const prose={
 jooyoung:{
 ask:['주영은 잠시 말을 멈췄다. 질문의 요지를 확인하듯 눈을 들었다.','주영은 바로 대답하지 않고 잠깐 생각을 정리했다.'],
 tired:['주영은 시선을 들어 말을 들었다. 잠시 생각하더니 평소와 다름없는 목소리로 답했다.','주영은 하던 생각을 멈추고 조용히 귀를 기울였다.'],
 upset:['주영은 성급하게 결론을 내리지 않았다. 잠시 기다린 뒤 입을 열었다.','주영은 말의 의미를 곱씹었다. 목소리는 낮고 차분했다.'],
 default:['주영은 잠깐 시선을 돌렸다가 다시 입을 열었다.','주영은 말없이 잠시 생각했다.','주영은 별다른 표정 변화 없이 대답했다.'],
 end:['말을 더 덧붙이지 않고 다음 이야기를 기다렸다.','설명을 길게 늘어놓을 생각은 없어 보였다. 잠시 침묵이 이어졌다.','그는 짧게 말을 마쳤다. 상대가 무슨 말을 하려는지 확인할 때까지 기다릴 작정이었다.'],
 follow:['그래서, 무슨 일이야.','그것 때문에 물어본 거야?','필요한 게 있으면 말해.']
 },
 master:{
 ask:['A는 질문을 듣고 잠시 침묵했다. 무엇부터 짚어야 할지 가늠하는 듯했다.','A는 천천히 시선을 들었다. 질문을 재차 검토하고 나서 입을 열었다.'],
 tired:['A는 잠시 말을 멈췄다. 무리해서 계속하는 것이 과연 필요한지 판단하는 듯했다.','A는 조용히 제자의 말을 들었다. 이내 짧게 답했다.'],
 upset:['A는 곧바로 대답하지 않았다. 먼저 들은 말의 의미를 되짚어 보는 듯했다.','A는 한동안 침묵을 지켰다. 이윽고 낮은 목소리가 이어졌다.'],
 default:['A는 짧은 침묵 끝에 입을 열었다.','A의 표정에는 별다른 변화가 없었다.','A는 잠시 생각을 정리한 뒤 담담하게 말을 이었다.'],
 end:['그는 더 이상의 설명을 붙이지 않았다. 조용히 다음 말을 기다렸다.','말이 끝난 뒤에도 표정은 달라지지 않았다. 그저 잠시 침묵을 지켰다.','A는 자신의 말을 반복하지 않았다. 다음 질문이 있는지 기다릴 뿐이었다.'],
 follow:['어느 부분이 이해되지 않았지.','필요한 것이 있다면 명확히 말해라.','그리 판단한 이유는 무엇이지.']
 },
 estranged:{
 ask:['A는 한동안 대답하지 않았다. 뒤늦게 시선을 들었으나 목소리는 여전히 무심했다.','A는 짧게 숨을 내쉬었다. 질문을 오래 이어갈 생각은 없어 보였다.'],
 tired:['A는 잠시 눈을 내리깔았다. 이내 건조한 어조로 말을 이었다.'],
 upset:['A는 잠깐 침묵했다. 무슨 생각인지 쉽게 드러나지 않았다.'],
 default:['A는 시선을 비켰다. 한참 뒤 짧게 답했다.','A는 표정 하나 바꾸지 않고 입을 열었다.'],
 end:['그것으로 충분하다는 듯 입을 다물었다. 더는 말을 보태지 않았다.','짧은 대답 뒤로 침묵만 남았다. A는 그 침묵을 먼저 깨지 않았다.'],
 follow:['용건은 그것뿐인가.','더 할 말이 있나.']
 },
 generic:{default:['그는 잠시 생각을 정리한 뒤 말을 이었다.','짧은 침묵이 흐른 뒤 대답이 이어졌다.'],end:['말을 마치고 다음 이야기를 기다렸다.','조용히 잠시 말을 멈췄다.'],follow:['어떤 뜻인지 조금 더 말해 줘.']}
};
function formatReply(bot,room,result,history=[]){
 const mode=roomFormat(room);if(mode==='chat'||result.note||result.intent==='memory'||result.intent==='save'||result.intent==='custom')return result.text;
 const bank=bot.role==='master'?(bot.phase==='estranged'?prose.estranged:prose.master):bot.role==='jooyoung'?prose.jooyoung:prose.generic;
 const last=history.filter(x=>x.role==='bot').slice(-1)[0]?.text||'';
 const pick=arr=>choose(arr,last.split('\n')[0]);
 const start=pick(bank[result.intent]||bank.default),end=pick(bank.end),quote='「'+result.text+'」';
 if(mode==='dialogue'){const follow=pick(bank.follow);return result.text+(['ask','upset','fallback','character'].includes(result.intent)&&!result.text.includes(follow)?'\n'+follow:'')}
 if(mode==='roleplay')return '('+start+')\n'+result.text;
 return start+'\n\n'+quote+'\n\n'+end;
}
window.petiteBotTest={jamo,similarity,match,respond,roleFor,seedBots,conversationKey,roomBot,roomFormat,formatReply,replyDelay};
function style(){if($('#petite-bot-style'))return;const s=el('style');s.id='petite-bot-style';s.textContent=String.raw`
#petite-bot-dialog{box-sizing:border-box;width:min(480px,calc(100vw - 24px));max-height:88dvh;padding:0!important;border:1px solid var(--ui-line,#d6cbd3);border-radius:17px;color:var(--ui-ink,#40343e);background:var(--ui-surface,#fff);overflow:hidden;box-shadow:0 15px 65px #20192830;font:14px/1.5 var(--ui-font,system-ui)}
#petite-bot-dialog::backdrop{background:#23192655}
#petite-bot-dialog *{box-sizing:border-box}
#petite-bot-dialog button,#petite-bot-dialog input,#petite-bot-dialog textarea,#petite-bot-dialog select{font:inherit;color:inherit;border:1px solid var(--ui-line,#d6cbd3);border-radius:8px;background:var(--ui-surface,#fff);padding:7px 10px;margin:0;min-width:0}
#petite-bot-dialog button{width:auto;cursor:pointer;white-space:nowrap}
#petite-bot-dialog button[data-active=true]{background:var(--ui-soft,#f4e8f0);font-weight:650}
.petite-bot-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--ui-line,#ddd);font-weight:650}
.petite-bot-nav{display:flex;gap:5px;align-items:center;overflow:auto;padding:10px 12px}
.petite-bot-roombar{display:flex;align-items:center;gap:5px;padding:0 12px 10px;flex-wrap:wrap}.petite-bot-roombar select{flex:1;min-width:100px!important}.petite-bot-nav select{flex:1;width:100%}.petite-bot-role{flex:1;font-size:12px;white-space:normal;overflow-wrap:anywhere;line-height:1.5}
.petite-bot-chat{height:min(42dvh,390px);min-height:150px;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:14px;background:color-mix(in srgb,var(--ui-bg,#f7f2f5) 55%,var(--ui-surface,#fff))}
.petite-bot-bubble{max-width:85%;padding:8px 12px;border-radius:13px 13px 13px 3px;align-self:flex-start;background:var(--ui-surface,#fff);white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid var(--ui-line,#ddd)}
.petite-bot-bubble[data-role=user]{align-self:flex-end;background:var(--ui-soft,#eadbe8);border-radius:13px 13px 3px 13px}
.petite-bot-form{display:flex;gap:6px;padding:10px 12px;align-items:flex-end}.petite-bot-form :is(input,textarea){flex:1;width:100%;font-size:16px!important;resize:vertical;min-height:38px;max-height:24dvh}
#petite-bot-dialog[data-chat-format=story],#petite-bot-dialog[data-chat-format=roleplay]{width:min(680px,calc(100vw - 24px))}
.petite-bot-chat:is([data-format=story],[data-format=roleplay]){height:min(48dvh,510px);gap:14px}
.petite-bot-chat:is([data-format=story],[data-format=roleplay]) .petite-bot-bubble{max-width:100%;width:100%;line-height:1.85;padding:12px 15px;border-radius:10px}
.petite-bot-chat[data-format=story] .petite-bot-bubble{line-height:1.95;font-size:14px}
.petite-bot-chat:is([data-format=story],[data-format=roleplay]) .petite-bot-bubble[data-role=user]{border-left:3px solid var(--ui-accent,#bca2b7)}

.petite-bot-typing{display:flex;align-items:center;gap:7px;align-self:flex-start;padding:5px 8px;color:var(--ui-ink,#564b55);opacity:.8}
.petite-bot-dots{display:flex;align-items:center;gap:4px;background:var(--ui-surface,#fff);border:1px solid var(--ui-line,#ddd);border-radius:14px;padding:8px 10px}
.petite-bot-dots i{width:5px;height:5px;border-radius:50%;background:currentColor;animation:petiteBotTyping 1.15s infinite ease-in-out}
.petite-bot-dots i:nth-child(2){animation-delay:.15s}.petite-bot-dots i:nth-child(3){animation-delay:.3s}
@keyframes petiteBotTyping{0%,65%,100%{transform:translateY(0);opacity:.42}30%{transform:translateY(-3px);opacity:1}}
@media(prefers-reduced-motion:reduce){.petite-bot-dots i{animation:none}}
#petite-bot-dialog button:disabled{opacity:.45;cursor:default}
.petite-bot-sub{font-size:11px;opacity:.8;padding:0 12px 10px}
.petite-bot-editor{max-height:58dvh;overflow:auto;padding:10px 14px;display:grid;gap:10px}
.petite-bot-editor label{display:grid;gap:4px;font-size:12px;font-weight:600}
.petite-bot-editor :is(input,select,textarea){width:100%;font-size:16px!important;font-weight:400}
.petite-bot-editor textarea{min-height:80px;resize:vertical}
.petite-bot-actions{display:flex;flex-wrap:wrap;gap:6px}
#petite-bot-launch{display:inline-flex!important;align-items:center;gap:5px;padding:6px 9px!important;font-size:12px!important;white-space:nowrap;margin:0!important}
`;document.head.append(s)}
function render(mode='chat'){
 visibleChat=null;delete dialog.dataset.chatFormat;dialog.replaceChildren();const bot=botFor(),room=currentRoom(),chatKey=bot&&conversationKey(room.id,bot.id);const head=el('div','','petite-bot-head');head.append(el('span',lang?'マイボット':'갠봇'),button('×',()=>dialog.close()));dialog.append(head);
 const nav=el('div','','petite-bot-nav'),sel=el('select');sel.setAttribute('aria-label','캐릭터 선택');for(const b of state.bots.filter(b=>!context?.role||b.id==='left')){const o=el('option',b.name);o.value=b.id;sel.append(o)}sel.value=bot?.id||'';sel.onchange=()=>{state.active=sel.value;save();render(mode)};if(context?.role){nav.append(el('span',context.role.botLabel+'  ↔  '+context.role.userLabel,'petite-bot-role'),button(mode==='edit'?'대화':'설정',()=>render(mode==='edit'?'chat':'edit')))}else nav.append(sel,button('+',()=>{const b={id:'bot-'+Date.now(),name:'새 캐릭터',style:'cold',address:'',personality:'',rules:'',facts:'',examples:''};state.bots.push(b);state.active=b.id;save();render('edit')}),button(mode==='edit'?'대화':'설정',()=>render(mode==='edit'?'chat':'edit')));dialog.append(nav);
 const rooms=el('div','','petite-bot-roombar'),roomSelect=el('select');roomSelect.setAttribute('aria-label','대화방 선택');for(const r of state.rooms){const o=el('option',r.name);o.value=r.id;roomSelect.append(o)}roomSelect.value=room.id;roomSelect.onchange=()=>{state.activeRoom=roomSelect.value;save();render(mode)};rooms.append(roomSelect,button('＋ 새 방',()=>{const id=globalThis.crypto?.randomUUID?.()||'room-'+Date.now();state.rooms.push({id,name:'새 대화방 '+state.rooms.length,phase:'early'});state.activeRoom=id;save();render('room')}),button('방 설정',()=>render(mode==='room'?'chat':'room')));dialog.append(rooms);
 if(!bot)return;
 if(mode==='room'){const ed=el('div','','petite-bot-editor');const label=el('label','대화방 이름'),name=el('input');name.value=room.name;name.maxLength=60;name.onchange=()=>{room.name=name.value.trim()||'이름 없는 방';save()};label.append(name);ed.append(label);if(bot.role==='master'){const l=el('label','서사 시점'),s=el('select');for(const [key,title] of [['early','스승과 제자 · 초기'],['estranged','갈등 이후 · 단절기']]){const o=el('option',title);o.value=key;s.append(o)}s.value=room.phase||'early';s.onchange=()=>{room.phase=s.value;save()};l.append(s);ed.append(l)}const fmt=el('label','대화 형식'),formatSelect=el('select');for(const [key,ko,jp] of formats){const o=el('option',lang?jp:ko);o.value=key;formatSelect.append(o)}formatSelect.value=roomFormat(room);formatSelect.onchange=()=>{room.format=formatSelect.value;save()};fmt.append(formatSelect);ed.append(fmt);const speedLabel=el('label','답장 속도'),speed=el('select');for(const [k,v] of [['natural','자연스럽게'],['fast','빠르게'],['slow','느긋하게'],['instant','즉시']]){const o=el('option',v);o.value=k;speed.append(o)}speed.value=room.replySpeed||'natural';speed.onchange=()=>{room.replySpeed=speed.value;save()};speedLabel.append(speed);ed.append(speedLabel);const note=el('label','상황 메모 (참고용)'),memo=el('textarea');memo.value=room.memo||'';memo.maxLength=1500;memo.placeholder='예: 도서관에서 만난 날, 비가 오는 오후';memo.oninput=()=>{room.memo=memo.value;save()};note.append(memo);ed.append(note,el('small','이 방의 대화, 기억, 감정은 다른 방과 섞이지 않아. 캐릭터의 기본 설정은 공유해.'));const actions=el('div','','petite-bot-actions');actions.append(button('저장하고 돌아가기',()=>{room.name=name.value.trim()||'이름 없는 방';save();render()}));if(room.id!=='main')actions.append(button('방 삭제',()=>{if(!confirm('이 방과 방 안의 대화·기억을 삭제할까?'))return;state.rooms=state.rooms.filter(r=>r.id!==room.id);for(const key of Object.keys(state.pending))if(key.startsWith(room.id+':'))cancelReply(key);for(const field of ['chats','notes','last','mood'])for(const key of Object.keys(state[field]))if(key.startsWith(room.id+':'))delete state[field][key];state.activeRoom='main';save();render()}));ed.append(actions);dialog.append(ed);return;}
 if(mode==='edit'){
 const ed=el('div','','petite-bot-editor');function field(name,key,tag='input',placeholder=''){const l=el('label',name),n=el(tag);n.value=bot[key]||'';n.placeholder=placeholder;n.oninput=()=>{bot[key]=n.value;save()};l.append(n);ed.append(l)}
 if(!context?.role)field('이름','name');field('상대 호칭','address');field('성격 메모 (참고용)','personality','textarea','예: 무심함, 장난을 잘 침');
 const l=el('label','기본 말투'),s=el('select');for(const [k,v] of [['cold','무뚝뚝 · 단답'],['warm','다정 · 밝음'],['playful','능글 · 장난'],['formal','존댓말 · 차분']]){const o=el('option',v);o.value=k;s.append(o)}s.value=bot.style;s.onchange=()=>{bot.style=s.value;save()};l.append(s);if(!context?.role)ed.append(l);if(bot.role==='master')ed.append(el('small','서사 시점은 방 설정에서 각각 정할 수 있어.'));
 field('반응 규칙 (한 줄에 하나)','rules','textarea','뭐해|머해|뭐함 => 일하고 있어.|왜.');
 field('캐릭터 사실·질문과 답변','facts','textarea','좋아하는 음식|최애 음식 => 커피.');
 field('실제 대사 예시','examples','textarea','나: 뭐해?\n캐릭터: 별거 안 해.\n나: 안녕\n캐릭터: 왔어?');
 const actions=el('div','','petite-bot-actions');actions.append(button('완료',()=>render()),button('대화 초기화',()=>{if(confirm('현재 방의 대화 기록을 지울까?')){cancelReply(chatKey);delete state.chats[chatKey];delete state.last[chatKey];delete state.mood[chatKey];save();render('edit')}}),button('기억 초기화',()=>{if(confirm('현재 방에 저장한 기억을 지울까?')){delete state.notes[chatKey];save()}}),button('캐릭터 삭제',()=>{if(!context?.role&&state.bots.length>1&&confirm('캐릭터와 기록을 삭제할까?')){state.bots=state.bots.filter(x=>x.id!==bot.id);for(const r of state.rooms){const key=conversationKey(r.id,bot.id);cancelReply(key);for(const field of ['chats','notes','last','mood'])delete state[field][key]}state.active=state.bots[0].id;save();render('edit')}}));ed.append(actions,el('small','규칙은 왼쪽 표현 => 오른쪽 답변 후보로 적고 |로 나눠. 대사 예시는 나: / 캐릭터: 형식도 지원해. 비슷한 표현은 자모와 글자 조각으로 찾지만, 성격 메모의 자유 서술 자체는 자동 학습하지 않아.'));dialog.append(ed);
 }else{
 const format=roomFormat(room);dialog.dataset.chatFormat=format;const chat=el('div','','petite-bot-chat');chat.dataset.format=format;chat.setAttribute('role','log');chat.setAttribute('aria-live','polite');const history=state.chats[chatKey]||[];
 function bubble(item){const b=el('div',item.text,'petite-bot-bubble');b.dataset.role=item.role;chat.append(b)}
 if(!history.length)bubble({role:'bot',text:bot.role==='master'?(room.phase==='estranged'?'무슨 일이지.':'무슨 일이냐.'):bot.role==='jooyoung'?'왔어?':bot.name+' · '+(bot.style==='formal'?'안녕하세요.':'왔어?')});else history.forEach(bubble);
 const form=el('form','','petite-bot-form'),input=el(format==='chat'?'input':'textarea');if(format!=='chat')input.rows=3;input.placeholder=context?.role?context.role.user+' 입장에서 입력':'메시지 입력';input.maxLength=format==='chat'?500:4000;input.autocomplete='off';input.setAttribute('aria-label','메시지');const send=el('button','보내기');send.type='submit';form.append(input,send);visibleChat={key:chatKey,storage:storageKey,chat,bubble,send};
 if(state.pending[chatKey]){send.disabled=true;typingBubble(chat,bot);scheduleReply(chatKey)}
 form.onsubmit=e=>{e.preventDefault();const text=input.value.trim();if(!text||state.pending[chatKey])return;const h=state.chats[chatKey]||(state.chats[chatKey]=[]);const u={role:'user',text};h.push(u);bubble(u);const activeBot=roomBot(bot,room);const result=respond(activeBot,text.slice(0,1800),h,state.notes[chatKey]||[],state.last[chatKey],state.mood[chatKey]);const displayed=formatReply(activeBot,room,result,h);const delay=replyDelay(displayed,room.replySpeed);state.pending[chatKey]={text:displayed,raw:result.text,mood:result.mood,note:result.note,due:Date.now()+delay};input.value='';save();if(delay===0){finishReply(chatKey)}else{send.disabled=true;typingBubble(chat,bot);scheduleReply(chatKey)}chat.scrollTop=chat.scrollHeight;input.focus()};dialog.append(chat,form,el('div',(formats.find(f=>f[0]===format)?.[lang?2:1]||'')+' · 기기 내 규칙형 대화 · AI API 없음','petite-bot-sub'));requestAnimationFrame(()=>chat.scrollTop=chat.scrollHeight)
 }
 const notice=el('div','','petite-bot-sub');notice.id='petite-bot-notice';dialog.append(notice)
}
window.petiteBotContext=function(p,account,ja=false){if(!p?.id||!account)return;style();context={p,account,role:roleFor(p)};lang=ja;const key='petite-bot-v1:'+account+':'+p.id;if(key!==storageKey){if(dialog?.open)dialog.close();storageKey=key;read();if(!state.bots.length){state.bots=seedBots(p);state.active=state.bots[0].id;save()}lockRole(p)}const root=$('#pairRecordHeader');if(!root)return;let b=$('#petite-bot-launch',root);if(!b){b=button('갠봇',()=>{if(!dialog){dialog=el('dialog');dialog.id='petite-bot-dialog';dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});document.body.append(dialog)}render();if(!dialog.open)dialog.showModal()});b.id='petite-bot-launch';root.append(b)}b.textContent=ja?'マイボット':'갠봇'};
window.petiteBotClose=()=>{if(dialog?.open)dialog.close()};
})();