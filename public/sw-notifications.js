// Notification clicks focus an existing app without interrupting a draft.
self.addEventListener('notificationclick', event=>{
 event.notification.close()
 const home=new URL('/cs-mastery/',self.location.origin)
 let target=home
 try{const candidate=new URL(event.notification.data?.url??home.href,home);if(candidate.origin===home.origin&&candidate.pathname.startsWith(home.pathname))target=candidate}catch{/* home */}
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  const existing=windows.find(c=>{const u=new URL(c.url);return u.origin===home.origin&&u.pathname.startsWith(home.pathname)})
  if(existing)return existing.focus()
  return self.clients.openWindow(target.href)
 })())
})
// No push subscription or scheduling backend is configured.
