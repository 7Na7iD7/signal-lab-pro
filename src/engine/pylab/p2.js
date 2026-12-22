export default String.raw`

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
