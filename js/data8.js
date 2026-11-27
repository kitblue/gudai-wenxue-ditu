/* 唐诗三百首诗人编年足迹 · 第八批 */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "censhen", name: "岑参", dynasty: "唐", life: [715, 770], color: "#6d8b74",
      intro: "祖籍南阳棘阳，生于河南仙州。天宝进士，两度出塞，任安西、北庭节度判官，边塞诗雄奇壮丽，与高适并称“高岑”。官终嘉州刺史，客死成都。",
      stops: [
        { year: 715, place: "仙州", modern: "河南 叶县", lon: 113.35, lat: 33.62, event: "生于河南仙州，幼年丧父，从兄受业", works: ["《寄左省杜拾遗》"] },
        { year: 744, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "登进士第，授右内率府兵曹参军", works: ["《奉和中书舍人贾至早朝大明宫》"] },
        { year: 749, place: "安西", modern: "新疆 库车", lon: 82.96, lat: 41.72, event: "入安西节度使高仙芝幕府掌书记，初历塞外", works: ["《逢入京使》"] },
        { year: 754, place: "北庭", modern: "新疆 吉木萨尔", lon: 89.18, lat: 44.00, event: "入封常清幕任判官，往来轮台、交河，边塞诗大成", works: ["《白雪歌送武判官归京》", "《走马川行奉送封大夫出师西征》", "《轮台歌奉送封大夫出师西征》"] },
        { year: 757, place: "凤翔", modern: "陕西 凤翔", lon: 107.39, lat: 34.52, event: "东归行在，由杜甫等举荐任右补阙", works: ["《与高适薛据同登慈恩寺浮图》"] },
        { year: 765, place: "成都", modern: "四川 成都", lon: 104.07, lat: 30.66, event: "随剑南节度使杜鸿渐入蜀，为幕府僚属", works: [] },
        { year: 768, place: "嘉州", modern: "四川 乐山", lon: 103.76, lat: 29.55, event: "出为嘉州刺史，世称“岑嘉州”，后罢官", works: [] },
        { year: 770, place: "成都", modern: "四川 成都", lon: 104.07, lat: 30.66, event: "欲归乡不得，卒于成都旅舍", works: [] }
      ]
    },
    {
      id: "liqi", name: "李颀", dynasty: "唐", life: [690, 751], color: "#8d6e63",
      intro: "颍阳人，家于嵩山南麓。开元进士，曾任新乡县尉，久不迁调，弃官归隐颍阳。工七言歌行，善写边塞与音乐，笔力雄健，为盛唐名家。",
      stops: [
        { year: 690, place: "颍阳", modern: "河南 登封", lon: 113.05, lat: 34.45, event: "生于颍阳，少时家贫，隐居嵩山读书", works: ["《古意》"] },
        { year: 735, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "登进士第，与王维、高适、王昌龄相唱和", works: ["《送魏万之京》"] },
        { year: 736, place: "新乡", modern: "河南 新乡", lon: 113.88, lat: 35.30, event: "任新乡县尉，久不得升迁，心生归意", works: ["《送陈章甫》"] },
        { year: 742, place: "颍阳", modern: "河南 登封", lon: 113.05, lat: 34.45, event: "弃官归颍阳隐居，炼丹求道，交接方外", works: ["《琴歌》"] },
        { year: 745, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "再入长安，听董庭兰弹胡笳、安万善吹觱篥而作歌", works: ["《听董大弹胡笳声兼寄语弄房给事》", "《听安万善吹觱篥歌》", "《古从军行》"] },
        { year: 751, place: "颍阳", modern: "河南 登封", lon: 113.05, lat: 34.45, event: "卒于颍阳故里，年六十余", works: [] }
      ]
    }
  );
})();
