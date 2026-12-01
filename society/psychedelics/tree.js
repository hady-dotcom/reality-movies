/* Psychedelic History Archive people tree. No network, no libraries. */
(function () {
  "use strict";

  var DATA = window.TREE;
  if (!DATA || !DATA.people) return;

  var COLUMNS = [
    { id: "bce", label: "Before 1", test: function (y) { return y != null && y < 1; } },
    { id: "e1", label: "1–1499", test: function (y) { return y != null && y >= 1 && y < 1500; } },
    { id: "e16", label: "1500–1699", test: function (y) { return y != null && y >= 1500 && y < 1700; } },
    { id: "e17", label: "1700–1799", test: function (y) { return y != null && y >= 1700 && y < 1800; } },
    { id: "e180", label: "1800–1849", test: function (y) { return y != null && y >= 1800 && y < 1850; } },
    { id: "e185", label: "1850–1899", test: function (y) { return y != null && y >= 1850 && y < 1900; } },
    { id: "e190", label: "1900–1919", test: function (y) { return y != null && y >= 1900 && y < 1920; } },
    { id: "e192", label: "1920–1939", test: function (y) { return y != null && y >= 1920 && y < 1940; } },
    { id: "e194", label: "1940–1959", test: function (y) { return y != null && y >= 1940 && y < 1960; } },
    { id: "e196", label: "1960–1969", test: function (y) { return y != null && y >= 1960 && y < 1970; } },
    { id: "e197", label: "1970–1989", test: function (y) { return y != null && y >= 1970 && y < 1990; } },
    { id: "e199", label: "1990–", test: function (y) { return y != null && y >= 1990; } },
    { id: "na", label: "Year not given", test: function (y) { return y == null; } }
  ];

  var COL_W = 168;
  var ROW_H = 92;
  var TOP = 52;
  var SIDE = 36;
  var R = 22; /* 44px disc */

  var people = DATA.people.slice();
  var byId = {};
  people.forEach(function (p) { byId[p.id] = p; });

  var personEdges = DATA.edges.filter(function (e) {
    return e.to_kind === "person" && byId[e.from] && byId[e.to];
  });
  var allEdges = DATA.edges.filter(function (e) {
    return byId[e.from] || byId[e.to];
  });

  function adj() {
    var g = {};
    people.forEach(function (p) { g[p.id] = []; });
    personEdges.forEach(function (e) {
      g[e.from].push(e.to);
      g[e.to].push(e.from);
    });
    return g;
  }

  function components() {
    var g = adj();
    var seen = {};
    var comps = [];
    people.forEach(function (p) {
      if (seen[p.id]) return;
      var stack = [p.id], comp = [];
      seen[p.id] = true;
      while (stack.length) {
        var id = stack.pop();
        comp.push(id);
        (g[id] || []).forEach(function (n) {
          if (!seen[n]) { seen[n] = true; stack.push(n); }
        });
      }
      comps.push(comp);
    });
    comps.sort(function (a, b) { return b.length - a.length; });
    var rank = {};
    comps.forEach(function (c, i) {
      c.forEach(function (id) { rank[id] = i; });
    });
    return rank;
  }

  var compRank = components();

  function colOfYear(p) {
    for (var i = 0; i < COLUMNS.length; i++) {
      if (COLUMNS[i].test(p.timeline_year)) return i;
    }
    return COLUMNS.length - 1;
  }

  function colOf(p) {
    if (p.in_archive) return colOfYear(p);
    /* Mentioned people have no archive year: sit in the column of those who name them. */
    var cols = [];
    personEdges.forEach(function (e) {
      var other = null;
      if (e.from === p.id) other = byId[e.to];
      else if (e.to === p.id) other = byId[e.from];
      if (other && other.in_archive) cols.push(colOfYear(other));
    });
    if (!cols.length) return COLUMNS.length - 1;
    cols.sort(function (a, b) { return a - b; });
    return cols[Math.floor(cols.length / 2)];
  }

  function layout() {
    var buckets = COLUMNS.map(function () { return []; });
    people.forEach(function (p) { buckets[colOf(p)].push(p); });
    buckets.forEach(function (list) {
      list.sort(function (a, b) {
        if (compRank[a.id] !== compRank[b.id]) return compRank[a.id] - compRank[b.id];
        var ay = a.timeline_year, by = b.timeline_year;
        if (ay != null && by != null && ay !== by) return ay - by;
        return a.name.localeCompare(b.name);
      });
    });
    /* A few barycentre passes so related people sit nearer in Y. */
    var posY = {};
    buckets.forEach(function (list) {
      list.forEach(function (p, i) { posY[p.id] = i; });
    });
    var g = adj();
    for (var pass = 0; pass < 6; pass++) {
      buckets.forEach(function (list) {
        list.forEach(function (p) {
          var ns = g[p.id] || [];
          if (!ns.length) return;
          var s = 0, n = 0;
          ns.forEach(function (id) {
            if (posY[id] != null) { s += posY[id]; n++; }
          });
          if (n) p._pref = s / n;
          else p._pref = posY[p.id];
        });
        list.sort(function (a, b) {
          if (compRank[a.id] !== compRank[b.id]) return compRank[a.id] - compRank[b.id];
          return (a._pref || 0) - (b._pref || 0);
        });
        list.forEach(function (p, i) { posY[p.id] = i; });
      });
    }
    var maxRows = 0;
    buckets.forEach(function (list, ci) {
      var x = SIDE + ci * COL_W + COL_W / 2;
      list.forEach(function (p, i) {
        p._x = x;
        p._y = TOP + 28 + i * ROW_H;
        p._col = ci;
      });
      maxRows = Math.max(maxRows, list.length);
    });
    return {
      buckets: buckets,
      width: SIDE * 2 + COLUMNS.length * COL_W,
      height: TOP + 28 + maxRows * ROW_H + 48
    };
  }

  var L = layout();
  var svg = document.getElementById("graph");
  var stage = document.getElementById("stage");
  var wrap = document.getElementById("stage-wrap");

  function nsEl(name, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") el.textContent = attrs[k];
      else el.setAttribute(k, attrs[k]);
    });
    return el;
  }

  function wrapName(name, max, lines) {
    var words = name.split(/\s+/);
    var out = [], cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (t.length > max && cur) { out.push(cur); cur = w; }
      else cur = t;
    });
    if (cur) out.push(cur);
    if (out.length > lines) {
      out = out.slice(0, lines);
      out[lines - 1] = out[lines - 1].replace(/[,:]?$/, "") + "…";
    }
    return out;
  }

  function yearLabel(p) {
    var y = p.years || {};
    if (y.kind === "birth_death") {
      if (y.birth != null && y.death != null) return y.birth + "–" + y.death;
      if (y.birth != null && y.death == null) return "b. " + y.birth;
    }
    if (y.header) return String(y.header);
    return "Year not given";
  }

  function kindClass(p) {
    if (!p.in_archive) return "mentioned";
    return "kind-" + (p.timeline_kind || "unknown");
  }

  /* -- draw -- */
  var world = nsEl("g", { id: "world" });
  var gCols = nsEl("g", { class: "cols" });
  var gEdges = nsEl("g", { class: "edges" });
  var gNodes = nsEl("g", { class: "nodes" });
  world.appendChild(gCols);
  world.appendChild(gEdges);
  world.appendChild(gNodes);
  svg.appendChild(world);
  function sizeSvg() {
    var box = stage.getBoundingClientRect();
    var w = Math.max(1, Math.round(box.width));
    var h = Math.max(1, Math.round(box.height));
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("preserveAspectRatio", "xMinYMin meet");
  }
  sizeSvg();

  L.buckets.forEach(function (list, i) {
    var x = SIDE + i * COL_W;
    if (i % 2 === 0) {
      gCols.appendChild(nsEl("rect", {
        class: "col-band", x: x, y: 0, width: COL_W, height: L.height
      }));
    }
    gCols.appendChild(nsEl("line", {
      class: "col-rule",
      x1: x, y1: 0, x2: x, y2: L.height
    }));
    var lab = nsEl("text", {
      class: "col-label",
      x: x + COL_W / 2,
      y: 28,
      "text-anchor": "middle"
    });
    lab.textContent = COLUMNS[i].label;
    gCols.appendChild(lab);
  });
  gCols.appendChild(nsEl("line", {
    class: "col-rule",
    x1: SIDE + COLUMNS.length * COL_W, y1: 0,
    x2: SIDE + COLUMNS.length * COL_W, y2: L.height
  }));

  function edgePath(a, b) {
    var x1 = a._x, y1 = a._y, x2 = b._x, y2 = b._y;
    var dx = x2 - x1;
    var mid = x1 + dx / 2;
    var c1x = x1 + Math.max(36, Math.abs(dx) * 0.35);
    var c2x = x2 - Math.max(36, Math.abs(dx) * 0.35);
    if (Math.abs(dx) < 8) {
      /* same column: bow out */
      var bow = (y2 >= y1 ? 1 : -1) * 28 + (a._col % 2 ? 18 : -18);
      return "M " + x1 + " " + y1 + " C " + (x1 + bow) + " " + y1 + ", " + (x2 + bow) + " " + y2 + ", " + x2 + " " + y2;
    }
    return "M " + x1 + " " + y1 + " C " + c1x + " " + y1 + ", " + c2x + " " + y2 + ", " + x2 + " " + y2;
  }

  var edgeEls = [];
  personEdges.forEach(function (e) {
    var a = byId[e.from], b = byId[e.to];
    if (!a || !b) return;
    var cls = "edge " + e.type + (e.thin ? " thin" : "");
    var attrs = { class: cls, d: edgePath(a, b) };
    if (e.type === "trained_under") {
      /* arrow from mentor (to) toward trainee (from), since trained_under is trainee→mentor in data?
         Data: from=del Pozo, to=Cannon, type trained_under.
         We want arrow mentor → trainee, so Cannon → del Pozo, marker at del Pozo end.
         Path is currently a._x to b._x (from → to), so reverse it. */
      attrs.d = edgePath(b, a);
      attrs["marker-end"] = "url(#arrow-mentor)";
    } else if (e.type === "influenced") {
      /* from influencer to influenced: Barron → Leary, already from→to */
      attrs["marker-end"] = "url(#arrow-influenced)";
    }
    var path = nsEl("path", attrs);
    path._edge = e;
    gEdges.appendChild(path);
    edgeEls.push(path);
  });

  var nodeEls = {};
  people.forEach(function (p) {
    var g = nsEl("g", {
      class: "node " + kindClass(p) + (p.in_archive ? "" : " mentioned"),
      transform: "translate(" + p._x + "," + p._y + ")",
      tabindex: "0",
      role: "button",
      "aria-label": p.name
    });
    g._person = p;
    g.appendChild(nsEl("circle", { class: "halo", r: 26, cx: 0, cy: 0 }));
    g.appendChild(nsEl("circle", { class: "disc", r: R, cx: 0, cy: 0 }));
    var mon = nsEl("text", { class: "mono", x: 0, y: 1 });
    mon.textContent = p.initials || "?";
    g.appendChild(mon);
    var lines = wrapName(p.name, 16, 2);
    lines.forEach(function (ln, i) {
      var t = nsEl("text", { class: "nm", x: 0, y: R + 16 + i * 13 });
      t.textContent = ln;
      g.appendChild(t);
    });
    var yt = nsEl("text", { class: "yr", x: 0, y: R + 16 + lines.length * 13 + 2 });
    yt.textContent = yearLabel(p);
    g.appendChild(yt);
    gNodes.appendChild(g);
    nodeEls[p.id] = g;
  });

  /* -- camera (pan / zoom) -- */
  var cam = { x: 0, y: 0, k: 1 };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function applyCam() {
    world.setAttribute("transform", "translate(" + cam.x + "," + cam.y + ") scale(" + cam.k + ")");
  }

  function fitAll() {
    var box = stage.getBoundingClientRect();
    var pad = 12;
    var kx = (box.width - pad * 2) / L.width;
    var ky = (box.height - pad * 2) / L.height;
    var k = Math.min(kx, ky, 1.35);
    if (!isFinite(k) || k <= 0) k = 0.4;
    cam.k = k;
    cam.x = (box.width - L.width * k) / 2;
    cam.y = pad;
    applyCam();
  }

  function zoomAt(cx, cy, factor) {
    var nk = Math.min(2.8, Math.max(0.22, cam.k * factor));
    var sx = (cx - cam.x) / cam.k;
    var sy = (cy - cam.y) / cam.k;
    cam.k = nk;
    cam.x = cx - sx * cam.k;
    cam.y = cy - sy * cam.k;
    applyCam();
  }

  function panTo(p, highlight) {
    var box = stage.getBoundingClientRect();
    cam.k = 1;
    cam.x = box.width / 2 - p._x * cam.k;
    cam.y = Math.max(16, box.height * 0.38) - p._y * cam.k;
    applyCam();
    if (highlight) selectPerson(p.id, false);
  }

  function viewPair(a, b) {
    var box = stage.getBoundingClientRect();
    var pad = 90;
    var w = Math.abs(a._x - b._x) + pad * 2;
    var h = Math.abs(a._y - b._y) + pad * 2;
    var k = Math.min(box.width / Math.max(w, 1), box.height / Math.max(h, 1), 1.25);
    if (!isFinite(k) || k <= 0) k = 1;
    cam.k = k;
    var midX = (a._x + b._x) / 2;
    var midY = (a._y + b._y) / 2;
    cam.x = box.width / 2 - midX * k;
    cam.y = box.height / 2 - midY * k;
    applyCam();
  }

  function startReadable() {
    var focus = byId["timothy-leary"] || people.filter(function (p) {
      return p.in_archive && p.timeline_year != null && p.timeline_year >= 1900 && p.timeline_year < 1970;
    })[0] || people[0];
    panTo(focus, false);
  }

  /* pointers */
  var drag = null;
  var pointers = new Map();
  var lastPinch = 0;

  stage.addEventListener("pointerdown", function (ev) {
    if (ev.target.closest && ev.target.closest(".node")) return;
    stage.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.size === 1) {
      drag = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y };
      stage.classList.add("drag");
    } else if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      drag = null;
    }
  });
  stage.addEventListener("pointermove", function (ev) {
    if (!pointers.has(ev.pointerId)) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinch > 0 && dist > 0) {
        var rect = stage.getBoundingClientRect();
        var mx = (pts[0].x + pts[1].x) / 2 - rect.left;
        var my = (pts[0].y + pts[1].y) / 2 - rect.top;
        zoomAt(mx, my, dist / lastPinch);
      }
      lastPinch = dist;
      return;
    }
    if (!drag) return;
    cam.x = drag.cx + (ev.clientX - drag.x);
    cam.y = drag.cy + (ev.clientY - drag.y);
    applyCam();
  });
  function endPtr(ev) {
    pointers.delete(ev.pointerId);
    if (pointers.size < 2) lastPinch = 0;
    if (pointers.size === 0) {
      drag = null;
      stage.classList.remove("drag");
    }
  }
  stage.addEventListener("pointerup", endPtr);
  stage.addEventListener("pointercancel", endPtr);
  stage.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    var rect = stage.getBoundingClientRect();
    var f = ev.deltaY > 0 ? 0.92 : 1.08;
    zoomAt(ev.clientX - rect.left, ev.clientY - rect.top, f);
  }, { passive: false });

  document.getElementById("fit").addEventListener("click", fitAll);

  /* -- filter / search -- */
  var mode = "all"; /* all | mentor */
  var query = "";
  var selected = null;

  function isMentorEdge(e) {
    return e.type === "trained_under" || e.type === "mentor" || e.type === "student";
  }

  function matchesQuery(p) {
    if (!query) return true;
    var q = query;
    return (p.name.toLowerCase().indexOf(q) !== -1) ||
      (p.initials && p.initials.toLowerCase().indexOf(q) !== -1) ||
      (p.role_text && p.role_text.toLowerCase().indexOf(q) !== -1);
  }

  function applyFilter() {
    var mentorIds = {};
    personEdges.forEach(function (e) {
      if (isMentorEdge(e)) { mentorIds[e.from] = true; mentorIds[e.to] = true; }
    });
    people.forEach(function (p) {
      var el = nodeEls[p.id];
      var hit = matchesQuery(p);
      var show = true;
      if (mode === "mentor") show = !!mentorIds[p.id];
      el.classList.toggle("dim", !show || (query && !hit));
      el.classList.toggle("hit", !!(query && hit));
      el.setAttribute("aria-hidden", (!show).toString());
    });
    edgeEls.forEach(function (path) {
      var e = path._edge;
      var ok = mode === "all" || isMentorEdge(e);
      if (query) {
        var a = matchesQuery(byId[e.from]);
        var b = matchesQuery(byId[e.to]);
        if (!a && !b) ok = false;
      }
      path.classList.toggle("dim", !ok);
    });
  }

  document.getElementById("f-all").addEventListener("click", function () {
    mode = "all";
    this.classList.add("on"); this.setAttribute("aria-pressed", "true");
    var o = document.getElementById("f-mentor");
    o.classList.remove("on"); o.setAttribute("aria-pressed", "false");
    applyFilter();
  });
  document.getElementById("f-mentor").addEventListener("click", function () {
    mode = "mentor";
    this.classList.add("on"); this.setAttribute("aria-pressed", "true");
    var o = document.getElementById("f-all");
    o.classList.remove("on"); o.setAttribute("aria-pressed", "false");
    applyFilter();
    var me = personEdges.filter(isMentorEdge)[0];
    if (me && byId[me.from] && byId[me.to]) viewPair(byId[me.from], byId[me.to]);
  });
  var qInput = document.getElementById("q");
  qInput.addEventListener("input", function () {
    query = (this.value || "").trim().toLowerCase();
    applyFilter();
  });
  qInput.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter") return;
    ev.preventDefault();
    var hits = people.filter(matchesQuery);
    if (hits.length) {
      panTo(hits[0], true);
      openCard(hits[0]);
    }
  });

  /* -- card -- */
  var sheet = document.getElementById("sheet");
  var sheetBody = document.getElementById("sheet-body");
  var sheetCard = sheet.querySelector(".sheet-card");
  var lastFocus = null;

  function relKindLabel(t) {
    if (t === "trained_under") return "Trained under";
    if (t === "mentor") return "Mentor";
    if (t === "student") return "Student or trainee";
    if (t === "influenced") return "Influenced";
    if (t === "introduced") return "Introduced";
    if (t === "supplied") return "Supplied";
    if (t === "collaborated") return "Collaborated";
    return t;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function relationsFor(p) {
    return allEdges.filter(function (e) {
      return e.from === p.id || e.to === p.id;
    });
  }

  function datesBlock(p) {
    var y = p.years || {};
    var bits = [];
    if (y.kind === "birth_death") {
      if (y.born_raw && y.died_raw) bits.push(esc(y.born_raw) + " – " + esc(y.died_raw));
      else if (y.birth != null && y.death != null) bits.push(esc(y.birth) + "–" + esc(y.death));
      else if (y.birth != null) bits.push("Born " + esc(y.birth) + (y.death == null && /-\s*$/.test(y.header || "") ? " (no death year on the page)" : ""));
    } else if (y.header) {
      bits.push("Years on the page: " + esc(y.header));
    } else {
      bits.push("No year given on the archive page.");
    }
    if (p.role_text) bits.push(esc(p.role_text));
    return bits.join(" · ");
  }

  function openCard(p) {
    lastFocus = document.activeElement;
    selected = p.id;
    Object.keys(nodeEls).forEach(function (id) {
      nodeEls[id].classList.toggle("sel", id === p.id);
    });
    var rels = relationsFor(p);
    var html = "";
    html += '<div class="mono-lg' + (p.in_archive ? "" : " mentioned") + '">' + esc(p.initials) + "</div>";
    html += '<h2 id="sheet-name">' + esc(p.name) + "</h2>";
    html += '<p class="sheet-meta">' + datesBlock(p) + "</p>";
    if (p.one_line) html += '<p class="sheet-bio">' + esc(p.one_line) + "</p>";
    if (yNote(p)) html += '<p class="sheet-note">' + esc(yNote(p)) + "</p>";
    if (!p.in_archive) {
      html += '<p class="sheet-note">Mentioned on an archive biography page. The archive has no biography page of its own for this person.</p>';
    }
    if (p.tags && p.tags.length) {
      html += '<div class="chip-row">' + p.tags.map(function (t) {
        return '<span class="chip">' + esc(t) + "</span>";
      }).join("") + "</div>";
    }
    html += '<h3 class="rels-h">Relations</h3>';
    if (!rels.length) {
      html += '<p class="sheet-note">No relationship is stated on the archive pages we read.</p>';
    } else {
      html += '<ul class="rels">';
      rels.forEach(function (e) {
        var otherId = e.from === p.id ? e.to : e.from;
        var otherName = e.from === p.id ? e.to_name : e.from_name;
        var dir;
        if (e.type === "trained_under") {
          dir = e.from === p.id ? ("Trained under " + otherName) : ("Mentor of " + otherName);
        } else if (e.type === "influenced") {
          dir = e.from === p.id ? ("Influenced " + otherName) : ("Influenced by " + otherName);
        } else {
          dir = relKindLabel(e.type) + " · " + otherName;
        }
        if (e.to_kind !== "person") dir = relKindLabel(e.type) + " · " + e.to_name;
        html += '<li class="rel">';
        html += '<div class="kind">' + esc(relKindLabel(e.type)) + (e.thin ? " · thin evidence" : "") + "</div>";
        html += '<p class="who">' + esc(dir) + "</p>";
        (e.quotes || [e.quote]).forEach(function (q) {
          html += "<blockquote>" + esc(q) + "</blockquote>";
        });
        if (e.thin) html += '<p class="thin-flag">Thin evidence: the page does not state a firm working relationship, only a looser tie.</p>';
        (e.urls || [e.url]).forEach(function (u, i) {
          if (!u) return;
          html += '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Receipt' + (e.urls && e.urls.length > 1 ? " " + (i + 1) : "") + " on the archive page</a> ";
        });
        if (otherId && byId[otherId] && e.to_kind === "person") {
          html += '<a href="#" data-go="' + esc(otherId) + '">Open ' + esc(otherName) + " on this tree</a>";
        }
        html += "</li>";
      });
      html += "</ul>";
    }
    if (p.bio_url) {
      html += '<p style="margin:16px 0 0"><a href="' + esc(p.bio_url) + '" target="_blank" rel="noopener noreferrer">Open the archive biography</a></p>';
    }
    sheetBody.innerHTML = html;
    sheet.hidden = false;
    document.getElementById("sheet-close").focus();
    sheetBody.querySelectorAll("[data-go]").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        var t = byId[a.getAttribute("data-go")];
        if (t) { panTo(t, true); openCard(t); }
      });
    });
  }

  function yNote(p) {
    return (p.years && p.years.note) || "";
  }

  function closeCard() {
    sheet.hidden = true;
    selected = null;
    Object.keys(nodeEls).forEach(function (id) { nodeEls[id].classList.remove("sel"); });
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function selectPerson(id, open) {
    var p = byId[id];
    if (!p) return;
    if (open !== false) openCard(p);
  }

  document.getElementById("sheet-close").addEventListener("click", closeCard);
  sheet.addEventListener("click", function (ev) {
    if (ev.target === sheet) closeCard();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !sheet.hidden) closeCard();
  });

  gNodes.addEventListener("click", function (ev) {
    var g = ev.target.closest(".node");
    if (!g || !g._person) return;
    ev.stopPropagation();
    panTo(g._person, false);
    openCard(g._person);
  });
  gNodes.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    var g = ev.target.closest(".node");
    if (!g || !g._person) return;
    ev.preventDefault();
    openCard(g._person);
  });

  /* counts */
  var meta = DATA.meta || {};
  var iso = meta.isolated_count != null ? meta.isolated_count : "";
  document.getElementById("counts").textContent =
    (meta.people_in_archive || 149) + " archive people, " +
    (meta.people_mentioned_only || 0) + " named only on a page, " +
    (meta.edges_person_to_person || 0) + " links (" +
    (meta.edges_mentor || 0) + " trained-under), " +
    iso + " with no stated link. From the archive pages.";

  window.addEventListener("resize", function () {
    var box = stage.getBoundingClientRect();
    var cx = (box.width / 2 - cam.x) / cam.k;
    var cy = (box.height / 2 - cam.y) / cam.k;
    sizeSvg();
    var box2 = stage.getBoundingClientRect();
    cam.x = box2.width / 2 - cx * cam.k;
    cam.y = box2.height / 2 - cy * cam.k;
    applyCam();
  });

  /* Start at readable size, centred on a mid-century cluster, so the stage is never blank or microscopic. */
  requestAnimationFrame(function () {
    startReadable();
    applyFilter();
  });
})();
