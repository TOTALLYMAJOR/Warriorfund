export function download(name: string, lines: string[]) {
  const url = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'}))
  const link = document.createElement('a')
  link.download = name + '.txt'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
