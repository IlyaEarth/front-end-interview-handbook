/**
 * Функция, которая запрашивает данные с помощью fetcher
 * и повторяет запрос в случае ошибки. Запросы повторяются
 * до тех пор, пока не будет получен успешный ответ
 * или пока не будут исчерпаны все попытки.
 * 
 * @param {function} fetcher - функция, которая возвращает Promise
 * @param {number} count - максимальное количество попыток
 */

export async function fetchWithAutoRetry(fetcher, count) {
  try {
    return await fetcher();
  } catch(err) {
    if (count > 0) {
      return await fetchWithAutoRetry(fetcher, count - 1);
    }

    throw err;
  }
}