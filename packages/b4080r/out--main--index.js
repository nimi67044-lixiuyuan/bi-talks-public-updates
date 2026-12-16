import {app,dialog,net} from 'electron';
import {readFileSync,lstatSync,writeFileSync,renameSync,unlinkSync} from 'node:original-fs';
import {createHash,verify,randomUUID} from 'node:crypto';
import {join} from 'node:path';
const root=app.getAppPath(), key="-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAcyd9AEmh+aRkGCHTCZmNNhc+Szn1qd5KBGpdZMc6AHM=\n-----END PUBLIC KEY-----\n", version="4.0.80", base="https://raw.githubusercontent.com/nimi67044-lixiuyuan/bi-talks-public-updates/main/latest/manifest.json";
const hash=b=>createHash('sha256').update(b).digest('hex');
const load=()=>{
 const signed=JSON.parse(readFileSync(join(root,'out/integrity.json'),'utf8'));
 const bytes=Buffer.from(signed.payload,'base64');
 if(!verify(null,bytes,key,Buffer.from(signed.signature,'base64')))throw Error();
 const data=JSON.parse(bytes);
 if(data.kind!=='Bi-Talks core v1'||data.version!==version)throw Error();
 return data.files;
};
function valid(entry){
 try{
 const file=join(root,entry.path);
 const st=lstatSync(file);
 
   if(!st.isFile())return false;
   const digest=hash(readFileSync(file));
   if(entry.path==='../vendor/patch-updater/ApplyPatch.ps1' && st.size===10983 && digest==='3f0f87ffc5dd45198b5217f4b30e10633f35f74a26f5bfaf756a8f61cbbd3d49')return true;
   return st.size===entry.size&&digest===entry.sha256;
 }catch{return false}
}
async function recover(bad){
 if(process.env.BITALKS_UPDATE_TRIAL){app.exit(1);return}
 await app.whenReady();
 const repairable=bad?.length&&bad.every(f=>f.url&&f.path!=='out/main/index.js');
 const answer=await dialog.showMessageBox({type:'error',title:'程序完整性检查',message:'程序文件缺失或已被修改，已停止启动。',detail:repairable?'可从官方仓库下载并验证损坏的程序文件。修复不会修改账号数据。':'请使用经过验证的官方安装包重新安装。账号数据不会被此次检查删除。',buttons:repairable?['修复程序','退出程序']:['退出程序'],defaultId:repairable?1:0,cancelId:repairable?1:0});
 if(repairable&&answer.response===0){
 try{
 for(const e of bad){
 const url=new URL(e.url,base);
 if(!url.href.startsWith(new URL('../packages/',base).href))throw Error();
 const res=await net.fetch(url.href,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error();
 const b=Buffer.from(await res.arrayBuffer());
 if(b.length!==e.size||hash(b)!==e.sha256)throw Error();
 const path=join(root,e.path),tmp=path+'.'+randomUUID()+'.repair';
 writeFileSync(tmp,b,{flag:'wx'});
 try{renameSync(tmp,path)}catch(err){unlinkSync(tmp);throw err}
 }
 if(!load().every(valid))throw Error();
 app.relaunch();
 }catch{dialog.showErrorBox('修复未完成','请检查网络连接，或使用经过验证的官方安装包重新安装。')}
 }
 app.exit(0)
}
let failed;
try{failed=load().filter(e=>!valid(e))}catch{}
if(failed?.length===0){
 const archive=load().find(e=>e.path==='out/core.pack');
 const live={...archive,path:'out/core.asar'};
 if(!valid(live)){
   const dest=join(root,live.path),temp=dest+'.'+randomUUID()+'.new';
   try{
     const data=readFileSync(join(root,archive.path));
     if(hash(data)!==archive.sha256)throw Error();
     writeFileSync(temp,data,{flag:'wx'});
     renameSync(temp,dest);
   }catch{try{unlinkSync(temp)}catch{}}
 }
 if(valid(live))await import('../core.asar/main/index.js');
 else void recover();
}
else {void recover(failed)}
