(() => {
  const key = "hybridtracesnext.favorites.v1";
  const panel = document.createElement("dialog");
  panel.id = "tripLibrary";
  panel.innerHTML = '<header><h2>我的收藏</h2><button aria-label="关闭收藏">×</button></header><p>收藏保存在当前浏览器。可导入 TXT 行程，或导入本站导出的 JSON 方案。</p><label class="importTrip">导入规划方案<input type="file" accept=".json,.txt,text/plain,application/json"></label><p role="status"></p><section></section>';
  document.body.append(panel);
  const list = panel.querySelector("section");
  const status = panel.querySelector("[role=status]");
  panel.querySelector("header button").onclick = () => panel.close();
  function read() { return JSON.parse(localStorage.getItem(key) || "[]"); }
  function validate(plan) {
    if (!plan || typeof plan.title !== "string" || !plan.title.trim() || typeof plan.body !== "string" || !plan.body.trim() || plan.body.length > 500000) throw Error("文件缺少标题或行程正文，或正文过长。");
    return {title:plan.title.trim().slice(0,160),body:plan.body.trim()};
  }
  function save(input) {
    const plan = validate(input), plans = read();
    if (!plans.some(p => p.title === plan.title && p.body === plan.body)) {
      plans.unshift(plan);
      localStorage.setItem(key,JSON.stringify(plans));
    }
  }
  function button(text, action) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = text; b.onclick = action; return b;
  }
  function draw() {
    list.replaceChildren();
    const plans = read();
    if (!plans.length) list.textContent = "暂无收藏。生成行程后可收藏任一方案。";
    for (const plan of plans) {
      const entry = document.createElement("details"), name = document.createElement("summary"), body = document.createElement("p");
      name.textContent = plan.title; body.textContent = plan.body;
      entry.append(name,body,button("导出 JSON",() => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(plan,null,2)],{type:"application/json"}));
        const a = document.createElement("a"); a.href = url; a.download = plan.title.replace(/[<>:"/\\|?*]/g,"-")+".json"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);
      }),button("取消收藏",()=>{
        try {localStorage.setItem(key,JSON.stringify(read().filter(p=>p.title!==plan.title || p.body!==plan.body)));draw();}
        catch {status.textContent="未能更新收藏，请检查浏览器存储设置。";}
      }));
      list.append(entry);
    }
  }
  window.openLibrary = () => {
    status.textContent=""; panel.showModal();
    try {draw();} catch {status.textContent="无法读取当前浏览器的收藏。";}
  };
  panel.querySelector("input").onchange = async event => {
    const input=event.target, file=input.files[0]; if(!file)return;
    try {
      if(file.size>2000000)throw Error("请选择小于 2 MB 的文件。");
      const text=(await file.text()).replace(/^\uFEFF/,"");
      if(/\.json$/i.test(file.name)) save(JSON.parse(text));
      else if(/\.txt$/i.test(file.name)) save({title:file.name.slice(0,-4),body:text});
      else throw Error("请选择 TXT 或 JSON 文件。");
      draw();status.textContent="方案已导入收藏。";
    }catch(err){status.textContent="导入失败。"+err.message;}
    input.value="";
  };
  window.attachSaveButtons = (out,d) => {
    for(const article of out.querySelectorAll("article")){
      const title=d.dest+" · "+d.days+"天 · "+article.querySelector("h3").textContent;
      const copy=article.cloneNode(true);
      for(const link of copy.querySelectorAll("a")) link.append("（"+link.href+"）");
      const body=Array.from(copy.children,node=>node.textContent.trim()).filter(Boolean).join("\n\n");
      const b=button("收藏此方案",()=>{
        try {save({title,body});b.textContent="已收藏";}catch{b.textContent="保存失败，请检查浏览器存储";}
      });
      b.className="saveTrip";article.prepend(b);
    }
  };
})();
