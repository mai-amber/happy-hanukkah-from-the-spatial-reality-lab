(() => {
  const model = document.querySelector("#model");
  const setting = document.querySelector("#setting");
  const previous = document.querySelector("#previous");
  const next = document.querySelector("#next");
  const number = document.querySelector("#number");
  const place = document.querySelector("#place");
  const status = document.querySelector("#status");
  const quicklook = document.querySelector("#quicklook");
  const applePlacement = window.room110QuickLook(quicklook);
  const mobile = /Android|iPad|iPhone|iPod/i.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let night = 8;
  let loaded = false;
  function setControls() {
    place.hidden = !model.canActivateAR;
    place.disabled = !loaded;
    previous.disabled = !loaded || night === 1;
    next.disabled = !loaded || night === 8;
    number.value = String(night);
  }

  function loadedModel() {
    loaded = true;
    quicklook.hidden = location.protocol !== "file:";
    setControls();
    normalStatus();
  }
  function normalStatus() {
    status.textContent = mobile && !model.canActivateAR
      ? "For AR, use Safari or Android Chrome." : "";
  }

  function loadNight(value) {
    night = Math.max(1, Math.min(8, value));
    loaded = false;
    const source = "models/" + setting.value + "-" + night;
    if (applePlacement) applePlacement(source + ".usdz");
    else quicklook.href = source + ".usdz";
    quicklook.hidden = location.protocol !== "file:";
    setControls();
    status.textContent = "Loading…";
    model.alt = (setting.value === "table" ? "The lab holiday table and logo sign, with " : "An estimated Room 110 interior, with ") + night + (night === 1 ? " blue candle" : " blue candles") + " and the raised shamash on the holiday table";
    model.setAttribute("ios-src", source + ".usdz");
    model.src = source + ".glb";
  }
  setting.addEventListener("change", () => {
    const room = setting.value === "night";
    model.poster = room ? "poster.jpg" : "table-poster.jpg";
    model.cameraTarget = room ? "0m 1.15m -2.15m" : "0m 0.75m 0m";
    model.cameraOrbit = room ? "0deg 84deg 4.46m" : "-9deg 77deg 3.35m";
    model.fieldOfView = room ? "68deg" : "40deg";
    loadNight(night);
  });
  previous.addEventListener("click", () => loadNight(night - 1));
  next.addEventListener("click", () => loadNight(night + 1));
  model.addEventListener("load", loadedModel);
  model.addEventListener("error", () => {
    loaded = false;
    setControls();
    quicklook.hidden = false;
    status.textContent = location.protocol === "file:"
      ? "Open the hosted page to use the 3D viewer, or open the model directly on an iPhone or iPad."
      : "The 3D model could not load. Reload the page or open the Apple model below.";
  });
  function arFailed() {
    status.textContent = "AR placement could not start. Check camera access or try Safari or Android Chrome.";
    quicklook.hidden = false;
  }
  place.addEventListener("click", async () => {
    if (!loaded || !model.canActivateAR) return;
    if (applePlacement) { quicklook.click(); return; }
    try { await model.activateAR(); }
    catch { arFailed(); }
  });
  model.addEventListener("ar-status", event => {
    if (event.detail.status === "failed") arFailed();
    if (event.detail.status === "not-presenting" && loaded) loadedModel();
  });
  const requestedNight = Number(new URLSearchParams(location.search).get("night"));
  if (Number.isInteger(requestedNight) && requestedNight >= 1 && requestedNight < 8) loadNight(requestedNight);
  else if (applePlacement) applePlacement("models/table-8.usdz");
  customElements.whenDefined("model-viewer").then(() => {
    if (model.loaded) loadedModel();
    else setControls();
  });
  if (location.protocol === "file:") {
    status.textContent = "Use a hosted copy for AR placement, or open the model directly on an iPhone or iPad.";
    quicklook.hidden = false;
  }
})();
