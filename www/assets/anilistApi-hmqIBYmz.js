import{C as e,S as t,i as n,r,v as i}from"./authorizedFetch-CbZhDMuW.js";var a=new Map,o=new Map,s=3e5,c=120;function l(e,t,n=s){for(a.has(e)&&a.delete(e),a.set(e,{expiresAt:Date.now()+n,data:t});a.size>c;){let e=a.keys().next().value;if(e===void 0)break;a.delete(e)}}async function u(e,t,n=12e3,r){if(r?.aborted)throw new DOMException(`Aborted`,`AbortError`);let i=new AbortController,a=()=>i.abort();r?.addEventListener(`abort`,a,{once:!0});let o=window.setTimeout(()=>i.abort(),n);try{return await fetch(e,{...t,signal:i.signal})}finally{window.clearTimeout(o),r?.removeEventListener(`abort`,a)}}async function d(c,d={},f){let p=JSON.stringify({query:c,variables:d}),m=Date.now(),h=a.get(p);if(h&&h.expiresAt>m)return a.delete(p),a.set(p,h),h.data;if(f?.aborted)throw new DOMException(`Aborted`,`AbortError`);if(!f){let e=o.get(p);if(e)return e}let g=async()=>{let a=i(),o=e(`/api/anilist`),m=o===a?[a]:[a,o],g=JSON.stringify({query:c,variables:d}),_=null;for(let e of m){let i=n(e),a=i?await r(!1):null;if(!i||a)for(let n=0;n<2;n+=1){if(f?.aborted)throw new DOMException(`Aborted`,`AbortError`);try{let o={"Content-Type":`application/json`,Accept:`application/json`};i&&a&&(o.Authorization=`Bearer ${a}`);let c=await u(e,{method:`POST`,headers:o,body:g},12e3,f);if(i&&c.status===401){let t=await r(!0);t&&(a=t,o.Authorization=`Bearer ${t}`,c=await u(e,{method:`POST`,headers:o,body:g},12e3,f))}if(c.status===429||c.status>=500){if(t(`AniList`,e,{status:c.status,message:`HTTP ${c.status} on attempt ${n+1}`}),_=Error(`AniList metadata request failed with HTTP ${c.status}`),n===0){await new Promise(e=>setTimeout(e,450));continue}break}if(!c.ok)throw t(`AniList`,e,{status:c.status,message:`Unexpected HTTP ${c.status}`}),Error(`AniList metadata request failed with HTTP ${c.status}`);let d=await c.json();if(d?.errors?.length)throw t(`AniList`,e,{status:c.status,message:d.errors[0]?.message||`AniList GraphQL error`}),Error(d.errors[0]?.message||`AniList GraphQL error`);if(!d?.data)throw Error(`AniList returned an empty data payload.`);return l(p,d.data,s),d.data}catch(r){if(r instanceof Error&&r.name===`AbortError`&&f?.aborted)throw r;let i=r instanceof Error?r.name===`AbortError`?`AniList metadata request timed out. Please check your connection.`:r.message:`Unable to reach AniList catalog.`;t(`AniList`,e,{message:i,extra:{attempt:n+1}}),_=Error(i)}}}if(h?.data)return h.data;throw _||Error(`Unable to load AniList catalog.`)};if(f)return g();let _=g().finally(()=>{o.delete(p)});return o.set(p,_),_}var f=`
  id
  idMal
  title {
    romaji
    english
    native
  }
  coverImage {
    extraLarge
    large
    medium
    color
  }
  bannerImage
  format
  status
  episodes
  duration
  season
  seasonYear
  averageScore
  popularity
  genres
  description(asHtml: false)
  nextAiringEpisode {
    episode
    airingAt
    timeUntilAiring
  }
`,p=null;function m(){return p&&p.expiresAt>Date.now()?p.data:null}async function h(){let e=m();if(e)return e;let t=await d(`
    query CollectionBoxSnapshot {
      popular: Page(page: 1, perPage: 24) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
          ${f}
        }
      }
      trending: Page(page: 1, perPage: 24) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
          ${f}
        }
      }
      recentlyAdded: Page(page: 1, perPage: 24) {
        media(type: ANIME, status_in: [RELEASING, FINISHED], sort: [START_DATE_DESC, POPULARITY_DESC], isAdult: false) {
          ${f}
        }
      }
      series: Page(page: 1, perPage: 36) {
        media(type: ANIME, format_in: [TV, TV_SHORT, ONA, OVA, SPECIAL], sort: POPULARITY_DESC, isAdult: false) {
          ${f}
        }
      }
      movies: Page(page: 1, perPage: 30) {
        media(type: ANIME, format: MOVIE, sort: POPULARITY_DESC, isAdult: false) {
          ${f}
        }
      }
    }
  `,{}),n=e=>(e||[]).filter(e=>!!(e&&e.id)),r={popular:n(t.popular?.media),trending:n(t.trending?.media),recentlyAdded:n(t.recentlyAdded?.media),series:n(t.series?.media),movies:n(t.movies?.media)};return p={expiresAt:Date.now()+s,data:r},r}async function g(e){let t=await d(`
    query AnimeDetail($id: Int) {
      Media(id: $id, type: ANIME) {
        ${f}
        studios(isMain: true) {
          nodes {
            id
            name
            isAnimationStudio
          }
        }
        trailer {
          id
          site
          thumbnail
        }
        streamingEpisodes {
          title
          thumbnail
          url
          site
        }
        relations {
          edges {
            relationType(version: 2)
            node {
              ${f}
            }
          }
        }
      }
    }
  `,{id:e});if(!t?.Media)throw Error(`Anime #${e} metadata is currently unavailable.`);return t.Media}async function _(e){let t=`
    query SearchAnime(
      $search: String,
      $genre: String,
      $genreIn: [String],
      $format: MediaFormat,
      $formatIn: [MediaFormat],
      $status: MediaStatus,
      $sort: [MediaSort],
      $seasonYear: Int,
      $minimumScore: Int,
      $idIn: [Int],
      $page: Int,
      $perPage: Int
    ) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          total
          currentPage
          hasNextPage
        }
        media(
          type: ANIME,
          isAdult: false,
          search: $search,
          genre: $genre,
          genre_in: $genreIn,
          format: $format,
          format_in: $formatIn,
          status: $status,
          sort: $sort,
          seasonYear: $seasonYear,
          averageScore_greater: $minimumScore,
          id_in: $idIn
        ) {
          ${f}
        }
      }
    }
  `,n={page:e.page??1,perPage:e.perPage??24,sort:e.sort?[e.sort]:e.query?[`SEARCH_MATCH`]:[`TRENDING_DESC`]};e.query&&e.query.trim()&&(n.search=e.query.trim()),e.genre&&e.genre!==`ALL`&&(n.genre=e.genre),e.genres&&e.genres.length>0&&(n.genreIn=e.genres),e.format&&e.format!==`ALL`&&(n.format=e.format),e.formatIn&&e.formatIn.length>0&&(n.formatIn=e.formatIn),e.status&&e.status!==`ALL`&&(n.status=e.status),e.seasonYear&&(n.seasonYear=e.seasonYear),e.minimumScore&&(n.minimumScore=e.minimumScore),e.idIn&&e.idIn.length>0&&(n.idIn=e.idIn);let r=await d(t,n,e.signal);return{items:(r.Page?.media||[]).filter(e=>!!(e&&e.id)),hasNextPage:!!r.Page?.pageInfo?.hasNextPage,total:Number(r.Page?.pageInfo?.total||0),currentPage:Number(r.Page?.pageInfo?.currentPage||e.page||1)}}function v(e){return e&&(e.english||e.romaji||e.native)||`Untitled Anime`}function y(e){return e?e.replace(/<br\s*\/?>/gi,`
`).replace(/<\/?[^>]+(>|$)/g,``).replace(/\n{3,}/g,`

`).trim():`No synopsis available.`}function b(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-+|-+$/g,``)}var x=[`Action`,`Adventure`,`Comedy`,`Drama`,`Fantasy`,`Horror`,`Mecha`,`Mystery`,`Psychological`,`Romance`,`Sci-Fi`,`Slice of Life`,`Sports`,`Supernatural`,`Thriller`];export{m as a,y as c,v as i,g as n,_ as o,h as r,b as s,x as t};