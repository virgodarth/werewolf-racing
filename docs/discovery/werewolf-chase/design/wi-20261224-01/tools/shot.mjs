import { chromium } from '@playwright/test';
export const URL_=process.env.U??'http://localhost:4311/?seed=7';
export async function boot(clock, opt={}){
  const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});
  const p=await b.newPage({viewport:{width:opt.w??1280,height:opt.h??720}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.addInitScript(at=>{const R=Date,o=at-R.now();class P extends R{constructor(...a){a.length?super(...a):super(R.now()+o)}static now(){return R.now()+o}}globalThis.Date=P;},new Date('2026-12-27T19:00:00').getTime());
  await p.goto(URL_,{waitUntil:'load'});
  await p.waitForSelector('#app[data-roster=ok]',{timeout:60000});
  await p.getByRole('button',{name:/^(Tiếp tục|Continue)$/}).click();
  return {b,p,clock};
}
const NAMES=['An','Bình','Châu','Dũng','Giang','Hà','Hải','Hạnh','Hiếu','Hoa','Hùng','Hương','Khánh','Lan','Linh','Long','Mai','Minh','Nam','Nga','Ngọc','Nhung','Phong','Phúc','Quân','Quỳnh','Sơn','Tâm','Thảo','Trang'];
const FAM=['Lê','Trần','Phạm','Vũ','Đỗ','Bùi','Hồ'];
export const list=Array.from({length:200},(_,i)=>`${FAM[(i*3+(i/30|0))%7]} ${NAMES[i%30]} ${i+1}`);
export async function setup(p,clock){
  await p.getByRole('radio',{name:new RegExp(`^✓? ?${clock} s$`)}).click();
  await p.getByLabel(/Người chạy, mỗi dòng một tên|Runners, one name per line/).fill(list.join('\n'));
}
export async function toLine(p){
  await p.getByRole('button',{name:/^(Chia vai|Deal the roles)$/}).click();
  const l=p.getByRole('button',{name:/^(Ra vạch xuất phát|To the start line)$/});
  await l.click({timeout:30000});
  await p.waitForSelector('#app[data-flow=Ready]');await p.waitForSelector('[data-held=false]',{timeout:90000});
}
export const go=p=>p.getByRole('button',{name:/^(Bắt đầu đua|Start the race)$/}).click();
