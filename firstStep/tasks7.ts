// 1. Посчитать общее число каждого вида браузеров активное в данный момент

var hubs = [
  {
    host: 'hub01',
    browserName: 'firefox',
    active: 3,
    total: 10
  },
  {
      host: 'hub02',
      browserName: 'chrome',
      active: 2,
      total: 5

  },
  {
      host: 'hub03',
      browserName: 'firefox',
      active: 0,
      total: 10
  },
  {
    host: 'hub04',
    browserName: 'chrome',
    active: 2,
    total: 5
  },
]

const sumActive = hubs.reduce((acc, { browserName, active }) => ({
  ...acc,
  [browserName]: acc[browserName] ? acc[browserName] + active : active,
}), {});


console.log(hubs.reduce((acc, hub) => {
  if (!acc[hub.browserName]) {
      const {host, browserName, ...data} = hub;
      acc[hub.browserName] = data
  } else {
      const {active, total} = hub;
      acc[hub.browserName].active += active;
      acc[hub.browserName].total += total;
  }
  return acc
}, {}));


// 2.

// Решение

function callLimit(fn, count, callback) {
  let currentCount = count;

  function wrapper() {
      if (currentCount > 0) {
          currentCount--;
          fn.apply(this, arguments);
          if (currentCount === 0 && typeof callback === 'function') {
              callback();
          }
      }
  };

  wrapper.reset = () => {
      currentCount = count;
  };

  return wrapper;
}

function callLimit1(fn, count, callback) {
  let currentCount = count;

  function wrapper(...args) {
    if (currentCount > 0) {
      currentCount--

      fn.apply(this, args)

      if (currentCount === 0 && typeof callback === 'function') {
        callback();
      }
    }
  }

  wrapper.reset = () => {
    currentCount = count;
  };

  return wrapper;
}

function log(title, message) {
  console.log(title + ': ' + message);
}

var logLimited = callLimit(log, 1);
logLimited('title', 'desc'); // 'title: desc'
logLimited('title2', 'desc'); // 'title2: desc'
logLimited('title3', 'desc'); // 'title3: desc'
logLimited('title4', 'desc'); // Этот не сработает

logLimited.reset(); // Перезагрузили счётчик
// Можно еще 3 раза вызвать
logLimited('title5', 'desc'); // 'title5: desc'
logLimited('title6', 'desc'); // 'title6: desc'
logLimited('title7', 'desc'); // 'title7: desc'

var logLimited2 = callLimit(log, 2, () => console.log('finish'));
logLimited2('foo', 'bar'); // 'foo: bar'
logLimited2('foo2', 'bar'); // 'foo2: bar'
//'finish'

