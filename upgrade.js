
// СТРОЙПРО
// Материалы, расчёты, PDF с подразделами,
// авансы и резервное копирование

const catalogRates = read("stroypro_catalog_rates", {});

let materialRows = [];
let discount = 0;

// Стили

const upgradeStyle = document.createElement("style");

upgradeStyle.textContent = `
    .catalog-item {
        background: #303030;
        border-radius: 10px;
        padding: 14px;
        margin-top: 10px;
    }

    .catalog-controls {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        align-items: end;
    }

    .catalog-list {
        max-height: 480px;
        overflow-y: auto;
    }

    .material-row {
        background: #303030;
        padding: 12px;
        border-radius: 10px;
        margin-bottom: 12px;
    }

    .upgrade-note {
        color: #aaaaaa;
        font-size: 13px;
        line-height: 1.5;
    }
`;

document.head.appendChild(upgradeStyle);

// Совместимость с interface.js

const catalogPanel = document.createElement("details");

catalogPanel.className = "panel";

catalogPanel.innerHTML = `
    <summary>Каталог строительных работ</summary>

    <label>Категория</label>
    <select id="catalogCategory"></select>

    <label>Поиск работы</label>
    <input id="catalogSearch"
        placeholder="Например, штукатурка">

    <p id="catalogCount" class="upgrade-note"></p>

    <div id="catalogList" class="catalog-list"></div>
`;

$("works").before(catalogPanel);

$("catalogCategory").add(
    new Option("Все категории", "")
);

Object.keys(workCatalog).forEach(category => {

    $("catalogCategory").add(
        new Option(category, category)
    );
});

function renderCatalog() {

    const category = $("catalogCategory").value;

    const search = $("catalogSearch")
        .value.toLowerCase();

    const list = $("catalogList");

    list.innerHTML = "";

    let count = 0;

    Object.entries(workCatalog).forEach(([group, items]) => {

        if (category && category !== group) return;

        items.forEach(([name, unit]) => {

            if (!name.toLowerCase().includes(search)) return;

            count++;

            const key = group + "|" + name;

            const card = document.createElement("div");

            card.className = "catalog-item";

            card.innerHTML = `
                <small>${escapeText(group)}</small>

                <h4>${escapeText(name)}</h4>

                <div class="catalog-controls">

                    <div>

                        <label>
                            Цена за ${escapeText(unit)}, ₽
                        </label>

                        <input type="number"
                            min="0"
                            step="any"
                            placeholder="Ваша цена">

                    </div>

                    <button>Добавить</button>

                </div>
            `;

            const input = card.querySelector("input");

            input.value = catalogRates[key] ?? "";

            input.addEventListener("change", () => {

                catalogRates[key] = num(input.value);

                write(
                    "stroypro_catalog_rates",
                    catalogRates
                );
            });

            card.querySelector("button").onclick = () => {

                if (input.value === "") {

                    window.spAlert("Укажите свою расценку.");

                    input.focus();

                    return;
                }

                const price = num(input.value);

                catalogRates[key] = price;

                if (!write(
                    "stroypro_catalog_rates",
                    catalogRates
                )) return;

                addWork({
                    name,
                    unit,
                    quantity: 1,
                    price
                });

                const row = $("works").lastElementChild;

                const select = row.querySelector(".unit");

                if (![...select.options].some(
                    o => o.value === unit
                )) {

                    select.add(new Option(unit, unit));
                }

                select.value = unit;

                calculate();

                notify("Работа добавлена в смету.");
            };

            list.appendChild(card);
        });
    });

    $("catalogCount").textContent =
        "Найдено работ: " + count;
}

$("catalogCategory").addEventListener(
    "change",
    renderCatalog
);

$("catalogSearch").addEventListener(
    "input",
    renderCatalog
);

// Дополнительные единицы измерения

const oldAddWork = addWork;

addWork = function(data = {}) {

    oldAddWork(data);

    if (data.unit) {

        const select = $("works")
            .lastElementChild.querySelector(".unit");

        if (![...select.options].some(
            o => o.value === data.unit
        )) {

            select.add(
                new Option(data.unit, data.unit)
            );
        }

        select.value = data.unit;
    }

    calculate();
};

// Материалы для заказчика

const materialPanel = document.createElement("div");

materialPanel.className = "panel";

materialPanel.innerHTML = `
    <h3>Материалы для заказчика</h3>

    <p class="upgrade-note">
        Материалы, которые включаются в стоимость
        заказа и показываются клиенту.
    </p>

    <div id="materialRows"></div>

    <button id="addMaterialButton">
        ＋ Добавить материал
    </button>
`;

$("editor").querySelector("details.panel")
    .before(materialPanel);

// Ручной ввод материалов

function addMaterial(data = {}) {

    const row = document.createElement("div");

    row.className = "material-row";

    row.innerHTML = `
        <label>Название материала</label>

        <input class="mat-name"
            placeholder="Например, плитка">

        <div class="work-grid">

            <div>

                <label>Количество</label>

                <input class="mat-qty"
                    type="number"
                    min="0"
                    step="any">

            </div>

            <div>

                <label>Ед. изм.</label>

                <select class="mat-unit">
                    <option>шт.</option>
                    <option>м²</option>
                    <option>м³</option>
                    <option>м</option>
                    <option>кг</option>
                    <option>л</option>
                    <option>мешок</option>
                    <option>упак.</option>
                </select>

            </div>

            <div>

                <label>Цена, ₽</label>

                <input class="mat-price"
                    type="number"
                    min="0"
                    step="any">

            </div>

        </div>

        <div class="work-bottom">

            <strong class="mat-sum">0 ₽</strong>

            <button class="danger">
                Удалить
            </button>

        </div>
    `;

    row.querySelector(".mat-name").value =
        data.name ?? "";

    row.querySelector(".mat-qty").value =
        data.quantity ?? 1;

    row.querySelector(".mat-unit").value =
        data.unit ?? "шт.";

    row.querySelector(".mat-price").value =
        data.price ?? 0;

    row.querySelector("button").onclick = () => {

        row.remove();

        dirty = true;

        calculate();
    };

    $("materialRows").appendChild(row);

    dirty = true;

    calculate();
}

$("addMaterialButton").onclick = () => addMaterial();

// Сбор материалов


function collectMaterials() {
    return Array.from(
        $("materialRows").querySelectorAll(".material-row")
    ).map(row => ({
        name: row.querySelector(".mat-name").value,
        quantity: num(row.querySelector(".mat-qty").value),
        unit: row.querySelector(".mat-unit").value,
        price: num(row.querySelector(".mat-price").value),
        sectionId: row.dataset.sectionId || ""
    }));
}


// Стоимость материалов

function materialsTotal(data) {

    return (data.materialItems || []).reduce(

        (sum, item) =>
            sum + num(item.quantity) * num(item.price),

        0
    );
}

// Скидки и итоги

const discountPanel = document.createElement("div");

discountPanel.innerHTML = `
    <label>Скидка заказчику, %</label>

    <input id="discountPercent"
        type="number"
        min="0"
        max="100"
        step="any"
        value="0">

    <div class="result">

        <span>Работы</span>

        <strong id="worksSubtotal">0 ₽</strong>

    </div>

    <div class="result">

        <span>Материалы</span>

        <strong id="materialsSubtotal">0 ₽</strong>

    </div>

    <div class="result">

        <span>Скидка</span>

        <strong id="discountAmount">0 ₽</strong>

    </div>
`;

$("advance").before(discountPanel);

// Сбор данных сметы

const oldCollect = collect;

collect = function() {

    const data = oldCollect();

    data.materialItems = collectMaterials();

    data.discount = Math.min(
        100,
        num($("discountPercent").value)
    );

    return data;
};

// Стоимость работ

function worksTotal(data) {

    return data.works.reduce(

        (sum, item) =>
            sum + num(item.quantity) * num(item.price),

        0
    );
}

// Общая стоимость

totalOf = function(data) {

    const subtotal =
        worksTotal(data) + materialsTotal(data);

    const percent = Math.min(
        100,
        num(data.discount)
    );

    return subtotal * (1 - percent / 100);
};

// Расчёты

const oldCalculate = calculate;

calculate = function() {

    oldCalculate();

    const data = collect();

    const workSum = worksTotal(data);

    const materialSum = materialsTotal(data);

    const subtotal = workSum + materialSum;

    const total = totalOf(data);

    $("worksSubtotal").textContent =
        money(workSum);

    $("materialsSubtotal").textContent =
        money(materialSum);

    $("discountAmount").textContent =
        money(subtotal - total);

    document.querySelectorAll(".material-row")
        .forEach(row => {

            const quantity = num(
                row.querySelector(".mat-qty").value
            );

            const price = num(
                row.querySelector(".mat-price").value
            );

            row.querySelector(".mat-sum").textContent =
                money(quantity * price);
        });
};

// Создание новой сметы

const oldClearEditor = clearEditor;

clearEditor = function() {

    $("materialRows").innerHTML = "";

    $("discountPercent").value = 0;

    oldClearEditor();

    calculate();

    dirty = false;
};

// Открытие сохранённой сметы

const oldLoadEditor = loadEditor;

loadEditor = function(data) {

    $("materialRows").innerHTML = "";

    $("discountPercent").value =
        data.discount ?? 0;

    oldLoadEditor(data);

    (data.materialItems || []).forEach(item => {

        addMaterial(item);
    });

    calculate();

    dirty = false;
};

// ========================================
// КЛИЕНТСКИЙ PDF
// ПОДРАЗДЕЛЫ, МАТЕРИАЛЫ И АВАНСЫ
// ========================================

printClient = function() {

    const data = collect();

    if (!data.project.trim()) {

        window.spAlert("Введите название объекта.");

        return;
    }

    const works = data.works || [];

    const materials = data.materialItems || [];

    const sections = Array.isArray(data.sections)
        ? data.sections
        : [];

    // Получаем сохранённые оплаты

    let payments = [];

    if (Array.isArray(data.payments)) {

        payments = data.payments
            .filter(item => item && num(item.amount) > 0)
            .map(item => ({

                date: String(item.date || ""),

                type: String(item.type || "Аванс"),

                comment: String(item.comment || ""),

                amount: Math.round(
                    num(item.amount) * 100
                ) / 100
            }));

    } else if (num(data.advance) > 0) {

        // Поддержка старых смет

        payments.push({

            date: "",

            type: "Аванс",

            comment: "",

            amount: Math.round(
                num(data.advance) * 100
            ) / 100
        });
    }

    // Форматирование даты оплаты

    function formatPaymentDate(date) {

        if (!date) return "Не указана";

        const parts = date.split("-");

        if (parts.length !== 3) return date;

        return parts.reverse().join(".");
    }

    // Общая сумма оплат

    const advance = payments.reduce(

        (sum, item) =>
            sum + Math.round(item.amount * 100),

        0

    ) / 100;

    // Таблица полученных авансов

    function makePaymentsTable() {

        if (!payments.length) {

            return `
                <h3>Полученные авансы и оплаты</h3>

                <p>Оплаты пока не поступали.</p>
            `;
        }

        return `
            <h3>Полученные авансы и оплаты</h3>

            <table class="payments-table">

                <thead>

                    <tr>

                        <th>№</th>

                        <th>Дата</th>

                        <th>Назначение платежа</th>

                        <th>Сумма</th>

                    </tr>

                </thead>

                <tbody>

                    ${payments.map((item, index) => `

                        <tr>

                            <td>${index + 1}</td>

                            <td>

                                ${escapeText(
                                    formatPaymentDate(item.date)
                                )}

                            </td>

                            <td>

                                ${escapeText(item.type)}

                            </td>

                            <td>

                                ${money(item.amount)}

                            </td>

                        </tr>

                    `).join("")}

                </tbody>

                <tfoot>

                    <tr>

                        <td colspan="3">

                            <strong>Всего оплачено</strong>

                        </td>

                        <td>

                            <strong>

                                ${money(advance)}

                            </strong>

                        </td>

                    </tr>

                </tfoot>

            </table>
        `;
    }

    // Сумма позиций

    function itemsTotal(items) {

        return items.reduce(

            (sum, item) =>
                sum +
                num(item.quantity) * num(item.price),

            0
        );
    }

    // Таблица работ или материалов

    function makeTable(items, title) {

        if (!items.length) return "";

        return `
            <h3>${title}</h3>

            <table>

                <thead>

                    <tr>

                        <th>№</th>

                        <th>Наименование</th>

                        <th>Кол-во</th>

                        <th>Ед.</th>

                        <th>Цена</th>

                        <th>Сумма</th>

                    </tr>

                </thead>

                <tbody>

                    ${items.map((item, index) => `

                        <tr>

                            <td>${index + 1}</td>

                            <td>

                                ${escapeText(item.name)}

                            </td>

                            <td>

                                ${fmt(item.quantity)}

                            </td>

                            <td>

                                ${escapeText(item.unit)}

                            </td>

                            <td>

                                ${money(item.price)}

                            </td>

                            <td>

                                ${money(
                                    num(item.quantity) *
                                    num(item.price)
                                )}

                            </td>

                        </tr>

                    `).join("")}

                </tbody>

            </table>

            <p class="subtotal">

                Итого ${title.toLowerCase()}:

                ${money(itemsTotal(items))}

            </p>
        `;
    }

    // Формирование подраздела

    function makeSection(
        name,
        sectionWorks,
        sectionMaterials,
        index
    ) {

        const workSum = itemsTotal(sectionWorks);

        const materialSum =
            itemsTotal(sectionMaterials);

        return `
            <section class="category">

                <h2 class="category-title">

                    ${index + 1}.

                    ${escapeText(name)}

                </h2>

                ${makeTable(
                    sectionMaterials,
                    "Материалы"
                )}

                ${makeTable(
                    sectionWorks,
                    "Работы"
                )}

                <div class="category-total">

                    Итого по подразделу:

                    ${money(workSum + materialSum)}

                </div>

            </section>
        `;
    }

    // Распределение позиций по подразделам

    let content = "";

    sections.forEach((section, index) => {

        const sectionWorks = works.filter(item =>

            String(item.sectionId) ===
            String(section.id)
        );

        const sectionMaterials = materials.filter(item =>

            String(item.sectionId) ===
            String(section.id)
        );

        content += makeSection(

            section.name,

            sectionWorks,

            sectionMaterials,

            index
        );
    });

    // Старые сметы и позиции без подраздела

    const otherWorks = works.filter(item =>

        !sections.some(section =>

            String(section.id) ===
            String(item.sectionId)
        )
    );

    const otherMaterials = materials.filter(item =>

        !sections.some(section =>

            String(section.id) ===
            String(item.sectionId)
        )
    );

    if (otherWorks.length || otherMaterials.length) {

        content += makeSection(

            "Общие работы и материалы",

            otherWorks,

            otherMaterials,

            sections.length
        );
    }

    // Общие итоги

    const workSum = itemsTotal(works);

    const materialSum = itemsTotal(materials);

    const subtotal = workSum + materialSum;

    const total = Math.round(
        totalOf(data) * 100
    ) / 100;

    const discountSum = subtotal - total;

    const balance = Math.max(

        0,

        Math.round((total - advance) * 100) / 100
    );

    const overpayment = Math.max(

        0,

        Math.round((advance - total) * 100) / 100
    );

    const html = `
        <!DOCTYPE html>

        <html lang="ru">

        <head>

            <meta charset="UTF-8">

            <title>Смета СтройПро</title>

            <style>

                @page {
                    size: A4;
                    margin: 15mm;
                }

                * {
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, sans-serif;
                    color: #222222;
                    font-size: 12px;
                    padding: 20px;
                    max-width: 1000px;
                    margin: auto;
                }

                h1 {
                    color: #e87900;
                    font-size: 30px;
                    margin: 0 0 10px;
                }

                h2 {
                    font-size: 20px;
                }

                h3 {
                    font-size: 14px;
                    margin: 16px 0 8px;
                    break-after: avoid;
                }

                .header {
                    border-bottom: 3px solid #e87900;
                    padding-bottom: 15px;
                    margin-bottom: 25px;
                }

                .header p {
                    margin: 7px 0;
                    font-size: 13px;
                }

                .category {
                    margin-bottom: 28px;
                }

                .category-title {
                    background: #eeeeee;
                    border-left: 4px solid #e87900;
                    padding: 12px;
                    font-size: 17px;
                    break-after: avoid;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 10px;
                }

                th, td {
                    border: 1px solid #cccccc;
                    padding: 8px 6px;
                    text-align: left;
                }

                th {
                    background: #eeeeee;
                    font-size: 11px;
                }

                td:first-child {
                    width: 30px;
                    text-align: center;
                }

                td:nth-child(3),
                td:nth-child(4) {
                    text-align: center;
                }

                td:nth-child(5),
                td:nth-child(6) {
                    text-align: right;
                    white-space: nowrap;
                }

                thead {
                    display: table-header-group;
                }

                tr {
                    break-inside: avoid;
                }

                .subtotal {
                    text-align: right;
                    font-weight: bold;
                    margin: 10px 0 18px;
                }

                .category-total {
                    background: #f2f2f2;
                    border-bottom: 2px solid #e87900;
                    padding: 12px;
                    text-align: right;
                    font-size: 14px;
                    font-weight: bold;
                    break-inside: avoid;
                }

                .totals {
                    border: 1px solid #cccccc;
                    padding: 18px;
                    margin-top: 25px;
                }

                .result {
                    display: flex;
                    justify-content: space-between;
                    gap: 15px;
                    padding: 9px 0;
                    border-bottom: 1px solid #dddddd;
                    break-inside: avoid;
                }

                .grand-total {
                    font-size: 19px;
                    font-weight: bold;
                }

                .balance {
                    color: #e87900;
                    font-size: 19px;
                    font-weight: bold;
                }

                .payments-table {
                    margin-top: 12px;
                    margin-bottom: 15px;
                }

                .payments-table th {
                    background: #eeeeee;
                }

                .payments-table td:nth-child(2) {
                    white-space: nowrap;
                    text-align: center;
                }

                .payments-table td:nth-child(3) {
                    text-align: left;
                }

                .payments-table td:last-child {
                    text-align: right;
                    white-space: nowrap;
                }

                .payments-table tfoot td {
                    background: #f2f2f2;
                    font-weight: bold;
                    text-align: right;
                }

                .paid {
                    color: #237b36;
                    font-weight: bold;
                }

                .payment-summary {
                    break-inside: avoid;
                }

                button {
                    background: #e87900;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    padding: 14px 25px;
                    font-size: 15px;
                    cursor: pointer;
                    margin-top: 25px;
                }

                @media print {

                    button {
                        display: none;
                    }

                    body {
                        padding: 0;
                    }

                    * {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }

            </style>

        </head>

        <body>

            <div class="header" style="display:flex;align-items:flex-start;gap:14px;">

                <h1><img src="${escapeText(new URL('logo-print.png', document.baseURI).href)}" alt="СтройПро" style="display:block;width:110px;height:auto;max-width:100%;"></h1>

                <div class="pdf-object-info" style="flex:1;min-width:0;overflow-wrap:anywhere;">
                <h2 style="margin-top:0">Смета</h2>

                <p>

                    Объект:

                    ${escapeText(data.project)}

                </p>

                <p>

                    Заказчик:

                    ${escapeText(data.client)}

                </p>

                <p>

                    Дата:

                    ${escapeText(data.date)}

                </p>

            </div>
            </div>

            ${content}

            <div class="totals">

                <h2>Общие итоги сметы</h2>

                <div class="result">

                    <span>Работы</span>

                    <strong>

                        ${money(workSum)}

                    </strong>

                </div>

                <div class="result">

                    <span>Материалы</span>

                    <strong>

                        ${money(materialSum)}

                    </strong>

                </div>

                <div class="result">

                    <span>До скидки</span>

                    <strong>

                        ${money(subtotal)}

                    </strong>

                </div>

                <div class="result">

                    <span>

                        Скидка ${fmt(Math.min(100,num(data.discount)))}%

                    </span>

                    <strong>

                        ${money(discountSum)}

                    </strong>

                </div>

                <div class="result grand-total">

                    <span>Стоимость сметы</span>

                    <strong>

                        ${money(total)}

                    </strong>

                </div>

                ${makePaymentsTable()}

                <div class="payment-summary">

                    <div class="result paid">

                        <span>Всего получено</span>

                        <strong>

                            ${money(advance)}

                        </strong>

                    </div>

                    <div class="result balance">

                        <span>Остаток к оплате</span>

                        <strong>

                            ${money(balance)}

                        </strong>

                    </div>

                    ${overpayment > 0 ? `

                        <div class="result">

                            <span>Переплата</span>

                            <strong>

                                ${money(overpayment)}

                            </strong>

                        </div>

                    ` : ""}

                </div>

            </div>

            <button onclick="window.print()">

                Печать / Сохранить PDF

            </button>

        </body>

        </html>
    `;
    spPreviewPDF(html);

};

// ========================================
// РЕЗЕРВНОЕ КОПИРОВАНИЕ
// ========================================

const backupPanel = document.createElement("details");

backupPanel.className = "panel home-backup";

backupPanel.style.marginTop = "20px";

backupPanel.innerHTML = `
    <summary>Резервное копирование</summary>

    <p class="upgrade-note">

        Сохраните все сметы и расценки
        в отдельный файл.

    </p>

    <button id="exportBackup">

        Скачать резервную копию

    </button>

    <button id="importBackup" class="secondary">

        Восстановить из файла

    </button>

    <p id="spBackupStatus" class="upgrade-note"></p>
    <button id="spUndoBackup" class="secondary" hidden>Отменить последнее восстановление</button>
    <input id="backupFile"
        type="file"
        accept=".json,application/json"
        hidden>
`;

$("home").appendChild(backupPanel);

const spBackupKeys = ["stroypro_history","stroypro_prices","stroypro_catalog_rates","stroypro_objects"];
const spUndoKey = "stroypro_restore_undo";
function spBackupStatus(){
    try {
        const date = localStorage.getItem("stroypro_backup_date");
        const time = Date.parse(date || "");
        $("spBackupStatus").textContent = Number.isFinite(time)
            ? "Последний экспорт: " + new Date(time).toLocaleString("ru-RU") + (Date.now()-time>=604800000 ? ". Пора обновить резервную копию." : "")
            : "Рекомендуем сохранять резервную копию каждую неделю.";
        $("spUndoBackup").hidden = !localStorage.getItem(spUndoKey);
    } catch {}
}
spBackupStatus();
function spApplyRaw(values){
    spBackupKeys.forEach((key,i)=>values[i]===null ? localStorage.removeItem(key) : localStorage.setItem(key,values[i]));
}
$("spUndoBackup").onclick = async () => {
    try {
        const snapshot=JSON.parse(localStorage.getItem(spUndoKey));
        if(!snapshot || !Array.isArray(snapshot.before) || !Array.isArray(snapshot.after) ||
            ![snapshot.before,snapshot.after].every(a=>a.length===4 && a.every(v=>v===null||typeof v==="string"))) throw Error("snapshot");
        if(!(await window.spConfirm("Отменить восстановление? Будут возвращены данные, существовавшие до него.",{title:"Отмена восстановления",confirmText:"Отменить восстановление",danger:true}))) return;
        if(!(await canLeave())) return;
        const current=spBackupKeys.map(k=>localStorage.getItem(k));
        if(current.some((v,i)=>v!==snapshot.after[i])){
            await window.spAlert("После восстановления данные изменились. Отмена заблокирована, чтобы не потерять новые записи.");return;
        }
        try {spApplyRaw(snapshot.before);} catch(e){spApplyRaw(current);throw e;}
        localStorage.removeItem(spUndoKey);
        dirty=false;location.reload();
    } catch(e){await window.spAlert("Не удалось отменить восстановление.");}
};

// Экспорт резервной копии

$("exportBackup").onclick = () => {

    if(spBackupKeys.some(k=>storageFailures.has(k))){
        window.spAlert("Экспорт заблокирован: часть исходных данных повреждена.");return;
    }
    const data = {

        version: "0.5.3",
        objects: window.spExportObjects?.() || [],

        application: "StroyPro",

        exported: new Date().toISOString(),

        estimates,

        prices,

        catalogRates
    };

    const blob = new Blob(

        [JSON.stringify(data, null, 2)],

        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "StroyPro_backup_" +
        new Date().toISOString().slice(0, 10) +
        ".json";

    document.body.appendChild(link);

    link.click();
    try {localStorage.setItem("stroypro_backup_date",new Date().toISOString());spBackupStatus();} catch {}

    link.remove();

    setTimeout(

        () => URL.revokeObjectURL(url),

        1000
    );
};

// Импорт резервной копии

$("importBackup").onclick = () => {

    $("backupFile").click();
};

// Проверка позиций

function validItem(item) {

    return item &&

        typeof item.name === "string" &&

        typeof item.unit === "string" &&

        Number.isFinite(Number(item.quantity)) &&

        Number(item.quantity) >= 0 &&

        Number.isFinite(Number(item.price)) &&

        Number(item.price) >= 0;
}

$("backupFile").onchange = async event => {

    const file = event.target.files[0];

    if (!file) return;

    try {

        const data = JSON.parse(

            await file.text()
        );

        if (

            data.application !== "StroyPro" ||

            !Array.isArray(data.estimates) ||

            !Array.isArray(data.prices) ||

            !data.estimates.every(item =>

                item &&

                typeof item.id === "string" &&

                typeof item.project === "string" &&

                Array.isArray(item.works) &&

                item.works.every(validItem) &&

                (

                    item.materialItems === undefined ||

                    (

                        Array.isArray(item.materialItems) &&

                        item.materialItems.every(validItem)
                    )
                )
            ) ||

            !data.prices.every(item =>

                item &&

                typeof item.id === "string" &&

                typeof item.name === "string" &&

                typeof item.unit === "string" &&

                Number.isFinite(Number(item.price)) &&

                Number(item.price) >= 0
            )
        ) {

            throw new Error("Неверный формат");
        }

        if ([data.estimates,data.prices].some(a=>a.some(x=>!x.id)||new Set(a.map(x=>x.id)).size!==a.length)) throw Error("Повторяющиеся идентификаторы");
        // Validate nested financial records before replacing local storage.
        const record=x=>x!==null && typeof x==="object" && !Array.isArray(x);
        const numeric=x=>(typeof x==="number" || (typeof x==="string" && x.trim()!=="")) && Number.isFinite(Number(x)) && Number(x)>=0;
        const optionalText=x=>x===undefined || typeof x==="string";
        const records=(a,check)=>Array.isArray(a)&&a.every(x=>record(x)&&check(x));
        const uniqueIds=a=>a.every(x=>typeof x.id==="string"&&x.id.trim()!=="")&&new Set(a.map(x=>x.id)).size===a.length;
        const optional=(x,check)=>x===undefined||check(x);
        const validFinance=item=>{
            if(!optional(item.expenseGroups,a=>records(a,g=>typeof g.name==="string"&&records(g.items,e=>optionalText(e.name)&&optionalText(e.date)&&optionalText(e.comment)&&numeric(e.quantity??1)&&numeric(e.price??e.amount))&&uniqueIds(g.items))&&uniqueIds(a)&&uniqueIds(a.flatMap(g=>g.items))))return false;
            if(!optional(item.payments,a=>records(a,p=>numeric(p.amount)&&optionalText(p.date)&&optionalText(p.type)&&optionalText(p.comment))&&uniqueIds(a)))return false;
            if(!optional(item.payroll,a=>records(a,p=>numeric(p.total)&&optionalText(p.date)&&optionalText(p.weekStart)&&optionalText(p.name)&&optional(p.rate,numeric)&&optional(p.dayRates,v=>Array.isArray(v)&&v.length===7&&v.every(numeric))&&optional(p.days,v=>Array.isArray(v)&&v.length===7&&v.every(x=>typeof x==="boolean"||x===0||x===1)))&&uniqueIds(a)))return false;
            if(!optional(item.crew,a=>records(a,w=>typeof w.name==="string"&&numeric(w.rate)&&optionalText(w.start)&&optionalText(w.end))&&uniqueIds(a)))return false;
            if(!optional(item.weeklyReports,a=>records(a,w=>optionalText(w.start))))return false;
            if(!optional(item.internalExpenses,a=>records(a,e=>typeof e.name==="string"&&numeric(e.amount))))return false;
            return true;
        };
        if(!data.estimates.every(validFinance))throw Error("Неверные финансовые записи");
        const objects = data.objects === undefined ? [] : data.objects;
        if (!Array.isArray(objects) || !objects.every(p=>p && typeof p.id==="string" && typeof p.name==="string" && typeof p.client==="string" && typeof p.legacy==="string") || new Set(objects.map(p=>p.id)).size!==objects.length) throw new Error("Неверные объекты");
        const rates = data.catalogRates || {};

        if (

            typeof rates !== "object" ||

            Array.isArray(rates) ||

            !Object.values(rates).every(value =>

                Number.isFinite(Number(value)) &&

                Number(value) >= 0
            )
        ) {

            throw new Error("Неверные расценки");
        }

        if (!(await window.spConfirm(
            "Восстановить данные? Текущие объекты, сметы и расценки будут заменены.",
            { title: "Восстановление данных", confirmText: "Восстановить", danger: true }
        ))) return;

        if (!(await canLeave())) return;

        const keys = [

            "stroypro_history",

            "stroypro_prices",

            "stroypro_catalog_rates",
            "stroypro_objects"
        ];

        const previous = keys.map(key =>

            localStorage.getItem(key)
        );

        const after=[JSON.stringify(data.estimates),JSON.stringify(data.prices),JSON.stringify(rates),JSON.stringify(objects)];
        // Save raw originals before any destructive write; abort if quota is insufficient.
        localStorage.setItem(spUndoKey,JSON.stringify({before:previous,after}));
        try {

            localStorage.setItem(

                keys[0],

                JSON.stringify(data.estimates)
            );

            localStorage.setItem(

                keys[1],

                JSON.stringify(data.prices)
            );

            localStorage.setItem(

                keys[2],

                JSON.stringify(rates)
            );
            localStorage.setItem(keys[3],JSON.stringify(objects));

        } catch (error) {

            keys.forEach((key, index) => {

                if (previous[index] === null) {

                    localStorage.removeItem(key);

                } else {

                    localStorage.setItem(

                        key,

                        previous[index]
                    );
                }
            });

            throw error;
        }

        dirty = false;

        await window.spAlert("Резервная копия восстановлена.");

        location.reload();

    } catch (error) {

        window.spAlert("Не удалось восстановить резервную копию.");

    } finally {

        event.target.value = "";
    }
};

// Запуск

document.title = "СтройПро 0.4";

renderCatalog();

calculate();

updateHome();

dirty = false;
