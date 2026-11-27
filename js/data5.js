/* 唐宋诗人编年足迹 · 扩充数据（第五批） */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "ouyangxiu",
      name: "欧阳修",
      dynasty: "宋",
      life: [1007, 1072],
      color: "#4a7c59",
      intro: "吉州永丰人，自号醉翁、六一居士，北宋文坛领袖。主修《新唐书》、独撰《新五代史》，倡诗文革新兴复古，苏轼、曾巩、王安石皆出其门下或受其推引。",
      stops: [
        { year: 1007, place: "绵州", modern: "四川绵阳", lon: 104.74, lat: 31.46, event: "生于绵州军事推官官舍，四岁丧父，母以荻画地教字", works: ["《泷冈阡表》"] },
        { year: 1015, place: "随州", modern: "湖北随州", lon: 113.38, lat: 31.69, event: "随叔父居随州，家贫借书抄读，少年文名初显", works: ["《记旧本韩文后》"] },
        { year: 1031, place: "洛阳", modern: "河南洛阳", lon: 112.45, lat: 34.62, event: "任西京留守推官，与梅尧臣、尹洙唱和，倡古文", works: ["《戏答元珍》"] },
        { year: 1036, place: "夷陵", modern: "湖北宜昌", lon: 111.29, lat: 30.69, event: "因支持范仲淹被贬夷陵令，作《易童子问》", works: ["《夷陵县至喜堂记》"] },
        { year: 1045, place: "滁州", modern: "安徽滁州", lon: 118.31, lat: 32.30, event: "知滁州，宽简为政，与民同乐，自号醉翁", works: ["《醉翁亭记》", "《丰乐亭记》"] },
        { year: 1048, place: "扬州", modern: "江苏扬州", lon: 119.42, lat: 32.39, event: "徙知扬州，筑平山堂，公务之暇宴集文士", works: ["《朝中措·平山堂》"] },
        { year: 1054, place: "汴京", modern: "河南开封", lon: 114.31, lat: 34.80, event: "奉诏入京，主修《唐书》，嘉祐二年知贡举，取苏轼兄弟", works: ["《秋声赋》"] },
        { year: 1071, place: "颍州", modern: "安徽阜阳", lon: 115.82, lat: 32.90, event: "以太子少师致仕，退居颍州西湖之滨", works: ["《采桑子·轻舟短棹西湖好》"] },
        { year: 1072, place: "颍州", modern: "安徽阜阳", lon: 115.82, lat: 32.90, event: "卒于颍州私第，年六十六，谥文忠", works: ["《六一居士传》"] }
      ]
    },
    {
      id: "wanganshi",
      name: "王安石",
      dynasty: "宋",
      life: [1021, 1086],
      color: "#6a4c93",
      intro: "抚州临川人，北宋政治家、文学家，熙宁变法主持者。诗文皆有法度，晚年退居江宁，诗风转为深婉精工，为唐宋八大家之一。",
      stops: [
        { year: 1021, place: "临川", modern: "江西抚州", lon: 116.36, lat: 27.95, event: "生于抚州临川，少随父宦游南北", works: ["《伤仲永》"] },
        { year: 1042, place: "汴京", modern: "河南开封", lon: 114.31, lat: 34.80, event: "登进士第，签书淮南判官，自此入仕", works: ["《上仁宗皇帝言事书》"] },
        { year: 1047, place: "鄞县", modern: "浙江宁波", lon: 121.55, lat: 29.87, event: "知鄞县，起堤堰、决陂塘，贷谷于民，为变法先声", works: ["《鄞县经游记》"] },
        { year: 1057, place: "常州", modern: "江苏常州", lon: 119.97, lat: 31.81, event: "知常州，开凿运河、兴办州学", works: ["《常州先圣庙记》"] },
        { year: 1069, place: "汴京", modern: "河南开封", lon: 114.31, lat: 34.80, event: "任参知政事，次年拜相，推行青苗、免役、市易诸法", works: ["《本朝百年无事札子》"] },
        { year: 1076, place: "江宁", modern: "江苏南京", lon: 118.80, lat: 32.06, event: "二次罢相后判江宁府，退居半山园，骑驴游钟山", works: ["《泊船瓜洲》", "《书湖阴先生壁》"] },
        { year: 1086, place: "江宁", modern: "江苏南京", lon: 118.80, lat: 32.06, event: "新法尽废，是年病卒于半山园，赠太傅", works: ["《桂枝香·金陵怀古》"] }
      ]
    }
  );
})();
