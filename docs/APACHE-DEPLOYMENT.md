# Apache 静态部署适配与回滚手册

- **适用项目**：加速器指南（AccelGuide / `jiasuqiguide.blog`）
- **构建产物**：纯静态资源目录 `dist/`（生产默认开启收录）与 `dist-preview/`（本地预览 `noindex`）
- **运行时依赖**：零常驻 Node 进程、零服务端数据库、零 SSR

## 1. 部署前授权检查清单

本期工程仅获准**本地开发、本地测试、私有预览与私有工程交付**。在获得站长明确上线授权前，严禁修改生产服务器、DNS 或向搜索引擎提交索引。正式上线前须逐项确认：

1. 目标 Apache 服务器版本及已启用模块（`mod_rewrite`、`mod_headers`、`mod_deflate`、`mod_brotli`、`mod_expires`、`mod_mime`）。
2. 站点根目录（`DocumentRoot`）与目标域名 HTTPS 证书（TLS 1.2/1.3）。
3. 公开收录许可（默认 `npm run build:production` 开启 `INDEXABLE=true`；若暂需私有预览则使用 `npm run build:preview`）。
4. 现有线上目录完整冷备份与回退版本号。

## 2. 静态路由、WASM 与 Pagefind MIME 核对要点

- **DirectoryIndex**：`DirectoryIndex index.html`（Astro 默认目录式输出 `/billing/index.html`）。
- **深层页面刷新与规范斜杠**：所有目录 URL 统一以 `/` 结尾。
- **真实 404**：`ErrorDocument 404 /404.html`（`404.html` 内置 `noindex, nofollow`）。
- **Pagefind 检索静态文件**：必须正确声明 `.wasm` 的 `application/wasm` 类型并允许读取 `/pagefind/*` 分片文件。
- **大小写敏感**：全部输出路径均为小写字母与连字符，兼容 Linux 大小写敏感文件系统。

## 3. 方案 A：允许 `AllowOverride All` 时的 `.htaccess` 示例

仓库已附带模板文件 `public/.htaccess.example`（复制到生产站点根目录重命名为 `.htaccess` 即可）：

```apache
DirectoryIndex index.html
ErrorDocument 404 /404.html

# 正确声明 WASM 与 WebP / SVG MIME 类型（Pagefind 搜索必需）
<IfModule mod_mime.c>
  AddType application/wasm .wasm
  AddType image/webp .webp
  AddType application/javascript .mjs
</IfModule>

# HTTPS 与主域名规范 301（按实际生产域名启用）
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTPS} !=on [OR]
  RewriteCond %{HTTP_HOST} ^www\.jiasuqiguide\.blog$ [NC]
  RewriteRule ^ https://jiasuqiguide.blog%{REQUEST_URI} [L,R=301]
</IfModule>

# 安全响应头与分路径缓存
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"

  <FilesMatch "^robots\.txt$">
    Header set Cache-Control "public, max-age=300, must-revalidate"
  </FilesMatch>
  <FilesMatch "^sitemap\.xml$">
    Header set Cache-Control "public, max-age=0, must-revalidate"
  </FilesMatch>
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 5 minutes"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/webp "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 30 days"
  ExpiresByType application/wasm "access plus 1 day"
</IfModule>

<IfModule mod_deflate.c>
  <IfModule mod_filter.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json image/svg+xml application/wasm
  </IfModule>
</IfModule>
```

## 4. 方案 B：服务器禁止 `.htaccess`（`AllowOverride None`）时的 VirtualHost 配置

将上述 `<IfModule ...>` 规则直接放入 Apache 虚拟主机配置（如 `/etc/apache2/sites-available/jiasuqiguide.blog.conf`）的 `<Directory "/var/www/jiasuqiguide.blog">` 块内，执行 `apachectl configtest && systemctl reload apache2`。

## 5. 备份与回退方法

1. 采用原子目录切换（如 `/var/www/releases/v20261227` + 软链接 `/var/www/jiasuqiguide.blog/current`）。
2. 如发布后发现任何 P0 问题，只需将软链接切回上一版本目录并平滑重载 Apache 即可在数秒内完成回退。
3. **当期验证状态**：已通过 `npm run apache:verify` 在本机独立隔离的 `Apache/2.4.56 (Unix)` 环回实例（`127.0.0.1` 随机空闲端口）完成 **8/8 项实机验证 `PASS`**（涵盖 `DirectoryIndex`、深层路由刷新、`ErrorDocument 404 /404.html`、安全响应头、`robots.txt`/`sitemap.xml` 缓存控制、WebP MIME 与 Pagefind 静态服务），并在实测中捕获修复了 `AddOutputFilterByType` 缺少 `<IfModule mod_filter.c>` 守卫的问题；远程生产服务器上线仍保持未授权 `NOT_RUN`。
