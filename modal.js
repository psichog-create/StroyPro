
// СТРОЙПРО — Система модальных окон

(() => {
    const style = document.createElement("style");

    style.textContent = `
        #spModal {
            width: calc(100% - 32px);
            max-width: 460px;
            max-height: 85vh;
            overflow-y: auto;
            padding: 24px;
            margin: auto;
            background: #262626;
            color: #ffffff;
            border: 1px solid #444444;
            border-radius: 20px;
            box-sizing: border-box;
            font-family: Arial, sans-serif;
            box-shadow: 0 20px 60px #00000066;
        }

        #spModal::backdrop {
            background: rgba(0, 0, 0, 0.75);
            backdrop-filter: blur(3px);
        }

        .sp-modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            margin-bottom: 20px;
        }

        #spModalTitle {
            margin: 0;
            font-size: 21px;
            line-height: 1.4;
        }

        #spModalClose {
            width: 36px;
            height: 36px;
            flex-shrink: 0;
            margin: 0;
            padding: 0;
            background: #383838;
            color: #bbbbbb;
            font-size: 24px;
            border-radius: 10px;
        }

        #spModalMessage {
            color: #cccccc;
            font-size: 15px;
            line-height: 1.6;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .sp-modal-actions {
            display: flex;
            gap: 12px;
            margin-top: 24px;
        }

        .sp-modal-actions button {
            flex: 1;
            width: auto;
            min-width: 0;
            min-height: 46px;
            margin: 0;
            padding: 12px;
            border: none;
            border-radius: 10px;
            font-size: 15px;
            font-weight: bold;
        }

        #spModalCancel {
            background: #383838;
            color: #ffffff;
        }

        #spModalConfirm {
            background: #ff8800;
            color: #141414;
        }

        #spModalConfirm.sp-modal-danger {
            background: #b83b3b;
            color: #ffffff;
        }

        #spModal [hidden] {
            display: none !important;
        }

        @media (max-width: 400px) {
            #spModal {
                padding: 18px;
                border-radius: 16px;
            }

            #spModalTitle {
                font-size: 19px;
            }

            .sp-modal-actions {
                gap: 10px;
            }
        }
    `;

    document.head.appendChild(style);

    const modal = document.createElement("dialog");

    modal.id = "spModal";

    modal.setAttribute(
        "aria-labelledby",
        "spModalTitle"
    );

    modal.setAttribute(
        "aria-describedby",
        "spModalMessage"
    );

    modal.innerHTML = `
        <div class="sp-modal-header">

            <h3 id="spModalTitle">
                Подтвердите действие
            </h3>

            <button id="spModalClose"
                type="button"
                aria-label="Закрыть">
                ×
            </button>

        </div>

        <div id="spModalMessage"></div>

        <div class="sp-modal-actions">

            <button id="spModalCancel"
                type="button">
                Отмена
            </button>

            <button id="spModalConfirm"
                type="button">
                Подтвердить
            </button>

        </div>
    `;

    document.body.appendChild(modal);

    const title = document.getElementById(
        "spModalTitle"
    );

    const message = document.getElementById(
        "spModalMessage"
    );

    const closeButton = document.getElementById(
        "spModalClose"
    );

    const cancelButton = document.getElementById(
        "spModalCancel"
    );

    const confirmButton = document.getElementById(
        "spModalConfirm"
    );

    let resolveModal = null;

    // ==================================
    // ЗАКРЫТИЕ ОКНА
    // ==================================

    function closeModal(result = false) {
        const resolve = resolveModal;

        resolveModal = null;

        if (modal.open) {
            modal.close();
        }

        if (resolve) {
            resolve(result);
        }
    }

    // ==================================
    // ОТКРЫТИЕ ОКНА
    // ==================================

    function openModal(text, options = {}) {
        if (resolveModal) {
            closeModal(false);
        }

        title.textContent =
            options.title ||
            "Подтвердите действие";

        message.textContent =
            String(text);

        confirmButton.textContent =
            options.confirmText ||
            "Подтвердить";

        cancelButton.textContent =
            options.cancelText ||
            "Отмена";

        cancelButton.hidden =
            options.alert === true;

        confirmButton.classList.toggle(
            "sp-modal-danger",
            options.danger === true
        );

        return new Promise(resolve => {
            resolveModal = resolve;

            modal.showModal();

            if (options.alert) {
                confirmButton.focus();
            } else {
                cancelButton.focus();
            }
        });
    }

    // ==================================
    // КНОПКИ УПРАВЛЕНИЯ
    // ==================================

    confirmButton.onclick = () => {
        closeModal(true);
    };

    cancelButton.onclick = () => {
        closeModal(false);
    };

    closeButton.onclick = () => {
        closeModal(false);
    };

    modal.addEventListener("cancel", event => {
        event.preventDefault();

        closeModal(false);
    });

    modal.addEventListener("close", () => {
        if (!modal.open && resolveModal) {
            closeModal(false);
        }
    });

    // ==================================
    // ПОДТВЕРЖДЕНИЕ ДЕЙСТВИЯ
    // ==================================

    window.spConfirm = function (
        text,
        options = {}
    ) {
        return openModal(text, options);
    };

    // ==================================
    // ИНФОРМАЦИОННОЕ СООБЩЕНИЕ
    // ==================================

    window.spAlert = function (
        text,
        options = {}
    ) {
        return openModal(text, {
            title: "СтройПро",
            confirmText: "Понятно",
            ...options,
            alert: true
        });
    };

})();
