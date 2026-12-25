/** Temporada navideña: del 1 de diciembre al 6 de enero, según la fecha del dispositivo. */
export function isChristmas(date = new Date()) {
  const month = date.getMonth() // 0 es enero y 11 es diciembre
  return month === 11 || (month === 0 && date.getDate() <= 6)
}
