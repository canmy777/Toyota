// 丰云行每日签到（Quantumult X）
// 两种模式合一：
// 1) 重写模式：打开丰云行签到页时自动抓取登录凭证存本地
// 2) 定时模式：每天定时用已存凭证调签到接口，结果弹通知
const KEY = 'fyx_checkin_headers'
const URL = 'https://omb-appapi.fytx.gtmc.com.cn/bff/omb/app/task/user-check-in'
const BODY = JSON.stringify({ modelCode: [], actionCode: '01', userIdentity: '02', source: 1, deviceId: '' })

if (typeof $request !== 'undefined' && $request.headers) {
  const h = $request.headers
  const pick = {}
  for (const k of Object.keys(h)) {
    const lk = k.toLowerCase()
    if (['authorization', 'fyxtoken', 'phone', 'userid', 'uuid', 'appversion', 'type', 'fyxdevice', 'user-agent'].includes(lk)) {
      pick[k] = h[k]
    }
  }
  if (pick.Authorization || pick.authorization) {
    try {
      const b = JSON.parse($request.body || '{}')
      if (b.deviceId) pick.__deviceId = b.deviceId
    } catch (e) {}
    $prefs.setValueForKey(JSON.stringify(pick), KEY)
    $notify('丰云行签到', '凭证已更新', '定时签到将使用最新登录凭证')
  }
  $done({})
} else {
  const saved = $prefs.valueForKey(KEY)
  if (!saved) {
    console.log('丰云行签到：还没有凭证，先打开丰云行进一次签到页抓取凭证')
    $notify('丰云行签到', '还没有凭证', '先打开丰云行进一次签到页抓取凭证')
    $done()
  } else {
    const parsed = JSON.parse(saved)
    const bodyObj = JSON.parse(BODY)
    if (parsed.__deviceId) bodyObj.deviceId = parsed.__deviceId
    delete parsed.__deviceId
    const headers = Object.assign(parsed, {
      'Content-Type': 'application/json',
      Origin: 'https://carapp.gtmc.com.cn',
      Referer: 'https://carapp.gtmc.com.cn/',
    })
    const now = new Date()
    const pad = n => String(n).padStart(2, '0')
    const stamp =
      now.getFullYear() + '/' + pad(now.getMonth() + 1) + '/' + pad(now.getDate()) +
      ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds())
    const phone = parsed.phone || parsed.Phone || ''
    const masked = phone ? phone.slice(0, 3) + '****' + phone.slice(-4) : ''
    const log = result => {
      console.log('⌚ ' + stamp)
      console.log('')
      console.log('ℹ️ 日志等级：INFO')
      console.log('')
      console.log('用户信息：' + (parsed.userid || parsed.userId || '') + (masked ? ' - ' + masked : ''))
      console.log('')
      console.log('▼ 📣 系统通知：')
      console.log('丰云行')
      if (masked) console.log(masked)
      console.log((now.getMonth() + 1) + '月' + now.getDate() + '日，' + result)
      console.log('{}')
      console.log('')
      console.log('🚩 执行结束！')
    }
    $task.fetch({ url: URL, method: 'POST', headers, body: JSON.stringify(bodyObj) }).then(
      resp => {
        let msg = 'HTTP ' + resp.statusCode
        try {
          const data = JSON.parse(resp.body)
          const code = data.header && data.header.code
          const text = (data.header && data.header.message) || ''
          msg = code === 10000000 ? '签到成功 🎉' : '签到失败，返回 ' + code + ' ' + text
        } catch (e) {}
        log(msg)
        $notify('丰云行签到', msg, '')
        $done()
      },
      err => {
        const msg = '请求失败：' + String(err && err.error ? err.error : err)
        log(msg)
        $notify('丰云行签到', msg, '')
        $done()
      }
    )
  }
}
