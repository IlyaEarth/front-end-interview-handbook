/**
 * 1. Стандартный leading: false, trailing: true (Поиск по мере ввода)
 * 2. Режим leading: true, trailing: false (Защита от двойного клика / Submit кнопки)
 * 3. Оба режима сразу { leading: true, trailing: true } (Функция выполнится сразу при первом клике/вводе, а затем, если пользователь продолжал активность, выполнится еще раз ровно через delay мс после того, как он остановился)
 */

interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
}

function debounce<T extends (...args: any[]) => void>(fn: T, delay = 300, options: DebounceOptions = {}) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const {leading = false, trailing = true} = options;

  return function(this: ThisParameterType<T>, ...args: Parameters<T>) {
    const shouldCallLeading = leading && timeoutId === null;
  
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    if (shouldCallLeading) {
      fn.apply(this, args);
    }
  
    timeoutId = setTimeout(() => {
      timeoutId = null;

      if (trailing) {
        fn.apply(this, args);
      }
    }, delay);
  }
}
