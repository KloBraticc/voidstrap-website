export function browse(list) {
  const form = document.getElementById("browse");
  const pagers = document.querySelectorAll(".pager");
  const kinds = form.elements.kind;
  const size = Number(list.dataset.size);
  const address = new URL(location);
  let page = Number(address.searchParams.get("page")) || 1;

  function show() {
    const kind = kinds.value;
    const cards = [...list.children].filter((card) => !kind || card.dataset.kind === kind || card.querySelector(`[data-kind="${kind}"]`));
    const pages = Math.ceil(cards.length / size) || 1;
    page = Math.min(Math.max(page, 1), pages);
    const shown = new Set(cards.slice((page - 1) * size, page * size));
    list.dataset.only = kind;
    for (const card of list.children) card.hidden = !shown.has(card);
    for (const pager of pagers) {
      const [back, next] = pager.querySelectorAll("button");
      pager.querySelector("output").textContent = `Page ${page} of ${pages}`;
      back.disabled = page === 1;
      next.disabled = page === pages;
    }
  }

  function change(next) {
    page = next;
    list.classList.add("changed");
    show();
    for (const [name, value] of [["kind", kinds.value], ["page", page > 1 && page]]) {
      if (value) address.searchParams.set(name, value);
      else address.searchParams.delete(name);
    }
    address.hash = "";
    history.replaceState(null, "", address);
    if (list.getBoundingClientRect().top < 0) form.scrollIntoView();
  }

  function jump() {
    const place = [...list.children].indexOf(document.getElementById(location.hash.slice(1)));
    if (place < 0) return;
    kinds.value = "";
    page = Math.floor(place / size) + 1;
    show();
    list.children[place].scrollIntoView();
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", () => change(1));
  for (const pager of pagers) pager.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) change(page + Number(button.value));
  });
  addEventListener("hashchange", jump);
  kinds.value = address.searchParams.get("kind") || "";
  show();
  jump();
  return show;
}
