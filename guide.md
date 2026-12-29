# 外贸产品页的 14 项检查

| 检查 | 采购和维护人员如何复核 |
|---|---|
| 标题、主标题、摘要 | 三处是否指向同一种产品与用途？ |
| 页面语言、规范地址、多语版本 | 英文页是否被错误指向另一款产品或中文站首页？ |
| 索引限制 | 逐项确认适用的爬虫、页面指令和 HTTP 响应头。 |
| 产品结构化数据 | 检查 Product 类型与可见内容是否一致，嵌套结构可能漏检。 |
| 起订量、交期与单位、首件与打样 | 样品与批量是否分开，交期从哪一步起算？ |
| 规格与公差、检验资料 | 能否对应到同一规格和图纸版本？ |
| 询价入口 | 表单存在并不保证邮件能够收到，另用授权测试单验证。 |

## 跟着 example.html 改一次

示例写了 MOQ 50、板厚 1.5 mm 和首件支持，交期只写 Fast delivery。先向工厂确认，再把真实限制写进同一段。以下是虚构演练，不能作为任何工厂的承诺。

> Sample dispatch within 7 working days after drawing and colour approval. The first article counts towards 50 units only after written acceptance. A dimensional report is available on request.

再次检查，确认“交期与单位”和“检验资料”出现线索。还要人工确认特殊色、改孔和运输时间的例外。标签只是辅助，条件要让采购直接读到。

## 进一步阅读

- [Google 搜索中的 AI 功能](https://developers.google.com/search/docs/appearance/ai-features)
- [商品结构化数据](https://developers.google.com/search/docs/appearance/structured-data/product)
- [robots 指令](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)
- [多语言与地区版本](https://developers.google.com/search/docs/specialty/international/localized-versions)
