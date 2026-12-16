
const $ = id => document.getElementById(id);

const fields = [
    "project", "client", "materials",
    "workers", "other", "advance"
];

let currentId = null;
let currentPriceId = null;
let dirty = false;

const storageSnapshots = new Map();
const storageFailures = new Set();

function read(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        const parsed = value === null ? fallback : JSON.parse(value);
        if (value !== null && (
            ((key === "stroypro_history" || key === "stroypro_prices") && !Array.isArray(parsed)) ||
            (key === "stroypro_catalog_rates" && (!parsed || typeof parsed !== "object" || Array.isArray(parsed)))
        )) throw new Error("Invalid storage");
        storageSnapshots.set(key, value);
        return parsed;
    } catch {
        storageFailures.add(key);
        alert("Не удалось прочитать сохранённые данные (" + key + "). Запись заблокирована до восстановления данных.");
        return fallback;
    }
}

function write(key, value) {
    try {
        if (storageFailures.has(key)) {
            alert("Сохранение заблокировано: исходные данные не удалось прочитать.");
            return false;
        }
        const current = localStorage.getItem(key);
        if (storageSnapshots.has(key) && current !== storageSnapshots.get(key)) {
            alert("Данные изменились в другой вкладке. Сохранение отменено. Проверьте изменения перед обновлением страницы.");
            return false;
        }
        const serialized = JSON.stringify(value);
        localStorage.setItem(key, serialized);
        storageSnapshots.set(key, serialized);
        return true;
    } catch {
        alert("Ошибка сохранения. Проверьте настройки браузера.");
        return false;
    }
}

function uid() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}

function today() {
    return new Date().toLocaleDateString("ru-RU");
}

function num(value) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function money(value) {
    const n = Number(value);
    return (Number.isFinite(n) ? n : 0).toLocaleString("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 2
    });
}

function fmt(value) {
    const n = Number(value);
    return (Number.isFinite(n) ? n : 0).toLocaleString("ru-RU", {
        maximumFractionDigits: 3
    });
}

function escapeText(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function notify(text) {
    $("status").textContent = text;
}

let estimates = read("stroypro_history", null);

if (!Array.isArray(estimates)) {
    const old = read("stroypro", null);
    estimates = [];

    if (old && Array.isArray(old.works)) {
        estimates.push({
            ...old,
            id: uid(),
            date: today(),
            status: "Новый"
        });
        write("stroypro_history", estimates);
    }
}

// Never overwrite a history containing unreadable or duplicate records.
const historyIds = new Set();
const validHistory = estimates.filter(item => {
    if (!item || typeof item.id !== "string" || !item.id || historyIds.has(item.id) ||
        !Array.isArray(item.works) || !item.works.every(work => work && typeof work === "object" && !Array.isArray(work))) return false;
    historyIds.add(item.id);
    return true;
});
if (validHistory.length !== estimates.length) {
    storageFailures.add("stroypro_history");
    alert("В истории обнаружены повреждённые или повторяющиеся записи. Показаны доступные сметы. Сохранение заблокировано, исходные данные сохранены. Восстановите проверенную резервную копию.");
}
estimates = validHistory;

let prices = read("stroypro_prices", []);

if (!Array.isArray(prices)) prices = [];

function showScreen(id) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.hidden = screen.id !== id;
    });

    document.querySelectorAll("nav button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.tab === id
        );
    });

    if (id === "history") renderHistory();
    if (id === "prices") renderPrices();
    if (id === "home") updateHome();
    if (id === "editor") updatePriceSelect();

    notify("");
    window.scrollTo(0, 0);
}

function totalOf(data) {
    return data.works.reduce((sum, work) => {
        return sum + num(work.quantity) * num(work.price);
    }, 0);
}

function updateHome() {
    $("count").textContent = estimates.length;

    const debt = estimates.reduce((sum, item) => {

        return sum + Math.max(
            0, totalOf(item) - num(item.advance)
        );
    }, 0);

    $("debt").textContent = money(debt);
}

function addWork(data = {}) {
    const row = document.createElement("div");
    row.className = "work";

    row.innerHTML = `
        <label>Наименование работы</label>
        <input class="name" placeholder="Название работы">

        <div class="work-grid">
            <div>
                <label>Объём</label>
                <input class="quantity" type="number"
                    min="0" step="any">
            </div>

            <div>
                <label>Ед. изм.</label>
                <select class="unit">
                    <option>м²</option>
                    <option>м³</option>
                    <option>м</option>
                    <option>шт.</option>
                    <option>час</option>
                    <option>услуга</option>
                </select>
            </div>

            <div>
                <label>Цена, ₽</label>
                <input class="price" type="number"
                    min="0" step="any">
            </div>
        </div>

        <div class="work-bottom">
            <strong class="sum">0 ₽</strong>
            <button class="danger">Удалить</button>
        </div>
    `;

    row.querySelector(".name").value = data.name ?? "";
    row.querySelector(".quantity").value = data.quantity ?? 1;
    row.querySelector(".unit").value = data.unit ?? "м²";
    row.querySelector(".price").value = data.price ?? 0;

    row.querySelector("button").onclick = () => {
        row.remove();
        dirty = true;
        calculate();
    };

    $("works").appendChild(row);
    dirty = true;
    calculate();
}


function collect() {
    const data = {};

    fields.forEach(id => {
        data[id] = $(id).value;
    });

    data.id = currentId || uid();
    data.date = today();
    data.status = $("orderStatus").value;

    data.works = Array.from(
        $("works").querySelectorAll(".work")
    ).map(row => ({
        name: row.querySelector(".name").value,
        quantity: num(row.querySelector(".quantity").value),
        unit: row.querySelector(".unit").value,
        price: num(row.querySelector(".price").value),
        sectionId: row.dataset.sectionId || ""
    }));

    return data;
}


function calculate() {
    const data = collect();

    document.querySelectorAll(".work").forEach(row => {
        const quantity = num(row.querySelector(".quantity").value);
        const price = num(row.querySelector(".price").value);

        row.querySelector(".sum").textContent =
            money(quantity * price);
    });

    const total = totalOf(data);

    const expenses =
        num(data.materials) +
        num(data.workers) +
        num(data.other);

    const profit = total - expenses;

    $("total").textContent = money(total);
    $("expenses").textContent = money(expenses);
    $("balance").textContent = money(total - num(data.advance));
    $("profit").textContent = money(profit);

    $("profit").style.color =
        profit < 0 ? "#ff5555" : "#45d483";
}

let estimateLeavePending = false;
async function canLeave() {
    if (estimateLeavePending) return false;
    if (!dirty) return true;
    estimateLeavePending = true;
    try {
        return await window.spConfirm("Изменения в смете не сохранены. Выйти без сохранения?", {
            title: "Несохранённая смета",
            confirmText: "Выйти без сохранения",
            cancelText: "Продолжить редактирование",
            danger: true
        });
    } finally {
        estimateLeavePending = false;
    }
}

function clearEditor() {
    currentId = null;

    fields.forEach(id => {
        $(id).value =
            ["project", "client"].includes(id) ? "" : "0";
    });

    $("orderStatus").value = "Новый";
    $("editorTitle").textContent = "Новая смета";
    $("works").innerHTML = "";

    addWork();
    dirty = false;
}

async function newEstimate() {
    if (!(await canLeave())) return;

    clearEditor();
    showScreen("editor");
}

function saveEstimate() {
    const data = collect();

    if (!data.project.trim()) {
        window.spAlert("Введите название объекта.");
        $("project").focus();
        return;
    }

    const index = estimates.findIndex(
        item => item.id === data.id
    );

    const next = [...estimates];

    if (index >= 0) {
        next[index] = data;
    } else {
        next.unshift(data);
    }

    if (!write("stroypro_history", next)) return;

    estimates = next;
    currentId = data.id;
    dirty = false;

    $("editorTitle").textContent = "Редактирование сметы";

    showScreen("history");
    notify("Смета успешно сохранена!");
}

function makeButton(text, action, className = "") {
    const button = document.createElement("button");

    button.textContent = text;
    button.className = className;
    button.onclick = action;

    return button;
}

function renderHistory() {
    const list = $("historyList");
    const query = $("search").value.toLowerCase();

    list.innerHTML = "";

    const filtered = estimates.filter(item => {
        return `${item.project} ${item.client}`
            .toLowerCase().includes(query);
    });

    if (!filtered.length) {
        list.textContent = "Сметы не найдены.";
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "history-item";

        card.innerHTML = `
            <span class="order-status">
                ${escapeText(item.status || "Новый")}
            </span>
            <h3>${escapeText(item.project)}</h3>
            <p>Клиент: ${escapeText(item.client || "Не указан")}</p>
            <p>${escapeText(item.date)}</p>
            <div class="history-price">
                ${money(totalOf(item))}
            </div>
        `;

        const buttons = document.createElement("div");
        buttons.className = "history-buttons";

        buttons.append(
            makeButton("Открыть", () => openEstimate(item.id)),
            makeButton("Копировать", () => duplicateEstimate(item.id), "secondary"),
            makeButton("Удалить", () => deleteEstimate(item.id), "danger")
        );

        card.appendChild(buttons);
        list.appendChild(card);
    });
}

function loadEditor(data) {
    currentId = data.id;

    fields.forEach(id => {
        $(id).value = data[id] ?? "";
    });

    $("orderStatus").value = data.status || "Новый";
    $("works").innerHTML = "";

    data.works.forEach(work => addWork(work));

    $("editorTitle").textContent = "Редактирование сметы";

    calculate();
    dirty = false;

    showScreen("editor");
}

async function openEstimate(id) {
    if (!(await canLeave())) return;

    const item = estimates.find(data => data.id === id);

    if (item) loadEditor(item);
}

async function duplicateEstimate(id) {
    if (!(await canLeave())) return;

    const item = estimates.find(data => data.id === id);

    if (!item) return;

    const copy = {
        ...JSON.parse(JSON.stringify(item)),
        id: uid(),
        project: item.project + " — копия",
        status: "Новый",
        advance: 0,
        payments: [],
        expenseGroups: [],
        internalExpenses: [],
        weeklyReports: [],
        payroll: [],
        crew: [],
        materials: 0,
        workers: 0,
        other: 0,
        date: today()
    };

    const next = [copy, ...estimates];

    if (!write("stroypro_history", next)) return;

    estimates = next;
    loadEditor(copy);
}

async function deleteEstimate(id) {
    const item = estimates.find(entry => entry.id === id);
    if (!item) return;
    if (!(await window.spConfirm("Удалить смету «" + item.project + "»?", {
        title: "Удаление сметы",
        confirmText: "Удалить",
        cancelText: "Отмена",
        danger: true
    }))) return;
    if (estimates.find(entry => entry.id === id) !== item) return;

    const next = estimates.filter(item => item.id !== id);

    if (!write("stroypro_history", next)) return;

    estimates = next;

    if (currentId === id) clearEditor();

    renderHistory();
}

function savePrice() {
    const name = $("priceName").value.trim();

    if (!name || $("priceValue").value === "") {
        window.spAlert("Введите название и цену работы.");
        return;
    }

    const item = {
        id: currentPriceId || uid(),
        name,
        unit: $("priceUnit").value,
        price: num($("priceValue").value)
    };

    const next = prices.filter(p => p.id !== item.id);
    next.push(item);

    if (!write("stroypro_prices", next)) return;

    prices = next;
    currentPriceId = null;

    $("priceName").value = "";
    $("priceValue").value = "";

    renderPrices();
    notify("Расценка сохранена!");
}

function renderPrices() {
    const list = $("priceList");
    list.innerHTML = "";

    if (!prices.length) {
        list.textContent = "Добавьте свою первую расценку.";
    }

    prices.forEach(item => {
        const card = document.createElement("div");
        card.className = "history-item";

        card.innerHTML = `
            <h3>${escapeText(item.name)}</h3>
            <div class="history-price">
                ${money(item.price)} / ${escapeText(item.unit)}
            </div>
        `;

        const buttons = document.createElement("div");
        buttons.className = "history-buttons";

        buttons.append(
            makeButton("Изменить", () => {
                currentPriceId = item.id;
                $("priceName").value = item.name;
                $("priceUnit").value = item.unit;
                $("priceValue").value = item.price;
                window.scrollTo(0, 0);
            }),
            makeButton("Удалить", async () => {
                if (!(await window.spConfirm("Удалить расценку «" + item.name + "»?", {
                    title: "Удаление расценки",
                    confirmText: "Удалить",
                    cancelText: "Отмена",
                    danger: true
                }))) return;
                if (prices.find(p => p.id === item.id) !== item) return;

                const next = prices.filter(p => p.id !== item.id);

                if (write("stroypro_prices", next)) {
                    prices = next;

                    if (currentPriceId === item.id) {
                        currentPriceId = null;
                        $("priceName").value = "";
                        $("priceValue").value = "";
                    }

                    renderPrices();
                }
            }, "danger")
        );

        card.appendChild(buttons);
        list.appendChild(card);
    });

    updatePriceSelect();
}

function updatePriceSelect() {
    const select = $("priceSelect");
    select.innerHTML = "";

    select.add(new Option("Выберите работу", ""));

    prices.forEach(item => {
        select.add(new Option(
            item.name + " — " + money(item.price),
            item.id
        ));
    });
}

function addFromPrice() {
    const item = prices.find(
        p => p.id === $("priceSelect").value
    );

    if (!item) {
        window.spAlert("Выберите работу из прайс-листа.");
        return;
    }

    addWork({
        name: item.name,
        quantity: 1,
        unit: item.unit,
        price: item.price
    });
}

function calcArea() {
    const area = num($("area").value);
    const reserve = num($("reserve").value);
    const price = num($("materialPrice").value);

    const result = area * (1 + reserve / 100);

    $("areaResult").textContent =
        "Необходимо: " + fmt(result) + " м². " +
        "Стоимость: " + money(result * price);
}

function calcPaint() {
    const result =
        num($("wallArea").value) *
        num($("paintRate").value) *
        num($("paintLayers").value);

    $("paintResult").textContent =
        "Необходимо краски: " + fmt(result) + " л.";
}

function calcConcrete() {
    const result =
        num($("length").value) *
        num($("width").value) *
        num($("depth").value) / 100;

    $("concreteResult").textContent =
        "Объём смеси: " + fmt(result) + " м³.";
}

function printClient() {
    const data = collect();
    const total = totalOf(data);
    const advance = num(data.advance);

    if (!data.project.trim()) {
        window.spAlert("Введите название объекта.");
        return;
    }

    const rows = data.works.map(work => `
        <tr>
            <td>${escapeText(work.name)}</td>
            <td>${fmt(work.quantity)} ${escapeText(work.unit)}</td>
            <td>${money(work.price)}</td>
            <td>${money(work.quantity * work.price)}</td>
        </tr>
    `).join("");

    const html = `
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <meta charset="UTF-8">
            <title>Смета СтройПро</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #222;
                }

                h1 { color: #e87900; }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 25px 0;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 10px;
                    text-align: left;
                }

                th { background: #eee; }

                tr { break-inside: avoid; }

                .total {
                    text-align: right;
                    font-size: 18px;
                }

                @media print {
                    button { display: none; }
                }
            </style>
        </head>
        <body>
            <h1><img src="${escapeText(new URL('logo-print.png', document.baseURI).href)}" alt="СтройПро" style="display:block;width:190px;height:auto;max-width:100%;"></h1>
            <h2>Смета на выполнение работ</h2>

            <p>Объект: ${escapeText(data.project)}</p>
            <p>Заказчик: ${escapeText(data.client)}</p>
            <p>Дата: ${escapeText(data.date)}</p>

            <table>
                <thead>
                    <tr>
                        <th>Работа</th>
                        <th>Объём</th>
                        <th>Цена</th>
                        <th>Сумма</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>

            <div class="total">
                <p>Итого: <b>${money(total)}</b></p>
                <p>Аванс: ${money(advance)}</p>
                <p>К оплате: <b>${money(Math.max(0, total - advance))}</b></p>
                ${advance > total
                    ? `<p>Переплата: ${money(advance - total)}</p>`
                    : ""}
            </div>

            <button onclick="window.print()">
                Печать / Сохранить PDF
            </button>
        </body>
        </html>
    `;
    spPreviewPDF(html);

}

$("editor").addEventListener("input", () => {
    dirty = true;
    calculate();
});

$("editor").addEventListener("change", () => {
    dirty = true;
    calculate();
});

window.addEventListener("beforeunload", event => {
    if (dirty) {
        event.preventDefault();
        event.returnValue = "";
    }
});

clearEditor();
renderPrices();
showScreen("home");

function spPreviewPDF(html) {
    const mobile = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
    if (!mobile) {
        const page=window.open("","_blank");
        if(!page){window.spAlert("Разрешите всплывающие окна.");return;}
        page.document.write(html);page.document.close();spPDFButtons(page.document.body,html,()=>page.print());page.focus();return;
    }
    const overlay=document.createElement("div");
    overlay.style.cssText="position:fixed;inset:0;z-index:10000;background:white;color:#222;overflow:auto;touch-action:pan-y;padding:12px";
    const parsed=new DOMParser().parseFromString(html,"text/html");
    const style=document.createElement("style");
    const rules=[...parsed.querySelectorAll("style")].map(x=>x.textContent).join("\n");
    // Scope preview styling inside a shadow root, keeping the estimate untouched.
    const root=overlay.attachShadow({mode:"open"});
    style.textContent=rules+"\n:host{font-family:Arial,sans-serif} .sp-pdf-tools{position:sticky;top:0;background:white;padding:8px;display:flex;gap:8px;z-index:2} .sp-pdf-tools button{padding:12px;color:#222;background:#eee;border:1px solid #ccc;border-radius:8px}";
    const content=document.createElement("div");content.innerHTML=parsed.body.innerHTML;
    spPDFButtons(content,html,()=>{
        const frame=document.createElement("iframe");
        frame.style.cssText="position:fixed;width:1px;height:1px;opacity:0;pointer-events:none";
        document.body.append(frame);
        const doc=frame.contentDocument;doc.open();doc.write(html);doc.close();
        frame.contentWindow.focus();frame.contentWindow.print();
        setTimeout(()=>frame.remove(),60000);
    });
    const fit=document.createElement("style");
    fit.textContent=":host{box-sizing:border-box} .sp-pdf-content{width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere;font-size:10px} .sp-pdf-content table{width:100%!important;table-layout:fixed} .sp-pdf-content th,.sp-pdf-content td{min-width:0!important;white-space:normal!important;font-size:9px!important;padding:4px 3px!important;overflow-wrap:anywhere} .sp-pdf-content img{max-width:100%;height:auto} .sp-pdf-content h2{font-size:15px!important} .sp-pdf-content h3{font-size:12px!important} .sp-pdf-content .result{font-size:11px!important;gap:6px} .sp-pdf-content .result strong{white-space:normal!important} .sp-pdf-content button{margin:8px 4px 8px 0}";
    content.className="sp-pdf-content";
    root.append(style,fit,content);document.body.append(overlay);
    let start=null;
    overlay.addEventListener("touchstart",e=>{if(e.touches.length===1)start={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
    overlay.addEventListener("touchmove",e=>{if(!start)return;const t=e.touches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;if(dx>15&&dx>Math.abs(dy)*1.5){if(e.cancelable)e.preventDefault();overlay.style.transform="translateX("+Math.min(dx,innerWidth)+"px)";}},{passive:false});
    overlay.addEventListener("touchend",e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(dx>65&&dx>Math.abs(dy)*1.5){overlay.style.transition="transform 180ms ease-out";overlay.style.transform="translateX(100%)";setTimeout(()=>overlay.remove(),190);}else overlay.style.transform="";},{passive:true});
    overlay.addEventListener("touchcancel",()=>{start=null;overlay.style.transform="";});
}

function spPDFButtons(container,html,printAction){
    const print=container.querySelector('button[onclick="window.print()"]');
    if(!print)return;
    print.removeAttribute("onclick");print.textContent="Печать";print.onclick=printAction;
    const save=print.cloneNode(false);save.textContent="Сохранить PDF";print.before(save);
    save.onclick=async()=>{
        save.disabled=true;save.textContent="Формирование PDF…";
        const frame=document.createElement("iframe");
        frame.style.cssText="position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0";
        document.body.append(frame);
        try{
            const doc=frame.contentDocument;doc.open();doc.write(html);doc.close();
            doc.querySelectorAll("button").forEach(el=>el.remove());
            const compact=doc.createElement("style");
            compact.textContent="html{width:680px!important} body{width:680px!important;max-width:none!important;margin:0!important;padding:0!important;font-size:13px!important;line-height:1.3!important;color:#25282b!important} h1{margin:0!important} h2{font-size:17px!important;margin:0 0 7px!important} h3{font-size:14px!important;margin:10px 0 5px!important;break-after:avoid} .header{justify-content:space-between!important;align-items:center!important;padding-bottom:12px!important;margin-bottom:14px!important} .pdf-object-info{flex:0 1 58%!important;text-align:right} .header p,p{font-size:13px!important;margin:3px 0!important} .category{margin-bottom:14px!important} .category-title{font-size:15px!important;padding:8px 10px!important;margin:6px 0!important;background:#f4f4f4!important} .category-total{font-size:14px!important;padding:8px!important;margin:6px 0!important} table{width:100%!important;margin:5px 0!important;table-layout:fixed!important} th,td{font-size:12px!important;padding:5px 4px!important;white-space:normal!important;overflow-wrap:anywhere;border:0!important;border-bottom:1px solid #dedfe1!important} th{background:#f0f1f2!important;font-weight:600!important} table:not(.payments-table) th:nth-child(1){width:5%} table:not(.payments-table) th:nth-child(2){width:39%} table:not(.payments-table) th:nth-child(3){width:11%} table:not(.payments-table) th:nth-child(4){width:8%} table:not(.payments-table) th:nth-child(5){width:17%} table:not(.payments-table) th:nth-child(6){width:20%} .payments-table th:nth-child(1){width:7%} .payments-table th:nth-child(2){width:23%} .payments-table th:nth-child(3){width:43%} .payments-table th:nth-child(4){width:27%} .subtotal{margin:5px 0 9px!important;font-size:13px!important} .totals{padding:12px!important;margin-top:12px!important;border:1px solid #dedfe1!important} .result{font-size:13px!important;padding:5px 0!important;gap:8px!important} .grand-total,.balance{font-size:16px!important;padding:8px 0!important} .grand-total{border-top:2px solid #e87900!important} .payments-table{margin:6px 0!important} img{max-width:125px!important;height:auto!important} tr,.result,.category-total,.payment-summary{break-inside:avoid}";
            doc.head.append(compact);
            await new Promise((resolve,reject)=>{
                const script=doc.createElement("script");
                script.src=new URL("vendor/html2pdf.bundle.min.js?v=0.5.8.2",location.href).href;
                script.onload=resolve;script.onerror=()=>reject(Error("Не удалось загрузить модуль PDF"));
                doc.head.append(script);
            });
            await Promise.all([...doc.images].map(img=>img.decode?.().catch(()=>{})||Promise.resolve()));
            const rows=doc.querySelectorAll("tr").length;
            const height=doc.body.getBoundingClientRect().height;
            const limit=990;
            if(rows<=24 && height>limit && height<1450){
                const factor=limit/height;
                const wrapper=doc.createElement("div");
                wrapper.style.cssText="width:680px;height:"+Math.ceil(height*factor)+"px;overflow:hidden;position:relative";
                const inner=doc.createElement("div");
                inner.style.cssText="width:680px;transform-origin:top left;transform:scale("+factor+");";
                while(doc.body.firstChild)inner.append(doc.body.firstChild);
                wrapper.append(inner);doc.body.append(wrapper);
                inner.style.marginLeft=((680-680*factor)/2)+"px";
            }
            const blob=await frame.contentWindow.html2pdf().set({margin:15,filename:"Смета СтройПро.pdf",image:{type:"jpeg",quality:0.98},html2canvas:{scale:2,useCORS:true,windowWidth:794},jsPDF:{unit:"mm",format:"a4",orientation:"portrait"},pagebreak:rows<=24&&height>limit&&height<1450?{mode:[]}:{mode:["css","legacy"],avoid:["tr","h1","h2","h3",".result",".category-total",".payment-summary"]}}).from(doc.body).outputPdf("blob");
            const url=URL.createObjectURL(blob);
            const link=container.ownerDocument.createElement("a");link.href=url;link.download="Смета СтройПро.pdf";link.textContent="Скачать готовый PDF";link.style.cssText="display:block;padding:12px;color:#b65b00;text-decoration:underline";save.after(link);
            link.onclick=()=>setTimeout(()=>{URL.revokeObjectURL(url);link.remove();},120000);
            link.click();
        }catch(error){window.spAlert("Не удалось сформировать PDF. Попробуйте снова после обновления приложения.");}
        finally{frame.remove();save.disabled=false;save.textContent="Сохранить PDF";}
    };
}
