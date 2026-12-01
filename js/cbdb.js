/* 唐宋诗人编年行迹 · 补充站点（CBDB + CHGIS）
 * 数据来源：
 *   China Biographical Database Project (CBDB), Harvard University — 人物行迹地点、编年与出处
 *   CHGIS V6 Time Series Prefecture / County Points (Harvard-Yenching, Fudan) — 古地名坐标
 * 说明：本文件不改动 data*.js 原站点（保留其诗作与叙述），仅补充编年途经地；
 *      同一诗人按年份合并排序。CBDB 记录为「某地、某年、某类型」，年份为编年起点，
 *      同年多地点只取与前后行程最连续者，避免同年跳点。
 * 许可：CBDB 学术非商业使用；CHGIS 按 Dataverse 数据集页 CC BY-NC-SA 使用，均需署名。
 */
(function () {
  var SUPP = {
  "libai": [
    {
      "year": 720,
      "place": "益州",
      "modern": "四川 成都",
      "lon": 104.075,
      "lat": 30.666,
      "event": "游历或曾经到过。开元八年，庚申。太白年二十。性倜傥，喜纵横术，击剑，为任侠，尝手刃数"
    },
    {
      "year": 724,
      "place": "渝州",
      "modern": "重庆",
      "lon": 106.557,
      "lat": 29.56,
      "event": "游历或曾经到过。安旗、薛天纬《李白年谱》：李白二十四岁。离家远游。见《上安州裴长史书"
    },
    {
      "year": 725,
      "place": "巴陵",
      "modern": "湖南 岳阳",
      "lon": 113.098,
      "lat": 29.371,
      "event": "游历或曾经到过。安旗、薛天纬编《李白年谱》：夏游洞庭。见《上安州裴长史书》：“昔与蜀"
    },
    {
      "year": 735,
      "place": "太原",
      "modern": "山西 太原",
      "lon": 112.565,
      "lat": 37.874,
      "event": "游历或曾经到过。开元二十三年，乙亥。（三十五岁）太白游太原，有《秋日于太原南栅饯阳曲"
    },
    {
      "year": 742,
      "place": "干封",
      "modern": "山东 兖州",
      "lon": 116.824,
      "lat": 35.553,
      "event": "游历或曾经到过。卷二〇《游泰山》六首其一：四月上泰山，石平御道开。六龙过万壑，涧谷随"
    },
    {
      "year": 744,
      "place": "邠州",
      "modern": "陕西 彬县",
      "lon": 108.078,
      "lat": 35.04,
      "event": "游历或曾经到过。是年改邠州为新平郡，白有《豳歌行上新平长史粲》诗、《登新平楼》诗、《"
    },
    {
      "year": 754,
      "place": "宣城",
      "modern": "安徽 宣州",
      "lon": 118.743,
      "lat": 30.947,
      "event": "游历或曾经到过。天宝十三载，甲午。（五十四岁）太白游广陵，与魏万相遇，遂同舟入秦淮，"
    },
    {
      "year": 756,
      "place": "溧阳",
      "modern": "江苏 溧阳",
      "lon": 119.312,
      "lat": 31.487,
      "event": "游历或曾经到过。（CBDB 编年记录）"
    },
    {
      "year": 757,
      "place": "彭泽",
      "modern": "江西 彭泽",
      "lon": 116.564,
      "lat": 29.802,
      "event": "游历或曾经到过。至德二载，丁酉。（五十七岁）二月，永王璘兵败，太白亡走彭泽，坐系寻阳"
    },
    {
      "year": 758,
      "place": "江夏",
      "modern": "湖北 武汉",
      "lon": 114.307,
      "lat": 30.574,
      "event": "游历或曾经到过。李白在去往夜郎途中及遇赦返回时都曾经过江夏。卷三五《李太白年谱》：乾"
    },
    {
      "year": 759,
      "place": "岳阳",
      "modern": "湖南 岳阳",
      "lon": 113.098,
      "lat": 29.371,
      "event": "游历或曾经到过。乾元二年，己亥。（五十九岁）未至夜郞，遇赦得释。（按《唐书·本纪》，"
    },
    {
      "year": 761,
      "place": "历阳",
      "modern": "安徽 和县",
      "lon": 118.361,
      "lat": 31.714,
      "event": "游历或曾经到过。上元二年，辛丑。（是年九月制，去上元年号，但称元年，以建子月为岁首。"
    }
  ],
  "dufu": [
    {
      "year": 731,
      "place": "江宁",
      "modern": "江苏 南京",
      "lon": 118.769,
      "lat": 32.053,
      "event": "游历或曾经到过。（CBDB 编年记录）"
    },
    {
      "year": 735,
      "place": "洛阳",
      "modern": "河南 洛阳",
      "lon": 112.383,
      "lat": 34.665,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 758,
      "place": "华州",
      "modern": "陕西 华县",
      "lon": 109.76,
      "lat": 34.52,
      "event": "游历或曾经到过。（CBDB 编年记录）"
    },
    {
      "year": 763,
      "place": "梓州",
      "modern": "四川 三台",
      "lon": 105.087,
      "lat": 31.09,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 768,
      "place": "岳州",
      "modern": "湖南 岳阳",
      "lon": 113.098,
      "lat": 29.371,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 770,
      "place": "耒阳",
      "modern": "湖南 耒阳",
      "lon": 112.847,
      "lat": 26.415,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 813,
      "place": "偃师",
      "modern": "河南 偃师（槐庙镇",
      "lon": 112.805,
      "lat": 34.721,
      "event": "葬地。河南府偃师县"
    }
  ],
  "baijuyi": [
    {
      "year": 782,
      "place": "越州",
      "modern": "浙江 绍兴",
      "lon": 120.578,
      "lat": 30.005,
      "event": "避兵之地。卷下汪立名撰《白香山年谱》：（建中三年壬戌）公年十一岁，《宿荥阳》诗"
    },
    {
      "year": 785,
      "place": "杭州",
      "modern": "浙江 杭州",
      "lon": 120.169,
      "lat": 30.294,
      "event": "游历或曾经到过。贞元初，韦应物为苏州牧，房孺复为杭州牧，皆豪人也。韦嗜诗，房嗜酒，每"
    },
    {
      "year": 794,
      "place": "襄阳",
      "modern": "湖北 襄樊",
      "lon": 112.159,
      "lat": 32.027,
      "event": "游历或曾经到过。（CBDB 编年记录）"
    },
    {
      "year": 799,
      "place": "饶州",
      "modern": "江西 波阳",
      "lon": 116.664,
      "lat": 28.994,
      "event": "游历或曾经到过。贞元十五年春，吾兄吏于浮梁；分微禄以归养，命予负米而还乡。出郊野兮愁"
    },
    {
      "year": 814,
      "place": "蓝田",
      "modern": "蓝田",
      "lon": 109.322,
      "lat": 34.154,
      "event": "游历或曾经到过。元和九年秋，八月月上弦。我游悟真寺，寺在王顺山。"
    },
    {
      "year": 846,
      "place": "河南",
      "modern": "河南 洛阳",
      "lon": 112.383,
      "lat": 34.665,
      "event": "葬地。河南府河南县"
    }
  ],
  "sushi": [
    {
      "year": 1056,
      "place": "成都",
      "modern": "四川 成都",
      "lon": 104.078,
      "lat": 30.65,
      "event": "游历或曾经到过。（CBDB 编年记录）"
    },
    {
      "year": 1061,
      "place": "凤翔府",
      "modern": "陕西 凤翔",
      "lon": 107.839,
      "lat": 34.292,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1077,
      "place": "徐州",
      "modern": "江苏 铜山",
      "lon": 117.188,
      "lat": 34.27,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1084,
      "place": "汝州",
      "modern": "河南 汝州",
      "lon": 112.839,
      "lat": 34.163,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1085,
      "place": "登州",
      "modern": "山东 蓬莱",
      "lon": 120.752,
      "lat": 37.81,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1091,
      "place": "颍州",
      "modern": "安徽 阜阳",
      "lon": 115.809,
      "lat": 32.903,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1092,
      "place": "扬州",
      "modern": "江苏 扬州",
      "lon": 119.437,
      "lat": 32.391,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1093,
      "place": "定州",
      "modern": "河北 定州",
      "lon": 114.975,
      "lat": 38.52,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1097,
      "place": "昌化军",
      "modern": "海南 儋县西北中和",
      "lon": 109.342,
      "lat": 19.749,
      "event": "前住地。苏辙《亡兄子瞻端明墓志铭》"
    },
    {
      "year": 1100,
      "place": "廉州",
      "modern": "广西 合浦",
      "lon": 109.19,
      "lat": 21.67,
      "event": "前住地。苏辙《亡兄子瞻端明墓志铭》"
    }
  ],
  "liqingzhao": [
    {
      "year": 1086,
      "place": "开封",
      "modern": "河南 开封",
      "lon": 114.347,
      "lat": 34.79,
      "event": "落籍(实际居住地)。（CBDB 编年记录）"
    },
    {
      "year": 1121,
      "place": "莱州",
      "modern": "山东 掖县",
      "lon": 119.939,
      "lat": 37.176,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1129,
      "place": "建康府",
      "modern": "江苏 南京",
      "lon": 118.769,
      "lat": 32.053,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1130,
      "place": "衢州",
      "modern": "浙江 衢州",
      "lon": 118.868,
      "lat": 28.957,
      "event": "前住地。（CBDB 编年记录）"
    },
    {
      "year": 1131,
      "place": "绍兴府",
      "modern": "浙江 绍兴",
      "lon": 120.578,
      "lat": 30.005,
      "event": "前住地。（CBDB 编年记录）"
    }
  ],
  "liuzongyuan": [
    {
      "year": 815,
      "place": "衡阳",
      "modern": "湖南 衡阳",
      "lon": 112.597,
      "lat": 26.902,
      "event": "游历或曾经到过。（CBDB 编年记录）"
    },
    {
      "year": 820,
      "place": "万年",
      "modern": "西安",
      "lon": 108.937,
      "lat": 34.318,
      "event": "葬地。京兆府万年县"
    }
  ],
  "wangwei": [
    {
      "year": 714,
      "place": "长安",
      "modern": "陕西 西安",
      "lon": 108.94,
      "lat": 34.26,
      "src": "年谱/百科",
      "event": "开元二年，十五岁，约于是年离家，经潼关、过骊山，游长安。（王维年谱，坐标为治所近似）"
    },
    {
      "year": 717,
      "place": "洛阳",
      "modern": "河南 洛阳",
      "lon": 112.45,
      "lat": 34.62,
      "src": "年谱/百科",
      "event": "开元五年，十八岁，唐玄宗东幸洛阳，王维赴洛阳投谒进取。（王维年谱，坐标为治所近似）"
    },
    {
      "year": 725,
      "place": "济州",
      "modern": "山东 茌平西南",
      "lon": 116.15,
      "lat": 36.42,
      "src": "年谱/百科",
      "event": "开元十三年，二十六岁，在济州司仓参军任上，与祖咏会晤于济州，作《喜祖三至留宿》。（王维年谱，坐标为治所近似）"
    },
    {
      "year": 727,
      "place": "嵩山",
      "modern": "河南 登封",
      "lon": 113.04,
      "lat": 34.49,
      "src": "年谱/百科",
      "event": "开元十五年，辞官退隐嵩山，又隐于淇上。（王维年谱，坐标为治所近似）"
    },
    {
      "year": 740,
      "place": "郢州",
      "modern": "湖北 钟祥",
      "lon": 112.59,
      "lat": 31.17,
      "src": "年谱/百科",
      "event": "开元二十八年，迁殿中侍御史，冬因公务赴南方，自长安经襄阳、郢州、夏口至岭南。（王维年谱，坐标为治所近似）"
    },
    {
      "year": 750,
      "place": "辋川",
      "modern": "陕西 蓝田",
      "lon": 109.32,
      "lat": 34.15,
      "src": "年谱/百科",
      "event": "天宝九载，春，母亲去世守丧，离朝屏居辋川。（王维年谱，坐标为治所近似）"
    }
  ]
};
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;
  function norm(s) { return String(s || "").replace(/(市|县|府|郡|州|山|乡|城|镇|区)$/, ""); }
  window.TANGSHI_DATA.poets.forEach(function (p) {
    var add = SUPP[p.id];
    if (!add || !add.length) return;
    p.stops = p.stops || [];
    var have = {};
    p.stops.forEach(function (s) { have[s.year + "|" + norm(s.place)] = true; });
    add.forEach(function (s) {
      if (have[s.year + "|" + norm(s.place)]) return;
      p.stops.push({ year: s.year, place: s.place, modern: s.modern, lon: s.lon, lat: s.lat,
                     event: s.event, works: [], src: s.src || "CBDB/CHGIS" });
    });
    p.stops.sort(function (a, b) { return a.year - b.year; });
  });
})();
