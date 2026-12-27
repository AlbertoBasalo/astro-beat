export function validMidiName(name: string) {
  return /^[^\\/:*?"<>|]+\.mid$/i.test(name) && !Array.from(name).some((char) => char.charCodeAt(0) < 32);
}

export function describe(path: string) {
  return describeName(path.slice(5));
}
export function describeName(file: string) {
  const name = file.slice(0, -4);
  const split = name.lastIndexOf(".");
  const title = split > 0 ? name.slice(0, split) : name;
  const author = split > 0 ? name.slice(split + 1) : "";
  const format = (text: string) =>
    text
      .split(/[-_. ]+/)
      .filter(Boolean)
      .map((word) =>
        /^(iv|vi{0,3}|ix|jmj|omd)$/.test(word) ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1),
      )
      .join(" ");
  return { title: format(title), author: format(author) };
}

export function windowTitle(path?: string) {
  if (!path) return "Astro-beat";
  return titleForName(path.slice(5));
}
export function titleForName(name: string) {
  const { title, author } = describeName(name);
  return "Astro-beat · " + (title || name.slice(0, -4)) + (author ? " — " + author : "");
}
