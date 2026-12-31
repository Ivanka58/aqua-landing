/* ==========================================================================
   FAQ-аккордеон: одновременно открыт только один вопрос,
   плавность — через CSS grid-template-rows: 0fr → 1fr.
   ========================================================================== */

export function initFaq() {
    const items = Array.from(document.querySelectorAll(".faq__item"));
    if (!items.length) return;

    const setOpen = (item, open) => {
        const btn = item.querySelector(".faq__q");
        item.classList.toggle("is-open", open);
        if (btn) btn.setAttribute("aria-expanded", String(open));
    };

    items.forEach((item) => {
        const btn = item.querySelector(".faq__q");
        if (!btn) return;
        btn.addEventListener("click", () => {
            const willOpen = !item.classList.contains("is-open");
            items.forEach((other) => {
                if (other !== item) setOpen(other, false);
            });
            setOpen(item, willOpen);
        });
    });
}
