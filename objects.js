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
    let passports=read("stroypro_objects",[]);
    if(!Array.isArray(passports)){storageFailures.add("stroypro_objects");passports=[];}
    const statuses=["Новый","В работе","Приостановлен","Завершён"];
    const findObject=id=>passports.find(p=>p.id===id);
    function sync(){
        const next=[...passports];
        for(const item of estimates){
            if(next.some(p=>p.id===item.objectId || p.legacy===key(item)))continue;
            const [name,client]=JSON.parse(key(item));
            next.push({id:item.objectId||uid(),legacy:key(item),name,client,address:"",phone:"",start:"",end:"",status:"Новый"});
        }
        if(next.length!==passports.length && write("stroypro_objects",next))passports=next;
    }
    function groups(){
        sync();
        const map=new Map(passports.map(p=>[p.id,[]]));
        for(const item of estimates){
            const p=findObject(item.objectId)||passports.find(p=>p.legacy===key(item));
            const k=p?.id||key(item);
            if(!map.has(k))map.set(k,[]);
            map.get(k).push(item);
        }
        return map;
    }
    function objectFor(k){return findObject(k)||(()=>{const [name,client]=JSON.parse(k);return {name,client,status:"Новый"};})();}
    window.spExportObjects=()=>{sync();if(storageFailures.has("stroypro_objects"))throw Error("Objects unavailable");return passports;};
    let linkedId=null;
    function button(label, action, cls="secondary"){
        const b=document.createElement("button"); b.type="button"; b.className=cls; b.textContent=label; b.onclick=action; return b;
    }
    function heading(text){const h=document.createElement("h2");h.textContent=text;screen.append(h);}
    const style=document.createElement("style");
    style.textContent="#spObjects .sp-object-card{display:block;width:100%;text-align:left;background:#242424;color:#fff;border:1px solid #393939;border-radius:12px;padding:12px;margin:0 0 8px;min-height:44px;font-weight:normal} #spObjects .sp-object-top,#spObjects .sp-object-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px} #spObjects .sp-object-top strong{overflow-wrap:anywhere;min-width:0} #spObjects .sp-object-meta{display:block;color:#aaa;font-size:12px;margin:5px 0} #spObjects .sp-object-amount{color:#ff8800;white-space:nowrap} #spObjects .sp-object-chevron{color:#ff8800} #spObjects .sp-object-summary{padding:12px;margin-bottom:8px} #spObjects .sp-object-summary .result{padding:8px 0} #spObjects .sp-object-summary .result:last-child{border-bottom:0} #spObjects .sp-object-summary .result:nth-child(2) strong{color:#ff8800} #spObjects > button:not(.sp-object-card){min-height:44px;margin:0 0 12px}";
    style.textContent+=" #spObjects .sp-object-card[hidden]{display:none!important} #spObjects .sp-estimate-wrap .sp-object-chevron{display:none} #spObjects .sp-estimate-wrap{position:relative;margin-bottom:8px} #spObjects .sp-estimate-wrap .sp-object-card{padding-right:54px;margin:0} #spObjects .sp-estimate-actions{position:absolute;right:4px;top:4px;display:flex;gap:0} #spObjects .sp-estimate-icon{display:grid;place-items:center;width:44px;height:44px;min-height:44px;padding:0;margin:0;background:transparent;color:#aaa;border:0} #spObjects .sp-estimate-icon:last-child{color:#d88b8b}";
    style.textContent+=" #spObjects .sp-estimate-wrap .sp-object-chevron{display:none} #spObjects > input{display:block;width:100%;box-sizing:border-box;margin:0 0 12px} #spObjects > button:not(.sp-object-card){margin-bottom:12px}";
    style.textContent+=" #spObjects .sp-object-summary .result strong{color:inherit;overflow-wrap:anywhere;text-align:right} #spObjects .sp-object-summary .result:nth-last-child(2) strong{color:#ff8800}";document.head.append(style);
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
    collect=function(){const data=oldCollect();data.estimateName=titleInput.value.trim();if(linkedId)data.objectId=linkedId;return data;};
    const oldLoad=loadEditor;
    loadEditor=function(data){linkedId=findObject(data.objectId)?.id||passports.find(p=>p.legacy===key(data))?.id||null;titleInput.value=data.estimateName||"";return oldLoad(data);};
    const oldClear=clearEditor;
    clearEditor=function(){linkedId=null;titleInput.value="";return oldClear();};
    function line(parent,label,value){
        const row=document.createElement("div");row.className="result";
        const a=document.createElement("span"),b=document.createElement("strong");
        a.textContent=label;b.textContent=value;row.append(a,b);parent.append(row);
    }
    async function create(project="",client="",id=null){
        if(!(await canLeave()))return;
        clearEditor();
        linkedId=id;
        $("project").value=project;
        $("client").value=client;
        showScreen("editor");
        dirty=Boolean(project);
    }
    function editPassport(id=null){
        const p=findObject(id)||{name:"",client:"",address:"",phone:"",start:"",end:"",status:"Новый"};
        const dialog=document.createElement("dialog");
        dialog.style.cssText="background:#242424;color:#fff;border:1px solid #444;border-radius:14px;width:min(92vw,460px);max-height:85dvh;overflow:auto;padding:16px;box-sizing:border-box";
        const form=document.createElement("form");
        const h=document.createElement("h2");h.textContent=id?"Редактирование объекта":"Новый объект";form.append(h);
        const inputs={};
        for(const [k,label,type] of [["name","Название объекта","text"],["client","Заказчик","text"],["address","Адрес","text"],["phone","Телефон","tel"],["start","Начало работ","date"],["end","Окончание работ","date"],["status","Статус","select"]]){
            const l=document.createElement("label");l.textContent=label;
            const el=document.createElement(type==="select"?"select":"input");
            if(type==="select"){for(const status of statuses)el.add(new Option(status,status));}else el.type=type;
            el.value=p[k]||"";el.required=k==="name";l.append(el);form.append(l);inputs[k]=el;
        }
        const save=document.createElement("button");save.type="submit";save.textContent="Сохранить объект";
        form.append(save,button("Отмена",()=>dialog.close()));
        form.onsubmit=e=>{
            e.preventDefault();
            const values=Object.fromEntries(Object.entries(inputs).map(([k,el])=>[k,el.value.trim()]));
            if(!values.name){inputs.name.focus();return;}
            if(values.start&&values.end&&values.end<values.start){inputs.end.setCustomValidity("Окончание не может быть раньше начала");inputs.end.reportValidity();return;}
            const entry={...p,...values,id:id||uid()};
            if(!id)entry.legacy=JSON.stringify([values.name,values.client]);
            if(!id&&passports.some(x=>x.legacy===entry.legacy|| (x.name===entry.name&&x.client===entry.client))){window.spAlert("Такой объект уже существует.");return;}
            const next=id?passports.map(x=>x.id===id?entry:x):[...passports,entry];
            if(!write("stroypro_objects",next))return;
            passports=next;dialog.close();updateHome();detail(entry.id);
        };
        inputs.end.oninput=inputs.start.oninput=()=>inputs.end.setCustomValidity("");
        dialog.append(form);document.body.append(dialog);dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();
    }
    let back = () => showScreen("home");
    function list(){
        window.spObjectRoute=null;
        back=()=>showScreen("home");
        screen.replaceChildren();
        heading("Объекты");
        screen.append(button("＋ Новый объект",()=>editPassport(),""));
        const search=document.createElement("input");search.placeholder="Поиск объекта или заказчика";search.setAttribute("aria-label",search.placeholder);screen.append(search);
        const results=document.createElement("div");results.style.paddingTop="12px";search.style.setProperty("margin-bottom","0","important");screen.append(results);
        const all=groups();
        if(!all.size){const p=document.createElement("p");p.textContent="Создайте первый объект.";screen.append(p);}
        for(const [k,items] of all){
            const {name,client,address,status}=objectFor(k);
            const card=compactCard(name||"Без названия",client||"Заказчик не указан","Смет: "+items.length,money(items.reduce((sum,item)=>sum+totalOf(item),0)),()=>detail(k));
            card.dataset.search=(name+" "+client+" "+(address||"")).toLowerCase();results.append(card);
        }
        search.oninput=()=>{for(const card of results.children)card.hidden=!card.dataset.search.includes(search.value.trim().toLowerCase());};
    }
    function detail(k){
        window.spObjectRoute=k;
        window.spRecordRoute?.();
        back=list;
        const items=groups().get(k)||[];
        const p=objectFor(k),{name,client}=p;
        screen.replaceChildren();
        const head=document.createElement("div");head.className="sp-object-top";const h=document.createElement("h2");h.textContent=name||"Без названия";head.append(h);if(p.id){const edit=button("✎",()=>editPassport(p.id),"secondary");edit.setAttribute("aria-label","Редактировать объект");edit.style.cssText="width:44px;min-height:44px;margin:0;color:#ff8800";head.append(edit);}screen.append(head);
        const box=document.createElement("div");box.className="panel sp-object-summary";
        line(box,"Статус",p.status||"Новый");
        line(box,"Адрес",p.address||"—");
        line(box,"Заказчик",client||"—");
        line(box,"Телефон",p.phone||"—");
        line(box,"Начало работ",p.start||"—");
        line(box,"Окончание работ",p.end||"—");
        line(box,"Стоимость всех смет",money(items.reduce((sum,item)=>sum+totalOf(item),0)));
        line(box,"Количество смет",String(items.length));
        screen.append(box,button("＋ Добавить смету",()=>create(name,client,p.id),""));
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