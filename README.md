# 外贸独立站 GEO 检测器 · Export GEO Checker

**Check an export product page for evidence a buyer can verify.** 14 项产品页检测，支持命令行网址、浏览器读取、粘贴 HTML 和本地文件。无依赖，不调用大模型。

[检测项目与改写示例](guide.md) · [下载浏览器单文件](https://github.com/dongsheng123132/export-geo-checker/releases/latest/download/export-geo-checker.html) · [GEO 服务与验收](https://blog.hequbing.com/post?slug=shenzhen-manufacturing-geo-quote&utm_source=github&utm_medium=referral&utm_campaign=export-geo-checker&utm_content=readme)

由 [贺去病 AI 咨询 · Hequbing](https://blog.hequbing.com/post?slug=shenzhen-manufacturing-geo-quote&utm_source=github&utm_medium=referral&utm_campaign=export-geo-checker&utm_content=consult#contact)（深圳）维护。保存 HTML 后在浏览器打开，无需注册、安装或 API 密钥。也可以下载仓库直接打开 index.html。

![外贸独立站 GEO 检测器界面](preview.png)

## 直接检查一个网址

在仓库目录使用 Node.js 22 或更高版本。示例域名用于演示，请换成你有权检查的产品页最终网址。

```sh
node cli.js https://example.com/ --json
node cli.js example.html --json
```

不安装软件也能打开单文件版。若目标网站禁止浏览器跨域读取，请在浏览器「查看网页源代码」后粘贴，或用命令行读取。输入和结果不会发给作者。输入网址时仅访问指定页面，不执行目标页面脚本。

| 结果 | 如何解读 |
|---|---|
| 发现 | 在静态源码里找到线索，仍要核实内容是否正确 |
| 限制 | 查到 noindex 或 none 指令，需确认适用对象 |
| 按需 | 多语关联或产品结构化数据，依网站情况判断 |
| 未知 | 无法从现有信息判断实际收录 |
| 复核 | 可能缺少内容，或需要浏览器渲染后人工查看 |

### 使用边界

仅分析单页 UTF-8 静态源码，文件和响应限 2 MiB，网络超时 12 秒。粘贴文本限约 209 万字符。请使用最终 URL，不跟随跳转。轻量文本规则可能误判隐藏内容、否定句、复杂标签和动态站点。浏览器版检查页面内 robots 指令，CLI 还读取 HTTP X-Robots-Tag。不检查全站 robots.txt、搜索排名、AI 推荐或真实询盘。不要把 CLI 封装为公开代理。

非终端或 --json 时返回 JSON，含 ok、http_status 和 rows，错误含 error。退出码 0 完成，2 参数错误，3 拒绝不支持的地址，4 无法观测。遇到 403 不计为网站得分为零。

[继续测采购问题](https://github.com/dongsheng123132/b2b-buyer-prompts) · [记录三个平台的推荐结果](https://github.com/dongsheng123132/geo-shortlist-tracker)

## English

Run a single-page static GEO and SEO evidence check locally. The CLI accepts a final HTTP(S) URL or an HTML file. The browser version also supports source paste and import. No ranking predictions or model calls.

## Development

Node.js 22+, no dependencies. Run tests and rebuild the standalone browser app after editing sources.

```sh
node --test test.js
node build.js
```

[MIT](LICENSE) applies to this project's original materials. Third-party articles, trademarks and linked projects retain their respective rights.
