
// СТРОЙПРО — подразделы сметы
// Ручное добавление работ и материалов

(() => {

    const names = [
        "Электрика",
        "Сантехника",
        "Плиточные работы",
        "Демонтаж",
        "Штукатурные работы",
        "Малярные работы",
        "Напольные покрытия",
        "Гипсокартон",
        "Потолки",
        "Двери и окна",
        "Отопление",
        "Вентиляция",
        "Прочее"
    ];

    let sections = [];
    let active = "";

    // ==================================
    // СТИЛИ ПОДРАЗДЕЛОВ
    // ==================================

    const style = document.createElement("style");

    style.textContent = `

        .sp-own-price { margin: 12px 0 16px; border: 1px solid #444; border-radius: 10px; padding: 10px; }
        .sp-own-price summary { color: #ff8800; }
        .sp-own-price input, .sp-own-price select { margin-top: 10px; width: 100%; }
        .sp-own-price p:empty { display: none; }
        #editor .sp-section-content .sp-work-add-actions {
            display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:8px;
        }
        #editor .sp-section-content .sp-work-add-actions button {
            width:100%; min-width:0; min-height:44px; margin:0; padding:8px 4px;
            font-size:14px; background:transparent; color:#ff8800; border:1px solid #ff8800;
        }
        #editor .sp-section-content .sp-price-toggle[aria-expanded="true"] { background:#35291e; }
        #editor .sp-section-content .sp-own-price:not([open]) { display:none; }
        #editor .sp-section-content .sp-own-price[open] { margin:8px 0 0; padding:10px; }
        #editor .sp-section-content .sp-own-price[open] input,
        #editor .sp-section-content .sp-own-price[open] select { margin:0 0 8px; }
        #editor .sp-section-content .sp-own-price[open] button { margin:0; }

        .sp-position-number {
            display: block;
            color: #ff8800;
            font-size: 13px;
            font-weight: bold;
            margin: 0 0 8px;
        }

        #spSectionsPanel {
            margin-bottom: 16px;
        }

        #spSectionSelect {
            padding-right: 44px;
            background-position: right 16px center;
        }

        #spCustomName {
            margin-top: 10px;
        }

        .sp-section {
            background: #252525;
            border: 1px solid #444;
            border-radius: 12px;
            padding: 14px;
            margin-bottom: 12px;
        }

        .sp-section summary {
            cursor: pointer;
            font-size: 17px;
            font-weight: bold;
            padding: 10px 0;
        }

        .sp-section-total {
            color: #ff8800;
            font-size: 16px;
            font-weight: bold;
            margin: 10px 0;
        }

        .sp-section-actions {
            display: flex;
            gap: 8px;
        }

        .sp-section-actions button {
            flex: 1;
            font-size: 13px;
        }

        .sp-section-content {
            margin-top: 15px;
        }

        .sp-section-content .panel {
            background: transparent;
            border: none;
            padding: 0;
        }

        #editor [hidden],
        .catalog-window[hidden] {
            display: none !important;
        }

    `;

    document.head.appendChild(style);

    // ==================================
    // УБИРАЕМ ОБА КАТАЛОГА
    // ==================================

    openWorksButton.remove();
    openMaterialsButton.remove();

    // Оставляем старые кнопки ручного ввода

    const workButton =
        manualWorkButton || $("addWork");

    if (workButton) {
        workButton.textContent =
            "＋ Добавить работу";
    }

    $("addMaterialButton").textContent =
        "＋ Добавить материал";

    // Личный прайс внутри активного подраздела
    const pricePicker = document.createElement("details");
    pricePicker.className = "sp-own-price";
    pricePicker.innerHTML = `
        <summary>＋ Добавить из моего прайса</summary>
        <input type="search" placeholder="Поиск работы" aria-label="Поиск по прайсу">
        <select aria-label="Работа из прайса"></select>
        <button type="button">Добавить выбранную работу</button>
        <p class="fin-caption" role="status"></p>
    `;
    const priceSearch = pricePicker.querySelector("input");
    const priceChoice = pricePicker.querySelector("select");
    const priceAdd = pricePicker.querySelector("button");
    const priceHint = pricePicker.querySelector("p");
    let visiblePrices = [];

    function refreshOwnPrices() {
        const query = priceSearch.value.trim().toLowerCase();
        const previous = priceChoice.value;
        visiblePrices = prices.filter(item => item &&
            String(item.name || "").toLowerCase().includes(query));
        priceChoice.replaceChildren(new Option("Выберите работу", ""));
        visiblePrices.forEach(item => {
            priceChoice.add(new Option(
                item.name + " — " + money(num(item.price)) + " / " + item.unit,
                String(item.id)
            ));
        });
        priceChoice.value = previous;
        if (!priceChoice.value) priceChoice.value = "";
        priceAdd.disabled = !priceChoice.value;
        priceHint.textContent = !prices.length
            ? "Добавьте расценки в разделе «Прайс-лист»."
            : !visiblePrices.length ? "Работы не найдены." : "";
    }
    pricePicker.addEventListener("toggle", () => {
        if (pricePicker.open) refreshOwnPrices();
    });
    priceSearch.addEventListener("input", refreshOwnPrices);
    priceChoice.addEventListener("change", () => {
        priceAdd.disabled = !priceChoice.value;
    });
    // Поиск и выбор сами по себе не изменяют смету.
    ["input", "change"].forEach(type => {
        pricePicker.addEventListener(type, event => event.stopPropagation());
    });
    priceAdd.onclick = () => {
        const item = prices.find(p => String(p.id) === priceChoice.value);
        if (!item || !sections.some(section => section.id === active)) return;
        addWork({name: item.name, quantity: 1, unit: item.unit,
            price: num(item.price), sectionId: active});
        const row = $("works").lastElementChild;
        if (row) {
            const unit = row.querySelector(".unit");
            if (unit && item.unit && !Array.from(unit.options).some(o => o.value === item.unit)) {
                unit.add(new Option(item.unit, item.unit));
                unit.value = item.unit;
            }
            calculate();
            row.querySelector(".quantity")?.focus();
        }
        pricePicker.open = false;
        priceSearch.value = "";
        priceChoice.value = "";
        refreshOwnPrices();
    };
    const workActions = document.createElement("div");
    workActions.className = "sp-work-add-actions";
    const priceToggle = document.createElement("button");
    priceToggle.type = "button";
    priceToggle.className = "sp-price-toggle";
    priceToggle.textContent = "☷ Из прайса";
    priceToggle.setAttribute("aria-expanded", "false");
    priceToggle.onclick = () => { pricePicker.open = !pricePicker.open; };
    pricePicker.addEventListener("toggle", () => {
        priceToggle.setAttribute("aria-expanded", String(pricePicker.open));
    });
    pricePicker.querySelector("summary").hidden = true;
    $("works").after(workActions, pricePicker);
    workActions.append(priceToggle);
    if (workButton) {
        workButton.textContent = "＋ Вручную";
        workActions.append(workButton);
    }
    refreshOwnPrices();

    // ==================================
    // СОХРАНЯЕМ СУЩЕСТВУЮЩИЕ ФОРМЫ
    // ==================================

    const parking = document.createElement("div");

    parking.hidden = true;

    editorUI.appendChild(parking);

    parking.append(worksUI, materialsUI);

    estimateTabs.hidden = true;

    // ==================================
    // БЛОК ПОДРАЗДЕЛОВ
    // ==================================

    const panel = document.createElement("div");

    panel.id = "spSectionsPanel";

    panel.innerHTML = `

        <h3>Подразделы сметы</h3>

        <div id="spSectionList"></div>

        <label>Название подраздела</label>

        <select id="spSectionSelect"></select>

        <input id="spCustomName"
            placeholder="Свой подраздел"
            hidden>

        <button id="spCreateSection">
            ＋ Добавить подраздел
        </button>

    `;

    estimateTabs.after(panel);

    const select = $("spSectionSelect");

    names.forEach(name => {
        select.add(new Option(name, name));
    });

    select.add(
        new Option("Свой подраздел", "__custom")
    );

    select.onchange = () => {

        $("spCustomName").hidden =
            select.value !== "__custom";

    };

    // ==================================
    // ПОЛУЧАЕМ РАБОТЫ И МАТЕРИАЛЫ
    // ==================================

    function workRows() {

        return [
            ...$("works").querySelectorAll(".work")
        ];

    }

    function materialRowsList() {

        return [
            ...$("materialRows")
                .querySelectorAll(".material-row")
        ];

    }

    function allRows() {

        return [
            ...workRows(),
            ...materialRowsList()
        ];

    }

    // ==================================
    // СОЗДАНИЕ ПОДРАЗДЕЛА
    // ==================================

    function createSection(name) {

        const section = {
            id: String(uid()),
            name
        };

        sections.push(section);

        return section;

    }

    // ==================================
    // РАСЧЁТ СУММЫ ПОДРАЗДЕЛА
    // ==================================

    // ==================================
    // ОБНОВЛЕНИЕ ИТОГОВ
    // ==================================

    function updatePositionNumbers() {
        function numberRows(rows, title) {
            const counters = new Map();
            rows.forEach(row => {
                const id = row.dataset.sectionId || "";
                const number = (counters.get(id) || 0) + 1;
                counters.set(id, number);
                let label = row.querySelector(":scope > .sp-position-number");
                if (!label) {
                    label = document.createElement("div");
                    label.className = "sp-position-number";
                    row.prepend(label);
                }
                const remove = row.querySelector("button.sp-position-delete, .work-bottom button.danger");
                if (remove) {
                    remove.type = "button";
                    remove.classList.add("sp-position-delete");
                    remove.setAttribute("aria-label", "Удалить " + title.toLowerCase() + " № " + number);
                    remove.title = "Удалить";
                    if (!remove.firstElementChild) remove.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg>';
                    if (label.nextSibling !== remove) row.insertBefore(remove, label.nextSibling);
                }
                const text = title + " № " + number;
                if (label.textContent !== text) label.textContent = text;
            });
        }
        numberRows(materialRowsList(), "Материал");
        numberRows(workRows(), "Работа");
        for (const [ui, rows] of [[materialsUI, materialRowsList()], [worksUI, workRows()]]) {
            const heading = ui.querySelector("h3");
            if (!heading) continue;
            let count = heading.querySelector(".sp-position-count");
            if (!count) {
                count = document.createElement("span");
                count.className = "sp-position-count";
                heading.append(count);
            }
            count.textContent = String(rows.filter(row => row.dataset.sectionId === active).length);
        }
    }

    function updateAmounts() {
        updatePositionNumbers();
        const amounts = new Map();
        function accumulate(rows, quantitySelector, priceSelector) {
            rows.forEach(row => {
                const id = row.dataset.sectionId || "";
                const value = num(row.querySelector(quantitySelector).value) *
                    num(row.querySelector(priceSelector).value);
                amounts.set(id, (amounts.get(id) || 0) + value);
            });
        }
        accumulate(workRows(), ".quantity", ".price");
        accumulate(materialRowsList(), ".mat-qty", ".mat-price");
        const sectionNames = new Map(sections.map(section => [section.id, section.name]));
        panel.querySelectorAll(".sp-section-total").forEach(element => {
            const text = "Итого: " + money(amounts.get(element.dataset.sectionId) || 0);
            if (element.textContent !== text) element.textContent = text;
        });
        panel.querySelectorAll(".sp-section-heading").forEach(element => {
            const id = element.dataset.sectionId;
            if (!sectionNames.has(id)) return;
            const text = sectionNames.get(id) + " — " + money(amounts.get(id) || 0);
            if (element.textContent !== text) element.textContent = text;
        });
    }

    // ==================================
    // ОТКРЫТИЕ ПОДРАЗДЕЛА
    // ==================================

    function activate(id) {

        active = id;
        pricePicker.open = false;
        priceSearch.value = "";
        priceChoice.value = "";
        refreshOwnPrices();

        parking.append(worksUI, materialsUI);

        panel.querySelectorAll(".sp-section")
            .forEach(block => {

                block.open =
                    block.dataset.sectionId === id;

                if (block.open) {

                    block.querySelector(
                        ".sp-section-content"
                    ).append(materialsUI, worksUI);

                }

            });

        worksUI.hidden = false;
        materialsUI.hidden = false;

        allRows().forEach(row => {

            row.hidden =
                row.dataset.sectionId !== active;

        });

        updateAmounts();

    }

    // ==================================
    // ОТОБРАЖЕНИЕ ПОДРАЗДЕЛОВ
    // ==================================

    function render() {

        parking.append(worksUI, materialsUI);

        const list = $("spSectionList");

        list.innerHTML = "";

        sections.forEach(section => {

            const block = document.createElement("details");

            block.className = "sp-section";
            block.dataset.sectionId = section.id;

            const heading = document.createElement("summary");

            heading.className = "sp-section-heading";
            heading.dataset.sectionId = section.id;

            heading.onclick = event => {

                event.preventDefault();

                activate(
                    active === section.id
                        ? ""
                        : section.id
                );

            };

            const content = document.createElement("div");

            content.className = "sp-section-content";

            const total = document.createElement("div");

            total.className = "sp-section-total";
            total.dataset.sectionId = section.id;

            const actions = document.createElement("div");

            actions.className = "sp-section-actions";

            // Переименование подраздела

            const rename = document.createElement("button");

            rename.className = "secondary";
            rename.textContent = "Переименовать";

            rename.onclick = () => {

                const name = prompt(
                    "Название подраздела",
                    section.name
                );

                if (!name || !name.trim()) return;

                section.name = name.trim();

                dirty = true;

                updateAmounts();

            };

            // Удаление подраздела

            const remove = document.createElement("button");

            remove.className = "danger";
            remove.textContent = "Удалить";

            remove.onclick = async () => {
                if (!(await window.spConfirm("Удалить подраздел и все его позиции?", {
                    title: "Удаление подраздела", confirmText: "Удалить", danger: true
                }))) return;
                if (!sections.includes(section)) return;

                allRows().forEach(row => {

                    if (
                        row.dataset.sectionId === section.id
                    ) {
                        row.remove();
                    }

                });

                sections = sections.filter(item =>
                    item.id !== section.id
                );

                if (active === section.id) {

                    active = sections[0]?.id || "";

                }

                dirty = true;

                render();
                calculate();

            };

            actions.append(rename, remove);

            block.append(
                heading,
                content,
                total,
                actions
            );

            list.appendChild(block);

        });

        activate(active);

    }

    // ==================================
    // ДОБАВЛЕНИЕ ПОДРАЗДЕЛА
    // ==================================

    $("spCreateSection").onclick = () => {

        const name = select.value === "__custom"
            ? $("spCustomName").value.trim()
            : select.value;

        if (!name) {

            window.spAlert("Введите название подраздела.");
            return;

        }

        const section = createSection(name);

        active = section.id;

        $("spCustomName").value = "";

        dirty = true;

        render();
        calculate();

    };

    // ==================================
    // ДОБАВЛЕНИЕ РАБОТ
    // ==================================

    const originalAddWork = addWork;

    addWork = function (data = {}) {

        originalAddWork(data);

        const row = $("works").lastElementChild;

        if (!row) return;

        row.dataset.sectionId =
            data.sectionId || active || "";

        row.hidden =
            row.dataset.sectionId !== active;

        calculate();

    };

    // ==================================
    // ДОБАВЛЕНИЕ МАТЕРИАЛОВ
    // ==================================

    const originalAddMaterial = addMaterial;

    addMaterial = function (data = {}) {

        originalAddMaterial(data);

        const row = $("materialRows").lastElementChild;

        if (!row) return;

        row.dataset.sectionId =
            data.sectionId || active || "";

        row.hidden =
            row.dataset.sectionId !== active;

        calculate();

    };

    // ==================================
    // СОХРАНЕНИЕ ПОДРАЗДЕЛОВ
    // ==================================

    const originalCollect = collect;

    collect = function () {

        const data = originalCollect();

        data.sections = sections.map(section => ({
            ...section
        }));

        const works = workRows();
        const materials = materialRowsList();

        data.works.forEach((item, index) => {

            item.sectionId =
                works[index]?.dataset.sectionId || "";

        });

        data.materialItems.forEach((item, index) => {

            item.sectionId =
                materials[index]?.dataset.sectionId || "";

        });

        return data;

    };

    // ==================================
    // СОХРАНЯЕМ СУЩЕСТВУЮЩИЕ РАСЧЁТЫ
    // ==================================

    const originalCalculate = calculate;

    calculate = function () {

        originalCalculate();

        updateAmounts();

    };

    // ==================================
    // ОБЩИЕ ИТОГИ СМЕТЫ
    // ==================================

    switchEstimateTab = function () {

        estimateTabs.hidden = true;

        worksUI.hidden = false;
        materialsUI.hidden = false;

        expensesUI.hidden = false;
        totalsUI.hidden = false;

    };

    // ==================================
    // СОЗДАНИЕ НОВОЙ СМЕТЫ
    // ==================================

    const originalClear = clearEditor;

    clearEditor = function () {

        sections = [];
        active = "";

        originalClear();

        render();
        calculate();

        dirty = false;

    };

    // ==================================
    // ОТКРЫТИЕ СОХРАНЁННОЙ СМЕТЫ
    // ==================================

    const originalLoad = loadEditor;

    loadEditor = function (data) {

        sections = Array.isArray(data.sections)
            ? data.sections.map(item => ({
                id: String(item.id),
                name: item.name
            }))
            : [];

        active = "";

        // During row hydration defer calculations until all sections are restored.
        const liveCalculate = calculate;
        calculate = function () {};
        try {
            originalLoad(data);
        } finally {
            calculate = liveCalculate;
        }

        // Восстанавливаем подразделы работ

        workRows().forEach((row, index) => {

            row.dataset.sectionId =
                data.works[index]?.sectionId || "";

        });

        // Восстанавливаем подразделы материалов

        materialRowsList().forEach((row, index) => {

            row.dataset.sectionId =
                data.materialItems?.[index]?.sectionId || "";

        });

        // Поддержка старых смет

        const unassigned = allRows().filter(row =>
            !sections.some(section =>
                section.id === row.dataset.sectionId
            )
        );

        if (unassigned.length) {

            const section = createSection("Общие работы");

            unassigned.forEach(row => {

                row.dataset.sectionId = section.id;

            });

        }

        active = sections[0]?.id || "";

        render();
        calculate();

        dirty = false;

    };

    // ==================================
    // ПЕРВЫЙ ЗАПУСК
    // ==================================

    if (allRows().length) {

        const section = createSection("Общие работы");

        active = section.id;

        allRows().forEach(row => {

            row.dataset.sectionId = section.id;

        });

    }

    switchEstimateTab();

    render();
    calculate();

    dirty = false;

})();
