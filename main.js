const destinations = [
  ["北京", "beijing"], ["杭州", "hangzhou"], ["成都", "chengdu"],
  ["大理", "dali"], ["上海", "shanghai"], ["重庆", "chongqing"],
  ["西安", "xian"], ["厦门", "xiamen"], ["三亚", "sanya"]
];
const strip = document.querySelector("#strip");
for (const [city, id] of destinations) {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "tile";
  tile.dataset.city = city;
  tile.innerHTML = '<img loading="lazy" decoding="async" alt="" src="assets/cities/' + id + '.webp"><small>' +
    id.toUpperCase() + '</small><b>' + city + '</b><em aria-hidden="true">↗</em>';
  tile.onclick = () => openCityStory(city, tile.querySelector("img").src);
  strip.append(tile);
}

const header = document.querySelector(".landing > header");
const destinationsSection = strip.closest("footer");
let navigationObserver;
function observeNavigation() {
  navigationObserver?.disconnect();
  const bottomInset = Math.round(window.innerHeight * .38);
  navigationObserver = new IntersectionObserver(([entry]) => {
    header.classList.toggle("is-floating", entry.boundingClientRect.top <= entry.rootBounds.bottom);
  }, {rootMargin: "0px 0px -" + bottomInset + "px 0px"});
  navigationObserver.observe(destinationsSection);
}
observeNavigation();
window.addEventListener("resize", observeNavigation);

const background = document.querySelector("body > video");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function syncBackgroundPlayback() {
  if (document.hidden || motionPreference.matches) background.pause();
  else background.play().catch(() => {});
}
document.addEventListener("visibilitychange", syncBackgroundPlayback);
motionPreference.addEventListener("change", syncBackgroundPlayback);
syncBackgroundPlayback();

document.querySelector(".landing nav .active").onclick = () => {
  window.scrollTo({top: 0, behavior: motionPreference.matches ? "auto" : "smooth"});
};
