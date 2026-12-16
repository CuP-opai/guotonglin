// 首页和分类页共用搜索字段和多关键词规则。
export function searchTools(tools, { category, price, keyword }) {
  const terms = keyword.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return tools.filter((tool) => {
    if (category !== '全部' && category !== tool.category) return false
    if (price && price !== tool.price) return false
    if (!terms.length) return true
    const content = [
      tool.name,
      tool.category,
      tool.price,
      tool.desc,
      ...tool.tags,
      ...tool.features,
      ...tool.examples,
    ]
      .join(' ')
      .toLowerCase()
    return terms.every((term) => content.includes(term))
  })
}
