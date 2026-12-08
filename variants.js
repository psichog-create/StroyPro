
// СТРОЙПРО 0.4.3
// Компактные карточки с выбором характеристик

const variantGroups = [];

// Группируем существующие материалы

Object.entries(proMaterials).forEach(([group, data]) => {
    Object.entries(data.sections).forEach(([section, rows]) => {
        rows.forEach(([name, unit, variants]) => {

            const options = (variants || [""]).map(value => {
                const fullName = name + value;

                return {
                    group,
                    section,
                    name: fullName,
                    unit,
                    key: group + "|" + fullName,
                    variant: String(value)
                };
            });

            variantGroups.push({
                group,
                section,
                name: name.trim().replace(/Ø$/, "").trim(),
                unit,
                options
            });
        });
    });
});

// Оформление компактного каталога

const variantStyle = document.createElement("style");

variantStyle.textContent = `
    .variant-card {
        background: #252525;
        border: 1px solid #444;
        border-radius: 12px;
        margin-bottom: 10px;
        overflow: hidden;
    }

    .variant-card summary {
        padding: 16px;
        cursor: pointer;
        font-weight: bold;
        list-style: none;
    }

    .variant-card summary::-webkit-details-marker {
        display: none;
    }

    .variant-card summary::after {
        content: "⌄";
        float: right;
        color: #ff9800;
        font-size: 20px;
    }

    .variant-card[open] summary::after {
        content: "⌃";
    }

    .variant-card summary small {
        display: block;
        color: #999;
        font-weight: normal;
        margin-top: 6px;
    }

    .variant-body {
        padding: 0 14px 14px;
    }

    .variant-options {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin: 10px 0 15px;
    }

    .variant-options button {
        width: auto;
        margin: 0;
        padding: 10px 14px;
        background: #383838;
        color: white;
        border: 1px solid #555;
        border-radius: 8px;
    }

    .variant-options button.variant-selected {
        background: #ff9800;
        color: #141414;
        border-color: #ff9800;
    }

    .variant-options button.variant-added {
        border-color: #238b45;
        box-shadow: inset 0 -3px #238b45;
    }

    .variant-card .pro-material-card {
        padding: 0;
        border: none;
        margin: 0;
    }

    .variant-card .pro-material-card h4 {
        font-size: 14px;
    }

    .variant-card .pro-add.item-added {
        background: #238b45 !important;
        color: white !important;
        opacity: 1;
    }

    .variant-card.has-added {
        border-left: 3px solid #238b45;
    }
`;

document.head.appendChild(variantStyle);

// Название дополнительной характеристики

function getVariantLabel(group) {
    const name = group.name.toLowerCase();
    const values = group.options.map(x => x.variant);

    if (name.includes("кабель") ||
        name.includes("провод")) {
        return "Выберите сечение";
    }

    if (name.includes("автомат") ||
        name.includes("узо")) {
        return "Выберите номинал";
    }

    if (values.every(v => v.endsWith("кг"))) {
        return "Выберите вес упаковки";
    }

    if (values.every(v => v.endsWith("л"))) {
        return "Выберите объём";
    }

    if (name.includes("труба") ||
        name.includes("муфта") ||
        name.includes("хомут") ||
        name.includes("гофра")) {
        return "Выберите диаметр";
    }

    if (name.includes("ламинат")) {
        return "Выберите класс";
    }

    return "Выберите размер или характеристику";
}

// Создание компактной карточки

function createVariantCard(group, options) {

    const card = document.createElement("details");
    card.className = "variant-card";

    const summary = document.createElement("summary");
    const title = document.createElement("span");
    const info = document.createElement("small");

    title.textContent = group.name;

    summary.append(title, info);
    card.appendChild(summary);

    const body = document.createElement("div");
    body.className = "variant-body";

    const optionsBox = document.createElement("div");
    optionsBox.className = "variant-options";

    const productBox = document.createElement("div");

    let selectedIndex = 0;
    const draftValues = {};

    function refreshStatus() {

        const count = options.filter(
            item => materialAlreadyAdded(item)
        ).length;

        info.textContent = options.length + " вариантов";

        if (count > 0) {
            info.textContent += " · ✓ Добавлено: " + count;
        }

        card.classList.toggle("has-added", count > 0);

        optionsBox.querySelectorAll("button")
            .forEach((button, index) => {

                const exists =
                    materialAlreadyAdded(options[index]);

                button.classList.toggle(
                    "variant-added", exists
                );

                button.classList.toggle(
                    "variant-selected",
                    index === selectedIndex
                );

                button.textContent =
                    (exists ? "✓ " : "") +
                    options[index].variant;
            });
    }

    function showSelectedVariant() {

        productBox.innerHTML = "";

        const item = options[selectedIndex];

        // Используем существующую карточку материала
        const product = createProMaterialCard(item);

        const qty = product.querySelector(".pro-qty");
        const price = product.querySelector(".pro-price");

        const draft = draftValues[item.key];

        if (draft) {
            qty.value = draft.qty;
            price.value = draft.price;

            qty.dispatchEvent(new Event("input"));
        }

        function saveDraft() {
            draftValues[item.key] = {
                qty: qty.value,
                price: price.value
            };
        }

        qty.addEventListener("input", saveDraft);
        price.addEventListener("input", saveDraft);

        const addButton = product.querySelector(".pro-add");

        addButton.addEventListener("click", () => {
            refreshStatus();
        });

        productBox.appendChild(product);

        refreshStatus();
    }

    if (options.length > 1) {

        const label = document.createElement("label");

        label.textContent = getVariantLabel(group);

        body.appendChild(label);

        options.forEach((item, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = item.variant;

            button.onclick = () => {
                selectedIndex = index;
                showSelectedVariant();
            };

            optionsBox.appendChild(button);
        });

        body.appendChild(optionsBox);
    }

    body.appendChild(productBox);
    card.appendChild(body);

    // Создаём поля только при раскрытии карточки

    card.addEventListener("toggle", () => {

        if (card.open && !productBox.firstChild) {
            showSelectedVariant();
        }
    });

    refreshStatus();

    return card;
}

// Заменяем длинный список компактными карточками

const previousRenderVariants = renderProMaterials;

renderProMaterials = function() {

    // Главную страницу и подкатегории оставляем
    // без изменений

    if (
        !proSearch &&
        (
            !proGroup ||
            (
                proGroup !== "Избранное" &&
                !proSection
            )
        )
    ) {
        previousRenderVariants();
        return;
    }

    const results =
        proMaterialElement("proMaterialResults");

    const heading =
        proMaterialElement("proMaterialHeading");

    const count =
        proMaterialElement("proMaterialCount");

    const back =
        proMaterialElement("proMaterialBack");

    results.innerHTML = "";
    back.hidden = false;

    let visibleGroups = [];

    if (proSearch) {

        heading.textContent = "Результаты поиска";

        const words = proSearch
            .toLowerCase()
            .split(/\s+/);

        visibleGroups = variantGroups
            .map(group => {

                const options = group.options.filter(item => {

                    const text = (
                        item.name + " " +
                        item.group + " " +
                        item.section
                    ).toLowerCase();

                    return words.every(
                        word => text.includes(word)
                    );
                });

                return { ...group, options };
            })
            .filter(group => group.options.length);

    } else if (proGroup === "Избранное") {

        heading.textContent = "⭐ Избранное";

        visibleGroups = variantGroups
            .map(group => ({
                ...group,
                options: group.options.filter(
                    item => proFavorites.includes(item.key)
                )
            }))
            .filter(group => group.options.length);

    } else {

        heading.textContent = proSection;

        visibleGroups = variantGroups.filter(group =>
            group.group === proGroup &&
            group.section === proSection
        );
    }

    const totalVariants = visibleGroups.reduce(
        (sum, group) => sum + group.options.length, 0
    );

    count.textContent =
        "Материалов: " + visibleGroups.length +
        " · Вариантов: " + totalVariants;

    if (!visibleGroups.length) {
        results.textContent = "Материалы не найдены.";
        return;
    }

    visibleGroups.forEach(group => {

        results.appendChild(
            createVariantCard(group, group.options)
        );
    });
};

document.title = "СтройПро 0.4.3";
