(() => {
    "use strict";
    const build = document.querySelector('meta[name="stroypro-build"]')?.content;
    if (!build || !/^https?:$/.test(location.protocol)) return;
    let checking = false, offered = null, pending = false;
    async function check() {
        if (checking || pending || document.visibilityState === "hidden" || !navigator.onLine) return;
        checking = true;
        try {
            const url = new URL("index.html", location.href);
            url.searchParams.set("_check", Date.now());
            const response = await fetch(url, {cache: "no-store"});
            if (!response.ok) return;
            const page = new DOMParser().parseFromString(await response.text(), "text/html");
            const next = page.querySelector('meta[name="stroypro-build"]')?.content;
            if (!next || next === build || next === offered) return;
            // Do not interrupt an editor, payment or other active form.
            if (typeof dirty !== "undefined" && dirty) return;
            if (document.getElementById("home")?.hidden !== false) return;
            if (typeof window.spConfirm !== "function") return;
            pending = true;
            offered = next;
            const accepted = await window.spConfirm("Доступна новая версия СтройПро. Сохранённые сметы и финансовые данные останутся на месте.", {
                title: "Доступно обновление",
                confirmText: "Обновить приложение",
                cancelText: "Позже"
            });
            if (!accepted) return;
            if ((typeof dirty !== "undefined" && dirty) || document.getElementById("home")?.hidden !== false) {
                offered = null;
                return;
            }
            const target = new URL(location.href);
            target.searchParams.set("build", next);
            target.searchParams.set("_refresh", Date.now());
            location.replace(target.href);
        } catch (error) {
            console.debug("СтройПро: проверка обновления недоступна", error);
        } finally {
            checking = false;
            pending = false;
        }
    }
    window.addEventListener("pageshow", check);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", check);
    setInterval(check, 60000);
    check();
})();
