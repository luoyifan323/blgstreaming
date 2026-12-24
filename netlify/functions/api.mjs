// Cloudflare Pages Function: handles all /api/* routes natively on Cloudflare Edge
const PLAYERS = [
  {
    "id": "smoggy",
    "name": "Smoggy",
    "realName": "张钊",
    "biliName": "BLG_Smoggy",
    "uid": 492639248,
    "roomId": 1731839361,
    "seriesId": 5192768,
    "animalName": "奶牛猫",
    "animalTag": "高冷又可爱的放大镜奶牛猫",
    "avatar": "/assets/smoggy.jpg",
    "accentColor": "#00AEEC",
    "accentSoft": "rgba(0, 174, 236, 0.16)",
    "badgeColor": "#FB7299"
  },
  {
    "id": "alvin",
    "name": "alvin",
    "realName": "洪铮",
    "biliName": "BLG_alvin",
    "uid": 3706992986163205,
    "roomId": 1731837855,
    "seriesId": 5193806,
    "animalName": "小水獭",
    "animalTag": "呆萌戴眼镜的观察家小水獭",
    "avatar": "/assets/alvin.jpg",
    "accentColor": "#FB7299",
    "accentSoft": "rgba(251, 114, 153, 0.18)",
    "badgeColor": "#00AEEC"
  },
  {
    "id": "whzy",
    "name": "whzy",
    "realName": "王昊哲",
    "biliName": "BLG_whzy",
    "uid": 355071645,
    "roomId": 25277646,
    "seriesId": 3089246,
    "animalName": "伯恩山小狗",
    "animalTag": "元气泪痣垂耳大狗狗",
    "avatar": "/assets/whzy.jpg",
    "accentColor": "#00AEEC",
    "accentSoft": "rgba(0, 174, 236, 0.16)",
    "badgeColor": "#FB7299"
  },
  {
    "id": "nephh",
    "name": "nephh",
    "realName": "Marcus Tan",
    "biliName": "BLG_nephh",
    "uid": 3546696415972018,
    "roomId": 1939021227,
    "seriesId": 4171514,
    "animalName": "花栗鼠",
    "animalTag": "鼓腮帮元气小花栗鼠",
    "avatar": "/assets/nephh.jpg",
    "accentColor": "#FB7299",
    "accentSoft": "rgba(251, 114, 153, 0.18)",
    "badgeColor": "#00AEEC"
  },
  {
    "id": "knight",
    "name": "Knight",
    "realName": "刘宇翔",
    "biliName": "BLG_KnightQaQ",
    "uid": 405773344,
    "roomId": 25383355,
    "seriesId": 3350273,
    "animalName": "小白兔",
    "animalTag": "戴眼镜的粉嫩小兔几",
    "avatar": "/assets/knight.jpg",
    "accentColor": "#00AEEC",
    "accentSoft": "rgba(0, 174, 236, 0.16)",
    "badgeColor": "#FB7299"
  },
  {
    "id": "rushia",
    "name": "rushia",
    "realName": "王晓杰",
    "biliName": "BLG_rushia",
    "uid": 3546759859014275,
    "roomId": 1977291374,
    "seriesId": 4465445,
    "animalName": "北极熊",
    "animalTag": "软萌蓝白小白熊",
    "avatar": "/assets/rushia.jpg",
    "accentColor": "#FB7299",
    "accentSoft": "rgba(251, 114, 153, 0.18)",
    "badgeColor": "#00AEEC"
  }
];
const INITIAL_STATS = {"lastCheckedAt":1798120500908,"checkIntervalMinutes":30,"players":{"smoggy":{"totalSeconds":109553,"sessionCount":12,"activeSession":null,"lastLiveAt":1798031175000,"lastTitle":"萌新驾到，多多指教！","dailySeconds":{"2026-12-23":7575,"2026-12-22":14497,"2026-12-21":12856,"2026-12-16":7129,"2026-12-15":10866,"2026-12-14":10446,"2026-12-12":15232,"2026-12-11":3633,"2026-12-09":6752,"2026-12-08":6623,"2026-12-02":8915,"2026-12-01":5029},"sessions":[{"id":"replay_BV1E7UXzHEsV","bvid":"BV1E7UXzHEsV","url":"https://www.bilibili.com/video/BV1E7UXzHEsV","startTimeMs":1798023600000,"endTimeMs":1798031175000,"durationSeconds":7575,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月23日19点场","manual":false,"source":"replay"},{"id":"replay_BV1a3Ukz1E6N","bvid":"BV1a3Ukz1E6N","url":"https://www.bilibili.com/video/BV1a3Ukz1E6N","startTimeMs":1797922800000,"endTimeMs":1797937297000,"durationSeconds":14497,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月22日15点场","manual":false,"source":"replay"},{"id":"replay_BV1vASAzkEKF","bvid":"BV1vASAzkEKF","url":"https://www.bilibili.com/video/BV1vASAzkEKF","startTimeMs":1797854400000,"endTimeMs":1797867256000,"durationSeconds":12856,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月21日20点场","manual":false,"source":"replay"},{"id":"replay_BV1dTmSzqEQu","bvid":"BV1dTmSzqEQu","url":"https://www.bilibili.com/video/BV1dTmSzqEQu","startTimeMs":1797429600000,"endTimeMs":1797436729000,"durationSeconds":7129,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月16日22点场","manual":false,"source":"replay"},{"id":"replay_BV15PUMzpEDd","bvid":"BV15PUMzpEDd","url":"https://www.bilibili.com/video/BV15PUMzpEDd","startTimeMs":1797339600000,"endTimeMs":1797350466000,"durationSeconds":10866,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月15日21点场","manual":false,"source":"replay"},{"id":"replay_BV1S6UFzREW2","bvid":"BV1S6UFzREW2","url":"https://www.bilibili.com/video/BV1S6UFzREW2","startTimeMs":1797253200000,"endTimeMs":1797263646000,"durationSeconds":10446,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月14日21点场","manual":false,"source":"replay"},{"id":"replay_BV1FLyNzyEQv","bvid":"BV1FLyNzyEQv","url":"https://www.bilibili.com/video/BV1FLyNzyEQv","startTimeMs":1797066000000,"endTimeMs":1797081232000,"durationSeconds":15232,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月12日17点场","manual":false,"source":"replay"},{"id":"replay_BV1ByCozDErn","bvid":"BV1ByCozDErn","url":"https://www.bilibili.com/video/BV1ByCozDErn","startTimeMs":1796994000000,"endTimeMs":1796997633000,"durationSeconds":3633,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月11日21点场","manual":false,"source":"replay"},{"id":"replay_BV16uC6z6E28","bvid":"BV16uC6z6E28","url":"https://www.bilibili.com/video/BV16uC6z6E28","startTimeMs":1796824800000,"endTimeMs":1796831552000,"durationSeconds":6752,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月09日22点场","manual":false,"source":"replay"},{"id":"replay_BV1kNCbzyEFt","bvid":"BV1kNCbzyEFt","url":"https://www.bilibili.com/video/BV1kNCbzyEFt","startTimeMs":1796738400000,"endTimeMs":1796745023000,"durationSeconds":6623,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月08日22点场","manual":false,"source":"replay"},{"id":"replay_BV1A8kqziE9q","bvid":"BV1A8kqziE9q","url":"https://www.bilibili.com/video/BV1A8kqziE9q","startTimeMs":1796216400000,"endTimeMs":1796225315000,"durationSeconds":8915,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月02日21点场","manual":false,"source":"replay"},{"id":"replay_BV1fr1vzcE7C","bvid":"BV1fr1vzcE7C","url":"https://www.bilibili.com/video/BV1fr1vzcE7C","startTimeMs":1796133600000,"endTimeMs":1796138629000,"durationSeconds":5029,"title":"【直播回放】萌新驾到，多多指教！ 2026年12月01日22点场","manual":false,"source":"replay"}]},"alvin":{"totalSeconds":147038,"sessionCount":15,"activeSession":null,"lastLiveAt":1798093023000,"lastTitle":"晚上好，我是小Y","dailySeconds":{"2026-12-24":4623,"2026-12-23":9701,"2026-12-21":11756,"2026-12-20":16486,"2026-12-16":9075,"2026-12-15":14080,"2026-12-14":14156,"2026-12-12":23191,"2026-12-11":4097,"2026-12-10":5132,"2026-12-09":11028,"2026-12-07":8357,"2026-12-02":7521,"2026-12-01":7835},"sessions":[{"id":"replay_BV1a1SWzYE1c","bvid":"BV1a1SWzYE1c","url":"https://www.bilibili.com/video/BV1a1SWzYE1c","startTimeMs":1798088400000,"endTimeMs":1798093023000,"durationSeconds":4623,"title":"【直播回放】晚上好，我是小Y 2026年12月24日13点场","manual":false,"source":"replay"},{"id":"replay_BV1FtSHzMEb7","bvid":"BV1FtSHzMEb7","url":"https://www.bilibili.com/video/BV1FtSHzMEb7","startTimeMs":1798034400000,"endTimeMs":1798044101000,"durationSeconds":9701,"title":"【直播回放】晚上好，我是小Y 2026年12月23日22点场","manual":false,"source":"replay"},{"id":"replay_BV1XMSAzMEHk","bvid":"BV1XMSAzMEHk","url":"https://www.bilibili.com/video/BV1XMSAzMEHk","startTimeMs":1797858000000,"endTimeMs":1797869756000,"durationSeconds":11756,"title":"【直播回放】晚上好，我是小Y 2026年12月21日21点场","manual":false,"source":"replay"},{"id":"replay_BV1WfUszSEwy","bvid":"BV1WfUszSEwy","url":"https://www.bilibili.com/video/BV1WfUszSEwy","startTimeMs":1797757200000,"endTimeMs":1797773686000,"durationSeconds":16486,"title":"【直播回放】晚上好，我是小Y 2026年12月20日17点场","manual":false,"source":"replay"},{"id":"replay_BV1QnmQziE4j","bvid":"BV1QnmQziE4j","url":"https://www.bilibili.com/video/BV1QnmQziE4j","startTimeMs":1797433200000,"endTimeMs":1797442275000,"durationSeconds":9075,"title":"【直播回放】晚上好，我是小Y 2026年12月16日23点场","manual":false,"source":"replay"},{"id":"replay_BV1GXUgztErW","bvid":"BV1GXUgztErW","url":"https://www.bilibili.com/video/BV1GXUgztErW","startTimeMs":1797343200000,"endTimeMs":1797357280000,"durationSeconds":14080,"title":"【直播回放】晚上好，我是小Y 2026年12月15日22点场","manual":false,"source":"replay"},{"id":"replay_BV1oxUFzNEiL","bvid":"BV1oxUFzNEiL","url":"https://www.bilibili.com/video/BV1oxUFzNEiL","startTimeMs":1797253200000,"endTimeMs":1797267356000,"durationSeconds":14156,"title":"【直播回放】晚上好，我是小Y 2026年12月14日21点场","manual":false,"source":"replay"},{"id":"replay_BV1TFyNz9Er2","bvid":"BV1TFyNz9Er2","url":"https://www.bilibili.com/video/BV1TFyNz9Er2","startTimeMs":1797066000000,"endTimeMs":1797089191000,"durationSeconds":23191,"title":"【直播回放】晚上好，我是小Y 2026年12月12日17点场","manual":false,"source":"replay"},{"id":"replay_BV1AvCozZEnA","bvid":"BV1AvCozZEnA","url":"https://www.bilibili.com/video/BV1AvCozZEnA","startTimeMs":1796994000000,"endTimeMs":1796998097000,"durationSeconds":4097,"title":"【直播回放】晚上好，我是小Y 2026年12月11日21点场","manual":false,"source":"replay"},{"id":"replay_BV1CuCHzZEJd","bvid":"BV1CuCHzZEJd","url":"https://www.bilibili.com/video/BV1CuCHzZEJd","startTimeMs":1796907600000,"endTimeMs":1796912732000,"durationSeconds":5132,"title":"【直播回放】晚上好，我是小Y 2026年12月10日21点场","manual":false,"source":"replay"},{"id":"replay_BV1kKC6zkEPn","bvid":"BV1kKC6zkEPn","url":"https://www.bilibili.com/video/BV1kKC6zkEPn","startTimeMs":1796824800000,"endTimeMs":1796830385000,"durationSeconds":5585,"title":"【直播回放】晚上好，我是小Y 2026年12月09日22点场","manual":false,"source":"replay"},{"id":"replay_BV1vACazkEmN","bvid":"BV1vACazkEmN","url":"https://www.bilibili.com/video/BV1vACazkEmN","startTimeMs":1796745600000,"endTimeMs":1796751043000,"durationSeconds":5443,"title":"【直播回放】晚上好，我是小Y 2026年12月09日00点场","manual":false,"source":"replay"},{"id":"replay_BV1VgCFzUEVh","bvid":"BV1VgCFzUEVh","url":"https://www.bilibili.com/video/BV1VgCFzUEVh","startTimeMs":1796641200000,"endTimeMs":1796649557000,"durationSeconds":8357,"title":"【直播回放】晚上好，我是小Y 2026年12月07日19点场","manual":false,"source":"replay"},{"id":"replay_BV1bECFzGEmZ","bvid":"BV1bECFzGEmZ","url":"https://www.bilibili.com/video/BV1bECFzGEmZ","startTimeMs":1796216400000,"endTimeMs":1796223921000,"durationSeconds":7521,"title":"【直播回放】晚上好，我是小Y 2026年12月02日21点场","manual":false,"source":"replay"},{"id":"replay_BV1YgCFzmERw","bvid":"BV1YgCFzmERw","url":"https://www.bilibili.com/video/BV1YgCFzmERw","startTimeMs":1796137200000,"endTimeMs":1796145035000,"durationSeconds":7835,"title":"【直播回放】晚上好，我是小Y 2026年12月01日23点场","manual":false,"source":"replay"}]},"whzy":{"totalSeconds":108284,"sessionCount":10,"activeSession":null,"lastLiveAt":1797938773000,"lastTitle":"通勤路上。。。。","dailySeconds":{"2026-12-22":23173,"2026-12-21":11539,"2026-12-16":9906,"2026-12-15":11602,"2026-12-14":12473,"2026-12-11":4325,"2026-12-10":9710,"2026-12-09":7659,"2026-12-02":9735,"2026-12-01":8162},"sessions":[{"id":"replay_BV1GgUkz7Ekk","bvid":"BV1GgUkz7Ekk","url":"https://www.bilibili.com/video/BV1GgUkz7Ekk","startTimeMs":1797915600000,"endTimeMs":1797938773000,"durationSeconds":23173,"title":"【直播回放】通勤路上。。。。 2026年12月22日13点场","manual":false,"source":"replay"},{"id":"replay_BV1aMSAzMESd","bvid":"BV1aMSAzMESd","url":"https://www.bilibili.com/video/BV1aMSAzMESd","startTimeMs":1797858000000,"endTimeMs":1797869539000,"durationSeconds":11539,"title":"【直播回放】晚上好，港服排位 2026年12月21日21点场","manual":false,"source":"replay"},{"id":"replay_BV18NmXziEat","bvid":"BV18NmXziEat","url":"https://www.bilibili.com/video/BV18NmXziEat","startTimeMs":1797429600000,"endTimeMs":1797439506000,"durationSeconds":9906,"title":"【直播回放】晚上好，港服排位 2026年12月16日22点场","manual":false,"source":"replay"},{"id":"replay_BV17dUTzZEke","bvid":"BV17dUTzZEke","url":"https://www.bilibili.com/video/BV17dUTzZEke","startTimeMs":1797343200000,"endTimeMs":1797354802000,"durationSeconds":11602,"title":"【直播回放】晚上好，港服排位 2026年12月15日22点场","manual":false,"source":"replay"},{"id":"replay_BV1o4UFzeEVs","bvid":"BV1o4UFzeEVs","url":"https://www.bilibili.com/video/BV1o4UFzeEVs","startTimeMs":1797253200000,"endTimeMs":1797265673000,"durationSeconds":12473,"title":"【直播回放】晚上好，港服排位 2026年12月14日21点场","manual":false,"source":"replay"},{"id":"replay_BV1CeCoztEyK","bvid":"BV1CeCoztEyK","url":"https://www.bilibili.com/video/BV1CeCoztEyK","startTimeMs":1796994000000,"endTimeMs":1796998325000,"durationSeconds":4325,"title":"【直播回放】晚上好，港服排位 2026年12月11日21点场","manual":false,"source":"replay"},{"id":"replay_BV1ziCnznEe6","bvid":"BV1ziCnznEe6","url":"https://www.bilibili.com/video/BV1ziCnznEe6","startTimeMs":1796907600000,"endTimeMs":1796917310000,"durationSeconds":9710,"title":"【直播回放】晚上好，港服排位 2026年12月10日21点场","manual":false,"source":"replay"},{"id":"replay_BV1YWC6zcEB7","bvid":"BV1YWC6zcEB7","url":"https://www.bilibili.com/video/BV1YWC6zcEB7","startTimeMs":1796824800000,"endTimeMs":1796832459000,"durationSeconds":7659,"title":"【直播回放】晚上好，港服排位 2026年12月09日22点场","manual":false,"source":"replay"},{"id":"replay_BV1wakqzNEqs","bvid":"BV1wakqzNEqs","url":"https://www.bilibili.com/video/BV1wakqzNEqs","startTimeMs":1796216400000,"endTimeMs":1796226135000,"durationSeconds":9735,"title":"【直播回放】晚上好，港服排位 2026年12月02日21点场","manual":false,"source":"replay"},{"id":"replay_BV1Vq1BzhEFi","bvid":"BV1Vq1BzhEFi","url":"https://www.bilibili.com/video/BV1Vq1BzhEFi","startTimeMs":1796133600000,"endTimeMs":1796141762000,"durationSeconds":8162,"title":"【直播回放】晚上好，港服排位 2026年12月01日22点场","manual":false,"source":"replay"}]},"nephh":{"totalSeconds":121110,"sessionCount":14,"activeSession":null,"lastLiveAt":1798093522000,"lastTitle":"新加坡一个人","dailySeconds":{"2026-12-24":5122,"2026-12-23":18784,"2026-12-21":15450,"2026-12-20":4918,"2026-12-16":8717,"2026-12-15":11538,"2026-12-14":9785,"2026-12-11":3674,"2026-12-10":5108,"2026-12-09":5182,"2026-12-08":6179,"2026-12-07":13802,"2026-12-02":7744,"2026-12-01":5107},"sessions":[{"id":"replay_BV1X1SWzYEyL","bvid":"BV1X1SWzYEyL","url":"https://www.bilibili.com/video/BV1X1SWzYEyL","startTimeMs":1798088400000,"endTimeMs":1798093522000,"durationSeconds":5122,"title":"【直播回放】新加坡一个人 2026年12月24日13点场","manual":false,"source":"replay"},{"id":"replay_BV1G8UXzVEjN","bvid":"BV1G8UXzVEjN","url":"https://www.bilibili.com/video/BV1G8UXzVEjN","startTimeMs":1798016400000,"endTimeMs":1798035184000,"durationSeconds":18784,"title":"【直播回放】新加坡一个人 2026年12月23日17点场","manual":false,"source":"replay"},{"id":"replay_BV14ESAzhE14","bvid":"BV14ESAzhE14","url":"https://www.bilibili.com/video/BV14ESAzhE14","startTimeMs":1797854400000,"endTimeMs":1797869850000,"durationSeconds":15450,"title":"【直播回放】新加坡一个人 2026年12月21日20点场","manual":false,"source":"replay"},{"id":"replay_BV19MUJzEENb","bvid":"BV19MUJzEENb","url":"https://www.bilibili.com/video/BV19MUJzEENb","startTimeMs":1797696000000,"endTimeMs":1797700918000,"durationSeconds":4918,"title":"【直播回放】新加坡一个人 2026年12月20日00点场","manual":false,"source":"replay"},{"id":"replay_BV1vRmQzVE2w","bvid":"BV1vRmQzVE2w","url":"https://www.bilibili.com/video/BV1vRmQzVE2w","startTimeMs":1797429600000,"endTimeMs":1797438317000,"durationSeconds":8717,"title":"【直播回放】新加坡一个人 2026年12月16日22点场","manual":false,"source":"replay"},{"id":"replay_BV17ZUTz4EXi","bvid":"BV17ZUTz4EXi","url":"https://www.bilibili.com/video/BV17ZUTz4EXi","startTimeMs":1797339600000,"endTimeMs":1797351138000,"durationSeconds":11538,"title":"【直播回放】新加坡一个人 2026年12月15日21点场","manual":false,"source":"replay"},{"id":"replay_BV1RaUFzcEKW","bvid":"BV1RaUFzcEKW","url":"https://www.bilibili.com/video/BV1RaUFzcEKW","startTimeMs":1797253200000,"endTimeMs":1797262985000,"durationSeconds":9785,"title":"【直播回放】新加坡一个人 2026年12月14日21点场","manual":false,"source":"replay"},{"id":"replay_BV166CozWExs","bvid":"BV166CozWExs","url":"https://www.bilibili.com/video/BV166CozWExs","startTimeMs":1796994000000,"endTimeMs":1796997674000,"durationSeconds":3674,"title":"【直播回放】新加坡一个人 2026年12月11日21点场","manual":false,"source":"replay"},{"id":"replay_BV1p3CHz4EV1","bvid":"BV1p3CHz4EV1","url":"https://www.bilibili.com/video/BV1p3CHz4EV1","startTimeMs":1796907600000,"endTimeMs":1796912708000,"durationSeconds":5108,"title":"【直播回放】新加坡一个人 2026年12月10日21点场","manual":false,"source":"replay"},{"id":"replay_BV1FxCqzAEtC","bvid":"BV1FxCqzAEtC","url":"https://www.bilibili.com/video/BV1FxCqzAEtC","startTimeMs":1796824800000,"endTimeMs":1796829982000,"durationSeconds":5182,"title":"【直播回放】新加坡一个人 2026年12月09日22点场","manual":false,"source":"replay"},{"id":"replay_BV1KqCbzXEkx","bvid":"BV1KqCbzXEkx","url":"https://www.bilibili.com/video/BV1KqCbzXEkx","startTimeMs":1796738400000,"endTimeMs":1796744579000,"durationSeconds":6179,"title":"【直播回放】新加坡一个人 2026年12月08日22点场","manual":false,"source":"replay"},{"id":"replay_BV1CjkQzrEj8","bvid":"BV1CjkQzrEj8","url":"https://www.bilibili.com/video/BV1CjkQzrEj8","startTimeMs":1796634000000,"endTimeMs":1796647802000,"durationSeconds":13802,"title":"【直播回放】新加坡一个人 2026年12月07日17点场","manual":false,"source":"replay"},{"id":"replay_BV1FikqzaEBJ","bvid":"BV1FikqzaEBJ","url":"https://www.bilibili.com/video/BV1FikqzaEBJ","startTimeMs":1796216400000,"endTimeMs":1796224144000,"durationSeconds":7744,"title":"【直播回放】新加坡一个人 2026年12月02日21点场","manual":false,"source":"replay"},{"id":"replay_BV1fr1vzcEKN","bvid":"BV1fr1vzcEKN","url":"https://www.bilibili.com/video/BV1fr1vzcEKN","startTimeMs":1796133600000,"endTimeMs":1796138707000,"durationSeconds":5107,"title":"【直播回放】新加坡一个人 2026年12月01日22点场","manual":false,"source":"replay"}]},"knight":{"totalSeconds":129355,"sessionCount":14,"activeSession":null,"lastLiveAt":1798090233000,"lastTitle":"玩吗自己","dailySeconds":{"2026-12-24":9033,"2026-12-22":13752,"2026-12-21":7382,"2026-12-20":14759,"2026-12-16":5801,"2026-12-15":11579,"2026-12-14":11125,"2026-12-12":17081,"2026-12-11":3676,"2026-12-10":8463,"2026-12-09":4860,"2026-12-07":8852,"2026-12-02":8579,"2026-12-01":4413},"sessions":[{"id":"replay_BV1DQSWzbEKv","bvid":"BV1DQSWzbEKv","url":"https://www.bilibili.com/video/BV1DQSWzbEKv","startTimeMs":1798081200000,"endTimeMs":1798090233000,"durationSeconds":9033,"title":"【直播回放】玩吗自己 2026年12月24日11点场","manual":false,"source":"replay"},{"id":"replay_BV1GgUkzjEzU","bvid":"BV1GgUkzjEzU","url":"https://www.bilibili.com/video/BV1GgUkzjEzU","startTimeMs":1797922800000,"endTimeMs":1797936552000,"durationSeconds":13752,"title":"【直播回放】玩吗自己 2026年12月22日15点场","manual":false,"source":"replay"},{"id":"replay_BV1EvSAzSE2b","bvid":"BV1EvSAzSE2b","url":"https://www.bilibili.com/video/BV1EvSAzSE2b","startTimeMs":1797858000000,"endTimeMs":1797865382000,"durationSeconds":7382,"title":"【直播回放】玩吗自己 2026年12月21日21点场","manual":false,"source":"replay"},{"id":"replay_BV1VBUszPEnk","bvid":"BV1VBUszPEnk","url":"https://www.bilibili.com/video/BV1VBUszPEnk","startTimeMs":1797764400000,"endTimeMs":1797779159000,"durationSeconds":14759,"title":"【直播回放】玩吗自己 2026年12月20日19点场","manual":false,"source":"replay"},{"id":"replay_BV1nZmUzyEmR","bvid":"BV1nZmUzyEmR","url":"https://www.bilibili.com/video/BV1nZmUzyEmR","startTimeMs":1797429600000,"endTimeMs":1797435401000,"durationSeconds":5801,"title":"【直播回放】玩吗自己 2026年12月16日22点场","manual":false,"source":"replay"},{"id":"replay_BV1LwUMz9EcT","bvid":"BV1LwUMz9EcT","url":"https://www.bilibili.com/video/BV1LwUMz9EcT","startTimeMs":1797339600000,"endTimeMs":1797351179000,"durationSeconds":11579,"title":"【直播回放】玩吗Yosemite 2026年12月15日21点场","manual":false,"source":"replay"},{"id":"replay_BV1eaUFzwEqG","bvid":"BV1eaUFzwEqG","url":"https://www.bilibili.com/video/BV1eaUFzwEqG","startTimeMs":1797249600000,"endTimeMs":1797260725000,"durationSeconds":11125,"title":"【直播回放】玩吗LYS 2026年12月14日20点场","manual":false,"source":"replay"},{"id":"replay_BV1f7yNz3Es9","bvid":"BV1f7yNz3Es9","url":"https://www.bilibili.com/video/BV1f7yNz3Es9","startTimeMs":1797062400000,"endTimeMs":1797079481000,"durationSeconds":17081,"title":"【直播回放】厦门邀请赛 AG vs LEV 2026年12月12日16点场","manual":false,"source":"replay"},{"id":"replay_BV1n6CozsEWD","bvid":"BV1n6CozsEWD","url":"https://www.bilibili.com/video/BV1n6CozsEWD","startTimeMs":1796994000000,"endTimeMs":1796997676000,"durationSeconds":3676,"title":"【直播回放】玩吗 2026年12月11日21点场","manual":false,"source":"replay"},{"id":"replay_BV1jWCHzJE1c","bvid":"BV1jWCHzJE1c","url":"https://www.bilibili.com/video/BV1jWCHzJE1c","startTimeMs":1796907600000,"endTimeMs":1796916063000,"durationSeconds":8463,"title":"【直播回放】玩吗 2026年12月10日21点场","manual":false,"source":"replay"},{"id":"replay_BV178Cqz8EZ2","bvid":"BV178Cqz8EZ2","url":"https://www.bilibili.com/video/BV178Cqz8EZ2","startTimeMs":1796824800000,"endTimeMs":1796829660000,"durationSeconds":4860,"title":"【直播回放】玩吗 2026年12月09日22点场","manual":false,"source":"replay"},{"id":"replay_BV1GBkQz4E5N","bvid":"BV1GBkQz4E5N","url":"https://www.bilibili.com/video/BV1GBkQz4E5N","startTimeMs":1796637600000,"endTimeMs":1796646452000,"durationSeconds":8852,"title":"【直播回放】厦门邀请赛 AG vs JDG 2026年12月07日18点场","manual":false,"source":"replay"},{"id":"replay_BV1E9kezpEdP","bvid":"BV1E9kezpEdP","url":"https://www.bilibili.com/video/BV1E9kezpEdP","startTimeMs":1796216400000,"endTimeMs":1796224979000,"durationSeconds":8579,"title":"【直播回放】沙琪玛沙琪玛 2026年12月02日21点场","manual":false,"source":"replay"},{"id":"replay_BV1vU1vzxEws","bvid":"BV1vU1vzxEws","url":"https://www.bilibili.com/video/BV1vU1vzxEws","startTimeMs":1796137200000,"endTimeMs":1796141613000,"durationSeconds":4413,"title":"【直播回放】沙琪玛沙琪玛 2026年12月01日23点场","manual":false,"source":"replay"}]},"rushia":{"totalSeconds":141522,"sessionCount":17,"activeSession":null,"lastLiveAt":1798091976000,"lastTitle":"人生就像愤怒的小鸟","dailySeconds":{"2026-12-24":3576,"2026-12-23":16328,"2026-12-22":11682,"2026-12-21":17478,"2026-12-19":9333,"2026-12-16":13158,"2026-12-15":15832,"2026-12-14":13259,"2026-12-11":4627,"2026-12-10":9262,"2026-12-09":3696,"2026-12-08":7679,"2026-12-02":8455,"2026-12-01":7157},"sessions":[{"id":"replay_BV1amSWzwEtM","bvid":"BV1amSWzwEtM","url":"https://www.bilibili.com/video/BV1amSWzwEtM","startTimeMs":1798088400000,"endTimeMs":1798091976000,"durationSeconds":3576,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月24日13点场","manual":false,"source":"replay"},{"id":"replay_BV1bdUQziEHN","bvid":"BV1bdUQziEHN","url":"https://www.bilibili.com/video/BV1bdUQziEHN","startTimeMs":1798020000000,"endTimeMs":1798036208000,"durationSeconds":16208,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月23日18点场","manual":false,"source":"replay"},{"id":"replay_BV1dfUDzyE9x","bvid":"BV1dfUDzyE9x","url":"https://www.bilibili.com/video/BV1dfUDzyE9x","startTimeMs":1798016400000,"endTimeMs":1798016520000,"durationSeconds":120,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月23日17点场","manual":false,"source":"replay"},{"id":"replay_BV1fqUkzoEvw","bvid":"BV1fqUkzoEvw","url":"https://www.bilibili.com/video/BV1fqUkzoEvw","startTimeMs":1797933600000,"endTimeMs":1797937683000,"durationSeconds":4083,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月22日18点场","manual":false,"source":"replay"},{"id":"replay_BV1kVUCzAEk6","bvid":"BV1kVUCzAEk6","url":"https://www.bilibili.com/video/BV1kVUCzAEk6","startTimeMs":1797922800000,"endTimeMs":1797930399000,"durationSeconds":7599,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月22日15点场","manual":false,"source":"replay"},{"id":"replay_BV1kmSwzQE3m","bvid":"BV1kmSwzQE3m","url":"https://www.bilibili.com/video/BV1kmSwzQE3m","startTimeMs":1797858000000,"endTimeMs":1797873802000,"durationSeconds":15802,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月21日21点场","manual":false,"source":"replay"},{"id":"replay_BV1RcSczNEpw","bvid":"BV1RcSczNEpw","url":"https://www.bilibili.com/video/BV1RcSczNEpw","startTimeMs":1797854400000,"endTimeMs":1797856076000,"durationSeconds":1676,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月21日20点场","manual":false,"source":"replay"},{"id":"replay_BV1uxU5zaED7","bvid":"BV1uxU5zaED7","url":"https://www.bilibili.com/video/BV1uxU5zaED7","startTimeMs":1797670800000,"endTimeMs":1797680133000,"durationSeconds":9333,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月19日17点场","manual":false,"source":"replay"},{"id":"replay_BV1UbmQzcEwv","bvid":"BV1UbmQzcEwv","url":"https://www.bilibili.com/video/BV1UbmQzcEwv","startTimeMs":1797429600000,"endTimeMs":1797442758000,"durationSeconds":13158,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月16日22点场","manual":false,"source":"replay"},{"id":"replay_BV13gUMzEEWP","bvid":"BV13gUMzEEWP","url":"https://www.bilibili.com/video/BV13gUMzEEWP","startTimeMs":1797339600000,"endTimeMs":1797355432000,"durationSeconds":15832,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月15日21点场","manual":false,"source":"replay"},{"id":"replay_BV1ARUFzjEEQ","bvid":"BV1ARUFzjEEQ","url":"https://www.bilibili.com/video/BV1ARUFzjEEQ","startTimeMs":1797249600000,"endTimeMs":1797262859000,"durationSeconds":13259,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月14日20点场","manual":false,"source":"replay"},{"id":"replay_BV1CvCozoEce","bvid":"BV1CvCozoEce","url":"https://www.bilibili.com/video/BV1CvCozoEce","startTimeMs":1796994000000,"endTimeMs":1796998627000,"durationSeconds":4627,"title":"【直播回放】人生就像愤怒的小鸟 2026年12月11日21点场","manual":false,"source":"replay"},{"id":"replay_BV1EECHzQEen","bvid":"BV1EECHzQEen","url":"https://www.bilibili.com/video/BV1EECHzQEen","startTimeMs":1796907600000,"endTimeMs":1796916862000,"durationSeconds":9262,"title":"【直播回放】亚服新号冲赋能 2026年12月10日21点场","manual":false,"source":"replay"},{"id":"replay_BV143CqzkEMF","bvid":"BV143CqzkEMF","url":"https://www.bilibili.com/video/BV143CqzkEMF","startTimeMs":1796824800000,"endTimeMs":1796828496000,"durationSeconds":3696,"title":"【直播回放】亚服新号冲赋能 2026年12月09日22点场","manual":false,"source":"replay"},{"id":"replay_BV1pPCbzLEHJ","bvid":"BV1pPCbzLEHJ","url":"https://www.bilibili.com/video/BV1pPCbzLEHJ","startTimeMs":1796738400000,"endTimeMs":1796746079000,"durationSeconds":7679,"title":"【直播回放】亚服新号冲赋能 2026年12月08日22点场","manual":false,"source":"replay"},{"id":"replay_BV1HUkezdEwp","bvid":"BV1HUkezdEwp","url":"https://www.bilibili.com/video/BV1HUkezdEwp","startTimeMs":1796216400000,"endTimeMs":1796224855000,"durationSeconds":8455,"title":"【直播回放】亚服新号冲赋能 2026年12月02日21点场","manual":false,"source":"replay"},{"id":"replay_BV1Uw1iz2EiE","bvid":"BV1Uw1iz2EiE","url":"https://www.bilibili.com/video/BV1Uw1iz2EiE","startTimeMs":1796133600000,"endTimeMs":1796140757000,"durationSeconds":7157,"title":"【直播回放】亚服新号冲赋能 2026年12月01日22点场","manual":false,"source":"replay"}]}},"replaySyncedAt":1798118533906,"replayTargetYear":2026};

function cloneStats() {
  return JSON.parse(JSON.stringify(INITIAL_STATS));
}

function getDateKey(ts) {
  const d = new Date(ts + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

function extractReplayStartMs(archive) {
  const title = archive.title || '';
  const m = title.match(/(20\d{2})年(\d{1,2})月(\d{1,2})日(?:(\d{1,2})点)?/);
  if (m) {
    const [, y, mo, d, h] = m;
    return Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h || 20) - 8, 0, 0);
  }
  const pubMs = (archive.pubdate || 0) * 1000;
  const durMs = (archive.duration || 0) * 1000;
  return Math.max(0, pubMs - durMs);
}

async function fetchLiveMap() {
  const uids = PLAYERS.map((p) => p.uid);
  try {
    const res = await fetch('https://api.live.bilibili.com/room/v1/Room/get_status_info_by_uids', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://live.bilibili.com/'
      },
      body: JSON.stringify({ uids })
    });
    const json = await res.json();
    return json.code === 0 ? (json.data || {}) : {};
  } catch (e) {
    return {};
  }
}

async function buildSnapshot(baseStats) {
  const now = Date.now();
  const rawMap = await fetchLiveMap();
  const results = PLAYERS.map((player) => {
    const info = rawMap[String(player.uid)] || null;
    const pStat = (baseStats.players && baseStats.players[player.id]) || {
      totalSeconds: 0,
      sessionCount: 0,
      dailySeconds: {},
      sessions: [],
      lastLiveAt: null,
      lastTitle: ''
    };
    const liveStatus = info ? Number(info.live_status) : 0;
    const isLive = liveStatus === 1;
    const roomId = (info && info.room_id) ? info.room_id : player.roomId;
    const title = (info && info.title) ? info.title : (pStat.lastTitle || '休息中');
    const online = (info && info.online) ? Number(info.online) : 0;
    const liveTimeSec = (info && info.live_time) ? Number(info.live_time) : 0;
    const activeStartMs = isLive ? (liveTimeSec > 0 ? liveTimeSec * 1000 : now) : null;
    const currentSessionSeconds = activeStartMs ? Math.max(0, Math.floor((now - activeStartMs) / 1000)) : 0;

    const mergedDaily = { ...(pStat.dailySeconds || {}) };
    if (currentSessionSeconds > 0) {
      const k = getDateKey(now);
      mergedDaily[k] = (mergedDaily[k] || 0) + currentSessionSeconds;
    }

    return {
      ...player,
      roomId,
      liveStatus,
      isLive,
      title,
      cover: (info && (info.cover_from_user || info.keyframe)) || '',
      face: (info && info.face) || '',
      online,
      areaName: (info && info.area_v2_name) || '无畏契约',
      liveUrl: 'https://live.bilibili.com/' + roomId,
      embedPlayerUrl: 'https://www.bilibili.com/blackboard/live/live-activity-player.html?cid=' + roomId + '&quality=0',
      embedLiteUrl: 'https://live.bilibili.com/blanc/' + roomId + '?liteVersion=true',
      stats: {
        totalSeconds: (pStat.totalSeconds || 0) + currentSessionSeconds,
        storedSeconds: pStat.totalSeconds || 0,
        currentSessionSeconds,
        sessionCount: pStat.sessionCount || 0,
        activeSessionStartMs: activeStartMs,
        lastLiveAt: pStat.lastLiveAt || null,
        dailySeconds: mergedDaily,
        sessions: (pStat.sessions || []).slice(0, 30)
      }
    };
  });

  return {
    checkedAt: now,
    apiError: null,
    liveCount: results.filter((r) => r.isLive).length,
    newlyLive: [],
    players: results
  };
}

let cachedStats = null;
let cachedAt = 0;
const REPLAY_CACHE_TTL_MS = 10 * 60 * 1000; // Auto-refresh Bilibili replays every 10 minutes

async function syncReplaysLive() {
  const baseStats = cloneStats();
  // Detect current Beijing year & month dynamically (falls back to 2026-12 if needed)
  const bjNow = new Date(Date.now() + 8 * 3600 * 1000);
  const targetYear = bjNow.getUTCFullYear();
  const targetMonth = bjNow.getUTCMonth(); // 0-indexed (11 = Dec)

  await Promise.all(PLAYERS.map(async (p) => {
    if (!p.seriesId) return;
    try {
      const res = await fetch(
        'https://api.bilibili.com/x/series/archives?mid=' + p.uid + '&series_id=' + p.seriesId + '&only_normal=true&sort=desc&pn=1&ps=50',
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Referer': 'https://space.bilibili.com/',
            'Cookie': 'buvid3=11111111-2222-3333-4444-555555555555infoc'
          }
        }
      );
      const json = await res.json();
      const arcs = (json.data && json.data.archives) || [];
      const monthArcs = arcs.filter((a) => {
        const d = new Date(extractReplayStartMs(a) + 8 * 3600 * 1000);
        return d.getUTCFullYear() === targetYear && d.getUTCMonth() === targetMonth;
      });
      if (monthArcs.length === 0) return;

      const sessions = monthArcs.map((a) => {
        const dur = Number(a.duration || 0);
        const startMs = extractReplayStartMs(a);
        return {
          id: 'replay_' + a.bvid,
          bvid: a.bvid,
          url: 'https://www.bilibili.com/video/' + a.bvid,
          startTimeMs: startMs,
          endTimeMs: startMs + dur * 1000,
          durationSeconds: dur,
          title: a.title || '直播回放',
          manual: false,
          source: 'replay'
        };
      });
      let totalSeconds = 0;
      const dailySeconds = {};
      for (const s of sessions) {
        totalSeconds += s.durationSeconds;
        const k = getDateKey(s.startTimeMs);
        dailySeconds[k] = (dailySeconds[k] || 0) + s.durationSeconds;
      }
      baseStats.players[p.id] = {
        ...baseStats.players[p.id],
        totalSeconds,
        sessionCount: sessions.length,
        dailySeconds,
        sessions
      };
    } catch (_) {}
  }));
  cachedStats = baseStats;
  cachedAt = Date.now();
  return baseStats;
}

async function getLatestStats(forceSync = false) {
  if (!forceSync && cachedStats && (Date.now() - cachedAt < REPLAY_CACHE_TTL_MS)) {
    return cachedStats;
  }
  try {
    return await syncReplaysLive();
  } catch (_) {
    return cachedStats || cloneStats();
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export default async (request) => {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/^\/\.netlify\/functions\/api/, '/api');

  if (pathname === '/api/status' || pathname === '/api/refresh') {
    const latestStats = await getLatestStats(false);
    const snap = await buildSnapshot(latestStats);
    return jsonResponse(snap, 200);
  }

  if (pathname === '/api/sync-replays' && request.method === 'POST') {
    const updated = await getLatestStats(true);
    const snap = await buildSnapshot(updated);
    return jsonResponse({ ok: true, snapshot: snap }, 200);
  }

  return jsonResponse({ error: 'Not Found', pathname }, 404);
};
