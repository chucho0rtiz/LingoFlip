const fs = require('fs');
const path = require('path');
const { SITE, readJson, writeFile } = require('./recordings');

/** Google regala 4 millones de caracteres al mes con esta voz. Este tope es diez veces menor. */
const MONTHLY_LIMIT = 400_000;

class SpendingLimitError extends Error {}

/** Suma los caracteres pedidos a Google en el mes, aunque la grabación se haga en varias partes. */
class Spending {
  constructor({ file = path.join(SITE, 'google-usage.json'), limit = MONTHLY_LIMIT, month = new Date().toISOString().slice(0, 7) } = {}) {
    Object.assign(this, { file, limit, month });
    this.months = fs.existsSync(file) ? readJson(file) : {};
  }

  get used() {
    return this.months[this.month] ?? 0;
  }

  /** Se anota antes de pedir: si algo falla, el conteo queda por encima y nunca por debajo. */
  spend(characters) {
    if (this.used + characters > this.limit) {
      throw new SpendingLimitError(`Tope propio de ${this.limit.toLocaleString('es-CO')} caracteres al mes: se detuvo para no pasarse`);
    }
    this.months[this.month] = this.used + characters;
  }

  save() {
    writeFile(this.file, `${JSON.stringify(this.months, null, 2)}\n`);
  }
}

module.exports = { MONTHLY_LIMIT, Spending, SpendingLimitError };
