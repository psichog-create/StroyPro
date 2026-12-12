(() => {
    const panel = $("home").querySelector(".home-stat-card");
    panel.querySelector(".home-stat-label").textContent = "Всего объектов";
    const count = $("count");
    count.hidden = true;
    const objectCount = document.createElement("h2");
    objectCount.id = "spObjectsCount";
    count.after(objectCount);
    const note = panel.querySelector(".home-stat-note");
    panel.setAttribute("role","button");
    panel.tabIndex = 0;
    panel.style.cursor = "pointer";
    const screen = document.createElement("section");
    screen.id = "spObjects";
    screen.className = "screen";
    screen.hidden = true;
    document.querySelector("main").append(screen);
    const key = item => JSON.stringify([String(item.project || "").trim(), String(item.client || "").trim()]);
    function groups(){
        const map = new Map();
        for(const item of estimates){
            const k = key(item);
            if(!map.has(k)) map.set(k,[]);
            map.get(k).push(item);
        }
        return map;
    }
    function button(label, action, cls="secondary"){
        const b=document.createElement("button"); b.type="button"; b.className=cls; b.textContent=label; b.onclick=action; return b;
    }
    function heading(text){const h=document.createElement("h2");h.textContent=text;screen.append(h);}
    const style=document.createElement("style");
    style.textContent="#spObjects .sp-object-card{display:block;width:100%;text-align:left;background:#242424;color:#fff;border:1px solid #393939;border-radius:12px;padding:12px;margin:0 0 8px;min-height:44px;font-weight:normal} #spObjects .sp-object-top,#spObjects .sp-object-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px} #spObjects .sp-object-top strong{overflow-wrap:anywhere;min-width:0} #spObjects .sp-object-meta{display:block;color:#aaa;font-size:12px;margin:5px 0} #spObjects .sp-object-amount{color:#ff8800;white-space:nowrap} #spObjects .sp-object-chevron{color:#ff8800} #spObjects .sp-object-summary{padding:12px;margin-bottom:8px} #spObjects .sp-object-summary .result{padding:8px 0} #spObjects .sp-object-summary .result:last-child{border-bottom:0} #spObjects .sp-object-summary .result:nth-child(2) strong{color:#ff8800} #spObjects > button:not(.sp-object-card){min-height:44px;margin:0 0 12px}";
    style.textContent+=" #spObjects .sp-object-card[hidden]{display:none!important} #spObjects .sp-estimate-wrap .sp-object-chevron{display:none} #spObjects .sp-estimate-wrap{position:relative;margin-bottom:8px} #spObjects .sp-estimate-wrap .sp-object-card{padding-right:54px;margin:0} #spObjects .sp-estimate-actions{position:absolute;right:4px;top:4px;display:flex;gap:0} #spObjects .sp-estimate-icon{display:grid;place-items:center;width:44px;height:44px;min-height:44px;padding:0;margin:0;background:transparent;color:#aaa;border:0} #spObjects .sp-estimate-icon:last-child{color:#d88b8b}";
    style.textContent+=" #spObjects .sp-estimate-wrap .sp-object-chevron{display:none} #spObjects > input{display:block;width:100%;box-sizing:border-box;margin:0 0 12px} #spObjects > button:not(.sp-object-card){margin-bottom:12px}";
    document.head.append(style);
    function compactCard(title,meta,foot,amount,action){
        const card=button("",action,"sp-object-card");
        const top=document.createElement("span");top.className="sp-object-top";
        const name=document.createElement("strong");name.textContent=title;
        const arrow=document.createElement("span");arrow.className="sp-object-chevron";arrow.textContent="›";arrow.setAttribute("aria-hidden","true");top.append(name,arrow);
        const middle=document.createElement("span");middle.className="sp-object-meta";middle.textContent=meta;
        const bottom=document.createElement("span");bottom.className="sp-object-bottom";
        const caption=document.createElement("small");caption.textContent=foot;
        const value=document.createElement("strong");value.className="sp-object-amount";value.textContent=amount;bottom.append(caption,value);
        card.append(top,middle,bottom);return card;
    }
    const titleInput=document.createElement("input");
    titleInput.id="spEstimateName";titleInput.placeholder="Например, черновые работы";
    const titleLabel=document.createElement("label");titleLabel.htmlFor=titleInput.id;titleLabel.textContent="Название сметы";
    const titlePanel=document.createElement("div");titlePanel.className="panel";titlePanel.append(titleLabel,titleInput);
    $("project").closest(".panel").after(titlePanel);
    titleInput.addEventListener("input",()=>{dirty=true;});
    const oldCollect=collect;
    collect=function(){const data=oldCollect();data.estimateName=titleInput.value.trim();return data;};
    const oldLoad=loadEditor;
    loadEditor=function(data){titleInput.value=data.estimateName||"";return oldLoad(data);};
    const oldClear=clearEditor;
    clearEditor=function(){titleInput.value="";return oldClear();};
    function line(parent,label,value){
        const row=document.createElement("div");row.className="result";
        const a=document.createElement("span"),b=document.createElement("strong");
        a.textContent=label;b.textContent=value;row.append(a,b);parent.append(row);
    }
    async function create(project="",client=""){
        if(!(await canLeave()))return;
        clearEditor();
        $("project").value=project;
        $("client").value=client;
        showScreen("editor");
        dirty=Boolean(project);
    }
    let back = () => showScreen("home");
    function list(){
        window.spObjectRoute=null;
        back=()=>showScreen("home");
        screen.replaceChildren();
        heading("Объекты");
        screen.append(button("＋ Новый объект",()=>create(),""));
        const search=document.createElement("input");search.placeholder="Поиск объекта или заказчика";search.setAttribute("aria-label",search.placeholder);screen.append(search);
        const results=document.createElement("div");results.style.paddingTop="12px";search.style.setProperty("margin-bottom","0","important");screen.append(results);
        const all=groups();
        if(!all.size){const p=document.createElement("p");p.textContent="Создайте первую смету объекта.";screen.append(p);}
        for(const [k,items] of all){
            const [name,client]=JSON.parse(k);
            const card=compactCard(name||"Без названия",client||"Заказчик не указан","Смет: "+items.length,money(items.reduce((sum,item)=>sum+totalOf(item),0)),()=>detail(k));
            card.dataset.search=(name+" "+client).toLowerCase();results.append(card);
        }
        search.oninput=()=>{for(const card of results.children)card.hidden=!card.dataset.search.includes(search.value.trim().toLowerCase());};
    }
    function detail(k){
        window.spObjectRoute=k;
        window.spRecordRoute?.();
        back=list;
        const items=groups().get(k)||[];
        const [name,client]=JSON.parse(k);
        screen.replaceChildren();
        heading(name||"Без названия");
        const box=document.createElement("div");box.className="panel sp-object-summary";
        line(box,"Заказчик",client||"—");
        line(box,"Стоимость всех смет",money(items.reduce((sum,item)=>sum+totalOf(item),0)));
        line(box,"Количество смет",String(items.length));
        screen.append(box,button("＋ Добавить смету",()=>create(name,client),""));
        for(const [i,item] of items.entries()){
            const wrap=document.createElement("div");wrap.className="sp-estimate-wrap";
            wrap.append(compactCard(item.estimateName||"Смета "+(items.length-i),item.date||"",item.status||"Новый",money(totalOf(item)),()=>openEstimate(item.id)));
            const actions=document.createElement("div");actions.className="sp-estimate-actions";
            for(const [label,svg,action] of [["Удалить",'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6M14 10v6"/>',async()=>{await deleteEstimate(item.id);if(!screen.hidden){if(groups().has(k))detail(k);else{list();window.spRecordRoute?.();}}updateHome();}]]){
                const b=button("",action,"sp-estimate-icon");b.title=label;b.setAttribute("aria-label",label);b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg>';actions.append(b);
            }
            wrap.append(actions);screen.append(wrap);
        }
    }
    window.spRestoreObjects=k=>{if(k===null||k===undefined)list();else detail(k);};
    const baseShow=showScreen;
    showScreen=function(id,...args){if(id==="history"){list();id="spObjects";}return baseShow.call(this,id,...args);};
    panel.onclick=()=>showScreen("history");
    panel.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();panel.click();}};
    const oldHome=updateHome;
    updateHome=function(){oldHome();objectCount.textContent=String(groups().size);note.textContent="Смет: "+estimates.length+" · Открыть ›";};
    updateHome();
})();