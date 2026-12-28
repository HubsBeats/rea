// Brand tab of the object panel: the active brand kit's colors, fonts, text
// styles, logos, photos, templates and guidelines, with editing, import and
// export. Kit data and helpers live in brand.js.

import {
  activeBrand,
  createBrand,
  deleteBrand,
  importBrand,
  isEditedBuiltin,
  listBrands,
  nearestColor,
  saveBrand,
  setActiveBrand,
  styleFromText,
  styleProps,
} from "./brand.js";
import { FONTS, clone, createImage, createText } from "./model.js";
import { TEMPLATES } from "./library.js";
import { icon } from "./icons.js";
import { h, toast } from "./popover.js";
import { saveFile } from "./exporter.js";

/** Applies a color to the selection by type, or to the page background. */
export function applyBrandColor(store, value) {
  const sel = store.selected;
  if (!sel.length) {
    store.update(() => (store.activePage.background = { color: value }));
    return;
  }
  store.patch(
    sel.map((e) => e.id),
    (e) => {
      if (e.type === "text")
        return e.outline?.color === e.color
          ? { color: value, outline: { ...e.outline, color: value } }
          : { color: value };
      if (e.type === "shape") {
        if (!e.gradient) return { fill: value };
        const stops = e.gradient.stops.map(([o, , a]) => [o, value, a]);
        return { fill: value, gradient: { ...e.gradient, stops } };
      }
      if (e.type === "line" || e.type === "path") return { stroke: value };
      return {};
    },
  );
}

function readImages(panel, files, done) {
  for (const file of [...files].filter((f) => f.type.startsWith("image/"))) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () =>
        done({
          name: file.name.replace(/\.[^.]+$/, ""),
          src: panel.shrink(img, file) ?? reader.result,
          w: img.width,
          h: img.height,
        });
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
}

function filePicker(accept, multiple, onFiles) {
  const input = h("input", {
    type: "file",
    accept,
    multiple: multiple || null,
    hidden: true,
  });
  input.addEventListener("change", () => onFiles(input.files));
  document.body.append(input);
  input.click();
  setTimeout(() => input.remove(), 60000);
}

/** Brand tab contents. */
export function brandTab(panel) {
  const { store, actions } = panel;
  const kits = listBrands();
  const kit = activeBrand();
  const scale = panel.scale();
  const save = (mutate) => {
    const next = clone(kit);
    mutate(next);
    if (!saveBrand(next))
      toast("Browser storage is full. Export the kit to keep a copy.");
    panel.renderPanel();
  };

  /* ---------- kit picker and menu ---------- */
  const picker = h(
    "select.brand-select",
    { "aria-label": "Brand kit" },
    kits.map((k) =>
      h("option", { value: k.id, selected: k.id === kit.id || null }, k.name),
    ),
  );
  picker.addEventListener("change", () => {
    setActiveBrand(picker.value);
    panel.renderPanel();
  });
  const name = h("input.brand-name", {
    value: kit.name,
    "aria-label": "Kit name",
  });
  name.addEventListener("change", () =>
    save((k) => (k.name = name.value.trim() || k.name)),
  );
  const menuBtn = (label, run) =>
    h("button.brand-action", { onclick: run }, label);
  const menu = h(
    "div.brand-actions",
    {},
    menuBtn("New kit", () => {
      const k = createBrand();
      saveBrand(k);
      setActiveBrand(k.id);
      panel.renderPanel();
    }),
    menuBtn("Duplicate", () => {
      const k = {
        ...clone(kit),
        id: createBrand().id,
        name: `${kit.name} copy`,
      };
      delete k.builtin;
      saveBrand(k);
      setActiveBrand(k.id);
      panel.renderPanel();
    }),
    menuBtn("Export", () =>
      saveFile(
        new Blob([JSON.stringify({ ...kit, builtin: undefined }, null, 2)], {
          type: "application/json",
        }),
        `${kit.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.brand.json`,
      ),
    ),
    menuBtn("Import", () =>
      filePicker(".json,application/json", false, async (files) => {
        try {
          const k = importBrand(await files[0].text());
          if (!saveBrand(k)) return toast("Browser storage is full.");
          setActiveBrand(k.id);
          toast(`Imported "${k.name}"`);
          panel.renderPanel();
        } catch (error) {
          toast(error.message || "That file is not a brand kit.");
        }
      }),
    ),
    kit.builtin
      ? isEditedBuiltin(kit.id)
        ? menuBtn("Reset", () => {
            deleteBrand(kit.id);
            toast(`Reset "${kit.name}" to the original`);
            panel.renderPanel();
          })
        : null
      : menuBtn("Delete", () => {
          deleteBrand(kit.id);
          setActiveBrand(listBrands()[0].id);
          toast(`Deleted "${kit.name}"`);
          panel.renderPanel();
        }),
  );
  const header = h(
    "div.brand-header",
    {},
    picker,
    name,
    kit.description ? h("p.muted", {}, kit.description) : null,
    menu,
    h(
      "button.btn-primary.wide",
      {
        title: "Switch fonts and colors on this page to the kit's",
        onclick: () => applyBrandToPage(store, kit),
      },
      "Apply brand to this page",
    ),
  );

  /* ---------- colors ---------- */
  const colorRows = kit.colors.map((c, i) => {
    const label = h("input.brand-color-name", {
      value: c.name,
      "aria-label": "Color name",
    });
    label.addEventListener("change", () =>
      save((k) => (k.colors[i].name = label.value.trim() || c.name)),
    );
    return h(
      "div.brand-color",
      { title: c.usage ? `${c.value} · ${c.usage}` : c.value },
      h("button.swatch", {
        style: { background: c.value },
        "aria-label": `Apply ${c.name}`,
        onclick: () => applyBrandColor(store, c.value),
      }),
      h("div.brand-color-text", {}, label, h("small", {}, c.usage || c.value)),
      h("button.brand-x", {
        title: "Remove color",
        html: icon("close", 14),
        onclick: () => save((k) => k.colors.splice(i, 1)),
      }),
    );
  });
  const addColor = h("input", {
    type: "color",
    value: "#ee5411",
    "aria-label": "Add brand color",
  });
  addColor.addEventListener("change", () =>
    save((k) =>
      k.colors.push({ name: addColor.value, value: addColor.value, usage: "" }),
    ),
  );
  const colors = panel.section(
    "Brand colors",
    h(
      "p.muted",
      {},
      "Click a color to apply it to the selection (or the page background).",
    ),
    h("div.brand-colors", {}, colorRows),
    h("label.btn-secondary.brand-add", {}, addColor, "Add color"),
  );

  /* ---------- fonts ---------- */
  const fontRow = (role, label, size) => {
    const select = h(
      "select.brand-font",
      { "aria-label": `${label} font` },
      FONTS.map((f) =>
        h("option", { value: f, selected: f === kit.fonts[role] || null }, f),
      ),
    );
    select.addEventListener("change", () =>
      save((k) => (k.fonts[role] = select.value)),
    );
    return h(
      "div.brand-font-row",
      {},
      h(
        "button.brand-font-sample",
        {
          style: { fontFamily: `"${kit.fonts[role]}"` },
          title: `Add ${label.toLowerCase()} text`,
          onclick: () =>
            actions.add(
              createText({
                text: `Add a ${label.toLowerCase()}`,
                fontFamily: kit.fonts[role],
                fontSize: size * scale,
                bold: role === "heading",
                w: 800 * scale,
              }),
            ),
        },
        label,
      ),
      select,
    );
  };
  const fonts = panel.section(
    "Brand fonts",
    fontRow("heading", "Heading", 96),
    fontRow("subheading", "Subheading", 56),
    fontRow("body", "Body", 32),
  );

  /* ---------- text styles ---------- */
  const selectedTexts = store.selected.filter((e) => e.type === "text");
  const styleTiles = kit.styles.map((st, i) => {
    const p = st.props;
    const preview = h(
      "div.brand-style-preview",
      {
        style: {
          fontFamily: `"${p.fontFamily}"`,
          fontWeight: String(p.fontWeight ?? (p.bold ? 700 : 400)),
          color: p.color,
          fontSize: p.fontSize < 80 ? "18px" : "30px",
          letterSpacing: `${Math.min(300, p.letterSpacing ?? 0) / 1000}em`,
          textTransform: p.uppercase ? "uppercase" : "none",
          transform: `scaleX(${(p.stretch ?? 100) / 100})`,
          WebkitTextStroke: p.outline
            ? `${Math.min(1.5, p.outline.width / 3)}px ${p.outline.color}`
            : "",
          textShadow: p.shadow
            ? `${p.shadow.x / 4}px ${p.shadow.y / 4}px ${p.shadow.blur / 4}px ${p.shadow.color}`
            : "",
        },
      },
      st.sample || st.name,
    );
    const label = h("input.brand-style-name", {
      value: st.name,
      "aria-label": "Style name",
    });
    label.addEventListener("change", () =>
      save((k) => (k.styles[i].name = label.value.trim() || st.name)),
    );
    return h(
      "div.brand-style",
      {},
      h(
        "button.brand-style-btn",
        {
          title: selectedTexts.length
            ? `Apply "${st.name}" to the selected text`
            : `Add "${st.name}" text`,
          onclick: () => {
            const props = styleProps(st, scale);
            const now = store.selected.filter((e) => e.type === "text");
            if (now.length)
              store.patch(
                now.map((e) => e.id),
                props,
              );
            else
              actions.add(
                createText({
                  ...props,
                  text: st.sample || st.name,
                  w: store.design.width,
                  x: 0,
                }),
              );
          },
        },
        preview,
      ),
      h(
        "div.brand-style-meta",
        {},
        label,
        h("button.brand-x", {
          title: "Remove style",
          html: icon("close", 14),
          onclick: () => save((k) => k.styles.splice(i, 1)),
        }),
      ),
    );
  });
  const styles = panel.section(
    "Text styles",
    h(
      "p.muted",
      {},
      selectedTexts.length
        ? "Click a style to apply it to the selected text."
        : "Click a style to add it. Select text first to restyle it instead.",
    ),
    h("div.brand-styles", {}, styleTiles),
    h(
      "button.btn-secondary.wide",
      {
        disabled: selectedTexts.length !== 1 || null,
        title: "Select one text element to save its look",
        onclick: () => {
          const el = store.selected.find((e) => e.type === "text");
          if (!el) return;
          save((k) =>
            k.styles.push(
              styleFromText(
                el,
                scale,
                el.text.split("\n")[0].slice(0, 24) || "Text style",
              ),
            ),
          );
          toast("Saved as a brand text style");
        },
      },
      "Save selected text as a style",
    ),
  );

  /* ---------- logos and photos ---------- */
  const imageGrid = (key, onUse, emptyText) => {
    const tiles = kit[key].map((item, i) =>
      h(
        "div.brand-image",
        {},
        h(
          "button.brand-image-btn",
          { title: item.name, onclick: () => onUse(item) },
          h("img", { src: item.src, alt: item.name }),
        ),
        h("button.brand-x", {
          title: "Remove",
          html: icon("close", 14),
          onclick: () => save((k) => k[key].splice(i, 1)),
        }),
      ),
    );
    return h(
      "div",
      {},
      tiles.length
        ? h("div.brand-images", {}, tiles)
        : h("p.muted", {}, emptyText),
      h(
        "button.btn-secondary.wide",
        {
          onclick: () =>
            filePicker("image/*", true, (files) =>
              readImages(panel, files, (img) => save((k) => k[key].push(img))),
            ),
        },
        h("span", { html: icon("upload", 16) }),
        key === "logos" ? "Upload logo" : "Upload photo",
      ),
    );
  };
  const addLogo = (item) => {
    const w = store.design.width * 0.3;
    actions.add(createImage(item.src, { w, h: (w * item.h) / item.w }));
  };
  const usePhoto = (item) => {
    const page = store.activePage;
    const { width, height } = store.design;
    store.update(() =>
      page.elements.unshift(
        createImage(item.src, {
          x: 0,
          y: 0,
          w: width,
          h: height,
          locked: true,
        }),
      ),
    );
    toast("Photo placed behind everything on this page");
  };
  const logos = panel.section(
    "Logos",
    imageGrid("logos", addLogo, "No logos yet."),
  );
  const photos = panel.section(
    "Photos",
    h("p.muted", {}, "Click a photo to use it as this page's background."),
    imageGrid("photos", usePhoto, "No brand photos yet."),
  );

  /* ---------- templates ---------- */
  const templateGrid = h("div.template-grid");
  const ratio = store.design.height / store.design.width;
  for (const name of kit.templates) {
    const t = TEMPLATES.find((x) => x.name === name);
    if (!t) continue;
    const preview = h("div.template-preview", {
      style: { aspectRatio: `1 / ${ratio}` },
    });
    panel.previewTemplate(t, preview);
    templateGrid.append(
      h(
        "button.template-card",
        {
          title: `Apply "${t.name}" to this page`,
          onclick: () => panel.applyTemplate(t),
        },
        preview,
        h("span", {}, t.name),
      ),
    );
  }
  const templates = kit.templates.length
    ? panel.section(
        "Brand templates",
        h(
          "p.muted",
          {},
          "Applied at this design's size. Start a reel or release cover from Home for the right shape.",
        ),
        templateGrid,
      )
    : null;

  /* ---------- guidelines ---------- */
  const guideBlocks = kit.guidelines.map((g, i) => {
    const area = h(
      "textarea.brand-guide-text",
      { rows: 5, "aria-label": g.title },
      g.text,
    );
    area.addEventListener("change", () =>
      save((k) => (k.guidelines[i].text = area.value)),
    );
    return h(
      "details.brand-guide",
      {},
      h("summary", {}, g.title),
      area,
      h(
        "div.brand-guide-actions",
        {},
        h(
          "button.brand-action",
          {
            onclick: () =>
              navigator.clipboard?.writeText(g.text).then(
                () => toast("Copied"),
                () => toast("Copy failed; select the text instead"),
              ),
          },
          "Copy",
        ),
        h(
          "button.brand-action",
          { onclick: () => save((k) => k.guidelines.splice(i, 1)) },
          "Remove",
        ),
      ),
    );
  });
  const guidelines = panel.section(
    "Guidelines",
    ...guideBlocks,
    h(
      "button.btn-secondary.wide",
      {
        onclick: () =>
          save((k) => k.guidelines.push({ title: "New guideline", text: "" })),
      },
      "Add guideline",
    ),
  );

  return h(
    "div.brand-tab",
    {},
    header,
    colors,
    fonts,
    styles,
    templates,
    logos,
    photos,
    guidelines,
  );
}

/**
 * Switches a page to the kit: the largest text gets the heading font, other
 * text the subheading font, and every color moves to the nearest kit color.
 */
export function applyBrandToPage(store, kit) {
  const page = store.activePage;
  const texts = page.elements.filter((e) => e.type === "text");
  const biggest = Math.max(0, ...texts.map((e) => e.fontSize));
  if (!kit.colors.length && !texts.length) return;
  store.update(() => {
    for (const el of page.elements) {
      if (el.type === "text") {
        el.fontFamily =
          el.fontSize >= biggest * 0.6
            ? kit.fonts.heading
            : kit.fonts.subheading;
        el.fontWeight = null;
      }
      if (!kit.colors.length) continue;
      for (const key of ["color", "fill", "stroke"])
        if (typeof el[key] === "string" && el[key].startsWith("#"))
          el[key] = nearestColor(kit, el[key]);
      if (el.gradient)
        el.gradient.stops = el.gradient.stops.map(([o, c, a]) => [
          o,
          nearestColor(kit, c),
          a,
        ]);
    }
    if (kit.colors.length && page.background.color)
      page.background.color = nearestColor(kit, page.background.color);
  });
  toast(`Applied "${kit.name}" to this page`);
}
