// СТРОЙПРО — ФИНАНСЫ И ТАБЕЛЬ БРИГАДЫ

(() => {
  const categories = [
    "Закупка материалов",
    "Оплата рабочих",
    "Транспорт и доставка",
    "Расходные материалы",
    "Аренда инструмента",
    "Вывоз мусора",
    "Прочие расходы",
  ];

  const salaryCategory = categories[1];
  const dayNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  const round = (n) => Math.round(n * 100) / 100;
  const clone = (data) => JSON.parse(JSON.stringify(data));
  const sum = (items, fn) =>
    round(items.reduce((total, item) => total + fn(item), 0));

  const esc = (value) => escapeText(String(value ?? ""));

  let groups = [];
  let reports = [];
  let payroll = [];
  let crew = [];

  let selectedId = null;
  let operation = null;

  // ==================================
  // ДАТЫ
  // ==================================

  function localDate(d = new Date()) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function shiftDate(value, days) {
    const d = new Date(value + "T12:00:00");
    d.setDate(d.getDate() + days);
    return localDate(d);
  }

  function monday(value = localDate()) {
    const d = new Date(value + "T12:00:00");
    return shiftDate(value, -((d.getDay() + 6) % 7));
  }

  function displayDate(value) {
    return value ? value.split("-").reverse().join(".") : "Без даты";
  }

  function period(start) {
    return displayDate(start) + " — " + displayDate(shiftDate(start, 6));
  }

  let week = monday();
  let crewWeek = monday();

  // ==================================
  // УНИВЕРСАЛЬНЫЕ ФУНКЦИИ
  // ==================================

  function element(tag, className = "", html = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.innerHTML = html;
    return node;
  }

  function button(text, action, className = "", disabled = false) {
    const node = element("button", className);

    node.type = "button";
    node.textContent = text;
    node.disabled = disabled;
    node.onclick = action;

    return node;
  }

  function line(name, value, color = "") {
    return `
            <div class="fin-line">
                <span>${esc(name)}</span>
                <strong class="${color}">
                    ${money(value)}
                </strong>
            </div>
        `;
  }

  function textLine(name, value) {
    return `
            <div class="fin-line">
                <span>${esc(name)}</span>
                <strong>${esc(value)}</strong>
            </div>
        `;
  }

  function selectedProject() {
    return estimates.find((item) => item.id === selectedId);
  }

  function canOperate() {
    if (!operation) return true;

    notify("Завершите открытую операцию.");
    return false;
  }

  // ==================================
  // ФИНАНСОВЫЕ ДАННЫЕ
  // ==================================

  function amount(item) {
    return round(num(item.quantity ?? 1) * num(item.price ?? item.amount));
  }

  function groupAmount(group) {
    return sum(group.items || [], amount);
  }

  function getGroups(data) {
    if (Array.isArray(data.expenseGroups)) {
      return data.expenseGroups;
    }

    const old = Array.isArray(data.internalExpenses)
      ? data.internalExpenses
      : [
          { name: categories[0], amount: data.materials },
          { name: categories[1], amount: data.workers },
          { name: categories[6], amount: data.other },
        ];

    return old
      .filter((item) => num(item.amount) > 0)
      .map((item, index) => ({
        id: "legacy-group-" + index,
        name: item.name,
        items: [
          {
            id: "legacy-expense-" + index,
            name: "Ранее внесённый расход",
            quantity: 1,
            unit: "услуга",
            price: num(item.amount),
            date: "",
            comment: "",
          },
        ],
      }));
  }

  function getPayments(data) {
    if (Array.isArray(data.payments)) {
      return data.payments;
    }

    return num(data.advance) > 0
      ? [
          {
            id: "legacy-advance",
            date: "",
            amount: num(data.advance),
            type: "Аванс",
            comment: "",
          },
        ]
      : [];
  }

  function expenseTotals(list) {
    const result = {
      materials: 0,
      workers: 0,
      other: 0,
      spent: 0,
    };

    list.forEach((group) => {
      const value = groupAmount(group);

      result.spent += value;

      if (group.name === categories[0]) {
        result.materials += value;
      } else if (group.name === salaryCategory) {
        result.workers += value;
      } else {
        result.other += value;
      }
    });

    Object.keys(result).forEach((key) => {
      result[key] = round(result[key]);
    });

    return result;
  }

  function internalExpenses(list) {
    return list.map((group) => ({
      name: group.name,
      amount: groupAmount(group),
      fixed: categories.includes(group.name),
    }));
  }

  function findGroup(data, name) {
    let group = data.expenseGroups.find((item) => item.name === name);

    if (!group) {
      group = {
        id: uid(),
        name,
        items: [],
      };

      data.expenseGroups.push(group);
    }

    return group;
  }

  function paidIndex(data) {
    const index = new Map();

    getGroups(data)
      .filter((group) => group.name === salaryCategory)
      .forEach((group) => {
        group.items.forEach((item) => {
          if (!item.payrollId) return;

          index.set(
            item.payrollId,
            round((index.get(item.payrollId) || 0) + amount(item)),
          );
        });
      });

    return index;
  }

  function workerDebt(worker, index) {
    return round(Math.max(0, num(worker.total) - (index.get(worker.id) || 0)));
  }

  function financialState(data) {
    const expenseGroups = getGroups(data);
    const payments = getPayments(data);
    const paid = paidIndex(data);

    const income = sum(payments, (item) => num(item.amount));
    const totals = expenseTotals(expenseGroups);

    const debt = sum(data.payroll || [], (worker) => workerDebt(worker, paid));

    const revenue = round(totalOf(data));
    const cost = round(totals.spent + debt);

    return {
      expenseGroups,
      payments,
      paid,
      income,
      spent: totals.spent,
      debt,
      revenue,
      cost,
      balance: round(income - totals.spent),
      profit: round(revenue - cost),
    };
  }

  // ==================================
  // СОВМЕСТИМОСТЬ СО СМЕТОЙ
  // ==================================

  window.spObjectFinancialState = data => {
    const {income,spent,debt,revenue,cost,balance,profit}=financialState(data);
    return {income,spent,debt,revenue,cost,balance,profit};
  };

  function syncExpenses() {
    const totals = expenseTotals(groups);

    ["materials", "workers", "other"].forEach((key) => {
      $(key).value = totals[key];
    });
  }

  const oldCollect = collect;
  const oldClear = clearEditor;
  const oldLoad = loadEditor;

  collect = function () {
    syncExpenses();

    return Object.assign(oldCollect(), {
      expenseGroups: clone(groups),
      weeklyReports: clone(reports),
      payroll: clone(payroll),
      crew: clone(crew),
      internalExpenses: internalExpenses(groups),
    });
  };

  clearEditor = function () {
    groups = [];
    reports = [];
    payroll = [];
    crew = [];

    oldClear();
    syncExpenses();
  };

  loadEditor = function (data) {
    oldLoad(data);

    groups = clone(getGroups(data));
    reports = clone(data.weeklyReports || []);
    payroll = clone(data.payroll || []);
    crew = clone(data.crew || []);

    syncExpenses();
    calculate();

    dirty = false;
  };

  // ==================================
  // СОХРАНЕНИЕ
  // ==================================

  function persist(data) {
    if (currentId === data.id && dirty) {
      window.spAlert("Сначала сохраните изменения в смете.");
      return false;
    }

    data.payments = getPayments(data);
    data.expenseGroups = getGroups(data);

    data.advance = sum(data.payments, (item) => num(item.amount));

    data.internalExpenses = internalExpenses(data.expenseGroups);

    const totals = expenseTotals(data.expenseGroups);

    ["materials", "workers", "other"].forEach((key) => {
      data[key] = totals[key];
    });

    const next = estimates.map((item) => (item.id === data.id ? data : item));

    if (!write("stroypro_history", next)) {
      return false;
    }

    estimates = next;

    if (currentId === data.id) {
      loadEditor(data);
      baseShowScreen("finance");
    }

    updateHome();
    renderHistory();

    return true;
  }

  function changeProject(action, message = "", onlyCrew = false) {
    if (!canOperate()) return false;

    const source = selectedProject();

    if (!source) return false;

    const data = clone(source);

    data.payroll = data.payroll || [];
    data.crew = data.crew || [];
    data.expenseGroups = getGroups(data);
    data.payments = getPayments(data);

    if (action(data) === false) return false;
    if (!persist(data)) return false;

    closePayrollForm();

    if (onlyCrew) {
      const state = financialState(data);
      renderWorkers(data, state);
      renderProfit(state);
    } else {
      renderFinance();
    }

    if (message) notify(message);

    return true;
  }

  // ==================================
  // СКРЫВАЕМ ВНУТРЕННИЕ РАСХОДЫ
  // ==================================

  expensesUI.classList.add("sp-hidden-finance");

  const advance = $("advance");
  const paymentContainer = element("div");

  paymentContainer.id = "spAdvanceInput";

  advance.before(paymentContainer);
  paymentContainer.appendChild(advance);
  paymentContainer.classList.add("sp-hidden-finance");

  totalsUI.querySelectorAll("label").forEach((label) => {
    if (label.htmlFor === "advance" ||
        label.textContent.trim().startsWith("Полученный аванс")) {
      label.classList.add("sp-hidden-finance");
    }
  });

  ["expenses", "profit"].forEach((id) => {
    $(id)?.parentElement?.classList.add("sp-hidden-finance");
  });

  // ==================================
  // СТИЛИ
  // ==================================

  const style = element("style");

  style.textContent = `

        .sp-hidden-finance,
        #finance [hidden] {
            display: none !important;
        }

        .fin-card {
            background: #292929;
            border: 1px solid #444;
            border-radius: 14px;
            padding: 16px;
            margin: 14px 0;
        }

        .fin-caption {
            color: #aaa;
            font-size: 13px;
            line-height: 1.5;
        }

        .fin-big {
            font-size: 32px;
            font-weight: bold;
            margin: 10px 0 16px;
            overflow-wrap: anywhere;
        }

        .fin-green { color: #4ade80; }
        .fin-red { color: #f87171; }
        .fin-orange { color: #ff8800; }

        .fin-line {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 0;
            border-bottom: 1px solid #444;
        }

        .fin-line strong {
            white-space: nowrap;
        }

    .fin-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 16px;
}

        .fin-grid > div {
            min-width: 0;
        }

        .fin-grid input,
        .fin-grid select,
        #finPayrollForm input {
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
        }

        .fin-grid button {
            margin: 0;
            font-size: 13px;
        }

        .fin-operation {
            padding: 14px 0;
            border-bottom: 1px solid #444;
        }

        .fin-operation:last-child {
            border-bottom: none;
        }

        .fin-bar {
            height: 6px;
            border-radius: 8px;
            background: #444;
            overflow: hidden;
            margin: 5px 0 12px;
        }

        .fin-bar div {
            height: 100%;
            background: #ff8800;
        }

        #finance summary {
            cursor: pointer;
            font-weight: bold;
            padding: 6px 0;
        }

        #finPayrollForm,
        .crew-card {
            background: #242424;
            border: 1px solid #444;
            border-radius: 12px;
            padding: 12px;
            margin: 12px 0;
        }

        #payrollError:empty {
            display: none;
        }

        .crew-name {
            font-size: 18px;
            font-weight: bold;
            overflow-wrap: anywhere;
        }

        .crew-days {
            display: grid;
            grid-template-columns:
                repeat(7, minmax(0, 1fr));
            gap: 5px;
            margin: 14px 0;
        }

        .crew-day {
            min-width: 0;
            width: 100%;
            padding: 10px 0 !important;
            margin: 0 !important;
            background: #383838 !important;
            color: #fff !important;
            font-size: 12px !important;
            border: none !important;
            border-radius: 8px;
        }

        .crew-day.active {
            background: #ff8800 !important;
        }

        .crew-day.paid {
            background: #16a34a !important;
            opacity: 1 !important;
        }

        .crew-day:disabled:not(.paid) {
            opacity: .4;
        }

        .crew-total {
            font-size: 22px;
            color: #ff8800;
            font-weight: bold;
        }

        .crew-pay {
            width: 100%;
            background: #16a34a !important;
            color: #fff !important;
            border: none !important;
        }

        .crew-pay:disabled {
            background: #444 !important;
            color: #aaa !important;
            opacity: 1;
        }

        .crew-compact { padding: 12px; margin: 10px 0; }
        .crew-compact-header, .crew-compact-footer {
            display: flex; justify-content: space-between; align-items: center; gap: 8px;
        }
        .crew-compact-header > div { min-width: 0; }
        .crew-compact-total { color: #ff8800; font-size: 18px; text-align: right; overflow-wrap: anywhere; }
        .crew-compact-footer { font-size: 12px; color: #aaa; }
        .crew-compact .crew-days { margin: 10px 0; }
        .crew-cell { min-width: 0; text-align: center; }
        .crew-cell .fin-caption { margin-bottom: 5px; }
        .crew-compact .crew-day { height: 36px; min-height: 36px; padding: 0 !important; font-size: 16px !important; }
        .crew-compact .crew-day.active:not(.paid) { color: #151515 !important; }
        .crew-compact .crew-settings { margin-top: 8px; font-size: 13px; }
        .crew-compact .crew-settings .crew-pay { margin-top: 12px; }

        .crew-period {
            text-align: center;
            margin: 14px 0;
            font-weight: bold;
        }

        .crew-settings {
            margin-top: 12px;
        }

        .crew-settings button {
            font-size: 12px;
        }

        nav {
            display: grid !important;
            grid-template-columns:
                repeat(6, minmax(0, 1fr));
        }

        nav button {
            min-width: 0;
            font-size: 10px !important;
            padding-left: 2px !important;
            padding-right: 2px !important;
        }
    `;

  document.head.appendChild(style);

  // ==================================
  // ЭКРАН ФИНАНСОВ
  // ==================================

  const screen = element("section", "screen");

  screen.id = "finance";
  screen.hidden = true;

  screen.innerHTML = `

        <h2>Финансы</h2>

        <label>Объект</label>
        <select id="finProject"></select>

        <p id="finEmpty" class="fin-caption" hidden>
            Сначала создайте и сохраните смету.
        </p>

        <div id="finContent" hidden>

            <div class="fin-card">

                <div class="fin-caption">
                    Остаток денежных средств
                </div>

                <div id="finBalance" class="fin-big">
                    0 ₽
                </div>

                <div class="fin-line">
                    <span>Получено</span>
                    <strong id="finIncome">0 ₽</strong>
                </div>

                <div class="fin-line">
                    <span>Потрачено</span>
                    <strong id="finSpent">0 ₽</strong>
                </div>

            </div>

            <div class="fin-grid">

                <button id="finAddIncome">
                    ＋ Поступление
                </button>

                <button id="finAddExpense" class="secondary">
                    − Расход
                </button>

            </div>

            <div id="finForm" class="fin-card" hidden>

                <h3 id="finFormTitle"></h3>

                <label>Дата операции</label>
                <input id="finDate" type="date">

                <div id="finIncomeFields">

                    <label>Вид поступления</label>

                    <select id="finType">
                        <option>Аванс</option>
                        <option>На материалы</option>
                        <option>Промежуточная оплата</option>
                        <option>Окончательная оплата</option>
                        <option>Другое</option>
                    </select>

                    <label>Сумма, ₽</label>
                    <input id="finAmount" type="number"
                        min="0.01" step="0.01">

                </div>

                <div id="finExpenseFields">

                    <label>Статья расходов</label>
                    <select id="finCategory"></select>

                    <input id="finCustomCategory"
                        placeholder="Название статьи" hidden>

                    <label>Наименование</label>
                    <input id="finName"
                        placeholder="Материал или услуга">

                    <div class="fin-grid">

                        <div>
                            <label>Количество</label>
                            <input id="finQty" type="number"
                                min="0.001" step="any">
                        </div>

                        <div>
                            <label>Ед. измерения</label>

                            <select id="finUnit">
                                ${[
                                  "шт.",
                                  "м²",
                                  "м³",
                                  "м",
                                  "кг",
                                  "л",
                                  "мешок",
                                  "упак.",
                                  "час",
                                  "день",
                                  "смена",
                                  "рейс",
                                  "услуга",
                                  "комплект",
                                ]
                                  .map((unit) => `<option>${unit}</option>`)
                                  .join("")}
                            </select>
                        </div>

                    </div>

                    <label>Цена за единицу, ₽</label>
                    <input id="finPrice" type="number"
                        min="0" step="any">

                    <div class="fin-line">
                        <span>Итого</span>
                        <strong id="finPreview"
                            class="fin-orange">0 ₽</strong>
                    </div>

                </div>

                <label>Комментарий</label>
                <input id="finComment"
                    placeholder="Необязательно">

                <div class="fin-grid">
                    <button id="finSave">Сохранить</button>
                    <button id="finCancel" class="secondary">
                        Отмена
                    </button>
                </div>

            </div>

            <div class="fin-card">
                <h3>Расходы по статьям</h3>
                <div id="finBreakdown"></div>
            </div>

            <details class="fin-card" open>
                <summary>Все операции</summary>
                <div id="finOperations"></div>
            </details>

            <details class="fin-card">

                <summary>Недельный расчёт</summary>

                <div class="fin-grid">
                    <button id="finPrevWeek" class="secondary">
                        ← Назад
                    </button>

                    <button id="finNextWeek" class="secondary">
                        Вперёд →
                    </button>
                </div>

                <p id="finWeekPeriod"></p>
                <div id="finWeekResult"></div>

                <button id="finCloseWeek">
                    Закрыть неделю
                </button>

                <details>
                    <summary>История недель</summary>
                    <div id="finReports"></div>
                </details>

            </details>

            <details class="fin-card">

                <summary>Расчёт с рабочими</summary>

                <div id="finWorkers"></div>
                <div id="finPayrollForm" hidden></div>

                <button id="finPayWorker">
                    ＋ Добавить рабочего
                </button>

            </details>

            <details class="fin-card">
                <summary>Себестоимость и прибыль</summary>
                <div id="finProfit"></div>
            </details>

            <button id="finOpenEstimate" class="secondary">
                Открыть смету объекта
            </button>

        </div>
    `;

  document.querySelector("main").appendChild(screen);

  // ==================================
  // НАВИГАЦИЯ
  // ==================================

  const nav = document.querySelector("nav");

  const navButton = button("Финансы", () => showScreen("finance"));

  navButton.dataset.tab = "finance";
  navButton.innerHTML = '<b><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="display:block;margin:auto"><path d="M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2M3 8h17"/><rect x="14" y="10" width="8" height="6" rx="2"/><path d="M17 13h.01"/></svg></b>Финансы';

  nav.insertBefore(navButton, nav.querySelector('[data-tab="calc"]'));

  const editorFinanceButton = button(
      "Финансы объекта",
      () => {
        if (!currentId || dirty) {
          window.spAlert("Сначала сохраните смету, затем откройте финансы объекта.", { title: "Смета не сохранена", confirmText: "Понятно" });
          return;
        }

        selectedId = currentId;
        crewWeek = monday();
        week = monday();

        showScreen("finance");
      },
      "secondary"
  );
  const editorPdfButton = $("editor").querySelector('button[onclick="printClient()"]');
  if (editorPdfButton) {
    const actions = document.createElement("div");
    actions.className = "editor-bottom-actions";
    editorPdfButton.before(actions);
    actions.append(editorPdfButton, editorFinanceButton);
  } else {
    totalsUI.append(editorFinanceButton);
  }


  // ==================================
  // ФОРМЫ ПОСТУПЛЕНИЙ И РАСХОДОВ
  // ==================================

  function setSelect(id, value) {
    const select = $(id);

    if (![...select.options].some((option) => option.value === value)) {
      select.add(new Option(value, value));
    }

    select.value = value;
  }

  let operationConfirmPending = false;
  async function confirmCloseOperation() {
    if (operationConfirmPending) return false;
    const source = operation;
    operationConfirmPending = true;
    try {
      const accepted = await window.spConfirm("Введённые данные не сохранены. Закрыть форму?", {
        title: "Незавершённая операция",
        confirmText: "Закрыть форму",
        cancelText: "Продолжить ввод"
      });
      return accepted && operation === source;
    } finally {
      operationConfirmPending = false;
    }
  }

  async function openForm(kind, item = null, group = null) {
    if (operation && !(await confirmCloseOperation())) return;

    closePayrollForm();

    operation = {
      kind,
      item,
      group,
      projectId: selectedId,
    };

    $("finForm").hidden = false;

    $("finFormTitle").textContent =
      kind === "income" ? "Поступление" : "Расход";

    $("finIncomeFields").hidden = kind !== "income";
    $("finExpenseFields").hidden = kind !== "expense";

    const values = {
      finDate: item?.date || localDate(),
      finComment: item?.comment || "",
      finAmount: item?.amount ?? "",
      finName: item?.name || "",
      finQty: item?.quantity ?? 1,
      finPrice: item?.price ?? "",
    };

    Object.entries(values).forEach(([id, value]) => {
      $(id).value = value;
    });

    $("finDate").max = localDate();

    setSelect("finUnit", item?.unit || "шт.");
    setSelect("finType", item?.type || "Аванс");

    const select = $("finCategory");

    select.innerHTML = "";

    const names = new Set([
      ...categories,
      ...getGroups(selectedProject()).map((g) => g.name),
    ]);

    names.forEach((name) => {
      if (name === salaryCategory && group?.name !== salaryCategory) return;

      select.add(new Option(name, name));
    });

    select.add(new Option("Своя статья", "__custom"));
    select.value = group?.name || categories[0];

    $("finCustomCategory").value = "";
    $("finCustomCategory").hidden = true;

    preview();

    $("finForm").scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }

  function preview() {
    $("finPreview").textContent = money(
      round(num($("finQty").value) * num($("finPrice").value)),
    );
  }

  function cancelForm() {
    operation = null;
    $("finForm").hidden = true;
  }

  $("finQty").oninput = preview;
  $("finPrice").oninput = preview;
  $("finCancel").onclick = cancelForm;

  $("finCategory").onchange = () => {
    $("finCustomCategory").hidden = $("finCategory").value !== "__custom";
  };

  $("finAddIncome").onclick = () => openForm("income");
  $("finAddExpense").onclick = () => openForm("expense");

  $("finSave").onclick = () => {
    if (!operation) return;

    const source = selectedProject();

    if (!source || operation.projectId !== source.id) {
      window.spAlert("Объект изменился.");
      return;
    }

    const data = clone(source);

    data.payments = getPayments(data);
    data.expenseGroups = getGroups(data);

    const date = $("finDate").value;
    const comment = $("finComment").value.trim();
    const id = operation.item?.id || uid();

    if (!date || date > localDate()) {
      window.spAlert("Укажите дату фактической оплаты.");
      return;
    }

    if (operation.kind === "income") {
      const value = round(num($("finAmount").value));

      if (!Number.isFinite(value) || value <= 0) {
        window.spAlert("Введите сумму поступления.");
        return;
      }

      data.payments = data.payments.filter((item) => item.id !== id);

      data.payments.push({
        id,
        date,
        comment,
        amount: value,
        type: $("finType").value,
      });
    } else {
      const name = $("finName").value.trim();

      const category =
        $("finCategory").value === "__custom"
          ? $("finCustomCategory").value.trim()
          : $("finCategory").value;

      const quantity = num($("finQty").value);
      const price = num($("finPrice").value);
      const value = round(quantity * price);

      if (
        category.toLowerCase() === salaryCategory.toLowerCase() &&
        operation.group?.name !== salaryCategory
      ) {
        window.spAlert("Используйте раздел «Расчёт с рабочими».");
        return;
      }

      if (
        !name ||
        !category ||
        quantity <= 0 ||
        price <= 0 ||
        !Number.isFinite(value) ||
        value <= 0
      ) {
        window.spAlert("Заполните название, количество и цену.");
        return;
      }

      data.expenseGroups.forEach((group) => {
        group.items = group.items.filter((item) => item.id !== id);
      });

      findGroup(data, category).items.push({
        id,
        name,
        date,
        comment,
        quantity,
        price,
        amount: value,
        unit: $("finUnit").value,
      });
    }

    const previous = operation;

    $("finSave").disabled = true;
    operation = null;

    try {
      if (!persist(data)) {
        operation = previous;
        return;
      }

      cancelForm();
      renderFinance();

      notify("Операция сохранена.");
    } finally {
      $("finSave").disabled = false;
    }
  };

  // ==================================
  // ИСТОРИЯ ОПЕРАЦИЙ
  // ==================================

  function allOperations(data) {
    const list = getPayments(data).map((item) => ({
      kind: "income",
      item,
      name: item.type || "Поступление",
      date: item.date || "",
      value: num(item.amount),
    }));

    getGroups(data).forEach((group) => {
      group.items.forEach((item) => {
        list.push({
          kind: "expense",
          group,
          item,
          name: item.name,
          date: item.date || "",
          value: amount(item),
        });
      });
    });

    return list.sort((a, b) => b.date.localeCompare(a.date));
  }

  function renderOperations(data) {
    const box = $("finOperations");
    const items = allOperations(data);

    box.innerHTML = "";

    if (!items.length) {
      box.textContent = "Операций пока нет.";
      return;
    }

    items.forEach((entry) => {
      const income = entry.kind === "income";

      const row = element(
        "div",
        "fin-operation",
        `
                ${line(
                  entry.name,
                  income ? entry.value : -entry.value,
                  income ? "fin-green" : "fin-red",
                )}

                <p class="fin-caption">
                    ${esc(displayDate(entry.date))}
                    ${entry.group ? " · " + esc(entry.group.name) : ""}
                </p>

                <p class="fin-caption">
                    ${esc(entry.item.comment || "")}
                </p>
            `,
      );

      const actions = element("div", "fin-grid");

      actions.append(
        button(
          "Изменить",
          () => {
            if (entry.item.payrollId) {
              window.spAlert("Удалите ошибочную выплату " + "и зарегистрируйте её заново.");
              return;
            }

            openForm(entry.kind, entry.item, entry.group);
          },
          "secondary",
        ),

        button(
          "Удалить",
          async () => {
            if (!canOperate()) return;
            if (!(await window.spConfirm("Удалить операцию на сумму " + money(entry.value) + "?", {
              title: "Удаление операции", confirmText: "Удалить", danger: true
            }))) return;
            if (selectedProject() !== data) return;

            changeProject((next) => {
              if (next.id !== data.id) return false;

              if (income) {
                next.payments = next.payments.filter(
                  (item) => item.id !== entry.item.id,
                );
              } else {
                next.expenseGroups.forEach((group) => {
                  group.items = group.items.filter(
                    (item) => item.id !== entry.item.id,
                  );
                });
              }
            }, "Операция удалена.");
          },
          "danger",
        ),
      );

      row.appendChild(actions);
      box.appendChild(row);
    });
  }

  // ==================================
  // НЕДЕЛЬНЫЙ ФИНАНСОВЫЙ ОТЧЁТ
  // ==================================

  function weekReport(data, start) {
    const end = shiftDate(start, 6);

    let opening = 0;
    let income = 0;
    let spent = 0;

    const breakdown = new Map();

    allOperations(data).forEach((entry) => {
      const incoming = entry.kind === "income";

      if (!entry.date || entry.date < start) {
        opening += incoming ? entry.value : -entry.value;
      } else if (entry.date <= end) {
        if (incoming) {
          income += entry.value;
        } else {
          spent += entry.value;

          const name = entry.group.name;

          breakdown.set(name, round((breakdown.get(name) || 0) + entry.value));
        }
      }
    });

    return {
      start,
      end,
      opening: round(opening),
      income: round(income),
      spent: round(spent),
      available: round(opening + income),
      balance: round(opening + income - spent),

      breakdown: [...breakdown]
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  }

  function reportChanged(saved, actual) {
    return (
      ["opening", "income", "spent", "balance"].some(
        (key) => saved[key] !== actual[key],
      ) ||
      JSON.stringify(
        [...(saved.breakdown || [])].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      ) !== JSON.stringify(actual.breakdown)
    );
  }

  function renderWeek(data) {
    if (!data) return;

    const report = weekReport(data, week);

    $("finWeekPeriod").textContent = period(week);

    $("finWeekResult").innerHTML =
      line("Остаток прошлой недели", report.opening) +
      line("Получено", report.income, "fin-green") +
      line("Доступно", report.available) +
      report.breakdown
        .map((item) => line(item.name, -item.amount, "fin-red"))
        .join("") +
      line("Всего расходов", report.spent) +
      `
                <p class="fin-caption">
                    Остаток на конец недели
                </p>

                <div class="fin-big ${
                  report.balance < 0 ? "fin-red" : "fin-green"
                }">
                    ${money(report.balance)}
                </div>
            `;

    const saved = (data.weeklyReports || []).find(
      (item) => item.start === week,
    );

    const changed = saved && reportChanged(saved, report);

    $("finCloseWeek").textContent = saved
      ? changed
        ? "Обновить отчёт"
        : "Неделя закрыта"
      : "Закрыть неделю";

    $("finCloseWeek").disabled = Boolean(saved && !changed);

    const history = $("finReports");

    history.innerHTML = "";

    [...(data.weeklyReports || [])]
      .sort((a, b) => b.start.localeCompare(a.start))
      .forEach((item) => {
        const changed = reportChanged(item, weekReport(data, item.start));

        history.appendChild(
          button(
            displayDate(item.start) +
              " — " +
              money(item.balance) +
              (changed ? " · Пересчитать" : ""),

            () => {
              week = item.start;
              renderWeek(selectedProject());
            },

            "secondary",
          ),
        );
      });

    if (!history.children.length) {
      history.textContent = "Закрытых недель пока нет.";
    }
  }

  $("finPrevWeek").onclick = () => {
    week = shiftDate(week, -7);
    renderWeek(selectedProject());
  };

  $("finNextWeek").onclick = () => {
    week = shiftDate(week, 7);
    renderWeek(selectedProject());
  };

  $("finCloseWeek").onclick = () => {
    if (shiftDate(week, 6) >= localDate()) {
      window.spAlert("Неделя ещё не закончилась.");
      return;
    }

    changeProject((data) => {
      data.weeklyReports = (data.weeklyReports || []).filter(
        (item) => item.start !== week,
      );

      data.weeklyReports.push({
        ...weekReport(data, week),
        closedAt: new Date().toISOString(),
      });
    }, "Недельный отчёт сохранён.");
  };

  // ==================================
  // СОСТАВ БРИГАДЫ
  // ==================================

  const payrollForm = $("finPayrollForm");

  function closePayrollForm() {
    payrollForm.hidden = true;
    payrollForm.innerHTML = "";
    $("finPayWorker").hidden = false;
  }

  function openWorkerForm(worker = null) {
    if (!canOperate()) return;

    const source = selectedProject();

    if (!source) return;

    payrollForm.innerHTML = `
            <h3>
                ${worker ? "Изменить рабочего" : "Новый рабочий"}
            </h3>

            <label>Имя рабочего</label>

            <input id="crewName"
                placeholder="Имя"
                autocomplete="off">

            <label>Ставка за смену, ₽</label>

            <input id="crewRate"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="4000">

            ${
              worker
                ? `
                <p class="fin-caption">
                    Новая ставка применяется к новым сменам.
                    Старые начисления не изменяются.
                </p>
            `
                : ""
            }

            <p id="payrollError" class="fin-red"></p>

            <div class="fin-grid">
                <button id="crewCancel" class="secondary">
                    Отмена
                </button>

                <button id="crewSave">
                    ${worker ? "Сохранить" : "Добавить"}
                </button>
            </div>
        `;

    $("crewName").value = worker?.name || "";
    $("crewRate").value = worker?.rate || "";

    payrollForm.hidden = false;
    $("finPayWorker").hidden = true;

    $("crewCancel").onclick = closePayrollForm;

    $("crewSave").onclick = () => {
      const name = $("crewName").value.trim();
      const rate = round(Number($("crewRate").value));

      if (
        !name ||
        !Number.isFinite(rate) ||
        rate <= 0 ||
        !Number.isFinite(rate * 7)
      ) {
        $("payrollError").textContent = "Укажите имя и ставку.";

        return;
      }

      const current = selectedProject();

      if (!current || current.id !== source.id) return;

      changeProject(
        (data) => {
          if (worker) {
            const item = data.crew.find((w) => w.id === worker.id);

            if (!item) return false;

            item.name = name;
            item.rate = rate;
          } else {
            data.crew.push({
              id: uid(),
              name,
              rate,
              start: crewWeek,
              active: true,
            });
          }
        },
        worker ? "Изменения сохранены." : "Рабочий добавлен.",
        true,
      );
    };

    payrollForm.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });

    $("crewName").focus();
  }

  $("finPayWorker").onclick = () => openWorkerForm();

  async function archiveWorker(id) {
    if (!canOperate()) return;
    const source = selectedProject();
    if (!(await window.spConfirm("Убрать рабочего из бригады? Все начисления и выплаты сохранятся.", {
      title: "Архивация рабочего", confirmText: "Убрать", danger: true
    }))) return;
    if (selectedProject() !== source) return;

    changeProject(
      (data) => {
        const worker = data.crew.find((w) => w.id === id);

        if (!worker) return false;

        worker.active = false;
        worker.end = localDate();
      },
      "Рабочий исключён из бригады.",
      true,
    );
  }

  // ==================================
  // СМЕНЫ И НАЧИСЛЕНИЯ
  // ==================================

  function weekRows(data, start = crewWeek) {
    return (data.payroll || []).filter((row) => row.weekStart === start);
  }

  function dayRates(row) {
    if (Array.isArray(row.dayRates)) {
      return [...row.dayRates];
    }

    return dayNames.map((_, index) => (row.days?.[index] ? num(row.rate) : 0));
  }

  function lockedDays(row, paid) {
    const rates = dayRates(row);
    const locked = Array(7).fill(false);

    let remaining = paid.get(row.id) || 0;

    for (let i = 0; i < 7; i++) {
      if (rates[i] <= 0) continue;
      if (remaining <= 0) break;

      locked[i] = true;
      remaining = round(remaining - rates[i]);
    }

    return locked;
  }

  function toggleDay(workerId, start, day, projectId) {
    if (shiftDate(start, day) > localDate()) return;

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const saved = changeProject(
      (data) => {
        if (data.id !== projectId) return false;

        const worker = data.crew.find((item) => item.id === workerId);

        if (!worker || worker.start > start) return false;

        let row = data.payroll.find(
          (item) => item.crewId === workerId && item.weekStart === start,
        );

        if (!row) {
          row = {
            id: uid(),
            crewId: workerId,
            weekStart: start,
            date: start,
            name: worker.name,
            rate: worker.rate,
            days: Array(7).fill(false),
            dayRates: Array(7).fill(0),
            shifts: 0,
            total: 0,
          };

          data.payroll.push(row);
        }

        const rates = dayRates(row);
        const locked = lockedDays(row, paidIndex(data));

        if (locked[day]) return false;

        if (
          worker.active === false &&
          !rates[day] &&
          shiftDate(start, day) > worker.end
        )
          return false;

        rates[day] = rates[day] > 0 ? 0 : worker.rate;

        row.dayRates = rates;
        row.days = rates.map((rate) => rate > 0);
        row.shifts = row.days.filter(Boolean).length;
        row.total = sum(rates, (rate) => rate);
      },
      "",
      true,
    );
    if (saved) {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
    }
  }

  // ==================================
  // ВЫПЛАТА ЗАРПЛАТЫ
  // ==================================

  let crewPaymentPending = false;

  async function payCrew(ids, projectId) {
    if (crewPaymentPending || !canOperate()) return;
    const source = selectedProject();
    if (!source || source.id !== projectId) return;
    const unique = new Set(ids);
    const paid = paidIndex(source);
    const rows = (source.payroll || [])
      .filter((row) => unique.has(row.id))
      .map((row) => ({
        id: row.id,
        name: row.name,
        value: workerDebt(row, paid),
      }))
      .filter((row) => Number.isFinite(row.value) && row.value > 0);
    if (!rows.length) return;
    const message = [
      "Объект: " + source.project,
      "",
      ...rows.map((row) => row.name + " — " + money(row.value)),
      "",
      "ИТОГО: " + money(sum(rows, (row) => row.value)),
      "Подтвердите, что зарплата выплачена.",
    ].join("\n");
    crewPaymentPending = true;
    try {
      if (typeof window.spConfirm !== "function") {
        notify("Подключите modal.js для подтверждения выплаты.");
        return;
      }
      if (
        !(await window.spConfirm(message, {
          title: "Выплата зарплаты",
          confirmText: "Подтвердить выплату",
        }))
      )
        return;
      changeProject((data) => {
        if (data.id !== projectId) return false;
        const currentPaid = paidIndex(data);
        const currentRows = data.payroll
          .filter((row) => unique.has(row.id))
          .map((row) => ({ row, value: workerDebt(row, currentPaid) }))
          .filter((item) => item.value > 0);
        if (
          currentRows.length !== rows.length ||
          !currentRows.every((item) =>
            rows.some(
              (prev) => prev.id === item.row.id && prev.value === item.value,
            ),
          )
        ) {
          notify("Начисления изменились. Проверьте сумму выплаты.");
          return false;
        }
        const group = findGroup(data, salaryCategory);
        currentRows.forEach(({ row, value }) => {
          group.items.push({
            id: uid(),
            payrollId: row.id,
            name: row.name,
            date: localDate(),
            quantity: 1,
            unit: "услуга",
            price: value,
            amount: value,
            comment: row.weekStart
              ? "Зарплата за неделю " + period(row.weekStart)
              : "Выплата зарплаты",
          });
        });
        return true;
      }, "Выплата сохранена.");
    } finally {
      crewPaymentPending = false;
    }
  }

  // ==================================
  // КАРТОЧКА РАБОЧЕГО
  // ==================================

  function workerCard(data, worker, row, state) {
    const rates = row ? dayRates(row) : Array(7).fill(0);
    const locked = row ? lockedDays(row, state.paid) : Array(7).fill(false);
    const total = row?.total || 0;
    const paid = row ? state.paid.get(row.id) || 0 : 0;
    const debt = round(Math.max(0, total - paid));
    const shifts = rates.filter((rate) => rate > 0).length;
    const card = element(
      "div",
      "crew-card crew-compact",
      `
            <div class="crew-compact-header">
                <div><strong class="crew-name">${esc(worker.name)}</strong>
                <div class="fin-caption">${money(worker.rate)} / смена</div></div>
                <strong class="crew-compact-total">${money(total)}</strong>
            </div>
        `,
    );
    const days = element("div", "crew-days");
    const start = crewWeek;
    const today = localDate();
    dayNames.forEach((name, index) => {
      const marked = rates[index] > 0;
      const date = shiftDate(start, index);
      const disabled =
        locked[index] ||
        date > today ||
        (worker.active === false && !marked && date > worker.end);
      const cell = element("div", "crew-cell");
      const caption = element("div", "fin-caption");
      caption.textContent = name;
      const node = button(
        marked ? "✓" : "–",
        () => toggleDay(worker.id, start, index, data.id),
        "crew-day" + (marked ? " active" : "") + (locked[index] ? " paid" : ""),
        disabled,
      );
      node.title =
        displayDate(date) + (marked ? " · " + money(rates[index]) : "");
      node.setAttribute("aria-pressed", String(marked));
      node.setAttribute("aria-label", name + ", " + displayDate(date));
      cell.append(caption, node);
      days.appendChild(cell);
    });
    card.appendChild(days);
    const status =
      total <= 0
        ? "Нет смен"
        : debt <= 0
          ? "✓ Оплачено"
          : paid > 0
            ? "Частично оплачено"
            : "Не оплачено";
    card.appendChild(
      element(
        "div",
        "crew-compact-footer",
        `
            <span>Смен: ${shifts}</span><span class="${total > 0 && debt <= 0 ? "fin-green" : ""}">${status}</span>
        `,
      ),
    );
    const settings = element(
      "details",
      "crew-settings",
      "<summary>Настройки рабочего</summary>",
    );
    if (row && total > 0) {
      settings.appendChild(
        element(
          "div",
          "",
          line("Начислено", total) +
            line("Выплачено", paid, "fin-green") +
            line("К выплате", debt, "fin-orange"),
        ),
      );
    }
    if (row && debt > 0) {
      settings.appendChild(
        button(
          "Выплатить " + money(debt),
          () => payCrew([row.id], data.id),
          "crew-pay",
        ),
      );
    }
    if (worker.active !== false) {
      const actions = element("div", "fin-grid");
      actions.append(
        button("Изменить ставку", () => openWorkerForm(worker), "secondary"),
        button("Убрать", () => archiveWorker(worker.id), "danger"),
      );
      settings.appendChild(actions);
    } else {
      settings.appendChild(
        element("p", "fin-caption", "Рабочий исключён из бригады"),
      );
    }
    card.appendChild(settings);
    return card;
  }

  // ==================================
  // СТАРЫЕ НАЧИСЛЕНИЯ
  // ==================================

  function renderLegacyWorkers(data, state, box) {
    const accruals = (data.payroll || []).filter((row) => !row.weekStart);

    const oldPayments = getGroups(data)
      .filter((group) => group.name === salaryCategory)
      .flatMap((group) => group.items)
      .filter((item) => !item.payrollId);

    if (!accruals.length && !oldPayments.length) return;

    const history = element(
      "details",
      "crew-card",
      `
            <summary>Прежние начисления и выплаты</summary>
        `,
    );

    history.appendChild(
      element(
        "div",
        "",

        line(
          "Начислено",
          sum(accruals, (row) => num(row.total)),
        ) +
          line(
            "Задолженность",
            sum(accruals, (row) => workerDebt(row, state.paid)),
            "fin-orange",
          ),
      ),
    );

    accruals.forEach((row) => {
      const debt = workerDebt(row, state.paid);

      const card = element(
        "div",
        "crew-card",
        `
                <h3>${esc(row.name)}</h3>

                <p class="fin-caption">
                    ${esc(displayDate(row.date))}
                </p>

                ${textLine("Смен", row.shifts)}
                ${line("Ставка", row.rate)}
                ${line("Начислено", row.total)}

                ${line("Выплачено", state.paid.get(row.id) || 0, "fin-green")}

                ${line("Осталось выплатить", debt)}
            `,
      );

      card.appendChild(
        button(
          debt > 0 ? "Выплатить " + money(debt) : "✓ Оплачено",

          () => payCrew([row.id], data.id),

          "crew-pay",
          debt <= 0,
        ),
      );

      history.appendChild(card);
    });

    if (oldPayments.length) {
      history.appendChild(
        element(
          "div",
          "",

          oldPayments.map((item) => line(item.name, amount(item))).join("") +
            line("Всего ранее выплачено", sum(oldPayments, amount)),
        ),
      );
    }

    box.appendChild(history);
  }

  // ==================================
  // НЕДЕЛЬНЫЙ ТАБЕЛЬ
  // ==================================

  function renderWorkers(data, state = financialState(data)) {
    const box = $("finWorkers");

    box.innerHTML = "<h3>Табель бригады</h3>";

    const navigation = element("div", "fin-grid");

    function moveWeek(days) {
      closePayrollForm();

      crewWeek = shiftDate(crewWeek, days);

      renderWorkers(selectedProject());
    }

    navigation.append(
      button("← Неделя", () => moveWeek(-7), "secondary"),

      button("Неделя →", () => moveWeek(7), "secondary", crewWeek >= monday()),
    );

    box.appendChild(navigation);

    box.appendChild(element("div", "crew-period", period(crewWeek)));

    box.appendChild(
      element("p", "fin-caption", "Оранжевый — начислено · Зелёный — оплачено"),
    );

    const rows = weekRows(data);
    const rowMap = new Map(rows.map((row) => [row.crewId, row]));

    const members = (data.crew || []).filter((worker) => {
      if (rowMap.has(worker.id)) return true;

      if (worker.start > crewWeek) return false;

      return worker.active !== false || worker.end >= crewWeek;
    });

    members.forEach((worker) => {
      box.appendChild(workerCard(data, worker, rowMap.get(worker.id), state));
    });

    if (!members.length) {
      box.appendChild(
        element("p", "fin-caption", "Добавьте рабочих в бригаду."),
      );
    }

    const total = sum(rows, (row) => num(row.total));

    const paid = sum(rows, (row) => state.paid.get(row.id) || 0);

    const debt = sum(rows, (row) => workerDebt(row, state.paid));

    const shifts = sum(rows, (row) => num(row.shifts));

    const totals = element(
      "div",
      "crew-card",
      `
            <h3>Итого за неделю</h3>

            ${textLine("Рабочих", members.length)}
            ${textLine("Всего смен", shifts)}
            ${line("Начислено", total)}
            ${line("Выплачено", paid, "fin-green")}

            <p class="fin-caption">К выплате</p>

            <div class="fin-big fin-orange">
                ${money(debt)}
            </div>
        `,
    );

    totals.appendChild(
      button(
        debt > 0
          ? "Выплатить всей бригаде"
          : paid > 0
            ? "✓ Бригада оплачена"
            : "Нет задолженности",

        () =>
          payCrew(
            rows.map((row) => row.id),
            data.id,
          ),

        "crew-pay",
        debt <= 0,
      ),
    );

    box.appendChild(totals);

    // ОБЩИЙ ДОЛГ ПО ОБЪЕКТУ

    const otherDebt = round(Math.max(0, state.debt - debt));

    const debts = element(
      "div",
      "crew-card",
      `
            <h3>Общая задолженность</h3>

            ${line("Выбранная неделя", debt)}
            ${line("Другие недели и начисления", otherDebt)}

            <div class="fin-big fin-orange">
                ${money(state.debt)}
            </div>
        `,
    );

    if (otherDebt > 0) {
      const history = element(
        "details",
        "",
        "<summary>Неоплаченные начисления</summary>",
      );

      (data.payroll || [])
        .filter((row) => row.weekStart !== crewWeek)
        .forEach((row) => {
          const value = workerDebt(row, state.paid);

          if (value <= 0) return;

          const card = element(
            "div",
            "crew-card",
            `
                        <strong>${esc(row.name)}</strong>

                        <p class="fin-caption">
                            ${
                              row.weekStart
                                ? period(row.weekStart)
                                : displayDate(row.date)
                            }
                        </p>

                        ${line("К выплате", value, "fin-orange")}
                    `,
          );

          card.appendChild(
            button(
              "Выплатить " + money(value),
              () => payCrew([row.id], data.id),
              "crew-pay",
            ),
          );

          history.appendChild(card);
        });

      debts.appendChild(history);
    }

    if (otherDebt > 0) {
      box.appendChild(debts);
    }

    renderLegacyWorkers(data, state, box);
  }

  // ==================================
  // СЕБЕСТОИМОСТЬ И ПРИБЫЛЬ
  // ==================================

  function renderProfit(state) {
    $("finProfit").innerHTML =
      line("Стоимость заказа", state.revenue) +
      line("Оплаченные расходы", state.spent) +
      line("Задолженность рабочим", state.debt, "fin-orange") +
      line("Себестоимость на сегодня", state.cost) +
      line(
        "Расчётная прибыль",
        state.profit,
        state.profit < 0 ? "fin-red" : "fin-green",
      ) +
      line("Осталось получить", Math.max(0, state.revenue - state.income)) +
      (state.income > state.revenue
        ? line("Переплата заказчика", state.income - state.revenue)
        : "") +
      `
                <p class="fin-caption">

                    Маржа: ${
                      state.revenue > 0
                        ? ((state.profit / state.revenue) * 100).toFixed(1) +
                          "%"
                        : "—"
                    }

                </p>
            `;
  }

  // ==================================
  // ГЛАВНЫЙ ЭКРАН ФИНАНСОВ
  // ==================================

  function renderFinance() {
    closePayrollForm();

    const select = $("finProject");

    if (!estimates.some((item) => item.id === selectedId)) {
      selectedId = estimates.some((item) => item.id === currentId)
        ? currentId
        : estimates[0]?.id || null;
    }

    select.innerHTML = "";

    estimates.forEach((item) => {
      select.add(new Option(item.project, item.id));
    });

    select.value = selectedId || "";

    const data = selectedProject();

    $("finEmpty").hidden = Boolean(data);
    $("finContent").hidden = !data;

    if (!data) return;

    const state = financialState(data);

    $("finBalance").textContent = money(state.balance);

    $("finBalance").className =
      "fin-big " + (state.balance < 0 ? "fin-red" : "fin-green");

    $("finIncome").textContent = money(state.income);
    $("finSpent").textContent = money(state.spent);

    $("finBreakdown").innerHTML = state.expenseGroups.length
      ? state.expenseGroups
          .map((group) => {
            const value = groupAmount(group);

            const percent = state.spent > 0 ? (value / state.spent) * 100 : 0;

            return (
              line(group.name, value) +
              `
                        <div class="fin-bar">
                            <div style="width:${percent}%"></div>
                        </div>
                    `
            );
          })
          .join("")
      : "Расходов пока нет.";

    renderWorkers(data, state);
    renderProfit(state);
    renderOperations(data);
    renderWeek(data);
  }

  // ==================================
  // ВЫБОР ОБЪЕКТА
  // ==================================

  $("finProject").onchange = async () => {
    if (operation && !(await confirmCloseOperation())) {
      $("finProject").value = selectedId;
      return;
    }

    cancelForm();
    closePayrollForm();

    selectedId = $("finProject").value;

    week = monday();
    crewWeek = monday();

    renderFinance();
  };

  $("finOpenEstimate").onclick = async () => {
    if (operation && !(await confirmCloseOperation())) return;

    cancelForm();
    closePayrollForm();

    openEstimate(selectedId);
  };

  // ==================================
  // ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
  // ==================================

  const baseShowScreen = showScreen;

  showScreen = function (id) {
    if (id !== "finance" && !$("finance").hidden && operation) {
      return confirmCloseOperation().then(accepted => {
        if (!accepted) return;
        cancelForm();
        showScreen(id);
      });
    }

    if (id !== "finance") closePayrollForm();

    baseShowScreen(id);

    if (id === "finance") renderFinance();
  };

  const debtToggle = $("homeDebtToggle");
  const debtList = $("homeDebtList");
  debtToggle.onclick = () => {
    debtList.hidden = !debtList.hidden;
    debtToggle.setAttribute("aria-expanded", String(!debtList.hidden));
    $("home").classList.toggle("home-debt-expanded", !debtList.hidden);
  };

  function homeDebtMoney(value) {
    return new Intl.NumberFormat("ru-RU", {minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2}).format(value) + " ₽";
  }

  function renderHomeDebt(items) {
    $("debt").textContent = homeDebtMoney(round(items.reduce((sum, item) => sum + item.debt, 0)));
    $("homeDebtCount").textContent = items.length ? "К оплате: " + items.length : "Нет задолженности";
    debtList.replaceChildren();
    if (!items.length) {
      debtList.textContent = "Задолженности нет.";
      return;
    }
    items.sort((a, b) => b.debt - a.debt).forEach(({data, debt}) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "home-debt-row";
      const info = document.createElement("span");
      const client = document.createElement("strong");
      client.textContent = data.client || "Заказчик не указан";
      const project = document.createElement("small");
      project.textContent = data.project || "Без названия";
      info.append(client, project);
      const value = document.createElement("strong");
      value.className = "home-debt-value";
      value.textContent = homeDebtMoney(debt);
      row.append(info, value);
      row.onclick = () => {
        if (!estimates.some(item => item.id === data.id)) return;
        selectedId = data.id;
        week = monday();
        crewWeek = monday();
        showScreen("finance");
      };
      debtList.append(row);
    });
  }

  const baseUpdateHome = updateHome;
  updateHome = function () {
    baseUpdateHome();
    const debtItems = [];
    const totals = estimates.reduce((result, data) => {
      const state = financialState(data);
      const debt = Math.max(0, round(state.revenue - state.income));
      if (debt > 0) debtItems.push({data, debt});
      result.income += state.income;
      result.spent += state.spent;
      result.balance += state.balance;
      return result;
    }, { income: 0, spent: 0, balance: 0 });
    $("homeIncome").textContent = money(totals.income);
    $("homeSpent").textContent = money(totals.spent);
    $("homeBalance").textContent = money(totals.balance);
    renderHomeDebt(debtItems);
  };

  syncExpenses();
  updateHome();

  window.addEventListener("load", () => {
    document.title = "СтройПро 1.0";
  });
})();
