// Convierte los cargadores de OpenStreetMap en un archivo pequeño. Uso: node generar.mjs entrada.json salida.json
import fs from "node:fs";
const j=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const K=[["type2_combo","type2_combo_cable"],["chademo"],["type2","type2_cable"],["tesla_supercharger","tesla_supercharger_ccs","tesla_destination"],["schuko","sev1011_t2_f","cee_blue"]];
const kw=s=>Math.max(0,...String(s||"").split(/[;,/]/).map(x=>{const m=x.trim().toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(kw|kva|w|va)?/);if(!m)return 0;let v=+m[1].replace(",",".");if(/^(w|va)$/.test(m[2]||"")||!m[2]&&v>1000)v/=1000;return v>0&&v<=1000?v:0}));
const o=[];
for(const e of j.elements){const t=e.tags||{},a=e.lat??e.center?.lat,b=e.lon??e.center?.lon;if(!a||t.motorcar==="no"||/^(private|no)$/.test(t.access||"")||t.disused==="yes"||t.operational_status==="broken")continue;
 if(t.bicycle==="yes"&&t.motorcar!=="yes"&&!Object.keys(t).some(k=>/^socket:(type2|chademo|tesla)/.test(k)))continue;
 let m=0;const q=[];K.forEach((g,i)=>{let n=0,has=false;for(const s of g){const v=t["socket:"+s];if(v&&v!=="no"&&v!=="0"){has=true;n+=/^\d+$/.test(v)?+v:0}}if(has)m|=1<<i;q.push(n)});
 const p=Math.max(kw(t["charging_station:output"]),kw(t.maxpower),...Object.keys(t).filter(k=>/^socket:.+:output$/.test(k)).map(k=>kw(t[k])));
 const nom=t.name||t.brand||t.operator||t.network||"",op=[t.operator||t.brand||t.network||""][0];
 o.push([+a.toFixed(5),+b.toFixed(5),nom,op===nom?"":op,Math.round(p*10)/10,m,q.some(Boolean)?q:0,+t.capacity>0?+t.capacity:0,t.fee==="no"?1:t.fee?2:0,t.opening_hours||"",[t["addr:street"],t["addr:housenumber"]].filter(Boolean).join(" ")+(t["addr:city"]?(t["addr:street"]?", ":"")+t["addr:city"]:""),t.access==="customers"?1:0])}
if(o.length<2500)throw new Error("Pocos cargadores: "+o.length);
fs.writeFileSync(process.argv[3],JSON.stringify({t:j.osm3s?.timestamp_osm_base||new Date().toISOString(),c:o}));
console.log(j.elements.length,"leidos",o.length,"validos","con potencia",o.filter(x=>x[4]).length,"con enchufe",o.filter(x=>x[5]).length,"rapidos",o.filter(x=>x[4]>=50).length);
