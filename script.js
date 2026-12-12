var $=function(id){return document.getElementById(id)};
var UN=["kg","g","unidades","palma","pacotes","caixas","latas","litros","potes","sacos","fardos","dúzias","maços","caixinhas","bandejas","cabeças","médios"];
var SING={unidades:"unidade",palma:"palma",pacotes:"pacote",caixas:"caixa",latas:"lata",litros:"litro",potes:"pote",sacos:"saco",fardos:"fardo","dúzias":"dúzia","maços":"maço",caixinhas:"caixinha",bandejas:"bandeja","cabeças":"cabeça","médios":"médio"};
var UNSING={};Object.keys(SING).forEach(function(k){UNSING[SING[k]]=k});
function mk(defs){return defs.map(function(d){return{t:d[0],i:d[2].map(function(s){var p=s.split("|");return[p[0],p[1]||d[1]]})}})}
var STORES={
 armazem:{n:"Armazém",c:mk([
  ["Grãos e massas","pacotes",["Arroz|kg","Feijão preto|kg","Feijão carioquinha|kg","Macarrão penne","Macarrão para lasanha","Massa para bolo","Massa para mingau","Massa para pastel","Massa para pizza","Milho para pipoca"]],
  ["Farinhas e cereais","pacotes",["Aveia fina","Aveia grossa","Farinha","Farinha de rosca","Farinha de tapioca","Farinha de trigo com fermento","Farinha de trigo sem fermento","Farofa","Granola","Semente de chia"]],
  ["Enlatados e conservas","latas",["Atum","Azeitona","Ervilha","Milho verde","Palmito"]],
  ["Laticínios, frios e ovos","unidades",["Chantilly|caixas","Cream cheese|potes","Creme de leite|caixas","Iogurte|litros","Leite condensado|caixas","Leite de coco","Leite em pó|pacotes","Leite líquido|caixas","Manteiga|potes","Margarina|potes","Ovos|dúzias","Peito de peru fatiado|kg","Presunto|kg","Quatro queijo|kg","Queijo|kg","Queijo ralado|pacotes","Requeijão|potes"]],
  ["Carnes e congelados","kg",["Bacon","Charque","Pão de queijo"]],
  ["Doces e cafeteria","unidades",["Açúcar|kg","Adoçante","Carmelita","Coco ralado|pacotes","Doce de leite|potes","Geleia|potes","Glicose|potes","Goiabada","Mel|potes","Nescau|potes","Nutella|potes","Pó de café|pacotes"]],
  ["Temperos e condimentos","pacotes",["Canela","Coloral","Dendê|litros","Fermento|unidades","Noz-moscada","Óleo|unidades","Sal|kg","Vinagre de álcool|litros"]],
  ["Molhos","unidades",["Ketchup","Maionese","Molho de tomate","Mostarda"]],
  ["Padaria e outros","pacotes",["Batata palha","Pão de forma"]],
  ["Descartáveis","unidades",["Papel alumínio"]]
 ])},
 casa:{n:"Casa das frutas",c:mk([
  ["Frutas","kg",["Abacate","Abacaxi|unidades","Limão","Maçã","Mamão","Manga","Maracujá","Melancia|unidades","Melão|unidades","Uva roxa|caixinhas","Uva verde|caixinhas","Tangerina","Banana"]],
  ["Legumes","kg",["Abobrinha","Alho","Batata","Batata doce","Berinjela","Beterraba","Cebola","Cenoura","Macaxeira","Pimentão verde","Pimentinha","Tomate","Tomate cereja|bandejas","Abóbora japonesa","Pepino","Cebola roxa","Pimentão vermelho","Pimentão amarelo"]],
  ["Verduras","maços",["Alface","Couve","Couve-flor|unidades","Repolho|médios","Repolho roxo|médios","Brócolis|cabeças","Rúcula","Espinafre"]],
  ["Ervas","maços",["Alecrim","Cebolinha","Cheiro verde","Coentro","Hortelã","Tomilho"]],
  ["Temperos","pacotes",["Páprica doce","Páprica picante","Páprica defumada","Lemon pepper"]]
 ])}
};
var D={},base={},cur=null;
function clone(o){return JSON.parse(JSON.stringify(o))}
function h(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function fmt(n){return n.toLocaleString("pt-BR",{maximumFractionDigits:2})}
function applyCustom(id){
  var S=STORES[id];
  S.c.forEach(function(c,i){c.i.length=base[id][i]});
  D[id].custom.forEach(function(x){if(S.c[x.c])S.c[x.c].i.push([x.n,x.u])});
}
function saveLocal(id){try{localStorage.setItem("estoque-v2-"+id,JSON.stringify(D[id]))}catch(e){}}
Object.keys(STORES).forEach(function(id){
  var o=null;try{o=JSON.parse(localStorage.getItem("estoque-v2-"+id))}catch(e){}
  o=o||{};
  D[id]={q:o.q||{},custom:o.custom||[],last:o.last||null};
  base[id]=STORES[id].c.map(function(c){return c.i.length});
  applyCustom(id);
});

/* ---------- telas ---------- */
function show(id){
  cur=(id&&STORES[id])?id:null;
  $("modal").classList.remove("open");$("panel").classList.remove("open");
  $("home").hidden=!!cur;$("app").hidden=!cur;
  if(!cur){window.scrollTo(0,0);return}
  $("title").textContent=STORES[cur].n;
  $("pc").innerHTML=STORES[cur].c.map(function(c,i){return'<option value="'+i+'">'+h(c.t)+'</option>'}).join("");
  drawForm();showLast();render();window.scrollTo(0,0);
}
function go(id){try{location.hash=id||""}catch(e){}show(id)}
window.addEventListener("hashchange",function(){var s=location.hash.slice(1);if((s||null)!==cur)show(s)});
document.querySelectorAll(".big").forEach(function(b){b.onclick=function(){go(b.getAttribute("data-store"))}});
$("back").onclick=function(){go(null)};
$("pu").innerHTML=UN.map(function(x){return"<option>"+x+"</option>"}).join("");

function drawForm(){
  var S=STORES[cur],d=D[cur],o="";
  S.c.forEach(function(c,ci){
    o+='<h2>'+h(c.t)+'</h2><div class="card">';
    c.i.forEach(function(it,ii){
      var k=ci+"-"+ii,s=d.q[k]||{},u=s.u||it[1];
      o+='<div class="row"><span class="name">'+h(it[0])+'</span><input type="text" inputmode="decimal" placeholder="0" data-k="'+k+'" value="'+h(s.q||"")+'"><select data-u="'+k+'">'+UN.map(function(x){return'<option'+(x===u?" selected":"")+'>'+x+'</option>'}).join("")+'</select></div>';
    });
    o+='</div>';
  });
  $("form").innerHTML=o;
}
function build(){
  var S=STORES[cur],d=D[cur],parts=[];
  S.c.forEach(function(c,ci){
    var L=[];
    c.i.forEach(function(it,ii){
      var s=d.q[ci+"-"+ii]||{},q=(s.q||"").trim();
      if(!q)return;
      var u=s.u||it[1];
      L.push("- "+it[0]+": "+q+" "+(q==="1"&&SING[u]?SING[u]:u));
    });
    if(L.length)parts.push("*"+c.t+"*\n"+L.join("\n"));
  });
  return parts.join("\n\n");
}
function render(){
  var t=build(),o=$("out");
  if(t){o.textContent=t;o.className="preview"}else{o.textContent="Nenhum item preenchido ainda.";o.className="preview empty"}
}
function showLast(){
  var last=D[cur].last,m=$("lastmeta"),o=$("lastout"),b=$("copylast");
  if(last&&last.t){
    m.textContent="Salvo em "+new Date(last.d).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
    o.textContent=last.t;o.className="preview";b.style.display="block";
  }else{m.textContent="";o.textContent="Nenhum pedido salvo ainda.";o.className="preview empty";b.style.display="none"}
}
function flash(b,msg,orig){b.textContent=msg;setTimeout(function(){b.textContent=orig},1500)}
function copyText(t,b,orig){
  function done(){flash(b,"Copiado!",orig)}
  function fb(){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");done()}catch(e){}document.body.removeChild(a)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,fb)}else{fb()}
}

document.addEventListener("input",function(e){
  var k=e.target.getAttribute("data-k");
  if(k&&cur){var d=D[cur];d.q[k]=d.q[k]||{};d.q[k].q=e.target.value;saveLocal(cur);render()}
});
document.addEventListener("change",function(e){
  var k=e.target.getAttribute("data-u");
  if(k&&cur){var d=D[cur];d.q[k]=d.q[k]||{};d.q[k].u=e.target.value;saveLocal(cur);render()}
});
$("copy").onclick=function(){var t=build();if(t)copyText(t,this,"Copiar lista")};
$("copylast").onclick=function(){var l=D[cur].last;if(l)copyText(l.t,this,"Copiar pedido salvo")};
$("clear").onclick=function(){
  var d=D[cur];d.q={};saveLocal(cur);
  drawForm();render();
};
$("save").onclick=function(){
  var t=build(),d=D[cur];
  if(!t)return;
  d.last={d:new Date().toISOString(),t:t};
  saveLocal(cur);
  showLast();flash(this,"Salvo!","Salvar pedido");
};
$("addbtn").onclick=function(){var p=$("panel");p.classList.toggle("open");if(p.classList.contains("open"))$("pn").focus()};
$("pcancel").onclick=function(){$("panel").classList.remove("open")};
$("pgo").onclick=function(){
  var n=$("pn").value.trim();
  if(!n)return;
  var c=parseInt($("pc").value,10),u=$("pu").value,d=D[cur];
  d.custom.push({c:c,n:n,u:u});
  STORES[cur].c[c].i.push([n,u]);
  saveLocal(cur);
  $("pn").value="";$("panel").classList.remove("open");
  drawForm();render();
};

/* ---------- comparação ---------- */
function parse(t){
  var res=[],cat="";
  (t||"").split("\n").forEach(function(l){
    if(l.charAt(0)==="*"){cat=l.replace(/\*/g,"").trim();return}
    if(l.indexOf("- ")!==0)return;
    var i=l.indexOf(": ");if(i<0)return;
    var r=l.slice(i+2).trim(),m=r.match(/^([\d.,]+)\s*(.*)$/);
    var q=m?parseFloat(m[1].replace(",",".")):NaN,u=m?m[2]:"";
    res.push({c:cat,n:l.slice(2,i),q:q,u:UNSING[u]||u,raw:r});
  });
  return res;
}
function buildRows(){
  var last=D[cur].last,A=parse(last?last.t:""),B=parse(build());
  var order=STORES[cur].c.map(function(c){return c.t});
  A.concat(B).forEach(function(i){if(order.indexOf(i.c)<0)order.push(i.c)});
  function find(list,n){for(var i=0;i<list.length;i++)if(list[i].n===n)return list[i];return null}
  var rows=[];
  order.forEach(function(cat){
    B.forEach(function(b){if(b.c===cat)rows.push({c:cat,n:b.n,a:find(A,b.n),b:b})});
    A.forEach(function(a){if(a.c===cat&&!find(B,a.n))rows.push({c:cat,n:a.n,a:a,b:null})});
  });
  return rows;
}
var tab="diff";
function drawCmp(){
  var body=$("mbody"),last=D[cur].last;
  document.querySelectorAll(".tabs button").forEach(function(b){b.className=b.getAttribute("data-tab")===tab?"on":""});
  if(!last||!last.t){body.innerHTML='<p class="mnote">Ainda não há pedido salvo. Toque em Salvar pedido primeiro.</p>';return}
  if(!build()){body.innerHTML='<p class="mnote">Preencha a lista atual para comparar.</p>';return}
  var rows=buildRows(),when=new Date(last.d).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
  var out='<p class="mnote">'+h(STORES[cur].n)+' · último pedido salvo em '+when+'</p>';
  if(tab==="diff"){
    var same=0,n=0;
    rows.forEach(function(r){
      var a=r.a,b=r.b,right="",sub="",cls="";
      if(!a){right="+ "+h(b.raw);sub="Item novo";cls="up"}
      else if(!b){right="− "+h(a.raw);sub="Não está no pedido atual";cls="down"}
      else if(a.u===b.u&&!isNaN(a.q)&&!isNaN(b.q)){
        var df=Math.round((b.q-a.q)*1000)/1000;
        if(df===0){same++;return}
        var un=(Math.abs(df)===1&&SING[b.u])?SING[b.u]:b.u;
        right=(df>0?"+ ":"− ")+fmt(Math.abs(df))+" "+h(un);cls=df>0?"up":"down";
        sub=h(a.raw)+" → "+h(b.raw);
      }else if(a.raw!==b.raw){right="mudou";sub=h(a.raw)+" → "+h(b.raw)}
      else{same++;return}
      n++;
      out+='<div class="drow"><div>'+h(r.n)+'<small>'+sub+'</small></div><b class="'+cls+'">'+right+'</b></div>';
    });
    if(!n)out+='<p class="mnote">Nenhuma diferença: os dois pedidos são iguais.</p>';
    else if(same)out+='<p class="mnote" style="margin-top:10px">'+same+(same===1?" item igual":" itens iguais")+" (não mostrados).</p>";
  }else{
    out+='<table class="cmpt"><tr><th>Item</th><th>Último</th><th>Atual</th></tr>';
    var c0=null;
    rows.forEach(function(r){
      if(r.c!==c0){c0=r.c;out+='<tr class="cat"><td colspan="3">'+h(c0)+'</td></tr>'}
      out+='<tr><td>'+h(r.n)+'</td><td'+(r.a?"":' class="none"')+'>'+(r.a?h(r.a.raw):"—")+'</td><td'+(r.b?"":' class="none"')+'>'+(r.b?h(r.b.raw):"—")+'</td></tr>';
    });
    out+='</table>';
  }
  body.innerHTML=out;
}
$("cmpbtn").onclick=function(){tab="diff";$("modal").classList.add("open");drawCmp()};
$("mclose").onclick=function(){$("modal").classList.remove("open")};
$("modal").onclick=function(e){if(e.target===this)this.classList.remove("open")};
document.querySelector(".tabs").onclick=function(e){var t=e.target.getAttribute("data-tab");if(t){tab=t;drawCmp()}};

show(location.hash.slice(1));
