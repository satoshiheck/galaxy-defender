// title: Mystery Animal
// about: Clues appear one by one, guess the animal
// tag: Guessing
// search: Mystery Animal is a clue guessing game for a TikTok LIVE stream. Clues about a secret animal appear one at a time and viewers type their guess, scoring more for guessing with fewer clues. Lightning power-ups reveal the next clue, show the first letter and give double points. An animal riddle quiz overlay.
// art: <rect width="100" height="100" fill="#2a5a3a"/><circle cx="50" cy="48" r="26" fill="#1a3a2a"/><text x="50" y="60" font-size="32" text-anchor="middle" fill="#ffd25d" font-family="Bungee">?</text><text x="20" y="22" font-size="14">🐾</text><text x="72" y="88" font-size="14">🐾</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const AN=[['PENGUIN','I am a bird','I cannot fly','I live where it is cold','I wear a tuxedo look','I waddle and slide'],['GIRAFFE','I live in Africa','I eat leaves','I have spots','My tongue is purple-ish','I have a very long neck'],
['KANGAROO','I live in Australia','I am a mammal','My tail helps me balance','I carry my baby in a pouch','I hop everywhere'],['OCTOPUS','I live in the sea','I am very smart','I can change color','I squirt ink','I have eight arms'],
['ELEPHANT','I am very big','I live in Africa or Asia','I have big ears','I never forget (they say)','I have a trunk'],['OWL','I am a bird','I hunt at night','I can turn my head far','I say hoo hoo','I have big round eyes'],
['DOLPHIN','I live in water','I breathe air','I am very playful','I use clicks to talk','I am a smart sea mammal'],['BEE','I am an insect','I love flowers','I live with many friends','I can sting','I make honey'],
['PANDA','I live in China','I am black and white','I sleep a lot','I am a bear','I eat bamboo'],['ZEBRA','I live in Africa','I look like a horse','I live in herds','My pattern is unique','I have black and white stripes'],
['TURTLE','I can live very long','I am a reptile','Some of me swim in the sea','I am slow on land','I carry a shell'],['FLAMINGO','I am a bird','I like to stand on one leg','I eat shrimp','My food makes me colorful','I am pink'],
['SLOTH','I live in trees','I am very slow','I hang upside down','I sleep a lot','Moss can grow on my fur'],['CAMEL','I live in the desert','I can go long without water','I carry people','I spit sometimes','I have humps']];
let cur,shown,t,state,stT,dbl=0,first=null,score=new Map(),names=new Map(),letter=false;
function next(){cur=pick(AN);shown=1;t=0;state='play';first=null;letter=false}
A.start({
  title:'Mystery Animal',music:'menu',howto:'Read the clues · type the animal · fewer clues = more points',
  chatWords:()=>Math.random()<.12*shown?cur[0].toLowerCase():pick(AN)[0].toLowerCase(),cpuPace:1.6,
  powers:[['NEXT CLUE','show another clue'],['FIRST LETTER','the first letter shows'],['DOUBLE POINTS','x2 for 60s'],['DETECTIVE','clue + letter + x2']],
  bannerY:1440,legendY:1640,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;if(text.toUpperCase().replace(/[^A-Z]/g,'')===cur[0]){first=u;state='won';stT=5;
    score.set(u.id,(score.get(u.id)||0)+Math.round((60-shown*10)*(dbl>0?2:1)));A.sfx('win')}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(state!=='play')return;if(tier===0||tier===3)shown=Math.min(5,shown+1),t=0;if(tier===1||tier===3)letter=true;if(tier>=2)dbl=60;
    A.banner(`⚡ ${u.name}: ${['NEXT CLUE','FIRST LETTER','DOUBLE POINTS','DETECTIVE'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='play'){t+=dt;if(t>9){t=0;if(shown<5)shown++;else{state='fail';stT=5;A.sfx('lose')}}A.phase(shown>=4?2:1)}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#2a5a3a','#0c2014');A.title('MYSTERY ANIMAL',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`CLUE ${shown} of 5 · worth ${60-shown*10}`);A.howto();
    for(let i=0;i<5;i++){const y=400+i*120;panel(80,y,W-160,100,i<shown?'#ffffff1c':'#ffffff08');txt(i<shown?`🐾 ${cur[i+1]}`:`clue ${i+1}`,W/2,y+50,A.fit(cur[i+1],W-260,40),i<shown?'#fff':'#ffffff44')}
    if(state==='play'){c.fillStyle='#ffffff20';A.rr(140,1020,W-280,20,10);c.fill();c.fillStyle='#ffd25d';A.rr(140,1020,(W-280)*(1-t/9),20,10);c.fill();
      txt(letter?`Starts with ${cur[0][0]} · ${cur[0].length} letters`:`${cur[0].length} letters`,W/2,1090,40,'#ffd25d')}
    if(state!=='play'){panel(80,1010,W-160,180,'#000c');txt(cur[0],W/2,1070,70,'#5dffb0','center','Bungee',400);txt(first?`${first.name} got it!`:'Nobody got it!',W/2,1145,38,'#fff')}
    A.board(score,names,200,1220,W-400,'🔎 TOP DETECTIVES',3);
  }
});
