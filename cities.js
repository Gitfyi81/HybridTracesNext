(() => {
 const records = [
 ["hangzhou","杭州","浙江","西湖苏堤","南宋御街"],["beijing","北京","北京","故宫博物院","什刹海"],["chengdu","成都","四川","宽窄巷子","锦里古街"],["chongqing","重庆","重庆","洪崖洞","解放碑"],["shanghai","上海","上海","外滩","武康路"],["suzhou","苏州","江苏","平江路","山塘街"],["dali","大理","云南","大理古城","喜洲古镇街区"],["changsha","长沙","湖南","太平老街","湘江风光带"],["guangzhou","广州","广东","沙面","北京路步行街"],["guilin","桂林","广西","东西巷","榕湖"],["kunming","昆明","云南","翠湖公园","南屏街"],["lijiang","丽江","云南","大研古城街区","白沙古镇街区"],["nanjing","南京","江苏","夫子庙街区","玄武湖公园"],["qingdao","青岛","山东","栈桥","五四广场"],["sanya","三亚","海南","椰梦长廊","大东海沙滩"],["wuhan","武汉","湖北","东湖绿道","汉口江滩"],["xiamen","厦门","福建","环岛路","沙坡尾"],["xian","西安","陕西","大唐不夜城","回民街"]];
 const style = document.createElement('style');
 style.textContent = `
 #cityAtlas{width:min(960px,94vw);max-height:88dvh;box-sizing:border-box;margin:auto;padding:clamp(18px,3vw,36px);border:1px solid #454845;border-radius:24px;background:#859395;color:white;text-align:left;color-scheme:dark}
 #cityAtlas::backdrop{background:#0009;backdrop-filter:blur(8px)}
 #cityAtlas header{display:flex;justify-content:space-between;align-items:center;position:static;width:auto;margin:0;max-width:none}
 #cityAtlas h2{margin:0;font:600 28px/1.3 system-ui}
 #cityAtlas .closeAtlas{background:#929292;border:0;color:white;border-radius:50%;width:40px;height:40px;font-size:22px;cursor:pointer}
 #cityAtlas input{color-scheme:light;background:#CFDFEC;border:1px solid #4a4e49;border-radius:10px;color:#192a35;padding:12px;width:100%;box-sizing:border-box;font:inherit}
 #cityAtlas p{font-size:14px;color:#13252a;margin:14px 0}
 .atlasGrid{margin-top:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:16px}
 .atlasCard{background:#232824;border-radius:12px;overflow:hidden}
 .atlasCard img{display:block;width:100%;aspect-ratio:1.75;object-fit:cover}
 .atlasCard section{padding:14px;display:block;text-align:left}
 .atlasCard h3{margin:0 0 10px;font-size:21px}.atlasCard small{color:#b7c0b5;margin-left:8px;font-size:13px}
 .atlasCard ul{list-style:none;padding:0;margin:0 0 12px}
 .atlasCard li{font-size:14px;display:flex;justify-content:space-between;line-height:1.8}
 .atlasCard a{color:inherit}
 .atlasCard button{border:none;background:#e8eddf;border-radius:20px;padding:7px 14px;color:#192317;cursor:pointer}
 `;
 document.head.append(style);
 const dialog=document.createElement('dialog');
 dialog.id='cityAtlas';
 dialog.setAttribute('aria-labelledby','atlasTitle');
 dialog.innerHTML='<header><h2 id="atlasTitle">探索目的地</h2><button class="closeAtlas" aria-label="关闭城市浏览">×</button></header><p>浏览 18 座城市的热门景点。参考门票按成人入场估算，景区内单项体验另计。</p><input type="search" aria-label="搜索城市、省份或景点" placeholder="搜索城市、省份或景点"><div class="atlasGrid"></div>';
 document.body.append(dialog);
 const input=dialog.querySelector('input');
 const grid=dialog.querySelector('.atlasGrid');
 function render(){
 const matches=records.filter(row=>row.join(' ').toLowerCase().includes(input.value.trim().toLowerCase()));
 grid.innerHTML=matches.map(([slug,city,province,...spots])=>`<article class="atlasCard"><img loading="lazy" src="assets/cities/${slug}.webp" alt="${city}城市风光"><section><h3>${city}<small>${province}</small></h3><ul>${spots.map(spot=>`<li><span>${spot}</span>${spot==='故宫博物院'?'<a target="_blank" rel="noopener" href="https://www.dpm.org.cn/subject_booking/">¥40–60</a>':'<span>免费</span>'}</li>`).join('')}</ul><button data-city="${city}">规划此行</button></section></article>`).join('')||'<p>没有匹配的目的地，请尝试其他城市或景点。</p>';
 }
 input.addEventListener('input',render);
 dialog.querySelector('.closeAtlas').onclick=()=>dialog.close();
 grid.addEventListener('click',event=>{const city=event.target.closest('[data-city]')?.dataset.city;if(city){dialog.close();window.openPlanner(city);}});
 window.openCities=(query='')=>{input.value=typeof query==='string'?query:'';render();dialog.showModal();dialog.scrollTop=0;};
})();

