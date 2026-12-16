(() => {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    const indicator=document.createElement("div");
    indicator.setAttribute("role","status");
    indicator.style.cssText="font-size:12px;color:#aaa;text-align:right;padding:0 12px 6px";
    document.querySelector("header")?.append(indicator);
    let ready=false;
    function render(){
        indicator.textContent=navigator.onLine?(ready?"В сети · офлайн готов":"В сети · подготовка офлайн"):(ready?"Офлайн":"Офлайн · кеш не подтверждён");
    }
    window.addEventListener("online",render);
    window.addEventListener("offline",render);
    render();
    async function verify(){
        ready=false;
        try{
            const build=document.querySelector('meta[name="stroypro-build"]')?.content;
            const key="stroypro-shell-"+build;
            if(build && "caches" in window && await caches.has(key)){
                const cache=await caches.open(key);
                const html=await cache.match(new URL("index.html",location.href));
                const paths=["style.css","app.js","catalog.js","upgrade.js","interface.js","sections.js","expenses.js","payments.js","purchase.js","modal.js","calculators.js","pwa-update.js","offline.js","objects.js","navigation.js","vendor/html2pdf.bundle.min.js"];
                ready=!!html && (await html.text()).includes('name="stroypro-build" content="'+build+'"') && (await Promise.all([...paths.map(p=>p+"?v="+build),"logo.webp","icon.png"].map(p=>cache.match(new URL(p,location.href))))).every(Boolean);
            }
        }catch{}
        render();
    }
    navigator.serviceWorker.addEventListener("controllerchange",verify);
    window.addEventListener("pageshow",verify);
    navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>{
        reg.addEventListener("updatefound",()=>{reg.installing?.addEventListener("statechange",verify);});
        return navigator.serviceWorker.ready;
    }).then(verify).catch(()=>{indicator.textContent="Офлайн-режим недоступен";});
})();