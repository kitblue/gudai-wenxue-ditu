/* 唐宋诗人编年足迹 · 扩充数据（第三批） */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "liuzongyuan",
      name: "柳宗元",
      dynasty: "唐",
      life: [773, 819],
      color: "#5b8c5a",
      intro: "河东解人，世称“柳河东”。与韩愈共倡古文运动，与刘禹锡并称“刘柳”。永贞革新失败后长期贬谪永州、柳州，山水游记与寓言成就极高，柳州任上兴学释奴，卒于任所。",
      stops: [
        { year: 773, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "生于长安官宦之家，少有文名", works: ["《读书》"] },
        { year: 793, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "登进士第，后中博学宏词科，授集贤殿正字", works: ["《与杨京兆凭书》"] },
        { year: 805, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "参与王叔文永贞革新，擢礼部员外郎；革新失败被贬", works: ["《封建论》"] },
        { year: 806, place: "永州", modern: "湖南永州", lon: 111.61, lat: 26.42, event: "贬永州司马，居冉溪之畔十年，寄情山水", works: ["《永州八记》", "《江雪》", "《捕蛇者说》"] },
        { year: 815, place: "柳州", modern: "广西柳州", lon: 109.42, lat: 24.33, event: "改柳州刺史，兴办学校、释放奴婢、开凿水井", works: ["《柳州二月榕叶落尽偶题》", "《登柳州城楼寄漳汀封连四州》"] },
        { year: 819, place: "柳州", modern: "广西柳州", lon: 109.42, lat: 24.33, event: "病卒于柳州任所，年四十七，柳人立庙祀之", works: ["《柳州山水近治可游者记》"] }
      ]
    },
    {
      id: "lishangyin",
      name: "李商隐",
      dynasty: "唐",
      life: [813, 858],
      color: "#8e6c88",
      intro: "怀州河内人，晚唐诗人，与杜牧并称“小李杜”。因婚娶王茂元之女卷入牛李党争，终生沉沦幕府。无题诗与咏史诗辞采绮丽、寄兴深微，对后世影响极大。",
      stops: [
        { year: 813, place: "怀州河内", modern: "河南沁阳", lon: 112.94, lat: 35.09, event: "生于获嘉县廨，幼年随父辗转浙中", works: ["《祭裴氏姊文》"] },
        { year: 829, place: "洛阳", modern: "河南洛阳", lon: 112.45, lat: 34.62, event: "少年能为古文，入天平军节度使令狐楚幕，受知遇", works: ["《谢书》"] },
        { year: 837, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "登进士第；同年入泾原节度使王茂元幕并娶其女", works: ["《行次西郊作一百韵》"] },
        { year: 838, place: "泾州", modern: "甘肃泾川", lon: 107.37, lat: 35.33, event: "试宏词科被黜，赴泾州幕府，仕途自此坎坷", works: ["《安定城楼》"] },
        { year: 847, place: "桂州", modern: "广西桂林", lon: 110.29, lat: 25.27, event: "随桂管观察使郑亚赴岭南，掌表奏", works: ["《桂林》", "《晚晴》"] },
        { year: 851, place: "徐州", modern: "江苏徐州", lon: 117.18, lat: 34.26, event: "入武宁军节度使卢弘止幕，不久幕主病卒", works: ["《蝉》"] },
        { year: 853, place: "梓州", modern: "四川三台", lon: 105.09, lat: 31.10, event: "应东川节度使柳仲郢辟，赴梓州幕五年，妻亡子幼", works: ["《夜雨寄北》", "《锦瑟》"] },
        { year: 858, place: "郑州", modern: "河南郑州", lon: 113.62, lat: 34.75, event: "罢盐铁推官后还郑州闲居，是年病卒，年四十六", works: ["《幽居冬暮》"] }
      ]
    }
  );
})();
