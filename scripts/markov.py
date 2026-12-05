"""Cadena de Markov absorbente del flujo de pantallas.

Estados transitorios: I (Inicio), A (Acceso), L (Lugar), C (Comida), P (Perfil).
S (Salida) es absorbente. N = (I - Q)^-1 da las visitas esperadas a cada estado.
"""
import numpy as np

estados = ["I", "A", "L", "C", "P"]
Q = np.array([
    [0.00, 0.80, 0.00, 0.00, 0.00],
    [0.05, 0.00, 0.90, 0.00, 0.00],
    [0.00, 0.00, 0.45, 0.20, 0.15],
    [0.00, 0.00, 0.60, 0.10, 0.10],
    [0.00, 0.00, 0.70, 0.10, 0.00],
])
N = np.linalg.inv(np.eye(len(estados)) - Q)
print("Visitas esperadas desde Inicio:", dict(zip(estados, N[0].round(3).tolist())))
print("Pantallas totales esperadas:", round(float(N[0].sum()), 3))
