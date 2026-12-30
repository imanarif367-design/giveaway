/* Local Excel reader: reads XLSX/XLSM ZIP containers and OpenXML worksheet data.
   No workbook contents are transmitted to a server. */
(function(root) {
  "use strict";
  const MAX = 64 * 1024 * 1024;
  const decode = bytes => new TextDecoder("utf-8").decode(bytes);
  function zipEntries(buffer) {
    const v = new DataView(buffer), bytes = new Uint8Array(buffer);
    let end = -1;
    for(let p=bytes.length-22; p>=Math.max(0,bytes.length-65557); p--) {
      if(v.getUint32(p,true)===0x06054b50 && p+22+v.getUint16(p+20,true)===bytes.length) {end=p;break;}
    }
    if(end<0) throw new Error("This is not a valid .xlsx workbook.");
    const count=v.getUint16(end+10,true), offset=v.getUint32(end+16,true), entries=new Map();
    if(count===65535||offset===4294967295) throw new Error("This workbook is too large. Save a smaller copy.");
    let p=offset;
    for(let i=0;i<count;i++){
      if(p+46>bytes.length||v.getUint32(p,true)!==0x02014b50)throw new Error("Invalid workbook structure.");
      const flag=v.getUint16(p+8,true),method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),expanded=v.getUint32(p+24,true),nameLen=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),local=v.getUint32(p+42,true);
      if(p+46+nameLen+extra+comment>bytes.length)throw new Error("Invalid workbook directory.");
      const name=decode(bytes.subarray(p+46,p+46+nameLen));
      entries.set(name,{flag,method,size,expanded,local});p+=46+nameLen+extra+comment;
    }
    return async function read(name, required=true){
      const e=entries.get(name);if(!e){if(required)throw new Error("Workbook data missing: "+name);return null}
      if(e.flag&1)throw new Error("Password-protected workbooks are not supported.");
      if(e.expanded>MAX||e.size>MAX)throw new Error("Workbook contains a sheet that is too large.");
      if(e.local+30>bytes.length||v.getUint32(e.local,true)!==0x04034b50)throw new Error("Invalid workbook entry.");
      const start=e.local+30+v.getUint16(e.local+26,true)+v.getUint16(e.local+28,true);
      if(start+e.size>bytes.length)throw new Error("Truncated workbook data.");
      const data=bytes.subarray(start,start+e.size);
      if(e.method===0)return decode(data);
      if(e.method!==8)throw new Error("Unsupported workbook compression.");
      if(typeof DecompressionStream!=="function")throw new Error("Use a current browser, or save your workbook as CSV.");
      const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      let parts=[],total=0;
      while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>MAX||total>e.expanded){await reader.cancel();throw new Error("Invalid or oversized workbook data.")}parts.push(value)}
      if(total!==e.expanded)throw new Error("Workbook data is incomplete.");
      return new TextDecoder().decode(await new Blob(parts).arrayBuffer());
    }
  }
  const all=(node,name)=>Array.from(node.getElementsByTagNameNS("*",name));
  const first=(node,name)=>all(node,name)[0];
  const text=(node,name)=>first(node,name)?.textContent??"";
  function xml(str){const d=new DOMParser().parseFromString(str,"application/xml");if(d.getElementsByTagName("parsererror").length)throw new Error("This workbook contains invalid XML.");return d}
  function colIndex(address){const letters=(address||"").match(/^[A-Za-z]+/)?.[0];if(!letters)return null;let i=0;for(const l of letters.toUpperCase())i=i*26+l.charCodeAt(0)-64;return i-1}
  function pathFor(target){const parts=(target.startsWith("/")?target.slice(1):"xl/"+target).split("/"),out=[];for(const part of parts){if(part==="..")out.pop();else if(part&&part!==".")out.push(part)}return out.join("/")}
  function richText(node){return all(node,"t").filter(t=>t.parentElement?.localName!=="rPh").map(t=>t.textContent).join("")}
  async function readExcel(file){
    if(file.size>MAX)throw new Error("Choose an Excel file smaller than 64 MB.");
    const read=zipEntries(await file.arrayBuffer()),book=xml(await read("xl/workbook.xml")),rels=xml(await read("xl/_rels/workbook.xml.rels")),links=new Map(all(rels,"Relationship").filter(r=>r.getAttribute("TargetMode")!=="External").map(r=>[r.getAttribute("Id"),pathFor(r.getAttribute("Target")||"")]));
    const sheets=all(book,"sheet").map(s=>({name:s.getAttribute("name")||"Sheet",path:links.get(s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")||s.getAttribute("r:id"))})).filter(s=>s.path);
    if(!sheets.length)throw new Error("No worksheets found in this workbook.");
    const raw=await read("xl/sharedStrings.xml",false),strings=raw?all(xml(raw),"si").map(richText):[];
    async function getRows(i){const sheet=sheets[i];if(!sheet)throw new Error("Worksheet not found.");if(sheet.rows)return sheet.rows;const doc=xml(await read(sheet.path)),rows=[];
      for(const r of all(doc,"row")){const row=[];let next=0;for(const cell of all(r,"c")){let col=colIndex(cell.getAttribute("r"));if(col==null)col=next;next=col+1;if(col>16383)continue;const type=cell.getAttribute("t"),value=text(cell,"v");let result=type==="s"?strings[Number(value)]??"":type==="inlineStr"?richText(cell):value;if(type==="b")result=value==="1"?"TRUE":"FALSE";if(type==="e")result="";row[col]=String(result??"")}
        if(row.some(v=>String(v??"").trim()))rows.push(row);
      }
      sheet.rows=rows;return rows
    }
    return {sheets:sheets.map(s=>s.name),getRows};
  }
  root.ExcelImport={readExcel,zipEntries,colIndex,pathFor};
})(typeof globalThis!=="undefined"?globalThis:window);
