(() => {
  const routes = [
    ['大理古城南门', '复兴路', '大理镇南门游客中心附近', '步行逛南门与复兴路，在人民路附近用餐'],
    ['龙龛码头', '才村码头', '大理镇龙龛村', '打车至龙龛，在洱海生态廊道步行或骑行；疲劳时从原入口返回'],
    ['喜洲古镇四方街', '严家大院', '喜洲镇四方街', '从古城乘喜洲方向景区直通车，在四方街尝喜洲粑粑'],
    ['周城村', '璞真白族扎染博物馆', '喜洲镇周城村', '拼车往返周城，午餐安排村内；扎染体验须提前询价'],
    ['双廊古镇', '大建旁村', '双廊镇双廊村', '从古城乘景区直通车到双廊，沿湖步行；回程班次出发前确认'],
    ['凤阳邑古村', '茶马古道凤阳邑段', '太和街道凤阳邑村', '打车至村口后步行，石板路雨天缩短路线'],
    ['洱海公园', '下关城区', '大理市下关洱海公园', '寄存行李后步行，按返程班次预留去车站或机场的时间'],
    ['湾桥镇古生村', '古生村湖岸', '湾桥镇古生村', '从古城拼车往返，沿村道步行至湖岸']
  ];
  const guide='https://zhuanti.mct.gov.cn/xcszbwg2022/yunnan/detail/1996.html';
  const tourism='https://www.ynxc.gov.cn/uploadfile/s61/2024/0419/20240419094718599.pdf';
  const seats='https://www.12306.cn/';
  const webCache=new Map();
  function add(parent,tag,text) {
    const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
  }
  function link(parent,text,href) {
    const a=add(parent,'a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';parent.append('　');
  }
  function mapUrl(name,city){
    return 'https://uri.amap.com/search?keyword='+encodeURIComponent(name)+'&city='+encodeURIComponent(city);
  }
  async function json(url,signal) {
    const response=await fetch(url,{signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    return response.json();
  }
  async function lookup(city,signal) {
    const previous=webCache.get(city);
    signal?.throwIfAborted();
    if(previous && Date.now()-previous.at<3600000)return previous.rows;
    const c=new AbortController(), timer=setTimeout(()=>c.abort(),7000);
    const stop=()=>c.abort(); signal?.addEventListener("abort",stop,{once:true});
    try {
      let lat=25.70,lon=100.17;
      if(city!=='大理'){
        const geo=await json('https://geocoding-api.open-meteo.com/v1/search?language=zh&countryCode=CN&count=5&name='+encodeURIComponent(city.replace(/市$/,'')),c.signal);
        const hit=geo.results?.find(p=>p.country_code==='CN' && p.name.replace(/市$/,'')===city.replace(/市$/,''));
        if(!hit)return [];
        lat=Number(hit.latitude);lon=Number(hit.longitude);
        if(!Number.isFinite(lat)||!Number.isFinite(lon))return [];
      }
      const query='[out:json][timeout:6];nwr(around:15000,'+lat+','+lon+')["tourism"~"^(attraction|museum|viewpoint)$"]["name"];out center 80;nwr(around:5000,'+lat+','+lon+')["tourism"="hotel"]["name"];out center 12;nwr(around:5000,'+lat+','+lon+')["amenity"="restaurant"]["name"];out center 12;';
      let data;
      for(const base of ['https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass-api.de/api/interpreter']){
        try{data=await json(base+'?data='+encodeURIComponent(query),c.signal);break}catch(err){if(c.signal.aborted)throw err}
      }
      if(!data)return [];
      const names=new Set();
      const rows=(data.elements||[]).flatMap(item=>{
        const t=item.tags||{},name=t['name:zh']||t.name;
        if(!name||names.has(name))return [];
        names.add(name);
        const p=item.center||item;
        return [{name,address:[t['addr:street'],t['addr:housenumber']].filter(Boolean).join('')||[p.lat,p.lon].join(', '),link:'https://www.openstreetmap.org/'+item.type+'/'+item.id,type:t.tourism||t.amenity,free:t.fee==="no"}];
      });
      if(rows.length)webCache.set(city,{at:Date.now(),rows});
      return rows;
    }catch{signal?.throwIfAborted();return []}finally{clearTimeout(timer);signal?.removeEventListener("abort",stop)}
  }
  function budget(article,d,slow,cities,tickets){
    const days=Number(d.days),nights=days-1,budget=Number(d.budget);
    const night=slow?190:140,food=slow?95:75,ride=slow?55:35,ticket=tickets.reduce((n,item)=>n+item.cost,0);
    const subtotal=night*nights+days*(food+ride)+ticket,reserve=Math.ceil(subtotal*.1);
    const remaining=budget-subtotal-reserve;
    add(article,'h4','人均预算明细');
    add(article,'p',[
      '住宿 '+nights+' 晚 × ¥'+night+' = ¥'+night*nights+'（按一人一间作预算）',
      '餐饮 '+days+' 天 × ¥'+food+' = ¥'+days*food+'（含三餐）',
      '市内交通 '+days+' 天 × ¥'+ride+' = ¥'+days*ride,
      '门票与体验预留 ¥'+ticket+'（按实际游览点估算，非售票报价）'+String.fromCharCode(10)+tickets.map(t=>t.name+' ¥'+t.cost).join(' · '),
      '机动金 ¥'+reserve+'（雨天打车、临时改签或行李寄存）'+'；目的地小计 ¥'+(subtotal+reserve),
      remaining>=0?'出发地往返及城际车票可用余额 ¥'+remaining:'尚未计往返及城际交通，已超预算 ¥'+(-remaining),
      '交通询价：'+[d.origin,...cities,d.origin].join(' → ')+'。总花费为目的地小计加实际大交通票款。'
    ].join('\n'));
    link(article,'查铁路班次与票价',seats);
  }
  window.publicPlan=async function(d,out,signal){
    const targets=[...new Set(String(d.dest).split(/[、，,／/；;\s]+/).filter(Boolean).map(x=>/^大理(市|州|白族自治州)?$/.test(x)?'大理':x))];
    if(!targets.length||targets.length>Number(d.days)||targets.length>8)return false;
    out.textContent='正在检索目的地的开放地图景点资料…';
    const groups=[];
    for(const [idx,city] of targets.entries()){
      const found=await lookup(city,signal);
      const services=found.filter(p=>["hotel","restaurant"].includes(p.type)),rows=found.filter(p=>!services.includes(p));
      const cityDays=Math.floor((idx+1)*Number(d.days)/targets.length)-Math.floor(idx*Number(d.days)/targets.length);
      if(rows.length<Math.max(0,(cityDays-(city==='大理'?7:0))*2)){out.replaceChildren();return false}
      groups.push({city,rows,services});
    }
    out.replaceChildren();
    add(out,'small','开放地图与本地资料规划 · 预算均为估算。住宿余房、营业状态、实时点评和往返票价须按出行日期查询。');
    const dali=targets.includes('大理');
    if(dali){link(out,'大理文旅线路',guide);link(out,'古镇交通指南',tourism)}
    for(const [variant,title] of ['在地文化探索','轻松风景慢游'].entries()){
      const article=add(out,'article','');
      add(article,'h3',title);
      const tickets=[]; const days=Number(d.days);
      const culture=/历史|人文|文化|博物|古建|民俗/.test(d.interest);
      const accessible=/长者|亲子/.test(d.role);
      const order=variant?[0,1,7,2,4,5,6]:[0,culture?3:2,culture?2:3,5,4,1,6];
      for(const [g,group] of groups.entries()){
        const start=Math.floor(g*days/groups.length),end=Math.floor((g+1)*days/groups.length);
        const {city,rows,services}=group;
        if(rows.length){add(article,'small',city+' · 联网检索到 '+rows.length+' 个地图地点。');link(article,'© OpenStreetMap 贡献者','https://www.openstreetmap.org/copyright')}
        else add(article,'small',city+' · 地图服务暂不可用，使用本地收录的文旅线路。');
        const ordered=rows.slice().sort((a,b)=>Number(b.type===(culture?'museum':'viewpoint'))-Number(a.type===(culture?'museum':'viewpoint')));
        for(let i=start;i<end;i++){
          const j=i-start;
          add(article,'h4','第 '+(i+1)+' 天 · '+city);
          if(i===0)add(article,'p',d.origin+'出发，抵达后从以下活动中选择与到站时间相符的一段。');
          if(city==='大理' && j<7){
            const route=routes[order[j]]; tickets.push({name:route[0],cost:0},{name:route[1],cost:route[1]==="严家大院"?35:route[1]==="璞真白族扎染博物馆"?60:0});
            add(article,'p','09:30 '+route[0]+'\n14:00 '+route[1]+'\n集合位置：'+route[2]+'。'+route[3]+'。');
            const nearby=rows.find(p=>route.slice(0,2).some(stop=>p.name.includes(stop)||stop.includes(p.name)&&p.name.length>=3));
            if(nearby){add(article,'p','沿途地图核对：'+nearby.name+'，位置 '+nearby.address+'。');link(article,'当日实地位置',nearby.link)}
            link(article,'定位上午景点',mapUrl(route[0],city));link(article,'定位下午景点',mapUrl(route[1],city));
          }else{
            const index=(city==='大理'?j-7:j)*(variant?1:2)+(variant?1:0);
            if(index<ordered.length){
              const a=ordered[index],b=ordered[index+1]; tickets.push({name:a.name,cost:a.free?0:40}); if(!variant && b)tickets.push({name:b.name,cost:b.free?0:40});
              add(article,'p','09:30 '+a.name+'（'+a.address+'）。'+(!variant&&b?'14:00 '+b.name+'（'+b.address+'）。':'午后就近用餐、街区漫步。'));
              add(article,'p','交通：住宿地 → '+a.name+'（公交或打车）'+(!variant&&b?' → '+b.name+'（出发前比较步行和公交路线）':' → 住宿地（公交返程）'));link(article,'上午地点资料',a.link);if(!variant&&b)link(article,'下午地点资料',b.link);
            }
          }
          if(accessible)add(article,'p','午后留出两小时午休，优先打车至可通行入口。');
        }
        if(city==='大理'){
          add(article,'p','住宿选址：大理镇古城南门或人民路附近，订房前核对隔音、行李接送及当日房态。餐饮可选古城人民路米线、喜洲四方街粑粑。街区步行按 ¥0 估算，院落、博物馆和手作体验单独询价。');
          add(article,'p','住宿备选：大理古城兰林阁酒店，大理镇玉洱路96号。以入住日期询房，如超出房费预算，改查南门附近同档客栈。餐饮备选：石井私房菜，大理古城玉洱路下段330号。点评中有游客提及位置位于巷内、烤肉蘸料偏辣；可提前询问菜单并确认口味。');
          link(article,'酒店地址与联系方式','https://landscape.hoteldali.cn/contact.html');link(article,'石井私房菜菜单与点评','https://tw.trip.com/restaurant/china/dali-city/detail/shijing-restaurant-183595/');
          if(rows.length){add(article,'small','联网检索到的备选地点');rows.slice(0,3).forEach(p=>link(article,p.name,p.link))}
        }else {
          for(const [kind,label] of [['hotel','住宿'],['restaurant','用餐']]){
            const list=services.filter(p=>p.type===kind),place=list[variant%Math.max(1,list.length)];
            if(place){
              add(article,'p',label+'备选：'+place.name+'，位置 '+place.address+'。地图数据不含实时评分或可订情况。');
              link(article,'查看地点',place.link);link(article,'查询近期点评与营业情况',mapUrl(place.name,city));
            }else add(article,'p',city+'的开放地图结果暂缺具名'+label+'地点，可按地图查询。');
          }
        }
        link(article,'查询住宿与位置',mapUrl(city==='大理'?'大理古城南门 酒店':'酒店',city));
        link(article,'查询餐馆和近期点评',mapUrl('本地菜',city));
      }
      add(article,'p','返程日按车次或航班缩短游览，提前查询到站交通。');
      budget(article,d,variant,targets,tickets);
    }
    return true;
  };
})();


