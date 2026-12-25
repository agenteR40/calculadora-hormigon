// Pruebas sin instalar nada:  node --test pruebas/*.test.mjs
// Ejecuta el <script> real de index.html con una página simulada mínima.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const codigo = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function abrir() {
  const els = {};
  const crear = () => {
    const clases = new Set(['hidden']);
    return {
      value: '', textContent: '', innerHTML: '', eventos: {}, appendChild() {},
      classList: {
        add: (c) => clases.add(c), remove: (c) => clases.delete(c), contains: (c) => clases.has(c),
        toggle: (c, si) => (si ? clases.add(c) : clases.delete(c)),
      },
      select() {}, setAttribute() {}, style: {},
      addEventListener(tipo, fn) { this.eventos[tipo] = fn; },
    };
  };
  const document = { getElementById: (id) => (els[id] ??= crear()), createElement: crear, body: { appendChild() {}, removeChild() {} }, execCommand: () => true };
  const window = { matchMedia: () => ({ matches: false }), navigator: {}, addEventListener() {} };
  vm.runInNewContext(codigo, { document, window, navigator: {}, location: { protocol: 'file:' } });
  const calcular = (largo, ancho, espesor, margen) => {
    Object.entries({ largo, ancho, espesor, margen }).forEach(([k, v]) => { els[k].value = String(v); });
    els['calc-form'].eventos.submit({ preventDefault() {} });
    const ver = (id) => (els[id].classList.contains('hidden') ? '' : els[id].textContent);
    const hay = !els['result-card'].classList.contains('hidden');
    return { pedido: hay ? els['order-preview'].textContent : '', aviso: hay ? ver('aviso-box') : '', error: ver('error-box'), avisoVisible: !els['aviso-box'].classList.contains('hidden') };
  };
  calcular.cambiarDato = () => els['calc-form'].eventos.input();
  calcular.copiar = () => { els['copy-feedback'].textContent = ''; els['btn-copiar'].eventos.click(); return els['copy-feedback'].textContent; };
  calcular.resultadoVisible = () => !els['result-card'].classList.contains('hidden');
  return calcular;
}
const calc = abrir();

test('losa de 12 × 8 m y 20 cm con 5 %: 20,5 m³ y 3 camiones, sin avisos', () => {
  const r = calc(12, 8, 20, 5);
  assert.equal(r.pedido, '«Pedido: 20,5 m³ de hormigón, 3 camiones»');
  assert.equal(r.aviso, '');
  assert.equal(r.error, '');
});

test('16 m³ justos son 2 camiones, no 3', () => {
  assert.equal(calc(10, 8, 20, 0).pedido, '«Pedido: 16 m³ de hormigón, 2 camiones»');
});

test('acepta margen 0 y decimales con coma', () => {
  assert.equal(calc(12, 8, 20, 0).pedido, '«Pedido: 19,5 m³ de hormigón, 3 camiones»');
  assert.equal(calc('7,35', '4,2', 15, 5).pedido, '«Pedido: 5 m³ de hormigón, 1 camión»');
});

test('5.600 losas coinciden con una cuenta independiente en números enteros', () => {
  for (let l = 1; l <= 40; l++) for (let a = 1; a <= 20; a++) for (const e of [10, 12, 15, 16, 20, 25, 30]) {
    const medios = Math.ceil((l * a * e * 105) / 5000);
    const cam = Math.ceil(medios / 16);
    const vol = String(medios / 2).replace('.', ',');
    assert.equal(calc(l, a, e, 5).pedido, `«Pedido: ${vol} m³ de hormigón, ${cam === 1 ? '1 camión' : cam + ' camiones'}»`);
  }
});

test('avisa de medidas raras pero sigue calculando', () => {
  assert.match(calc(12, 8, 2000, 5).aviso, /2000 cm: son 20 m/);
  assert.match(calc(12, 8, 200, 5).aviso, /200 cm: son 2 m/);
  assert.match(calc(12, 8, '0,20', 5).aviso, /0,2 cm: es muy poco/);
  assert.match(calc(1200, 8, 20, 5).aviso, /Largo de 1200 m/);
  assert.match(calc(12, 800, 20, 5).aviso, /Ancho de 800 m/);
  assert.match(calc(12, 8, 20, 50).aviso, /Margen del 50 %/);
  assert.notEqual(calc(12, 8, 2000, 5).pedido, '');
});

test('no avisa en los límites y el aviso desaparece al corregir', () => {
  assert.equal(calc(100, 100, 100, 20).aviso, '');
  assert.equal(calc(1, 1, 5, 0).aviso, '');
  calc(12, 8, 2000, 5);
  const r = calc(12, 8, 20, 5);
  assert.equal(r.aviso, '');
  assert.equal(r.avisoVisible, false);
});

test('rechaza ceros, negativos, vacíos y texto', () => {
  for (const mala of [[0, 8, 20, 5], [12, -8, 20, 5], [12, 8, 0, 5], [12, 8, 20, -1], [12, '', 20, 5], ['doce', 8, 20, 5]]) {
    const r = calc(...mala);
    assert.equal(r.pedido, '');
    assert.notEqual(r.error, '');
  }
});

test('al cambiar una medida, el pedido anterior desaparece y no se puede copiar', () => {
  calc(12, 8, 20, 5);
  assert.equal(calc.resultadoVisible(), true);
  assert.match(calc.copiar(), /20,5 m³/);
  calc.cambiarDato();
  assert.equal(calc.resultadoVisible(), false);
  assert.equal(calc.copiar(), '');
});
