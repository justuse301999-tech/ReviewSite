import {writeFileSync as write} from 'node:fs'
const categories=['All reviews','Home & Living','Jewelry','Clothing','Art & Collectibles','Paper & Party Supplies','Bags & Purses','Gifts']
const paths=[
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M5 12V7Q5 4 8 4H16Q19 4 19 7V12 M7 15V12a2.5 2.5 0 0 0-5 0v5q0 2 2 2h16q2 0 2-2v-5a2.5 2.5 0 0 0-5 0v3z M5 19v2m14-2v2',
'M2 9l5-6h10l5 6-10 12z M2 9h20 M12 21L8 9l4-6 4 6z',
'M8 3Q12 10 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
'M3 3h18v18H3z M3 17l6-6 6 6m-2-2 4-4 4 4 M15 7a1.5 1.5 0 1 0 .1 0',
'M5 3h15v18H5z M9 3v18 M3 7h3m-3 5h3m-3 5h3 M12 7h5',
'M5 8H19L21 21H3z M9 10V6a3 3 0 0 1 6 0v4',
'M2 8h20v4H2z M4 12v9h16v-9 M12 8v13 M12 8C1 8 6-4 12 8C23 8 18-4 12 8',
'M5 3h14v18l-7-5-7 5z',
'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
'M5 6h14M5 6v13m-4-4 4 4 4-4 M13 11h7m-7 5h5',
'M6 9l6 6 6-6','M5 19L19 5M6 5h13v13']
const icon=i=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>`
import niches from './niches.mjs'
import roundups from './roundups.mjs'
const page=(title,desc,body)=>`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Findfolk</title><meta name="description" content="${desc}"><link rel="stylesheet" href="style.css"><header><div><a class="brand" href="index.html"><svg class="flower" aria-hidden="true" viewBox="0 0 40 40">${Array.from({length:10},(_,j)=>`<ellipse cx="20" cy="10" rx="4.4" ry="10" transform="rotate(${36*j} 20 20)"/>`).join("")}<circle cx="20" cy="20" r="5" fill="white"/></svg>Findfolk</a><form action="index.html"><label>${icon(9)}<input type="search" name="q" aria-label="Search reviews" placeholder="Search products or reviews"></label></form><a class="saved" href="index.html?saved=1">${icon(8)} Saved</a></div></header><main>${body}</main><footer>Findfolk · Sample reviews for layout preview</footer><script src="app.js"></script></html>`
const rank=index=>String(index+1).padStart(2,'0')
const cards=roundups.map(({topic,category:cat,products:picks,faq})=>{
const {name:first,shop}=picks[0]
const name=`Top ${picks.length} ${topic} on Etsy`
const id=name.toLowerCase().replaceAll(' ','-'),url=id+'.html'
const gallery=`<div class="gallery" aria-hidden="true"><i></i><i></i><i></i><i>+${picks.length-3}</i></div>`
const list=picks.map(({name:product,shop:company,why,tip,bestFor,listingId,specs},j)=>{
  const href=listingId ? 'https://www.etsy.com/listing/'+listingId : 'https://www.etsy.com/search?q='+encodeURIComponent(product+' '+topic)
  return `<li id="pick-${j+1}">
    <div class="product"><span>${rank(j)}</span><div><h2>${product}</h2><p>${company}</p></div></div>
    <div class="strip" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="verdict">
      <p class="best"><strong>Best for</strong> ${bestFor}</p>
      <h3>Why we love it</h3><p>${why}</p>
      <h3>Specifications</h3>
      <dl>${Object.entries(specs).map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <h3>Who should buy it?</h3><p>${tip}</p>
    </div>
    <div class="row"><a class="etsy" href="${href}" target="_blank" rel="noopener">${listingId?'View product on Etsy':'Search Etsy for similar items'} ${icon(12)}</a>
    <a href="#compare">All picks ↑</a></div>
  </li>`
}).join('')
const [lead,comparison,question,answer]=niches[topic]
const desc=lead.split('. ')[0]+'. '+question
const links=picks.map((pick,j)=>`<a href="#pick-${j+1}"><span>${rank(j)}</span>${pick.name}</a>`).join('')
const rows=picks.map((p,j)=>`<tr><th scope="row"><a href="#pick-${j+1}"><span>${rank(j)}</span>${p.name}</a></th><td>${p.bestFor}</td></tr>`).join('')
const related=roundups.filter(g=>g.topic!==topic).sort((a,b)=>Number(b.category===cat)-Number(a.category===cat)).slice(0,3).map(g=>{
 const title=`Top ${g.products.length} ${g.topic} on Etsy`
 return `<a href="${title.toLowerCase().replaceAll(' ','-')}.html">${title} →</a>`
}).join('')
const schema={'@context':'https://schema.org','@graph':[
 {'@type':'Article',headline:name,description:desc,mainEntity:{'@type':'ItemList',itemListElement:picks.map((p,j)=>({'@type':'ListItem',position:j+1,name:p.name,url:url+'#pick-'+(j+1)}))}},
 {'@type':'BreadcrumbList',itemListElement:['All reviews',categories[cat],name].map((label,j)=>({'@type':'ListItem',name:label,position:j+1,item:['index.html','index.html?category='+cat,url][j]}))}
]}
write(url,page(name,desc,`<script type="application/ld+json">${JSON.stringify(schema)}</script><section class="roundup">
<a href="index.html">All reviews</a> / <a href="index.html?category=${cat}">${categories[cat]}</a>
<div class="columns">
<aside class="contents" aria-label="In this roundup">
<strong>In this roundup</strong>${links}<a href="#guide">Buying guide</a><a href="#questions">Common questions</a>
</aside>
<div class="reading">
<div class="heading"><h1>${name.replace("T-Shirts","T‑Shirts")}</h1><button data-id="${id}" aria-label="Save ${name}">${icon(8)}</button></div>
<p class="lead">${lead}</p>
<div class="sample-note">Sample guide · Products and specifications are fictional.</div>
<div id="compare"><h2>Our picks at a glance</h2>
<table><thead><tr><th>Product</th><th>Best for</th></tr></thead><tbody>${rows}</tbody></table>
<div class="shortcuts"><a href="#guide">Buying guide ↓</a><a href="#questions">Common questions ↓</a></div></div>
<ol>${list}</ol>
<div id="guide"><h2>How to choose ${topic.toLowerCase()}</h2><p>${comparison}</p>
<h3>How we chose these picks</h3><p>This sample compares ${Object.keys(picks[0].specs).join(', ').toLowerCase()} for different uses. The rankings illustrate those choices. We haven’t tested these products.</p>
<h2 id="questions">Common questions</h2>
<h3>${question}</h3><p>${answer}</p>
<h3>${faq[0]}</h3><p>${faq[1]}</p>
<h2>Our recommendation</h2><p>For ${picks[0].bestFor.toLowerCase()}, start with <a href="#pick-1">${first}</a>. ${picks[0].why} For ${picks[1].bestFor.toLowerCase()}, try <a href="#pick-2">${picks[1].name}</a> instead.</p>
<h2>Related guides</h2><div class="related">${related}</div></div>
<a href="#">Back to top ↑</a>
</div></div></section>`))
return `<article data-search="${picks.map(p=>p.name+' '+p.shop).join(' ')}" data-product="${id}" data-category="${cat}">${gallery}<div class="caption"><h2><a href="${url}">${name}</a></h2><div class="actions"><button class="share" aria-label="Share ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 10.5l6-4M9 13.5l6 4"/></svg></button></div></div><p><b class="rank">${rank(0)}</b> <strong>${first}</strong> <span>·</span> ${shop}</p></article>`
}).join('')
write('index.html',page('Latest Etsy Product Reviews','Browse reviews of handmade Etsy products, from jewelry and home decor to personalized gifts.',`<nav>${categories.map((x,i)=>`<button data-cat="${i}">${icon(i)}${x}</button>`).join('')}</nav><div class="bar"><h1>Latest reviews</h1><label>${icon(10)}<select aria-label="Sort reviews"><option>Newest first</option><option>Oldest first</option></select>${icon(11)}</label></div><div class="grid">${cards}</div><aside hidden>No reviews found. <a href="index.html">Show all reviews</a></aside>`))
