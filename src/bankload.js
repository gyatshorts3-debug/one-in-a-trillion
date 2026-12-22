import {BANK_DATA,BANK_KEY} from "./bank.js";
export async function loadBank(){
  const bin=atob(BANK_DATA),u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i)^BANK_KEY.charCodeAt(i%BANK_KEY.length);
  const ds=new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"));
  return JSON.parse(await new Response(ds).text());
}
