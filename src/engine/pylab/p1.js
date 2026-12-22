export default String.raw`    i = 0
    while i < len(args):
        a = args[i]
        if isinstance(a, str):
            i += 1
            continue
        if i + 1 < len(args) and not isinstance(args[i + 1], str):
            x, y = a, args[i + 1]
            i += 2
        else:
            x, y = None, a
            i += 1
        fmt = ""
        if i < len(args) and isinstance(args[i], str):
            fmt = args[i]
            i += 1
        out.append((x, y, fmt))
    return out


def figure(num=None, title="", size=None):
    if isinstance(num, str):
        title = num
    f = {"title": title, "rows": 1, "cols": 1, "axes": {}}
    _state["figs"].append(f)
    _state["cur"] = f
    _state["ax"] = None
    return len(_state["figs"])


def subplot(r, c, i):
    f = _fig()
    f["rows"], f["cols"] = int(r), int(c)
    _state["ax"] = f["axes"].setdefault(int(i), _Axes(int(i)))
    return _state["ax"]


def _add(kind, args, kw):
    ax = _ax()
    for x, y, fmt in _parse(args):
        yv = _vec(y)
        xv = list(range(len(yv))) if x is None else _vec(x)
        if len(xv) != len(yv):
            raise ValueError("x and y must have the same length: %d != %d" % (len(xv), len(yv)))
        letter, dash, marker, line = _fmt(fmt)
        color = kw.get("color") or _color(letter, len(ax.series))
        base = {"x": xv, "y": yv, "color": color, "label": kw.get("label", ""), "width": kw.get("lw", kw.get("linewidth", 2))}
        if kind == "stem":
            base["kind"] = "stem"
            ax.series.append(base)
        elif marker and not line:
            base["kind"] = "dots"
            ax.series.append(base)
        else:
            base["kind"] = "line"
            base["dash"] = dash
            ax.series.append(base)
            if marker:
                ax.series.append(dict(base, kind="dots", label=""))


def plot(*args, **kw):
    _add("line", args, kw)


def stem(*args, **kw):
    _add("stem", args, kw)


def scatter(x, y, *a, **kw):
    _add("line", (x, y, "o"), kw)


def _three(kind, x, y, z, kw, fmt=""):
    ax = _ax()
    letter, dash, marker, line = _fmt(fmt)
    ax.three.append(
        {
            "kind": kind,
            "x": _vec(x),
            "y": _vec(y),
            "z": _vec(z),
            "color": kw.get("color") or _color(letter, len(ax.three)),
            "label": kw.get("label", ""),
        }
    )


def plot3(x, y, z, fmt="", **kw):
    _three("line", x, y, z, kw, fmt)


def scatter3(x, y, z, *a, **kw):
    _three("points", x, y, z, kw)


def surf(X, Y, Z, **kw):
    ax = _ax()
    zm = _mat(Z)
    ny = len(zm)
    nx = len(zm[0]) if ny else 0
    xs = _flat(X)
    ys = _flat(Y)
    xv = _vec(xs[0]) if _is2d(xs) else _vec(xs)
    yv = _vec([row[0] for row in ys]) if _is2d(ys) else _vec(ys)
    if len(xv) != nx or len(yv) != ny:
        raise ValueError("surf: Z must have shape (len(y), len(x)) ; got Z %dx%d, x %d, y %d" % (ny, nx, len(xv), len(yv)))
    ax.three.append({"kind": "surf", "x": xv, "y": yv, "z": zm, "wire": bool(kw.get("wire", False)), "label": kw.get("label", "")})


def mesh(X, Y, Z, **kw):
    surf(X, Y, Z, wire=True, **kw)


def title(s):
    _ax().title = str(s)


def xlabel(s):
    _ax().xlabel = str(s)


def ylabel(s):
    _ax().ylabel = str(s)
`
