(() => {
const modal=document.createElement("dialog");
modal.id="tripBuilder";
modal.innerHTML='<header><div><small>HybridTracesNext</small><h2>定制我的行程</h2></div><button type="button" aria-label="关闭" class="dismiss">×</button></header><form><div class="fields"><label>出发城市<input name="origin" required placeholder="例如：上海"></label><label>目的城市 / 范围<input name="dest" required placeholder="例如：杭州、苏州"></label><label>人均预算（元）<input type="number" name="budget" min="1" max="9999999" value="3000" required></label><label>旅行天数<input type="number" name="days" min="1" max="30" value="3" required></label><label>兴趣偏好<input name="interest" value="城市漫步、美食"></label><label>旅行身份<select name="role"><option>自由行旅客</option><option>学生</option><option>亲子家庭</option><option>长者</option><option>商务旅客</option></select></label></div><details><summary>AI 联网规划设置</summary><label>OpenAI API 密钥（仅本次使用）<input type="password" autocomplete="off" name="key" placeholder="sk-…"></label><small>密钥直接发送至 OpenAI，调用按账户计费。留空使用公共旅行资料规划。</small></details><button class="make">生成旅行方案</button></form><section class="result" aria-live="polite"></section>';
document.body.append(modal);
const style=document.createElement("style");style.textContent='#tripBuilder{background:#D8ECFC;color:#202a26;border:0;border-radius:24px;padding:28px;width:min(640px,94vw);max-height:87dvh;box-sizing:border-box;overflow:auto;text-align:left;margin:auto;font:15px/1.6 system-ui}#tripBuilder::backdrop{background:#101c1ad4;backdrop-filter:blur(7px)}#tripBuilder header{position:static;display:flex;justify-content:space-between;align-items:center;margin:0 0 18px;width:100%;color:inherit}#tripBuilder h2,#tripBuilder h3{margin:0;color:#18352b}#tripBuilder small{color:#52685e}#tripBuilder .dismiss{border:none;background:#F6CFD0;color:#26342e;border-radius:50%;width:38px;height:38px;font-size:23px;cursor:pointer}#tripBuilder .fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}#tripBuilder label{display:grid;gap:4px;font-size:14px}#tripBuilder input,#tripBuilder select{box-sizing:border-box;width:100%;background:white;color:#26342e;border:1px solid #ced8d0;border-radius:9px;padding:10px;font:inherit}#tripBuilder details{margin:14px 0}#tripBuilder summary{cursor:pointer}#tripBuilder .make{background:#20392e;color:white;border:0;border-radius:30px;padding:12px 24px;cursor:pointer}#tripBuilder article{padding:16px 0;border-top:1px solid #cdd8cf}#tripBuilder p{margin:5px 0 12px;white-space:pre-wrap}#tripBuilder .result:not(:empty){margin-top:18px}#tripBuilder a{color:#215d49;text-decoration:underline}';document.head.append(style);
const form=modal.querySelector("form"),out=modal.querySelector(".result");
let pending;
modal.onclose=()=>{pending?.abort();form.elements.key.value=""};
modal.querySelector(".dismiss").onclick=()=>modal.close();
window.openPlanner=(city)=>{if(typeof city==="string")form.elements.dest.value=city;modal.showModal()};
function add(parent,tag,value){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el}
const nonempty = value => typeof value === "string" && value.trim().length > 0;
const safeUrl = value => { try { return /^https?:$/.test(new URL(value).protocol); } catch { return false; } };
const categories = ["往返交通", "市内交通", "住宿", "餐饮", "门票", "其他"];
const money = value => Number(value.toFixed(2)).toLocaleString("zh-CN");
const costFields={
 "餐饮":["name","address","review"],"住宿":["name","address","nights"],
 "往返交通":["mode","from","to"],"市内交通":["mode","from","to"],
 "门票":["poi"],"其他":["purpose"]
};
function validateCosts(plan,days,sources,intercity){
 const needed=categories.filter(category=>(category!=="住宿"||days>1)&&(category!=="往返交通"||intercity));
 if(needed.some(category=>!plan.costs.some(cost=>cost.category===category)))throw Error("预算分类不完整");
 for(const cost of plan.costs){
   const fields=costFields[cost.category];
   for(const field of fields){
     if(field==="nights"){if(!Number.isInteger(cost.nights)||cost.nights!==cost.qty)throw Error("住宿晚数与预算数量不符");}
     else if(!nonempty(cost[field]))throw Error("费用项目缺少地点、交通或用途信息");
   }
   if(["餐饮","住宿","门票"].includes(cost.category)&&!sources.has(cost.source))throw Error("费用项目缺少联网资料来源");
 }
 const nights=plan.costs.filter(x=>x.category==="住宿").reduce((sum,x)=>sum+x.nights,0);
 if(nights!==days-1)throw Error("住宿晚数未覆盖行程");
}function validate(plans, days, sources, intercity=true) {
  if (!Array.isArray(plans) || plans.length !== 2) throw Error("未返回两套完整方案");
  for (const plan of plans) {
    if (!nonempty(plan.name) || !Array.isArray(plan.days) || plan.days.length !== days) throw Error("行程天数与输入不符");
    for (const day of plan.days) {
      if (!nonempty(day.city) || !Array.isArray(day.stops) || !day.stops.length) throw Error("缺少每日路线");
      for (const stop of day.stops) {
        if (![stop.poi, stop.time, stop.transport, stop.activity].every(nonempty) || /^(自由活动|周边慢游|街区漫步|当地景点)$/.test(stop.poi)) throw Error("缺少具名景点或到达方式");
        if (!sources.has(stop.source)) throw Error("景点资料缺少可追溯来源");
      }
    }
    if (!Array.isArray(plan.costs) || !plan.costs.length || plan.costs.some(c => !categories.includes(c.category) || !nonempty(c.item) || !Number.isFinite(c.unit) || c.unit < 0 || !Number.isInteger(c.qty) || c.qty < 1)) throw Error("预算明细缺少单价或数量");
    validateCosts(plan,days,sources,intercity);
  }
}
function render(plans,d,sources) {
  out.replaceChildren();
  for (const plan of plans) {
    const article=add(out,"article","");add(article,"h3",plan.name);
    plan.days.forEach((day,i)=>{
      add(article,"h4","第 "+(i+1)+" 天 · "+day.city);
      for (const stop of day.stops) {
        add(article,"strong",stop.time+"　"+stop.poi);
        add(article,"p",stop.transport+"。"+stop.activity);
        const source=add(article,"a",sources.get(stop.source)||"查看景点资料");
        source.href=stop.source;source.target="_blank";source.rel="noopener noreferrer";
      }
    });
    add(article,"h4","人均参考费用");
    let total=0;
    for(const c of plan.costs){
      const subtotal=c.unit*c.qty; total+=subtotal;
      const detail=costFields[c.category].map(field=>field==="nights"?c.nights+" 晚":c[field]).join(" · ");
      add(article,"strong",detail);
      if(sources.has(c.source)){const link=add(article,"a","　查看依据");link.href=c.source;link.target="_blank";link.rel="noopener noreferrer";}
      add(article,"p",c.category+" · "+c.item+"　¥"+money(c.unit)+" × "+c.qty+" = ¥"+money(subtotal));
    }
    add(article,"strong","参考合计 ¥"+money(total)+"　"+(total>d.budget?"超出预算 ¥":"预算余额 ¥")+money(Math.abs(d.budget-total)));
  }
}
async function generate(d,signal) {
 const {key,...request}=d;
 const instructions='为中国旅行者生成风格不同的两套行程。必须先联网搜索真实具名景点、路线和票价，优先景区或文旅官网。按出发地规划往返，考虑身份、预算和兴趣。逐日使用具体地点、时间、交通与活动，避免自由活动等占位内容。费用为人均人民币估算，逐项列单价和数量，纳入往返交通、住宿和逐景点门票。必须覆盖餐饮、门票、市内交通、其他（预备金及用途），跨城时包含往返交通，多日行程包含共天数减一晚的住宿。costs 每项根据分类额外添加字段：餐饮 name 具体餐馆、address 地址、review 有来源的评价摘要和 source 原始URL；住宿 name 具体酒店、address 地址、nights 晚数等于 qty 和 source；交通 mode 具体方式、from 和 to 明确起终点；门票 poi 具名景点和 source；其他 purpose 说明用途。免费门票或步行费用可为0。只输出JSON {"plans":[{"name":"方案名","days":[{"city":"城市","stops":[{"poi":"专名","time":"09:00–11:00","transport":"从上一站如何到达和耗时","activity":"游览安排和预约要求","source":"本次web_search结果中的原始URL"}]}],"costs":[{"category":"往返交通|市内交通|住宿|餐饮|门票|其他","item":"具体项目","unit":100,"qty":1}]}]}。';
 const resp=await fetch("https://api.openai.com/v1/responses",{method:"POST",signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify({model:"gpt-4.1",tools:[{type:"web_search"}],tool_choice:"required",include:["web_search_call.action.sources"],instructions,input:JSON.stringify(request)})});
 if(!resp.ok)throw Error("HTTP "+resp.status);
 const payload=await resp.json(),items=payload.output||[];
 const searches=items.filter(x=>x.type==="web_search_call"&&x.status==="completed");
 if(!searches.length)throw Error("未收到联网检索记录");
 const sources=new Map(),blocks=items.flatMap(x=>x.content||[]).filter(x=>x.type==="output_text");
 for(const record of [...searches.flatMap(x=>x.action?.sources||[]),...blocks.flatMap(x=>x.annotations||[])])if(safeUrl(record.url))sources.set(record.url,record.title||new URL(record.url).hostname);
 const raw=blocks.map(x=>x.text).join("").trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,"");
 const plans=JSON.parse(raw).plans;validate(plans,Number(d.days),sources,d.origin.trim()!==d.dest.trim());
 return {plans,sources};
}
form.onsubmit=async event=>{
 event.preventDefault();
 const d=Object.fromEntries(new FormData(form)),button=form.querySelector(".make");
 pending=new AbortController();const ctl=pending;
 button.disabled=true;out.textContent="正在检索目的地资料并整理路线…";out.scrollIntoView({block:"nearest"});
 let timer;
 try {
   if(d.key){timer=setTimeout(()=>ctl.abort(),180000);const {plans,sources}=await generate(d,ctl.signal);if(modal.open)render(plans,d,sources);}
   else if (!await window.publicPlan(d,out,ctl.signal)) throw Error("没有足够的可核实景点资料，可缩短行程、填写具体城市或启用 AI 联网设置");
   if(modal.open) attachSaveButtons(out,d);
 }catch(err){
   if(modal.open){out.replaceChildren();add(out,"p","本次规划未完成："+(ctl.signal.aborted?"请求超时":err.message)+"。请重新生成或调整目的地范围。");}
 }finally{clearTimeout(timer);button.disabled=false;}
};
})();



