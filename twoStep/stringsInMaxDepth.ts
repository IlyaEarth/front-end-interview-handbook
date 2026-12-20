// Определить, правильно ли вложены скобки

/*
При открывающей скобке инкрементим текущий баланс currBalance стоп-индекс stopIdx. 
При закрывающей скобке, если currBalance >= maxBalance, обрезаем текст и кладем его в массив,
присваиваем maxBalance наибольшее значение и уменьшаем currBalance на 1
*/

function stringsInMaxDepth(str) {
  let maxBalance = 0; // 
  let currBalance = 0; // 
  let stopIdx = 0; // 
  let res = []; // [AB]

  for (let i = 0; i < str.length; i++) {
      if (str[i] === '(') {
          currBalance+=1;
          stopIdx = i + 1;
      }

      if (str[i] === ')') {
          if (currBalance > maxBalance) {
              let txt = str.slice(stopIdx, i); // YY

              while (res.length > 0) {
                res.pop()
              }
              res.push(txt) // 
          }
          if (currBalance === maxBalance) {
              let txt = str.slice(stopIdx, i);

              res.push(txt)
          }

          maxBalance = Math.max(maxBalance, currBalance);
          currBalance-=1;
      }
  }

  return res.length ? res : [str];
}


console.log(stringsInMaxDepth("AA(XX((YY))(U))")) //["YY"]
console.log(stringsInMaxDepth("((AAX(AB)(UP)F(Z))(HH))")) // ['AB', 'UP', 'Z']
console.log(stringsInMaxDepth("AAA")) // ["AAA"]
console.log(stringsInMaxDepth("FB(TAIHJK(NZZCGDZXKF(SYMBLACQ)SBJMRFM)PRTRX(JCLYCOXIMOKGGIE)MWIOIJDCLXDSQFHK)WLVYSMNNHIGKR(MOIZLOT(RWMAVXSJQROHJ(GZURPPOQJVMYCE(VCPXSHXQ)LETIEWE(CBC)AAHEEO)NZHIGXBSJATXV)BSBYCMKFFAFZIK(KECNRQ)PIIQZGIDMLNQRQS)VGXXBYD"))
//  ['VCPXSHXQ', 'CBC']
console.log(stringsInMaxDepth("")) // [""]