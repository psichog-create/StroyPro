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
    navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;render();}).catch(()=>{indicator.textContent="Офлайн-режим недоступен";});
})();