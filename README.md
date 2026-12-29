# Toyota

广汽丰田丰云行每日自动签到（Quantumult X）。

## 安装
1. QX 设置 → 重写 → 添加远程重写：
   `https://raw.githubusercontent.com/canmy777/Toyota/main/fyx-checkin.conf`
   启用，并确认 MitM 已开启。
2. QX 设置 → 定时任务，添加：
   `30 8 * * * https://raw.githubusercontent.com/canmy777/Toyota/main/fyx-checkin.js, tag=丰云行签到, enabled=true`
3. 打开丰云行进一次签到页，看到「凭证已更新」通知即抓取成功。
4. 之后每天 08:30 自动签到并通知结果；凭证过期时再进一次签到页刷新。

脚本二合一：重写模式抓取登录凭证存本地，定时模式用凭证调签到接口。
