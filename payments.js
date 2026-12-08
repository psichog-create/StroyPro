
// СТРОЙПРО — авансы и сохранение платежей

(() => {

    const advanceInput = $("advance");

    const paymentContainer = $("spAdvanceInput");

    const totalsPanel = totalsUI;

    let payments = [];

    // Скрываем старое поле аванса

    advanceInput.hidden = true;

    const advanceLabel = totalsPanel.querySelector(
        'label[for="advance"]'
    );

    if (advanceLabel) {
        advanceLabel.hidden = true;
    }

    // Стили

    const style = document.createElement("style");

    style.textContent = `
        .sp-payment-card {
            background: #303030;
            border: 1px solid #444;
            border-radius: 12px;
            padding: 14px;
            margin-bottom: 12px;
        }

        .sp-payment-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }

        .sp-payment-actions {
            display: flex;
            gap: 8px;
            margin-top: 12px;
        }

        .sp-payment-actions button {
            flex: 1;
            font-size: 13px;
        }

        .sp-payment-note {
            font-size: 13px;
            color: #aaa;
        }

        .sp-payment-result {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            padding: 14px 0;
            border-bottom: 1px solid #444;
        }

        .sp-payment-progress {
            height: 8px;
            background: #444;
            border-radius: 10px;
            overflow: hidden;
            margin: 12px 0 8px;
        }

        #spPaymentProgressBar {
            height: 100%;
            width: 0;
            background: #4ade80;
        }

        #spPaidTotal {
            color: #4ade80;
            font-size: 20px;
        }

        .sp-payment-saved {
            color: #4ade80;
            font-size: 13px;
            font-weight: bold;
        }

        .sp-payment-amount-text {
            font-size: 24px;
            font-weight: bold;
            color: #4ade80;
            margin: 12px 0;
        }

        .sp-payment-save {
            background: #ff8800;
            color: #171717;
            font-weight: bold;
        }

        .sp-payment-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
        }

        #spOverpayment {
            color: #ff8800;
            font-weight: bold;
        }

        #editor [hidden] {
            display: none !important;
        }

        @media (max-width: 400px) {
            .sp-payment-grid {
                grid-template-columns: 1fr;
            }
        }
    `;

    document.head.appendChild(style);

    // Интерфейс платежей

    const panel = document.createElement("div");

    panel.innerHTML = `
        <h3>Оплаты заказчика</h3>

        <p class="sp-payment-note">
            Учитываются только сохранённые платежи.
        </p>

        <div id="spPaymentRows"></div>

        <button id="spAddPayment" type="button">
            ＋ Добавить оплату
        </button>

        <div class="sp-payment-result">
            <span>Всего получено</span>
            <strong id="spPaidTotal">0 ₽</strong>
        </div>

        <div class="sp-payment-progress">
            <div id="spPaymentProgressBar"></div>
        </div>

        <p id="spPaymentPercent"
            class="sp-payment-note">
            Оплачено 0%
        </p>

        <div id="spOverpaymentRow"
            class="sp-payment-result" hidden>

            <span>Переплата</span>

            <strong id="spOverpayment">0 ₽</strong>

        </div>
    `;

    paymentContainer.appendChild(panel);

    // Текущая дата

    function paymentDate() {

        const date = new Date();

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Форматирование даты

    function formatPaymentDate(date) {

        if (!date) return "Дата не указана";

        const parts = date.split("-");

        if (parts.length !== 3) return date;

        return parts.reverse().join(".");
    }

    // Общая сумма сохранённых оплат

    function paymentsTotal() {

        return payments.reduce(

            (sum, payment) =>
                sum + Math.round(
                    num(payment.amount) * 100
                ),

            0

        ) / 100;
    }

    // Синхронизация со старым полем аванса

    function syncAdvance() {

        advanceInput.value = paymentsTotal();
    }

    // Сохранение сметы без перехода в историю

    function persistPayments() {

        const data = collect();

        if (!String(data.project || "").trim()) {

            window.spAlert("Сначала укажите название объекта.");

            return false;
        }

        const id = currentId || data.id || String(uid());

        data.id = id;

        const index = estimates.findIndex(
            item => item.id === id
        );

        const previous = estimates.slice();

        if (index >= 0) {

            estimates[index] = {
                ...estimates[index],
                ...data
            };

        } else {

            estimates.unshift(data);
        }

        let success = false;

        try {

            success = Boolean(
                write("stroypro_history", estimates)
            );

        } catch (error) {

            success = false;
        }

        if (!success) {

            estimates.splice(
                0,
                estimates.length,
                ...previous
            );

            window.spAlert("Не удалось сохранить оплату.");

            return false;
        }

        currentId = id;

        dirty = false;

        updateHome();

        renderHistory();

        return true;
    }

    // Расчёт задолженности

    function updatePayments() {

        const data = collect();

        const total = totalOf(data);

        const paid = paymentsTotal();

        const balance = Math.max(
            0,
            total - paid
        );

        const overpayment = Math.max(
            0,
            paid - total
        );

        const percent = total > 0
            ? paid / total * 100
            : 0;

        $("spPaidTotal").textContent =
            money(paid);

        $("spPaymentPercent").textContent =
            "Оплачено " + percent.toFixed(1) + "%";

        $("spPaymentProgressBar").style.width =
            Math.min(100, percent) + "%";

        $("balance").textContent =
            money(balance);

        $("balance").style.color =
            balance > 0
                ? "#ff8800"
                : "#4ade80";

        $("spOverpaymentRow").hidden =
            overpayment <= 0;

        $("spOverpayment").textContent =
            money(overpayment);
    }

    // Отображение сохранённого платежа

    function renderSavedPayment(payment) {

        const row = document.createElement("div");

        row.className = "sp-payment-card";

        row.innerHTML = `
            <div class="sp-payment-header">

                <strong>
                    ${escapeText(payment.type)}
                </strong>

                <span class="sp-payment-saved">
                    ✓ Сохранено
                </span>

            </div>

            <p class="sp-payment-note">
                ${escapeText(
                    formatPaymentDate(payment.date)
                )}
            </p>

            <div class="sp-payment-amount-text">
                ${money(payment.amount)}
            </div>

            ${payment.comment ? `
                <p>
                    ${escapeText(payment.comment)}
                </p>
            ` : ""}

            <div class="sp-payment-actions">

                <button class="secondary"
                    type="button">
                    Редактировать
                </button>

                <button class="danger"
                    type="button">
                    Удалить
                </button>

            </div>
        `;

        const buttons = row.querySelectorAll("button");

        // Редактирование платежа

        buttons[0].onclick = () => {

            const form = createPaymentForm(payment);

            row.replaceWith(form);
        };

        // Удаление платежа

        buttons[1].onclick = async () => {
            const projectId = currentId;
            if (!(await window.spConfirm("Удалить сохранённую оплату?", {
                title: "Удаление оплаты", confirmText: "Удалить", danger: true
            }))) return;
            if (currentId !== projectId || !payments.includes(payment)) return;

            const previous = payments.slice();

            payments = payments.filter(
                item => item.id !== payment.id
            );

            calculate();

            if (!persistPayments()) {

                payments = previous;

                calculate();

                return;
            }

            renderPayments();

            notify("Оплата удалена.");
        };

        return row;
    }

    // Форма новой оплаты или редактирования

    function createPaymentForm(data = {}) {

        const row = document.createElement("div");

        row.className = "sp-payment-card";

        row.innerHTML = `
            <h4>
                ${data.id
                    ? "Редактирование оплаты"
                    : "Новая оплата"}
            </h4>

            <div class="sp-payment-grid">

                <div>

                    <label>Дата оплаты</label>

                    <input class="sp-payment-date"
                        type="date">

                </div>

                <div>

                    <label>Сумма, ₽</label>

                    <input class="sp-payment-amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Введите сумму">

                </div>

            </div>

            <label>Вид оплаты</label>

            <select class="sp-payment-type">

                <option>Аванс</option>

                <option>На материалы</option>

                <option>Промежуточная оплата</option>

                <option>Окончательная оплата</option>

                <option>Другое</option>

            </select>

            <label>Комментарий</label>

            <input class="sp-payment-comment"
                placeholder="Назначение платежа">

            <div class="sp-payment-actions">

                <button class="sp-payment-save"
                    type="button">

                    ✓ Сохранить оплату

                </button>

                <button class="secondary"
                    type="button">

                    Отмена

                </button>

            </div>
        `;

        const dateInput = row.querySelector(
            ".sp-payment-date"
        );

        const amountInput = row.querySelector(
            ".sp-payment-amount"
        );

        const typeInput = row.querySelector(
            ".sp-payment-type"
        );

        const commentInput = row.querySelector(
            ".sp-payment-comment"
        );

        dateInput.value =
            data.date || paymentDate();

        amountInput.value =
            data.amount ?? "";

        typeInput.value =
            data.type || "Аванс";

        commentInput.value =
            data.comment || "";

        const buttons = row.querySelectorAll("button");

        // Сохранение оплаты

        buttons[0].onclick = () => {

            const amount = Math.round(
                num(amountInput.value) * 100
            ) / 100;

            if (!Number.isFinite(amount) || amount <= 0) {

                window.spAlert("Введите сумму оплаты больше нуля.");

                amountInput.focus();

                return;
            }

            if (!dateInput.value) {

                window.spAlert("Укажите дату оплаты.");

                dateInput.focus();

                return;
            }

            const payment = {

                id: data.id || String(uid()),

                date: dateInput.value,

                amount,

                type: typeInput.value,

                comment: commentInput.value.trim()
            };

            const previous = payments.slice();

            const index = payments.findIndex(
                item => item.id === payment.id
            );

            if (index >= 0) {

                payments[index] = payment;

            } else {

                payments.push(payment);
            }

            calculate();

            if (!persistPayments()) {

                payments = previous;

                calculate();

                return;
            }

            renderPayments();

            notify("Оплата сохранена.");
        };

        // Отмена

        buttons[1].onclick = () => {

            if (data.id) {

                row.replaceWith(
                    renderSavedPayment(data)
                );

            } else {

                row.remove();
            }
        };

        // Черновик не участвует в расчётах

        row.addEventListener("input", event => {

            event.stopPropagation();
        });

        row.addEventListener("change", event => {

            event.stopPropagation();
        });

        return row;
    }

    // Отображение всех сохранённых оплат

    function renderPayments() {

        const list = $("spPaymentRows");

        list.innerHTML = "";

        payments.forEach(payment => {

            list.appendChild(
                renderSavedPayment(payment)
            );
        });

        if (!payments.length) {

            const empty = document.createElement("p");

            empty.className = "sp-payment-note";

            empty.textContent =
                "Сохранённых оплат пока нет.";

            list.appendChild(empty);
        }

        updatePayments();
    }

    // Добавление новой оплаты

    $("spAddPayment").onclick = () => {

        const list = $("spPaymentRows");

        const existingForm = list.querySelector(
            ".sp-payment-amount"
        );

        if (existingForm) {

            existingForm.focus();

            return;
        }

        const form = createPaymentForm();

        list.appendChild(form);

        form.querySelector(
            ".sp-payment-amount"
        ).focus();
    };

    // Сохранение платежей в данных сметы

    const previousCollect = collect;

    collect = function() {

        syncAdvance();

        const data = previousCollect();

        data.payments = payments.map(
            payment => ({ ...payment })
        );

        data.advance = paymentsTotal();

        return data;
    };

    // Автоматический пересчёт итогов

    const previousCalculate = calculate;

    calculate = function() {

        syncAdvance();

        previousCalculate();

        updatePayments();
    };

    // Восстановление сохранённых оплат

    function restorePayments(data = {}) {

        payments = [];

        if (Array.isArray(data.payments)) {

            payments = data.payments
                .filter(item => item && num(item.amount) > 0)
                .map(item => ({

                    id: item.id || String(uid()),

                    date: item.date || "",

                    amount: num(item.amount),

                    type: item.type || "Аванс",

                    comment: item.comment || ""
                }));

        } else if (num(data.advance) > 0) {

            payments.push({

                id: String(uid()),

                date: "",

                amount: num(data.advance),

                type: "Аванс",

                comment: "Ранее полученный аванс"
            });
        }

        syncAdvance();
    }

    // Создание новой сметы

    const previousClear = clearEditor;

    clearEditor = function() {

        payments = [];

        advanceInput.value = 0;

        previousClear();

        syncAdvance();

        renderPayments();

        calculate();

        dirty = false;
    };

    // Открытие сохранённой сметы

    const previousLoad = loadEditor;

    loadEditor = function(data) {

        restorePayments(data);

        previousLoad(data);

        syncAdvance();

        renderPayments();

        calculate();

        dirty = false;
    };

    // Первый запуск

    restorePayments({

        advance: num(advanceInput.value)
    });

    renderPayments();

    calculate();

    document.title = "СтройПро 0.7.1";

})();
