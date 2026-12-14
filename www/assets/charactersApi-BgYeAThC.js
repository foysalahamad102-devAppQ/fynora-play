import{C as e,S as t,i as n,r,v as i}from"./authorizedFetch-CbZhDMuW.js";var a=[{id:`all`,label:`All Anime`},{id:`naruto`,label:`Naruto`,mediaId:1735},{id:`one-piece`,label:`One Piece`,mediaId:21},{id:`dragon-ball`,label:`Dragon Ball`,mediaId:813},{id:`demon-slayer`,label:`Demon Slayer`,mediaId:101922},{id:`jujutsu-kaisen`,label:`Jujutsu Kaisen`,mediaId:113415},{id:`attack-on-titan`,label:`Attack on Titan`,mediaId:16498},{id:`blue-lock`,label:`Blue Lock`,mediaId:137822},{id:`solo-leveling`,label:`Solo Leveling`,mediaId:151807},{id:`bleach`,label:`Bleach`,mediaId:269},{id:`chainsaw-man`,label:`Chainsaw Man`,mediaId:127230},{id:`my-hero-academia`,label:`My Hero Academia`,mediaId:21459},{id:`hunter-x-hunter`,label:`Hunter x Hunter`,mediaId:11061},{id:`death-note`,label:`Death Note`,mediaId:1535},{id:`spy-x-family`,label:`Spy x Family`,mediaId:140960},{id:`fullmetal-alchemist`,label:`Fullmetal Alchemist`,mediaId:5114},{id:`tokyo-ghoul`,label:`Tokyo Ghoul`,mediaId:20605},{id:`black-clover`,label:`Black Clover`,mediaId:97940}],o=new Map,s=3e5;function c(e){return e?e===`MAIN`?`Main`:e===`SUPPORTING`?`Supporting`:e===`BACKGROUND`?`Background`:e:null}function l(e){if(!e)return!1;let t=e.trim();return!(!t.startsWith(`http`)||t.includes(`/default.jpg`)||t.includes(`/default.png`))}async function u(a,o){let s=[i(),e(`/api/anilist`)],c=JSON.stringify({query:a,variables:o}),l=null;for(let e of s){let i=n(e),a=i?await r(!1):null;if(i&&!a)continue;let o=new AbortController,s=window.setTimeout(()=>o.abort(),12e3);try{let n={"Content-Type":`application/json`,Accept:`application/json`};i&&a&&(n.Authorization=`Bearer ${a}`);let s=await fetch(e,{method:`POST`,headers:n,body:c,signal:o.signal});if(i&&s.status===401){let t=await r(!0);t&&(n.Authorization=`Bearer ${t}`,s=await fetch(e,{method:`POST`,headers:n,body:c,signal:o.signal}))}if(!s.ok){t(`Characters`,e,{status:s.status,message:`HTTP ${s.status}`}),l=Error(`Character catalog request failed (HTTP ${s.status})`);continue}let u=await s.json();if(u?.errors?.length){let n=u.errors[0]?.message||`AniList character query failed`;throw t(`Characters`,e,{status:s.status,message:n}),Error(n)}return u.data}catch(n){let r=n instanceof Error?n.message:`Unable to load character avatars.`;t(`Characters`,e,{message:r}),l=n instanceof Error?n:Error(`Unable to load character avatars.`)}finally{window.clearTimeout(s)}}throw l||Error(`Unable to load character avatars.`)}var d={jinwoo:`Jin-U Seong`,"sung jinwoo":`Jin-U Seong`,"sung jin-woo":`Jin-U Seong`,"jin woo":`Jin-U Seong`,goku:`Gokuu`};function f(e){let t=e.trim();return t?d[t.toLowerCase()]||t:``}async function p(e){let t=f(e.search||``),n=e.seriesId||`all`,r=e.category||`ALL`,i=e.page??1,d=e.perPage??24,p=JSON.stringify({search:t.toLowerCase(),seriesId:n,category:r,page:i,perPage:d}),m=Date.now(),h=o.get(p);if(h&&h.expiresAt>m)return h.data;let g=a.find(e=>e.id===n);if(g?.mediaId){let e=t?50:d,n={mediaId:g.mediaId,page:i,perPage:e};r!==`ALL`&&(n.role=r);let a=(await u(`
      query SeriesCharacters($mediaId: Int, $page: Int, $perPage: Int, $role: CharacterRole) {
        Media(id: $mediaId, type: ANIME) {
          id
          title {
            english
            romaji
          }
          characters(page: $page, perPage: $perPage, role: $role, sort: [ROLE, FAVOURITES_DESC]) {
            pageInfo {
              hasNextPage
              currentPage
            }
            edges {
              role
              node {
                id
                name {
                  full
                  native
                }
                image {
                  large
                  medium
                }
                favourites
              }
            }
          }
        }
      }
    `,n)).Media,f=g.label||a?.title?.english||a?.title?.romaji||`Anime`,h=a?.characters?.edges||[],_=t.toLowerCase(),v={characters:h.map(e=>{let t=e.node,n=t?.image?.large||t?.image?.medium,r=t?.name?.full?.trim();return!t||!r||!l(n)||_&&!`${r} ${t.name?.native||``}`.toLowerCase().includes(_)?null:{id:t.id,name:r,nativeName:t.name?.native||null,imageUrl:n,mediumImageUrl:t.image?.medium||n,seriesTitle:f,role:c(e.role),favourites:t.favourites??null}}).filter(e=>!!e),hasNextPage:!!a?.characters?.pageInfo?.hasNextPage,currentPage:i};return o.set(p,{expiresAt:m+s,data:v}),v}let _={page:i,perPage:r===`ALL`?d:Math.min(d*2,48)};t&&(_.search=t);let v=await u(`
    query GlobalCharacters($search: String, $page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          hasNextPage
          currentPage
        }
        characters(search: $search, sort: FAVOURITES_DESC) {
          id
          name {
            full
            native
          }
          image {
            large
            medium
          }
          favourites
          media(sort: POPULARITY_DESC, perPage: 1) {
            edges {
              characterRole
              node {
                title {
                  english
                  romaji
                }
              }
            }
          }
        }
      }
    }
  `,_),y={characters:(v.Page?.characters||[]).map(e=>{let t=e?.image?.large||e?.image?.medium,n=e?.name?.full?.trim();if(!n||!l(t))return null;let i=e.media?.edges?.[0];if(r!==`ALL`&&i?.characterRole&&i.characterRole!==r)return null;let a=i?.node?.title?.english||i?.node?.title?.romaji||`Anime Character`;return{id:e.id,name:n,nativeName:e.name?.native||null,imageUrl:t,mediumImageUrl:e.image?.medium||t,seriesTitle:a,role:c(i?.characterRole),favourites:e.favourites??null}}).filter(e=>!!e),hasNextPage:!!v.Page?.pageInfo?.hasNextPage,currentPage:i};return o.set(p,{expiresAt:m+s,data:y}),y}export{p as n,a as t};