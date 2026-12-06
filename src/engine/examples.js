export const EXAMPLES = [
  {
    id: 'conv',
    name: 'کانولوشن گسسته با stem',
    code: `import numpy as np
from lab import *

n = np.arange(-2, 12)
x = 0.8 ** n * (n >= 0)
h = (n >= 0).astype(float)
y = np.convolve(x, h)
ny = np.arange(2 * n[0], 2 * n[0] + len(y))
closed = (1 - 0.8 ** (ny + 1)) / (1 - 0.8) * (ny >= 0)

figure("convolution")
subplot(3, 1, 1)
stem(n, x)
title("x[n] = 0.8^n u[n]")
subplot(3, 1, 2)
stem(n, h, color="amber")
title("h[n] = u[n]")
subplot(3, 1, 3)
stem(ny, y, color="rose", label="np.convolve")
plot(ny, closed, "g--", label="closed form")
title("y[n] = x[n] * h[n]")
legend()
print("max error:", np.max(np.abs(y - closed)))
`
  },
  {
    id: 'gibbs',
    name: 'سری فوریه و گیبس (matplotlib)',
    code: `import numpy as np
import matplotlib.pyplot as plt

t = np.linspace(-1, 2, 2000)
x = np.sign(np.sin(2 * np.pi * t))

fig, ax = plt.subplots(figsize=(9, 4.5))
ax.plot(t, x, color="gray", lw=1, label="x(t)")
for N in (1, 3, 9, 39):
    s = sum(4 / (np.pi * k) * np.sin(2 * np.pi * k * t) for k in range(1, N + 1, 2))
    ax.plot(t, s, lw=1.6, label=f"N = {N}")
ax.set_title("Gibbs phenomenon")
ax.set_xlabel("t")
ax.grid(alpha=0.3)
ax.legend(loc="upper right")
plt.show()
`
  },
  {
    id: 'fft',
    name: 'طیف سیگنال نوفه‌دار با FFT',
    code: `import numpy as np
from lab import *

fs = 1000
t = np.arange(0, 1, 1 / fs)
x = np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 120 * t) + 0.3 * np.random.randn(len(t))
X = np.fft.rfft(x) / len(t) * 2
f = np.fft.rfftfreq(len(t), 1 / fs)

figure("spectrum")
subplot(2, 1, 1)
plot(t[:200], x[:200])
title("x(t)")
xlabel("t (s)")
subplot(2, 1, 2)
plot(f, np.abs(X), "r")
title("|X(f)|")
xlabel("f (Hz)")
print("peaks at", f[np.argsort(-np.abs(X))[:2]], "Hz")
`
  },
  {
    id: 'butter',
    name: 'پاسخ فرکانسی فیلتر باترورث (scipy)',
    code: `import numpy as np
from scipy import signal
from lab import *

b, a = signal.butter(4, 100, "low", analog=True)
w, H = signal.freqs(b, a, np.logspace(0, 3, 500))

figure("Butterworth order 4")
subplot(2, 1, 1)
plot(np.log10(w), 20 * np.log10(np.abs(H)))
title("magnitude (dB)")
xlabel("log10 w")
subplot(2, 1, 2)
plot(np.log10(w), np.unwrap(np.angle(H)) * 180 / np.pi, "m")
title("phase (deg)")
xlabel("log10 w")
`
  },
  {
    id: 'splane',
    name: 'سطح سه‌بعدی |H(s)| و قطب‌ها',
    code: `import numpy as np
from lab import *

sx = np.linspace(-3, 1, 80)
sy = np.linspace(-6, 6, 120)
SX, SY = np.meshgrid(sx, sy)
S = SX + 1j * SY
H = 1 / ((S + 1 - 3j) * (S + 1 + 3j))
Z = np.minimum(np.abs(H), 1.5)

figure("s-plane")
surf(sx, sy, Z)
title("|H(s)|, poles at -1 +- 3j")
xlabel("sigma")
ylabel("j omega")
zlabel("|H|")
`
  },
  {
    id: 'helix',
    name: 'نمایی مختلط به‌صورت مارپیچ سه‌بعدی',
    code: `import numpy as np
from lab import *

t = np.linspace(0, 6 * np.pi, 700)
z = np.exp((-0.12 + 2j) * t)

figure("complex exponential")
plot3(t, z.real, z.imag, "c", label="e^((-0.12+2j)t)")
plot3(t, z.real, np.full_like(t, -1.0), "m--", label="Re projection")
xlabel("t")
ylabel("Re")
zlabel("Im")
`
  },
  {
    id: 'heart',
    name: 'چرخ‌های فوریه با DFT',
    code: `import numpy as np
from lab import *

M = 512
t = np.linspace(0, 2 * np.pi, M, endpoint=False)
z = 16 * np.sin(t) ** 3 + 1j * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))
c = np.fft.fft(z) / M
k = np.fft.fftfreq(M, 1 / M)
order = np.argsort(-np.abs(c))
m = np.arange(M)

figure("Fourier epicycles")
plot(z.real, z.imag, "w--", label="target")
for count in (3, 8, 25):
    zr = sum(c[j] * np.exp(2j * np.pi * k[j] * m / M) for j in order[:count])
    plot(zr.real, zr.imag, label=f"{count} circles")
legend()
`
  },
  {
    id: 'lorenz',
    name: 'آشوب لورنتس (solve_ivp)',
    code: `import numpy as np
from scipy.integrate import solve_ivp
from lab import *

def lorenz(t, s, sigma=10.0, rho=28.0, beta=8 / 3):
    x, y, z = s
    return [sigma * (y - x), x * (rho - z) - y, x * y - beta * z]

sol = solve_ivp(lorenz, (0, 40), [1.0, 1.0, 1.0], t_eval=np.linspace(0, 40, 4000), rtol=1e-8)

figure("Lorenz attractor")
plot3(sol.y[0], sol.y[1], sol.y[2], "c")
xlabel("x")
ylabel("y")
zlabel("z")
`
  },
  {
    id: 'hello',
    name: 'شروع سریع (بدون numpy)',
    code: `from lab import *
import math

x = [i / 20 for i in range(0, 200)]
y = [math.sin(v) * math.exp(-0.15 * v) for v in x]

figure("hello")
plot(x, y, label="damped sine")
title("pure Python plot")
xlabel("t")
legend()
print("samples:", len(x))
`
  }
]
