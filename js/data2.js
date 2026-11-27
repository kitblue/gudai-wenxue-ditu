/* 唐宋诗人编年足迹 · 扩充数据（第二批）
   史实依据：两《唐书》本传、傅璇琮《唐代诗人丛考》、陈尚君《唐诗人占籍考》等公开学术成果；
   年寿与行迹为学界通行说法，个别年份存在异说。 */
(function () {
  if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;

  window.TANGSHI_DATA.poets.push(
    {
      id: "menghaoran",
      name: "孟浩然",
      dynasty: "唐",
      life: [689, 740],
      color: "#e07a5f",
      intro: "襄阳人，盛唐山水田园诗派代表。一生大半隐居鹿门山，四十岁赴长安应进士不第，漫游吴越，以布衣终老。诗风清淡自然，与王维并称“王孟”。",
      stops: [
        { year: 689, place: "襄阳", modern: "湖北襄阳", lon: 112.14, lat: 32.04, event: "生于襄阳城南涧南园，世称“孟襄阳”", works: ["《春晓》"] },
        { year: 706, place: "鹿门山", modern: "湖北襄阳", lon: 112.20, lat: 31.90, event: "隐居鹿门山，读书作诗，交游乡里", works: ["《夜归鹿门歌》"] },
        { year: 728, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "赴京应进士举，不第；与王维、张九龄等交游", works: ["《望洞庭湖赠张丞相》", "《岁暮归南山》"] },
        { year: 730, place: "越州", modern: "浙江绍兴", lon: 120.58, lat: 30.00, event: "落第后自洛之越，漫游吴越山水，历钱塘、会稽、天台", works: ["《宿建德江》", "《耶溪泛舟》"] },
        { year: 733, place: "扬州", modern: "江苏扬州", lon: 119.42, lat: 32.39, event: "北归途中滞留江浙，与友人泛舟运河、长江", works: ["《广陵别薛八》"] },
        { year: 737, place: "荆州", modern: "湖北荆州", lon: 112.24, lat: 30.33, event: "入张九龄荆州幕府为从事，唱和甚密", works: ["《临洞庭》", "《从张丞相游纪南城猎戏赠裴迪张参军》"] },
        { year: 740, place: "襄阳", modern: "湖北襄阳", lon: 112.14, lat: 32.04, event: "背疽复发，卒于涧南园故宅，年五十二", works: ["《岁暮归南山》"] }
      ]
    },
    {
      id: "wangchangling",
      name: "王昌龄",
      dynasty: "唐",
      life: [698, 757],
      color: "#3d5a80",
      intro: "京兆长安人，盛唐边塞诗名家，七绝成就极高，被誉“七绝圣手”。早年出塞河陇，后中进士，历任江宁丞、龙标尉，安史之乱中为亳州刺史闾丘晓所杀。",
      stops: [
        { year: 698, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "生于京兆长安，家世寒微，早年耕读", works: ["《少年行》"] },
        { year: 724, place: "凉州", modern: "甘肃武威", lon: 102.63, lat: 37.93, event: "西出玉门，游历河陇边塞，亲历戍边生活", works: ["《从军行七首》", "《出塞》"] },
        { year: 727, place: "长安", modern: "陕西西安", lon: 108.94, lat: 34.34, event: "登进士第，授秘书省校书郎", works: ["《放歌行》"] },
        { year: 734, place: "汜水", modern: "河南荥阳", lon: 113.38, lat: 34.79, event: "登博学宏词科，授汜水尉", works: ["《送郭司仓》"] },
        { year: 739, place: "江宁", modern: "江苏南京", lon: 118.80, lat: 32.06, event: "贬江宁丞，在江南与李白、岑参等往还", works: ["《芙蓉楼送辛渐》"] },
        { year: 748, place: "龙标", modern: "湖南怀化洪江", lon: 109.83, lat: 27.21, event: "再贬龙标尉，李白寄诗“我寄愁心与明月”", works: ["《送柴侍御》", "《龙标野宴》"] },
        { year: 757, place: "亳州", modern: "安徽亳州", lon: 115.78, lat: 33.87, event: "还乡途经亳州，为刺史闾丘晓所杀", works: ["《留别郭八》"] }
      ]
    }
  );
})();
