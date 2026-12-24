document.addEventListener("DOMContentLoaded", () => {
  const imageForm = document.getElementById("imageForm");
  const imageUrlInput = document.getElementById("imageUrl");
  const imageFileInput = document.getElementById("imageFile");
  const memeImage = document.getElementById("memeImage");
  const memeTemplate = document.getElementById("memeTemplate");
  const emptyState = document.getElementById("emptyState");
  const statusMessage = document.getElementById("statusMessage");
  const downloadButton = document.getElementById("downloadButton");
  const topTextDisplay = document.getElementById("topTextDisplay");
  const bottomTextDisplay = document.getElementById("bottomTextDisplay");
  const rangeControls = [...document.querySelectorAll('input[type="range"]')];
  const filterIds = [
    "brightness",
    "contrast",
    "saturate",
    "opacity",
    "blur",
    "grayscale",
    "sepia",
    "hue",
    "invert",
  ];
  let currentObjectUrl = null;

  const getControl = (id) => document.getElementById(id);
  const getFilterValue = (id) => Number(getControl(id).value);

  function getFilterString() {
    return [
      `brightness(${getFilterValue("brightness")}%)`,
      `contrast(${getFilterValue("contrast")}%)`,
      `saturate(${getFilterValue("saturate")}%)`,
      `opacity(${getFilterValue("opacity")}%)`,
      `blur(${getFilterValue("blur")}px)`,
      `grayscale(${getFilterValue("grayscale")}%)`,
      `sepia(${getFilterValue("sepia")}%)`,
      `hue-rotate(${getFilterValue("hue")}deg)`,
      `invert(${getFilterValue("invert")}%)`,
    ].join(" ");
  }

  function updateRangeOutput(input) {
    const output = document.querySelector(`output[for="${input.id}"]`);
    if (!output) return;
    const suffix = input.id === "blur" || input.id === "fontSize" || input.id === "textPadding"
      ? " px"
      : input.id === "hue"
        ? "°"
        : input.id === "lineHeight"
          ? ""
          : "%";
    output.value = `${input.value}${suffix}`;
  }

  function updateTextStyles() {
    const isTransparent = getControl("transparentBackground").checked;
    const alignment = getControl("textAlign").value;
    const backgroundColor = getControl("backgroundColor").value;
    const styles = {
      fontFamily: getControl("fontFamily").value,
      fontSize: `${getFilterValue("fontSize")}px`,
      lineHeight: getControl("lineHeight").value,
      color: getControl("textColor").value,
      backgroundColor: isTransparent ? "transparent" : backgroundColor,
      padding: `${getFilterValue("textPadding")}px`,
      textAlign: alignment,
      WebkitTextStroke: isTransparent ? `1px ${backgroundColor}` : "0 transparent",
    };

    [topTextDisplay, bottomTextDisplay].forEach((text) => {
      Object.assign(text.style, styles);
      text.classList.toggle("is-transparent", isTransparent);
    });
  }

  function updatePreview() {
    memeImage.style.filter = getFilterString();
    updateTextStyles();
    rangeControls.forEach(updateRangeOutput);
  }

  function setStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("is-error", isError);
  }

  function setImageSource(source, isLocalFile = false) {
    setStatus("Cargando imagen…");
    downloadButton.disabled = true;
    memeImage.hidden = true;
    emptyState.hidden = false;
    memeImage.removeAttribute("src");
    memeImage.onload = () => {
      memeImage.hidden = false;
      emptyState.hidden = true;
      downloadButton.disabled = false;
      updatePreview();
      setStatus("Imagen lista. Personaliza tu meme y descárgalo.");
    };
    memeImage.onerror = () => {
      memeImage.hidden = true;
      emptyState.hidden = false;
      setStatus("No se pudo cargar la imagen. Revisa el enlace o prueba con otro archivo.", true);
    };
    if (isLocalFile) {
      memeImage.removeAttribute("crossorigin");
    }
    memeImage.src = source;
  }

  imageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const source = imageUrlInput.value.trim();
    if (!source) {
      setStatus("Pega un enlace de imagen antes de cargarla.", true);
      imageUrlInput.focus();
      return;
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(source);
    } catch {
      setStatus("El enlace no es válido. Usa una URL completa (https://…).", true);
      imageUrlInput.focus();
      return;
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      setStatus("El enlace debe comenzar con http:// o https://.", true);
      return;
    }
    setImageSource(parsedUrl.href);
  });

  imageFileInput.addEventListener("change", () => {
    const file = imageFileInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus("El archivo seleccionado no es una imagen.", true);
      imageFileInput.value = "";
      return;
    }
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = URL.createObjectURL(file);
    imageUrlInput.value = "";
    setImageSource(currentObjectUrl, true);
  });

  memeImage.addEventListener("load", () => {
    if (memeImage.naturalWidth > 0) {
      memeTemplate.style.aspectRatio = `${memeImage.naturalWidth} / ${memeImage.naturalHeight}`;
    }
  });

  document.getElementById("imageTab").addEventListener("click", () => {
    document.getElementById("imagePanel").hidden = false;
    document.getElementById("textPanel").hidden = true;
    document.getElementById("imageTab").classList.add("is-active");
    document.getElementById("textTab").classList.remove("is-active");
    document.getElementById("imageTab").setAttribute("aria-selected", "true");
    document.getElementById("textTab").setAttribute("aria-selected", "false");
  });

  document.getElementById("textTab").addEventListener("click", () => {
    document.getElementById("imagePanel").hidden = true;
    document.getElementById("textPanel").hidden = false;
    document.getElementById("textTab").classList.add("is-active");
    document.getElementById("imageTab").classList.remove("is-active");
    document.getElementById("textTab").setAttribute("aria-selected", "true");
    document.getElementById("imageTab").setAttribute("aria-selected", "false");
  });

  document.getElementById("toggleDarkMode").addEventListener("click", (event) => {
    const isDark = document.body.classList.toggle("dark-mode");
    event.currentTarget.setAttribute("aria-pressed", String(isDark));
    event.currentTarget.setAttribute(
      "aria-label",
      isDark ? "Activar modo claro" : "Activar modo oscuro",
    );
    localStorage.setItem("darkMode", String(isDark));
  });

  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    document.getElementById("toggleDarkMode").setAttribute("aria-pressed", "true");
    document.getElementById("toggleDarkMode").setAttribute("aria-label", "Activar modo claro");
  }

  document.getElementById("resetFilters").addEventListener("click", () => {
    filterIds.forEach((id) => {
      const input = getControl(id);
      input.value = input.defaultValue;
    });
    updatePreview();
  });

  rangeControls.forEach((input) => input.addEventListener("input", updatePreview));
  [
    "fontFamily",
    "textAlign",
    "textColor",
    "backgroundColor",
    "transparentBackground",
  ].forEach((id) => getControl(id).addEventListener("input", updatePreview));

  document.getElementById("editTopText").addEventListener("click", () => {
    const text = window.prompt("Escribe el texto superior:", topTextDisplay.textContent);
    if (text !== null) {
      topTextDisplay.textContent = text;
      updatePreview();
    }
  });
  document.getElementById("editBottomText").addEventListener("click", () => {
    const text = window.prompt("Escribe el texto inferior:", bottomTextDisplay.textContent);
    if (text !== null) {
      bottomTextDisplay.textContent = text;
      updatePreview();
    }
  });
  document.getElementById("removeTopText").addEventListener("click", () => {
    topTextDisplay.textContent = "";
  });
  document.getElementById("removeBottomText").addEventListener("click", () => {
    bottomTextDisplay.textContent = "";
  });

  function drawText(context, element, isTop, scale) {
    const text = element.textContent.trim().toLocaleUpperCase("es");
    if (!text) return;

    const fontSize = getFilterValue("fontSize") * scale;
    const padding = getFilterValue("textPadding") * scale;
    const lineHeight = Number(getControl("lineHeight").value);
    const alignment = getControl("textAlign").value;
    const maxWidth = context.canvas.width * 0.9;
    const x = alignment === "left"
      ? context.canvas.width * 0.05 + padding
      : alignment === "right"
        ? context.canvas.width * 0.95 - padding
        : context.canvas.width / 2;

    context.font = `900 ${fontSize}px ${getControl("fontFamily").value}`;
    context.textAlign = alignment;
    context.textBaseline = "middle";
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth - padding * 2) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);

    const lineSize = fontSize * lineHeight;
    const blockHeight = lines.length * lineSize + padding * 2;
    const blockTop = isTop ? padding : context.canvas.height - padding - blockHeight;
    const startY = blockTop + padding + lineSize / 2;
    const transparent = getControl("transparentBackground").checked;
    const contentWidth = Math.max(
      ...lines.map((lineText) => Math.min(context.measureText(lineText).width, maxWidth - padding * 2)),
    );
    const blockLeft = alignment === "left"
      ? x - padding
      : alignment === "right"
        ? x - contentWidth - padding
        : x - contentWidth / 2 - padding;

    if (!transparent) {
      context.fillStyle = getControl("backgroundColor").value;
      context.fillRect(blockLeft, blockTop, contentWidth + padding * 2, blockHeight);
    }

    lines.forEach((lineText, index) => {
      const y = startY + index * lineSize;
      context.fillStyle = getControl("textColor").value;
      context.fillText(lineText, x, y, maxWidth - padding * 2);
      if (transparent) {
        context.strokeStyle = getControl("backgroundColor").value;
        context.lineWidth = Math.max(1, scale * 2);
        context.strokeText(lineText, x, y, maxWidth - padding * 2);
      }
    });
  }

  downloadButton.addEventListener("click", () => {
    if (!memeImage.complete || !memeImage.naturalWidth) {
      setStatus("Carga una imagen antes de descargar el meme.", true);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = memeImage.naturalWidth;
    canvas.height = memeImage.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setStatus("Tu navegador no pudo preparar la descarga. Prueba con otro navegador.", true);
      return;
    }
    context.filter = getFilterString();
    context.drawImage(memeImage, 0, 0, canvas.width, canvas.height);
    context.filter = "none";
    const scale = canvas.width / memeTemplate.clientWidth;
    drawText(context, topTextDisplay, true, scale);
    drawText(context, bottomTextDisplay, false, scale);

    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          setStatus("No se pudo generar el archivo. Prueba con otra imagen.", true);
          return;
        }
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "mi-meme.png";
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        setStatus("¡Meme descargado! Ya puedes compartirlo.");
      }, "image/png");
    } catch (error) {
      if (error.name === "SecurityError") {
        setStatus(
          "El servidor de esa imagen no permite exportarla. Descárgala y súbela desde tu dispositivo.",
          true,
        );
        return;
      }
      throw error;
    }
  });

  updatePreview();
});
