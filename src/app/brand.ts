const picture = document.querySelector<HTMLPictureElement>(".mark picture")!;
const theme = matchMedia("(prefers-color-scheme: dark)");
const marks = document.querySelectorAll(".mark");

async function showMark() {
  const dark = theme.matches;
  const url = dark ? picture.querySelector("source")!.srcset : picture.querySelector("img")!.src;
  for (const mark of marks) {
    if (!mark.contains(picture)) mark.replaceChildren(picture.cloneNode(true));
  }
  try {
    const response = await fetch(url);
    if (!response.ok || dark !== theme.matches) return;
    const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
    if (svg.localName !== "svg" || !svg.querySelector("rect.ab-cursor") || dark !== theme.matches) return;
    // Solo geometría estática del símbolo publicado.
    for (const element of [svg, ...svg.querySelectorAll("*")]) {
      if (!["svg", "g", "path", "rect"].includes(element.localName)) return;
      for (const attr of [...element.attributes]) {
        if (
          ![
            "viewBox",
            "transform",
            "class",
            "x",
            "y",
            "width",
            "height",
            "rx",
            "ry",
            "d",
            "fill",
            "stroke",
            "stroke-width",
          ].includes(attr.name)
        ) {
          element.removeAttribute(attr.name);
        }
      }
    }
    svg.setAttribute("aria-hidden", "true");
    marks.forEach((mark) => mark.replaceChildren(svg.cloneNode(true)));
  } catch {
    // Conservar la imagen estática si falla la descarga.
  }
}

theme.addEventListener("change", showMark);
void showMark();
