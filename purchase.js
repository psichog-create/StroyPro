
// СТРОЙПРО — Калькулятор покупки материалов
// Выбор сметы и подраздела
// Фирменные модальные окна

(() => {
    const calcScreen = $("calc");

    if (!calcScreen) return;

    const panel = document.createElement("div");

    panel.className = "panel";
    panel.id = "purchaseCalculator";

    panel.innerHTML = `
        <h3>Покупка материалов</h3>

        <label>Название материала</label>

        <input id="purchaseName"
            placeholder="Например, саморезы">

        <label>Способ покупки</label>

        <select id="purchaseMode">

            <option value="single">
                По количеству материала
            </option>

            <option value="pack">
                Готовыми упаковками
            </option>

            <option value="calc">
                Рассчитать количество упаковок
            </option>

        </select>

        <p id="purchaseHint"
            class="purchase-hint">
        </p>

        <div id="purchaseUnitFields">

            <label>Единица измерения</label>

            <select id="purchaseUnit">
                <option>шт.</option>
                <option>м²</option>
                <option>м³</option>
                <option>м</option>
                <option>кг</option>
                <option>л</option>
                <option>мешок</option>
            </select>

        </div>

        <label id="purchaseQtyLabel">
            Количество
        </label>

        <input id="purchaseQty"
            type="number"
            min="0"
            step="any"
            placeholder="Введите количество">

        <div id="purchaseReserveFields">

            <label>Запас, %</label>

            <input id="purchaseReserve"
                type="number"
                min="0"
                step="any"
                value="0">

        </div>

        <div id="purchasePackFields" hidden>

            <label id="purchasePackLabel">
                Количество в одной упаковке
            </label>

            <input id="purchasePack"
                type="number"
                min="0.001"
                step="any"
                placeholder="Размер упаковки">

        </div>

        <label id="purchasePriceLabel">
            Цена, ₽
        </label>

        <input id="purchasePrice"
            type="number"
            min="0"
            step="0.01"
            placeholder="Введите цену">

        <div class="purchase-results">

            <h3>Результат расчёта</h3>

            <div class="result"
                id="purchaseRequiredRow">

                <span>Количество с запасом</span>

                <strong id="purchaseRequired">
                    —
                </strong>

            </div>

            <div class="result">

                <span>Необходимо купить</span>

                <strong id="purchaseActual">
                    —
                </strong>

            </div>

            <div class="result"
                id="purchaseContentRow"
                hidden>

                <span>Материала в упаковках</span>

                <strong id="purchaseContent">
                    —
                </strong>

            </div>

            <div class="result"
                id="purchaseExtraRow"
                hidden>

                <span>Остаток сверх запаса</span>

                <strong id="purchaseExtra">
                    —
                </strong>

            </div>

        </div>

        <div class="purchase-total">

            <small>К ОПЛАТЕ В МАГАЗИНЕ</small>

            <strong id="purchaseTotal">
                —
            </strong>

        </div>

        <div class="purchase-transfer">

            <h3>Добавление в смету</h3>

            <label>Выберите смету</label>

            <select id="purchaseEstimate">
            </select>

            <label>Выберите подраздел</label>

            <select id="purchaseSection">
            </select>

            <p id="purchaseTargetInfo"
                class="purchase-hint">
            </p>

            <p id="purchaseError"
                class="purchase-error">
            </p>

            <button id="purchaseAdd">
                ＋ Добавить материал в смету
            </button>

            <p id="purchaseSuccess"
                class="purchase-success"
                hidden>
            </p>

        </div>

        <button id="purchaseReset"
            class="secondary">

            Очистить калькулятор

        </button>
    `;

    // ==================================
    // ОФОРМЛЕНИЕ
    // ==================================

    const style = document.createElement("style");

    style.textContent = `
        #purchaseCalculator [hidden] {
            display: none !important;
        }

        #purchaseCalculator label {
            display: block;
            margin: 16px 0 8px;
        }

        #purchaseCalculator input,
        #purchaseCalculator select {
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
        }

        #purchaseCalculator select {
            padding-right: 44px;
            background-position: right 16px center;
        }

        #purchaseCalculator .purchase-hint {
            color: #aaaaaa;
            font-size: 13px;
            line-height: 1.5;
            margin: 10px 0 16px;
        }

        #purchaseCalculator .purchase-results {
            margin-top: 24px;
        }

        #purchaseCalculator .result {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 14px 0;
            border-bottom: 1px solid #444444;
        }

        #purchaseCalculator .result strong {
            text-align: right;
            white-space: normal;
            overflow-wrap: anywhere;
        }

        #purchaseCalculator .purchase-total {
            background: #191919;
            border: 1px solid #ff8800;
            border-radius: 12px;
            padding: 20px;
            margin: 20px 0;
        }

        #purchaseCalculator .purchase-total small {
            display: block;
            color: #aaaaaa;
            font-size: 12px;
            margin-bottom: 10px;
        }

        #purchaseCalculator .purchase-total strong {
            display: block;
            color: #ff8800;
            font-size: 30px;
            font-weight: bold;
            overflow-wrap: anywhere;
        }

        #purchaseCalculator .purchase-transfer {
            border-top: 1px solid #444444;
            padding-top: 20px;
            margin-top: 20px;
        }

        #purchaseCalculator .purchase-error {
            color: #f87171;
            font-size: 14px;
            line-height: 1.5;
            margin: 12px 0;
        }

        #purchaseCalculator .purchase-error:empty {
            display: none;
        }

        #purchaseCalculator .purchase-success {
            color: #4ade80;
            background: #192b20;
            border: 1px solid #315c40;
            border-radius: 10px;
            padding: 14px;
            margin: 16px 0 0;
            line-height: 1.5;
        }

        #purchaseCalculator button {
            width: 100%;
            margin-top: 16px;
        }

        #purchaseCalculator button:disabled {
            opacity: 0.45;
            cursor: default;
        }
    `;

    document.head.appendChild(style);

    const heading = calcScreen.querySelector("h2");

    if (heading) {
        heading.after(panel);
    } else {
        calcScreen.prepend(panel);
    }

    // ==================================
    // ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
    // ==================================

    const wholeUnits = [
        "шт.",
        "мешок",
        "упак."
    ];

    let saving = false;

    function roundMoney(value) {
        return Math.round(value * 100) / 100;
    }

    function roundQuantity(value) {
        return Number(value.toFixed(9));
    }

    function roundUp(value) {
        return Math.max(
            1,
            Math.ceil(value - 1e-10)
        );
    }

    function readNumber(id) {
        const input = $(id);

        if (input.value.trim() === "") {
            return null;
        }

        const value = Number(input.value);

        return Number.isFinite(value) && value >= 0
            ? value
            : null;
    }

    function hideSuccess() {
        $("purchaseSuccess").hidden = true;
    }

    // ==================================
    // ФИРМЕННЫЕ СООБЩЕНИЯ
    // ==================================

    async function showMessage(text) {
        await window.spAlert(text, {
            title: "Покупка материалов",
            confirmText: "Понятно"
        });
    }

    // ==================================
    // НАСТРОЙКА ПОЛЕЙ
    // ==================================

    function updateFields() {
        const mode = $("purchaseMode").value;
        const unit = $("purchaseUnit").value;

        const directPack = mode === "pack";
        const calculatePack = mode === "calc";

        $("purchaseUnitFields").hidden =
            directPack;

        $("purchaseReserveFields").hidden =
            directPack;

        $("purchasePackFields").hidden =
            !calculatePack;

        $("purchaseRequiredRow").hidden =
            directPack;

        $("purchaseContentRow").hidden =
            !calculatePack;

        $("purchaseExtraRow").hidden =
            !calculatePack;

        $("purchaseQtyLabel").textContent =
            directPack
                ? "Количество упаковок"
                : "Количество без запаса, " + unit;

        $("purchaseQty").step =
            directPack || wholeUnits.includes(unit)
                ? "1"
                : "any";

        $("purchasePack").step =
            wholeUnits.includes(unit)
                ? "1"
                : "any";

        $("purchasePackLabel").textContent =
            "Количество в одной упаковке, " + unit;

        $("purchasePriceLabel").textContent =
            mode === "single"
                ? "Цена за " + unit + ", ₽"
                : "Цена за упаковку, ₽";

        const hints = {
            single:
                "Укажите количество материала " +
                "и цену за единицу измерения.",

            pack:
                "Укажите количество упаковок " +
                "и цену одной упаковки.",

            calc:
                "Укажите расход материала и размер " +
                "упаковки. Калькулятор рассчитает, " +
                "сколько упаковок необходимо купить."
        };

        $("purchaseHint").textContent =
            hints[mode];
    }

    // ==================================
    // РАСЧЁТ ПОКУПКИ
    // ==================================

    function getPurchase() {
        const name = $("purchaseName").value.trim();
        const mode = $("purchaseMode").value;

        const unit = mode === "pack"
            ? "упак."
            : $("purchaseUnit").value;

        const quantity = readNumber("purchaseQty");
        const price = readNumber("purchasePrice");

        const reserve = mode === "pack"
            ? 0
            : readNumber("purchaseReserve");

        const packSize = mode === "calc"
            ? readNumber("purchasePack")
            : 1;

        if (quantity === null || quantity <= 0) {
            return {
                error: "Введите количество материала."
            };
        }

        if (reserve === null) {
            return {
                error: "Проверьте размер запаса."
            };
        }

        if (
            wholeUnits.includes(unit) &&
            !Number.isInteger(quantity)
        ) {
            return {
                error: "Введите целое количество."
            };
        }

        if (mode === "calc") {
            if (packSize === null || packSize <= 0) {
                return {
                    error:
                        "Укажите количество материала " +
                        "в одной упаковке."
                };
            }

            if (
                wholeUnits.includes(unit) &&
                !Number.isInteger(packSize)
            ) {
                return {
                    error:
                        "Количество изделий в упаковке " +
                        "должно быть целым."
                };
            }
        }

        const required = roundQuantity(
            quantity * (1 + reserve / 100)
        );

        let actual = required;
        let packs = 0;
        let extra = 0;

        let estimateQuantity = required;
        let estimateUnit = unit;

        // Готовые упаковки

        if (mode === "pack") {
            packs = quantity;
            actual = quantity;

            estimateQuantity = packs;
            estimateUnit = "упак.";
        }

        // Покупка по количеству

        if (mode === "single") {
            actual = wholeUnits.includes(unit)
                ? roundUp(required)
                : required;

            estimateQuantity = actual;
            estimateUnit = unit;
        }

        // Расчёт упаковок

        if (mode === "calc") {
            packs = roundUp(required / packSize);

            actual = roundQuantity(
                packs * packSize
            );

            extra = roundQuantity(
                Math.max(0, actual - required)
            );

            estimateQuantity = packs;
            estimateUnit = "упак.";
        }

        const total = price === null
            ? null
            : roundMoney(
                estimateQuantity * price
            );

        if (
            !Number.isFinite(required) ||
            !Number.isFinite(actual) ||
            (total !== null && !Number.isFinite(total))
        ) {
            return {
                error: "Слишком большое значение."
            };
        }

        return {
            name,
            mode,
            unit,
            quantity,
            reserve,
            packSize,
            price,
            required,
            actual,
            packs,
            extra,
            total,
            estimateQuantity,
            estimateUnit,
            error: ""
        };
    }

    // ==================================
    // ВЫБОР СМЕТЫ
    // ==================================

    function getSelectedEstimate() {
        const id = $("purchaseEstimate").value;

        return estimates.find(item =>
            String(item.id) === id
        );
    }

    function renderEstimates() {
        const select = $("purchaseEstimate");

        const previous = select.value;

        select.innerHTML = "";

        select.add(
            new Option("Выберите смету", "")
        );

        estimates.forEach(item => {
            const name =
                item.project || "Без названия";

            select.add(
                new Option(
                    name + " — " + money(totalOf(item)),
                    String(item.id)
                )
            );
        });

        if (
            estimates.some(item =>
                String(item.id) === previous
            )
        ) {
            select.value = previous;
        } else if (
            currentId !== null &&
            estimates.some(item =>
                item.id === currentId
            )
        ) {
            select.value = String(currentId);
        }

        select.disabled = !estimates.length;

        renderSections();
    }

    // ==================================
    // ВЫБОР ПОДРАЗДЕЛА
    // ==================================

    function renderSections() {
        const select = $("purchaseSection");

        const previous = select.value;

        const estimate = getSelectedEstimate();

        select.innerHTML = "";

        select.add(
            new Option("Выберите подраздел", "")
        );

        const sections = Array.isArray(
            estimate?.sections
        )
            ? estimate.sections
            : [];

        sections.forEach(section => {
            select.add(
                new Option(
                    section.name,
                    String(section.id)
                )
            );
        });

        if (
            sections.some(section =>
                String(section.id) === previous
            )
        ) {
            select.value = previous;
        } else if (sections.length === 1) {
            select.value = String(sections[0].id);
        }

        select.disabled = !sections.length;
        createSectionBox.hidden = !estimate || sections.length > 0;

        if (!estimates.length) {
            $("purchaseTargetInfo").textContent =
                "Сначала создайте и сохраните смету.";
        } else if (!estimate) {
            $("purchaseTargetInfo").textContent =
                "Выберите объект для добавления материала.";
        } else if (!sections.length) {
            $("purchaseTargetInfo").textContent =
                "В этой смете нет подразделов. " +
                "Создайте подраздел прямо здесь.";
        } else {
            $("purchaseTargetInfo").textContent =
                "Стоимость сметы: " +
                money(totalOf(estimate));
        }

        calculatePurchase();
    }

    // ==================================
    // ОБНОВЛЕНИЕ РЕЗУЛЬТАТОВ
    // ==================================

    function calculatePurchase() {
        updateFields();

        const data = getPurchase();

        const addButton = $("purchaseAdd");

        $("purchaseError").textContent =
            data.error || "";

        if (data.error) {
            [
                "purchaseRequired",
                "purchaseActual",
                "purchaseContent",
                "purchaseExtra",
                "purchaseTotal"
            ].forEach(id => {
                $(id).textContent = "—";
            });

            addButton.disabled = true;

            return data;
        }

        $("purchaseRequired").textContent =
            fmt(data.required) + " " + data.unit;

        $("purchaseActual").textContent =
            data.mode === "single"
                ? fmt(data.actual) + " " + data.unit
                : fmt(data.packs) + " упак.";

        $("purchaseContent").textContent =
            fmt(data.actual) + " " + data.unit;

        $("purchaseExtra").textContent =
            fmt(data.extra) + " " + data.unit;

        $("purchaseTotal").textContent =
            data.total === null
                ? "—"
                : money(data.total);

        addButton.disabled =
            saving ||
            !data.name ||
            data.price === null ||
            data.price <= 0 ||
            !getSelectedEstimate() ||
            !$("purchaseSection").value;

        return data;
    }

    // ==================================
    // АВТОМАТИЧЕСКИЙ ПЕРЕСЧЁТ
    // ==================================

    panel.querySelectorAll("input")
        .forEach(input => {
            input.addEventListener("input", () => {
                hideSuccess();
                calculatePurchase();
            });
        });

    $("purchaseUnit").onchange = () => {
        hideSuccess();
        calculatePurchase();
    };

    $("purchaseMode").onchange = () => {
        $("purchaseQty").value = "";
        $("purchasePack").value = "";
        $("purchasePrice").value = "";
        $("purchaseReserve").value = "0";

        hideSuccess();
        calculatePurchase();
    };

    $("purchaseEstimate").onchange = () => {
        $("purchaseSection").value = "";

        hideSuccess();
        renderSections();
    };

    $("purchaseSection").onchange = () => {
        hideSuccess();
        calculatePurchase();
    };

    // ==================================
    // ОЧИСТКА КАЛЬКУЛЯТОРА
    // ==================================

    function resetPurchase() {
        $("purchaseName").value = "";
        $("purchaseQty").value = "";
        $("purchaseReserve").value = "0";
        $("purchasePack").value = "";
        $("purchasePrice").value = "";

        calculatePurchase();

        $("purchaseError").textContent = "";
    }

    $("purchaseReset").onclick = () => {
        if (saving) return;

        hideSuccess();
        resetPurchase();

        $("purchaseName").focus();
    };

    // ==================================
    // СОХРАНЕНИЕ МАТЕРИАЛА В СМЕТУ
    // ==================================

    $("purchaseAdd").onclick = async () => {
        if (saving) return;

        const data = calculatePurchase();

        if (data.error) return;

        if (!data.name) {
            await showMessage(
                "Введите название материала."
            );

            return;
        }

        if (data.price === null || data.price <= 0) {
            await showMessage(
                "Введите цену материала."
            );

            return;
        }

        const estimate = getSelectedEstimate();

        if (!estimate) {
            await showMessage("Выберите смету.");
            return;
        }

        const sectionId =
            $("purchaseSection").value;

        const section = (estimate.sections || [])
            .find(item =>
                String(item.id) === sectionId
            );

        if (!section) {
            await showMessage("Выберите подраздел.");
            return;
        }

        // Защита несохранённых изменений

        if (
            currentId === estimate.id &&
            dirty
        ) {
            await showMessage(
                "В выбранной смете есть " +
                "несохранённые изменения.\n\n" +
                "Сначала сохраните смету."
            );

            return;
        }

        let materialName = data.name;

        if (data.mode === "calc") {
            materialName +=
                " (" +
                fmt(data.packSize) +
                " " +
                data.unit +
                " в упаковке)";
        }

        // ==================================
        // ФИРМЕННОЕ ОКНО ПОДТВЕРЖДЕНИЯ
        // ==================================

        const message = [
            "Добавить материал в выбранную смету?",
            "",
            "Объект: " + estimate.project,
            "Подраздел: " + section.name,
            "Материал: " + materialName,
            "",
            "Количество: " +
                fmt(data.estimateQuantity) +
                " " +
                data.estimateUnit,
            "Цена: " + money(data.price),
            "",
            "ИТОГО: " + money(data.total)
        ].join("\n");

        saving = true;

        $("purchaseAdd").disabled = true;
        $("purchaseReset").disabled = true;

        try {
            const confirmed = await window.spConfirm(
                message,
                {
                    title: "Добавление материала",
                    confirmText: "Добавить",
                    cancelText: "Отмена"
                }
            );

            if (!confirmed) return;

            // Повторно проверяем выбранную смету

            const latest = estimates.find(item =>
                item.id === estimate.id
            );

            if (!latest) {
                await showMessage(
                    "Выбранная смета больше не существует."
                );

                renderEstimates();

                return;
            }

            const latestSection = (
                latest.sections || []
            ).find(item =>
                String(item.id) === sectionId
            );

            if (!latestSection) {
                await showMessage(
                    "Выбранный подраздел больше не существует."
                );

                renderEstimates();

                return;
            }

            if (
                currentId === latest.id &&
                dirty
            ) {
                await showMessage(
                    "Сначала сохраните изменения в смете."
                );

                return;
            }

            // Копируем сохранённую смету

            const updated = JSON.parse(
                JSON.stringify(latest)
            );

            if (!Array.isArray(updated.materialItems)) {
                updated.materialItems = [];
            }

            // Добавляем материал

            updated.materialItems.push({
                name: materialName,
                quantity: data.estimateQuantity,
                unit: data.estimateUnit,
                price: data.price,
                sectionId: latestSection.id
            });

            // Остальные данные не изменяем

            const next = estimates.map(item =>
                item.id === updated.id
                    ? updated
                    : item
            );

            // Сохраняем в историю

            if (!write("stroypro_history", next)) {
                await showMessage(
                    "Не удалось сохранить материал."
                );

                return;
            }

            estimates = next;

            // Обновляем открытый редактор

            if (currentId === updated.id) {
                loadEditor(updated);
                showScreen("calc");
            }

            updateHome();
            renderHistory();

            // Сохраняем выбор объекта и подраздела

            renderEstimates();

            $("purchaseEstimate").value =
                String(updated.id);

            renderSections();

            $("purchaseSection").value =
                String(latestSection.id);

            // Очищаем только данные материала

            resetPurchase();

            // Показываем результат сохранения

            const success = $("purchaseSuccess");

            success.textContent =
                "✓ Материал сохранён: " +
                materialName +
                ". Смета: " +
                updated.project +
                ". Подраздел: " +
                latestSection.name +
                ". Новая стоимость сметы: " +
                money(totalOf(updated));

            success.hidden = false;

        } finally {
            saving = false;

            $("purchaseReset").disabled = false;

            calculatePurchase();

            if (!$("purchaseSuccess").hidden) {
                $("purchaseError").textContent = "";
            }
        }
    };

    // ==================================
    // ОБНОВЛЕНИЕ СПИСКА ПРИ ОТКРЫТИИ
    // ==================================

    const createSectionBox = document.createElement("div");
    createSectionBox.hidden = true;
    const sectionName = document.createElement("input");
    sectionName.type = "text";
    sectionName.placeholder = "Название подраздела, например Полы";
    sectionName.setAttribute("aria-label", "Название подраздела");
    const createSectionButton = document.createElement("button");
    createSectionButton.type = "button";
    createSectionButton.textContent = "＋ Создать подраздел";
    createSectionBox.append(sectionName, createSectionButton);
    $("purchaseTargetInfo").after(createSectionBox);
    createSectionButton.onclick = () => {
        if (saving) return;
        const estimate = getSelectedEstimate();
        const name = sectionName.value.trim();
        if (!estimate || (estimate.sections || []).length) return;
        if (!name) { sectionName.focus(); return; }
        if (currentId === estimate.id && dirty) {
            showMessage("Сначала сохраните изменения в смете.");
            return;
        }
        const section = { id: String(uid()), name };
        const updated = { ...estimate, sections: [section] };
        const next = estimates.map(item => item.id === estimate.id ? updated : item);
        if (!write("stroypro_history", next)) return;
        estimates = next;
        if (currentId === updated.id) {
            loadEditor(updated);
            showScreen("calc");
        }
        updateHome();
        renderHistory();
        renderEstimates();
        $("purchaseEstimate").value = String(updated.id);
        renderSections();
        $("purchaseSection").value = section.id;
        sectionName.value = "";
        calculatePurchase();
    };

    const createTarget = document.createElement("button");
    createTarget.type = "button";
    createTarget.className = "secondary";
    createTarget.textContent = "＋ Создать смету";
    $("purchaseTargetInfo").after(createTarget);
    let returnToPurchase = false;
    createTarget.hidden = estimates.length > 0;
    createTarget.onclick = async () => {
        await newEstimate();
        returnToPurchase = !$("editor").hidden && !currentId;
    };
    const previousSaveEstimate = saveEstimate;
    saveEstimate = function () {
        const before = estimates;
        const result = previousSaveEstimate.apply(this, arguments);
        if (returnToPurchase && estimates !== before && !dirty && currentId) {
            returnToPurchase = false;
            showScreen("calc");
            $("purchaseEstimate").value = String(currentId);
            renderSections();
            if ($("purchaseSection").options.length === 2) {
                $("purchaseSection").selectedIndex = 1;
                calculatePurchase();
            }
        }
        return result;
    };

    const previousShowScreen = showScreen;

    showScreen = function (id) {
        previousShowScreen(id);
        if (id !== "editor" && id !== "history") returnToPurchase = false;
        createTarget.hidden = estimates.length > 0;

        if (
            id === "calc" &&
            !calcScreen.hidden
        ) {
            renderEstimates();
        }
    };

    // ==================================
    // ПЕРВЫЙ ЗАПУСК
    // ==================================

    renderEstimates();
    calculatePurchase();

    $("purchaseError").textContent = "";

})();
