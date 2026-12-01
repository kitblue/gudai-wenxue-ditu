/* 唐宋诗人编年足迹 · 第十二批（宋代词人）
 * 结构同 data11.js：追加到 window.TANGSHI_DATA.poets
 * 说明：行迹与纪年为社区通行说法整理，用于个人学习研究，非学术数据库。
 *       词作原文均取宋人刻本流传之公有领域文本，仅节录名句。
 */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "liuyong", name: "柳永", dynasty: "宋", life: [984, 1053], color: "#7f8fa6",
      intro: "原名三变，字景庄，后改名永，字耆卿，排行第七，世称柳七、柳屯田。崇安人。屡试不第，浪迹汴京、江淮，为北宋第一位专力填词的词人，长于慢词铺叙，凡有井水处即能歌柳词。",
      stops: [
        { year: 984, place: "崇安", modern: "福建 武夷山", lon: 118.03, lat: 27.76, event: "生于建州崇安，少有词名", works: [] },
        { year: 1003, place: "杭州", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "赴京应举，滞留杭州，作《望海潮》铺陈钱塘繁盛", works: [{ title: "望海潮", text: "东南形胜，三吴都会，钱塘自古繁华。" }] },
        { year: 1004, place: "苏州", modern: "江苏 苏州", lon: 120.62, lat: 31.30, event: "游吴中，后北上入汴京", works: [] },
        { year: 1009, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "初试落第，作《鹤冲天》以“忍把浮名，换了浅斟低唱”自解", works: [{ title: "鹤冲天", text: "黄金榜上，偶失龙头望。" }] },
        { year: 1034, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "景祐元年登进士第，年已五十余，授睦州团练推官", works: [] },
        { year: 1043, place: "晓峰", modern: "浙江 舟山", lon: 122.10, lat: 30.00, event: "任晓峰盐监，作《煮海歌》述盐民之苦", works: [{ title: "煮海歌", text: "煮海之民何所营，妇无蚕织夫无耕。" }] },
        { year: 1046, place: "杭州", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "转任余杭令，重游西湖，追忆旧游", works: [] },
        { year: 1053, place: "润州", modern: "江苏 镇江", lon: 119.42, lat: 32.19, event: "卒于润州，家无余财，相传由歌妓集资营葬", works: [] }
      ]
    },
    {
      id: "yanshu", name: "晏殊", dynasty: "宋", life: [991, 1055], color: "#c0a062",
      intro: "字同叔，抚州临川人。十四岁以神童荐试，赐同进士出身，仕至同平章事、枢密使，为庆历名臣。词风闲雅温润，脱去五代旧习，与子晏几道并称“二晏”。",
      stops: [
        { year: 991, place: "临川", modern: "江西 抚州", lon: 116.36, lat: 27.95, event: "生于抚州临川，幼时有神童之名", works: [] },
        { year: 1005, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "以神童召试，援笔立成，赐同进士出身", works: [] },
        { year: 1027, place: "应天府", modern: "河南 商丘", lon: 115.65, lat: 34.44, event: "知应天府，大兴学校，延范仲淹主学，庆历兴学之先声", works: [] },
        { year: 1039, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "拜集贤殿学士、同平章事，主持朝政，喜奖掖后进", works: [{ title: "浣溪沙", text: "一曲新词酒一杯，去年天气旧亭台。夕阳西下几时回？\n无可奈何花落去，似曾相识燕归来。" }] },
        { year: 1041, place: "陈州", modern: "河南 淮阳", lon: 114.89, lat: 33.73, event: "罢相出知陈州，州县闲居而词笔愈精", works: [] },
        { year: 1049, place: "颍州", modern: "安徽 阜阳", lon: 115.81, lat: 32.89, event: "移知颍州，与西湖唱和，有“风景这边独好”之句", works: [] },
        { year: 1054, place: "许州", modern: "河南 许昌", lon: 113.85, lat: 34.04, event: "以疾求归，移知许州", works: [{ title: "蝶恋花", text: "槛菊愁烟兰泣露。罗幕轻寒，燕子双飞去。" }] },
        { year: 1055, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "还京病卒，谥元献，有《珠玉词》传世", works: [] }
      ]
    },
    {
      id: "yanjidao", name: "晏几道", dynasty: "宋", life: [1038, 1110], color: "#9a7fa8",
      intro: "字叔原，号小山，晏殊第七子。仕宦不显，历任监颍昌府许田镇等小官。词多写离合悲欢，情致深婉，《小山词》为北宋小令之冠。",
      stops: [
        { year: 1038, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "生于汴京相府，锦衣玉食，日与歌酒为伴", works: [] },
        { year: 1055, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "父晏殊卒，家道中落，始知人世炎凉", works: [] },
        { year: 1074, place: "许田镇", modern: "河南 许昌", lon: 113.85, lat: 34.04, event: "监颍昌府许田镇，落拓下位，词中多追忆旧欢", works: [{ title: "临江仙", text: "梦后楼台高锁，酒醒帘幕低垂。\n落花人独立，微雨燕双飞。" }] },
        { year: 1082, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "以词干谒权贵未果，愈发疏放，与黄庭坚交游", works: [] },
        { year: 1099, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "退居旧第，手自编次《小山词》", works: [{ title: "鹧鸪天", text: "彩袖殷勤捧玉钟。当年拚却醉颜红。\n舞低杨柳楼心月，歌尽桃花扇底风。" }] },
        { year: 1110, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "卒于汴京，年七十三", works: [] }
      ]
    },
    {
      id: "qinguan", name: "秦观", dynasty: "宋", life: [1049, 1100], color: "#6f9f8a",
      intro: "字少游，一字太虚，号淮海居士，扬州高邮人。元丰八年进士，为“苏门四学士”之一。词情韵兼胜，被誉为“词家正宗”，晚岁连遭贬谪，卒于北归途中。",
      stops: [
        { year: 1049, place: "高邮", modern: "江苏 高邮", lon: 119.44, lat: 32.79, event: "生于扬州高邮，少豪隽，喜读兵家书", works: [] },
        { year: 1079, place: "会稽", modern: "浙江 绍兴", lon: 120.58, lat: 30.00, event: "游越州，为郡守程师孟作《望海潮》，一时传诵", works: [] },
        { year: 1085, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "登进士第，调定海主簿、蔡州教授", works: [] },
        { year: 1087, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "经苏轼荐，除太学博士、秘书省正字，与黄庭坚等唱和", works: [{ title: "鹊桥仙", text: "纤云弄巧，飞星传恨，银汉迢迢暗度。\n两情若是久长时，又岂在朝朝暮暮。" }] },
        { year: 1094, place: "处州", modern: "浙江 丽水", lon: 119.92, lat: 28.45, event: "坐党籍贬监处州酒税，词中渐多迁谪之悲", works: [] },
        { year: 1096, place: "郴州", modern: "湖南 郴州", lon: 113.02, lat: 25.78, event: "削秩徙郴州，作《踏莎行》，为贬谪词绝唱", works: [{ title: "踏莎行", text: "雾失楼台，月迷津渡，桃源望断无寻处。\n可堪孤馆闭春寒，杜鹃声里斜阳暮。" }] },
        { year: 1097, place: "雷州", modern: "广东 雷州", lon: 110.10, lat: 20.91, event: "再徙雷州，与苏辙兄弟相遇于贬途", works: [] },
        { year: 1100, place: "藤州", modern: "广西 藤县", lon: 110.92, lat: 23.38, event: "徽宗即位放还，北归至藤州，中暑卒于光化亭", works: [] }
      ]
    },
    {
      id: "zhoubangyan", name: "周邦彦", dynasty: "宋", life: [1056, 1121], color: "#a8845f",
      intro: "字美成，号清真居士，钱塘人。元丰中献《汴都赋》得神宗赏识，徽宗朝提举大晟府，为词坛格律之宗。长调章法绵密，后人称“词家之冠”。",
      stops: [
        { year: 1056, place: "钱塘", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "生于钱塘，博涉百家，疏隽少检", works: [] },
        { year: 1078, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "入都为太学生，献《汴都赋》七千言，擢为太学正", works: [] },
        { year: 1093, place: "庐州", modern: "安徽 合肥", lon: 117.28, lat: 31.86, event: "出为庐州教授，词多旅途羁思", works: [] },
        { year: 1096, place: "溧水", modern: "江苏 南京", lon: 119.03, lat: 31.65, event: "知溧水县，夏日咏荷，作《苏幕遮》", works: [{ title: "苏幕遮", text: "燎沉香，消溽暑。鸟雀呼晴，侵晓窥檐语。\n叶上初阳干宿雨，水面清圆，一一风荷举。" }] },
        { year: 1105, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "提举大晟府，审定古调、创制新曲，词律由此大备", works: [{ title: "兰陵王·柳", text: "柳阴直，烟里丝丝弄碧。" }] },
        { year: 1112, place: "处州", modern: "浙江 丽水", lon: 119.92, lat: 28.45, event: "出知处州，旋即奉祠提举南京鸿庆宫", works: [] },
        { year: 1121, place: "应天府", modern: "河南 商丘", lon: 115.65, lat: 34.44, event: "卒于南京（应天府），有《清真集》传世", works: [] }
      ]
    },
    {
      id: "hezhu", name: "贺铸", dynasty: "宋", life: [1052, 1125], color: "#8f7a5c",
      intro: "字方回，号庆湖遗老，卫州人。宋太祖孝惠皇后族孙，历任武职及泗州、太平州通判。状貌奇丑而词笔艳丽，时称“贺梅子”，《东山词》兼豪婉之长。",
      stops: [
        { year: 1052, place: "卫州", modern: "河南 卫辉", lon: 114.06, lat: 35.40, event: "生于卫州，身长七尺，面铁色，人称“贺鬼头”", works: [] },
        { year: 1070, place: "汴京", modern: "河南 开封", lon: 114.31, lat: 34.80, event: "以恩补右班殿直，监军器库门，居汴京二十年", works: [] },
        { year: 1088, place: "临城", modern: "河北 临城", lon: 114.50, lat: 37.44, event: "出监临城酒税，北地风霜尽入词篇", works: [] },
        { year: 1094, place: "徐州", modern: "江苏 徐州", lon: 117.18, lat: 34.26, event: "改监徐州宝丰监，始与苏门诸人往还", works: [] },
        { year: 1099, place: "滁州", modern: "安徽 滁州", lon: 118.31, lat: 32.30, event: "游宦江淮，屡任冷官，郁郁不得志", works: [] },
        { year: 1110, place: "太平州", modern: "安徽 当涂", lon: 118.50, lat: 31.56, event: "通判太平州，以承议郎致仕", works: [] },
        { year: 1113, place: "横塘", modern: "江苏 苏州", lon: 120.55, lat: 31.28, event: "退居苏州横塘，作《青玉案》，“梅子黄时雨”一句名动天下", works: [{ title: "青玉案", text: "凌波不过横塘路，但目送、芳尘去。\n试问闲愁都几许？一川烟草，满城风絮，梅子黄时雨。" }] },
        { year: 1125, place: "常州", modern: "江苏 常州", lon: 119.97, lat: 31.81, event: "卒于常州，年七十四", works: [] }
      ]
    },
    {
      id: "jiangkui", name: "姜夔", dynasty: "宋", life: [1155, 1221], color: "#6f8fa8",
      intro: "字尧章，号白石道人，饶州鄱阳人。终身布衣，转徙江湖，工诗词、善书法、精音律，自度曲十七首皆旁注工尺谱。词风清空骚雅，为南宋格律词派开山。",
      stops: [
        { year: 1155, place: "鄱阳", modern: "江西 鄱阳", lon: 116.70, lat: 29.00, event: "生于饶州鄱阳，少孤贫，随父宦游汉阳", works: [] },
        { year: 1176, place: "扬州", modern: "江苏 扬州", lon: 119.42, lat: 32.39, event: "过维扬，夜雪初霁，感怆今昔，自度《扬州慢》", works: [{ title: "扬州慢", text: "淮左名都，竹西佳处，解鞍少驻初程。\n二十四桥仍在，波心荡、冷月无声。" }] },
        { year: 1186, place: "长沙", modern: "湖南 长沙", lon: 112.94, lat: 28.23, event: "客游湘中，谒萧德藻，得其赏识，以侄女妻之", works: [] },
        { year: 1189, place: "苕溪", modern: "浙江 湖州", lon: 120.09, lat: 30.89, event: "随萧德藻居湖州苕溪，与杨万里、范成大唱和", works: [] },
        { year: 1191, place: "合肥", modern: "安徽 合肥", lon: 117.28, lat: 31.86, event: "往来江淮间，合肥情事屡见于词，元宵梦忆成篇", works: [{ title: "鹧鸪天·元夕有所梦", text: "肥水东流无尽期。当初不合种相思。" }] },
        { year: 1197, place: "杭州", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "依张鉴居西湖，作《暗香》《疏影》咏梅", works: [{ title: "暗香", text: "旧时月色，算几番照我，梅边吹笛。" }] },
        { year: 1213, place: "杭州", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "西湖孤山一带卖字自给，卒后葬于西马塍", works: [] }
      ]
    },
    {
      id: "zhangxiaoxiang", name: "张孝祥", dynasty: "宋", life: [1132, 1170], color: "#8f9f6f",
      intro: "字安国，号于湖居士，历阳乌江人。绍兴二十四年廷试第一，因上书为岳飞辩冤而忤秦桧。词风豪迈激越，上承苏轼，下启辛弃疾，有《于湖居士文集》。",
      stops: [
        { year: 1132, place: "乌江", modern: "安徽 和县", lon: 118.36, lat: 31.72, event: "生于历阳乌江，读书过目不忘，下笔顷刻数千言", works: [] },
        { year: 1154, place: "临安", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "廷试擢第一（状元），即上疏请昭雪岳飞", works: [] },
        { year: 1161, place: "建康", modern: "江苏 南京", lon: 118.78, lat: 32.06, event: "金主完颜亮南侵，领兵御敌，于建康作《六州歌头》", works: [{ title: "六州歌头", text: "长淮望断，关塞莽然平。" }] },
        { year: 1163, place: "抚州", modern: "江西 抚州", lon: 116.36, lat: 27.95, event: "知抚州，治郡有声，民为立生祠", works: [] },
        { year: 1164, place: "平江", modern: "江苏 苏州", lon: 120.62, lat: 31.30, event: "知平江府，疏浚河渠，赈济饥民", works: [] },
        { year: 1166, place: "潭州", modern: "湖南 长沙", lon: 112.94, lat: 28.23, event: "知潭州，平湖南盗，中秋过洞庭，作《念奴娇》", works: [{ title: "念奴娇·过洞庭", text: "洞庭青草，近中秋、更无一点风色。\n悠然心会，妙处难与君说。" }] },
        { year: 1168, place: "江陵", modern: "湖北 荆州", lon: 112.19, lat: 30.35, event: "知荆南府、湖北安抚使，筑寸金堤以御江水", works: [] },
        { year: 1170, place: "芜湖", modern: "安徽 芜湖", lon: 118.43, lat: 31.35, event: "以疾请祠归芜湖，旋卒，年三十九", works: [] }
      ]
    },
    {
      id: "fandacheng", name: "范成大", dynasty: "宋", life: [1126, 1193], color: "#a8a06f",
      intro: "字致能，号石湖居士，平江府吴县人。绍兴二十四年进士，曾使金力争陵寝、更改受书礼仪，全节而归。晚年退居石湖，田园诗与词并称清逸，与陆游、杨万里、尤袤合称中兴四大诗人。",
      stops: [
        { year: 1126, place: "吴县", modern: "江苏 苏州", lon: 120.62, lat: 31.30, event: "生于平江府吴县，幼遭丧乱，苦学成名", works: [] },
        { year: 1154, place: "临安", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "与杨万里同年登进士第，授徽州司户参军", works: [] },
        { year: 1170, place: "临安", modern: "浙江 杭州", lon: 120.16, lat: 30.28, event: "假资政殿大学士使金，慷慨抗辞，几遭不测", works: [] },
        { year: 1173, place: "桂林", modern: "广西 桂林", lon: 110.29, lat: 25.27, event: "知静江府、广西经略安抚使，绥抚边徼", works: [] },
        { year: 1175, place: "成都", modern: "四川 成都", lon: 104.07, lat: 30.66, event: "制置四川，整饬马政，蜀人德之", works: [] },
        { year: 1178, place: "建康", modern: "江苏 南京", lon: 118.78, lat: 32.06, event: "知建康府，兼行宫留守，奏罢科敛", works: [] },
        { year: 1182, place: "石湖", modern: "江苏 苏州", lon: 120.55, lat: 31.25, event: "以疾退居石湖，作《四时田园杂兴》六十首", works: [{ title: "四时田园杂兴", text: "昼出耘田夜绩麻，村庄儿女各当家。\n童孙未解供耕织，也傍桑阴学种瓜。" }] },
        { year: 1193, place: "吴县", modern: "江苏 苏州", lon: 120.62, lat: 31.30, event: "卒于家，谥文穆，有《石湖词》传世", works: [] }
      ]
    }
  );
})();
