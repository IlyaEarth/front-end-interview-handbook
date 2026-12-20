function throttle(fn, delay) {
  let isWaiting = false;

  return function (...args) {
		if (isWaiting) return;

    fn.apply(this, args);
		isWaiting = true;

    setTimeout(() => {
      isWaiting = false;
    }, [delay]);
  };
}

const tr = throttle(() => console.log('hello'), 1000);

tr(); // hello
tr(); // пропуск
tr(); // пропуск
setTimeout(() => {
	console.log('-----')
	tr(); // пропуск
	console.log('-----')
}, 100); // 2000 - то будет вызов // hello

// 