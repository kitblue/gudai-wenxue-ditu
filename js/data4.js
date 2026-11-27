/* 唐宋诗人编年足迹 · 扩充数据（第四批） */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "dumu",
      name: "杜牧",
      dynasty: "唐",
      life: [803, 852],
      color: "#c06c84",
      intro: "京兆万年人，宰相杜佑之孙，晚唐诗人、古文家，与李商隐并称“小李杜”。性情豪宕，诗风俊爽，咏史绝句尤精，曾注《孙子》、著《罪言》论兵。",
      stops: [
        { year: 803, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "生于京兆万年杜氏旧第，家学深厚", works: ["《冬至日寄小侄阿宜》"] },
        { year: 828, place: "宣州", modern: "安徽宣城", lon: 118.76, lat: 30.94, event: "入宣歙观察使沈传师幕，游江南名胜", works: ["《题宣州开元寺水阁》"] },
        { year: 833, place: "扬州", modern: "江苏扬州", lon: 119.42, lat: 32.39, event: "为淮南节度使牛僧孺掌书记，夜游不辍，牛公密护之", works: ["《遣怀》", "《赠别》"] },
        { year: 842, place: "黄州", modern: "湖北黄冈", lon: 114.87, lat: 30.45, event: "出为黄州刺史，清理吏治、兴学劝农", works: ["《赤壁》", "《早雁》"] },
        { year: 844, place: "池州", modern: "安徽池州", lon: 117.49, lat: 30.66, event: "移刺池州，与张祜唱和，修池州诸亭", works: ["《九日齐山登高》", "《清明》"] },
        { year: 848, place: "睦州", modern: "浙江建德", lon: 119.28, lat: 29.47, event: "再刺睦州，疏浚水利，多题咏山川", works: ["《睦州四韵》"] },
        { year: 852, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "拜中书舍人，旋即病卒于长安城南樊川别墅", works: ["《忆齐安郡》"] }
      ]
    },
    {
      id: "fanzhongyan",
      name: "范仲淹",
      dynasty: "宋",
      life: [989, 1052],
      color: "#2a6f97",
      intro: "苏州吴县人，北宋政治家、文学家、军事家，庆历新政主持者。一生仕途起伏，出将入相，边防与文教皆有实绩；“先天下之忧而忧，后天下之乐而乐”为士大夫精神标杆。",
      stops: [
        { year: 989, place: "徐州", modern: "江苏徐州", lon: 117.18, lat: 34.26, event: "生于徐州节度掌书记官舍，两岁丧父，随母改嫁", works: ["《范公行状》"] },
        { year: 1009, place: "应天府", modern: "河南商丘", lon: 115.65, lat: 34.41, event: "就读应天府书院，断齑画粥，苦读五年", works: ["《齑赋》"] },
        { year: 1015, place: "广德", modern: "安徽广德", lon: 119.42, lat: 30.89, event: "登进士第，授广德军司理参军，迎母归养", works: ["《奏上时务书》"] },
        { year: 1021, place: "泰州", modern: "江苏泰州", lon: 119.92, lat: 32.46, event: "任西溪盐仓监，上书修捍海堰，护田盐之利", works: ["《西溪见牡丹》"] },
        { year: 1040, place: "延州", modern: "陕西延安", lon: 109.49, lat: 36.60, event: "任陕西经略安抚副使，御西夏，屯田筑寨，边人称“小范老子”", works: ["《渔家傲·秋思》"] },
        { year: 1045, place: "邓州", modern: "河南邓州", lon: 112.09, lat: 32.68, event: "庆历新政失败出知邓州，应滕子京之请作岳阳楼记", works: ["《岳阳楼记》"] },
        { year: 1049, place: "杭州", modern: "浙江杭州", lon: 120.15, lat: 30.27, event: "知杭州，值大旱，劝民贩运、兴修水利，救荒有法", works: ["《杭州谢上表》"] },
        { year: 1052, place: "徐州", modern: "江苏徐州", lon: 117.18, lat: 34.26, event: "扶病赴颍州途中卒于徐州，谥文正", works: ["《遗表》"] }
      ]
    }
  );
})();
