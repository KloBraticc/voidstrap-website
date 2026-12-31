const openings = document.getAnimations().filter((animation) => ["rise", "settle"].includes(animation.animationName));
Promise.allSettled(openings.map((animation) => animation.finished)).then(() => document.documentElement.classList.add("opened"));

document.addEventListener("click", (event) => {
  const card = event.target.closest(".post");
  if (!card) return;
  for (const item of document.querySelectorAll('.post, [data-part="cover"]')) item.style.viewTransitionName = item === card ? "cover" : "none";
});
