export default [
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
  }
]
