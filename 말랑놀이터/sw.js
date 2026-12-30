// 말랑 놀이터: 한 번 열면 인터넷 없이도 열리도록 파일을 저장해 둡니다.
const CACHE = 'mallang-v70';
const FILES = ['./', './index.html', './door.js', './isle.js', './g3d-house.js', './g3d-find.js', './g3d-doc.js', './g3d-pet.js', './g3d-beauty.js', './g3d-farm.js', './g3d-plus.js', './foodpic.js', './cutpic.js', './puff3d.js', './g3d-laby.js', './g3d-snow.js', './g3d-seol.js', './config.js', './manifest.json', './icon.svg', './play2.js', './play3.js', './art.js', './pizzashop.js', './hub.js', './guide.js', './salon.js', './vox.js', './voice.js', './end3d.js', './maze.js', './learn.js', './explore.js', './nailshop.js', './alive.js', './progress.js', './shell.js', './gate.js', './dishes.js', './chores.js', './bakery.js', './routine.js', './makeup.js', './princess.js', './clothes.js', './restaurant.js', './icecream.js', './jobs.js', './room.js', './xmas.js', './faces.js', './items.js', './coloring.js', './three.bundle.js', './stage3d.js', './cast3d.js', './g3d-care.js', './g3d-play.js', './g3d-learn.js', './scene3d.js', './g3d-story.js', './g3d-ball.js', './g3d-shop.js', './g3d-home.js', './g3d-land.js', './pantry3d.js', './bl-food.js', './bl-sweet.js', './bl-land.js', './blend3d.js', './ward3d.js', './g3d-ward.js', './stir3d.js', './outing3d.js', './g3d-park.js', './g3d-ride.js', './g3d-uni.js', './tune3d.js', './snd-fx.js', './sfx3d.js', './snd-real.js', './g3d-gem.js', './g3d-photo.js', './g3d-safari.js', './g3d-pasta.js', './g3d-dumpling.js', './g3d-wild.js', './lush3d.js', './room3d.js', './food3d.js', './real3d.js', './g3d-cake.js', './g3d-cake2.js', './g3d-more.js', './pack3d.js', './photos/cover.js', './pic-castle.js', './pic-undersea.js', './pic-wood.js', './pic-hall.js', './pic-park.js', './world3d.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
    return res;
  }).catch(() => hit)));
});
