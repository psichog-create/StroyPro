(() => {
    let restoring=false, busy=false;
    const session=Date.now().toString(36);
    let index=0, internalBack=false;
    const routes=[];
    const mobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
    const snapshots=new Map();
    let lastView=null;
    const visible=()=>[...document.querySelectorAll(".screen")].find(s=>!s.hidden)?.id||"home";
    function route(){const screen=visible();return {screen,object:screen==="spObjects"?window.spObjectRoute??null:null,objectFinance:screen==="spObjects"&&!!window.spObjectFinance,estimate:screen==="editor"?currentId||null:null};}
    let current={...route(),session,index};
    history.replaceState(current,"");routes.push(current);
    function record(){
        if(restoring)return;
        const next=route();
        if(next.screen===current.screen&&next.object===current.object&&next.objectFinance===current.objectFinance&&next.estimate===current.estimate)return;
        current={...next,session,index:++index};
        if(lastView)snapshots.set(routes[routes.length-1].index,lastView);
        routes.push(current);if(mobile)history.replaceState(current,"");else history.pushState(current,"");
        lastView=capture();
    }
    window.spRecordRoute=record;
    const base=showScreen;
    showScreen=function(...args){
        const result=base.apply(this,args);
        if(result&&typeof result.then==="function")return result.then(value=>{record();return value;});
        record();return result;
    };
    async function restore(target){
        if(!target||target.session!==session||busy)return;
        busy=true;
        const previous=current;
        const animate=internalBack;internalBack=false;
        try{
            if(visible()==="editor"&&dirty&&!(await canLeave())){
                return;
            }
            restoring=true;
            if(target.screen==="editor"){
                const item=estimates.find(e=>e.id===target.estimate);
                if(item)loadEditor(item);else{clearEditor();await showScreen("editor");}
            }else{
                await showScreen(target.screen);
                if(target.screen==="spObjects")window.spRestoreObjects?.(target.object,target.objectFinance);
            }
            current={...route(),session,index:target.index};
            history.replaceState(current,"");
            lastView=capture();
        }finally{restoring=false;busy=false;}
    }
    window.addEventListener("popstate",async event=>{
        const target=event.state;
        if(!target||target.session!==session)return;
        const previous=current;
        await restore(target);
        if(current.index===target.index){
            const i=routes.findIndex(r=>r.index===target.index);
            if(i>=0)routes.splice(i+1);else routes.push(current);
        }else history.pushState(previous,"");
    });
    const main=document.querySelector("main"), header=document.querySelector("body > header"), nav=document.querySelector("body > nav");
    const page=document.createElement("div");page.id="spSwipePage";if(mobile){header.before(page);page.append(header,main);}
    page.style.touchAction="pan-y";page.style.background=getComputedStyle(document.body).backgroundColor;
    if(mobile&&nav){nav.style.position="fixed";nav.style.bottom="0";nav.style.left="0";nav.style.right="0";nav.style.zIndex="100";}
    if(mobile)document.documentElement.style.overscrollBehaviorX="none";
    if(mobile)document.body.style.overflowX="clip";
    function capture(){
        if(!mobile)return null;
        const copy=page.cloneNode(true);
        const originals=page.querySelectorAll("input,textarea,select"), copies=copy.querySelectorAll("input,textarea,select");
        originals.forEach((el,i)=>{copies[i].value=el.value;copies[i].checked=el.checked;});
        return {copy,scroll:window.scrollY};
    }
    lastView=capture();
    page.addEventListener("input",()=>{if(!busy)lastView=capture();});
    window.addEventListener("scroll",()=>{if(!gesture&&!busy&&lastView)lastView.scroll=window.scrollY;},{passive:true});
    let gesture=null,layer=null;
    function cleanup(){layer?.remove();layer=null;page.style.transform="";page.style.transition="";page.style.position="";page.style.zIndex="";gesture=null;}
    function preview(){
        const target=routes[routes.length-2],saved=snapshots.get(target.index);
        if(!saved)return false;
        layer=document.createElement("div");layer.setAttribute("aria-hidden","true");layer.inert=true;
        layer.style.cssText="position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:1;background:"+getComputedStyle(document.body).backgroundColor;
        const clone=saved.copy.cloneNode(true);clone.style.transform="translateY(-"+saved.scroll+"px)";layer.append(clone);document.body.append(layer);
        page.style.position="relative";page.style.zIndex="2";return true;
    }
    function move(dx){const x=Math.max(0,Math.min(innerWidth,dx));page.style.transform="translateX("+x+"px)";if(layer)layer.style.transform="translateX("+(x-innerWidth)+"px)";}
    page.addEventListener("touchstart",e=>{
        if(busy||gesture||routes.length<2||e.touches.length!==1||document.querySelector("dialog[open]")||e.target.closest("input,textarea,select,[contenteditable],canvas"))return;
        const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,active:false};
    },{passive:true});
    page.addEventListener("touchmove",e=>{
        if(!gesture)return;
        if(e.touches.length!==1){cleanup();return;}
        const t=e.touches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
        if(!gesture.active){
            if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)||dx< -12){cleanup();return;}
            if(dx<12||dx<Math.abs(dy)*1.5)return;
            gesture.active=true;preview();
        }
        if(e.cancelable)e.preventDefault();move(dx);
    },{passive:false});
    page.addEventListener("touchend",async e=>{
        if(!gesture)return;
        const t=e.changedTouches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
        const go=dx>55&&dx>Math.abs(dy)*1.3;
        if(!go){cleanup();return;}
        if(e.cancelable)e.preventDefault();
        if(!layer)preview();
        const target=routes[routes.length-2];
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
            page.style.transition="transform 180ms ease-out";if(layer)layer.style.transition="transform 180ms ease-out";move(innerWidth);
            await new Promise(resolve=>setTimeout(resolve,190));
        }
        cleanup();
        await restore(target);
        if(current.index===target.index)routes.pop();
    },{passive:false});
    page.addEventListener("touchcancel",cleanup,{passive:true});
})();