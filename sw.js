const BUILD = "0.5.8.1";
const PREFIX = "stroypro-shell-";
const CACHE = PREFIX + BUILD;
const root = new URL("./", self.location.href);
const files = ["style.css","app.js","catalog.js","upgrade.js","interface.js","sections.js","expenses.js","payments.js","purchase.js","modal.js","calculators.js","pwa-update.js","offline.js","objects.js","navigation.js","vendor/html2pdf.bundle.min.js"].map(p=>p+"?v="+BUILD);
const assets = ["index.html","logo.webp","icon.png",...files];
self.addEventListener("install", event => {
    event.waitUntil((async()=>{
        const cache = await caches.open(CACHE);
        try {
        await cache.addAll(assets.map(p=>new Request(new URL(p,root),{cache:"reload"})));
        const html = await cache.match(new URL("index.html",root));
        if (!(await html.text()).includes('name="stroypro-build" content="'+BUILD+'"')) {
            throw new Error("Build mismatch");
        }
        } catch(error) { await caches.delete(CACHE); throw error; }
    })());
});
self.addEventListener("activate", event => {
    event.waitUntil((async()=>{
        // Keep the previous shell for tabs still running the preceding build.
        const keys=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
        const compare=(a,b)=>{const x=a.slice(PREFIX.length).split(".").map(Number),y=b.slice(PREFIX.length).split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}return 0;};
        const older=keys.filter(k=>compare(k,CACHE)<0).sort(compare);
        await Promise.all(older.slice(0,-1).map(k=>caches.delete(k)));
        await self.clients.claim();
    })());
});
self.addEventListener("fetch", event => {
    const req=event.request, url=new URL(req.url);
    if(req.method!=="GET" || url.origin!==root.origin || !url.pathname.startsWith(root.pathname)) return;
    if(url.searchParams.has("_check")) return;
    if(req.mode==="navigate"){
        event.respondWith((async()=>{
            try { const response=await fetch(req); if(response.ok) return response; } catch {}
            const cache=await caches.open(CACHE);
            return await cache.match(new URL("index.html",root)) || Response.error();
        })());
        return;
    }
    if(!assets.some(p=>new URL(p,root).pathname===url.pathname)) return;
    event.respondWith((async()=>{
        const cache=await caches.open(CACHE);
        const hit=await cache.match(req);
        if(hit) return hit;
        for(const key of await caches.keys()){
            if(!key.startsWith(PREFIX)) continue;
            const old=await (await caches.open(key)).match(req);
            if(old) return old;
        }
        try { const response=await fetch(req); if(response.ok) return response; } catch {}
        return Response.error();
    })());
});
