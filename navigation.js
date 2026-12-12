(() => {
    let restoring=false, busy=false;
    const session=Date.now().toString(36);
    let index=0, internalBack=false;
    const routes=[];
    const visible=()=>[...document.querySelectorAll(".screen")].find(s=>!s.hidden)?.id||"home";
    function route(){const screen=visible();return {screen,object:screen==="spObjects"?window.spObjectRoute??null:null,objectFinance:screen==="spObjects"&&!!window.spObjectFinance,estimate:screen==="editor"?currentId||null:null};}
    let current={...route(),session,index};
    history.replaceState(current,"");routes.push(current);
    function record(){
        if(restoring)return;
        const next=route();
        if(next.screen===current.screen&&next.object===current.object&&next.objectFinance===current.objectFinance&&next.estimate===current.estimate)return;
        current={...next,session,index:++index};
        routes.push(current);history.replaceState(current,"");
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
            if(animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.querySelector("main").animate([{transform:"translateX(-24px)",opacity:.75},{transform:"translateX(0)",opacity:1}],{duration:180,easing:"ease-out"});
        }finally{restoring=false;busy=false;}
    }
    window.addEventListener("popstate",event=>restore(event.state));
    const main=document.querySelector("main");
    main.style.touchAction="pan-y pinch-zoom";
    const nav=document.querySelector("body > nav");
    if(nav){nav.style.position="fixed";nav.style.bottom="0";nav.style.left="0";nav.style.right="0";nav.style.zIndex="100";nav.style.isolation="isolate";}
    main.style.isolation="isolate";
    document.documentElement.style.overscrollBehaviorX="none";
    let gesture=null;
    const reset=()=>{gesture=null;main.style.transform="";main.style.transition="";};
    main.addEventListener("touchstart",e=>{
        reset();
        if(busy||current.index===0||e.touches.length!==1||document.querySelector("dialog[open]")||e.target.closest("input,textarea,select,button,a,[contenteditable],canvas"))return;
        const t=e.touches[0];
        if(t.clientX<16)return;
        gesture={x:t.clientX,y:t.clientY,active:false};
    },{passive:true});
    main.addEventListener("touchmove",e=>{
        if(!gesture)return;
        if(e.touches.length!==1){reset();return;}
        const t=e.touches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
        if(!gesture.active){
            if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){reset();return;}
            if(dx< -12){reset();return;}
            if(dx<14||dx<Math.abs(dy)*1.5)return;
            gesture.active=true;
        }
        if(e.cancelable)e.preventDefault();
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches)main.style.transform="translateX("+Math.max(0,Math.min(dx*.45,innerWidth*.3))+"px)";
    },{passive:false});
    main.addEventListener("touchend",e=>{
        if(!gesture)return;
        const t=e.changedTouches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
        const go=gesture.active&&dx>75&&dx>Math.abs(dy)*1.5;
        reset();
        if(go&&!busy&&routes.length>1){internalBack=true;const target=routes[routes.length-2];restore(target).then(()=>{if(current.index===target.index)routes.pop();});}
    },{passive:true});
    main.addEventListener("touchcancel",reset,{passive:true});
})();