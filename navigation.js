(() => {
    let restoring=false, busy=false;
    const session=Date.now().toString(36);
    let index=0;
    const visible=()=>[...document.querySelectorAll(".screen")].find(s=>!s.hidden)?.id||"home";
    function route(){const screen=visible();return {screen,object:screen==="spObjects"?window.spObjectRoute??null:null,objectFinance:screen==="spObjects"&&!!window.spObjectFinance,estimate:screen==="editor"?currentId||null:null};}
    let current={...route(),session,index};
    history.replaceState(current,"");
    function record(){
        if(restoring)return;
        const next=route();
        if(next.screen===current.screen&&next.object===current.object&&next.objectFinance===current.objectFinance&&next.estimate===current.estimate)return;
        current={...next,session,index:++index};
        history.pushState(current,"");
    }
    window.spRecordRoute=record;
    const base=showScreen;
    showScreen=function(...args){
        const result=base.apply(this,args);
        if(result&&typeof result.then==="function")return result.then(value=>{record();return value;});
        record();return result;
    };
    window.addEventListener("popstate",async event=>{
        const target=event.state;
        if(!target||target.session!==session||busy)return;
        busy=true;
        const previous=current;
        try{
            if(visible()==="editor"&&dirty&&!(await canLeave())){
                history.pushState(previous,"");return;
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
        }finally{restoring=false;busy=false;}
    });
})();