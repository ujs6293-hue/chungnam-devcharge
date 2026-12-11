/* 충청남도 개발부담금 산정관리 프로그램 — 오프라인 실행용 서비스워커 */
const VER='cn-devcharge-v2';
/* 같은 주소(ujs6293-hue.github.io)를 쓰는 다른 시스템의 캐시를 지우지 않도록 'cn-devcharge-' 로 시작하는 자기 캐시만 정리 */
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'];
const LIB='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cn-devcharge-')&&k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // 앱 화면: 네트워크 우선(최신판), 실패하면 저장본
  if(url.origin===location.origin&&(req.mode==='navigate'||url.pathname.endsWith('.html'))){
    e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(VER).then(c=>c.put('./index.html',cp))}return r}).catch(()=>caches.match('./index.html')));return}
  // 아이콘·매니페스트·엑셀 읽기 도구: 저장본 우선
  if(url.origin===location.origin||req.url===LIB){
    e.respondWith(caches.open(VER).then(c=>c.match(req)).then(m=>m||fetch(req).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(VER).then(c=>c.put(req,cp))}return r})))}
});
