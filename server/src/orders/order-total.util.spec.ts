import { calcTotal } from './order-total.util';

describe('calcTotal', () => {
  it('пустой заказ стоит 0.00', () => {
    expect(calcTotal([], [])).toBe('0.00');
  });

  it('только услуги', () => {
    expect(
      calcTotal(
        [
          { price: '1500.00', quantity: 1 },
          { price: '1200.00', quantity: 2 },
        ],
        [],
      ),
    ).toBe('3900.00');
  });

  it('только запчасти', () => {
    expect(calcTotal([], [{ price: '480.25', quantity: 4 }])).toBe('1921.00');
  });

  it('услуги и запчасти вместе', () => {
    expect(
      calcTotal(
        [
          { price: '2750.50', quantity: 2 },
          { price: '2500.00', quantity: 1 },
        ],
        [{ price: '5600.00', quantity: 2 }],
      ),
    ).toBe('19201.00');
  });

  it('дробные цены без ошибки плавающей точки: 0.1 + 0.2 = 0.30', () => {
    expect(calcTotal([{ price: '0.1', quantity: 1 }], [{ price: '0.2', quantity: 1 }])).toBe('0.30');
  });

  it('большие количества', () => {
    expect(calcTotal([], [{ price: '480.25', quantity: 1000 }])).toBe('480250.00');
    expect(calcTotal([{ price: '99999.99', quantity: 999 }], [])).toBe('99899990.01');
  });

  it('цена с лишними знаками округляется до копеек', () => {
    expect(calcTotal([{ price: '10.005', quantity: 1 }], [])).toBe('10.01');
    expect(calcTotal([{ price: 19.999, quantity: 3 }], [])).toBe('60.00');
  });

  it('цена может быть числом или строкой DECIMAL', () => {
    expect(calcTotal([{ price: 100, quantity: 1 }], [{ price: '0.01', quantity: 3 }])).toBe('100.03');
  });
});
