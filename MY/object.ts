// Реализуйте функцию createCounter(init), которая создаёт объект счётчика с методами для увеличения, уменьшения и сброса значения.

// Формат ввода
// Вы должны экспортировать функцию createCounter, которая принимает один аргумент:

// init — начальное значение счётчика (число).
// Формат вывода
// Функция должна вернуть объект со следующими методами:

// increment() — увеличивает значение счётчика на 1 и возвращает новое значение.
// decrement() — уменьшает значение счётчика на 1 и возвращает новое значение.
// reset() — сбрасывает значение счётчика до начального и возвращает его.

/**
 * Реализуйте функцию, которая создаёт объект счётчика
 * с базовыми методами: increment, decrement, reset.
 *
 * @param {number} init - начальное значение счётчика
 * @returns {object} объект с методами increment, decrement, reset
 */
function createCounter(init) {
  let value = init;

  return {
    increment: () => ++value,
    decrement: () => --value,
    reset: () => {
      value = init;
      return value;
    },
  };
}

const counter = createCounter(10);
counter.increment();
counter.decrement();
counter.reset();
