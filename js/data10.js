/* 唐诗三百首诗人编年足迹 · 第十批 */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "wangbo", name: "王勃", dynasty: "唐", life: [650, 676], color: "#7a5c61",
      intro: "字子安，绛州龙门人，“初唐四杰”之首。六岁能文，未冠及第，因戏作檄文被废，后往交趾省父，渡海溺水而卒，年仅二十七。诗文清新雄放，一扫六朝绮靡。",
      stops: [
        { year: 650, place: "绛州龙门", modern: "山西 河津", lon: 110.71, lat: 35.60, event: "生于绛州龙门，王通之孙，六岁善文辞", works: [] },
        { year: 666, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "应幽素科及第，授朝散郎，为沛王李贤府修撰", works: ["《送杜少府之任蜀州》"] },
        { year: 669, place: "虢州", modern: "河南 灵宝", lon: 110.89, lat: 34.52, event: "任虢州参军，因擅杀官奴当诛，遇赦除名，父亦坐贬", works: [] },
        { year: 675, place: "洪州", modern: "江西 南昌", lon: 115.89, lat: 28.68, event: "南下省父途经洪州，作《滕王阁序》名动一时", works: [] },
        { year: 676, place: "南海", modern: "广东 广州", lon: 113.26, lat: 23.13, event: "自交趾返，渡南海遇风溺水，惊悸而卒", works: [] }
      ]
    },
    {
      id: "hezhizhang", name: "贺知章", dynasty: "唐", life: [659, 744], color: "#5c7a89",
      intro: "字季真，越州永兴人，自号四明狂客。证圣进士，官至秘书监，性旷达善谈说，与李白为忘年交，呼之为“谪仙人”。天宝初请为道士还乡，旋卒。",
      stops: [
        { year: 659, place: "永兴", modern: "浙江 杭州 萧山", lon: 120.26, lat: 30.18, event: "生于越州永兴，少有文名，以清谈风流著称", works: [] },
        { year: 695, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "状元及第，授国子四门博士，迁太常博士", works: [] },
        { year: 725, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "任礼部侍郎兼集贤院学士，参与修撰典籍", works: [] },
        { year: 742, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "初见李白于紫极宫，解金龟换酒，称其谪仙人", works: [] },
        { year: 744, place: "鉴湖", modern: "浙江 绍兴", lon: 120.58, lat: 30.00, event: "上疏请为道士还乡，玄宗赐镜湖一曲，归乡旋卒", works: ["《回乡偶书》"] }
      ]
    },
    {
      id: "wangzhihuan", name: "王之涣", dynasty: "唐", life: [688, 742], color: "#94795f",
      intro: "字季凌，绛州人。曾任冀州衡水主簿，被人诬构去官，漫游黄河南北十五年，晚年为文安县尉。诗名动一时，与王昌龄、高适唱和，存诗虽少而气象雄浑。",
      stops: [
        { year: 688, place: "绛州", modern: "山西 新绛", lon: 111.22, lat: 35.62, event: "生于绛州，少有侠气，击剑悲歌", works: [] },
        { year: 722, place: "衡水", modern: "河北 衡水", lon: 115.67, lat: 37.74, event: "以门荫调补冀州衡水主簿，旋被诬辞官", works: [] },
        { year: 730, place: "蒲州", modern: "山西 永济", lon: 110.45, lat: 34.87, event: "漫游河汾，登鹳雀楼赋诗，传诵天下", works: ["《登鹳雀楼》"] },
        { year: 738, place: "玉门关", modern: "甘肃 敦煌", lon: 93.87, lat: 40.36, event: "游历河西，作《凉州词》，写边关苍茫之思", works: ["《凉州词二首·其一》"] },
        { year: 742, place: "文安", modern: "河北 文安", lon: 116.46, lat: 38.87, event: "任文安县尉，卒于官舍", works: [] }
      ]
    }
  );
})();
