export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1350;

const includesLetterOf = (text: string, unicodeRange: string) =>
  unicodeRange.split(",").some((part) => {
    const [start, end = start] = part.trim().replace(/^U\+/i, "").split("-");
    return [...text].some((letter) => {
      const code = letter.codePointAt(0);
      return code >= parseInt(start, 16) && code <= parseInt(end, 16);
    });
  });

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const download = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
};

/** The font of the page as CSS that needs no network: an SVG drawn as an image cannot load anything */
const embedFont = async (text: string) => {
  const { href } = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts.googleapis.com"]');
  const css = await (await download(href)).text();
  const faces = css
    .match(/@font-face\s*{[^}]*}/g)
    .filter((face) => includesLetterOf(text, face.match(/unicode-range:\s*([^;]+)/)?.[1] ?? "U+0-10FFFF"));
  const embedded = await Promise.all(
    faces.map(async (face) => {
      const [, url] = face.match(/url\(["']?([^"')]+)["']?\)/);
      return face.replace(url, await toDataUrl(await (await download(url)).blob()));
    })
  );
  return embedded.join("\n");
};

const createPng = async (svg: SVGSVGElement) => {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  // Firefox draws nothing without a size
  copy.setAttribute("width", String(IMAGE_WIDTH));
  copy.setAttribute("height", String(IMAGE_HEIGHT));
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  // Offline or blocked, the image falls back to Arial
  style.textContent = await embedFont(svg.textContent).catch(() => "");
  copy.prepend(style);

  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = IMAGE_WIDTH;
  canvas.height = IMAGE_HEIGHT;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  // Safari can say that the image is ready before its font is: the second drawing has it
  await new Promise((resolve) => setTimeout(resolve, 150));
  context.drawImage(image, 0, 0);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The canvas is empty"))), "image/png")
  );
};

/** Without accents, which some browsers refuse: they would call the file "download" */
export const getFileName = (title: string) => {
  const slug = title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `framehex-${slug || "palette"}.png`;
};

/** Saves the drawing as a PNG: from the share sheet on a phone, which can add it to the photos, or as a download */
export const saveImage = async (svg: SVGSVGElement, title: string) => {
  const file = new File([await createPng(svg)], getFileName(title), { type: "image/png" });

  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] });
    } catch (error) {
      // Closing the share sheet is a choice. Any other refusal leaves the download
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};
