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
    function heading(text){const bar=document.createElement("div");bar.className="sp-object-toolbar";bar.style.cssText="display:flex;align-items:center;gap:8px;margin:0 0 12px";const b=button("",()=>back(),"sp-object-back");b.setAttribute("aria-label","Назад");b.style.cssText="display:grid;place-items:center;flex:0 0 44px;width:44px;height:44px;min-height:44px;padding:0;margin:0;background:transparent;border:0;color:#ff8800;box-shadow:none";b.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';const h=document.createElement("h2");h.textContent=text;h.style.margin="0";bar.append(b,h);screen.append(bar);}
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
    let touch = null;
    screen.addEventListener("touchstart", e => {
        const t=e.touches[0];
        touch=e.touches.length===1 && t.clientX<=32 && !e.target.closest("input,select,textarea") ? {x:t.clientX,y:t.clientY} : null;
    },{passive:true});
    screen.addEventListener("touchcancel",()=>{touch=null;},{passive:true});
    screen.addEventListener("touchend",e=>{
        const start=touch; touch=null;
        if(!start||screen.hidden)return;
        const t=e.changedTouches[0], dx=t.clientX-start.x,dy=Math.abs(t.clientY-start.y);
        if(dx>85 && dx>dy*2)back();
    },{passive:true});
    function list(){
        back=()=>showScreen("home");
        screen.replaceChildren();
        heading("Объекты");
        screen.append(button("＋ Новый объект",()=>create(),""));
        const all=groups();
        if(!all.size){const p=document.createElement("p");p.textContent="Создайте первую смету объекта.";screen.append(p);}
        for(const [k,items] of all){
            const box=document.createElement("div");box.className="panel";
            const [name,client]=JSON.parse(k);
            const h=document.createElement("h3");h.textContent=name||"Без названия";
            box.append(h);
            line(box,"Заказчик",client||"—");
            line(box,"Смет",String(items.length));
            line(box,"Стоимость",money(items.reduce((sum,item)=>sum+totalOf(item),0)));
            box.append(button("Открыть объект",()=>detail(k)));
            screen.append(box);
        }
    }
    function detail(k){
        back=list;
        const items=groups().get(k)||[];
        const [name,client]=JSON.parse(k);
        screen.replaceChildren();
        heading(name||"Без названия");
        const box=document.createElement("div");box.className="panel";
        line(box,"Заказчик",client||"—");
        line(box,"Стоимость всех смет",money(items.reduce((sum,item)=>sum+totalOf(item),0)));
        line(box,"Количество смет",String(items.length));
        screen.append(box,button("＋ Добавить смету",()=>create(name,client),""));
        for(const item of items){
            const card=document.createElement("div");card.className="panel";
            line(card,item.date||"Смета",money(totalOf(item)));
            line(card,"Статус",item.status||"Новый");
            card.append(button("Открыть смету",()=>openEstimate(item.id)));
            screen.append(card);
        }
    }
    panel.onclick=()=>{showScreen("spObjects");list();};
    panel.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();panel.click();}};
    const oldHome=updateHome;
    updateHome=function(){oldHome();objectCount.textContent=String(groups().size);note.textContent="Смет: "+estimates.length+" · Открыть ›";};
    updateHome();
})();