// Il convertitore: cambia un ingrediente e tutti gli altri si adeguano.
const test = require('node:test');
const assert = require('node:assert/strict');
const estrai = require('./estrai');

const calcola = (indice, valore) => {
  const avvisi = [];
  const p = estrai(['calcolaProporzioni'], {
    document: { getElementById: (id) => ({ value: String(id === 'calc-ingrediente' ? indice : valore) }) },
    alert: (t) => avvisi.push(t),
    renderDettaglioIngredienti: () => {},
    idRicettaAttiva: 1,
    ingredientiModificatiConvertitore: null,
    databaseRicette: [{ id: 1, ingredients: [{ nome: 'Farina', qta: 300 }, { nome: 'Uova', qta: 2 }, { nome: 'Latte', qta: 125 }, { nome: 'Sale', qta: 0 }] }],
  });
  p.calcolaProporzioni();
  return { quantita: p.ingredientiModificatiConvertitore && [...p.ingredientiModificatiConvertitore].map((i) => i.qta), avvisi };
};

test('raddoppia e dimezza tutta la ricetta', () => {
  assert.deepEqual(calcola(0, 600).quantita, [600, 4, 250, 0]);
  assert.deepEqual(calcola(1, 1).quantita, [150, 1, 62.5, 0]);
});

test('arrotonda a due decimali', () => {
  assert.deepEqual(calcola(0, 100).quantita, [100, 0.67, 41.67, 0]);
});

test('rifiuta quantità senza senso', () => {
  for (const v of [0, -5, 'abc']) {
    const r = calcola(0, v);
    assert.equal(r.quantita, null);
    assert.equal(r.avvisi.length, 1);
  }
  assert.equal(calcola(3, 10).avvisi.length, 1);
});
