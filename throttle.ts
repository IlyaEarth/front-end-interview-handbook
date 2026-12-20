/**
 * 1. Стандартный режим { leading: true, trailing: true } (По умолчанию)
 * 2. Режим { leading: true, trailing: false } (Функция срабатывает мгновенно при первом вызове, а затем игнорирует всё подряд на протяжении delay мс. )
 * 3. Режим { leading: false, trailing: true } (Первый вызов игнорируется, функция сработает только через 300 мс после первого действия, а затем будет циклически срабатывать каждые 300 мс, пока продолжается активность.)
 */

interface ThrottleOptions {
  leading?: boolean;
  trailing?: boolean;
}

function throttle<T extends (...args: any[]) => void>(fn: T, delay = 300, options: ThrottleOptions = {}) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;
  let lastThis: ThisParameterType<T> | null = null;

  const {leading = true, trailing = true} = options;

  const timeoutHandler = () => {
    timeoutId = null;

    if (trailing && lastArgs) {
      fn.apply(lastThis!, lastArgs);

      lastArgs = null;
      lastThis = null;
      
      timeoutId = setTimeout(timeoutHandler, delay);
    } else {
      lastArgs = null;
      lastThis = null;
    }
  };

  return function(this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (timeoutId === null) {
      if (leading) {
        fn.apply(this, args);
      } else if (trailing) {
        lastArgs = args;
        lastThis = this;
      }

      timeoutId = setTimeout(timeoutHandler, delay);

      return;
    }

    if (trailing) {
      lastArgs = args;
      lastThis = this;
    }
  };
}
