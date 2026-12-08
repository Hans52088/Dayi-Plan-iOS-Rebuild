const viewer = document.querySelector(".viewer");
const viewerTitle = document.querySelector("#viewer-title");
const viewerBody = viewer.querySelector(".viewer-body");

if (typeof viewer.showModal === "function") {
  for (const shot of document.querySelectorAll(".shot")) {
    shot.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();
      const image = document.createElement("img");
      image.alt = shot.querySelector("img").alt;
      image.src = shot.href;
      viewerTitle.textContent = shot.dataset.title;
      viewerBody.replaceChildren(image);
      viewer.showModal();
    });
  }
}
