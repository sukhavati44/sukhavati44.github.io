export const mapStudio='https://history-map-studio-20261107.dfmask44.chatgpt.site/'
export const guides=[
 {name:'향단이',greeting:'나으리, 어서 오세요. 좋은 자리를 비워 두었어요.',intro:'어느 시대 이야기가 궁금하세요? 시대와 문화권을 골라 영상을 찾아보세요.',hint:'극장 검색창에 보고 싶은 역사 이야기의 제목을 적어 보세요.'},
 {name:'도채비',greeting:'나으리, 어서 오십시오. 주머니요괴들을 소개해 드리겠습니다.',intro:'나으리, 영상이 끝나면 요괴들의 재주를 담은 도감을 펼쳐 드리겠습니다.',hint:'도감에서 쌀랑이와 양말콩을 먼저 만나 보시겠습니까?'},
 {name:'언년이',greeting:'나으리, 지도 한 장 펼쳐 드릴까요?',intro:'역사지도 작업실로 바로 모실게요. 어느 시대부터 살펴볼까요?',hint:'현판을 두 번 누르면 역사지도 작업실이 열려요.'},
 {name:'돌쇠',greeting:'나으리, 어서 오십시오. 체험 마당으로 모시겠습니다.',intro:'나으리, 이곳에 역사 놀이와 학생들이 손수 만든 작품을 모아 두었습니다.',hint:'체험 마당 아래쪽에서 다른 분들이 만든 놀이도 즐기실 수 있습니다.'},
 {name:'방자',greeting:'나으리, 역사 마을에 잘 오셨습니다!',intro:'마을 길은 제가 안내하겠습니다. 현판을 두 번 누르시거나 건물 앞에서 안내자와 이야기를 나눠 보시지요.',hint:'바쁘시면 위쪽 검색창에 시대나 자료 이름을 적어 보시지요.'},
 {name:'만석이',greeting:'나으리, 서고지기 만석이옵니다. 저 청자의 푸른빛은 어디서 오는지 아십니까?',intro:'흙에 입힌 유약과 가마의 불길이 함께 빚어낸 빛이옵니다. 전시관을 안내해 드릴까요?',hint:'청자와 백자의 어깨선을 나란히 살펴보시지요.'},
 {name:'칠복이',greeting:'나으리, 불똥 튑니다! 한 걸음만 물러서시지요.',intro:'쇠가 식기 전에 얼른 두드려야지요. 영차!',hint:'마당 놀이는 저기 돌쇠가 훤히 압니다.'}
]
const params=new URLSearchParams(location.search)
const returning=params.has('return')||params.has('zone')||performance.getEntriesByType('navigation')[0]?.type==='back_forward'
let saved
try{saved=sessionStorage.getItem('villageGuest')}catch{}
export let lady=returning&&saved?saved==='lady':Math.random()<.5
try{sessionStorage.setItem('villageGuest',lady?'lady':'lord')}catch{}
export let title=lady?'아씨':'나으리'
if(lady)for(const g of guides)for(const k of ['greeting','intro','hint'])g[k]=g[k].replaceAll('나으리','아씨')

export function switchGuest(){
 const old=title
 lady=!lady;title=lady?'아씨':'나으리'
 for(const g of guides)for(const k of ['greeting','intro','hint'])g[k]=g[k].replaceAll(old,title)
 try{sessionStorage.setItem('villageGuest',lady?'lady':'lord')}catch{}
}
