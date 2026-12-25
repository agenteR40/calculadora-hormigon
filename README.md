# Calculadora de Pedido de Hormigón

Calcula cuánto hormigón pedir para una losa rectangular y cuántos camiones hacen falta. Funciona en el móvil y sin conexión.

**Usarla:** https://agenter40.github.io/calculadora-hormigon/

## Qué calcula
1. Volumen = largo (m) × ancho (m) × espesor (cm) ÷ 100.
2. Suma el margen de seguridad (5 % si no lo cambias; puede ser 0).
3. Redondea hacia arriba a 0,5 m³.
4. Divide entre camiones de 8 m³ y redondea hacia arriba.

Ejemplo: 12 × 8 m, 20 cm y 5 % → 20,16 m³ → se piden **20,5 m³, 3 camiones**.

## Cuándo avisa
Espesor menor de 5 cm o mayor de 100 cm, largo o ancho mayor de 100 m, y margen mayor del 20 %. Los límites son orientativos: avisa, pero no impide calcular.

## Lo que no hace
- Solo losas rectangulares: no descuenta huecos ni calcula vigas, pilares o zapatas.
- No elige el tipo de hormigón.
- No todas las centrales usan camiones de 8 m³ ni sirven cualquier cantidad: confírmalo con la tuya.

**Comprueba siempre el resultado antes de hacer el pedido.**

## Datos
Las medidas no salen de tu teléfono: no hay cuentas, servidor propio ni seguimiento.

## Para modificarla
Todo está en `index.html`, sin librerías. Pruebas (con Node.js): `node --test pruebas/*.test.mjs`.
Si cambias la app, sube el número de `CACHE_NAME` en `sw.js` para que los teléfonos reciban la versión nueva.
