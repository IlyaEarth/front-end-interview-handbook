const debounce = (fn, time) => {
  // каждый раз я должен очищать timer
  // как только я перестал печатать или скролить то выполняем таймер
  let timer;

  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, time);
  };
};

// asdasdasdasdadasdasdasdasdasdasdadasdasdasdasdasdasdasd
