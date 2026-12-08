
// СТРОЙПРО 0.4.1
// Новый интерфейс редактора сметы

const uiStyle = document.createElement("style");

uiStyle.textContent = `
    .estimate-tabs {
        display: flex;
        gap: 6px;
        margin: 15px 0;
        position: sticky;
        top: 0;
        z-index: 20;
        background: #141414;
        padding: 8px 0;
    }

    .estimate-tabs button {
        flex: 1;
        background: #303030;
        color: #aaa;
        margin: 0;
        padding: 14px 5px;
        font-size: 14px;
    }

    .estimate-tabs button.selected {
        background: #ff8800;
        color: #141414;
    }

    .catalog-window {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: #141414;
        display: flex;
        flex-direction: column;
        padding: 16px;
    }

    .catalog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    }

    .catalog-header h2 {
        margin: 0;
        font-size: 20px;
    }

    .catalog-header button {
        width: auto;
        margin: 0;
        padding: 10px 16px;
        background: #303030;
        color: white;
    }

    .catalog-content {
        flex: 1;
        overflow-y: auto;
        padding: 10px 0;
    }

    .catalog-window .catalog-list {
        max-height: none;
        overflow: visible;
    }

    .catalog-window .catalog-item {
        background: #252525;
        padding: 12px;
    }

    .catalog-window h4 {
        margin: 8px 0;
    }

    .catalog-window .panel {
        padding: 0;
        border: none;
        background: transparent;
    }

    .catalog-footer {
        padding: 10px 0;
        background: #141414;
    }

    .estimate-summary {
        background: #252525;
        border: 1px solid #444;
        border-radius: 12px;
        padding: 16px;
        margin-top: 15px;
    }

    .estimate-summary strong {
        display: block;
        color: #ff8800;
        font-size: 28px;
        margin-top: 8px;
    }

    .material-choice {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: #252525;
        border-radius: 10px;
        padding: 14px;
        margin-bottom: 8px;
    }

    .material-choice button {
        width: auto;
        margin: 0;
        padding: 10px 16px;
    }

    .material-choice small {
        display: block;
        margin-top: 5px;
    }

    .ui-actions {
        display: flex;
        gap: 8px;
    }

    .ui-actions button {
        flex: 1;
        font-size: 14px;
    }
`;

document.head.appendChild(uiStyle);

// Получаем существующие блоки

const editorUI = $("editor");
const worksUI = $("works").closest(".panel");
const materialsUI = $("materialRows").closest(".panel");
const expensesUI = $("materials").closest(".panel");
const totalsUI = $("advance").closest(".panel");
const projectUI = $("project").closest(".panel");

const workCatalogUI = $("catalogCategory").closest("details");

// Создаём вкладки редактора

const estimateTabs = document.createElement("div");

estimateTabs.className = "estimate-tabs";

estimateTabs.innerHTML = `
    <button data-section="works">Работы</button>
    <button data-section="materials">Материалы</button>
    <button data-section="totals">Итоги</button>
`;

projectUI.after(estimateTabs);

// Исправление отображения материалов
worksUI.after(materialsUI);

let activeEstimateTab = "works";

function switchEstimateTab(tab) {
    activeEstimateTab = tab;

    worksUI.hidden = tab !== "works";
    materialsUI.hidden = tab !== "materials";
    expensesUI.hidden = tab !== "totals";
    totalsUI.hidden = tab !== "totals";

    estimateTabs.querySelectorAll("button").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.section === tab
        );
    });

    refreshEstimateSummary();
}

estimateTabs.querySelectorAll("button").forEach(button => {
    button.onclick = () => {
        switchEstimateTab(button.dataset.section);
    };
});

// Отдельное окно каталога

const catalogWindow = document.createElement("div");

catalogWindow.className = "catalog-window";
catalogWindow.hidden = true;

catalogWindow.innerHTML = `
    <div class="catalog-header">
        <h2 id="windowCatalogTitle">Каталог</h2>
        <button id="closeCatalog">✕</button>
    </div>

    <div id="windowCatalogContent"
        class="catalog-content">
    </div>

    <div class="catalog-footer">
        <p id="catalogSelectedCount"></p>

        <button id="finishCatalog">
            Готово · Вернуться к смете
        </button>
    </div>
`;

document.body.appendChild(catalogWindow);

let currentCatalogType = "works";
let addedCatalogItems = 0;
let previousOverflow = "";

function closeCatalogWindow() {
    catalogWindow.hidden = true;
    document.body.style.overflow = previousOverflow;
    refreshEstimateSummary();
}

$("closeCatalog").onclick = closeCatalogWindow;
$("finishCatalog").onclick = closeCatalogWindow;

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !catalogWindow.hidden) {
        closeCatalogWindow();
    }
});

function updateCatalogCounter() {
    $("catalogSelectedCount").textContent =
        "Добавлено позиций: " + addedCatalogItems;
}

// Переносим каталог работ в отдельное окно

workCatalogUI.open = true;

const oldSummary = workCatalogUI.querySelector("summary");

if (oldSummary) oldSummary.remove();

const workCatalogContainer = document.createElement("div");

workCatalogContainer.className = "panel";

while (workCatalogUI.firstChild) {
    workCatalogContainer.appendChild(
        workCatalogUI.firstChild
    );
}

workCatalogUI.remove();

// Новая кнопка каталога работ

const openWorksButton = document.createElement("button");

openWorksButton.textContent = "＋ Выбрать работы из каталога";

openWorksButton.onclick = () => {
    openCatalogWindow("works");
};

$("works").before(openWorksButton);

// Ручной ввод оставляем

const manualWorkButton = Array.from(
    worksUI.querySelectorAll("button")
).find(button =>
    button.textContent.trim() === "＋ Добавить работу"
);

if (manualWorkButton) {
    manualWorkButton.textContent = "＋ Добавить вручную";
    manualWorkButton.className = "secondary";
}

// Убираем дублирующий выбор из прайса

const oldPriceSelect = $("priceSelect");

if (oldPriceSelect) {
    oldPriceSelect.hidden = true;

    const priceLabel = oldPriceSelect.previousElementSibling;

    if (priceLabel && priceLabel.tagName === "LABEL") {
        priceLabel.hidden = true;
    }

    const priceButton = oldPriceSelect.nextElementSibling;

    if (priceButton && priceButton.tagName === "BUTTON") {
        priceButton.hidden = true;
    }
}

// Каталог материалов

const buildingMaterials = {
    "Сухие смеси": [
        ["Штукатурка гипсовая", "мешок"],
        ["Штукатурка цементная", "мешок"],
        ["Шпаклёвка стартовая", "мешок"],
        ["Шпаклёвка финишная", "мешок"],
        ["Плиточный клей", "мешок"],
        ["Наливной пол", "мешок"],
        ["Цемент", "мешок"],
        ["Пескобетон", "мешок"],
        ["Затирка для плитки", "кг"],
        ["Песок", "кг"]
    ],

    "Грунтовки и краски": [
        ["Грунтовка глубокого проникновения", "л"],
        ["Бетоноконтакт", "кг"],
        ["Краска для стен", "л"],
        ["Краска для потолка", "л"],
        ["Фасадная краска", "л"],
        ["Лак", "л"],
        ["Гидроизоляция", "кг"],
        ["Герметик силиконовый", "шт."]
    ],

    "Напольные покрытия": [
        ["Ламинат", "м²"],
        ["Кварцвинил", "м²"],
        ["Линолеум", "м²"],
        ["Паркетная доска", "м²"],
        ["Подложка", "м²"],
        ["Плинтус", "м"],
        ["Порожек", "шт."]
    ],

    "Плитка": [
        ["Керамическая плитка", "м²"],
        ["Керамогранит", "м²"],
        ["Мозаика", "м²"],
        ["Плиточный профиль", "м"],
        ["Крестики для плитки", "упак."],
        ["Система выравнивания плитки", "упак."]
    ],

    "Гипсокартон": [
        ["Гипсокартон обычный", "шт."],
        ["Гипсокартон влагостойкий", "шт."],
        ["Профиль направляющий", "м"],
        ["Профиль стоечный", "м"],
        ["Подвес прямой", "шт."],
        ["Саморезы", "упак."],
        ["Армирующая лента", "м"]
    ],

    "Электрика": [
        ["Электрический кабель", "м"],
        ["Гофрированная труба", "м"],
        ["Подрозетник", "шт."],
        ["Розетка", "шт."],
        ["Выключатель", "шт."],
        ["Автоматический выключатель", "шт."],
        ["Электрический щит", "шт."],
        ["Распределительная коробка", "шт."]
    ],

    "Сантехника": [
        ["Труба водоснабжения", "м"],
        ["Канализационная труба", "м"],
        ["Фитинг", "шт."],
        ["Шаровой кран", "шт."],
        ["Смеситель", "шт."],
        ["Сифон", "шт."],
        ["Унитаз", "шт."],
        ["Раковина", "шт."]
    ],

    "Расходные материалы": [
        ["Малярная лента", "шт."],
        ["Защитная плёнка", "м²"],
        ["Монтажная пена", "шт."],
        ["Дюбели", "упак."],
        ["Мешки для мусора", "упак."],
        ["Шлифовальная сетка", "шт."]
    ]
};

const savedMaterialRates = read(
    "stroypro_material_rates", {}
) || {};

const materialCatalogContainer = document.createElement("div");

materialCatalogContainer.innerHTML = `
    <label>Категория материалов</label>

    <select id="materialCategory">
        <option value="">Все категории</option>
    </select>

    <label>Поиск материала</label>

    <input id="materialSearch"
        placeholder="Например, плиточный клей">

    <p id="materialCount"></p>

    <div id="materialCatalogList"></div>
`;

const materialCategorySelect =
    materialCatalogContainer.querySelector("#materialCategory");

Object.keys(buildingMaterials).forEach(category => {
    materialCategorySelect.add(
        new Option(category, category)
    );
});

function renderMaterialCatalog() {
    const category = $("materialCategory").value;

    const search = $("materialSearch")
        .value.toLowerCase().trim();

    const list = $("materialCatalogList");

    list.innerHTML = "";

    let count = 0;

    Object.entries(buildingMaterials).forEach(([group, items]) => {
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
                        <label>Цена за ${escapeText(unit)}, ₽</label>
                        <input type="number" min="0"
                            step="any" placeholder="Ваша цена">
                    </div>

                    <button>＋ Добавить</button>
                </div>
            `;

            const input = card.querySelector("input");

            input.value = savedMaterialRates[key] ?? "";

            card.querySelector("button").onclick = () => {
                if (input.value === "") {
                    input.focus();
                    window.spAlert("Укажите цену материала.");
                    return;
                }

                const price = num(input.value);

                savedMaterialRates[key] = price;

                if (!write(
                    "stroypro_material_rates",
                    savedMaterialRates
                )) return;

                addMaterial({
                    name,
                    unit,
                    quantity: 1,
                    price
                });

                addedCatalogItems++;
                updateCatalogCounter();

                card.querySelector("button").textContent =
                    "✓ Добавлено";
            };

            list.appendChild(card);
        });
    });

    $("materialCount").textContent =
        "Найдено материалов: " + count;
}

materialCatalogContainer
    .querySelector("#materialCategory")
    .onchange = renderMaterialCatalog;

materialCatalogContainer
    .querySelector("#materialSearch")
    .oninput = renderMaterialCatalog;

// Кнопки материалов

const openMaterialsButton = document.createElement("button");

openMaterialsButton.textContent =
    "＋ Выбрать материалы из каталога";

openMaterialsButton.onclick = () => {
    openCatalogWindow("materials");
};

// $("materialRows").before(openMaterialsButton);

$("addMaterialButton").textContent =
    "＋ Добавить вручную";

$("addMaterialButton").className = "secondary";

// Открытие нужного каталога

function openCatalogWindow(type) {
    currentCatalogType = type;
    addedCatalogItems = 0;

    const content = $("windowCatalogContent");

    content.innerHTML = "";

    if (type === "works") {
        $("windowCatalogTitle").textContent =
            "Каталог работ";

        content.appendChild(workCatalogContainer);

        $("catalogCategory").value = "";
        $("catalogSearch").value = "";

        renderCatalog();

        // Собственный прайс мастера

        if (prices.length) {
            const ownPrices = document.createElement("details");

            ownPrices.className = "panel";

            const heading = document.createElement("summary");

            heading.textContent = "Мой прайс-лист";

            ownPrices.appendChild(heading);

            prices.forEach(item => {
                const card = document.createElement("div");

                card.className = "material-choice";

                const info = document.createElement("div");

                info.textContent = item.name;

                const priceText = document.createElement("small");

                priceText.textContent =
                    money(num(item.price)) + " / " + item.unit;

                info.appendChild(priceText);

                const button = document.createElement("button");

                button.textContent = "＋";

                button.onclick = () => {
                    addWork({
                        name: item.name,
                        quantity: 1,
                        unit: item.unit,
                        price: item.price
                    });
                };

                card.append(info, button);
                ownPrices.appendChild(card);
            });

            content.prepend(ownPrices);
        }

    } else {
        $("windowCatalogTitle").textContent =
            "Каталог материалов";

        content.appendChild(materialCatalogContainer);

        $("materialCategory").value = "";
        $("materialSearch").value = "";

        renderMaterialCatalog();
    }

    updateCatalogCounter();

    previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    catalogWindow.hidden = false;
    content.scrollTop = 0;
}

// Счётчик добавленных работ

const previousAddWorkUI = addWork;

addWork = function(data = {}) {
    previousAddWorkUI(data);

    if (!catalogWindow.hidden &&
        currentCatalogType === "works") {

        addedCatalogItems++;
        updateCatalogCounter();
    }
};

// Общая сумма на каждой вкладке

const estimateSummary = document.createElement("div");

estimateSummary.className = "estimate-summary";

estimateSummary.innerHTML = `
    <small>Общая стоимость сметы</small>

    <strong id="summaryTotal">0 ₽</strong>

    <p id="summaryDetails"></p>
`;

const saveButtonUI = Array.from(
    editorUI.querySelectorAll("button")
).find(button =>
    button.textContent.trim() === "Сохранить смету"
);

saveButtonUI.before(estimateSummary);

function refreshEstimateSummary() {
    const data = collect();

    $("summaryTotal").textContent =
        money(totalOf(data));

    $("summaryDetails").textContent =
        "Работы: " + money(worksTotal(data)) +
        " · Материалы: " + money(materialsTotal(data));
}

const previousCalculateUI = calculate;

calculate = function() {
    previousCalculateUI();
    refreshEstimateSummary();
};

// Открываем новую смету на вкладке работ

const previousClearUI = clearEditor;

clearEditor = function() {
    previousClearUI();

    // Убираем пустую работу по умолчанию

    $("works").innerHTML = "";

    calculate();
    switchEstimateTab("works");

    dirty = false;
};

const previousLoadUI = loadEditor;

loadEditor = function(data) {
    previousLoadUI(data);

    switchEstimateTab("works");
};


// Возвращение к текущей смете

const createNavButton =
    document.querySelector('nav button[data-tab="editor"]');

if (createNavButton) {
    createNavButton.onclick = () => {
        showScreen("editor");
    };
}


// Убираем пустую строку при первом запуске

const initialWorks = $("works").querySelectorAll(".work");

if (
    currentId === null &&
    initialWorks.length === 1 &&
    !initialWorks[0].querySelector(".name").value
) {
    $("works").innerHTML = "";
}

switchEstimateTab("works");
calculate();

document.title = "СтройПро 0.4.1";

dirty = false;

// Цветовое подтверждение добавления позиции

const addedButtonStyle = document.createElement("style");

addedButtonStyle.textContent = `
    .catalog-window button.item-added {
        background: #238b45 !important;
        color: #ffffff !important;
        opacity: 1;
    }
`;

document.head.appendChild(addedButtonStyle);

catalogWindow.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    if (!button.closest("#windowCatalogContent")) return;

    const countBefore = addedCatalogItems;

    setTimeout(() => {
        if (addedCatalogItems > countBefore) {
            button.classList.add("item-added");
            button.textContent = "✓ Добавлено";
        }
    }, 0);
}, true);

// Упрощённый ввод материалов

openMaterialsButton.style.display = "none";

$("addMaterialButton").textContent =
    "＋ Добавить материал";

$("addMaterialButton").classList.remove("secondary");