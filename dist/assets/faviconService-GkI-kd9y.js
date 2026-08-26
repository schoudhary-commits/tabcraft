const c="tabcraft_favicon_cache";let n={};if(typeof chrome<"u"&&chrome.storage&&chrome.storage.local)try{chrome.storage.local.get([c],e=>{e[c]&&(n=e[c])})}catch{}function a(e){try{return new URL(e.startsWith("http")?e:`https://${e}`).hostname.replace(/^www\./,"")}catch{return e||"link"}}const i=`data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
  <path d="M2 12h20"/>
</svg>
`)}`;function s(e){if(!e)return i;const o=a(e);if(n[o])return n[o];const r=typeof chrome<"u"&&chrome.runtime&&chrome.runtime.id;let t="";if(r)try{t=`chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(e)}&size=64`}catch{t=`https://www.google.com/s2/favicons?domain=${encodeURIComponent(o)}&sz=64`}else t=`https://www.google.com/s2/favicons?domain=${encodeURIComponent(o)}&sz=64`;if(n[o]=t,typeof chrome<"u"&&chrome.storage&&chrome.storage.local)try{chrome.storage.local.set({[c]:n})}catch{}return t}function m(e){return`https://${a(e)}/favicon.ico`}export{i as G,m as a,a as e,s as g};
