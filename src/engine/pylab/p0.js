export default String.raw`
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
`
