export default [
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
