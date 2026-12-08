
// СТРОЙПРО 0.4.2
// Профессиональный каталог материалов

const proMaterials = {

    "Сантехника": {
        icon: "🚰",
        sections: {
            "Трубы водоснабжения": [
                ["Труба полипропиленовая Ø", "м",
                    [20, 25, 32, 40, 50, 63]],
                ["Труба металлопластиковая Ø", "м",
                    [16, 20, 26, 32]],
                ["Труба PEX Ø", "м",
                    [16, 20, 25, 32]]
            ],
            "Канализация": [
                ["Труба канализационная Ø", "м",
                    [32, 40, 50, 75, 110, 160]],
                ["Отвод канализационный 45° Ø", "шт.",
                    [32, 40, 50, 110, 160]],
                ["Отвод канализационный 90° Ø", "шт.",
                    [32, 40, 50, 110, 160]],
                ["Тройник канализационный Ø", "шт.",
                    [40, 50, 110, 160]]
            ],
            "Фитинги и соединения": [
                ["Муфта полипропиленовая Ø", "шт.",
                    [20, 25, 32, 40, 50, 63]],
                ["Угол полипропиленовый 90° Ø", "шт.",
                    [20, 25, 32, 40, 50, 63]],
                ["Тройник полипропиленовый Ø", "шт.",
                    [20, 25, 32, 40, 50, 63]],
                ["Заглушка Ø", "шт.",
                    [20, 25, 32, 40, 50]]
            ],
            "Краны и вентили": [
                ["Кран шаровой ", "шт.",
                    ["½″", "¾″", "1″", "1¼″", "1½″"]],
                ["Обратный клапан ", "шт.",
                    ["½″", "¾″", "1″"]],
                ["Фильтр грубой очистки ", "шт.",
                    ["½″", "¾″", "1″"]]
            ],
            "Смесители": [
                ["Смеситель для кухни", "шт."],
                ["Смеситель для ванны", "шт."],
                ["Смеситель для раковины", "шт."],
                ["Смеситель для душа", "шт."],
                ["Душевая система", "компл."]
            ],
            "Санфаянс": [
                ["Унитаз напольный", "шт."],
                ["Унитаз подвесной", "шт."],
                ["Инсталляция", "компл."],
                ["Раковина", "шт."],
                ["Ванна акриловая", "шт."],
                ["Ванна стальная", "шт."],
                ["Душевой поддон", "шт."]
            ],
            "Комплектующие": [
                ["Сифон для раковины", "шт."],
                ["Сифон для ванны", "шт."],
                ["Гибкая подводка ", "шт.",
                    ["30 см", "40 см", "50 см", "60 см", "80 см"]],
                ["ФУМ-лента", "шт."],
                ["Сантехнический лён", "упак."],
                ["Уплотнительная паста", "шт."],
                ["Хомут для трубы Ø", "шт.",
                    [20, 25, 32, 40, 50, 110]]
            ]
        }
    },

    "Электрика": {
        icon: "⚡",
        sections: {
            "Кабели и провода": [
                ["Кабель ВВГнг-LS ", "м",
                    ["3×1,5", "3×2,5", "3×4",
                     "3×6", "3×10", "5×2,5",
                     "5×4", "5×6", "5×10"]],
                ["Провод ПВС ", "м",
                    ["2×0,75", "2×1", "2×1,5",
                     "3×1,5", "3×2,5"]],
                ["Провод ПуГВ ", "м",
                    ["1,5", "2,5", "4", "6", "10", "16"]],
                ["Кабель UTP Cat.5e", "м"],
                ["Кабель UTP Cat.6", "м"],
                ["Кабель телевизионный", "м"]
            ],
            "Розетки и выключатели": [
                ["Розетка одинарная", "шт."],
                ["Розетка двойная", "шт."],
                ["Розетка влагозащищённая", "шт."],
                ["Розетка с USB", "шт."],
                ["Розетка интернет RJ45", "шт."],
                ["Выключатель одноклавишный", "шт."],
                ["Выключатель двухклавишный", "шт."],
                ["Выключатель проходной", "шт."],
                ["Диммер", "шт."],
                ["Рамка на ", "шт.",
                    ["1 пост", "2 поста", "3 поста",
                     "4 поста", "5 постов"]]
            ],
            "Автоматы и УЗО": [
                ["Автомат 1P C", "шт.",
                    [6, 10, 16, 20, 25, 32, 40, 50, 63]],
                ["Автомат 2P C", "шт.",
                    [10, 16, 20, 25, 32, 40, 50, 63]],
                ["Автомат 3P C", "шт.",
                    [16, 20, 25, 32, 40, 50, 63]],
                ["УЗО 30 мА ", "шт.",
                    ["25 А", "40 А", "63 А"]],
                ["Дифавтомат 30 мА ", "шт.",
                    ["10 А", "16 А", "20 А", "25 А", "32 А"]]
            ],
            "Электрощиты": [
                ["Щит встраиваемый ", "шт.",
                    ["8 мод.", "12 мод.", "18 мод.",
                     "24 мод.", "36 мод.", "48 мод.", "54 мод."]],
                ["Щит накладной ", "шт.",
                    ["8 мод.", "12 мод.", "18 мод.",
                     "24 мод.", "36 мод.", "48 мод."]],
                ["DIN-рейка", "шт."],
                ["Шина нулевая", "шт."],
                ["Шина заземления", "шт."]
            ],
            "Освещение": [
                ["Светильник точечный", "шт."],
                ["Светильник потолочный", "шт."],
                ["Светильник настенный", "шт."],
                ["Светодиодная лента", "м"],
                ["Профиль для LED-ленты", "м"],
                ["Блок питания LED ", "шт.",
                    ["30 Вт", "60 Вт", "100 Вт",
                     "150 Вт", "200 Вт"]],
                ["Лампа LED ", "шт.",
                    ["5 Вт", "7 Вт", "9 Вт",
                     "12 Вт", "15 Вт"]]
            ],
            "Гофра и кабель-каналы": [
                ["Гофра ПВХ Ø", "м",
                    [16, 20, 25, 32, 40, 50]],
                ["Клипса для гофры Ø", "шт.",
                    [16, 20, 25, 32, 40, 50]],
                ["Кабель-канал ", "м",
                    ["12×12", "16×16", "20×10",
                     "25×16", "40×25", "60×40"]]
            ],
            "Комплектующие": [
                ["Подрозетник для бетона", "шт."],
                ["Подрозетник для гипсокартона", "шт."],
                ["Распределительная коробка", "шт."],
                ["Клемма соединительная ", "шт.",
                    ["2 контакта", "3 контакта", "5 контактов"]],
                ["Изолента", "шт."],
                ["Кабельная стяжка ", "упак.",
                    ["100 мм", "150 мм", "200 мм", "300 мм"]]
            ]
        }
    },

    "Черновая отделка": {
        icon: "🧱",
        sections: {
            "Штукатурка": [
                ["Штукатурка гипсовая ", "мешок",
                    ["5 кг", "10 кг", "25 кг", "30 кг"]],
                ["Штукатурка цементная ", "мешок",
                    ["25 кг", "30 кг", "40 кг"]],
                ["Маяк штукатурный ", "шт.",
                    ["6 мм", "10 мм"]]
            ],
            "Шпаклёвка": [
                ["Шпаклёвка стартовая ", "мешок",
                    ["5 кг", "20 кг", "25 кг"]],
                ["Шпаклёвка финишная ", "мешок",
                    ["5 кг", "10 кг", "20 кг", "25 кг"]],
                ["Шпаклёвка готовая ", "ведро",
                    ["5 кг", "10 кг", "18 кг"]]
            ],
            "Грунтовка": [
                ["Грунтовка глубокого проникновения ", "канистра",
                    ["5 л", "10 л"]],
                ["Бетоноконтакт ", "ведро",
                    ["5 кг", "10 кг", "20 кг"]]
            ],
            "Цемент и песок": [
                ["Цемент М400 ", "мешок",
                    ["25 кг", "50 кг"]],
                ["Цемент М500 ", "мешок",
                    ["25 кг", "50 кг"]],
                ["Пескобетон М300 ", "мешок",
                    ["25 кг", "40 кг", "50 кг"]],
                ["Песок", "кг"],
                ["Щебень", "кг"],
                ["Керамзит", "мешок"]
            ],
            "Гидроизоляция": [
                ["Гидроизоляция обмазочная ", "ведро",
                    ["5 кг", "10 кг", "20 кг"]],
                ["Гидроизоляционная лента", "м"],
                ["Гидроизоляционная мембрана", "м²"]
            ]
        }
    },

    "Малярные работы": {
        icon: "🎨",
        sections: {
            "Краски": [
                ["Краска интерьерная ", "ведро",
                    ["1 л", "3 л", "5 л", "10 л"]],
                ["Краска моющаяся ", "ведро",
                    ["3 л", "5 л", "10 л"]],
                ["Краска потолочная ", "ведро",
                    ["3 л", "5 л", "10 л"]],
                ["Краска фасадная ", "ведро",
                    ["5 л", "10 л"]]
            ],
            "Обои": [
                ["Обои флизелиновые", "рулон"],
                ["Обои виниловые", "рулон"],
                ["Обои бумажные", "рулон"],
                ["Стеклообои", "рулон"],
                ["Малярный стеклохолст", "м²"],
                ["Клей для обоев", "упак."]
            ],
            "Лаки и эмали": [
                ["Лак акриловый", "л"],
                ["Лак паркетный", "л"],
                ["Эмаль акриловая", "л"],
                ["Эмаль алкидная", "л"],
                ["Колер", "шт."]
            ],
            "Малярные принадлежности": [
                ["Валик малярный ", "шт.",
                    ["100 мм", "150 мм", "180 мм", "250 мм"]],
                ["Кисть малярная ", "шт.",
                    ["25 мм", "50 мм", "75 мм", "100 мм"]],
                ["Ванночка для краски", "шт."],
                ["Малярная сетка", "м²"]
            ]
        }
    },

    "Плиточные работы": {
        icon: "🔲",
        sections: {
            "Плитка и керамогранит": [
                ["Плитка керамическая ", "м²",
                    ["20×20", "20×30", "30×30", "30×60"]],
                ["Керамогранит ", "м²",
                    ["30×30", "40×40", "60×60",
                     "60×120", "80×80", "120×120"]],
                ["Мозаика", "м²"]
            ],
            "Плиточный клей": [
                ["Клей плиточный C1 ", "мешок",
                    ["5 кг", "25 кг"]],
                ["Клей плиточный C2 ", "мешок",
                    ["5 кг", "25 кг"]],
                ["Клей для керамогранита", "мешок"]
            ],
            "Затирка": [
                ["Затирка цементная ", "упак.",
                    ["1 кг", "2 кг", "5 кг"]],
                ["Затирка эпоксидная ", "упак.",
                    ["1 кг", "2 кг", "5 кг"]],
                ["Герметик санитарный", "шт."]
            ],
            "Система выравнивания": [
                ["Крестики для плитки ", "упак.",
                    ["1 мм", "1,5 мм", "2 мм", "3 мм", "4 мм"]],
                ["Зажим СВП ", "упак.",
                    ["1 мм", "1,5 мм", "2 мм"]],
                ["Клинья СВП", "упак."],
                ["Профиль плиточный ", "м",
                    ["8 мм", "10 мм", "12 мм"]]
            ]
        }
    },

    "Полы": {
        icon: "🪵",
        sections: {
            "Напольные покрытия": [
                ["Ламинат ", "м²",
                    ["32 класс", "33 класс", "34 класс"]],
                ["Линолеум", "м²"],
                ["Кварцвинил", "м²"],
                ["Паркетная доска", "м²"],
                ["Ковролин", "м²"]
            ],
            "Подложки": [
                ["Подложка вспененная ", "м²",
                    ["2 мм", "3 мм", "5 мм"]],
                ["Подложка пробковая ", "м²",
                    ["2 мм", "3 мм", "4 мм"]],
                ["Плёнка пароизоляционная", "м²"]
            ],
            "Стяжка и выравнивание": [
                ["Наливной пол ", "мешок",
                    ["20 кг", "25 кг"]],
                ["Демпферная лента", "м"],
                ["Фиброволокно", "кг"],
                ["Сетка армирующая", "м²"]
            ],
            "Плинтусы и пороги": [
                ["Плинтус ПВХ ", "м",
                    ["55 мм", "70 мм", "80 мм", "100 мм"]],
                ["Плинтус МДФ ", "м",
                    ["60 мм", "80 мм", "100 мм"]],
                ["Порог алюминиевый", "шт."],
                ["Угол для плинтуса", "шт."],
                ["Соединитель плинтуса", "шт."]
            ]
        }
    },

    "Гипсокартон": {
        icon: "📐",
        sections: {
            "Листы": [
                ["ГКЛ обычный ", "лист",
                    ["9,5 мм", "12,5 мм"]],
                ["ГКЛ влагостойкий ", "лист",
                    ["9,5 мм", "12,5 мм"]],
                ["ГКЛ огнестойкий 12,5 мм", "лист"],
                ["ГВЛ ", "лист",
                    ["10 мм", "12,5 мм"]]
            ],
            "Профили": [
                ["Профиль ПН ", "м",
                    ["28×27", "50×40", "75×40", "100×40"]],
                ["Профиль ПС ", "м",
                    ["50×50", "75×50", "100×50"]],
                ["Профиль ПП 60×27", "м"],
                ["Уголок перфорированный", "м"]
            ],
            "Подвесы и соединители": [
                ["Подвес прямой", "шт."],
                ["Подвес анкерный", "шт."],
                ["Соединитель Краб", "шт."],
                ["Удлинитель профиля", "шт."],
                ["Лента уплотнительная", "м"],
                ["Серпянка", "м"],
                ["Бумажная армирующая лента", "м"]
            ]
        }
    },

    "Крепёж": {
        icon: "🔩",
        sections: {
            "Саморезы": [
                ["Саморез по металлу ", "шт.",
                    ["3,5×25", "3,5×35", "3,5×45", "3,5×55"]],
                ["Саморез по дереву ", "шт.",
                    ["3,5×25", "4×40", "4×50",
                     "5×60", "5×80", "6×100"]],
                ["Саморез с пресс-шайбой ", "шт.",
                    ["4,2×13", "4,2×16", "4,2×19", "4,2×25"]]
            ],
            "Дюбели": [
                ["Дюбель ", "шт.",
                    ["5×25", "6×30", "6×40",
                     "8×40", "8×60", "10×60", "12×80"]],
                ["Дюбель-гвоздь ", "шт.",
                    ["6×40", "6×60", "6×80", "8×60", "8×80"]]
            ],
            "Анкеры": [
                ["Анкерный болт ", "шт.",
                    ["8×60", "8×80", "10×80",
                     "10×100", "12×100", "12×150"]],
                ["Анкер-клин ", "шт.",
                    ["6×40", "6×60"]],
                ["Химический анкер", "шт."]
            ],
            "Болты и гайки": [
                ["Болт М", "шт.",
                    [4, 5, 6, 8, 10, 12]],
                ["Гайка М", "шт.",
                    [4, 5, 6, 8, 10, 12]],
                ["Шайба М", "шт.",
                    [4, 5, 6, 8, 10, 12]]
            ]
        }
    },

    "Двери и окна": {
        icon: "🚪",
        sections: {
            "Двери": [
                ["Дверное полотно ", "шт.",
                    ["600 мм", "700 мм", "800 мм", "900 мм"]],
                ["Дверная коробка", "компл."],
                ["Наличник", "м"],
                ["Добор ", "шт.",
                    ["100 мм", "150 мм", "200 мм"]]
            ],
            "Фурнитура": [
                ["Дверная ручка", "компл."],
                ["Дверная петля", "шт."],
                ["Дверной замок", "шт."],
                ["Защёлка", "шт."],
                ["Ограничитель двери", "шт."]
            ],
            "Окна": [
                ["Окно ПВХ", "шт."],
                ["Подоконник ", "м",
                    ["150 мм", "200 мм", "250 мм",
                     "300 мм", "400 мм", "500 мм"]],
                ["Отлив оконный", "м"],
                ["Откос оконный", "м"],
                ["Москитная сетка", "шт."]
            ],
            "Монтажные материалы": [
                ["Монтажная пена", "шт."],
                ["Пена зимняя", "шт."],
                ["Очиститель пены", "шт."],
                ["Монтажные клинья", "упак."],
                ["Уплотнительная лента", "м"]
            ]
        }
    },

    "Расходники": {
        icon: "📦",
        sections: {
            "Защитные материалы": [
                ["Плёнка защитная", "м²"],
                ["Картон защитный", "м²"],
                ["Малярная лента ", "шт.",
                    ["19 мм", "25 мм", "38 мм", "50 мм"]],
                ["Мешки для мусора ", "шт.",
                    ["60 л", "120 л", "160 л", "240 л"]]
            ],
            "Абразивы": [
                ["Шлифовальная сетка P", "шт.",
                    [40, 60, 80, 100, 120, 150, 180, 220]],
                ["Наждачная бумага P", "лист",
                    [40, 60, 80, 100, 120, 150, 180, 220]],
                ["Отрезной диск ", "шт.",
                    ["115 мм", "125 мм", "230 мм"]],
                ["Алмазный диск ", "шт.",
                    ["115 мм", "125 мм", "230 мм"]]
            ],
            "Средства защиты": [
                ["Перчатки рабочие", "пара"],
                ["Перчатки нитриловые", "пара"],
                ["Респиратор", "шт."],
                ["Очки защитные", "шт."],
                ["Бахилы", "пара"]
            ],
            "Клеи и герметики": [
                ["Жидкие гвозди", "шт."],
                ["Герметик акриловый", "шт."],
                ["Герметик силиконовый", "шт."],
                ["Клей ПВА", "кг"],
                ["Клей монтажный", "шт."]
            ]
        }
    }
};

// Формирование полного каталога

const proMaterialList = [];

Object.entries(proMaterials).forEach(([group, data]) => {
    Object.entries(data.sections).forEach(([section, rows]) => {
        rows.forEach(([name, unit, variants]) => {

            const names = variants
                ? variants.map(v => name + v)
                : [name];

            names.forEach(fullName => {
                proMaterialList.push({
                    group,
                    section,
                    name: fullName,
                    unit,
                    key: group + "|" + fullName
                });
            });
        });
    });
});

// Избранные материалы

let proFavorites = read(
    "stroypro_material_favorites", []
) || [];

let proGroup = "";
let proSection = "";
let proSearch = "";

const proMaterialWindow = document.createElement("div");

const proMaterialStyle = document.createElement("style");

proMaterialStyle.textContent = `
    .pro-material-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin: 15px 0;
    }

    .pro-material-tile {
        background: #252525 !important;
        color: #ffffff !important;
        border: 1px solid #444;
        border-radius: 14px;
        min-height: 120px;
        padding: 16px 8px;
        text-align: center;
        margin: 0;
    }

    .pro-material-tile span {
        display: block;
        font-size: 32px;
        margin-bottom: 12px;
    }

    .pro-material-tile small {
        display: block;
        color: #aaa;
        margin-top: 8px;
    }

    .pro-material-card {
        background: #252525;
        border: 1px solid #444;
        border-radius: 12px;
        padding: 14px;
        margin-bottom: 10px;
    }

    .pro-material-card h4 {
        margin: 0;
        font-size: 16px;
    }

    .pro-material-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    }

    .pro-material-card .favorite-star {
        width: auto;
        padding: 5px 10px;
        background: transparent;
        color: #ff9800;
        font-size: 25px;
        margin: 0;
    }

    .pro-material-inputs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-top: 10px;
    }

    .pro-material-sum {
        color: #ff9800;
        font-size: 20px;
        font-weight: bold;
        text-align: right;
        margin: 12px 0;
    }

    .pro-material-section {
        background: #252525 !important;
        color: white !important;
        text-align: left;
        border: 1px solid #444;
    }

    .pro-material-card button.item-added {
        background: #238b45 !important;
        color: white !important;
    }

    .catalog-window[hidden],
    #editor [hidden] {
        display: none !important;
    }
`;

document.head.appendChild(proMaterialStyle);

// Интерфейс каталога

proMaterialWindow.innerHTML = `
    <input id="proMaterialSearch"
        placeholder="🔍 Поиск по всем материалам">

    <button id="proMaterialBack" class="secondary">
        ← Назад
    </button>

    <h3 id="proMaterialHeading"></h3>

    <p id="proMaterialCount"></p>

    <div id="proMaterialResults"></div>
`;

function proMaterialElement(id) {
    return proMaterialWindow.querySelector("#" + id);
}

proMaterialElement("proMaterialSearch").oninput = event => {
    proSearch = event.target.value.trim().toLowerCase();
    renderProMaterials();
};

proMaterialElement("proMaterialBack").onclick = () => {
    if (proSearch) {
        proSearch = "";
        proMaterialElement("proMaterialSearch").value = "";
    } else if (proSection) {
        proSection = "";
    } else {
        proGroup = "";
    }

    renderProMaterials();
};

// Проверка наличия материала в текущей смете

function materialAlreadyAdded(item) {
    return Array.from(
        $("materialRows").querySelectorAll(".mat-name")
    ).some(input => input.value === item.name);
}

// Карточка материала

function createProMaterialCard(item) {

    const card = document.createElement("div");

    card.className = "pro-material-card";

    card.innerHTML = `
        <div class="pro-material-card-head">
            <h4>${escapeText(item.name)}</h4>
            <button class="favorite-star">☆</button>
        </div>

        <small>${escapeText(item.group)} ·
            ${escapeText(item.section)}</small>

        <div class="pro-material-inputs">
            <div>
                <label>Количество, ${escapeText(item.unit)}</label>
                <input class="pro-qty"
                    type="number" min="0.001"
                    step="any" value="1">
            </div>

            <div>
                <label>Цена, ₽</label>
                <input class="pro-price"
                    type="number" min="0"
                    step="any" placeholder="Ваша цена">
            </div>
        </div>

        <div class="pro-material-sum">0 ₽</div>

        <button class="pro-add">＋ Добавить</button>
    `;

    const qty = card.querySelector(".pro-qty");
    const price = card.querySelector(".pro-price");
    const sum = card.querySelector(".pro-material-sum");
    const button = card.querySelector(".pro-add");
    const star = card.querySelector(".favorite-star");

    price.value = savedMaterialRates[item.key] ?? "";

    function updateStar() {
        star.textContent = proFavorites.includes(item.key)
            ? "★" : "☆";
    }

    star.onclick = () => {
        if (proFavorites.includes(item.key)) {
            proFavorites = proFavorites.filter(
                key => key !== item.key
            );
        } else {
            proFavorites.push(item.key);
        }

        write("stroypro_material_favorites", proFavorites);

        updateStar();
    };

    function updateButton() {
        const exists = materialAlreadyAdded(item);

        button.classList.toggle("item-added", exists);

        button.textContent = exists
            ? "✓ Добавлено"
            : "＋ Добавить";

        button.disabled = exists;
    }

    function updateSum() {
        sum.textContent = money(
            Math.max(0, num(qty.value)) *
            Math.max(0, num(price.value))
        );
    }

    qty.oninput = updateSum;
    price.oninput = updateSum;

    button.onclick = () => {

        const quantity = Number(qty.value);
        const value = Number(price.value);

        if (!Number.isFinite(quantity) || quantity <= 0) {
            alert("Укажите количество материала.");
            qty.focus();
            return;
        }

        if (price.value === "" ||
            !Number.isFinite(value) || value < 0) {
            alert("Укажите цену материала.");
            price.focus();
            return;
        }

        if (materialAlreadyAdded(item)) {
            updateButton();
            return;
        }

        savedMaterialRates[item.key] = value;

        if (!write(
            "stroypro_material_rates",
            savedMaterialRates
        )) return;

        addMaterial({
            name: item.name,
            unit: item.unit,
            quantity: quantity,
            price: value
        });

        if (materialAlreadyAdded(item)) {
            addedCatalogItems++;
            updateCatalogCounter();
            updateButton();
            refreshEstimateSummary();
        }
    };

    updateStar();
    updateSum();
    updateButton();

    return card;
}

// Отображение категорий и материалов

function renderProMaterials() {

    const results = proMaterialElement("proMaterialResults");
    const heading = proMaterialElement("proMaterialHeading");
    const count = proMaterialElement("proMaterialCount");
    const back = proMaterialElement("proMaterialBack");

    results.innerHTML = "";

    back.hidden = !proGroup && !proSearch;

    if (!proGroup && !proSearch) {

        heading.textContent = "Выберите направление";

        count.textContent =
            "Всего материалов: " + proMaterialList.length;

        const grid = document.createElement("div");

        grid.className = "pro-material-grid";

        function createTile(name, icon, amount) {

            const button = document.createElement("button");

            button.className = "pro-material-tile";

            button.innerHTML = `
                <span>${icon}</span>
                <strong>${escapeText(name)}</strong>
                <small>${amount} позиций</small>
            `;

            button.onclick = () => {
                proGroup = name;
                proSection = "";
                renderProMaterials();
            };

            grid.appendChild(button);
        }

        createTile(
            "Избранное",
            "⭐",
            proMaterialList.filter(
                x => proFavorites.includes(x.key)
            ).length
        );

        Object.entries(proMaterials).forEach(([name, data]) => {

            const amount = proMaterialList.filter(
                x => x.group === name
            ).length;

            createTile(name, data.icon, amount);
        });

        results.appendChild(grid);
        return;
    }

    if (
        proGroup &&
        proGroup !== "Избранное" &&
        !proSection &&
        !proSearch
    ) {

        heading.textContent = proGroup;

        const sections = Object.keys(
            proMaterials[proGroup].sections
        );

        count.textContent =
            "Подкатегорий: " + sections.length;

        sections.forEach(section => {

            const button = document.createElement("button");

            button.className = "pro-material-section";

            const amount = proMaterialList.filter(
                x => x.group === proGroup &&
                     x.section === section
            ).length;

            button.textContent =
                section + " (" + amount + ")  ›";

            button.onclick = () => {
                proSection = section;
                renderProMaterials();
            };

            results.appendChild(button);
        });

        return;
    }

    let list = proMaterialList;

    if (proSearch) {

        heading.textContent = "Результаты поиска";

        const words = proSearch.split(/\s+/);

        list = list.filter(item => {
            const text = (
                item.name + " " +
                item.group + " " +
                item.section
            ).toLowerCase();

            return words.every(word => text.includes(word));
        });

    } else if (proGroup === "Избранное") {

        heading.textContent = "⭐ Избранное";

        list = list.filter(
            item => proFavorites.includes(item.key)
        );

    } else {

        heading.textContent = proSection;

        list = list.filter(
            item => item.group === proGroup &&
                    item.section === proSection
        );
    }

    count.textContent = "Найдено: " + list.length;

    if (!list.length) {
        results.textContent = "Нет материалов.";
        return;
    }

    list.forEach(item => {
        results.appendChild(createProMaterialCard(item));
    });
}

// Подключение нового каталога к редактору

const oldOpenCatalogPro = openCatalogWindow;

openCatalogWindow = function(type) {

    if (type !== "materials") {
        oldOpenCatalogPro(type);
        return;
    }

    currentCatalogType = "materials";
    addedCatalogItems = 0;

    proGroup = "";
    proSection = "";
    proSearch = "";

    proMaterialElement("proMaterialSearch").value = "";

    $("windowCatalogTitle").textContent =
        "Каталог материалов";

    const content = $("windowCatalogContent");

    content.innerHTML = "";
    content.appendChild(proMaterialWindow);

    renderProMaterials();
    updateCatalogCounter();

    previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    catalogWindow.hidden = false;
    content.scrollTop = 0;
};

document.title = "СтройПро 0.4.2";
