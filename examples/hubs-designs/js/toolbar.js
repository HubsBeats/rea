// Contextual toolbar above the canvas: shows controls for the selection.

import { FONTS, documentColors } from "./model.js";
import { icon } from "./icons.js";
import { closePopover, colorPicker, h, openPopover } from "./popover.js";
import { BLEND_MODES, defaultGradient, gradientCss } from "./effects.js";
import { activeBrand } from "./brand.js";
import { shapeFillRule, shapePath } from "./shapes.js";

/** Shapes an image can be framed in, from the toolbar. */
const FRAME_MASKS = [
  "rect",
  "rounded",
  "circle",
  "arch",
  "squircle",
  "blob",
  "hexagon",
  "diamond",
  "heart",
  "star",
  "seal",
  "pill",
];

/** Text effect presets: each returns the effect fields for a text element. */
const TEXT_EFFECTS = [
  ["None", () => ({ shadow: null, outline: null, distress: null })],
  [
    "Drop shadow",
    (e) => ({
      shadow: {
        x: 0,
        y: e.fontSize * 0.06,
        blur: e.fontSize * 0.12,
        color: "#000000",
        opacity: 0.6,
      },
    }),
  ],
  [
    "Offset echo",
    (e) => ({
      shadow: {
        x: -e.fontSize * 0.06,
        y: e.fontSize * 0.04,
        blur: 0,
        color: "#2f55d4",
        opacity: 1,
      },
    }),
  ],
  [
    "Outline",
    (e) => ({
      outline: { width: Math.max(2, e.fontSize * 0.04), color: "#000000" },
    }),
  ],
  [
    "Grunge",
    (e) => ({
      distress: { amount: 50, scale: 4, seed: e.distress?.seed ?? 7 },
    }),
  ],
];

function btn(label, iconName, onClick, { active = false, text, title } = {}) {
  return h(
    "button.tb-btn",
    {
      title: title ?? label,
      "aria-label": label,
      "aria-pressed": active ? "true" : null,
      class: `tb-btn${active ? " active" : ""}`,
      onclick: onClick,
    },
    iconName ? h("span", { html: icon(iconName) }) : null,
    text ? h("span.tb-text", {}, text) : null,
  );
}

const divider = () => h("span.tb-divider");

/** Builds the contextual toolbar for the current selection. */
export class Toolbar {
  constructor(store, actions, root, hooks) {
    this.store = store;
    this.actions = actions;
    this.root = root;
    this.hooks = hooks;
  }

  ids() {
    return this.store.selected.map((e) => e.id);
  }

  set(props) {
    this.store.patch(this.ids(), props);
  }

  /** Range input that records a single undo step per drag. */
  slider(label, value, [min, max, step], apply) {
    let started = false;
    const out = h("output", {}, String(value));
    const input = h("input", {
      type: "range",
      min,
      max,
      step,
      value,
      "aria-label": label,
    });
    input.addEventListener("input", () => {
      if (!started) this.store.checkpoint();
      started = true;
      out.textContent = input.value;
      this.store.patch(this.ids(), apply(Number(input.value)), {
        transient: true,
      });
    });
    input.addEventListener("change", () => (started = false));
    return h("label.slider-row", {}, h("span", {}, label), input, out);
  }

  colorButton(label, value, apply, { textStyle = false, gradient } = {}) {
    const face = textStyle
      ? h(
          "span.color-a",
          {},
          "A",
          h("span.color-bar", { style: { background: value } }),
        )
      : h("span.color-chip", { style: { background: value } });
    const button = h(
      "button.tb-btn",
      { title: label, "aria-label": label },
      face,
    );
    button.addEventListener("click", () =>
      openPopover(
        button,
        colorPicker({
          value,
          documentColors: documentColors(this.store.design),
          onPick: apply,
          onGradient: gradient,
        }),
      ),
    );
    return button;
  }

  render() {
    const sel = this.store.selected;
    const types = new Set(sel.map((e) => e.type));
    const type = types.size === 1 ? [...types][0] : null;
    const left = [];
    if (!sel.length) left.push(...this.pageControls());
    else if (type === "text") left.push(...this.textControls(sel[0]));
    else if (type === "shape") left.push(...this.shapeControls(sel[0]));
    else if (type === "line" || type === "path")
      left.push(...this.strokeControls(sel[0], type));
    else if (type === "image") left.push(...this.imageControls(sel[0]));
    const right = sel.length ? this.commonControls(sel) : [];
    this.root.replaceChildren(
      h("div.tb-group", {}, left),
      h("div.tb-spacer"),
      h("div.tb-group", {}, right),
    );
  }

  pageControls() {
    const page = this.store.activePage;
    const bg = page.background;
    const value = bg.color ?? bg.gradient?.[0] ?? "#ffffff";
    const setBg = (background) =>
      this.store.update(() => (this.store.activePage.background = background));
    const chip = this.colorButton(
      "Background color",
      value,
      (c) => setBg({ color: c }),
      { gradient: (g) => setBg({ gradient: g, angle: 135 }) },
    );
    if (bg.gradient)
      chip.querySelector(".color-chip").style.background =
        `linear-gradient(135deg, ${bg.gradient[0]}, ${bg.gradient[1]})`;
    return [
      chip,
      h("span.tb-hint", {}, "Background"),
      divider(),
      h(
        "span.tb-hint",
        {},
        "Select an element to edit it, or add one from the side panel.",
      ),
    ];
  }

  textControls(el) {
    const fontBtn = h(
      "button.tb-btn.font-btn",
      { title: "Font", style: { fontFamily: `"${el.fontFamily}"` } },
      el.fontFamily,
      h("span", { html: icon("chevronDown", 16) }),
    );
    fontBtn.addEventListener("click", () =>
      openPopover(fontBtn, this.fontList(el.fontFamily)),
    );
    const size = h("input.size-input", {
      value: Math.round(el.fontSize * 10) / 10,
      "aria-label": "Font size",
    });
    size.addEventListener("change", () => {
      const v = Number(size.value);
      if (v > 0) this.set({ fontSize: v });
    });
    const step = (d) => () =>
      this.store.patch(this.ids(), (e) => ({
        fontSize: Math.max(1, Math.round(e.fontSize + d)),
      }));
    const aligns = ["left", "center", "right"];
    const nextAlign = aligns[(aligns.indexOf(el.align) + 1) % 3];
    return [
      fontBtn,
      h(
        "div.size-control",
        {},
        btn("Decrease font size", "minus", step(-1)),
        size,
        btn("Increase font size", "plus", step(1)),
      ),
      this.colorButton(
        "Text color",
        el.color,
        // An outline in the text's own color thickens it; keep them together.
        (c) =>
          this.store.patch(this.ids(), (e) =>
            e.outline?.color === e.color
              ? { color: c, outline: { ...e.outline, color: c } }
              : { color: c },
          ),
        {
          textStyle: true,
        },
      ),
      btn("Bold", "bold", () => this.actions.toggleText("bold"), {
        active: el.bold,
      }),
      btn("Italic", "italic", () => this.actions.toggleText("italic"), {
        active: el.italic,
      }),
      btn(
        "Underline",
        "underline",
        () => this.actions.toggleText("underline"),
        { active: el.underline },
      ),
      btn(
        "Uppercase",
        "uppercase",
        () => this.actions.toggleText("uppercase"),
        { active: el.uppercase },
      ),
      btn(
        `Align ${el.align}`,
        `align${el.align[0].toUpperCase()}${el.align.slice(1)}`,
        () => this.set({ align: nextAlign }),
      ),
      this.popoverButton("Spacing", "spacing", () =>
        h(
          "div.panel-pop",
          {},
          this.slider(
            "Letter spacing",
            el.letterSpacing,
            [-200, 800, 10],
            (v) => ({ letterSpacing: v }),
          ),
          this.slider("Line spacing", el.lineHeight, [0.5, 2.5, 0.05], (v) => ({
            lineHeight: v,
          })),
          this.slider(
            "Width (stretch %)",
            el.stretch ?? 100,
            [50, 200, 1],
            (v) => ({
              stretch: v,
            }),
          ),
          h("h4", {}, "Weight"),
          (() => {
            const current = el.fontWeight ?? (el.bold ? 700 : 400);
            const select = h(
              "select.blend-select",
              { "aria-label": "Font weight" },
              [
                [300, "Light"],
                [400, "Regular"],
                [500, "Medium"],
                [700, "Bold"],
                [800, "Extra bold"],
                [900, "Black"],
              ].map(([v, label]) =>
                h(
                  "option",
                  { value: v, selected: v === current || null },
                  label,
                ),
              ),
            );
            select.addEventListener("change", () => {
              const w = Number(select.value);
              this.set({ fontWeight: w, bold: w >= 700 });
            });
            return select;
          })(),
        ),
      ),
      this.popoverButton(
        "Effects",
        "sparkle",
        () => this.livePanel((r) => this.effectsPanel(r)),
        "Effects",
      ),
    ];
  }

  /** Popover content that rebuilds itself after each change it makes. */
  livePanel(build) {
    const wrap = h("div.panel-pop.effects-pop");
    const refresh = () => {
      if (!this.store.selected.length) return closePopover();
      wrap.replaceChildren(...[build(refresh)].flat());
    };
    this.refreshLive = refresh;
    refresh();
    return wrap;
  }

  /** Small labelled color input that patches one nested field. */
  colorField(label, value, apply) {
    const input = h("input", { type: "color", value, "aria-label": label });
    let started = false;
    input.addEventListener("input", () => {
      if (!started) this.store.checkpoint();
      started = true;
      this.store.patch(this.ids(), apply(input.value), { transient: true });
    });
    input.addEventListener("change", () => (started = false));
    return h("label.color-field", {}, h("span", {}, label), input);
  }

  /** Toggle row: a checkbox that switches an effect on or off. */
  effectToggle(label, on, enable, refresh) {
    const box = h("input", {
      type: "checkbox",
      checked: on || null,
      "aria-label": label,
    });
    box.addEventListener("change", () => {
      this.store.patch(
        this.ids(),
        box.checked ? enable : () => ({ [label.toLowerCase()]: null }),
      );
      refresh();
    });
    return h("label.effect-toggle", {}, box, h("strong", {}, label));
  }

  effectsPanel(refresh) {
    const el = this.store.selected[0];
    const nested = (key, field) => (v) => (e) => ({
      [key]: { ...e[key], [field]: v },
    });
    const max = Math.round(el.fontSize * 0.5) || 50;
    const presets = h(
      "div.effect-presets",
      {},
      TEXT_EFFECTS.map(([name, make]) =>
        h(
          "button.effect-preset",
          {
            onclick: () => {
              this.store.patch(this.ids(), make);
              refresh();
            },
          },
          name,
        ),
      ),
    );
    const out = [h("h4", {}, "Presets"), presets];
    out.push(
      this.effectToggle("Shadow", !!el.shadow, TEXT_EFFECTS[1][1], refresh),
    );
    if (el.shadow)
      out.push(
        this.slider(
          "Offset X",
          Math.round(el.shadow.x),
          [-max, max, 1],
          nested("shadow", "x"),
        ),
        this.slider(
          "Offset Y",
          Math.round(el.shadow.y),
          [-max, max, 1],
          nested("shadow", "y"),
        ),
        this.slider(
          "Blur",
          Math.round(el.shadow.blur),
          [0, max, 1],
          nested("shadow", "blur"),
        ),
        this.slider(
          "Opacity",
          Math.round((el.shadow.opacity ?? 1) * 100),
          [0, 100, 1],
          (v) => nested("shadow", "opacity")(v / 100),
        ),
        this.colorField(
          "Shadow color",
          el.shadow.color,
          nested("shadow", "color"),
        ),
      );
    out.push(
      this.effectToggle("Outline", !!el.outline, TEXT_EFFECTS[3][1], refresh),
    );
    if (el.outline)
      out.push(
        this.slider(
          "Thickness",
          Math.round(el.outline.width),
          [1, Math.max(20, Math.round(el.fontSize * 0.2)), 1],
          nested("outline", "width"),
        ),
        this.colorField(
          "Outline color",
          el.outline.color,
          nested("outline", "color"),
        ),
      );
    out.push(
      this.effectToggle("Distress", !!el.distress, TEXT_EFFECTS[4][1], refresh),
    );
    if (el.distress)
      out.push(
        this.slider(
          "Wear",
          el.distress.amount,
          [0, 100, 1],
          nested("distress", "amount"),
        ),
        this.slider(
          "Texture size",
          el.distress.scale,
          [1, 12, 0.5],
          nested("distress", "scale"),
        ),
        h(
          "button.btn-secondary",
          {
            onclick: () =>
              this.store.patch(this.ids(), (e) => ({
                distress: {
                  ...e.distress,
                  seed: 1 + Math.floor(Math.random() * 9999),
                },
              })),
          },
          "Shuffle texture",
        ),
      );
    return out;
  }

  fontList(currentFont) {
    const search = h("input.search", {
      placeholder: "Search fonts",
      "aria-label": "Search fonts",
    });
    const list = h("div.font-list");
    const fill = () => {
      const q = search.value.toLowerCase();
      const item = (f, role) =>
        h(
          "button.font-item",
          {
            class: `font-item${f === currentFont ? " active" : ""}`,
            style: { fontFamily: `"${f}"` },
            onclick: () => (this.set({ fontFamily: f }), closePopover()),
          },
          f,
          role ? h("small.font-role", {}, role) : null,
        );
      const kit = activeBrand();
      const brand = kit
        ? ["heading", "subheading", "body"]
            .map((role) => [kit.fonts[role], role])
            .filter(([f]) => f && f.toLowerCase().includes(q))
        : [];
      list.replaceChildren(
        ...(brand.length
          ? [
              h("h4.font-group", {}, `Brand fonts · ${kit.name}`),
              ...brand.map(([f, role]) => item(f, role)),
              h("h4.font-group", {}, "All fonts"),
            ]
          : []),
        ...FONTS.filter((f) => f.toLowerCase().includes(q)).map((f) => item(f)),
      );
    };
    search.addEventListener("input", fill);
    fill();
    setTimeout(() => search.focus(), 0);
    return h("div.font-pop", {}, search, list);
  }

  popoverButton(label, iconName, build, text) {
    const button = btn(label, iconName, () => openPopover(button, build()), {
      text,
    });
    return button;
  }

  flipButton() {
    return this.popoverButton(
      "Flip",
      "flip",
      () =>
        h(
          "div.menu",
          {},
          h(
            "button.menu-item",
            {
              onclick: () =>
                this.store.patch(this.ids(), (e) => ({ flipX: !e.flipX })),
            },
            "Flip horizontal",
          ),
          h(
            "button.menu-item",
            {
              onclick: () =>
                this.store.patch(this.ids(), (e) => ({ flipY: !e.flipY })),
            },
            "Flip vertical",
          ),
        ),
      "Flip",
    );
  }

  shapeControls(el) {
    const radius = el.shape === "rect" || el.shape === "rounded";
    const fillBtn = this.colorButton("Fill color", el.fill, (c) =>
      this.set({ fill: c, gradient: null }),
    );
    if (el.gradient)
      fillBtn.querySelector(".color-chip").style.background = gradientCss(
        el.gradient,
      );
    return [
      fillBtn,
      this.popoverButton(
        "Gradient",
        "transparency",
        () => this.livePanel((r) => this.gradientPanel(r)),
        "Gradient",
      ),
      this.popoverButton("Border", "border", () =>
        h(
          "div.panel-pop",
          {},
          this.slider("Border weight", el.strokeWidth, [0, 60, 1], (v) => ({
            strokeWidth: v,
          })),
          radius
            ? this.slider(
                "Corner rounding",
                Math.round(el.radius ?? 0),
                [0, Math.round(Math.min(el.w, el.h) / 2), 1],
                (v) => ({ radius: v }),
              )
            : null,
          h("h4", {}, "Border color"),
          colorPicker({
            value: el.stroke,
            onPick: (c) =>
              this.set({ stroke: c, strokeWidth: el.strokeWidth || 4 }),
          }),
        ),
      ),
      this.flipButton(),
    ];
  }

  gradientPanel(refresh) {
    const el = this.store.selected[0];
    const g = el.gradient;
    const setType = (type) => {
      this.store.patch(this.ids(), (e) =>
        type === "none"
          ? { gradient: null }
          : {
              gradient: e.gradient
                ? { ...e.gradient, type }
                : defaultGradient(type, e.fill),
            },
      );
      refresh();
    };
    const types = h(
      "div.seg",
      {},
      [
        ["none", "Solid"],
        ["linear", "Linear"],
        ["radial", "Radial"],
      ].map(([t, label]) =>
        h(
          "button.seg-btn",
          {
            class: `seg-btn${(g?.type ?? "none") === t ? " active" : ""}`,
            onclick: () => setType(t),
          },
          label,
        ),
      ),
    );
    const out = [h("h4", {}, "Fill type"), types];
    if (!g) return out;
    const stopSet = (i, idx) => (v) => (e) => {
      const stops = e.gradient.stops.map((s) => [...s]);
      stops[i][idx] = v;
      return { gradient: { ...e.gradient, stops } };
    };
    const field = (key) => (v) => (e) => ({
      gradient: { ...e.gradient, [key]: v },
    });
    if (g.type === "linear")
      out.push(
        this.slider("Angle", g.angle ?? 180, [0, 360, 5], field("angle")),
      );
    else
      out.push(
        this.slider(
          "Centre X",
          Math.round((g.cx ?? 0.5) * 100),
          [0, 100, 1],
          (v) => field("cx")(v / 100),
        ),
        this.slider(
          "Centre Y",
          Math.round((g.cy ?? 0.5) * 100),
          [0, 100, 1],
          (v) => field("cy")(v / 100),
        ),
      );
    g.stops.forEach(([offset, color, alpha], i) => {
      out.push(
        h(
          "h4",
          {},
          i === 0
            ? "Start"
            : i === g.stops.length - 1
              ? "End"
              : `Stop ${i + 1}`,
        ),
        this.colorField("Color", color, stopSet(i, 1)),
        this.slider(
          "Opacity",
          Math.round((alpha ?? 1) * 100),
          [0, 100, 1],
          (v) => stopSet(i, 2)(v / 100),
        ),
        this.slider("Position", Math.round(offset * 100), [0, 100, 1], (v) =>
          stopSet(i, 0)(v / 100),
        ),
      );
    });
    return out;
  }

  strokeControls(el, type) {
    const controls = [
      this.colorButton("Line color", el.stroke, (c) => this.set({ stroke: c })),
      this.popoverButton("Line weight", "minus", () =>
        h(
          "div.panel-pop",
          {},
          this.slider("Weight", el.strokeWidth, [1, 80, 1], (v) => ({
            strokeWidth: v,
          })),
        ),
      ),
    ];
    if (type === "line") {
      const styles = ["solid", "dashed", "dotted"];
      const next = styles[(styles.indexOf(el.dash) + 1) % 3];
      controls.push(
        btn("Line style", null, () => this.set({ dash: next }), {
          text: el.dash,
        }),
      );
      controls.push(
        btn(
          "Arrow end",
          "chevronRight",
          () => this.set({ arrowEnd: !el.arrowEnd }),
          { active: el.arrowEnd, text: "Arrow" },
        ),
      );
      controls.push(
        btn(
          "Arrow start",
          "chevronLeft",
          () => this.set({ arrowStart: !el.arrowStart }),
          { active: !!el.arrowStart, text: "Start" },
        ),
      );
    } else {
      controls.push(this.flipButton());
    }
    return controls;
  }

  imageControls(el) {
    return [
      this.popoverButton(
        "Adjust",
        "adjust",
        () =>
          h(
            "div.panel-pop",
            {},
            this.slider("Brightness", el.brightness, [0, 200, 1], (v) => ({
              brightness: v,
            })),
            this.slider("Contrast", el.contrast, [0, 200, 1], (v) => ({
              contrast: v,
            })),
            this.slider("Saturation", el.saturation, [0, 200, 1], (v) => ({
              saturation: v,
            })),
            this.slider("Blur", el.blur, [0, 30, 1], (v) => ({ blur: v })),
            h(
              "button.btn-secondary",
              {
                onclick: () => (
                  this.set({
                    brightness: 100,
                    contrast: 100,
                    saturation: 100,
                    blur: 0,
                  }),
                  closePopover()
                ),
              },
              "Reset adjustments",
            ),
          ),
        "Adjust",
      ),
      this.flipButton(),
      this.popoverButton(
        "Frame shape",
        "image",
        () =>
          h(
            "div.panel-pop",
            {},
            h("h4", {}, "Frame shape"),
            h(
              "div.mask-grid",
              {},
              h(
                "button.mask-btn",
                {
                  class: `mask-btn${el.mask ? "" : " active"}`,
                  title: "No frame",
                  onclick: () => (this.set({ mask: null }), closePopover()),
                },
                "None",
              ),
              ...FRAME_MASKS.map((m) =>
                h("button.mask-btn", {
                  class: `mask-btn${el.mask === m ? " active" : ""}`,
                  title: m,
                  "aria-label": `${m} frame`,
                  onclick: () => (this.set({ mask: m }), closePopover()),
                  html: `<svg viewBox="0 0 28 28" width="28" height="28"><path d="${shapePath({ shape: m, w: 28, h: 28 })}" fill="currentColor" fill-rule="${shapeFillRule(m)}"/></svg>`,
                }),
              ),
            ),
          ),
        el.mask ? "Frame" : "Crop to shape",
      ),
      btn(
        "Set as background",
        "image",
        () => this.hooks.imageToBackground(el),
        { text: "Fill page" },
      ),
    ];
  }

  commonControls(sel) {
    const el = sel[0];
    const locked = sel.every((e) => e.locked);
    return [
      this.popoverButton(
        "Position",
        "position",
        () => this.positionPanel(sel),
        "Position",
      ),
      this.popoverButton("Transparency", "transparency", () =>
        h(
          "div.panel-pop",
          {},
          this.slider(
            "Transparency",
            Math.round(el.opacity * 100),
            [0, 100, 1],
            (v) => ({ opacity: v / 100 }),
          ),
          h("h4", {}, "Blend mode"),
          (() => {
            const select = h(
              "select.blend-select",
              { "aria-label": "Blend mode" },
              BLEND_MODES.map(([value, label]) =>
                h(
                  "option",
                  { value, selected: (el.blend ?? "normal") === value || null },
                  label,
                ),
              ),
            );
            select.addEventListener("change", () =>
              this.set({ blend: select.value }),
            );
            return select;
          })(),
        ),
      ),
      btn(
        locked ? "Unlock" : "Lock",
        locked ? "lock" : "unlock",
        () => this.actions.toggleLock(),
        { active: locked },
      ),
      btn("Duplicate", "copy", () => this.actions.duplicate()),
      btn("Delete", "trash", () => this.actions.remove()),
    ];
  }

  positionPanel(sel) {
    const a = this.actions;
    const arrange = (label, dir) =>
      h("button.menu-item", { onclick: () => a.arrange(dir) }, label);
    const align = (label, edge, iconName) =>
      h(
        "button.align-btn",
        { title: label, onclick: () => a.align(edge) },
        h("span", { html: icon(iconName, 18) }),
        label,
      );
    const children = [
      h("h4", {}, "Arrange"),
      h(
        "div.grid-2",
        {},
        arrange("Forward", "forward"),
        arrange("Backward", "backward"),
        arrange("To front", "front"),
        arrange("To back", "back"),
      ),
      h("h4", {}, sel.length > 1 ? "Align elements" : "Align to page"),
      h(
        "div.grid-2",
        {},
        align("Top", "top", "chevronUp"),
        align("Left", "left", "chevronLeft"),
        align("Middle", "middle", "minus"),
        align("Centre", "center", "alignCenter"),
        align("Bottom", "bottom", "chevronDown"),
        align("Right", "right", "chevronRight"),
      ),
    ];
    if (sel.length === 1)
      children.push(h("h4", {}, "Advanced"), this.geometryInputs(sel[0]));
    return h("div.panel-pop.position-pop", {}, children);
  }

  geometryInputs(el) {
    const field = (label, key) => {
      const input = h("input", {
        value: Math.round(el[key]),
        "aria-label": label,
      });
      input.addEventListener("change", () => {
        const v = Number(input.value);
        if (Number.isFinite(v))
          this.set({ [key]: key === "w" || key === "h" ? Math.max(1, v) : v });
      });
      return h("label.geo-field", {}, h("span", {}, label), input);
    };
    return h(
      "div.grid-2",
      {},
      field("Width", "w"),
      field("Height", "h"),
      field("X", "x"),
      field("Y", "y"),
      field("Rotate", "rotation"),
    );
  }
}
