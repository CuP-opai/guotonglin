export function check(condition, message = '输入内容无效') {
  if (!condition) throw new RangeError(message)
}
export function text(value, maxLength = 100) {
  check(typeof value === 'string' && value.trim() && value.length <= maxLength)
  return value.trim()
}
export function website(value) {
  const url = text(value, 500)
  check(/^https:\/\//i.test(url) && URL.canParse(url), '请填写有效的 HTTPS 官网地址')
  return url
}
