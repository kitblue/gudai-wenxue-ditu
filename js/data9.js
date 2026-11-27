/* 唐诗三百首诗人编年足迹 · 第九批 */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "zhangjiuling", name: "张九龄", dynasty: "唐", life: [678, 740], color: "#4f6d7a",
      intro: "字子寿，韶州曲江人，世称“张曲江”。长安进士，开元名相，直言敢谏，为李林甫所排挤而罢相。诗风清淡，开盛唐山水诗先声，《感遇》组诗寄慨遥深。",
      stops: [
        { year: 678, place: "曲江", modern: "广东 韶关", lon: 113.60, lat: 24.81, event: "生于韶州曲江，少聪敏，善属文", works: ["《感遇十二首·其一》"] },
        { year: 702, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "登进士第，授校书郎，后历任右拾遗", works: ["《感遇十二首·其四》"] },
        { year: 731, place: "大庾岭", modern: "广东 南雄", lon: 114.30, lat: 25.40, event: "奉诏开凿大庾岭新路，岭南与中原交通始便", works: [] },
        { year: 733, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "拜中书令，为开元最后一位贤相，识拔王维、孟浩然", works: ["《感遇十二首·其七》"] },
        { year: 736, place: "荆州", modern: "湖北 荆州", lon: 112.24, lat: 30.33, event: "为李林甫所排，罢相贬荆州长史，作《感遇》寄志", works: ["《感遇十二首·其二》", "《望月怀远》"] },
        { year: 740, place: "曲江", modern: "广东 韶关", lon: 113.60, lat: 24.81, event: "归乡扫墓，病卒于曲江，谥文献", works: [] }
      ]
    },
    {
      id: "gaoshi", name: "高适", dynasty: "唐", life: [704, 765], color: "#a67c52",
      intro: "字达夫，渤海蓨人。早年落拓，客游梁宋，年近五十始得志，安史乱中历任淮南、剑南节度使，官至散骑常侍，封渤海县侯。边塞诗慷慨悲壮，与岑参并称“高岑”。",
      stops: [
        { year: 704, place: "渤海蓨县", modern: "河北 景县", lon: 116.27, lat: 37.69, event: "生于渤海蓨县，少孤贫，落魄不事生产", works: [] },
        { year: 731, place: "蓟门", modern: "北京", lon: 116.40, lat: 39.90, event: "北游燕赵，欲投幽州节度使不遇，遍历边塞", works: ["《燕歌行·并序》"] },
        { year: 749, place: "封丘", modern: "河南 封丘", lon: 114.42, lat: 35.04, event: "举有道科中第，授封丘县尉，不堪鞭挞黎庶", works: [] },
        { year: 756, place: "潼关", modern: "陕西 潼关", lon: 110.25, lat: 34.54, event: "入哥舒翰幕为掌书记，潼关失守后间道奔行在", works: ["《送李少府贬峡中王少府贬长沙》"] },
        { year: 759, place: "彭州", modern: "四川 彭州", lon: 103.94, lat: 30.99, event: "出任彭州刺史，与杜甫往来酬唱于蜀中", works: [] },
        { year: 761, place: "成都", modern: "四川 成都", lon: 104.07, lat: 30.66, event: "任蜀州刺史，旋迁剑南节度使，镇抚西川", works: [] },
        { year: 765, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "召还任刑部侍郎、左散骑常侍，是年卒", works: [] }
      ]
    }
  );
})();
