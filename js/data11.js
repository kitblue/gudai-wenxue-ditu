/* 唐诗三百首诗人编年足迹 · 第十一批（初唐—盛唐之际） */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "songzhiwen", name: "宋之问", dynasty: "唐", life: [656, 712], color: "#6b7f5e",
      intro: "字延清，汾州人。上元进士，武后朝以诗才受宠，与沈佺期并称“沈宋”，于律诗定型有功。后两遭流贬岭南，终以附会张易之赐死。",
      stops: [
        { year: 656, place: "汾州", modern: "山西 汾阳", lon: 111.79, lat: 37.27, event: "生于汾州，少有俊才，工五言诗", works: [] },
        { year: 675, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "登进士第，与杨炯等并以文词知名", works: [] },
        { year: 705, place: "大庾岭", modern: "广东 南雄", lon: 114.30, lat: 25.40, event: "坐附张易之贬泷州参军，南行度大庾岭", works: ["《题大庾岭北驿》"] },
        { year: 706, place: "襄阳", modern: "湖北 襄阳", lon: 112.14, lat: 32.04, event: "自泷州潜逃北归，渡汉江时作诗，情辞凄婉", works: ["《渡汉江》"] },
        { year: 709, place: "越州", modern: "浙江 绍兴", lon: 120.58, lat: 30.00, event: "贬越州长史，遍游剡溪、镜湖，多山水之作", works: [] },
        { year: 712, place: "钦州", modern: "广西 钦州", lon: 108.62, lat: 21.95, event: "流配钦州，玄宗即位后赐死于贬所", works: [] }
      ]
    },
    {
      id: "shenquanqi", name: "沈佺期", dynasty: "唐", life: [656, 715], color: "#8a6d8f",
      intro: "字云卿，相州内黄人。上元进士，武后朝为通事舍人、给事中，后流驩州。与宋之问齐名，律体谨严，《独不见》被誉为唐人七律压卷之作。",
      stops: [
        { year: 656, place: "内黄", modern: "河南 内黄", lon: 114.90, lat: 35.97, event: "生于相州内黄，善属文，尤长七言", works: [] },
        { year: 675, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "登进士第，累迁通事舍人，预修《三教珠英》", works: ["《独不见》"] },
        { year: 705, place: "驩州", modern: "越南 荣市", lon: 105.68, lat: 18.67, event: "坐附张易之流驩州，南荒之作多写迁谪之悲", works: ["《杂诗三首·其三》"] },
        { year: 710, place: "台州", modern: "浙江 台州", lon: 121.42, lat: 28.66, event: "遇赦北归，迁台州录事参军，后入朝为太子少詹事", works: [] },
        { year: 715, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "卒于长安，与宋之问并称“沈宋”", works: [] }
      ]
    },
    {
      id: "chenziang", name: "陈子昂", dynasty: "唐", life: [661, 702], color: "#b06a5c",
      intro: "字伯玉，梓州射洪人。文明进士，武后时官右拾遗，屡上书言事。两度从军塞外，倡“汉魏风骨”，扫除齐梁绮靡，为唐诗革新的先驱。",
      stops: [
        { year: 661, place: "射洪", modern: "四川 射洪", lon: 105.39, lat: 30.87, event: "生于梓州射洪，少任侠，后折节读书", works: [] },
        { year: 684, place: "长安", modern: "陕西 西安", lon: 108.94, lat: 34.34, event: "登进士第，以《谏灵驾入京书》为武后赏识，擢麟台正字", works: [] },
        { year: 696, place: "幽州", modern: "北京", lon: 116.40, lat: 39.90, event: "随武攸宜征契丹，谏不见用，登蓟北楼慷慨悲吟", works: ["《登幽州台歌》"] },
        { year: 699, place: "射洪", modern: "四川 射洪", lon: 105.39, lat: 30.87, event: "解职还乡，于西山筑茅舍，究心《易》理", works: [] },
        { year: 702, place: "射洪", modern: "四川 射洪", lon: 105.39, lat: 30.87, event: "为县令段简罗织下狱，忧愤而卒，年四十二", works: [] }
      ]
    }
  );
})();
