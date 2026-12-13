(function () {
  var STORAGE_KEY = "lp_theme_colors_v3";

  var DEFAULTS = {
    "--bg": "#FAEAD1",
    "--header-bg": "#FAEAD1",
    "--surface": "#F3DEC0",
    "--paper": "#FFFFFF",
    "--input-bg": "#FBF5EB",
    "--line-bg": "#E7D2B3",
    "--line": "#EAD8BE",
    "--on-bg": "#231F20",
    "--on-bg-soft": "#5C5248",
    "--ink": "#231F20",
    "--ink-soft": "#5C5248",
    "--mint": "#7ABB77",
    "--yellow": "#E6A93F",
    "--pink": "#E85065",
    "--purple": "#E85065",
    "--cyan": "#3A86FE",
    "--orange": "#E85065",
    "--featured-bg": "#3A86FE",
    "--quote-bg": "#E6A93F",
    "--btn-bg": "#3A86FE",
    "--btn-ink": "#FFFFFF"
  };

  var PRESETS = {
    "Pet Promo Warm": Object.assign({}, DEFAULTS),
    "Sky Blue Full": {
      "--bg": "#3A86FE",
      "--header-bg": "#3A86FE",
      "--surface": "#2972E8",
      "--paper": "#FFFFFF",
      "--input-bg": "#F5F8FF",
      "--line-bg": "#5A9BFF",
      "--line": "#DDE6F5",
      "--on-bg": "#FFFFFF",
      "--on-bg-soft": "#E3EEFF",
      "--ink": "#231F20",
      "--ink-soft": "#5C5248",
      "--mint": "#7ABB77",
      "--yellow": "#E6A93F",
      "--pink": "#E85065",
      "--purple": "#E85065",
      "--cyan": "#FAEAD1",
      "--orange": "#E85065",
      "--featured-bg": "#E6A93F",
      "--quote-bg": "#7ABB77",
      "--btn-bg": "#E85065",
      "--btn-ink": "#FFFFFF"
    },
    "Coral Rose Full": {
      "--bg": "#E85065",
      "--header-bg": "#E85065",
      "--surface": "#D43F54",
      "--paper": "#FFFFFF",
      "--input-bg": "#FFF6F7",
      "--line-bg": "#F27385",
      "--line": "#F2D5DA",
      "--on-bg": "#FFFFFF",
      "--on-bg-soft": "#FFE5E9",
      "--ink": "#231F20",
      "--ink-soft": "#5C5248",
      "--mint": "#7ABB77",
      "--yellow": "#E6A93F",
      "--pink": "#FAEAD1",
      "--purple": "#3A86FE",
      "--cyan": "#3A86FE",
      "--orange": "#E6A93F",
      "--featured-bg": "#3A86FE",
      "--quote-bg": "#E6A93F",
      "--btn-bg": "#231F20",
      "--btn-ink": "#FFFFFF"
    },
    "Hooligan Dark": {
      "--bg": "#0C0021",
      "--header-bg": "#0C0021",
      "--surface": "#141435",
      "--paper": "#161136",
      "--input-bg": "#0C0021",
      "--line-bg": "#2C2C49",
      "--line": "#2C2C49",
      "--on-bg": "#FFFFFF",
      "--on-bg-soft": "#B9B4D4",
      "--ink": "#FFFFFF",
      "--ink-soft": "#B9B4D4",
      "--mint": "#00FF90",
      "--yellow": "#FFBB00",
      "--pink": "#D800FF",
      "--purple": "#1A0046",
      "--cyan": "#1EB8FF",
      "--orange": "#FF5B1B",
      "--featured-bg": "#1A0046",
      "--quote-bg": "#141435",
      "--btn-bg": "#FF5B1B",
      "--btn-ink": "#FFFFFF"
    },
    "Nex Dark": {
      "--bg": "#1D1F23",
      "--header-bg": "#1D1F23",
      "--surface": "#282B31",
      "--paper": "#FFFFFF",
      "--input-bg": "#F4F5F7",
      "--line-bg": "#32363E",
      "--line": "#E3E6EC",
      "--on-bg": "#FFFFFF",
      "--on-bg-soft": "#C8CDD6",
      "--ink": "#1D1F23",
      "--ink-soft": "#4B505A",
      "--mint": "#00E096",
      "--yellow": "#FEBE00",
      "--pink": "#F4A4FF",
      "--purple": "#573AFF",
      "--cyan": "#00CCFF",
      "--orange": "#FF551A",
      "--featured-bg": "#F4A4FF",
      "--quote-bg": "#FEBE00",
      "--btn-bg": "#00E096",
      "--btn-ink": "#1D1F23"
    }
  };

  var GROUPS = [
    {
      title: "Canvas & Surfaces",
      items: [
        ["--bg", "Page background"],
        ["--header-bg", "Header background"],
        ["--surface", "Steps / FAQ panels"],
        ["--paper", "Product cards & form"],
        ["--input-bg", "Form input fields"],
        ["--line-bg", "Page dividers"],
        ["--line", "Card & form borders"]
      ]
    },
    {
      title: "Typography",
      items: [
        ["--on-bg", "Page headings & text"],
        ["--on-bg-soft", "Page muted text"],
        ["--ink", "Card headings & text"],
        ["--ink-soft", "Card muted text"]
      ]
    },
    {
      title: "Buttons & Hero Blocks",
      items: [
        ["--btn-bg", "Primary button fill"],
        ["--btn-ink", "Primary button text"],
        ["--featured-bg", "Featured case panel"],
        ["--quote-bg", "Quote banner panel"]
      ]
    },
    {
      title: "Brand Accent Colors",
      items: [
        ["--cyan", "Sky blue accent"],
        ["--yellow", "Honey amber accent"],
        ["--mint", "Meadow green accent"],
        ["--orange", "Coral rose accent"],
        ["--pink", "Secondary rose accent"],
        ["--purple", "Clinic card fill"]
      ]
    }
  ];

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      return Object.assign({}, DEFAULTS, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  var state = loadSaved();

  function applyVar(name, val) {
    document.documentElement.style.setProperty(name, val);
    if (name === "--bg") {
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", val);
    }
  }

  function applyAll(s) {
    Object.keys(s).forEach(function (k) {
      applyVar(k, s[k]);
    });
  }

  applyAll(state);

  function normalizeHex(val) {
    var v = val.trim();
    if (!v.startsWith("#")) v = "#" + v;
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
      v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    }
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
  }

  function mountUI() {
    var style = document.createElement("style");
    style.textContent = [
      "@media print{#lp-ce-fab,#lp-ce-panel{display:none !important}}",
      "#lp-ce-fab{position:fixed;right:20px;bottom:20px;z-index:9998;display:flex;align-items:center;gap:9px;padding:12px 18px;border-radius:999px;border:2px solid #231F20;background:#FFFFFF;color:#231F20;font:800 13px/1 'Open Sans',system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;box-shadow:0 8px 24px rgba(35,31,32,.2);transition:transform .16s ease}",
      "#lp-ce-fab:hover{transform:translateY(-2px)}",
      "#lp-ce-fab .sws{display:flex;gap:3px}",
      "#lp-ce-fab .sws i{width:10px;height:10px;border-radius:50%;display:block}",
      "#lp-ce-panel{position:fixed;right:20px;bottom:74px;z-index:9999;width:min(360px,calc(100vw - 32px));max-height:min(78vh,680px);display:flex;flex-direction:column;background:#231F20;color:#FFFFFF;border:2px solid #3B3537;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.45);font-family:'Open Sans',system-ui,sans-serif;overflow:hidden}",
      "#lp-ce-panel[hidden]{display:none}",
      ".lp-ce-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #3B3537;background:#1A1718}",
      ".lp-ce-head strong{font-size:13px;letter-spacing:.1em;text-transform:uppercase;font-weight:800}",
      ".lp-ce-x{background:#3B3537;color:#FFFFFF;border:0;width:28px;height:28px;border-radius:999px;font-size:16px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}",
      ".lp-ce-x:hover{background:#E85065;color:#FFFFFF}",
      ".lp-ce-body{overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:16px}",
      ".lp-ce-presets{display:flex;flex-wrap:wrap;gap:6px}",
      ".lp-ce-pre{border:1px solid #474143;background:#2E292B;color:#FFFFFF;padding:6px 10px;border-radius:999px;font:700 11px/1 'Open Sans',system-ui,sans-serif;cursor:pointer;transition:background .12s,color .12s,border-color .12s}",
      ".lp-ce-pre:hover{background:#3A86FE;color:#FFFFFF;border-color:#3A86FE}",
      ".lp-ce-grp h4{margin:0 0 8px;font:800 10px/1 'Open Sans',system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B8AFA8}",
      ".lp-ce-list{display:flex;flex-direction:column;gap:7px}",
      ".lp-ce-row{display:grid;grid-template-columns:1fr 32px 76px;gap:8px;align-items:center}",
      ".lp-ce-row label{margin:0;font-size:12px;font-weight:600;color:#F3ECE6;text-transform:none;letter-spacing:0}",
      ".lp-ce-row input[type=color]{width:32px;height:28px;padding:0;border:2px solid #474143;border-radius:7px;background:transparent;cursor:pointer}",
      ".lp-ce-row input[type=color]::-webkit-color-swatch-wrapper{padding:0}",
      ".lp-ce-row input[type=color]::-webkit-color-swatch{border:0;border-radius:5px}",
      ".lp-ce-row input[type=text]{width:76px;padding:5px 7px;border:1px solid #474143;border-radius:7px;background:#2E292B;color:#FFFFFF;font:600 11px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase}",
      ".lp-ce-row input[type=text]:focus{outline:2px solid #3A86FE;border-color:#3A86FE;background:#1A1718}",
      ".lp-ce-foot{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #3B3537;background:#1A1718}",
      ".lp-ce-btn{flex:1;border:0;border-radius:999px;padding:10px 12px;font:800 11px/1 'Open Sans',system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}",
      ".lp-ce-copy{background:#7ABB77;color:#231F20}",
      ".lp-ce-copy:hover{background:#E6A93F}",
      ".lp-ce-reset{background:#3B3537;color:#FFFFFF}",
      ".lp-ce-reset:hover{background:#E85065;color:#FFFFFF}"
    ].join("\n");
    document.head.appendChild(style);

    var fab = document.createElement("button");
    fab.id = "lp-ce-fab";
    fab.type = "button";
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-controls", "lp-ce-panel");
    fab.innerHTML =
      '<span class="sws"><i style="background:#3A86FE"></i><i style="background:#E6A93F"></i><i style="background:#7ABB77"></i><i style="background:#E85065"></i></span><span>Colors</span>';

    var panel = document.createElement("aside");
    panel.id = "lp-ce-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Page color controls");

    var head = document.createElement("div");
    head.className = "lp-ce-head";
    head.innerHTML = '<strong>Color Studio</strong><button type="button" class="lp-ce-x" aria-label="Close color studio">&times;</button>';

    var body = document.createElement("div");
    body.className = "lp-ce-body";

    var preWrap = document.createElement("div");
    preWrap.className = "lp-ce-grp";
    preWrap.innerHTML = '<h4>Quick Presets</h4><div class="lp-ce-presets"></div>';
    var preRow = preWrap.querySelector(".lp-ce-presets");

    var inputsByVar = {};

    function syncInputs() {
      Object.keys(inputsByVar).forEach(function (k) {
        var pair = inputsByVar[k];
        var hex = normalizeHex(state[k]) || DEFAULTS[k];
        pair.color.value = hex;
        pair.text.value = hex;
      });
    }

    Object.keys(PRESETS).forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lp-ce-pre";
      b.textContent = name;
      b.addEventListener("click", function () {
        state = Object.assign({}, PRESETS[name]);
        applyAll(state);
        saveState(state);
        syncInputs();
      });
      preRow.appendChild(b);
    });
    body.appendChild(preWrap);

    GROUPS.forEach(function (g) {
      var grp = document.createElement("div");
      grp.className = "lp-ce-grp";
      var h4 = document.createElement("h4");
      h4.textContent = g.title;
      grp.appendChild(h4);

      var list = document.createElement("div");
      list.className = "lp-ce-list";

      g.items.forEach(function (item) {
        var varName = item[0];
        var labelText = item[1];
        var row = document.createElement("div");
        row.className = "lp-ce-row";

        var id = "lp-ce-" + varName.slice(2);
        var lbl = document.createElement("label");
        lbl.setAttribute("for", id);
        lbl.textContent = labelText;

        var cIn = document.createElement("input");
        cIn.type = "color";
        cIn.id = id;
        cIn.value = normalizeHex(state[varName]) || DEFAULTS[varName];

        var tIn = document.createElement("input");
        tIn.type = "text";
        tIn.value = cIn.value;
        tIn.setAttribute("aria-label", labelText + " hex value");

        function updateColor(hex) {
          state[varName] = hex;
          applyVar(varName, hex);
          saveState(state);
        }

        cIn.addEventListener("input", function () {
          var hex = cIn.value.toUpperCase();
          tIn.value = hex;
          updateColor(hex);
        });

        tIn.addEventListener("input", function () {
          var hex = normalizeHex(tIn.value);
          if (hex) {
            cIn.value = hex;
            updateColor(hex);
          }
        });

        tIn.addEventListener("blur", function () {
          tIn.value = cIn.value.toUpperCase();
        });

        inputsByVar[varName] = { color: cIn, text: tIn };
        row.appendChild(lbl);
        row.appendChild(cIn);
        row.appendChild(tIn);
        list.appendChild(row);
      });

      grp.appendChild(list);
      body.appendChild(grp);
    });

    var foot = document.createElement("div");
    foot.className = "lp-ce-foot";
    foot.innerHTML =
      '<button type="button" class="lp-ce-btn lp-ce-copy">Copy CSS</button>' +
      '<button type="button" class="lp-ce-btn lp-ce-reset">Reset</button>';

    var copyBtn = foot.querySelector(".lp-ce-copy");
    var resetBtn = foot.querySelector(".lp-ce-reset");

    copyBtn.addEventListener("click", function () {
      var lines = [":root {"];
      Object.keys(DEFAULTS).forEach(function (k) {
        lines.push("  " + k + ": " + state[k] + ";");
      });
      lines.push("}");
      var css = lines.join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(css).then(function () {
          copyBtn.textContent = "Copied!";
          setTimeout(function () { copyBtn.textContent = "Copy CSS"; }, 1600);
        });
      } else {
        window.prompt("Copy your CSS palette:", css);
      }
    });

    resetBtn.addEventListener("click", function () {
      state = Object.assign({}, DEFAULTS);
      applyAll(state);
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      syncInputs();
    });

    function toggle(open) {
      var isOpen = typeof open === "boolean" ? open : panel.hidden;
      panel.hidden = !isOpen;
      fab.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }

    fab.addEventListener("click", function () { toggle(); });
    head.querySelector(".lp-ce-x").addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) toggle(false);
    });

    panel.appendChild(head);
    panel.appendChild(body);
    panel.appendChild(foot);
    document.body.appendChild(fab);
    document.body.appendChild(panel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
})();
