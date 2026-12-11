# Modelos científicos

| Módulo | Modelo | Ecuaciones principales |
|---|---|---|
| PK IV bolo | 1 compartimento, eliminación de 1.er orden | C(t) = D/Vd · e^(−ke·t); ke = CL/Vd; t½ = ln2/ke; AUC = D/CL |
| PK oral | Bateman (absorción de 1.er orden) | C(t) = F·D·ka / (Vd(ka−ke)) · (e^(−ke·t) − e^(−ka·t)); límite ka→ke tratado analíticamente; tmax = ln(ka/ke)/(ka−ke) |
| PK infusión | Orden cero durante T | C = R/CL·(1−e^(−ke·t)) y caída exponencial posterior |
| PK dosis múltiples | Superposición | Css,prom = F·D/(CL·τ); factor de acumulación 1/(1−e^(−ke·τ)) |
| PD | Emax sigmoide (Hill) | E = Emax·Cⁿ/(EC50ⁿ + Cⁿ); antagonismo competitivo EC50' = EC50(1+[B]/KB) (Schild) |
| Química | Henderson–Hasselbalch | fracción ionizada; logD = logP − log(1+10^(±(pH−pKa))) |
| Analítica | Beer–Lambert, regresión lineal | A = ε·b·c |
| Farmacotecnia | Noyes–Whitney, Stokes, HLB ponderado, Arrhenius | dM/dt = D·A(Cs−C)/h; v = 2r²(ρp−ρf)g/(9η); k = A·e^(−Ea/RT) |
| Toxicología | Curvas cuantales (log-probit simplificado), Michaelis–Menten | IT = DT50/DE50 (valores ficticios) |
| Farmacovigilancia | Algoritmo de Naranjo (1981) | puntuación −4…13 → dudosa/posible/probable/definida |
| Clínica | Cockcroft–Gault (1976) | CrCl = (140−edad)·peso/(72·Cr) (×0,85 mujeres) |
| Calidad | Gráfico de Shewhart | límites ±3σ; regla de 8 puntos consecutivos a un lado |
| Extracción | Reparto líquido–líquido | fracción remanente = [Vaq/(Vaq + K·Vorg)]ⁿ |
| Repaso | SM-2 simplificado | intervalo y facilidad según calidad de respuesta |

Las limitaciones de cada modelo se muestran en la aplicación (Biblioteca → Limitaciones) y en [limitaciones.md](limitaciones.md).
