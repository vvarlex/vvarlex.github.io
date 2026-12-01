
(function(){
var $=function(s){return document.querySelector(s)};
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function A(p){for(var i=1;i<arguments.length;i++)p.appendChild(arguments[i]);return p}
function B(t,fn,c){var b=E('button',c||'btn s sm',t);b.type='button';b.addEventListener('click',fn);return b}
function link(u,t){var a=E('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.style.color='var(--g)';return a}
function ld(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
/* modal */
var md=E('dialog','md');md.setAttribute('role','dialog');md.setAttribute('aria-modal','true');md.setAttribute('aria-label','Details');
var mb=E('div','mb');md.appendChild(mb);document.body.appendChild(md);var from=null;
function openM(n,o){if(!md.open)from=o||document.activeElement;mb.textContent='';mb.appendChild(n);if(!md.open)md.showModal();document.body.style.overflow='hidden';md.scrollTop=0;var x=mb.querySelector('.x');if(x)x.focus()}
function closeM(){if(md.open)md.close();document.body.style.overflow='';if(from&&from.focus)from.focus()}
md.addEventListener('click',function(e){if(e.target===md)closeM()});
md.addEventListener('cancel',function(e){e.preventDefault();closeM()});
function tryIn(c){closeM();var i=$('#t-in');i.value=c;
if(!$('#terminal').getClientRects().length && location.hash!=='#terminal'){
  location.hash='terminal';
  requestAnimationFrame(function(){i.focus({preventScroll:true})});
}else{$('#terminal').scrollIntoView();i.focus({preventScroll:true})}
sync()}

/* ---------- command database ---------- */
var CAT=['Basic Navigation','File Management','Text Processing','System Information','Help & Packages'];
var C={
help:[CAT[4],'Lists the commands available in this simulated terminal.','Prints every supported command. Click a name to open its explanation.','help',{},['help'],'A list of command names.','None.',['man'],'commands list available what can i do',0,''],
clear:[CAT[0],'Clears the terminal screen.','Removes displayed output. Ctrl+L does the same.','clear',{},['clear'],'An empty screen.','None.',['history'],'clean screen erase output',0,''],
pwd:[CAT[0],'Prints the current working directory.','Shows the absolute path of the directory you are in.','pwd',{},['pwd'],'/home/warlex','None.',['cd','ls'],'current directory path where am i',0,''],
ls:[CAT[0],'Lists files and directories.','Displays directory contents. Options change which entries appear and how much detail is shown.','ls [options] [path]',{'-l':'long listing: permissions, owner, size, date','-a':'include hidden entries (names starting with .)'},['ls','ls -l','ls -a','ls /home'],'Documents  Downloads  labs','ls: cannot access \'x\': No such file or directory',['cd','find','pwd'],'list files directory contents show folder',0,''],
cd:[CAT[0],'Changes the current directory.','Moves into another directory. No argument or ~ goes to your home directory; .. goes up one level.','cd [path]',{},['cd labs','cd ..','cd ~'],'(no output; the prompt changes)','bash: cd: x: No such file or directory',['pwd','ls'],'change directory move go folder navigate',0,''],
mkdir:[CAT[1],'Creates directories.','Makes one or more new directories.','mkdir [-p] name…',{'-p':'create parent directories as needed'},['mkdir practice','mkdir -p a/b/c'],'(no output on success)','mkdir: cannot create directory \'x\': File exists',['touch','ls'],'create make new folder directory',1,''],
touch:[CAT[1],'Creates an empty file.','Creates the file if it does not exist (on real systems it also updates timestamps).','touch file…',{},['touch notes.txt'],'(no output on success)','touch: cannot touch \'x\': No such file or directory',['mkdir','cat'],'create new empty file',1,''],
cp:[CAT[1],'Copies a file.','Copies a source file to a destination file or into a directory. This simulation copies files only.','cp source dest',{},['cp ~/Documents/notes.txt ~/Downloads/'],'(no output on success)','cp: cannot stat \'x\': No such file or directory',['mv'],'copy duplicate file',1,'On real systems cp overwrites the destination without asking unless you use -i.'],
mv:[CAT[1],'Moves or renames a file.','Moves a file to a new place or gives it a new name. This simulation handles files only.','mv source dest',{},['mv notes.txt old-notes.txt'],'(no output on success)','mv: cannot stat \'x\': No such file or directory',['cp'],'move rename file',1,'On real systems mv overwrites the destination without asking unless you use -i.'],
cat:[CAT[2],'Prints file contents.','Reads one or more files and writes them to output. With no file it reads piped input.','cat file…',{},['cat ~/Documents/notes.txt','cat /etc/hostname'],'The text of the file.','cat: x: No such file or directory',['head','tail','grep'],'read show display file contents print text',0,'Files can contain secrets; avoid pasting output into public places.'],
head:[CAT[2],'Shows the first lines of a file.','Prints the first 10 lines by default.','head [-n N] file',{'-n':'number of lines to show'},['head -n 3 ~/labs/auth.log'],'The first N lines.','head: cannot open \'x\' for reading: No such file or directory',['tail','cat'],'first lines beginning top of file',0,''],
tail:[CAT[2],'Shows the last lines of a file.','Prints the last 10 lines by default; useful for logs.','tail [-n N] file',{'-n':'number of lines to show'},['tail -n 2 ~/labs/auth.log'],'The last N lines.','tail: cannot open \'x\' for reading: No such file or directory',['head','cat'],'last lines end of file recent log',0,''],
grep:[CAT[2],'Searches text for a pattern.','Prints lines matching a literal pattern in files or piped input.','grep [options] pattern [file…]',{'-i':'ignore case','-n':'show line numbers','-c':'count matching lines'},['grep Failed ~/labs/auth.log','grep -n -i failed ~/labs/auth.log'],'Matching lines (nothing if none match).','grep: x: No such file or directory',['find','cat','wc'],'find text inside files search pattern match string',0,'Searching logs can surface sensitive data such as usernames or IP addresses.'],
find:[CAT[1],'Finds files by name or type.','Walks a directory tree and prints paths that match.','find [path] [-name pattern] [-type f|d]',{'-name':'match file name (wildcards * and ?)','-type':'f for files, d for directories'},['find ~ -name "*.log"','find / -type d'],'A list of matching paths.','find: \'x\': No such file or directory',['grep','ls'],'search locate files by name',0,'Can reveal where sensitive files live; slow on huge trees on real systems.'],
wc:[CAT[2],'Counts lines, words and bytes.','With no option prints lines, words and bytes.','wc [-l] [-w] [-c] [file…]',{'-l':'lines','-w':'words','-c':'bytes'},['wc -l ~/labs/auth.log','grep Failed ~/labs/auth.log | wc -l'],'Counts, then the file name.','wc: x: No such file or directory',['grep','sort'],'count lines words length',0,''],
sort:[CAT[2],'Sorts lines.','Sorts text alphabetically.','sort [-r] [-u] [file…]',{'-r':'reverse order','-u':'remove duplicate lines'},['sort ~/Documents/notes.txt'],'The sorted lines.','sort: cannot read: x: No such file or directory',['uniq','wc'],'order alphabetical sort lines',0,''],
echo:[CAT[2],'Prints text.','Writes its arguments to output. With > or >> the text goes into a file.','echo [text…]',{},['echo hello','echo hi > ~/hi.txt'],'The text.','None.',['cat'],'print text write string',1,'Only changes files when redirecting with > or >>.'],
whoami:[CAT[3],'Prints the current user name.','Shows the user the shell runs as (simulated: warlex).','whoami',{},['whoami'],'warlex','None.',['id'],'current user name',0,''],
id:[CAT[3],'Prints user and group IDs.','Shows the user ID, group ID and groups (simulated values).','id',{},['id'],'uid=1000(warlex) gid=1000(warlex) groups=1000(warlex),27(sudo)','None.',['whoami'],'user group identity uid',0,''],
uname:[CAT[3],'Prints system information.','Shows kernel name and details (simulated values).','uname [-a] [-r] [-s]',{'-a':'all information','-r':'kernel release','-s':'kernel name'},['uname','uname -a'],'Linux ubuntu …','None.',['whoami'],'system kernel version os info',0,''],
date:[CAT[3],'Prints the date and time.','Shows a fixed demonstration date in this simulation, not your real clock.','date',{},['date'],'Sun Nov  1 12:00:00 UTC 2026','None.',['cal'],'time clock today',0,''],
cal:[CAT[3],'Shows a calendar.','Prints a fixed demonstration calendar for November 2026.','cal',{},['cal'],'A month calendar.','None.',['date'],'calendar month',0,''],
history:[CAT[4],'Lists commands you ran.','Shows numbered previous commands of this session. Use Up/Down to recall them.','history',{},['history'],'1  ls\n2  pwd','None.',['clear'],'previous commands past',0,''],
man:[CAT[4],'Shows a command manual.','Prints a short manual entry from this simulation\'s database.','man command',{},['man ls'],'NAME, SYNOPSIS and DESCRIPTION.','No manual entry for x',['help'],'manual help documentation how to use',0,''],
apt:[CAT[4],'Package manager front end (Debian/Ubuntu).','Only apt --help is shown here; nothing is installed or run.','apt --help',{'--help':'show usage'},['apt --help'],'Usage text.','Other subcommands are not simulated.',['man'],'install package software update',0,'On real systems, installing needs sudo; install only from trusted repositories.']
};
C=Object.assign(Object.create(null),C);var NAMES=Object.keys(C);

/* ---------- virtual filesystem ---------- */
function FS0(){return{d:{'/':1,'/home':1,'/home/warlex':1,'/home/warlex/Documents':1,'/home/warlex/Downloads':1,'/home/warlex/labs':1,'/etc':1,'/var':1,'/var/log':1,'/tmp':1},
f:{'/etc/hostname':'ubuntu\n','/home/warlex/.bashrc':'# demo bashrc\nalias ll=\'ls -l\'\n','/home/warlex/Documents/notes.txt':'banana\napple\ncherry\napple\nLinux is fun\n','/home/warlex/labs/README.md':'Demo lab files. All data is fictional.\nTry grep on auth.log.\n','/home/warlex/labs/auth.log':'Nov  1 10:01:02 ubuntu sshd[1201]: Failed password for invalid user admin from 192.0.2.10 port 40222 ssh2\nNov  1 10:01:05 ubuntu sshd[1201]: Failed password for invalid user admin from 192.0.2.10 port 40224 ssh2\nNov  1 10:03:40 ubuntu sshd[1244]: Accepted publickey for warlex from 192.0.2.50 port 51022 ssh2\nNov  1 10:05:11 ubuntu sudo: warlex : TTY=pts/0 ; COMMAND=/usr/bin/apt update\nNov  1 10:07:30 ubuntu sshd[1301]: Failed password for root from 192.0.2.10 port 40310 ssh2\n','/var/log/syslog':'Nov  1 09:59:59 ubuntu systemd[1]: Started Demo service.\nNov  1 10:00:01 ubuntu CRON[900]: (root) CMD (demo job)\n'}}}
var fs=FS0(),cwd='/home/warlex',hist=[],hi=0,trans='';
function norm(p){if(p==='~'||p.indexOf('~/')===0)p='/home/warlex'+p.slice(1);if(p.charAt(0)!=='/')p=cwd+'/'+p;var o=[];p.split('/').forEach(function(s){if(!s||s==='.')return;if(s==='..')o.pop();else o.push(s)});return'/'+o.join('/')}
function par(p){var i=p.lastIndexOf('/');return i<1?'/':p.slice(0,i)}
function base(p){return p.slice(p.lastIndexOf('/')+1)}
function isD(p){return fs.d[p]===1}function isF(p){return Object.prototype.hasOwnProperty.call(fs.f,p)}
// Glob matching uses bounded dynamic programming for the two supported metacharacters.
function matchesGlob(value, pattern){
  let state = Array(value.length + 1).fill(false);
  state[0] = true;
  for (const token of pattern){
    const next = Array(value.length + 1).fill(false);
    next[0] = token === '*' && state[0];
    for(let j=1;j<=value.length;j++) next[j] = token==='*' ? (state[j] || next[j-1]) : (state[j-1] && (token==='?' || token===value[j-1]));
    state=next;
  }
  return state[value.length];
}
function kids(d){var o=[];Object.keys(fs.d).concat(Object.keys(fs.f)).forEach(function(k){if(k!=='/'&&par(k)===d)o.push(k)});return o.sort()}
function fl(r){var f='',a=[];r.forEach(function(x){if(typeof x==='string'&&x.length>1&&x.charAt(0)==='-'&&isNaN(x))f+=x.slice(1);else a.push(x)});return{f:f,a:a}}
function lines(s){var l=s.split('\n');if(l[l.length-1]==='')l.pop();return l}
function num(r,d){var i=r.indexOf('-n');if(i>-1&&r[i+1]!==undefined){var n=parseInt(r[i+1],10);r.splice(i,2);return isNaN(n)?d:n}return d}
function info(p,name){var d=isD(p);return(d?'drwxr-xr-x 2':'-rw-r--r-- 1')+' warlex warlex '+String(d?4096:fs.f[p].length).padStart(5)+' Nov  1 12:00 '+name}
function src(a,stdin,cmd){var o='',e='';if(!a.length)return{t:stdin||'',e:''};a.forEach(function(x){var p=norm(x);if(isF(p))o+=fs.f[p];else e+=cmd+': '+x+': No such file or directory\n'});return{t:o,e:e}}
function R(o,e){return{o:o||'',e:e||''}}
function run(t,sin){
  var n=t[0],r=t.slice(1),x=fl(r),f=x.f,a=x.a,o='',e='';
  switch(n){
  case'pwd':return R(cwd);
  case'whoami':return R('warlex');
  case'id':return R('uid=1000(warlex) gid=1000(warlex) groups=1000(warlex),27(sudo)');
  case'uname':return R(f.indexOf('a')>-1?'Linux ubuntu 6.8.0-demo #1 SMP SIMULATED x86_64 GNU/Linux':f.indexOf('r')>-1?'6.8.0-demo':'Linux');
  case'date':return R('Sun Nov  1 12:00:00 UTC 2026 (simulated)');
  case'cal':return R('   November 2026\nSu Mo Tu We Th Fr Sa\n 1  2  3  4  5  6  7\n 8  9 10 11 12 13 14\n15 16 17 18 19 20 21\n22 23 24 25 26 27 28\n29 30');
  case'echo':return R(r.join(' '));
  case'history':return R(hist.map(function(h,i){return String(i+1).padStart(4)+'  '+h}).join('\n'));
  case'cd':{var p=norm(a[0]||'~');if(isD(p)){cwd=p;return R()}return R('',isF(p)?'bash: cd: '+a[0]+': Not a directory':'bash: cd: '+a[0]+': No such file or directory')}
  case'ls':{var T=a.length?a:['.'];T.forEach(function(q,i){var p=norm(q);if(isF(p)){o+=(f.indexOf('l')>-1?info(p,q):q)+'\n';return}if(!isD(p)){e+='ls: cannot access \''+q+'\': No such file or directory\n';return}
    var ns=kids(p).map(function(k){return[k,base(k)]}).filter(function(k){return f.indexOf('a')>-1||k[1].charAt(0)!=='.'});
    if(f.indexOf('a')>-1)ns=[[p,'.'],[par(p),'..']].concat(ns);if(T.length>1)o+=(i?'\n':'')+q+':\n';
    o+=(f.indexOf('l')>-1?ns.map(function(k){return info(k[0],k[1])}).join('\n'):ns.map(function(k){return k[1]}).join('  '))+'\n'});return R(o.replace(/\n$/,''),e.replace(/\n$/,''))}
  case'cat':{var s=src(a,sin,'cat');return R(s.t.replace(/\n$/,''),s.e.replace(/\n$/,''))}
  case'head':case'tail':{var N=num(r,10);var q2=fl(r).a;var s2=src(q2,sin,n);var l=lines(s2.t);return R((n==='head'?l.slice(0,N):l.slice(Math.max(0,l.length-N))).join('\n'),s2.e.replace(/\n$/,''))}
  case'grep':{if(!a.length)return R('','Usage: grep [options] pattern [file…]');var pat=a[0],fs2=a.slice(1);var ignoreCase=f.indexOf('i')>-1;var needle=ignoreCase?pat.toLowerCase():pat;
    var srcs=fs2.length?fs2:[null],cnt=0;srcs.forEach(function(q){var txt;if(q===null)txt=sin||'';else{var p=norm(q);if(!isF(p)){e+='grep: '+q+': No such file or directory\n';return}txt=fs.f[p]}
      lines(txt).forEach(function(ln,i){if((ignoreCase?ln.toLowerCase():ln).includes(needle)){cnt++;o+=(fs2.length>1?q+':':'')+(f.indexOf('n')>-1?(i+1)+':':'')+ln+'\n'}})});
    return R(f.indexOf('c')>-1?String(cnt):o.replace(/\n$/,''),e.replace(/\n$/,''))}
  case'find':{var st=null,nm=null,ty=null;for(var i=0;i<r.length;i++){if(r[i]==='-name')nm=r[++i];else if(r[i]==='-type')ty=r[++i];else if(st===null&&r[i].charAt(0)!=='-')st=r[i]}
    var sp=norm(st||'.');if(!isD(sp)&&!isF(sp))return R('','find: \''+st+'\': No such file or directory');
    var out=[];
    Object.keys(fs.d).concat(Object.keys(fs.f)).sort().forEach(function(k){if(k!==sp&&k.indexOf(sp==='/'?'/':sp+'/')!==0)return;if(ty==='f'&&!isF(k))return;if(ty==='d'&&!isD(k))return;if(nm&&!matchesGlob(base(k),nm))return;out.push(k)});
    return R(out.join('\n'))}
  case'mkdir':a.forEach(function(q){var p=norm(q);if(isD(p)||isF(p)){e+='mkdir: cannot create directory \''+q+'\': File exists\n';return}
    if(!isD(par(p))){if(f.indexOf('p')>-1){var c='';p.split('/').filter(Boolean).forEach(function(s){c+='/'+s;fs.d[c]=1})}else e+='mkdir: cannot create directory \''+q+'\': No such file or directory\n';return}fs.d[p]=1});return R('',e.replace(/\n$/,''));
  case'touch':a.forEach(function(q){var p=norm(q);if(!isD(par(p))){e+='touch: cannot touch \''+q+'\': No such file or directory\n';return}if(!isF(p)&&!isD(p))fs.f[p]=''});return R('',e.replace(/\n$/,''));
  case'cp':case'mv':{if(a.length<2)return R('',n+': missing file operand');var s3=norm(a[0]),d3=norm(a[1]);if(isD(s3))return R('',n+': directories are not supported in this simulation');if(!isF(s3))return R('',n+': cannot stat \''+a[0]+'\': No such file or directory');
    if(isD(d3))d3=d3+'/'+base(s3);if(!isD(par(d3)))return R('',n+': cannot create \''+a[1]+'\': No such file or directory');fs.f[d3]=fs.f[s3];if(n==='mv'&&d3!==s3)delete fs.f[s3];return R()}
  case'wc':{var s4=src(a,sin,'wc');var tx=s4.t,L=lines(tx).length,W=tx.split(/\s+/).filter(Boolean).length,Cc=tx.length;var out2=f?[f.indexOf('l')>-1?L:'',f.indexOf('w')>-1?W:'',f.indexOf('c')>-1?Cc:''].filter(function(v){return v!==''}):[L,W,Cc];
    return R(out2.join(' ')+(a.length===1?' '+a[0]:''),s4.e.replace(/\n$/,''))}
  case'sort':{var s5=src(a,sin,'sort');var l5=lines(s5.t).sort();if(f.indexOf('r')>-1)l5.reverse();if(f.indexOf('u')>-1)l5=l5.filter(function(v,i){return l5.indexOf(v)===i});return R(l5.join('\n'),s5.e.replace(/\n$/,''))}
  case'man':{var c2=C[a[0]];if(!c2)return R('',a.length?'No manual entry for '+a[0]:'What manual page do you want?');var oo=Object.keys(c2[4]).map(function(k){return'  '+k+'  '+c2[4][k]}).join('\n');return R('NAME\n  '+a[0]+' - '+c2[1]+'\n\nSYNOPSIS\n  '+c2[3]+'\n\nDESCRIPTION\n  '+c2[2]+(oo?'\n\nOPTIONS\n'+oo:'')+'\n\n(simulated manual; click the command in the explorer for more)')}
  case'apt':return a.length&&a[0]!=='--help'?R('','E: apt is not executed in this simulation. Try: apt --help'):R('apt (simulated) — usage: apt [options] command\n\nCommon commands: list, search, show, install, remove, update, upgrade\n(only this help text is simulated; nothing is installed)');
  case'sudo':return R('','sudo: not available in this simulation');
  }
  return R('','bash: '+n+': command not found (not part of this simulation — type help)');
}
/* tokenizer, pipelines, redirects */
function tok(s){var out=[],re=/"([^"]*)"|'([^']*)'|(>>|>|\||[^\s|>"']+)/g,m;while((m=re.exec(s))){if(m[1]!==undefined)out.push(m[1]);else if(m[2]!==undefined)out.push(m[2]);else out.push(/^(>>|>|\|)$/.test(m[3])?{op:m[3]}:m[3])}return out}
var out=$('#t-out'),inp=$('#t-in'),pr=$('#t-pr');
function say(t,c){var d=E('div',c||'',t);out.appendChild(d);trans+=t+'\n';out.scrollTop=out.scrollHeight;return d}
function prompt(){return'warlex@ubuntu:'+(cwd==='/home/warlex'?'~':cwd.indexOf('/home/warlex/')===0?'~'+cwd.slice(12):cwd)+'$'}
function setPr(){pr.textContent=prompt()}
function helpOut(){var d=E('div');CAT.forEach(function(c){var r=E('div');r.appendChild(E('span','pm',c+': '));NAMES.filter(function(k){return C[k][0]===c}).forEach(function(k){r.appendChild(B(k,function(){openCmd(k)},'cl'));r.appendChild(document.createTextNode(' '))});d.appendChild(r)});d.appendChild(E('div','','Click a command to learn about it. Tab completes, Up/Down recalls history.'));out.appendChild(d);trans+='help: '+NAMES.join(' ')+'\n';out.scrollTop=out.scrollHeight}
function exec(line){
  line=line.trim();if(!line)return;if(line.length>1024){say('Use a command under 1025 characters.','er');return;}var pm=prompt();say(pm+' '+line,'pm');hist.push(line);hi=hist.length;
  if(line==='clear'){clr();doneCheck(line);return}if(line==='help'){helpOut();doneCheck(line);return}
  var tk=tok(line),segs=[[]];tk.forEach(function(x){if(x.op==='|')segs.push([]);else segs[segs.length-1].push(x)});
  var sin='',res=R(),rd=null;var succeeded=true;
  for(var i=0;i<segs.length;i++){var s=segs[i],k=-1;s.forEach(function(x,j){if(x.op==='>'||x.op==='>>')k=j});
    if(k>-1){rd={m:s[k].op,f:s[k+1]};s=s.slice(0,k)}if(!s.length||typeof s[0]!=='string'){say('bash: syntax error','er');return}
    res=run(s,sin);if(res.e){say(res.e,'er');succeeded=false;}if(res.o.length>131072){say('Output exceeds the local workspace limit.','er');return;}sin=res.o}
  if(rd){if(typeof rd.f!=='string'){say('bash: syntax error near redirect','er')}else{var p=norm(rd.f);if(!isD(par(p))||isD(p))say('bash: '+rd.f+': No such file or directory','er');else if((rd.m==='>>'&&isF(p)?fs.f[p].length:0)+res.o.length>131072){say('File exceeds the local workspace limit.','er');return;}else fs.f[p]=(rd.m==='>>'&&isF(p)?fs.f[p]:'')+res.o+'\n'}}
  else if(res.o)say(res.o);
  setPr();if(succeeded)doneCheck(line);sync();
}
function clr(){out.textContent='';trans=''}
function reset(){fs=FS0();cwd='/home/warlex';hist=[];hi=0;clr();setPr();say('Environment reset to the original simulated filesystem.','pm')}
function complete(){var v=inp.value,parts=v.split(' '),last=parts[parts.length-1],c;
  if(parts.length===1)c=NAMES.filter(function(k){return k.indexOf(last)===0});
  else{var i=last.lastIndexOf('/'),dp=i>-1?last.slice(0,i+1):'',np=last.slice(i+1);c=kids(norm(dp||'.')).filter(function(k){return base(k).indexOf(np)===0}).map(function(k){return dp+base(k)+(isD(k)?'/':'')})}
  if(c.length===1){parts[parts.length-1]=c[0];inp.value=parts.join(' ')+(parts.length===1?' ':'')}else if(c.length>1)say(c.join('  '))}
inp.addEventListener('keydown',function(e){
  if(e.key==='Enter'){var v=inp.value;inp.value='';exec(v)}
  else if(e.key==='ArrowUp'){e.preventDefault();if(hi>0){hi--;inp.value=hist[hi]}sync()}
  else if(e.key==='ArrowDown'){e.preventDefault();if(hi<hist.length-1){hi++;inp.value=hist[hi]}else{hi=hist.length;inp.value=''}sync()}
  else if(e.key==='Tab'&&!e.shiftKey&&inp.value.trim()){e.preventDefault();complete()}
  else if(e.key==='l'&&e.ctrlKey){e.preventDefault();clr()}});
inp.addEventListener('input',sync);
/* explain */
var ex=$('#t-ex');
function sync(){ex.textContent='';var t=tok(inp.value);if(t[0]==='sudo')t=t.slice(1);if(typeof t[0]==='string'&&C[t[0]])ex.appendChild(B('Explain this command ▸',function(){explain(inp.value)}))}
function explain(line){
  var t=tok(line),sudo=false;if(t[0]==='sudo'){sudo=true;t=t.slice(1)}var n=t[0],c=C[n],d=E('div');
  A(d,B('← CLOSE',closeM,'btn s sm x'),E('h2','','Explain: '+line));if(!c){d.appendChild(E('p','','Not a command in this simulation.'));openM(d);return}
  var rows=[[n,c[1]]];for(var i=1;i<t.length;i++){var x=t[i];if(typeof x!=='string'){rows.push([x.op,x.op==='|'?'pipe: sends output to the next command':x.op==='>'?'redirect: writes output to a file (overwrites)':'redirect: appends output to a file']);continue}
    if(x.indexOf('--')===0)rows.push([x,c[4][x]||'option not documented here']);
    else if(x.charAt(0)==='-'&&x.length>1&&isNaN(x))x.slice(1).split('').forEach(function(ch){rows.push(['-'+ch,c[4]['-'+ch]||'option not documented in this simulation'])});
    else rows.push([x,'argument: a file, directory, pattern or value the command works on'])}
  var tb=E('table');rows.forEach(function(r){var tr=E('tr');A(tr,E('th','',r[0]),E('td','',r[1]));tb.appendChild(tr)});A(d,E('div','tw',null)).appendChild(tb);
  A(d,E('p','','Expected output: '+c[6]),E('p','','Changes state: '+(c[10]?'yes, files in the simulated filesystem':'no, read-only')),E('p','','Elevated permissions: '+(sudo?'sudo is not available in this simulation. ':'')+(n==='apt'?'real installs need sudo.':'not needed.')),E('p','','Security: '+(c[11]||'no special considerations.')),B('Open full command page',function(){openCmd(n)}));
  openM(d)}
/* command page */
function openCmd(n,o){var c=C[n],d=E('div');if(!c)return;
  A(d,B('← CLOSE',closeM,'btn s sm x'),E('h2','',n),E('span','bdg',c[0]));
  A(d,E('p','','Purpose: '+c[1]),E('p','','Explanation: '+c[2]),E('p','','Syntax:'));d.appendChild(E('pre','cd',c[3]));
  var ok=Object.keys(c[4]);if(ok.length){d.appendChild(E('p','','Common options:'));var tb=E('table');ok.forEach(function(k){var tr=E('tr');A(tr,E('th','',k),E('td','',c[4][k]));tb.appendChild(tr)});A(d,E('div','tw')).appendChild(tb)}
  d.appendChild(E('p','','Examples (loads into the terminal; you press Enter):'));c[5].forEach(function(x){var r=E('div','mrow');A(r,E('code','',x),B('Try in Terminal',function(){tryIn(x)}));r.firstChild.style.cssText='font:13px var(--mono);color:var(--g);align-self:center';d.appendChild(r)});
  A(d,E('p','','Expected output:'));d.appendChild(E('pre','cd',c[6]));A(d,E('p','','Common errors: '+c[7]),E('p','','Changes state: '+(c[10]?'yes (simulated files)':'no')+(c[11]?' · Note: '+c[11]:'')));
  var r2=E('div','mrow');r2.appendChild(E('span','meta','Related:'));c[8].forEach(function(k){if(C[k])r2.appendChild(B(k,function(){openCmd(k)}))});d.appendChild(r2);openM(d,o)}
/* explorer */
var cat='all',cq=$('#c-q'),cr=$('#c-r'),cc=$('#c-cats');
function toks(q){return q.toLowerCase().split(/[^a-z0-9]+/).filter(function(t){return t.length>0&&'the for with into how what are and inside'.indexOf(t)<0})}
function cmdScore(k,t){var s=0,h=(k+' '+C[k][0]+' '+C[k][1]+' '+C[k][9]).toLowerCase();t.forEach(function(w){if(k===w)s+=10;else if(h.indexOf(w)>-1)s+=2});return s}
function explorer(){cr.textContent='';var t=toks(cq.value),l=NAMES.filter(function(k){return cat==='all'||C[k][0]===cat});
  if(t.length)l=l.map(function(k){return[cmdScore(k,t),k]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]});
  if(!l.length)cr.appendChild(E('div','pn','No command matches. Try: list files, find text, copy, count lines.'));
  l.forEach(function(k){var p=E('div','pn');var b=B(k,function(){openCmd(k)},'cl');b.style.font='600 14px var(--mono)';A(p,b,E('p','',C[k][1]));cr.appendChild(p)})}
['all'].concat(CAT).forEach(function(c){var b=E('button','',c==='all'?'ALL':c.toUpperCase());b.type='button';b.setAttribute('aria-pressed',c==='all');b.addEventListener('click',function(){cat=c;[].forEach.call(cc.children,function(x){x.setAttribute('aria-pressed',x===b)});explorer()});cc.appendChild(b)});
cq.addEventListener('input',explorer);explorer();
/* buttons */
var bt=$('#t-bt'),hp=$('#t-hp');
A(bt,B('CLEAR',function(){clr();inp.focus()}),B('RESET ENVIRONMENT',reset),B('COPY OUTPUT',function(){var b=this;(navigator.clipboard?navigator.clipboard.writeText(trans):Promise.reject()).then(function(){b.textContent='COPIED'},function(){b.textContent='COPY FAILED'});setTimeout(function(){b.textContent='COPY OUTPUT'},1400)}),
 B('HISTORY',function(){hp.hidden=!hp.hidden;hp.textContent='';if(!hist.length)hp.textContent='No commands yet.';hist.forEach(function(h){var b=B(h,function(){inp.value=h;inp.focus();sync()},'cl');hp.appendChild(b);hp.appendChild(E('br'))})}));
/* lessons */
var LS=[['Beginner','Listing files','ls shows directory contents; -a reveals hidden entries.','List everything in your home directory, including hidden files.','ls -la','You should see .bashrc, Documents, Downloads and labs.','Combine the -l and -a options.',/^ls\s+-\w*a/],
['Beginner','Reading a file','cat prints a file.','Print your notes file.','cat ~/Documents/notes.txt','Five lines of fruit and a Linux note.','~ means your home directory.',/^cat\s+.*notes\.txt/],
['Beginner','Creating directories','mkdir creates directories.','Create a directory called practice.','mkdir practice','No output; ls will now list practice.','Just give mkdir a name.',/^mkdir\s+\S+/],
['Beginner','Using command help','man shows a manual entry.','Read the manual for ls.','man ls','NAME, SYNOPSIS, DESCRIPTION and OPTIONS.','man takes the command name.',/^man\s+\w+/],
['Intermediate','Searching text','grep prints matching lines; -n adds line numbers.','Find failed logins in auth.log with line numbers.','grep -n Failed ~/labs/auth.log','Three lines mentioning Failed password, from 192.0.2.10.','Pattern first, then the file.',/^grep\s.*Failed/],
['Intermediate','Processing text with pipes','A pipe | sends one command\'s output to the next.','Count the failed-login lines.','grep Failed ~/labs/auth.log | wc -l','The number 3.','Pipe grep into wc -l.',/\|\s*wc/],
['Intermediate','Finding files','find locates files by name.','Find every .log file under your home directory.','find ~ -name "*.log"','/home/warlex/labs/auth.log','Use -name with a wildcard in quotes.',/^find\s/],
['Advanced','Log analysis: counting events','grep -c counts matching lines.','Count how many lines contain "Failed password".','grep -c "Failed password" ~/labs/auth.log','3','Use -c, quote the phrase.',/^grep\s+-\w*c/]];
var dn=ld('wlx-les',[]);dn=Array.isArray(dn)?Array.from(new Set(dn.filter(x=>Number.isInteger(x)&&x>=0&&x<LS.length))):[];var ll=$('#l-l');
function lessons(){ll.textContent='';$('#l-p').textContent='Progress: '+dn.length+' / '+LS.length+' lessons.';$('#l-b').style.width=Math.round(dn.length/LS.length*100)+'%';
  LS.forEach(function(l,i){var p=E('details','pn');var s=E('summary','',(dn.indexOf(i)>-1?'✓ ':'')+l[1]);s.appendChild(E('span','bdg',l[0]));p.appendChild(s);
    A(p,E('p','',l[2]),E('p','','Task: '+l[3]),E('pre','cd',l[4]),E('p','','Expected: '+l[5]));var r=E('div','mrow');var h=E('span','meta','');A(r,B('Load example',function(){tryIn(l[4])}),B('Hint',function(){h.textContent=l[6]}),h);p.appendChild(r);ll.appendChild(p)})}
function doneCheck(line){
  const canonical=tok(line).map(t=>typeof t==='string'?t:t.op).join(' ');
  const completed=LS.findIndex(lesson=>tok(lesson[4]).map(t=>typeof t==='string'?t:t.op).join(' ')===canonical);
  if(completed>=0&&!dn.includes(completed)){dn.push(completed);sv('wlx-les',dn);lessons();}
}

lessons();
/* terminal bottom of page start */
setPr();say('MADE BY 0XWARLEX — simulated Ubuntu-style terminal. Type help to begin.','pm');

$('#shell-run').addEventListener('click',function(){var value=inp.value;inp.value='';exec(value);inp.focus()});
})();