(function () {
  "use strict";

  var dialog = document.querySelector("[data-gallery-dialog]");
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-gallery-open]"));
  if (!dialog || !links.length || typeof dialog.showModal !== "function") return;

  var image = dialog.querySelector("[data-gallery-image]");
  var caption = dialog.querySelector("[data-gallery-caption]");
  var closeButton = dialog.querySelector("[data-gallery-close]");
  var previousButton = dialog.querySelector("[data-gallery-prev]");
  var nextButton = dialog.querySelector("[data-gallery-next]");
  var currentIndex = 0;
  var returnFocus = null;
  var previousOverflow = "";

  function showImage(index) {
    currentIndex = (index + links.length) % links.length;
    var link = links[currentIndex];
    var thumbnail = link.querySelector("img");
    image.src = link.href;
    image.alt = thumbnail ? thumbnail.alt : "";
    caption.textContent = link.closest("figure").querySelector("figcaption").textContent;
  }

  links.forEach(function (link, index) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      returnFocus = link;
      showImage(index);
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      dialog.showModal();
      closeButton.focus();
    });
  });

  previousButton.addEventListener("click", function () { showImage(currentIndex - 1); });
  nextButton.addEventListener("click", function () { showImage(currentIndex + 1); });
  closeButton.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") { event.preventDefault(); showImage(currentIndex - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); showImage(currentIndex + 1); }
  });
  dialog.addEventListener("close", function () {
    document.body.style.overflow = previousOverflow;
    image.removeAttribute("src");
    if (returnFocus) returnFocus.focus();
  });
})();
