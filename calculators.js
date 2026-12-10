(() => {
  const screen = $("calc");
  const old = [...screen.querySelectorAll(":scope > .panel")];
  const purchase = $("purchaseCalculator");
  const menu = document.createElement("div");
  menu.className = "calc-menu";
  const heading = screen.querySelector("h2");
  const toolbar = document.createElement("div");
  toolbar.className = "calc-toolbar";
  heading.before(toolbar);
  const back = document.createElement("button");
  back.type = "button"; back.className = "calc-back"; back.hidden = true;
  back.setAttribute("aria-label","Все калькуляторы");
  back.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M5 12h14"/></svg>';
  toolbar.append(back,heading);
  toolbar.after(menu);
  const panels = [...old];
  const fmt = n => n.toLocaleString("ru-RU", {maximumFractionDigits: 3});
  const field = (key,label,value) => '<label for="cc-'+key+'">'+label+'</label><input id="cc-'+key+'" type="number" min="0" step="any" value="'+value+'">';
  function open(panel) {
    menu.hidden = !!panel; back.hidden = !panel;
    panels.forEach(p => p.hidden = p !== panel);
    heading.textContent = panel ? (panel.querySelector("h3")?.textContent.trim() || "Закупка материалов") : "Калькуляторы";
    panels.forEach(p => { const h = p.querySelector("h3"); if(h) h.hidden = p === panel; });
    window.scrollTo(0,0);
  }
  back.onclick = () => open(null);
  function tile(title,desc,panel) {
    const b = document.createElement("button"); b.className = "calc-tile";
    const strong = document.createElement("strong"); strong.textContent = title;
    const small = document.createElement("small"); small.textContent = desc;
    const paths = {
      "Плитка": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      "Ламинат": '<path d="M3 4h18v16H3zM3 9h18M3 15h18M9 4v5M15 9v6M9 15v5"/>',
      "Краска": '<rect x="3" y="3" width="15" height="6" rx="2"/><path d="M18 6h3v6h-9v3M10 15h4v6h-4z"/>',
      "Обои": '<path d="M6 3h12a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6ZM3 6v12a3 3 0 0 0 3 3h12V9M8 12v5M13 12v5"/>',
      "Штукатурка": '<path d="m3 20 18-7L10 3 3 20ZM12 10l5-5 3 3-5 5"/>',
      "Стяжка и бетон": '<path d="m3 8 9-5 9 5-9 5-9-5ZM3 8v9l9 5 9-5V8M12 13v9"/>',
      "Площадь": '<path d="m3 16 13-13 5 5L8 21zM7 12l3 3M11 8l3 3M15 4l3 3"/>',
      "Кирпичная кладка": '<path d="M3 4h18v16H3zM3 9h18M3 15h18M9 4v5M15 9v6M9 15v5"/>',
      "Закупка": '<path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'
    };
    const icon = document.createElement("span");
    icon.className = "calc-tile-icon";
    icon.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[title]+'</svg>';
    if(title === "Закупка") {
      b.classList.add("calc-purchase-tile");
      strong.textContent = "Закупка материалов";
      const copy = document.createElement("span"); copy.append(strong,small);
      b.append(icon,copy);
    } else {
      b.append(icon,strong);
      b.setAttribute("aria-label", title+": "+desc);
    }
    b.onclick = () => open(panel); menu.append(b);
  }
  function transfer(name,qty,unit,price) {
    if (!(qty > 0) || !Number.isFinite(qty)) return;
    $("purchaseMode").value = "single"; $("purchaseMode").onchange();
    $("purchaseName").value = name; $("purchaseUnit").value = unit;
    $("purchaseQty").value = String(Number(qty.toFixed(3))); $("purchasePrice").value = String(price || 0);
    $("purchaseQty").dispatchEvent(new Event("input",{bubbles:true}));
    open(purchase);
  }
  function custom(title,desc,fields,compute) {
    const p = document.createElement("div"); p.className = "panel calc-detail";
    p.innerHTML = "<h3>"+title+"</h3>"+fields+'<div class="calc-output" aria-live="polite"></div><div class="calc-actions"></div>';
    screen.append(p); panels.push(p); tile(title,desc,p);
    const get = k => {const e=p.querySelector("#cc-"+k); return Math.max(0,Number(e.value)||0);};
    function render() {
      const result=compute(get,p);
      const output=p.querySelector(".calc-output"), actions=p.querySelector(".calc-actions");
      output.replaceChildren(); actions.replaceChildren();
      for(const [label,value] of result.rows) {
        const row=document.createElement("div"); row.className="home-finance-row";
        const a=document.createElement("span"); a.textContent=label;
        const b=document.createElement("strong"); b.textContent=value; row.append(a,b); output.append(row);
      }
      for(const item of result.items||[]) {
        const b=document.createElement("button"); b.textContent="＋ В закупку: "+item[0]; b.disabled=!(item[1]>0);
        b.onclick=()=>transfer(...item); actions.append(b);
      }
    }
    p.addEventListener("input",render); p.addEventListener("change",render); render();
  }
  function covering(title) {
    custom(title,"Площадь, запас и упаковки",field("area","Площадь, м²",20)+field("reserve","Запас, %",10)+field("pack","Площадь упаковки, м² (0 — без упаковок)",2)+field("price","Цена за м², ₽",0),g=>{
      const need=g("area")*(1+g("reserve")/100), pack=g("pack"), count=pack?Math.ceil(need/pack-1e-9):0, qty=pack?count*pack:Math.ceil(need*1000)/1000;
      return {rows:[["С запасом",fmt(need)+" м²"],["Упаковок",pack?fmt(count):"—"],["Купить",fmt(qty)+" м²"],["Стоимость",money(qty*g("price"))]],items:[[title,qty,"м²",g("price")]]};
    });
  }
  covering("Плитка"); covering("Ламинат");
  custom("Краска","Расход в литрах",field("area","Площадь стен, м²",50)+field("rate","Расход, л/м² на слой",0.15)+field("layers","Количество слоёв",2)+field("price","Цена за литр, ₽",0),g=>{
    const qty=Math.ceil(g("area")*g("rate")*g("layers")*100)/100;
    return {rows:[["Необходимо",fmt(qty)+" л"],["Стоимость",money(qty*g("price"))]],items:[["Краска",qty,"л",g("price")]]};
  });
  custom("Обои","Количество рулонов",field("length","Периметр стен, м",12)+field("height","Высота стены, м",2.7)+field("width","Ширина рулона, м",0.53)+field("roll","Длина рулона, м",10)+field("repeat","Раппорт, м (0 — без подгонки)",0)+field("price","Цена рулона, ₽",0),g=>{
    const h=g("height"), r=g("repeat"), cut=r?Math.ceil(h/r)*r:h, strips=g("width")?Math.ceil(g("length")/g("width")):0, per=cut?Math.floor(g("roll")/cut):0, qty=per?Math.ceil(strips/per):0;
    return {rows:[["Полос из рулона",fmt(per)],["Рулонов",per?fmt(qty):"Проверьте размеры"],["Стоимость",money(qty*g("price"))]],items:[["Обои (рулон)",qty,"шт.",g("price")]]};
  });
  custom("Штукатурка","Расход сухой смеси",field("area","Площадь, м²",20)+field("depth","Толщина слоя, мм",10)+field("rate","Расход кг/м² при 10 мм (по упаковке)",10)+field("pack","Вес мешка, кг",25)+field("price","Цена мешка, ₽",0),g=>{
    const kg=g("area")*g("depth")/10*g("rate"), qty=g("pack")?Math.ceil(kg/g("pack")):0;
    return {rows:[["Смесь",fmt(kg)+" кг"],["Мешков",fmt(qty)],["Стоимость",money(qty*g("price"))]],items:[["Штукатурка",qty,"мешок",g("price")]]};
  });
  custom("Стяжка и бетон","Объём смеси",field("length","Длина, м",5)+field("width","Ширина, м",4)+field("depth","Толщина, см",5)+field("reserve","Запас, %",5)+field("price","Цена за м³, ₽",0),g=>{
    const qty=Math.ceil(g("length")*g("width")*g("depth")/100*(1+g("reserve")/100)*1000)/1000;
    return {rows:[["Объём с запасом",fmt(qty)+" м³"],["Стоимость",money(qty*g("price"))]],items:[["Бетон / стяжка",qty,"м³",g("price")]]};
  });
  custom("Площадь","Стены и пол",field("length","Длина комнаты, м",5)+field("width","Ширина, м",4)+field("height","Высота, м",2.7)+field("open","Проёмы, м²",0),g=>({rows:[["Пол / потолок",fmt(g("length")*g("width"))+" м²"],["Стены без проёмов",fmt(Math.max(0,2*(g("length")+g("width"))*g("height")-g("open")))+" м²"]]}));
  custom("Кирпичная кладка","Кирпич, раствор и стоимость",field("length","Суммарная длина стен, м",10)+field("height","Высота, м",3)+field("open","Площадь проёмов, м²",4)+'<label>Толщина кладки</label><select id="cc-thick"><option value="1">½ кирпича</option><option value="2" selected>1 кирпич</option><option value="3">1,5 кирпича</option><option value="4">2 кирпича</option><option value="5">2,5 кирпича</option></select><label>Тип кирпича</label><select id="cc-brick"><option value="65">Одинарный 250 × 120 × 65</option><option value="88">Полуторный 250 × 120 × 88</option><option value="138">Двойной 250 × 120 × 138</option></select>'+field("joint","Шов, мм",10)+field("reserve","Запас, %",5)+field("price","Цена кирпича, ₽/шт.",0)+field("mortar","Цена раствора, ₽/м³",0)+field("labor","Работа, ₽/м² кладки",0),g=>{
    const area=Math.max(0,g("length")*g("height")-g("open")), j=g("joint")/1000, layers=g("thick"), h=g("brick")/1000;
    const thickness=layers*0.12+(layers-1)*j, volume=area*thickness;
    const raw=area*layers/((0.25+j)*(h+j)), qty=Math.ceil(raw*(1+g("reserve")/100));
    const mortar=Math.ceil(Math.max(0,volume-raw*0.25*0.12*h)*(1+g("reserve")/100)*1000)/1000;
    return {rows:[["Площадь",fmt(area)+" м²"],["Объём кладки",fmt(volume)+" м³"],["Кирпич с запасом",fmt(qty)+" шт."],["Раствор (оценка)",fmt(mortar)+" м³"],["Материалы",money(qty*g("price")+mortar*g("mortar"))],["Работа",money(area*g("labor"))],["Всего",money(qty*g("price")+mortar*g("mortar")+area*g("labor"))]],items:[["Кирпич",qty,"шт.",g("price")],["Кладочный раствор",mortar,"м³",g("mortar")]]};
  });
  tile("Закупка","Количество и стоимость",purchase);
  open(null);
})();