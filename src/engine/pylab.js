export const PYLAB = String.raw`
import sys, json, types, io, base64

_state = {"figs": [], "cur": None, "ax": None}
_CYCLE = ["hi", "amber", "rose", "green", "violet"]
_LETTER = {"r": "rose", "g": "green", "b": "hi", "c": "hi", "m": "violet", "y": "amber", "k": "txt", "w": "t3"}
_MARKERS = "o+*.xsd^v<>ph"


def _num(v):
    if isinstance(v, complex):
        v = v.real
    try:
        f = float(v)
    except Exception:
        return None
    if f != f or f == float("inf") or f == float("-inf"):
        return None
    return f


def _flat(a):
    if hasattr(a, "tolist"):
        return a.tolist()
    return a


def _vec(a):
    a = _flat(a)
    if isinstance(a, (list, tuple)):
        if a and isinstance(a[0], (list, tuple)):
            a = [v for row in a for v in row]
        return [_num(v) for v in a]
    if hasattr(a, "__iter__"):
        return [_num(v) for v in a]
    return [_num(a)]


def _mat(a):
    a = _flat(a)
    return [[_num(v) for v in row] for row in a]


def _is2d(a):
    a = _flat(a)
    return isinstance(a, (list, tuple)) and len(a) > 0 and isinstance(a[0], (list, tuple))


class _Axes:
    def __init__(self, pos):
        self.pos = pos
        self.series = []
        self.three = []
        self.title = ""
        self.xlabel = ""
        self.ylabel = ""
        self.zlabel = ""
        self.grid = True
        self.xlim = None
        self.ylim = None
        self.legend = False

    def dump(self):
        return {
            "pos": self.pos,
            "title": self.title,
            "xlabel": self.xlabel,
            "ylabel": self.ylabel,
            "zlabel": self.zlabel,
            "xlim": self.xlim,
            "ylim": self.ylim,
            "series": self.series,
            "three": self.three,
        }


def _fig():
    if _state["cur"] is None:
        figure()
    return _state["cur"]


def _ax():
    f = _fig()
    if _state["ax"] is None:
        f["rows"], f["cols"] = 1, 1
        _state["ax"] = f["axes"].setdefault(1, _Axes(1))
    return _state["ax"]


def _color(letter, idx):
    if letter:
        return _LETTER.get(letter, letter)
    return _CYCLE[idx % len(_CYCLE)]


def _fmt(fmt):
    color = None
    dash = False
    marker = False
    line = False
    i = 0
    while i < len(fmt):
        ch = fmt[i]
        if fmt[i : i + 2] == "--" or fmt[i : i + 2] == "-.":
            dash = True
            line = True
            i += 2
            continue
        if ch == ":":
            dash = True
            line = True
        elif ch == "-":
            line = True
        elif ch in _MARKERS:
            marker = True
        elif ch in _LETTER:
            color = ch
        i += 1
    return color, dash, marker, line


def _parse(args):
    out = []
    i = 0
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


def zlabel(s):
    _ax().zlabel = str(s)


def suptitle(s):
    _fig()["title"] = str(s)


def grid(on=True):
    _ax().grid = bool(on)


def xlim(a, b):
    _ax().xlim = [float(a), float(b)]


def ylim(a, b):
    _ax().ylim = [float(a), float(b)]


def legend(*labels):
    ax = _ax()
    ax.legend = True
    for s, l in zip(ax.series, labels):
        s["label"] = str(l)


def hold(on=True):
    return None


def clf():
    _state["figs"] = [f for f in _state["figs"] if f is not _state["cur"]]
    _state["cur"] = None
    _state["ax"] = None


def show():
    return None


def _np():
    import numpy as np

    return np


def u(t):
    np = _np()
    return (np.asarray(t) >= 0).astype(float)


def ramp(t):
    np = _np()
    return np.maximum(np.asarray(t), 0.0)


def rect(t):
    np = _np()
    a = np.abs(np.asarray(t))
    return np.where(a < 0.5, 1.0, np.where(a == 0.5, 0.5, 0.0))


def tri(t):
    np = _np()
    return np.maximum(0.0, 1.0 - np.abs(np.asarray(t)))


def ctconv(x, h, dt):
    np = _np()
    return np.convolve(x, h) * dt


def _reset(theme="dark"):
    _state["figs"] = []
    _state["cur"] = None
    _state["ax"] = None
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is not None:
        plt.close("all")
        plt.style.use("dark_background" if theme == "dark" else "default")


def _prepare():
    try:
        import matplotlib

        matplotlib.use("Agg")
        import matplotlib.pyplot as plt

        plt.rcParams["figure.dpi"] = 100
        plt.rcParams["axes.unicode_minus"] = False
        return True
    except Exception:
        return False


def _collect():
    figs = []
    for f in _state["figs"]:
        axes = [f["axes"][k].dump() for k in sorted(f["axes"])]
        if axes:
            figs.append({"title": f["title"], "rows": f["rows"], "cols": f["cols"], "axes": axes})
    images = []
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is not None:
        for n in plt.get_fignums():
            fg = plt.figure(n)
            buf = io.BytesIO()
            fg.savefig(buf, format="png", dpi=110, bbox_inches="tight", facecolor=fg.get_facecolor())
            images.append(base64.b64encode(buf.getvalue()).decode("ascii"))
        plt.close("all")
    return json.dumps({"figs": figs, "images": images}, ensure_ascii=False)


_mod = types.ModuleType("lab")
for _k, _v in list(globals().items()):
    if not _k.startswith("__"):
        setattr(_mod, _k, _v)
sys.modules["lab"] = _mod
`
